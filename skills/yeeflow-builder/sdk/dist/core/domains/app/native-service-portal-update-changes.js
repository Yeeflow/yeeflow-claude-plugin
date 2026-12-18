import { NativeJsonDomNode, NativeJsonDomObject } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Exact ServicePortalUpdateValidator.Changes, shared with Settings without a validator-module cycle. */
export function nativeServicePortalUpdateChanges(next, before) {
    const result = new NativeJsonDomObject(undefined, undefined, n(next).hashContext);
    for (const [key, value] of next) {
        if (before?.containsKey(key) === true && NativeJsonDomNode.deepEquals(value, before.get(key)))
            continue;
        if (value instanceof NativeJsonDomObject) {
            const prior = before?.get(key);
            result.set(key, nativeServicePortalUpdateChanges(value, prior instanceof NativeJsonDomObject ? prior : null));
        }
        else
            result.set(key, value?.deepClone() ?? null);
    }
    return result;
}
