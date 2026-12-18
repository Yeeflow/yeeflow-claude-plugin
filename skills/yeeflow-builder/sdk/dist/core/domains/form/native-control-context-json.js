import { deserializeNativeJson } from '../../native-json-serializer.js';
const ns = 'Akmii.AIBuilder.Engine.Context.', string = { kind: 'string' };
export const nativeWorkflowIdentityContextJsonType = {
    kind: 'object', name: ns + 'WorkflowIdentityContext', constructorParameters: true,
    members: ['Id', 'Name', 'Type'].map(name => ({ name, type: string })),
};
export const nativeWorkflowControlSchemaContextJsonType = {
    kind: 'object', name: ns + 'WorkflowControlSchemaContext', constructorParameters: true,
    members: [{ name: 'ControlType', type: string }, { name: 'ControlSchema', type: { kind: 'json-element' } }],
};
export const nativeControlStyleParentFrameKind = 'workflow.control.style-parent';
export const nativeControlStyleParentContextJsonType = {
    kind: 'object', name: ns + 'WorkflowControlStyleParentContext', constructorParameters: true,
    members: [{ name: 'ParentType', type: string }],
};
/** One complete FormulaArtifact descriptor, shared by ListForm and Control State dictionaries. */
export const nativeControlFormulaArtifactJsonType = {
    kind: 'object', name: ns + 'WorkflowControlFormulaArtifact', constructorParameters: true,
    members: [{ name: 'ContentHash', type: string }, { name: 'Expression', type: { kind: 'json-element' } }],
};
export const nativeControlExpressionArtifactJsonType = {
    kind: 'object', name: ns + 'WorkflowControlExpressionArtifact', constructorParameters: true,
    members: [{ name: 'ContentHash', type: string }, { name: 'Html', type: string }],
};
export function readNativeWorkflowControlSchemaContext(json) {
    return deserializeNativeJson(json, nativeWorkflowControlSchemaContextJsonType, 'context');
}
