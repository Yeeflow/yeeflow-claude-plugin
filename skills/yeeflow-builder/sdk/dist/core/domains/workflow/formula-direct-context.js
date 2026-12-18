import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { createNativeFormulaReferenceFrames, readNativeFormulaWorkflowFrame, readNativeFormulaDashboardFrame, readNativeFormulaListFormFrame, NativeFormulaContextError, formulaNullReference } from './formula-native-context.js';
import { buildNativeFormulaContextReferences, nativeFormulaListFieldReferenceElement } from './formula-native-references.js';
const string = { kind: 'string', nullable: true };
function referenceElement(reference) {
    const tokenType = { kind: 'object', name: 'System.Object',
        members: Object.keys(reference.token).map(name => ({ name, type: string })) };
    const token = new NativeJsonElement(serializeNativeJson(reference.token, tokenType, 'default'));
    const members = [{ name: 'source', type: string }];
    const value = { source: reference.source };
    if (reference.valueType !== undefined) {
        members.push({ name: 'valueType', type: string });
        value.valueType = reference.valueType;
    }
    members.push({ name: 'token', type: { kind: 'json-element' } });
    value.token = token;
    return new NativeJsonElement(serializeNativeJson(value, { kind: 'object', name: 'System.Object', members }, 'default'));
}
function frameData(frame, read) {
    if (frame === null)
        formulaNullReference();
    return read(frame);
}
/** Complete GetRequired/GetData and resource-reference composition over the original full owned codecs. */
export function createNativeDirectFormulaContextOperations(targetFieldCodec) {
    return {
        GetWorkflowFrameData: frame => frameData(frame, readNativeFormulaWorkflowFrame),
        GetDashboardFrameData: frame => frameData(frame, readNativeFormulaDashboardFrame),
        GetListFormFrameData: frame => frameData(frame, readNativeFormulaListFormFrame),
        GetRequiredWorkflowFrame(scope) {
            if (scope === null)
                throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'scope')");
            if (scope.Frames === null)
                throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
            const first = scope.Frames.find(frame => frame === null ? formulaNullReference() : frame.Kind === 'workflow');
            const value = first === undefined ? null : readNativeFormulaWorkflowFrame(first);
            if (value === null)
                throw new NativeFormulaContextError('AIExecutionStateException', 'Workflow Context Scope must contain a typed workflow Frame.');
            return value;
        },
        BuildContextReferences(scope, formulaScope, contextKind) {
            // Source does not touch ContextScope when no supported reference branch needs it.
            const needsFrames = formulaScope === 'datareport' || formulaScope === 'akagent'
                || ['list.field', 'list.form', 'list.workflow', 'list.workflow.form'].includes(formulaScope)
                || contextKind === 'sublist' && formulaScope === 'workflow.form';
            const references = needsFrames ? buildNativeFormulaContextReferences(createNativeFormulaReferenceFrames(scope === null ? formulaNullReference() : scope.Frames), formulaScope, contextKind, targetFieldCodec) : [];
            const elements = references.map(reference => referenceElement(reference));
            return new NativeJsonElement(serializeNativeJson(elements, { kind: 'array',
                element: { kind: 'json-element' }, clrArray: true }, 'default'));
        },
        IsListFieldReference: (scope, token) => nativeFormulaListFieldReferenceElement(createNativeFormulaReferenceFrames(scope === null ? formulaNullReference() : scope.Frames), token, targetFieldCodec),
    };
}
