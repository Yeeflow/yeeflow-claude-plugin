import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { exact, requireValue } from '../contracts/values.js';
import { resourceDigest } from './resource-release.js';
export const OBJECT_ROUTES_PATH = 'object-routes.json';
export async function verifyPublishedObjectRoutes(sdkRoot, component, environment, resourceVersion) {
    // Older installed releases do not include an object route index.
    if (component === undefined)
        return;
    const { path, length, sha256 } = exact(component, ['path', 'length', 'sha256'], [], 'objectRoutes');
    requireValue(path === OBJECT_ROUTES_PATH, 'ObjectRoutesPublicationMismatch', 'path');
    const file = join(sdkRoot, path);
    requireValue((await lstat(file)).isFile(), 'ObjectRoutesPublicationMismatch', path);
    const bytes = await readFile(file);
    requireValue(bytes.length === length && resourceDigest(bytes) === sha256, 'ObjectRoutesPublicationMismatch', path);
    const index = JSON.parse(bytes.toString('utf8'));
    requireValue(index.formatVersion === 'builder-object-routes-1.0' && index.environment === environment
        && index.resourceVersion === resourceVersion, 'ObjectRoutesPublicationMismatch', path);
    return index;
}
