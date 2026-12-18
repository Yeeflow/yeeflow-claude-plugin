import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from './native-child-errors.js';
/** Original GetJsonAsync/TryGetJsonAsync, shared by resource Tools and staged validation. */
export async function tryGetNativeFormulaCatalogJson(context, path, signal) {
    const document = await context.ResourceCatalog.GetAsync(path, context.AllowedResourceScopes, signal);
    return document === null ? null : new NativeJsonElement(document.Content).clone();
}
export async function getNativeFormulaCatalogJson(context, path, signal) {
    const result = await tryGetNativeFormulaCatalogJson(context, path, signal);
    if (result === null)
        throw new NativeChildRuntimeError('InvalidOperationException', `Formula resource '${path}' is unavailable.`);
    return result;
}
