import { requireValue } from '../contracts/values.js';
import { builderOrdinalCase } from './ordinal.js';
import { scopeAllows } from '../contracts/resource-scope.js';
export { resourcePath, normalizedScopes, scopeAllows } from '../contracts/resource-scope.js';
export { builderOrdinalCase } from './ordinal.js';
export { projectProviderSchema } from './provider-model.js';
export { isBuilderWhitespace } from '../contracts/text.js';
export function catalogKind(path) {
    if (builderOrdinalCase(path) === 'PROMPTS/ACTION/HOST-CAPABILITIES.JSON')
        return 'Prompt';
    const kinds = { schemas: 'Schema', samples: 'Sample', skills: 'Skill',
        'best-practices': 'BestPractice', 'custom-code-compiler': 'Sdk', defaults: 'Default', timezone: 'Timezone', sdk: 'Sdk' };
    return kinds[path.split('/')[0].toLowerCase()];
}
/** Native Catalog spelling and scope semantics; fixed-publication paths are resolved separately. */
export function builderResourcePath(path) {
    requireValue(typeof path === 'string' && !!path.trim(), 'InvalidResourcePath', 'resource');
    const normalized = path.replace(/\\/g, '/').replace(/^\/+/, '');
    requireValue(normalized.split('/').every(part => part && part !== '.' && part !== '..'), 'InvalidResourcePath', path);
    return normalized;
}
export function builderScopeAllows(path, scopes) {
    if (path.split('/').length < 2)
        return false;
    return scopeAllows(path, scopes.map(scope => scope.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')));
}
