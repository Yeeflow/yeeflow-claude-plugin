import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
/** Complete Source positional record and its two optional null defaults. */
export class NativeConnectionAssembly {
    Definition;
    Errors;
    SchemaResources;
    MissingCredentials;
    constructor(Definition, Errors, SchemaResources = null, MissingCredentials = null) {
        this.Definition = Definition;
        this.Errors = Errors;
        this.SchemaResources = SchemaResources;
        this.MissingCredentials = MissingCredentials;
    }
}
export class NativeConnectionConfigurationException extends NativeChildRuntimeError {
    Errors;
    constructor(Errors) {
        super('ArgumentException', 'Approved connection settings require additional input.');
        this.Errors = Errors;
    }
}
/** Complete Source ConnectionConfigurationBuilder pointer/merge/masking helpers. */
export class NativeConnectionConfigurationBuilderCore {
    static IsMasked(value) {
        if (!(value instanceof NativeJsonDomValue))
            return false;
        const result = value.tryGetValue('System.String');
        if (!result.success)
            return false;
        const text = trimBuilderWhitespace(result.value);
        if (text.length === 0)
            return false;
        for (const character of text)
            if (character !== '*')
                return false;
        return true;
    }
    static Get(root, pointer) {
        let current = root;
        for (const segment of this.Segments(pointer))
            current = current instanceof Obj ? current.get(segment) : null;
        return current;
    }
    static Remove(root, pointer) {
        const parts = this.Segments(pointer);
        let current = root;
        if (parts.length === 0)
            throwRange();
        for (const part of parts.slice(0, -1)) {
            const next = current?.get(part) ?? null;
            current = next instanceof Obj ? next : null;
        }
        current?.remove(parts[parts.length - 1]);
    }
    static Segments(pointer) { return n(pointer).split('/').slice(1).map(part => part.replaceAll('~1', '/').replaceAll('~0', '~')); }
    static Merge(target, changes) {
        for (const [key, property] of n(changes)) {
            const old = n(target).get(key);
            if (old instanceof Obj && property instanceof Obj)
                this.Merge(old, property);
            else
                target.set(key, property?.deepClone() ?? null);
        }
    }
}
function throwRange() { throw new NativeChildRuntimeError('ArgumentOutOfRangeException', 'Specified argument was out of the range of valid values.'); }
