import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value } from '../../native-json-dom.js';
import { nativeListObject, nativeListEnumerable } from './native-definition-projection.js';
export function escapeNativeListReferencePath(value) { return value.replaceAll('~', '~0').replaceAll('/', '~1'); }
/** Complete original DataListDefinitionDeletion.FindReference, including display-text exclusions and invariant bounded regex. */
export function findNativeListDefinitionReference(node, aliases, path, regex) {
    if (nativeListObject(aliases).size === 0)
        return null;
    if (node instanceof Obj) {
        for (const [key, value] of node) {
            if (['Title', 'title', 'Name', 'name', 'Description', 'description', 'DisplayName', 'label', 'placeholder'].includes(key))
                continue;
            const nestedPath = (path ?? '') + '/' + escapeNativeListReferencePath(key);
            if (aliases.has(key))
                return nestedPath;
            const found = findNativeListDefinitionReference(value, aliases, nestedPath, regex);
            if (found !== null)
                return found;
        }
    }
    else if (node instanceof Arr) {
        for (let index = 0; index < node.count; index++) {
            const found = findNativeListDefinitionReference(node.getAt(index), aliases, (path ?? '') + '/' + index, regex);
            if (found !== null)
                return found;
        }
    }
    else if (node instanceof Value) {
        const string = node.tryGetValue('System.String');
        if (string.success && string.value !== null) {
            const text = string.value;
            if (aliases.has(text))
                return path;
            if (text.length <= 1_000_000)
                for (const alias of nativeListEnumerable(aliases)) {
                    if (regex.IsMatch(text, '(?<![A-Za-z0-9_])' + regex.Escape(alias) + '(?![A-Za-z0-9_])', 512, regex.FromMilliseconds(100)))
                        return path;
                }
        }
        else {
            const numeric = node.tryGetValue('System.Int64');
            if (numeric.success && aliases.has(numeric.value.toString()))
                return path;
        }
    }
    return null;
}
