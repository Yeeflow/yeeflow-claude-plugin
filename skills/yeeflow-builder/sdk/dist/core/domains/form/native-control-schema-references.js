import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
export function readNativeControlSchemaMarkers(definition) {
    const markers = new Obj(undefined, undefined, definition?.hashContext);
    for (const name of ['isControlValidation', 'isControlEvent', 'eventType', 'displayRuleType', 'isDataFilter', 'schemaRef', 'isFormulaVars']) {
        const value = n(definition).get(name);
        if (value !== null)
            markers.set(name, value.deepClone());
    }
    return markers;
}
/** Entire original recursive GetReferences, including schemaRef scalar GetValue failures. */
export function* getNativeControlSchemaReferences(node) {
    if (node instanceof Obj) {
        const reference = node.get('schemaRef');
        if (reference instanceof Val)
            yield reference.getValue(nativeJsonDomTypes.string);
        for (const [, value] of node)
            yield* getNativeControlSchemaReferences(value);
    }
    else if (node instanceof Arr)
        for (const child of node)
            yield* getNativeControlSchemaReferences(child);
}
