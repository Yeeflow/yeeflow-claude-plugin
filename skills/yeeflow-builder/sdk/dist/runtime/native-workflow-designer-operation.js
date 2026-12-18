import { randomUUID } from 'node:crypto';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeAIToolResumeContext } from '../contracts/native-tool-continuation.js';
import { NativeChildAgentStartMode } from '../contracts/native-child-agent.js';
import { NativeDesignerBusinessSchemas } from '../core/index.js';
import { nativeJsonElementDeepEquals, projectNativeDesignerNodeConfigurationResult } from '../core/index.js';
import { NativeDesignerObjectAddress, NativeDesignerOperationState, equalNativeDesignerObjectAddresses, nativeDesignerOperationStateJsonType } from '../core/index.js';
import { nativeAIJsonStorageOptions, deserializeNativeJson, serializeNativeJson, nativeFormulaWorkflowFrameJsonType, nativeFormulaWorkflowFrameValue } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { nativeDesignerReceiptMatches, projectNativeDesignerWorkflowFrame, withNativeDesignerWorkflowForm } from './native-workflow-designer-frame-projection.js';
import { prepareNativeWorkflowDesignerVariableChanges } from './native-workflow-designer-variables.js';
import { NativeWorkflowDesignerScope } from './native-designer-workflow-scope.js';
import { createNativeContextFrame, replaceOrAppendNativeContextFrame } from './native-context-scope.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
export function createNativeWorkflowDesignerOperation(context, bindings) {
    const accessor = context.AgentContext, parent = () => accessor.GetRequired(bindings.contextType);
    const catalog = context.ResourceCatalog, variablePrimitives = bindings.variablePrimitives;
    const scope = () => NativeWorkflowDesignerScope.FromContext(parent().RunContext, bindings.scopePrimitives, bindings.maxInputBytes);
    const serializeFrame = (frame) => serializeNativeJson(frame, nativeFormulaWorkflowFrameJsonType, 'context');
    const currentFrame = () => {
        const data = parent().CurrentScope.Frames.find(frame => frame.Kind === 'workflow')?.Data;
        const frame = data && deserializeNativeJson(data.getRawText(), nativeFormulaWorkflowFrameJsonType, 'context');
        if (!frame)
            throw new Error('The current Designer scope has no Workflow frame.');
        return frame;
    };
    return new NativeWorkflowDesignerOperation({ validator: bindings.validator, serialization: bindings.serialization,
        ...(bindings.child ? { child: bindings.child, DispatchChild: (request, signal) => createNativeChildAgentSequence(context, [request], signal) } : {}),
        ...(catalog && variablePrimitives ? { variables: { ...variablePrimitives, async ReadVariableSchema(signal) {
                    return (await catalog.GetAsync('schemas/workflow/variables/schema.json', bindings.allowedResourceScopes, signal))?.Content ?? null;
                } } } : {}),
        CurrentFrame: currentFrame, CurrentScope: () => parent().CurrentScope,
        CheckFrameBudget(frame) {
            const initial = scope();
            if (initial.WorkflowID !== frame.Id)
                throw new Error('The Workflow frame no longer identifies the open draft.');
            const parentScope = replaceOrAppendNativeContextFrame(parent().CurrentScope, createNativeContextFrame('workflow', frame.Key, nativeFormulaWorkflowFrameValue(frame)));
            const contextWithCandidate = new Map(parent().RunContext);
            contextWithCandidate.set('Scope', new NativeWorkflowDesignerScope(initial.WorkflowID, parentScope.Frames).ToJson());
            NativeWorkflowDesignerScope.FromContext(contextWithCandidate, bindings.scopePrimitives, bindings.maxInputBytes);
        },
        async SaveFrame(frame, signal) {
            if (serializeFrame(currentFrame()) !== serializeFrame(frame))
                await accessor.UpdateStateAsync(bindings.contextType, value => value.State.With({ Workflow: frame }), signal);
        }, });
}
const storage = {
    SerializeStorageToElement(state) {
        return new NativeJsonElement(serializeNativeJson(state, nativeDesignerOperationStateJsonType, nativeAIJsonStorageOptions), { maxDepth: 224 });
    },
};
const json = (value) => new NativeJsonElement(JSON.stringify(value), { maxDepth: 224 });
const string = (value, name) => value.tryGetProperty(name)?.getString() ?? null;
function readAddress(value) {
    return new NativeDesignerObjectAddress(string(value, 'kind'), string(value, 'id'), string(value, 'formID'), string(value, 'variableGroup'));
}
function wireAddress(address) {
    return { kind: address.Kind, ...(address.Id !== null ? { id: address.Id } : {}),
        ...(address.FormId !== null ? { formID: address.FormId } : {}), ...(address.VariableGroup !== null ? { variableGroup: address.VariableGroup } : {}) };
}
function controlPatch(state) {
    if (state.Operation !== 'edit' || state.Target?.Kind !== 'control' || state.ReplacementType !== null ||
        state.ReadRevision === null || state.Changes?.getArrayLength() !== 1)
        return undefined;
    const change = [...state.Changes.enumerateArray()][0];
    const value = change.tryGetProperty('value'), unset = change.tryGetProperty('unsetPaths');
    if (value?.valueKind !== 'Object' || [...value.enumerateObject()].length !== 1 || (unset?.getArrayLength() ?? 0) !== 0)
        return undefined;
    const attrs = value.tryGetProperty('attrs');
    if (attrs?.valueKind !== 'Object')
        return undefined;
    const regions = [...attrs.enumerateObject()];
    return regions.length > 0 && regions.every(({ name }) => ['common', 'lab', 'edit', 'reonly', 'heads', 'button', 'item', 'pagination'].includes(name)) ? attrs : undefined;
}
function objectMember(value, name) {
    return value?.valueKind === 'Object' ? value.tryGetProperty(name) : undefined;
}
function sameMember(before, after, name) {
    const left = objectMember(before, name), right = objectMember(after, name);
    return left === undefined || right === undefined ? left === right : nativeJsonElementDeepEquals(left, right);
}
function containsPatch(actual, patch) {
    return actual !== undefined && (patch.valueKind === 'Object'
        ? actual.valueKind === 'Object' && [...patch.enumerateObject()].every(({ name, value }) => containsPatch(actual.tryGetProperty(name), value))
        : nativeJsonElementDeepEquals(actual, patch));
}
function childRoute(target) {
    switch (target.Kind) {
        case 'form': return { agent: 'WorkflowFormAgent', target, key: target.Id };
        case 'control': return { agent: 'FormControlAgent', target, key: target.Id };
        case 'node': return { agent: 'WorkflowNodePropertyAgent', target, key: target.Id };
        default: return { agent: 'WorkflowNodeAgent', target: new NativeDesignerObjectAddress('flow'), key: 'workflow-node-graph' };
    }
}
function containsGraphTarget(shapes, id) {
    for (const shape of shapes.enumerateArray()) {
        if (id !== null && ['id', 'resourceid', 'resourceId'].some(name => string(shape, name) === id))
            return true;
        const nested = shape.tryGetProperty('childshapes');
        if (nested?.valueKind === 'Array' && containsGraphTarget(nested, id))
            return true;
    }
    return false;
}
class ReadFailure extends Error {
    code;
    constructor(code) {
        super('The client could not read the addressed object.');
        this.code = code;
    }
}
function detail(item, required) {
    if (!item.getProperty('ok').getBoolean())
        throw new ReadFailure(string(item.getProperty('error'), 'code') ?? 'INVALID_STRUCTURE');
    const value = item.tryGetProperty(required);
    if (string(item, 'detail') !== required || value?.valueKind !== 'Object')
        throw new ReadFailure('INVALID_STRUCTURE');
    return value;
}
function single(result, address, mode) {
    const data = result.getProperty('data'), items = [...data.getProperty('items').enumerateArray()];
    if (items.length !== 1 || data.getProperty('hasMore').getBoolean())
        throw new ReadFailure('INVALID_STRUCTURE');
    const item = items[0], value = detail(item, mode);
    if (!equalNativeDesignerObjectAddresses(readAddress(item.getProperty('target')), address)
        || address.Kind !== 'flow' && string(value, 'id') !== address.Id
        || address.Kind === 'form' && mode === 'subtree' && value.tryGetProperty('formdef')?.tryGetProperty('children')?.valueKind !== 'Array')
        throw new ReadFailure('INVALID_STRUCTURE');
    return { value, revision: string(item, 'revision') };
}
export class NativeWorkflowDesignerOperation {
    bindings;
    constructor(bindings) {
        this.bindings = bindings;
    }
    get CurrentScope() { return this.bindings.CurrentScope?.(); }
    Edit(target, requirement, replacementType = null) {
        if (!NativeDesignerBusinessSchemas.ValidTarget(target) || !requirement.trim()
            || replacementType !== null && (string(target, 'kind') !== 'control' || !replacementType.trim()))
            return Result.Reject('INVALID_ARGUMENT', 'Provide an exact target, a nonempty requirement, and use replacementType only for a control.');
        if (!this.bindings.child || !this.bindings.DispatchChild)
            return Result.Reject('designer_child_bridge_unavailable', 'This host cannot delegate and validate Workflow Designer edits.');
        const address = readAddress(target);
        return this.Read(new NativeDesignerOperationState({ Operation: 'edit', Phase: 'Reading', Target: address, Requirement: requirement,
            ReplacementType: replacementType }), this.EditReadTarget(address, replacementType));
    }
    ManageForm(operation, formName = null, formType = null, requirement = null, sourceID = null, formID = null) {
        const valid = operation === 'create' ? formName?.trim() && [1, 2, 5].includes(formType) && sourceID === null && formID === null && (requirement === null || requirement.trim())
            : operation === 'copy' ? formName?.trim() && [2, 5].includes(formType) && sourceID?.trim() && formID === null && requirement === null
                : operation === 'delete' && formID?.trim() && formName === null && formType === null && sourceID === null && requirement === null;
        if (!valid)
            return Result.Reject('INVALID_ARGUMENT', 'Use the fields required by the selected Form operation.');
        if (requirement !== null && (!this.bindings.child || !this.bindings.DispatchChild))
            return Result.Reject('designer_child_bridge_unavailable', 'This host cannot delegate and validate Form content.');
        const state = new NativeDesignerOperationState({ Operation: operation, Phase: 'Reading', FormName: formName, FormType: formType,
            Requirement: requirement, SourceId: sourceID, Target: new NativeDesignerObjectAddress('form', operation === 'delete' ? formID : randomUUID()) });
        return operation === 'create' ? this.Directory(state, null) : this.Read(state, new NativeDesignerObjectAddress('form', sourceID ?? formID));
    }
    async ChangeVariables(mutations, signal) {
        if (!NativeDesignerBusinessSchemas.ValidMutations(mutations))
            return Result.Reject('INVALID_ARGUMENT', 'Provide 1–100 valid variable operations.');
        if (!this.bindings.variables)
            return Result.Reject('designer_variable_schema_unavailable', 'This host cannot read the authorized variable schema.');
        try {
            signal?.throwIfAborted();
            const prepared = await prepareNativeWorkflowDesignerVariableChanges(this.bindings.CurrentFrame().Variables, mutations, this.bindings.variables, signal);
            if ('error' in prepared)
                return Result.Reject(prepared.error.code, prepared.error.message, { issues: prepared.error.issues });
            return this.Apply(new NativeDesignerOperationState({ Operation: 'variables', Phase: 'BuildingVariables',
                Variables: prepared.variables, VariableWarnings: prepared.warnings }), prepared.changes);
        }
        catch (error) {
            signal?.throwIfAborted();
            return Result.Reject('INVALID_STRUCTURE', error.message);
        }
    }
    async ResumeAsync(resume, signal) {
        signal?.throwIfAborted();
        const stored = deserializeNativeJson(resume.ContinuationState.getRawText(), nativeDesignerOperationStateJsonType, nativeAIJsonStorageOptions);
        if (stored?.SchemaVersion !== 2)
            throw new Error('Invalid Workflow Designer continuation version.');
        let state = new NativeDesignerOperationState(stored);
        const receipt = resume.ExternalResult;
        try {
            if (state.Phase === 'Generating') {
                if (!this.bindings.child || !state.Child)
                    throw new Error('Workflow Designer child continuation is unavailable.');
                if (resume.ChildResults.length !== 1)
                    throw new Error('Expected exactly one Workflow Designer child.');
                const child = resume.ChildResults[0];
                if (!child.IsSuccessful || !child.Artifact)
                    return Result.Reject('delegated_agent_failed', 'This edit was not applied to the designer draft. ' + (child.ErrorMessage ?? 'The child did not produce an artifact.'), { applied: false });
                if (child.Task.ParentRunId !== resume.Execution.RunId || child.Task.TenantId !== resume.Execution.TenantId
                    || child.Task.AgentType !== state.Child.AgentType || child.Artifact.ArtifactType !== state.Child.ArtifactType)
                    return Result.Reject('designer_artifact_type_mismatch', 'The child artifact does not identify the delegated draft edit.');
                const proposal = await this.bindings.child.Complete(state, resume, signal);
                if ('error' in proposal)
                    return proposal.error;
                const changes = [...proposal.changes.enumerateArray()], expected = childRoute(state.Target).target;
                if (changes.length !== 1 || string(changes[0], 'op') !== 'upsert'
                    || !equalNativeDesignerObjectAddresses(readAddress(changes[0].getProperty('target')), expected))
                    return Result.Reject('designer_workflow_scope_mismatch', 'The child proposal does not match the addressed draft scope.');
                return this.Apply(state.With({ CompletionSummary: child.CompletionSummary, GraphValidation: proposal.validation }), proposal.changes);
            }
            if (state.Phase === 'RecoveringControlPatch')
                return this.Read(state.With({ Phase: 'ConfirmingControlPatch', RecoveryAttempt: state.RecoveryAttempt + 1 }), state.Target);
            if (state.Phase === 'RecoveringContext')
                return await this.Refresh(state.With({ Phase: 'RefreshingContext', RecoveryAttempt: state.RecoveryAttempt + 1 }), signal);
            if (state.Phase === 'Applying' && !receipt && controlPatch(state))
                return this.Read(state.With({ Phase: 'ConfirmingControlPatch' }), state.Target);
            if (!receipt)
                throw new Error('Workflow Designer continuation requires a client receipt.');
            const applying = state.Phase === 'Applying';
            this.bindings.validator.Validate(applying ? 'applyDesignerChanges' : 'readDesignerObjects', receipt);
            if (!receipt.getProperty('ok').getBoolean())
                throw new ReadFailure(string(receipt, 'code'));
            if (applying) {
                if (!receipt.getProperty('isDirty').getBoolean())
                    return controlPatch(state)
                        ? this.Read(state.With({ Phase: 'ConfirmingControlPatch', Receipt: receipt.clone() }), state.Target)
                        : this.Success(state, receipt);
                if (!nativeDesignerReceiptMatches(state, receipt))
                    return Result.FailAgent('designer_context_refresh_failed', 'The client applied an unexpected target set; reconcile the current draft before editing again.');
                state = state.With({ Receipt: receipt.clone(), Phase: 'RefreshingContext' });
                return await this.Refresh(state, signal);
            }
            if (state.Phase === 'Reading')
                return await this.AfterRead(state, receipt, signal);
            if (state.Phase === 'ConfirmingControlPatch' || state.Phase === 'RebasingControlPatch')
                return await this.ReconcileControlPatch(state, receipt, signal);
            if (state.Phase === 'RefreshingContext' && state.Candidate && state.Receipt && state.Target) {
                const { value, revision } = single(receipt, state.Target, 'self');
                if (revision !== string(state.Receipt, 'revision'))
                    throw new ReadFailure('DRAFT_CHANGED');
                return await this.Save(state, withNativeDesignerWorkflowForm(state.Candidate, value), signal);
            }
            throw new Error('Invalid Workflow Designer continuation phase.');
        }
        catch (error) {
            signal?.throwIfAborted();
            if (state.Phase === 'ConfirmingControlPatch')
                return Result.WaitForRecovery(state.With({ Phase: 'RecoveringControlPatch' }), storage);
            if (state.Phase === 'Applying' && !state.RebasedControlPatch && controlPatch(state) && error instanceof ReadFailure && error.code === 'DRAFT_CHANGED')
                return this.Read(state.With({ Phase: 'RebasingControlPatch' }), state.Target);
            if (error instanceof ReadFailure && ['DRAFT_CHANGED', 'EXECUTION_BLOCKED'].includes(error.code))
                return Result.FailAgent(error.code, 'Start a new turn with the current draft.');
            if (state.Receipt)
                return Result.WaitForRecovery(state.With({ Phase: 'RecoveringContext' }), storage);
            if (state.Phase === 'Applying' && (!(error instanceof ReadFailure) || !receipt))
                return Result.FailAgent('designer_apply_unconfirmed', 'The apply result is unknown; reconcile the current draft before editing again.');
            if (state.Phase === 'Reading' || state.Phase === 'RebasingControlPatch' || error instanceof ReadFailure)
                return Result.Reject(error instanceof ReadFailure ? error.code : 'INVALID_STRUCTURE', error.message);
            throw error;
        }
    }
    EditReadTarget(address, replacementType) {
        return replacementType !== null ? new NativeDesignerObjectAddress('form', address.FormId)
            : address.Kind === 'sequenceFlow' ? new NativeDesignerObjectAddress('flow') : address;
    }
    Read(state, address, mode = 'subtree') {
        return Result.WaitForDesignerClient('readDesignerObjects', json({ targets: [wireAddress(address)], detail: mode }), state, state.RecoveryAttempt ? `${state.Phase}-${state.RecoveryAttempt}` : state.Phase, 0, storage);
    }
    Directory(state, cursor) {
        return Result.WaitForDesignerClient('readDesignerObjects', json({ targets: [], detail: 'summary', limit: 100, ...(cursor === null ? {} : { cursor }) }), state, `directory-${state.Page}`, 0, storage);
    }
    async AfterRead(state, result, signal) {
        const target = state.Target, form = { id: target.Id, title: state.FormName, type: state.FormType };
        if (state.Operation === 'create') {
            const data = result.getProperty('data');
            let revision = state.ReadRevision;
            for (const item of data.getProperty('items').enumerateArray()) {
                const summary = detail(item, 'summary'), address = readAddress(item.getProperty('target'));
                const current = string(item, 'revision');
                if (revision !== null && revision !== current)
                    throw new ReadFailure('DRAFT_CHANGED');
                revision = current;
                if (address.Kind !== 'form')
                    continue;
                if (address.Id === target.Id)
                    return Result.Reject('IDENTITY_MISMATCH', 'The reserved Form ID already exists.');
                if (state.FormType === 1 && summary.tryGetProperty('type')?.getRawText() === '1')
                    return Result.Reject('INVALID_FORM_TYPE', 'An application Form already exists.');
            }
            state = state.With({ ReadRevision: revision });
            if (data.getProperty('hasMore').getBoolean()) {
                const cursor = string(data, 'cursor');
                const seen = state.Cursors ?? [];
                if (state.Page >= 1000 || seen.includes(cursor))
                    throw new ReadFailure('INVALID_STRUCTURE');
                return this.Directory(state.With({ Page: state.Page + 1, Cursors: [...seen, cursor] }), cursor);
            }
            if (!data.getProperty('isComplete').getBoolean())
                throw new ReadFailure('INVALID_STRUCTURE');
            if (state.FormType === 1 && this.bindings.CurrentFrame().WorkflowType === 3)
                return Result.Reject('INVALID_FORM_TYPE', 'Scheduled workflows cannot contain an application Form.');
            if (state.Requirement !== null)
                return this.StartChild(state, json(form), signal);
            return this.Apply(state, json([{ op: 'upsert', target: wireAddress(target), value: form }]));
        }
        const readTarget = state.Operation === 'copy' ? new NativeDesignerObjectAddress('form', state.SourceId) : this.EditReadTarget(target, state.ReplacementType);
        const { value: original, revision } = single(result, readTarget, 'subtree');
        state = state.With({ ReadRevision: revision });
        if (target.Kind === 'sequenceFlow' && !containsGraphTarget(original.getProperty('childshapes'), target.Id))
            return Result.Reject('OBJECT_NOT_FOUND', 'The addressed graph object does not exist.');
        if (state.Operation === 'edit')
            return this.StartChild(state, original, signal);
        return this.Apply(state.With({ Original: original }), json(state.Operation === 'copy'
            ? [{ op: 'upsert', target: wireAddress(target), sourceID: state.SourceId, value: form }]
            : [{ op: 'delete', target: wireAddress(target) }]));
    }
    async StartChild(state, original, signal) {
        const proposal = await this.bindings.child.Prepare(state, original, signal);
        if ('error' in proposal)
            return proposal.error;
        const route = childRoute(state.Target);
        if (proposal.child.AgentType !== route.agent || proposal.child.TargetKey !== route.key || proposal.request.AgentType !== route.agent
            || proposal.request.TargetObjectKey !== route.key || proposal.request.StartMode !== NativeChildAgentStartMode.ExecuteApprovedPlan)
            return Result.Reject('designer_child_not_authorized', 'The prepared child does not match the addressed draft scope.');
        const sequence = await this.bindings.DispatchChild(proposal.request, signal);
        return Result.WaitForChildAgents(sequence, state.With({ Original: original, Child: proposal.child, Phase: 'Generating' }), storage);
    }
    Apply(state, changes) {
        state = state.With({ Changes: changes });
        const candidate = projectNativeDesignerWorkflowFrame(this.bindings.CurrentFrame(), state, changes, this.bindings.serialization);
        this.bindings.CheckFrameBudget(candidate);
        const followup = state.Operation === 'create' || state.Operation === 'copy' || controlPatch(state) ? 1 : 0;
        const revision = state.ReadRevision === null ? '' : `,"expectedRevision":${JSON.stringify(state.ReadRevision)}`;
        return Result.WaitForDesignerClient('applyDesignerChanges', new NativeJsonElement(`{"changes":${changes.getRawText()}${revision}}`, { maxDepth: 224 }), state.With({ Phase: 'Applying', Candidate: candidate }), state.RebasedControlPatch ? 'apply-rebased-control' : 'apply', followup, storage);
    }
    async ReconcileControlPatch(state, result, signal) {
        const { value: actual, revision } = single(result, state.Target, 'subtree');
        const baseline = state.Original, patch = controlPatch(state);
        const sameIdentity = sameMember(actual, baseline, 'type') && sameMember(actual, baseline, 'parentCol');
        const attrs = actual.tryGetProperty('attrs');
        if (sameIdentity && containsPatch(attrs, patch)) {
            const receipt = state.Receipt ?? json({ isDirty: false, changed: [], deleted: [], warnings: [] });
            return await this.Save(state.With({ Receipt: receipt }), state.Candidate, signal);
        }
        if (state.Phase === 'ConfirmingControlPatch')
            return Result.WaitForRecovery(state.With({ Phase: 'RecoveringControlPatch' }), storage);
        const originalAttrs = baseline.tryGetProperty('attrs');
        if (!sameIdentity || (attrs !== undefined && attrs.valueKind !== 'Object') ||
            [...patch.enumerateObject()].some(({ name }) => !sameMember(originalAttrs, attrs, name)))
            return Result.FailAgent('DRAFT_CHANGED', 'The target style changed. Start a new turn with the current draft.');
        return this.Apply(state.With({ ReadRevision: revision, RebasedControlPatch: true }), state.Changes);
    }
    async Refresh(state, signal) {
        if (!state.Receipt || !state.Candidate)
            return Result.FailAgent('designer_context_refresh_failed', 'The applied draft cannot be reconciled automatically.');
        if (state.Operation === 'create' || state.Operation === 'copy')
            return this.Read(state, state.Target, 'self');
        return this.Save(state, state.Candidate, signal);
    }
    async Save(state, candidate, signal) {
        this.bindings.CheckFrameBudget(candidate);
        await this.bindings.SaveFrame(candidate, signal);
        return this.Success(state, state.Receipt);
    }
    Success(state, receipt) {
        const dirty = receipt.getProperty('isDirty').getBoolean();
        const warnings = [...receipt.getProperty('warnings').enumerateArray()].map(warning => JSON.parse(warning.getRawText()));
        const variableWarnings = (state.VariableWarnings ?? []).flatMap(warning => warning ? [{ code: warning.Code, message: warning.Message,
                path: warning.Path, variableGroup: warning.VariableGroup, id: warning.Id, name: warning.Name, listrefId: warning.ListrefId }] : []);
        const unique = new Map([...warnings, ...(state.GraphValidation?.Warnings ?? []), ...variableWarnings].map(warning => [JSON.stringify(warning), warning]));
        return Result.Ok({ ok: true, status: dirty ? 'applied' : 'no_change', isDirty: dirty,
            changed: JSON.parse(receipt.getProperty('changed').getRawText()), deleted: JSON.parse(receipt.getProperty('deleted').getRawText()),
            warnings: [...unique.values()], executionReady: state.GraphValidation?.ExecutionReady ?? null, formID: state.Target?.Kind === 'form' ? state.Target.Id : null,
            sourceID: state.SourceId, completionSummary: state.CompletionSummary,
            configuredNodes: JSON.parse(projectNativeDesignerNodeConfigurationResult(state, dirty, this.bindings.serialization.JsonDomHashContext).toJsonString()) });
    }
}
