import { constants } from 'node:fs';
import { lstat, open, readdir, realpath } from 'node:fs/promises';
import { isAbsolute, resolve, sep } from 'node:path';
import { performance } from 'node:perf_hooks';
import { requireValue } from '../contracts/values.js';
import { resourcePath } from '../resources/index.js';
import { resourceDigest } from './resource-release.js';
import { ExecutionObservation } from './observation.js';
export class CatalogTelemetry {
    logger;
    context;
    samples = [];
    observation = new ExecutionObservation();
    constructor(logger, context) {
        this.logger = logger;
        this.context = context;
    }
    stage(phase) {
        this.logger?.log({ level: 'DEBUG', event: 'stage.started', component: 'Catalog', ...(this.context ? { context: this.context } : {}), phase });
        return this.observation.stage(phase);
    }
    record(sample, counters = {}, finish) {
        (finish ?? this.observation.stage(sample.phase))('Succeeded', counters);
        this.samples.push({ ...sample });
        // Bounded diagnostic history; total counters/stages belong to the Run observation.
        if (this.samples.length > 128)
            this.samples.shift();
        this.logger?.log({ level: 'DEBUG', event: 'stage.finished', component: 'Catalog', ...(this.context ? { context: this.context } : {}), phase: sample.phase, status: 'Succeeded',
            durationMs: sample.durationMs, counters, workload: { records: sample.entries, inputBytes: sample.bytes },
            details: { cacheSource: sample.cache, bytes: sample.bytes } });
    }
    failed(phase, finish, code = 'CatalogReadFailed', counters = {}) {
        finish('Failed', counters);
        this.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'Catalog', ...(this.context ? { context: this.context } : {}), phase, status: 'Failed', counters, errorCode: code, retryDisposition: 'none' });
    }
    measurements() { return structuredClone(this.samples); }
}
const fingerprint = (stat) => [stat.dev, stat.ino, stat.size, stat.mtimeMs, stat.ctimeMs, stat.mode].join(':');
/** Local files only; all links (including aliases inside the root) are rejected. */
async function checkedPath(root, path) {
    requireValue(isAbsolute(root), 'AbsoluteRootRequired', 'resource');
    const absolute = resolve(root);
    requireValue(await realpath(absolute) === absolute && !(await lstat(absolute)).isSymbolicLink(), 'ReleaseSymlinkEscape', 'resource');
    let current = absolute;
    if (path !== undefined) {
        resourcePath(path);
        for (const part of path.split('/')) {
            current = resolve(current, part);
            requireValue(!(await lstat(current)).isSymbolicLink(), 'SymlinkRejected', path);
        }
        requireValue((await realpath(current)).startsWith(absolute + sep), 'PathEscape', path);
    }
    return current;
}
/** Content cache, not a mutable-resource Catalog or a Run store. Oversize files bypass retention, never access. */
export class ResourceFileCache {
    telemetry;
    maxEntries;
    maxBytes;
    entries = new Map();
    inFlight = new Map();
    bytes = 0;
    // Keep a complete resource publication and its manifest resident during scoped batch reads.
    constructor(telemetry = new CatalogTelemetry(), maxEntries = 64, maxBytes = 32 * 1024 * 1024) {
        this.telemetry = telemetry;
        this.maxEntries = maxEntries;
        this.maxBytes = maxBytes;
        requireValue(Number.isSafeInteger(maxEntries) && maxEntries >= 0 && Number.isSafeInteger(maxBytes) && maxBytes >= 0, 'InvalidCacheBounds', 'resource');
    }
    evict(key) {
        const entry = this.entries.get(key);
        if (entry)
            this.bytes -= entry.length;
        this.entries.delete(key);
    }
    occupancy() { return { entries: this.entries.size, bytes: this.bytes }; }
    async read(request) {
        const { root, relativePath, namespace, authorize, signal, expectedHash, expectedLength } = request;
        authorize();
        signal?.throwIfAborted();
        resourcePath(relativePath);
        const key = JSON.stringify([resolve(root), namespace, relativePath]);
        const started = performance.now(), finish = this.telemetry.stage('read');
        let cache = 'miss', physicalReads = 0;
        let ownedFlight;
        try {
            const path = await checkedPath(root, relativePath), before = await lstat(path), signature = fingerprint(before);
            requireValue(before.isFile() && (before.mode & 0o444) !== 0, 'UnreadableResource', relativePath);
            const previous = this.entries.get(key);
            let value;
            if (previous?.signature === signature) {
                cache = 'hit';
                value = previous;
                this.entries.delete(key);
                this.entries.set(key, previous);
            }
            else {
                cache = previous ? 'refresh' : 'miss';
                this.evict(key);
                const flightKey = key + signature;
                let flight = this.inFlight.get(flightKey);
                if (flight)
                    cache = 'reuse';
                else {
                    flight = (async () => {
                        const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
                        try {
                            requireValue(fingerprint(await handle.stat()) === signature, 'FileChangedDuringRead', relativePath);
                            physicalReads++;
                            const bytes = await handle.readFile();
                            requireValue(fingerprint(await handle.stat()) === signature
                                && fingerprint(await lstat(await checkedPath(root, relativePath))) === signature, 'FileChangedDuringRead', relativePath);
                            const content = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
                            return { content, contentHash: resourceDigest(bytes), length: bytes.length, signature };
                        }
                        finally {
                            await handle.close();
                        }
                    })();
                    this.inFlight.set(flightKey, flight);
                    // Keep the shared read until its owner finishes verification and cache insertion.
                    ownedFlight = { key: flightKey, value: flight };
                }
                value = await flight;
            }
            signal?.throwIfAborted();
            requireValue(fingerprint(await lstat(await checkedPath(root, relativePath))) === value.signature, 'FileChangedDuringRead', relativePath);
            requireValue(expectedHash === undefined || value.contentHash === expectedHash, 'FileHashMismatch', relativePath);
            requireValue(expectedLength === undefined || value.length === expectedLength, 'FileLengthMismatch', relativePath);
            if (!this.entries.has(key) && value.length <= this.maxBytes && this.maxEntries > 0) {
                // A stale concurrent reader cannot replace a newer version.
                requireValue(fingerprint(await lstat(await checkedPath(root, relativePath))) === value.signature, 'FileChangedDuringRead', relativePath);
                // Another reader can insert the same key while the final stat is pending.
                if (!this.entries.has(key)) {
                    while (this.entries.size >= this.maxEntries || this.bytes + value.length > this.maxBytes)
                        this.evict(this.entries.keys().next().value);
                    this.entries.set(key, value);
                    this.bytes += value.length;
                }
            }
            const durationMs = performance.now() - started;
            this.telemetry.record({ phase: 'read', durationMs, entries: 1, bytes: value.length, cache }, { fileReads: physicalReads, cacheHits: cache === 'hit' ? 1 : 0,
                cacheMisses: cache === 'miss' || cache === 'refresh' ? 1 : 0, cacheRefreshes: cache === 'refresh' ? 1 : 0, reuses: cache === 'reuse' ? 1 : 0 }, finish);
            return { content: value.content, contentHash: value.contentHash, length: value.length, cache, durationMs };
        }
        catch (error) {
            this.evict(key);
            this.telemetry.failed('read', finish, 'CatalogReadFailed', { fileReads: physicalReads });
            throw error;
        }
        finally {
            if (ownedFlight && this.inFlight.get(ownedFlight.key) === ownedFlight.value)
                this.inFlight.delete(ownedFlight.key);
        }
    }
    /** Fresh directory inventory; no cached listing masks additions/deletions. No file contents are read. */
    async list(root, prefix, authorize, signal) {
        authorize();
        signal?.throwIfAborted();
        if (prefix)
            resourcePath(prefix);
        const start = await checkedPath(root, prefix || undefined), paths = [];
        const walk = async (directory, path) => {
            for (const entry of await readdir(directory, { withFileTypes: true })) {
                signal?.throwIfAborted();
                requireValue(!entry.isSymbolicLink(), 'SymlinkRejected', path);
                const child = path ? path + '/' + entry.name : entry.name;
                if (entry.isDirectory())
                    await walk(await checkedPath(root, child), child);
                else {
                    requireValue(entry.isFile(), 'UnsupportedResourceFile', child);
                    paths.push(resourcePath(child));
                }
            }
        };
        await walk(start, prefix);
        return paths.sort();
    }
}
