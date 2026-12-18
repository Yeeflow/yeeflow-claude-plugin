import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { tryParseNativeCurrentCultureInt32 } from '../../native-current-culture-int32.js';
function invalidPointer(pointer, read) {
    throw new NativeChildRuntimeError('ArgumentException', `'${pointer ?? ''}' is not a valid ${read ? '' : 'non-root '}JSON Pointer. (Parameter 'pointer')`, null, 'pointer');
}
const decode = (segment) => segment.replace(/~1/g, '/').replace(/~0/g, '~');
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
/** Entire original FormJsonPointer, using the shared original NumberStyles.Integer parser. */
export class NativeFormJsonPointer {
    static Parse(pointer) {
        if (pointer === null || isBuilderWhitespace(pointer) || !pointer.startsWith('/'))
            invalidPointer(pointer, false);
        const segments = pointer.split('/').slice(1);
        if (segments.length === 0 || segments.some(segment => segment.length === 0))
            invalidPointer(pointer, false);
        return segments.map(decode);
    }
    static ParseRead(pointer) {
        if (pointer === '#' || pointer === '$')
            return [];
        if (pointer.startsWith('#'))
            pointer = pointer.slice(1);
        if (pointer === '' || pointer === '/')
            return [];
        if (!pointer.startsWith('/'))
            invalidPointer(pointer, true);
        return pointer.split('/').filter(segment => segment.length > 0).map(decode);
    }
    static Get(target, pointer, currentCulture) {
        if (pointer === null || pointer.length === 0)
            return target;
        let current = target;
        for (const segment of this.ParseRead(pointer)) {
            if (current instanceof NativeJsonDomObject)
                current = current.get(segment);
            else if (current instanceof NativeJsonDomArray) {
                const index = tryParseNativeCurrentCultureInt32(segment, currentCulture);
                current = index !== null && index >= 0 && index < current.count ? current.getAt(index) : null;
            }
            else
                current = null;
            if (current === null)
                return null;
        }
        return current;
    }
    static SetElement(target, pointer, value, hashContext) {
        const node = NativeJsonDomNode.parse(value.getRawText(), undefined, {}, hashContext);
        if (node === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'JSON Pointer value must be valid JSON.');
        this.Set(target, pointer, node);
    }
    static Set(target, pointer, value) {
        const segments = this.Parse(pointer);
        let current = target;
        for (const segment of segments.slice(0, -1)) {
            if (current === null)
                nullReference();
            if (current.get(segment) === null)
                current.set(segment, new NativeJsonDomObject(undefined, undefined, current.hashContext));
            current = current.get(segment)?.asObject() ?? invalidData(`JSON definition does not contain object path '${pointer}'.`);
        }
        const cloned = value === null ? nullReference() : value.deepClone();
        if (current === null)
            nullReference();
        current.set(segments.at(-1), cloned);
    }
    static Remove(target, pointer) {
        const segments = this.Parse(pointer);
        let current = target;
        for (const segment of segments.slice(0, -1)) {
            current = current instanceof NativeJsonDomObject ? current.get(segment) : null;
            if (current === null)
                return;
        }
        if (current instanceof NativeJsonDomObject)
            current.remove(segments.at(-1));
    }
    static Combine(parent, child) {
        if (child === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        return `${parent ?? ''}/${child.replace(/~/g, '~0').replace(/\//g, '~1')}`;
    }
}
