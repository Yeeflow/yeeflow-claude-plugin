import { constants } from 'node:fs';
import { lstat, open, readdir, realpath } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { exact, requireValue } from '../contracts/values.js';
import { JsonSchemaValidationError } from '../core/index.js';
import { contentHash } from './protocol.js';
import { atomicReplace, errorCode, privateDirectory } from './step-file.js';
import { asJson, currentAttempt } from './step-record.js';
export function schemaValidationDiagnostic(error) {
    if (!(error instanceof JsonSchemaValidationError) || error.code !== 'AppSchemaConst')
        return;
    const { path, schemaPath, expectedConst, actualConst } = error.issues[0];
    // Only expose local Schema pointers and their fixed-shape instance paths.
    if (!/^#(?:\/[A-Za-z0-9_$-]+)*\/const$/.test(schemaPath) || !/^(?:\/[A-Za-z0-9_-]+)*$/.test(path))
        return;
    return { invalidPaths: [path], schemaPath: schemaPath.slice(1), ...(expectedConst !== undefined ? { expectedConst, actualConst } : {}) };
}
// Logger IDs hash raw text (not canonical JSON); preserve that correlation across diagnostics.
const logRef = (value) => typeof value === 'string' && /^id:[a-f0-9]{24}$/.test(value) ? value : 'id:' + createHash('sha256').update(String(value)).digest('hex').slice(0, 24);
const enums = {
    level: ['TRACE', 'DEBUG', 'INFO', 'WARN', 'ERROR'], event: ['runtime.started', 'stage.started', 'stage.finished', 'step.transitioned', 'run.statistics', 'runtime.error', 'logging.degraded'],
    component: ['Runtime', 'CLI', 'Worker', 'Bridge', 'HostMcpAdapter', 'Catalog', 'Store'], environment: ['uat', 'production'], host: ['codex', 'claude', 'workbuddy', 'product'],
    phase: ['startup', 'read', 'model', 'build', 'compile', 'validate', 'diff', 'prepare', 'handoff', 'save', 'publish', 'receipt', 'recovery'],
    status: ['Pending', 'Prepared', 'Submitting', 'Accepted', 'Succeeded', 'Failed', 'WaitingManual', 'Unknown', 'Cancelled', 'Restored', 'WriterRecovered', 'AtomicWrite'],
    retryDisposition: ['none', 'manual'], observationSource: ['runtime-direct', 'host-reported', 'unavailable']
};
const numberKeys = new Set(['fields', 'controls', 'nodes', 'records', 'inputBytes', 'artifactBytes', 'startup', 'read', 'model', 'build', 'compile', 'validate', 'diff', 'prepare', 'handoff', 'save', 'publish', 'receipt', 'recovery', 'userWait', 'queueWait',
    'modelCalls', 'mcpCalls', 'fileReads', 'fileWrites', 'cacheHits', 'cacheMisses', 'cacheRefreshes', 'initializations', 'reuses', 'retries', 'repairs', 'inputTokens', 'outputTokens']);
const errorCodes = new Set(['FileActionMismatch', 'RevisionConflict', 'AttemptConflict', 'ReceiptConflict', 'ReceiptTargetMismatch', 'ReceiptKindMismatch', 'MissingFixedRequest', 'AdapterBindingMismatch',
    'AdapterConnectionMismatch', 'ReadPreparationBindingMismatch', 'StorePersistenceFailed', 'LocalWriterConflict', 'SharedTargetPausedOrOwned', 'StepNotSubmittable', 'RunBindingMismatch', 'AttemptNotRetryable',
    'TrustedHostUnavailable', 'RequiredHostCapabilityUnavailable', 'UntrustedHostEvidence', 'SubmissionReceiptMissing', 'CliOperationFailed', 'LoggingDegraded']);
/** Strong projection even for corrupt/injected logs: no free text, nested payloads, credentials or sessions. */
export function diagnosticRecord(value) {
    requireValue(value !== null && typeof value === 'object' && !Array.isArray(value), 'InvalidDiagnosticRecord', 'log');
    const raw = value, record = {};
    for (const [key, choices] of Object.entries(enums))
        if (choices.includes(String(raw[key])))
            record[key] = raw[key];
    if (typeof raw.timestamp === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(raw.timestamp))
        record.timestamp = raw.timestamp;
    for (const key of ['requestId', 'traceId', 'parentRequestId', 'runId', 'planRef', 'stepKey', 'actionRef', 'targetRef', 'serverRequestId', 'processInstanceId', 'adapterBinding', 'errorCode'])
        if (raw[key] !== undefined)
            record[key] = logRef(raw[key]);
    if (typeof raw.errorCode === 'string' && errorCodes.has(raw.errorCode))
        record.errorCode = raw.errorCode;
    for (const key of ['contractHash', 'resourceSnapshotHash', 'artifactHash', 'requestHash'])
        if (typeof raw[key] === 'string' && /^[a-f0-9]{64}$/.test(raw[key]))
            record[key] = raw[key];
    for (const key of ['eventSequence', 'attempt', 'droppedCount', 'durationMs'])
        if (typeof raw[key] === 'number' && Number.isFinite(raw[key]) && raw[key] >= 0)
            record[key] = raw[key];
    for (const key of ['complete', 'loggingDegraded', 'truncated'])
        if (typeof raw[key] === 'boolean')
            record[key] = raw[key];
    for (const key of ['workload', 'timings', 'counters'])
        if (raw[key] && typeof raw[key] === 'object') {
            record[key] = Object.fromEntries(Object.entries(raw[key]).filter(([name, number]) => numberKeys.has(name) && typeof number === 'number' && Number.isFinite(number) && number >= 0));
        }
    return record;
}
export function diagnosticRun(run) {
    return { runRef: logRef(run.identity.runId), revision: run.revision, cancelled: run.cancelled,
        steps: run.steps.map(step => {
            const attempt = currentAttempt(step);
            return { stepRef: logRef(step.definition.stepKey), attempt: attempt.attempt,
                state: attempt.state, evidenceLevel: attempt.evidenceLevel, ...(attempt.result ? { resultStatus: attempt.result.status } : {}),
                ...(attempt.fileAction ? { actionRef: logRef(attempt.fileAction.actionRef) } : {}) };
        }) };
}
export function diagnosticStatus(logger) {
    return { sdkVersion: '0.1.0', protocolVersion: '1.0', logging: logger.effectiveConfiguration(),
        hostIntermediateState: 'unavailable', hostSession: 'excluded', upload: false, performanceLimits: false };
}
export async function diagnosticLogs(projectRoot, environment, query = {}) {
    projectRoot = resolve(projectRoot);
    requireValue(['uat', 'production'].includes(environment) && await realpath(projectRoot) === projectRoot, 'DiagnosticPathEscape', 'logs');
    exact(query, [], ['limit', 'cursor', 'runId', 'stepKey', 'traceId'], 'query');
    const limit = query.limit ?? 100;
    requireValue(Number.isSafeInteger(limit) && limit >= 1 && limit <= 200, 'InvalidDiagnosticLimit', 'limit');
    for (const key of ['runId', 'stepKey', 'traceId'])
        requireValue(query[key] === undefined || typeof query[key] === 'string', 'InvalidDiagnosticFilter', key);
    if (query.cursor) {
        exact(query.cursor, ['file', 'offset'], [], 'cursor');
        requireValue(/^\d{4}-\d\d-\d\d\/[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(query.cursor.file)
            && Number.isSafeInteger(query.cursor.offset) && query.cursor.offset >= 0, 'InvalidDiagnosticCursor', 'cursor');
    }
    const root = join(projectRoot, '.ai-builder/logs/shared-builder', environment), files = [];
    try {
        requireValue(await realpath(root) === root, 'DiagnosticPathEscape', 'logs');
        for (const day of await readdir(root, { withFileTypes: true }))
            if (day.isDirectory() && /^\d{4}-\d\d-\d\d$/.test(day.name)) {
                for (const file of await readdir(join(root, day.name), { withFileTypes: true }))
                    if (file.isFile() && /^[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(file.name))
                        files.push(day.name + '/' + file.name);
            }
    }
    catch (error) {
        if (errorCode(error) !== 'ENOENT')
            throw error;
    }
    files.sort();
    if (query.cursor)
        requireValue(files.includes(query.cursor.file), 'DiagnosticCursorUnavailable', 'cursor');
    const records = [];
    let scannedBytes = 0, malformed = 0, incomplete = false;
    for (const file of files) {
        if (query.cursor && file < query.cursor.file)
            continue;
        let offset = query.cursor?.file === file ? query.cursor.offset : 0;
        requireValue(await realpath(join(root, file)) === join(root, file), 'DiagnosticPathEscape', 'logs');
        const handle = await open(join(root, file), constants.O_RDONLY | constants.O_NOFOLLOW);
        try {
            const info = await handle.stat();
            requireValue(info.isFile() && offset <= info.size, 'DiagnosticCursorUnavailable', 'cursor');
            while (offset < info.size) {
                const buffer = Buffer.alloc(Math.min(16385, info.size - offset));
                const { bytesRead } = await handle.read(buffer, 0, buffer.length, offset);
                const end = buffer.subarray(0, bytesRead).indexOf(10);
                if (end < 0) {
                    incomplete = true;
                    break;
                } // Partial/oversize tail is never decoded as a receipt or payload.
                offset += end + 1;
                scannedBytes += end + 1;
                try {
                    const record = diagnosticRecord(JSON.parse(buffer.subarray(0, end).toString('utf8')));
                    if (Object.entries(query).filter(([key]) => ['runId', 'stepKey', 'traceId'].includes(key)).every(([key, value]) => record[key] === logRef(value)))
                        records.push(record);
                }
                catch {
                    malformed++;
                }
                if (records.length >= limit || scannedBytes >= 1024 * 1024)
                    return { records, scannedBytes, malformed, incomplete, continuation: { file, offset } };
            }
        }
        finally {
            await handle.close();
        }
    }
    return { records, scannedBytes, malformed, incomplete, continuation: null };
}
export async function exportDiagnostics(projectRoot, environment, logger, query, outputDirectory, run) {
    projectRoot = resolve(projectRoot);
    const directory = resolve(outputDirectory), parent = join(projectRoot, '.ai-builder');
    requireValue(relative(parent, directory) !== '' && !relative(parent, directory).startsWith('..'), 'DiagnosticOutputEscape', 'directory');
    await privateDirectory(directory);
    requireValue((await lstat(directory)).isDirectory(), 'DiagnosticOutputEscape', 'directory');
    const logs = await diagnosticLogs(projectRoot, environment, query);
    const status = diagnosticStatus(logger);
    // Local absolute log path belongs to status, but exported diagnostics keep only policy and a project-relative path.
    status.logging.path = status.logging.path.startsWith(projectRoot + '/') ? relative(projectRoot, status.logging.path) : 'stderr-or-custom-sink';
    const bundle = { formatVersion: '1.0', status, ...(run ? { run: diagnosticRun(run) } : {}), logs,
        exclusions: ['business-bodies', 'credentials', 'host-sessions'], uploaded: false };
    const path = join(directory, 'diagnostics-' + randomUUID() + '.json');
    await atomicReplace(path, JSON.stringify(bundle));
    return { path, bundleHash: contentHash(asJson(bundle)), records: logs.records.length, continuation: logs.continuation, uploaded: false };
}
