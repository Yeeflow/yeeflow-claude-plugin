import { nativeFormulaWorkflowFrameJsonType } from '../workflow/formula-native-context.js';
const text = { kind: 'string' }, element = { kind: 'json-element', nullable: true }, int = { kind: 'int32' };
export class NativeDesignerObjectAddress {
    Kind;
    Id;
    FormId;
    VariableGroup;
    constructor(Kind, Id = null, FormId = null, VariableGroup = null) {
        this.Kind = Kind;
        this.Id = Id;
        this.FormId = FormId;
        this.VariableGroup = VariableGroup;
    }
}
export const nativeDesignerObjectAddressJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DesignerObjectAddress', constructorParameters: true, members: [
        { name: 'Kind', jsonName: 'kind', type: text }, ...[['Id', 'id'], ['FormId', 'formID'], ['VariableGroup', 'variableGroup']].map(([name, jsonName]) => ({ name: name, jsonName: jsonName, type: text, ignore: 'null' })),
    ] };
/** Original record value equality: all four members participate, including the two optional scoped identities. */
export function equalNativeDesignerObjectAddresses(left, right) {
    return left === right || left !== null && right !== null && left.Kind === right.Kind && left.Id === right.Id && left.FormId === right.FormId && left.VariableGroup === right.VariableGroup;
}
export const nativeDesignerVariableMutationJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DesignerVariableMutation', constructorParameters: true, members: [
        ...[['Operation', 'operation'], ['VariableGroup', 'variableGroup'], ['Id', 'id']].map(([name, jsonName]) => ({ name: name, jsonName: jsonName, type: text })),
        { name: 'Value', jsonName: 'value', type: element }, { name: 'UnsetPaths', jsonName: 'unsetPaths', type: { kind: 'array', element: text, clrArray: true } },
    ] };
export const nativeDesignerGraphValidationResultJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DesignerGraphValidationResult', constructorParameters: true, members: [
        { name: 'ExecutionReady', type: { kind: 'boolean', nullable: true } }, { name: 'Warnings', type: { kind: 'array', element: text, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    ] };
export const nativeDesignerChildArtifactContextJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DesignerChildArtifactContext', constructorParameters: true, members: [
        ...['AgentType', 'ArtifactType', 'TargetKey'].map(name => ({ name, type: text })), { name: 'DraftVersion', type: element }, { name: 'OriginalDefinition', type: { kind: 'json-element' } },
        ...['FormId', 'ControlType'].map(name => ({ name, type: text })), { name: 'ControlOnly', type: { kind: 'boolean' } }, { name: 'ReplacementType', type: text }, { name: 'ApprovedRequest', type: text, defaultValue: '' },
    ] };
export const nativeWorkflowVariableDraftWarningJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.WorkflowVariableDraftWarning', constructorParameters: true, members: [
        ...[['Code', 'code'], ['Message', 'message'], ['Path', 'path'], ['VariableGroup', 'variableGroup'], ['Id', 'id'], ['Name', 'name'], ['ListrefId', 'listrefId']].map(([name, jsonName]) => ({ name: name, jsonName: jsonName, type: text })),
    ] };
export const nativeWorkflowVariableDraftValidationResultJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.WorkflowVariableDraftValidationResult', constructorParameters: true, members: [
        { name: 'Errors', type: { kind: 'array', element: text, collection: 'System.Collections.Generic.IReadOnlyList`1' } }, { name: 'Warnings', type: { kind: 'array', element: nativeWorkflowVariableDraftWarningJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    ] };
export const nativeDesignerOperationStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DesignerOperationState', members: [
        { name: 'SchemaVersion', type: int, defaultValue: 2 }, { name: 'Operation', type: text, required: true }, { name: 'Phase', type: text, required: true }, { name: 'Target', type: nativeDesignerObjectAddressJsonType },
        ...['Requirement', 'ReplacementType', 'FormName'].map(name => ({ name, type: text })), { name: 'FormType', type: { kind: 'int32', nullable: true } }, { name: 'SourceId', type: text },
        { name: 'Child', type: nativeDesignerChildArtifactContextJsonType }, { name: 'CompletionSummary', type: text }, { name: 'GraphValidation', type: nativeDesignerGraphValidationResultJsonType },
        { name: 'Original', type: element }, { name: 'Changes', type: element }, { name: 'Candidate', type: nativeFormulaWorkflowFrameJsonType }, { name: 'Receipt', type: element },
        { name: 'Mutations', type: { kind: 'array', element: nativeDesignerVariableMutationJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: [] },
        { name: 'VariableTargets', type: { kind: 'array', element: nativeDesignerObjectAddressJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: [] },
        { name: 'Variables', type: element }, { name: 'VariableWarnings', type: { kind: 'array', element: nativeWorkflowVariableDraftWarningJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: [] },
        ...['Offset', 'Page', 'RecoveryAttempt'].map(name => ({ name, type: int })), { name: 'Cursors', type: { kind: 'array', element: text, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: [] },
        { name: 'ReadRevision', type: text, ignore: 'null' },
        { name: 'RebasedControlPatch', type: { kind: 'boolean' }, ignore: 'default' },
    ] };
/** Full record construction and with-copy; no reduced operation/phase transport is used by the projection helpers. */
export class NativeDesignerOperationState {
    constructor(values) {
        Object.assign(this, { SchemaVersion: 2, Target: null, Requirement: null, ReplacementType: null, FormName: null, FormType: null, SourceId: null, Child: null, CompletionSummary: null, GraphValidation: null,
            Original: null, Changes: null, Candidate: null, Receipt: null, Mutations: [], VariableTargets: [], Variables: null, VariableWarnings: [], Offset: 0, Page: 0, RecoveryAttempt: 0, Cursors: [], ReadRevision: null, RebasedControlPatch: false }, values);
    }
    With(patch) { return new NativeDesignerOperationState({ ...this, ...patch }); }
}
