import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../../native-json-dom.js';
import { readRequiredNativeSublistNodeString, throwNativeSublistArgument } from './native-sublist-configuration.js';
export class NativeSublistLayoutSafety {
    static *Enumerate(node) {
        if (node instanceof Obj) {
            yield node;
            const children = node.get('children');
            if (children instanceof Arr)
                yield* this.Enumerate(children);
        }
        else if (node instanceof Arr)
            for (const child of node)
                if (child !== null)
                    yield* this.Enumerate(child);
    }
    static EnsureUniqueFields(layout) {
        const fields = new Set();
        for (const editor of this.Enumerate(layout))
            if (editor.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true) {
                const binding = readRequiredNativeSublistNodeString(editor, 'binding');
                if (fields.has(binding))
                    throwNativeSublistArgument('A Sublist field may appear only once in a layout composition.');
                fields.add(binding);
            }
    }
    static EnsureBoundTargetsRetained(previous, replacement) {
        const retained = new Set();
        for (const node of this.Enumerate(replacement)) {
            const id = node.get('id')?.getValue(nativeJsonDomTypes.string);
            if (id != null)
                retained.add(id);
        }
        for (const node of this.Enumerate(previous)) {
            if (node.get('attrs')?.get('control_action') == null)
                continue;
            const id = readRequiredNativeSublistNodeString(node, 'id');
            if (!retained.has(id))
                throwNativeSublistArgument(`Layout replacement would remove Action target '${id}'. Update the existing child by ID instead of rebuilding its layout.`);
        }
    }
}
