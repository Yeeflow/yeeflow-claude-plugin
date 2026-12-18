import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable as source } from '../list/native-definition-projection.js';
export class NativeFormAnalyticsContinuationState {
    ParentControlId;
    BeforeControlId;
    AfterControlId;
    ControlType;
    Operation;
    TargetControlId;
    constructor(ParentControlId, BeforeControlId, AfterControlId, ControlType, Operation, TargetControlId) {
        this.ParentControlId = ParentControlId;
        this.BeforeControlId = BeforeControlId;
        this.AfterControlId = AfterControlId;
        this.ControlType = ControlType;
        this.Operation = Operation;
        this.TargetControlId = TargetControlId;
    }
}
export const nativeFormAnalyticsContinuationJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Form.FormAddAnalyticsControlTool+ContinuationState', constructorParameters: true,
    members: ['ParentControlId', 'BeforeControlId', 'AfterControlId', 'ControlType', 'Operation', 'TargetControlId'].map(name => ({ name, type: { kind: 'string' } })) };
/** Complete Source ContainsId recursive early return, starting from the original controls array. */
export function containsNativeFormAnalyticsControlId(controls, id) {
    for (const control of source(controls))
        if (control instanceof Obj) {
            if ((control.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === id)
                return true;
            const children = control.get('children');
            if (children instanceof Arr && containsNativeFormAnalyticsControlId(children, id))
                return true;
        }
    return false;
}
export function readRequiredNativeFormAnalyticsString(source, property, owner) {
    const value = n(source).get(property);
    if (value instanceof Val) {
        const parsed = value.tryGetValue(nativeJsonDomTypes.string);
        if (parsed.success && parsed.value !== null && !isBuilderWhitespace(parsed.value))
            return trimBuilderWhitespace(parsed.value);
    }
    throw new NativeChildRuntimeError('InvalidDataException', `${owner}.${property} must be a non-empty string.`);
}
export function normalizeNativeFormAnalyticsOptionalId(value) { return value === null || isBuilderWhitespace(value) ? null : trimBuilderWhitespace(value); }
