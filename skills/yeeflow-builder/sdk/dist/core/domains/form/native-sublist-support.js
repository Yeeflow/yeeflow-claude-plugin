import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Complete original SublistConfigureTool.RequireObject, shared with legacy initialization. */
export function requireNativeSublistObject(source, name) {
    const object = n(source).get(name)?.asObject();
    if (object === undefined)
        throw new NativeChildRuntimeError('InvalidDataException', `Sublist must contain object '${name}'.`);
    return object;
}
