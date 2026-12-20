import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { requireValue } from '../contracts/values.js';
import config from './log-policy.generated.js';
import { FileLogSink } from './log-file.js';
const weights = { TRACE: 0, DEBUG: 1, INFO: 2, WARN: 3, ERROR: 4 };
const digest = (value) => createHash('sha256').update(value).digest('hex');
const opaque = (value) => {
    const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
    // No decompression, parsing JSON strings, or object serialization just for logs.
    return typeof value === 'string' ? { type, length: Buffer.byteLength(value), hash: digest(value) } : { type };
};
const sensitive = /token|secret|password|credential|authorization|headers?|cookie|config|prompt|message|cause|stack|definition|payload|attachment|records?|codeBody|expression|content|draft|resourceBody/i;
const detailKeys = new Set(['invalidPaths', 'parameterKeys', 'relativePaths', 'expectedType', 'actualType', 'dataType', 'statusType', 'idSource',
    'fieldCount', 'triggerCount', 'preservedCount', 'isError', 'automaticReadback', 'automaticReplay', 'cacheSource', 'refreshReason', 'queueWaitMs',
    'bytes', 'exitCode', 'timeoutSource', 'cancellationSource', 'loggingDegraded', 'loggingErrorCode', 'opaque', 'nested',
    'revision', 'expectedRevision', 'evidenceLevel', 'pausedBy', 'recoveryDiscovery', 'actualStatus', 'systemErrorCode', 'systemOperation', 'inputStage', 'line', 'column',
    'expectedConst', 'actualConst']);
const contextKeys = new Set(['requestId', 'traceId', 'parentRequestId', 'runId', 'planRef', 'stepKey', 'attempt', 'actionRef', 'objectKind', 'operation',
    'targetRef', 'adapterBinding', 'toolName', 'contractHash', 'resourceSnapshotHash', 'artifactHash', 'requestHash']);
const identities = new Set(['runId', 'planRef', 'targetRef', 'actionRef', 'serverRequestId']);
export function sanitizeText(value) {
    return value.replace(/https?:\/\/\S+|Bearer\s+\S+|\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/gi, '[redacted]')
        .replace(/(?:token|secret|password|api[_-]?key|authorization)\s*[:=]\s*[^\s,;]+/gi, '[redacted]')
        .replace(/(?:[A-Z]:\\|\/Users\/|\/home\/|\/private\/|\/tmp\/)[^\s]*/g, '[path]');
}
function label(value) {
    if (typeof value !== 'string')
        return 'unavailable';
    const cleaned = sanitizeText(value);
    return /^[A-Za-z0-9_.:/~[\]-]{1,256}$/.test(cleaned) ? cleaned : `[redacted:${digest(value).slice(0, 16)}]`;
}
export function isDashboardFieldPath(path) {
    return path.length <= 190 && /^(?:\/?LayoutView|actions|step|tempVars|filterVars|formAction|setvar_var|setvar_val|edit|page|control|attrs)(?:[/.](?:[a-zA-Z_][a-zA-Z0-9_-]{0,38}|\d{1,6}))*$/.test(path)
        && !/secret|token|password|authorization|cookie|api[_-]?key|bearer/i.test(path);
}
export function redactDetails(value, depth = 0, seen = new Set()) {
    if (depth > 8)
        return opaque(value);
    if (typeof value === 'string') {
        // JSON/base64/unknown free text are opaque even if they do not contain a key named token.
        if (value.startsWith('{') || value.startsWith('[') || (value.length >= 24 && /^[A-Za-z0-9+/=_-]+$/.test(value)))
            return opaque(value);
        return label(value);
    }
    if (value === null || typeof value === 'boolean')
        return value;
    if (typeof value === 'number')
        return Number.isFinite(value) ? value : 'unavailable';
    if (typeof value !== 'object' || seen.has(value))
        return opaque(value);
    seen.add(value);
    let result;
    if (Array.isArray(value))
        result = value.slice(0, 100).map(item => redactDetails(item, depth + 1, seen));
    else {
        const safe = Object.create(null);
        for (const [key, item] of Object.entries(value).slice(0, 100)) {
            if (sensitive.test(key))
                continue;
            if (key === 'invalidPaths' && Array.isArray(item) && item.length === 1 && typeof item[0] === 'string' && isDashboardFieldPath(item[0])) {
                safe[key] = [item[0]];
                continue;
            }
            if (key === 'schemaPath' && typeof item === 'string' && /^(?:\/[A-Za-z0-9_$-]+)*\/const$/.test(item)) {
                safe[key] = item;
                continue;
            }
            if (detailKeys.has(key))
                safe[key] = key === 'opaque' ? opaque(item) : redactDetails(item, depth + 1, seen);
            // Unknown nested values never become a route for raw request/response text.
        }
        result = safe;
    }
    seen.delete(value);
    return result;
}
function numbers(value) {
    if (!value || typeof value !== 'object')
        return {};
    const allowed = new Set(['fields', 'controls', 'nodes', 'records', 'inputBytes', 'artifactBytes', 'temperature', 'startup', 'read', 'model', 'build', 'compile', 'validate', 'diff', 'prepare', 'handoff', 'save', 'publish', 'receipt', 'recovery', 'userWait', 'queueWait',
        'modelCalls', 'mcpCalls', 'fileReads', 'fileWrites', 'cacheHits', 'cacheMisses', 'cacheRefreshes', 'initializations', 'reuses', 'retries', 'repairs', 'inputTokens', 'outputTokens']);
    return Object.fromEntries(Object.entries(value).filter(([key, val]) => allowed.has(key) && ((typeof val === 'number' && Number.isFinite(val) && val >= 0) || (key === 'temperature' && ['cold', 'warm'].includes(String(val))))));
}
export class RuntimeLogger {
    options;
    sequence = 0;
    queue = [];
    pumping;
    closed = false;
    fallbackCount = 0;
    droppedCount = 0;
    traceCount = 0;
    degraded = false;
    utc;
    monotonic;
    started;
    capacity;
    baseLevel;
    requested;
    diagnosticMs;
    levelFromEnvironment;
    constructor(options) {
        this.options = options;
        requireValue(['uat', 'production'].includes(options.environment), 'InvalidEnvironment', 'logging');
        requireValue(/^[a-zA-Z0-9_-]{1,80}$/.test(options.processInstanceId), 'InvalidProcessId', 'logging');
        this.utc = options.utcNow ?? (() => new Date());
        this.monotonic = options.monotonicNow ?? (() => performance.now());
        this.started = this.monotonic();
        this.capacity = options.queueCapacity ?? 256;
        requireValue(Number.isSafeInteger(this.capacity) && this.capacity > 0, 'InvalidQueueCapacity', 'logging');
        requireValue(Number.isSafeInteger(options.traceEvery ?? 1) && (options.traceEvery ?? 1) > 0, 'InvalidTraceSampling', 'logging');
        const policy = config.environments[options.environment];
        this.baseLevel = policy.defaultLevel;
        const env = options.env ?? process.env;
        const value = env.YEEFLOW_BUILDER_LOG_LEVEL;
        this.levelFromEnvironment = value !== undefined;
        requireValue(value === undefined || policy.allowedRuntimeLevels.includes(value.toLowerCase()), 'InvalidLogLevel', 'YEEFLOW_BUILDER_LOG_LEVEL');
        this.requested = value?.toUpperCase() ?? this.baseLevel;
        if (policy.temporaryLevels.includes(this.requested.toLowerCase())) {
            const duration = env.YEEFLOW_BUILDER_DIAGNOSTIC_SECONDS;
            requireValue(duration && /^\d+$/.test(duration) && Number(duration) >= 1 && Number(duration) <= config.policy.diagnosticMaxDurationSeconds, 'InvalidDiagnosticDuration', 'YEEFLOW_BUILDER_DIAGNOSTIC_SECONDS');
            this.diagnosticMs = Number(duration) * 1000;
        }
    }
    effectiveConfiguration() {
        const active = this.diagnosticMs !== undefined && this.monotonic() - this.started < this.diagnosticMs;
        const level = this.diagnosticMs === undefined || active ? this.requested : this.baseLevel;
        return { environment: this.options.environment, level, source: active ? 'temporary' : this.diagnosticMs !== undefined ? 'package-default-after-expiry' : this.levelFromEnvironment ? 'environment' : 'package-default',
            ...(active ? { expiresInMs: Math.max(0, this.diagnosticMs - (this.monotonic() - this.started)), expiresAt: new Date(this.utc().getTime() + Math.max(0, this.diagnosticMs - (this.monotonic() - this.started))).toISOString() } : {}),
            policyVersion: config.policy.version, policyHash: config.sourceHash, path: this.options.sink.path ?? 'stderr-or-custom-sink',
            loggingDegraded: this.degraded, droppedCount: this.droppedCount, queueLength: this.queue.length };
    }
    log(input) {
        try {
            if (this.closed) {
                this.fail('LoggerClosed');
                return;
            }
            requireValue(Object.hasOwn(weights, input.level) && ['runtime.started', 'stage.started', 'stage.finished', 'step.transitioned', 'run.statistics', 'runtime.error', 'logging.degraded'].includes(input.event)
                && ['Runtime', 'CLI', 'Worker', 'Bridge', 'HostMcpAdapter', 'Catalog', 'Store'].includes(input.component), 'InvalidLogRecord', 'logging');
            const urgent = input.level === 'WARN' || input.level === 'ERROR' || input.status === 'Unknown';
            if (!urgent && weights[input.level] < weights[this.effectiveConfiguration().level])
                return;
            if (!urgent && input.level === 'TRACE' && this.traceCount++ % (this.options.traceEvery ?? 1) !== 0) {
                this.droppedCount++;
                return;
            }
            const record = {
                logSchemaVersion: config.policy.logSchemaVersion, timestamp: this.utc().toISOString(), level: input.level, event: input.event, component: input.component,
                environment: this.options.environment, host: this.options.host, pluginVersion: label(this.options.pluginVersion), sdkVersion: label(this.options.sdkVersion),
                processInstanceId: this.options.processInstanceId, eventSequence: ++this.sequence, droppedCount: this.droppedCount
            };
            if (input.context)
                for (const [key, value] of Object.entries(input.context)) {
                    if (!contextKeys.has(key))
                        continue;
                    record[key] = identities.has(key) ? `id:${digest(String(value)).slice(0, 24)}` : key === 'attempt' ? Number.isSafeInteger(value) ? value : 'unavailable' : label(value);
                }
            for (const key of ['status', 'phase', 'errorCode', 'retryDisposition', 'observationSource', 'modelName', 'modelVersion'])
                if (input[key] !== undefined)
                    record[key] = label(input[key]);
            if (input.serverRequestId)
                record.serverRequestId = `id:${digest(input.serverRequestId).slice(0, 24)}`;
            if (typeof input.durationMs === 'number' && Number.isFinite(input.durationMs) && input.durationMs >= 0)
                record.durationMs = input.durationMs;
            if (input.complete !== undefined)
                record.complete = input.complete === true && !this.degraded && this.droppedCount === 0;
            for (const key of ['workload', 'timings', 'counters'])
                if (input[key])
                    record[key] = numbers(input[key]);
            if (input.details)
                record.details = redactDetails(input.details);
            let line = JSON.stringify(record);
            if (Buffer.byteLength(line) + 1 > config.policy.maxEventBytes) {
                delete record.details;
                delete record.workload;
                delete record.timings;
                delete record.counters;
                record.truncated = true;
                line = JSON.stringify(record);
            }
            if (this.queue.length >= this.capacity) {
                this.droppedCount++;
                this.fail('QueueFull');
                if (urgent)
                    this.fallback(line + '\n');
                return;
            }
            this.queue.push(line + '\n');
            this.pump();
        }
        catch {
            this.fail('SerializationFailed');
        }
    }
    pump() {
        if (this.pumping)
            return;
        this.pumping = (async () => {
            while (this.queue.length) {
                const line = this.queue.shift();
                try {
                    await this.options.sink.write(line);
                }
                catch {
                    this.fail('SinkWriteFailed');
                    this.fallback(line);
                }
            }
        })().finally(() => { this.pumping = undefined; if (this.queue.length)
            this.pump(); });
    }
    fail(code) {
        this.degraded = true;
        this.fallback(JSON.stringify({ logSchemaVersion: config.policy.logSchemaVersion, timestamp: this.utc().toISOString(), level: 'WARN', event: 'logging.degraded', component: 'Runtime',
            environment: this.options.environment, host: this.options.host, pluginVersion: label(this.options.pluginVersion), sdkVersion: label(this.options.sdkVersion),
            processInstanceId: this.options.processInstanceId, eventSequence: ++this.sequence, loggingDegraded: true, errorCode: code, droppedCount: this.droppedCount }) + '\n');
    }
    fallback(line) {
        // Bounded per process; stderr is never a second business/protocol stdout stream.
        if (this.fallbackCount++ >= 32)
            return;
        try {
            (this.options.stderr ?? (line => { process.stderr.write(line); }))(line);
        }
        catch { /* No business side effects. */ }
    }
    async flush() { while (this.pumping || this.queue.length) {
        this.pump();
        await this.pumping;
    } }
    async close() {
        if (this.closed)
            return;
        this.closed = true;
        await this.flush();
        try {
            await this.options.sink.close();
        }
        catch {
            this.fail('SinkCloseFailed');
        }
    }
    markUnavailable() { this.fail('FileLoggingUnavailable'); }
}
/** Use the verified project root supplied by Runtime; never substitute cwd or the install cache. */
export async function createRuntimeLogger(options) {
    let sink;
    let unavailable = false;
    try {
        sink = await FileLogSink.create({ projectRoot: options.projectRoot, environment: options.environment, processInstanceId: options.processInstanceId });
    }
    catch {
        unavailable = true;
        sink = { async write() { throw new Error('FileLoggingUnavailable'); }, async close() { } };
    }
    let logger;
    try {
        logger = new RuntimeLogger({ ...options, sink });
    }
    catch (error) {
        await sink.close();
        throw error;
    }
    if (unavailable)
        logger.markUnavailable();
    return logger;
}
