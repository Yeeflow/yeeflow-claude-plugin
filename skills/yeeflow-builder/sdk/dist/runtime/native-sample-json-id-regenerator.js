import { randomUUID } from 'node:crypto';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes, NativeJsonDictionary } from '../core/index.js';
/** Complete original SampleJsonIdRegenerator; shared Runtime owns the actual fresh GUID producer. */
export class NativeSampleJsonIdRegenerator {
    static CreateId() { return randomUUID(); }
    static RegenerateIds(sample) {
        if (sample instanceof NativeJsonDomObject) {
            if (sample.containsKey('id') && !sample.containsKey('exprType'))
                sample.set('id', NativeJsonDomValue.create(this.CreateId(), nativeJsonDomTypes.string));
            for (const [, value] of [...sample])
                this.RegenerateIds(value);
        }
        else if (sample instanceof NativeJsonDomArray) {
            for (const child of sample)
                this.RegenerateIds(child);
        }
    }
    static RegenerateControlIds(control) {
        if (control instanceof NativeJsonDomArray) {
            for (const child of control)
                this.RegenerateControlIds(child);
            return;
        }
        if (!(control instanceof NativeJsonDomObject))
            return;
        control.set('id', NativeJsonDomValue.create(this.CreateId(), nativeJsonDomTypes.string));
        const children = control.get('children');
        if (children instanceof NativeJsonDomArray)
            for (const child of children)
                this.RegenerateControlIds(child);
    }
}
/** Original FormInitTool reserved-ID collect/rewrite, including allocation before duplicate TryAdd. */
export function regenerateNativeReservedFormIds(form, reservedId) {
    const ids = new NativeJsonDictionary({ kind: 'string' });
    const stringValue = (node) => node instanceof NativeJsonDomValue ? node.tryGetValue(nativeJsonDomTypes.string) : null;
    function collect(node) {
        if (node instanceof NativeJsonDomObject) {
            const value = stringValue(node.get('id'));
            if (value?.success)
                ids.tryAdd(value.value, NativeSampleJsonIdRegenerator.CreateId());
            for (const [, child] of node)
                collect(child);
        }
        else if (node instanceof NativeJsonDomArray)
            for (const child of node)
                collect(child);
    }
    function rewrite(node) {
        if (node instanceof NativeJsonDomObject) {
            for (const [key, child] of [...node]) {
                const value = stringValue(child), replacement = value?.success ? ids.tryGetValue(value.value) : null;
                if (replacement?.found)
                    node.set(key, NativeJsonDomValue.create(replacement.value, nativeJsonDomTypes.string));
                else
                    rewrite(child);
            }
        }
        else if (node instanceof NativeJsonDomArray) {
            for (let index = 0; index < node.count; index++) {
                const child = node.getAt(index), value = stringValue(child), replacement = value?.success ? ids.tryGetValue(value.value) : null;
                if (replacement?.found)
                    node.setAt(index, NativeJsonDomValue.create(replacement.value, nativeJsonDomTypes.string));
                else
                    rewrite(child);
            }
        }
    }
    collect(form);
    const original = stringValue(form.get('id'));
    if (original?.success)
        ids.set(original.value, reservedId);
    rewrite(form);
    form.set('id', NativeJsonDomValue.create(reservedId, nativeJsonDomTypes.string));
}
