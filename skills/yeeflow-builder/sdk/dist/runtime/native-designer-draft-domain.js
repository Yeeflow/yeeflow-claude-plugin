import { NativeJsonElement } from '../contracts/native-json-element.js';
import { serializeNativeJson, nativeJsonElementDeepEquals, createNativeDesignerControlValidationSnapshot, nativeDomainDesignerAddressJsonType, nativeWorkflowFormValidationIssueJsonType } from '../core/index.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeChildArgument, nativeChildValidationError } from './native-child-errors.js';
const inputType = { kind: 'object', name: 'System.Object', members: [
        { name: 'operation', type: { kind: 'string' } }, { name: 'isNew', type: { kind: 'boolean' } }, { name: 'requirement', type: { kind: 'string' } },
        { name: 'designerDraft', type: { kind: 'boolean' } }, { name: 'target', type: nativeDomainDesignerAddressJsonType },
    ] };
const validationType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowFormValidationResult', members: [
        { name: 'Issues', type: { kind: 'array', element: nativeWorkflowFormValidationIssueJsonType } }, { name: 'IsValid', type: { kind: 'boolean' } },
    ] };
const emptyAffectedNodes = Object.freeze([]);
const completedTask = Promise.resolve();
/** Entire original nongeneric domain, including no-op/value-preserving virtual defaults. */
export class NativeDesignerDraftDomain {
    ForNode(nodeId) { return nodeId === null ? this : nativeChildArgument('This editor does not support a node target.'); }
    PrepareChildInputAsync(context, definition, requirement, _impact, _ct) { return Promise.resolve(this.ChildInput(context, definition, requirement)); }
    AssessNodeEditAsync(_context, _baseline, candidate, _ct) { return Promise.resolve({ Candidate: candidate, AffectedNodes: emptyAffectedNodes }); }
    ValidateChildChangesAsync(_context, _child, _baseline, _candidate, _ct) { return completedTask; }
    MaterializeCandidate(_baseline, artifact) { return artifact; }
    ChildResources(_context) { return null; }
    ChildInitialDefinition(definition) { return definition; }
    ChildInput(context, _definition, requirement) {
        return serializeNativeJson({ operation: 'update', isNew: false, requirement, designerDraft: true, target: this.Target(context) }, inputType, 'default');
    }
    CheckBaseline(_context, definition) {
        if (definition.valueKind !== 'Object' || definition.tryGetProperty('children')?.valueKind !== 'Array')
            nativeChildValidationError('INVALID_STRUCTURE: The native Form definition requires children.');
    }
    static async ValidateControlsAsync(context, baseline, candidate, bindings, ct) {
        const id = baseline.tryGetProperty('id');
        if (id !== undefined) {
            const actual = candidate.tryGetProperty('id');
            if (actual === undefined || !nativeJsonElementDeepEquals(id, actual))
                return NativeToolExecutionResult.Reject('IDENTITY_MISMATCH', 'The Form identity cannot change.');
        }
        const snapshot = createNativeDesignerControlValidationSnapshot(baseline, candidate, bindings);
        for (const control of snapshot.getProperty('children').enumerateArray()) {
            const validation = await new NativeWorkflowFormDefinitionValidator(context.ResourceCatalog, bindings).ValidateControlSubtreeAsync(control, ct);
            if (!validation.IsValid)
                return NativeToolExecutionResult.Reject('INVALID_STRUCTURE', serializeNativeJson(validation, validationType, 'default'));
        }
        return NativeToolExecutionResult.Ok();
    }
}
/** Original generic ContextType and required typed Scope access; CLR identity comes from its actual code-side type. */
export class NativeScopedDesignerDraftDomain extends NativeDesignerDraftDomain {
    contextType;
    constructor(contextType) {
        super();
        this.contextType = contextType;
    }
    get ContextType() { return this.contextType; }
    Scope(context) { return context.AgentContext.GetRequired(this.ContextType).Requirements.Scope; }
}
