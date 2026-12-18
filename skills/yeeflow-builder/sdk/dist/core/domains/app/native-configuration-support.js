import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Complete original AppConfigurationSupport.cs, shared by Portal and application schema consumers. */
export class NativeAppConfigurationSupport {
    static Merge(target, patch) {
        for (const [key, value] of n(patch)) {
            if (value instanceof NativeJsonDomObject) {
                const existing = n(target).get(key);
                if (existing instanceof NativeJsonDomObject) {
                    this.Merge(existing, value);
                    continue;
                }
            }
            const cloned = value?.deepClone() ?? null;
            n(target).set(key, cloned);
        }
    }
    static AllowPartial(schema, menu = false) {
        if (schema instanceof NativeJsonDomObject) {
            const required = schema.get('required');
            if (required instanceof NativeJsonDomArray)
                for (let index = required.count - 1; index >= 0; index--) {
                    if (!menu)
                        required.removeAt(index);
                    else {
                        const name = n(required.getAt(index)).getValue(nativeJsonDomTypes.string);
                        if (name !== 'Type' && name !== 'ListID')
                            required.removeAt(index);
                    }
                }
            for (const [, value] of schema)
                this.AllowPartial(value, menu);
        }
        else if (schema instanceof NativeJsonDomArray)
            for (const value of schema)
                this.AllowPartial(value, menu);
    }
}
