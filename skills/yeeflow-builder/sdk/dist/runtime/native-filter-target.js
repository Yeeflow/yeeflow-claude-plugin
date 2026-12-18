import { NativeJsonValueError } from '../contracts/index.js';
import { routeNativeFilterTarget, parseNativeFilterTargetDocument, enumerateNativeFilterSchemaOwners, collectNativeFilterSchemaPaths } from '../core/index.js';
export async function resolveNativeFilterTarget(host, path, signal) {
    const knowledge = host.knowledge, definition = knowledge === undefined ? await host.getOrInitializeDefinitionAsync(signal) : null;
    return routeNativeFilterTarget(path, definition, knowledge, host.hashContext, value => host.tryParseInt32(value));
}
export async function resolveDefaultNativeFilterTarget(host, signal) {
    const definition = await host.getOrInitializeDefinitionAsync(signal), root = parseNativeFilterTargetDocument(definition, host.hashContext), paths = new Set();
    for (const { owner, path, schemaPath, scopes } of enumerateNativeFilterSchemaOwners(root, '')) {
        const document = await host.resourceCatalog.GetAsync(schemaPath, scopes, signal);
        if (document !== null)
            collectNativeFilterSchemaPaths(owner, path, document.Content, host.hashContext, paths);
    }
    if (paths.size !== 1)
        throw new NativeJsonValueError('ArgumentException', paths.size === 0 ? 'No Schema property marked isDataFilter=true is available; supply an explicit path.'
            : 'Multiple Data Filter properties are available; supply an explicit path: ' + host.orderStrings([...paths]).join(', '));
    return resolveNativeFilterTarget(host, [...paths][0], signal);
}
