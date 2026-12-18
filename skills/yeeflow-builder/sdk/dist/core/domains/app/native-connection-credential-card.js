import { NativeJsonDomObject, NativeJsonDomNode, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Complete Source ConnectionCredentialCard.ApplyValues; no alternate pointer merge algorithm. */
export class NativeConnectionCredentialCardCore {
    HashContext;
    Primitives;
    constructor(HashContext, Primitives) {
        this.HashContext = HashContext;
        this.Primitives = Primitives;
    }
    ApplyValues(config, operation, values) {
        for (const [key, path] of n(n(operation).Paths)) {
            const value = this.Primitives.Value(values, key);
            if (value === null)
                continue;
            const parts = n(path).replace(/^\/+/, '').split('/');
            let parent = config;
            for (const part of parts.slice(0, -1)) {
                if (n(parent).get(part) === null)
                    parent.set(part, new NativeJsonDomObject(undefined, undefined, this.HashContext));
                parent = n(parent.get(part)).asObject();
            }
            parent.set(parts[parts.length - 1], NativeJsonDomNode.convertFromValue(value, nativeJsonDomTypes.string));
        }
    }
}
