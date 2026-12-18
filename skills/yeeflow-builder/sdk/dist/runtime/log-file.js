import { access, chmod, mkdir, lstat, open, readdir, stat, unlink } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join, resolve, isAbsolute } from 'node:path';
import { requireValue } from '../contracts/values.js';
import config from './log-policy.generated.js';
import { canonicalLocalPath } from './local-path.js';
/** Only own closed logs are rotated/cleaned. An exclusive .active lease protects concurrent processes. */
export class FileLogSink {
    options;
    environmentRoot;
    path;
    handle;
    active;
    activePath;
    lease;
    bytes = 0;
    rotation = 0;
    currentPath;
    constructor(options, environmentRoot, path) {
        this.options = options;
        this.environmentRoot = environmentRoot;
        this.path = path;
        this.currentPath = path;
    }
    static async create(options) {
        requireValue(isAbsolute(options.projectRoot) && ['uat', 'production'].includes(options.environment) && /^[a-zA-Z0-9_-]{1,80}$/.test(options.processInstanceId), 'InvalidLogPath', 'logging');
        const root = resolve(options.projectRoot);
        requireValue(await canonicalLocalPath(root) === root && (await stat(root)).isDirectory(), 'InvalidProjectRoot', 'logging');
        await access(root, constants.W_OK);
        let directory = root;
        const date = (options.now?.() ?? new Date()).toISOString().slice(0, 10);
        for (const segment of ['.ai-builder', 'logs', 'shared-builder', options.environment, date]) {
            directory = join(directory, segment);
            await mkdir(directory, { mode: 0o700 }).catch(error => { if (error.code !== 'EEXIST')
                throw error; });
            const info = await lstat(directory);
            requireValue(info.isDirectory() && !info.isSymbolicLink(), 'LogPathEscape', 'logging');
            await chmod(directory, 0o700);
        }
        const sink = new FileLogSink(options, join(root, '.ai-builder/logs/shared-builder', options.environment), join(directory, options.processInstanceId + '.jsonl'));
        try {
            sink.lease = await open(sink.path + '.lease', 'wx', 0o600);
            sink.active = await open(sink.path + '.active', 'wx', 0o600);
            sink.activePath = sink.path + '.active';
            sink.handle = await open(sink.path, 'wx', 0o600);
            await sink.clean();
            return sink;
        }
        catch (error) {
            await sink.handle?.close();
            if (sink.active) {
                await sink.active.close();
                await unlink(sink.activePath).catch(() => { });
            }
            if (sink.lease) {
                await sink.lease.close();
                await unlink(sink.path + '.lease').catch(() => { });
            }
            throw error;
        }
    }
    async write(line) {
        requireValue(this.handle, 'LogSinkClosed', 'logging');
        const size = Buffer.byteLength(line);
        if (this.bytes + size > config.policy.rotationFileBytes) {
            await this.handle.close();
            this.handle = undefined;
            await this.active?.close();
            this.active = undefined;
            if (this.activePath)
                await unlink(this.activePath);
            this.activePath = undefined;
            this.currentPath = this.path.replace(/\.jsonl$/, `.${++this.rotation}.jsonl`);
            this.active = await open(this.currentPath + '.active', 'wx', 0o600);
            this.activePath = this.currentPath + '.active';
            this.handle = await open(this.currentPath, 'wx', 0o600);
            this.bytes = 0;
            await this.clean();
        }
        await this.handle.writeFile(line, 'utf8');
        this.bytes += size;
    }
    async close() {
        await this.handle?.close();
        this.handle = undefined;
        await this.active?.close();
        this.active = undefined;
        if (this.activePath)
            await unlink(this.activePath).catch(error => { if (error.code !== 'ENOENT')
                throw error; });
        this.activePath = undefined;
        await this.lease?.close();
        this.lease = undefined;
        await unlink(this.path + '.lease').catch(error => { if (error.code !== 'ENOENT')
            throw error; });
    }
    async clean() {
        const cutoff = (this.options.now?.() ?? new Date()).getTime() - config.environments[this.options.environment].retentionDays * 86400000;
        const files = [];
        for (const day of await readdir(this.environmentRoot, { withFileTypes: true })) {
            if (!day.isDirectory() || !/^\d{4}-\d{2}-\d{2}$/.test(day.name))
                continue;
            for (const file of await readdir(join(this.environmentRoot, day.name), { withFileTypes: true })) {
                if (!file.isFile() || !/^[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(file.name))
                    continue;
                const path = join(this.environmentRoot, day.name, file.name);
                const info = await stat(path).catch(() => null);
                if (!info)
                    continue;
                const active = await lstat(path + '.active').then(() => true, () => false);
                files.push({ path, size: info.size, modified: info.mtimeMs, active });
            }
        }
        let total = files.reduce((sum, file) => sum + file.size, 0);
        for (const file of files.sort((a, b) => a.modified - b.modified)) {
            if (file.active || (file.modified >= cutoff && total <= config.policy.maxEnvironmentBytes))
                continue;
            // Recheck the active marker immediately before deleting; no active or business files.
            if (await lstat(file.path + '.active').then(() => true, () => false))
                continue;
            await unlink(file.path).catch(error => { if (error.code !== 'ENOENT')
                throw error; });
            total -= file.size;
        }
    }
}
