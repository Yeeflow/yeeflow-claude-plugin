import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Entire original ControlOperation result record; it is not persisted as an Agent state. */
export var NativeControlOperationKind;
(function (NativeControlOperationKind) {
    NativeControlOperationKind[NativeControlOperationKind["Create"] = 0] = "Create";
    NativeControlOperationKind[NativeControlOperationKind["Update"] = 1] = "Update";
})(NativeControlOperationKind || (NativeControlOperationKind = {}));
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Original ControlToolSupport.CreateDeviceValue: clone only the PC value. */
export function createNativeControlToolDeviceValue(value) { return new Arr([null, n(value).deepClone()]); }
/** Original Visit calls the visitor before observing children, including any callback mutation. */
export function visitNativeControlToolTree(root, depth, visitor) {
    if (depth > 20)
        invalidData('A control subtree cannot exceed 20 nested children levels.');
    n(visitor)(root);
    if (n(root).get('children') === null)
        return;
    const children = root.get('children')?.asArray() ?? invalidData('A control children property must be an array.');
    for (const child of children)
        visitNativeControlToolTree(child?.asObject() ?? invalidData('A control child must be an object.'), (depth + 1) | 0, visitor);
}
/** Original ValidateExistingRoot keeps the ID check before the type check. */
export function validateNativeControlToolExistingRoot(control, operation) {
    const id = n(control).get('id')?.getValue(nativeJsonDomTypes.string) ?? invalidData('Existing control must contain id.');
    if (id !== n(operation).TargetControlId)
        invalidData('Existing control id does not match targetControlId.');
    if ((control.get('type')?.getValue(nativeJsonDomTypes.string) ?? null) !== operation.ControlType)
        invalidData('Existing control type does not match controlType.');
}
