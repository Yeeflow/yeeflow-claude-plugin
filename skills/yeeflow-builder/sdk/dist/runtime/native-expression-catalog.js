import { NativeChildRuntimeError } from './native-child-errors.js';
import { tryGetNativeFormulaCatalogJson } from './native-formula-catalog.js';
/** Actual existing Catalog and AllowedResourceScopes, with the original Expression missing-resource error. */
export async function getNativeExpressionCatalogJson(context, path, signal) {
    const document = await tryGetNativeFormulaCatalogJson(context, path, signal);
    if (document === null)
        throw new NativeChildRuntimeError('InvalidOperationException', `Expression resource '${path}' was not found.`);
    return document;
}
