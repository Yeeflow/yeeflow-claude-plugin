import { realpathSync } from 'node:fs';
import { realpath } from 'node:fs/promises';
/** Some restricted Windows hosts deny async realpath while allowing synchronous canonicalization. */
export async function canonicalLocalPath(path) {
    try {
        return await realpath(path);
    }
    catch (error) {
        if (process.platform !== 'win32' || error?.code !== 'EPERM')
            throw error;
        return realpathSync(path);
    }
}
