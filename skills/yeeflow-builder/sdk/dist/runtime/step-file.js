import { constants } from 'node:fs';
import { link, lstat, mkdir, open, readdir, rename, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { hostname } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { canonicalJson, requireValue } from '../contracts/values.js';
import { asJson, same } from './step-record.js';
import { canonicalLocalPath } from './local-path.js';
export function errorCode(error) { return error?.code; }
export async function privateDirectory(path) {
    const directory = resolve(path), parent = dirname(directory);
    if (directory !== parent)
        await privateDirectory(parent);
    const info = await lstat(directory).catch(async (error) => {
        if (directory === parent || errorCode(error) !== 'ENOENT')
            throw error;
        try {
            await mkdir(directory, { mode: 0o700 });
        }
        catch (error) {
            if (errorCode(error) !== 'EEXIST')
                throw error;
        }
        return lstat(directory);
    });
    requireValue(info.isDirectory() && await canonicalLocalPath(directory) === directory, 'StorePathEscape', 'directory');
    return directory;
}
export async function readPrivate(path) {
    const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
        requireValue((await file.stat()).isFile(), 'InvalidStoreFile', 'file');
        return await file.readFile('utf8');
    }
    finally {
        await file.close();
    }
}
async function syncDirectory(path) {
    if (process.platform === 'win32')
        return;
    const file = await open(path, constants.O_RDONLY);
    try {
        await file.sync();
    }
    finally {
        await file.close();
    }
}
/** Atomic replace with file fsync and, outside Windows, parent-directory fsync. */
export async function atomicReplace(path, content, fault, revision) {
    const temporary = join(dirname(path), '.' + randomUUID() + '.tmp');
    const point = (point) => fault?.({ point, path, ...(revision === undefined ? {} : { revision }) });
    try {
        await point('beforeWrite');
        const file = await open(temporary, 'wx', 0o600);
        try {
            await file.writeFile(content, 'utf8');
            await file.sync();
        }
        finally {
            await file.close();
        }
        await point('afterFileSync');
        await point('beforeRename');
        // No existing symlink may be replaced as a purported Store record.
        try {
            requireValue((await lstat(path)).isFile(), 'InvalidStoreFile', 'file');
        }
        catch (error) {
            if (errorCode(error) !== 'ENOENT')
                throw error;
        }
        await rename(temporary, path);
        await point('afterRename');
        await syncDirectory(dirname(path));
        await point('afterDirectorySync');
    }
    finally {
        try {
            await unlink(temporary);
        }
        catch (error) {
            if (errorCode(error) !== 'ENOENT')
                throw error;
        }
    }
}
/** Content-addressed retained originals are created exclusively and never overwritten. */
export async function retainFile(path, content) {
    await privateDirectory(dirname(path));
    let file;
    try {
        file = await open(path, 'wx', 0o600);
    }
    catch (error) {
        if (errorCode(error) !== 'EEXIST')
            throw error;
        requireValue(await readPrivate(path) === content, 'RetainedFileMismatch', 'file');
        return;
    }
    try {
        await file.writeFile(content, 'utf8');
        await file.sync();
    }
    finally {
        await file.close();
    }
    await syncDirectory(dirname(path));
}
async function linkPrivateFile(path, content) {
    const temporary = join(dirname(path), '.' + randomUUID() + '.tmp'), file = await open(temporary, 'wx', 0o600);
    try {
        try {
            await file.writeFile(content);
            await file.sync();
        }
        finally {
            await file.close();
        }
        await link(temporary, path);
    }
    finally {
        await unlink(temporary);
    }
}
/** Publish a complete private file without overwriting a concurrent writer. */
export async function createPrivateFile(path, content) {
    await linkPrivateFile(path, content);
    await syncDirectory(dirname(path));
}
async function claimWriter(path, owner) {
    await linkPrivateFile(path, canonicalJson(asJson(owner)));
}
export class LocalWriter {
    directory;
    lock;
    recovery;
    constructor(directory) {
        this.directory = directory;
        this.lock = join(directory, 'writer.json');
        this.recovery = join(directory, 'recovery.json');
    }
    async owner() {
        try {
            return JSON.parse(await readPrivate(this.lock));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return undefined;
            throw error;
        }
    }
    async recovering() {
        try {
            await lstat(this.recovery);
            return true;
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return false;
            throw error;
        }
    }
    async withWriter(action) {
        requireValue(!await this.recovering(), 'WriterRecoveryActive', 'writer');
        const owner = { token: randomUUID(), pid: process.pid, machine: hostname() };
        try {
            await claimWriter(this.lock, owner);
        }
        catch (error) {
            if (errorCode(error) === 'EEXIST')
                throw new Error('LocalWriterConflict');
            throw error;
        }
        try {
            await syncDirectory(this.directory);
            requireValue(!await this.recovering(), 'WriterRecoveryActive', 'writer');
            return await action();
        }
        finally {
            // Never remove another writer's lock, including after an external/manual edit.
            const retained = await this.owner();
            if (retained && same(retained, owner))
                await unlink(this.lock);
        }
    }
    /** Explicit local crash recovery. No timeout, stale lease guessing or automatic lock stealing. */
    async recover(expectedToken) {
        try {
            await claimWriter(this.recovery, { token: randomUUID(), pid: process.pid, machine: hostname() });
        }
        catch (error) {
            if (errorCode(error) === 'EEXIST')
                throw new Error('WriterRecoveryActive');
            throw error;
        }
        try {
            const owner = await this.owner();
            requireValue(owner && owner.token === expectedToken && owner.machine === hostname() && Number.isSafeInteger(owner.pid) && owner.pid > 0, 'WriterRecoveryIdentityMismatch', 'writer');
            let dead = false;
            try {
                process.kill(owner.pid, 0);
            }
            catch (error) {
                dead = errorCode(error) === 'ESRCH';
            }
            requireValue(dead, 'WriterStillAliveOrUnverifiable', 'writer');
            requireValue(same(await this.owner(), owner), 'WriterRecoveryIdentityMismatch', 'writer');
            await unlink(this.lock);
            await syncDirectory(this.directory);
        }
        finally {
            await unlink(this.recovery);
        }
    }
}
export async function runFiles(directory) {
    return (await readdir(directory)).filter(name => /^[a-f0-9]{64}\.json$/.test(name)).sort();
}
