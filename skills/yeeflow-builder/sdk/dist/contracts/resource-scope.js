import { ordinalIgnoreCaseKey as builderOrdinalCase } from './ordinal.js';
import { requireValue } from './values.js';
/** Canonical release paths have no aliases; resource-kind prefix is retained. */
export function resourcePath(path) {
    requireValue(typeof path === 'string' && path.length > 0 && !path.includes('\\') && !/[\x00-\x1f\x7f:%?#]/.test(path)
        && path.split('/').every(part => part && part !== '.' && part !== '..'), 'PathEscape', 'resource');
    requireValue(!path.startsWith('resources/'), 'ResourceRootPrefix', path);
    return path;
}
export function normalizedScopes(scopes) {
    return scopes.map(scope => builderOrdinalCase(resourcePath(scope.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')))
        .replace(/[A-Z]/g, character => character.toLowerCase()));
}
export function scopeAllows(path, scopes) {
    const parts = builderOrdinalCase(path).split('/');
    const scope = parts.length === 2 ? parts[0] : parts.slice(1).join('/');
    return scopes.some(value => { const allowed = builderOrdinalCase(value); return scope === allowed || scope.startsWith(allowed + '/'); });
}
