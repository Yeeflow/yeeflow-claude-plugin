// Source AITaskRuntimeStateAccessor: complete state validation and child/continuation operations.
// Serializer metadata and built-in Context producers have independent proof boundaries.
import { nativeTaskRuntimeState, NativeTodoStatus, NativePlanConfirmationStatus, nativePlanRefEquals } from '../contracts/native-task-runtime-state.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildRequired, nativeChildValidationError, nativeExecutionStateError, nativeChildConfigurationError } from './native-child-errors.js';
import { serializeNativeTaskRuntimeState, deserializeNativeTaskRuntimeState } from './native-task-runtime-codec.js';
import { createHash } from 'node:crypto';
import { serializeNativeJsonString } from '../contracts/provider-json.js';
const blank = (value) => value == null || isBuilderWhitespace(value);
const unresolved = (status) => status === NativeTodoStatus.Pending || status === NativeTodoStatus.InProgress;
const sameIdentity = (a, b) => a.ParentAgentType === b.ParentAgentType && a.ChildAgentType === b.ChildAgentType && a.Title === b.Title && a.TargetObjectKey === b.TargetObjectKey;
function nextRevision(revision) { if (revision === 9223372036854775807n)
    throw new NativeChildRuntimeError('OverflowException', 'Arithmetic operation resulted in an overflow.'); return revision + 1n; }
const mutation = (affectedKeys, todo) => ({ Success: true, Revision: todo.Revision, AffectedKeys: [...affectedKeys], RemainingCount: todo.Items.filter(i => unresolved(i.Status)).length });
export function nativeTodoProgressFrom(todo) {
    nativeChildNotNull(todo, 'todo');
    const TotalCount = todo.Items.length, PendingCount = todo.Items.filter(i => i.Status === NativeTodoStatus.Pending).length, InProgressCount = todo.Items.filter(i => i.Status === NativeTodoStatus.InProgress).length, CompletedCount = todo.Items.filter(i => i.Status === NativeTodoStatus.Completed).length, CancelledCount = todo.Items.filter(i => i.Status === NativeTodoStatus.Cancelled).length, ResolvedCount = CompletedCount + CancelledCount;
    return { TotalCount, PendingCount, InProgressCount, CompletedCount, CancelledCount, ResolvedCount, ResolvedPercent: TotalCount === 0 ? 0 : Math.floor(ResolvedCount * 100 / TotalCount + 0.5) };
}
const todoStatusText = (status) => ['Pending', 'InProgress', 'Completed', 'Cancelled'][Number(status)] ?? String(status);
const confirmationStatusText = (status) => ['AwaitingConfirmation', 'Approved', 'Superseded', 'Cancelled'][Number(status)] ?? String(status);
const sameQuestion = (a, b) => a === b || a !== null && b !== null && a.QuestionId === b.QuestionId && a.OwnerRootRunId === b.OwnerRootRunId && a.SourceRunId === b.SourceRunId && a.MessageId === b.MessageId && a.SourceCheckpointSequence === b.SourceCheckpointSequence;
function requiredText(value, name, max) { if (blank(value))
    nativeChildValidationError(`${name} is required.`); const normalized = trimBuilderWhitespace(value); if (normalized.length > max)
    nativeChildValidationError(`${name} cannot exceed ${max} characters.`); return normalized; }
function optionalText(value, name, max) { if (value === null)
    return null; const normalized = trimBuilderWhitespace(value); if (!normalized.length)
    return null; if (normalized.length > max)
    nativeChildValidationError(`${name} cannot exceed ${max} characters.`); return normalized; }
function key(value) { if (blank(value))
    nativeChildValidationError('Todo key is required.'); const normalized = trimBuilderWhitespace(value); if (!/^[a-z][a-z0-9_-]{0,63}$/.test(normalized))
    nativeChildValidationError(`Todo key '${normalized}' must match ^[a-z][a-z0-9_-]{0,63}$.`); return normalized; }
function uniqueKeys(values) { const seen = new Set(); for (const value of values) {
    const normalized = key(value);
    if (seen.has(normalized))
        nativeChildValidationError(`Todo key '${normalized}' appears more than once in the same operation.`);
    seen.add(normalized);
} }
function validQuestion(reference) { return reference !== null && !blank(reference.QuestionId) && reference.QuestionId.length <= 128 && reference.OwnerRootRunId > 0n && reference.SourceRunId > 0n && reference.MessageId > 0n && reference.SourceCheckpointSequence > 0n; }
export function validateNativeChildRetryDraft(draft) {
    if (draft == null || draft.Identity == null || blank(draft.Identity.ParentAgentType) || blank(draft.Identity.ChildAgentType) || blank(draft.Identity.Title) || ['Undefined', 'Null'].includes(draft.Definition.valueKind))
        nativeExecutionStateError('The task runtime state contains an invalid child Agent retry draft.');
}
function validatePlan(confirmation) {
    if (confirmation.CardMessageId <= 0n)
        nativeExecutionStateError('The plan Card Message ID must be positive.');
    if (confirmation.Revision <= 0)
        nativeExecutionStateError('The plan revision must be positive.');
    if (blank(confirmation.Title) || blank(confirmation.Markdown))
        nativeExecutionStateError('The persisted plan confirmation is incomplete.');
}
export function validateNativeToolContinuation(continuation) {
    if (blank(continuation.CallId) || continuation.CallId !== trimBuilderWhitespace(continuation.CallId))
        nativeExecutionStateError('The pending Tool continuation contains an invalid call ID.');
    if (blank(continuation.ToolName) || continuation.ToolName !== trimBuilderWhitespace(continuation.ToolName))
        nativeExecutionStateError('The pending Tool continuation contains an invalid Tool name.');
    const ids = continuation.ChildRunIds;
    if (ids == null || ids.length === 0 && blank(continuation.ExternalToolCallId) && continuation.RecoveryState === null || ids.some(id => id <= 0n) || new Set(ids).size !== ids.length)
        nativeExecutionStateError('The pending Tool continuation contains invalid child Run IDs.');
    const children = continuation.ChildAgents;
    if (children == null || children.length > 0 && (children.length !== ids.length || children.some((item, index) => item.RunId !== ids[index])) || children.some(item => item.ResumeData?.valueKind === 'Undefined'))
        nativeExecutionStateError('The pending Tool continuation contains invalid child Agent resume data.');
    if (continuation.ExternalToolCallId !== null && (blank(continuation.ExternalToolCallId) || continuation.ExternalToolCallId !== trimBuilderWhitespace(continuation.ExternalToolCallId) || ids.length > 0) || continuation.ExternalResult !== null && (continuation.ExternalToolCallId === null || continuation.ExternalResult.valueKind === 'Undefined'))
        nativeExecutionStateError('The pending Tool continuation contains invalid external receipt data.');
    if (continuation.RecoveryState !== null && (!['blocked', 'requested'].includes(continuation.RecoveryState) || continuation.ExternalToolCallId !== null || ids.length > 0))
        nativeExecutionStateError('The pending Tool continuation contains invalid recovery data.');
    if (children.some(item => item.RetryIdentity !== null && (blank(item.RetryIdentity.ParentAgentType) || blank(item.RetryIdentity.ChildAgentType) || blank(item.RetryIdentity.Title))))
        nativeExecutionStateError('The pending Tool continuation contains an invalid child Agent retry identity.');
    if (continuation.State.valueKind === 'Undefined')
        nativeExecutionStateError('The pending Tool continuation contains undefined state.');
}
/** Source DesignerClientToolBridge.Hash/WriteCanonical: stable Ordinal property sort, duplicate properties and raw numbers retained. */
export function designerReceiptHash(value) {
    const encode = (value, depth) => {
        if (value.valueKind === 'Object' || value.valueKind === 'Array') {
            if (depth >= 1000)
                throw new NativeChildRuntimeError('InvalidOperationException', `CurrentDepth (${depth}) is equal to or larger than the maximum allowed depth of 1000. Cannot write the next JSON object or array.`);
            if (value.valueKind === 'Array')
                return '[' + [...value.enumerateArray()].map(item => encode(item, depth + 1)).join(',') + ']';
            return '{' + [...value.enumerateObject()].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0).map(property => serializeNativeJsonString(property.name, 'basic-latin') + ':' + encode(property.value, depth + 1)).join(',') + '}';
        }
        return value.write('basic-latin', { maxDepth: 1000, initialDepth: depth });
    };
    return createHash('sha256').update(encode(value, 0)).digest('hex').toUpperCase();
}
function validateInput(input) {
    requiredText(input.Reason, 'Reason', 2000);
    if (input.Decisions == null || input.Decisions.length === 0)
        nativeChildValidationError('At least one user decision is required.');
    for (const decision of input.Decisions) {
        if (decision == null)
            nativeChildValidationError('A user decision cannot be null.');
        requiredText(decision.Question, 'Question', 2000);
        for (const option of decision.Options ?? [])
            requiredText(option, 'Options', 2000);
    }
    if (input.CredentialForm === null)
        uniqueKeys(input.Decisions.map(d => d.Id));
    else {
        // Validate's original Create().RequestConnectionCredentials re-runs normalization before checking the form.
        const decisions = input.Decisions.map(d => ({ Id: requiredText(d.Id, 'Id', 64), Question: requiredText(d.Question, 'Question', 2000), Options: (d.Options ?? []).map(o => requiredText(o, 'Options', 2000)) }));
        const form = input.CredentialForm;
        if (blank(form.Name) || blank(form.AuthType) || form.Fields.size !== decisions.length || new Set(decisions.map(d => d.Id)).size !== decisions.length || decisions.some(d => d.Options.length !== 0 || !['text', 'password'].includes(form.Fields.get(d.Id))))
            nativeChildValidationError('The connection credential fields do not match the question.');
    }
}
export function validateNativeTaskRuntimeState(state) {
    if (state.SchemaVersion !== 1)
        nativeExecutionStateError(`Unsupported task runtime state schema version '${state.SchemaVersion}'.`);
    if (state.AgentAnswers == null || new Set(state.AgentAnswers.map(a => a?.MessageId)).size !== state.AgentAnswers.length)
        nativeExecutionStateError('The persisted Agent answers contain null or duplicate message identities.');
    for (const answer of state.AgentAnswers)
        if (answer == null || answer.MessageId <= 0n || answer.UserId <= 0n || blank(answer.Input) || !validQuestion(answer.Question) || answer.MessageId === answer.Question.MessageId)
            nativeExecutionStateError('The persisted Agent answer binding is invalid.');
    if (state.PlannerInputHandoff?.Reference != null && (!validQuestion(state.PlannerInputHandoff.Reference) || state.PlannerInputHandoff.Reference.SourceRunId !== state.PlannerInputHandoff.SourceRunId))
        nativeExecutionStateError('The persisted Agent question binding is invalid.');
    if (state.Todo == null || state.Todo.Items == null || state.Todo.Revision < 0n)
        nativeExecutionStateError('The task todo state is invalid.');
    if (state.Todo.Items.length > 50)
        nativeExecutionStateError('The task todo state exceeds the 50-item limit.');
    if (state.ChildTodoBindings == null || state.ChildTodoBindings.some(binding => binding == null || binding.RunId <= 0n || binding.TodoKey !== null && !state.Todo.Items.some(item => item?.Key === binding.TodoKey)) || new Set(state.ChildTodoBindings.map(b => b.RunId)).size !== state.ChildTodoBindings.length)
        nativeExecutionStateError('The persisted child Todo bindings are invalid.');
    const seen = new Set();
    for (const item of state.Todo.Items) {
        if (item == null)
            nativeExecutionStateError('The persisted task todo state contains a null item.');
        let normalized, artifact, target;
        try {
            normalized = key(item.Key);
            requiredText(item.Title, 'Title', 200);
            optionalText(item.Description, 'Description', 2000);
            optionalText(item.ResolutionReason, 'ResolutionReason', 1000);
            artifact = optionalText(item.ExpectedArtifactType, 'ExpectedArtifactType', 200);
            target = optionalText(item.TargetKey, 'TargetKey', 200);
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError && error.exceptionType === 'AIBuilderValidationException')
                nativeExecutionStateError(`The persisted task todo state is invalid: ${error.message}`);
            throw error;
        }
        if (seen.has(normalized))
            nativeExecutionStateError(`The persisted task todo state contains duplicate key '${normalized}'.`);
        seen.add(normalized);
        if (item.Key !== normalized || item.ExpectedArtifactType !== artifact || item.TargetKey !== target)
            nativeExecutionStateError(`Todo '${normalized}' contains non-canonical persisted values.`);
        if (item.CreatedRevision < 1n || item.UpdatedRevision < item.CreatedRevision || item.UpdatedRevision > state.Todo.Revision)
            nativeExecutionStateError(`Todo '${normalized}' contains invalid revision metadata.`);
        const resolved = item.Status === NativeTodoStatus.Completed || item.Status === NativeTodoStatus.Cancelled;
        if (resolved !== !blank(item.ResolutionReason))
            nativeExecutionStateError(`Todo '${normalized}' contains inconsistent resolution data.`);
        if (item.ChildRunId !== null && (item.ChildRunId <= 0n || blank(item.ExpectedArtifactType)))
            nativeExecutionStateError(`Todo '${normalized}' contains invalid child Agent assignment data.`);
        if (item.ChildRunId === null && item.ExpectedArtifactType !== null)
            nativeExecutionStateError(`Todo '${normalized}' contains an Artifact type without a child Run ID.`);
        if (item.ChildRunId === null && item.TargetKey !== null)
            nativeExecutionStateError(`Todo '${normalized}' contains a target key without a child Run ID.`);
    }
    if (state.PendingToolContinuation !== null)
        validateNativeToolContinuation(state.PendingToolContinuation);
    if (state.UserInputRequest !== null) {
        try {
            validateInput(state.UserInputRequest);
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError && error.exceptionType === 'AIBuilderValidationException')
                nativeExecutionStateError(`The persisted user input request is invalid: ${error.message}`);
            throw error;
        }
    }
    if (state.ToolOwnedChildRunIds == null || state.ToolOwnedChildRunIds.some(id => id <= 0n) || new Set(state.ToolOwnedChildRunIds).size !== state.ToolOwnedChildRunIds.length)
        nativeExecutionStateError('The task runtime state contains invalid Tool-owned child Run IDs.');
    if (state.ChildAgentRetryDrafts == null)
        nativeExecutionStateError('The task runtime state contains invalid child Agent retry drafts.');
    for (const draft of state.ChildAgentRetryDrafts)
        validateNativeChildRetryDraft(draft);
    for (let index = 0; index < state.ChildAgentRetryDrafts.length; index++)
        if (state.ChildAgentRetryDrafts.slice(0, index).some(d => sameIdentity(d.Identity, state.ChildAgentRetryDrafts[index].Identity)))
            nativeExecutionStateError('The task runtime state contains duplicate child Agent retry drafts.');
    if (state.PlanConfirmation !== null)
        validatePlan(state.PlanConfirmation);
    return state;
}
export class NativeTaskRuntimeStateAccessor {
    serializerHost;
    #state;
    constructor(state, serializerHost) {
        this.serializerHost = serializerHost;
        this.#state = validateNativeTaskRuntimeState(state);
    }
    static fromState(state, serializerHost) { return new NativeTaskRuntimeStateAccessor(state, serializerHost); }
    static Create(stateData = null, serializerHost) {
        if (blank(stateData))
            return new NativeTaskRuntimeStateAccessor(nativeTaskRuntimeState(), serializerHost);
        try {
            const state = deserializeNativeTaskRuntimeState(stateData, serializerHost) ?? nativeExecutionStateError('The task runtime state payload is empty.');
            return new NativeTaskRuntimeStateAccessor(state, serializerHost);
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError)
                throw error;
            if (error instanceof Error && 'exceptionType' in error && ['JsonException', 'JsonReaderException'].includes(String(error.exceptionType)))
                nativeExecutionStateError(`The task runtime state payload is invalid: ${error.message}`);
            throw error;
        }
    }
    Serialize() { return serializeNativeTaskRuntimeState(this.#state, this.serializerHost); }
    GetPendingToolContinuation() { return this.#state.PendingToolContinuation; }
    GetToolOwnedChildRunIds() { return new Set(this.#state.ToolOwnedChildRunIds); }
    GetChildTodoBindings() { return [...this.#state.ChildTodoBindings]; }
    /** Original CLR RunId overload: Select is evaluated before the child-item overload validates text. */
    SetPendingToolContinuationFromRunIds(callId, toolName, childRunIds, state) {
        nativeChildNotNull(childRunIds, 'source');
        const items = childRunIds.map(RunId => ({ RunId, ResumeData: null, RetryIdentity: null }));
        this.SetPendingToolContinuation(callId, toolName, items, state);
    }
    SetPendingToolContinuation(callId, toolName, children, state) {
        // Existing non-null RunId-array callers retain compatibility; nullable overload choice is explicit above.
        if (children !== null && children !== undefined && children.length > 0 && typeof children[0] === 'bigint') {
            this.SetPendingToolContinuationFromRunIds(callId, toolName, children, state);
            return;
        }
        nativeChildRequired(callId, 'callId');
        nativeChildRequired(toolName, 'toolName');
        nativeChildNotNull(children, 'childAgents');
        const items = children.map(child => typeof child === 'bigint' ? { RunId: child, ResumeData: null, RetryIdentity: null } : { ...child, ResumeData: child.ResumeData?.clone() ?? null });
        const continuation = { CallId: trimBuilderWhitespace(callId), ToolName: trimBuilderWhitespace(toolName), ChildRunIds: items.map(i => i.RunId), ChildAgents: items, State: state.clone(), ExternalToolCallId: null, ExternalResult: null, RecoveryState: null };
        validateNativeToolContinuation(continuation);
        if (this.#state.PendingToolContinuation !== null)
            nativeExecutionStateError('A Tool continuation is already pending.');
        this.#state = { ...this.#state, PendingToolContinuation: continuation };
    }
    ClearPendingToolContinuation(callId) {
        nativeChildRequired(callId, 'callId');
        const continuation = this.#state.PendingToolContinuation ?? nativeExecutionStateError('No Tool continuation is pending.');
        if (continuation.CallId !== trimBuilderWhitespace(callId))
            nativeExecutionStateError(`Pending Tool continuation '${continuation.CallId}' does not match call '${trimBuilderWhitespace(callId)}'.`);
        this.#state = { ...this.#state, PendingToolContinuation: null, ToolOwnedChildRunIds: [...new Set([...this.#state.ToolOwnedChildRunIds, ...continuation.ChildRunIds])] };
    }
    SetPendingDesignerContinuation(callId, toolName, state, externalToolCallId, result = null) {
        const continuation = { CallId: callId, ToolName: toolName, ChildRunIds: [], ChildAgents: [], State: state.clone(), ExternalToolCallId: externalToolCallId, ExternalResult: result?.clone() ?? null, RecoveryState: null };
        validateNativeToolContinuation(continuation);
        if (this.#state.PendingToolContinuation !== null && this.#state.PendingToolContinuation.CallId !== callId)
            nativeExecutionStateError('A different Tool continuation is already pending.');
        nativeChildNotNull(this.#state.DesignerReceiptHashes, 'dictionary');
        const receipts = new Map(this.#state.DesignerReceiptHashes);
        if (result !== null)
            receipts.set(externalToolCallId, designerReceiptHash(result));
        this.#state = { ...this.#state, PendingToolContinuation: continuation, DesignerReceiptHashes: receipts };
    }
    HasDesignerReceipt(toolCallId, resultHash) {
        if (resultHash === null)
            return false;
        if (this.#state.DesignerReceiptHashes === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        nativeChildNotNull(toolCallId, 'key');
        return this.#state.DesignerReceiptHashes.has(toolCallId) && this.#state.DesignerReceiptHashes.get(toolCallId) === resultHash;
    }
    SetPendingRecoveryContinuation(callId, toolName, state, requested = false) {
        const continuation = { CallId: callId, ToolName: toolName, ChildRunIds: [], ChildAgents: [], State: state.clone(), ExternalToolCallId: null, ExternalResult: null, RecoveryState: requested ? 'requested' : 'blocked' };
        validateNativeToolContinuation(continuation);
        if (this.#state.PendingToolContinuation !== null && this.#state.PendingToolContinuation.CallId !== callId)
            nativeExecutionStateError('A different Tool continuation is already pending.');
        this.#state = { ...this.#state, PendingToolContinuation: continuation };
    }
    SaveChildAgentRetryDraft(draft) {
        nativeChildNotNull(draft, 'draft');
        validateNativeChildRetryDraft(draft);
        const normalized = { ...draft, Definition: draft.Definition.clone() };
        this.#state = { ...this.#state, ChildAgentRetryDrafts: [...this.#state.ChildAgentRetryDrafts.filter(d => !sameIdentity(d.Identity, normalized.Identity)), normalized] };
    }
    TakeChildAgentRetryDraft(identity) {
        nativeChildNotNull(identity, 'identity');
        const index = this.#state.ChildAgentRetryDrafts.findIndex(d => sameIdentity(d.Identity, identity));
        if (index < 0)
            return null;
        const draft = this.#state.ChildAgentRetryDrafts[index];
        // Source consumes the draft before Clone; Clone failure does not restore it.
        this.#state = { ...this.#state, ChildAgentRetryDrafts: this.#state.ChildAgentRetryDrafts.filter((_, i) => i !== index) };
        return draft.Definition.clone();
    }
    TrackChildRuns(runIds) {
        nativeChildNotNull(runIds, 'runIds');
        const todoKey = this.#state.Todo.Items.find(item => unresolved(item.Status))?.Key ?? null, bindings = [...this.#state.ChildTodoBindings];
        for (const runId of new Set(runIds)) {
            if (runId <= 0n)
                nativeChildValidationError('Child Run ID must be positive.');
            if (!bindings.some(b => b.RunId === runId))
                bindings.push({ RunId: runId, TodoKey: todoKey });
        }
        this.#state = { ...this.#state, ChildTodoBindings: bindings };
    }
    GetAgentAnswer(messageId) { return this.#state.AgentAnswers.find(a => a.MessageId === messageId) ?? null; }
    GetAgentAnswers() { return [...this.#state.AgentAnswers]; }
    RecordAgentAnswer(answer) {
        const existing = this.#state.AgentAnswers.find(a => a.MessageId === answer.MessageId);
        if (existing !== undefined && !(existing.MessageId === answer.MessageId && existing.UserId === answer.UserId && existing.Input === answer.Input && sameQuestion(existing.Question, answer.Question)))
            throw new NativeChildRuntimeError('AIExecutionConflictException', 'The Agent answer message is already bound to different content or another question.', 'AI_EXECUTION_CONFLICT', null, true);
        if (existing === undefined)
            this.#state = { ...this.#state, AgentAnswers: [...this.#state.AgentAnswers, answer] };
    }
    GetPlannerInputHandoff() { return this.#state.PlannerInputHandoff; }
    SetPlannerInputHandoff(handoff) { this.#state = { ...this.#state, PlannerInputHandoff: handoff }; }
    HasDeliveredPlannerAnswer(answerId) { return this.#state.DeliveredPlannerAnswerId === answerId; }
    RecordDeliveredPlannerAnswer(answerId) { nativeChildRequired(answerId, 'answerId'); this.#state = { ...this.#state, DeliveredPlannerAnswerId: answerId, UserInputRequest: null }; }
    GetToolAgentCompletion() { return this.#state.ToolAgentCompletion; }
    SetToolAgentCompletion(content, summary, error = null) {
        const previous = this.#state;
        let serialized;
        if (content === null)
            serialized = new NativeJsonElement('null');
        else {
            const host = this.serializerHost ?? nativeChildConfigurationError('The original runtime-state CLR Content serializer is required for this value.');
            const serialize = host.serializeToolContentToElement ?? nativeChildConfigurationError('The original runtime-state CLR Content serializer is required for this value.');
            serialized = serialize.call(host, content);
        }
        // C# clones the with-expression receiver before evaluating SerializeToElement.
        this.#state = { ...previous, ToolAgentCompletion: { Content: serialized, Summary: summary, Error: error } };
    }
    GetTodoSnapshot(includeResolved = true) { return { ...this.#state.Todo, Items: this.#state.Todo.Items.filter(item => includeResolved || unresolved(item.Status)).map(item => ({ ...item })) }; }
    get HasUnresolvedTodos() { return this.#state.Todo.Items.some(item => unresolved(item.Status)); }
    GetTodoByChildRunId(childRunId) { const item = this.#state.Todo.Items.find(item => item.ChildRunId === childRunId); return item ? { ...item } : null; }
    Add(inputs) {
        nativeChildNotNull(inputs, 'inputs');
        if (inputs.length === 0)
            nativeChildValidationError('At least one todo item is required.');
        uniqueKeys(inputs.map(i => i.Key));
        const current = new Map(this.#state.Todo.Items.map(i => [i.Key, i])), additions = [];
        for (const input of inputs) {
            const normalized = { Key: key(input.Key), Title: requiredText(input.Title, 'Title', 200), Description: optionalText(input.Description, 'Description', 2000) }, existing = current.get(normalized.Key);
            if (existing) {
                if (existing.Title !== normalized.Title || existing.Description !== normalized.Description)
                    nativeChildValidationError(`Todo key '${normalized.Key}' already exists with different content.`);
                continue;
            }
            additions.push(normalized);
        }
        if (current.size + additions.length > 50)
            nativeChildValidationError('A task may contain at most 50 todo items.');
        if (!additions.length)
            return mutation([], this.#state.Todo);
        const revision = nextRevision(this.#state.Todo.Revision), todo = { Revision: revision, Items: [...this.#state.Todo.Items, ...additions.map(input => ({ ...input, Status: NativeTodoStatus.Pending, ResolutionReason: null, ChildRunId: null, ExpectedArtifactType: null, TargetKey: null, CreatedRevision: revision, UpdatedRevision: revision }))] };
        this.#state = { ...this.#state, Todo: todo };
        return mutation(additions.map(i => i.Key), todo);
    }
    Complete(inputs) { return this.#resolve(inputs, NativeTodoStatus.Completed); }
    Cancel(inputs) { return this.#resolve(inputs, NativeTodoStatus.Cancelled); }
    #resolve(inputs, targetStatus) {
        nativeChildNotNull(inputs, 'inputs');
        if (inputs.length === 0)
            nativeChildValidationError('At least one todo item is required.');
        uniqueKeys(inputs.map(i => i.Key));
        const resolutions = new Map(inputs.map(input => [key(input.Key), requiredText(input.Reason, 'Reason', 1000)]));
        for (const selected of resolutions.keys())
            if (!this.#state.Todo.Items.some(i => i.Key === selected))
                nativeChildValidationError(`Todo '${selected}' was not found.`);
        // Source checked addition occurs even when every requested item already has the target status.
        const revision = nextRevision(this.#state.Todo.Revision), affected = [], items = this.#state.Todo.Items.map(item => {
            const reason = resolutions.get(item.Key);
            if (reason === undefined || item.Status === targetStatus)
                return item;
            if (!unresolved(item.Status))
                nativeChildValidationError(`Todo '${item.Key}' is already resolved as '${todoStatusText(item.Status)}'.`);
            affected.push(item.Key);
            return { ...item, Status: targetStatus, ResolutionReason: reason, UpdatedRevision: revision };
        });
        if (!affected.length)
            return mutation([], this.#state.Todo);
        const todo = { Revision: revision, Items: items };
        this.#state = { ...this.#state, Todo: todo };
        return mutation(affected, todo);
    }
    StartCurrentTodo() { const first = this.#state.Todo.Items.find(i => unresolved(i.Status)); if (first?.Status !== NativeTodoStatus.Pending)
        return; const revision = nextRevision(this.#state.Todo.Revision); this.#state = { ...this.#state, Todo: { Revision: revision, Items: this.#state.Todo.Items.map(item => item.Key === first.Key ? { ...item, Status: NativeTodoStatus.InProgress, UpdatedRevision: revision } : item) } }; }
    AssignChild(keyValue, childRunId, expectedArtifactType, targetKey = null) {
        const selected = key(keyValue);
        if (childRunId <= 0n)
            nativeChildValidationError('Child Run ID must be positive.');
        const artifact = requiredText(expectedArtifactType, 'expectedArtifactType', 200), target = optionalText(targetKey, 'targetKey', 200), item = this.#state.Todo.Items.find(i => i.Key === selected) ?? nativeChildValidationError(`Todo '${selected}' was not found.`);
        if (!unresolved(item.Status))
            nativeChildValidationError(`Resolved todo '${selected}' cannot be assigned to a child Agent.`);
        if (item.ChildRunId !== null) {
            if (item.ChildRunId === childRunId && item.ExpectedArtifactType === artifact && item.TargetKey === target)
                return mutation([], this.#state.Todo);
            nativeChildValidationError(`Todo '${selected}' is already assigned to child run '${item.ChildRunId}'.`);
        }
        const revision = nextRevision(this.#state.Todo.Revision), todo = { Revision: revision, Items: this.#state.Todo.Items.map(i => i.Key !== selected ? i : { ...i, Status: NativeTodoStatus.InProgress, ChildRunId: childRunId, ExpectedArtifactType: artifact, TargetKey: target, UpdatedRevision: revision }) };
        this.#state = { ...this.#state, Todo: todo };
        return mutation([selected], todo);
    }
    CompleteChild(childRunId, reason) { const selected = this.#state.Todo.Items.find(i => i.ChildRunId === childRunId)?.Key; return selected === undefined ? mutation([], this.GetTodoSnapshot()) : this.Complete([{ Key: selected, Reason: reason }]); }
    ReleaseChildForClarification(childRunId) {
        if (childRunId <= 0n)
            nativeChildValidationError('Child Run ID must be positive.');
        const assigned = this.#state.Todo.Items.find(i => i.ChildRunId === childRunId);
        if (!assigned)
            return mutation([], this.#state.Todo);
        if (!unresolved(assigned.Status))
            nativeChildValidationError(`Resolved todo '${assigned.Key}' cannot release child Agent '${childRunId}'.`);
        const revision = nextRevision(this.#state.Todo.Revision), todo = { Revision: revision, Items: this.#state.Todo.Items.map(i => i.ChildRunId !== childRunId ? i : { ...i, Status: NativeTodoStatus.Pending, ChildRunId: null, ExpectedArtifactType: null, TargetKey: null, UpdatedRevision: revision }) };
        this.#state = { ...this.#state, Todo: todo };
        return mutation([assigned.Key], todo);
    }
    get HasUserInputRequest() { return this.#state.UserInputRequest !== null; }
    GetUserInputRequest() { const input = this.#state.UserInputRequest; return input === null ? null : { ...input, Decisions: input.Decisions.map(d => ({ ...d, Options: [...d.Options] })) }; }
    ClearUserInputRequest() { this.#state = { ...this.#state, UserInputRequest: null }; }
    RequestUserInput(reason, decisions) { return this.#requestUserInput(reason, decisions, null); }
    RequestConnectionCredentials(reason, decisions, form) { nativeChildNotNull(form, 'form'); return this.#requestUserInput(reason, decisions, form); }
    #requestUserInput(reason, decisions, form) {
        nativeChildNotNull(decisions, 'decisions');
        const normalizedReason = requiredText(reason, 'reason', 2000);
        if (!decisions.length)
            nativeChildValidationError('At least one user decision is required.');
        const normalized = decisions.map(d => { if (d == null)
            nativeChildValidationError('A user decision cannot be null.'); return { Id: form === null ? key(d.Id) : requiredText(d.Id, 'Id', 64), Question: requiredText(d.Question, 'Question', 2000), Options: (d.Options ?? []).map(o => requiredText(o, 'Options', 2000)), AllowSkip: d.AllowSkip }; });
        if (form === null)
            uniqueKeys(normalized.map(d => d.Id));
        else {
            if (blank(form.Name) || blank(form.AuthType) || form.Fields.size !== normalized.length || new Set(normalized.map(d => d.Id)).size !== normalized.length || normalized.some(d => d.Options.length !== 0 || !['text', 'password'].includes(form.Fields.get(d.Id))))
                nativeChildValidationError('The connection credential fields do not match the question.');
            form = { ...form, Fields: new Map(form.Fields) };
        }
        const request = { Reason: normalizedReason, Decisions: normalized, CredentialForm: form };
        if (this.#state.UserInputRequest !== null)
            nativeChildValidationError('A user input request is already pending for this run.');
        this.#state = { ...this.#state, UserInputRequest: request };
        return request;
    }
    GetPlanConfirmation() { return this.#state.PlanConfirmation === null ? null : { ...this.#state.PlanConfirmation }; }
    get HasApprovedPlan() { return this.#state.PlanConfirmation?.Status === NativePlanConfirmationStatus.Approved; }
    GetNextPlanRevision() { const revision = this.#state.PlanConfirmation?.Revision ?? 0; if (revision === 2147483647)
        throw new NativeChildRuntimeError('OverflowException', 'Arithmetic operation resulted in an overflow.'); return revision + 1; }
    SetPlanConfirmation(confirmation) { nativeChildNotNull(confirmation, 'confirmation'); validatePlan(confirmation); this.#state = { ...this.#state, PlanConfirmation: { ...confirmation } }; }
    TransitionPlan(status, executionStatus) {
        const current = this.#state.PlanConfirmation ?? nativeChildValidationError('No plan is awaiting a decision.');
        if (current.Status !== NativePlanConfirmationStatus.AwaitingConfirmation)
            nativeChildValidationError(`Plan revision '${current.Revision}' is already '${confirmationStatusText(current.Status)}'.`);
        const updated = { ...current, Status: status, ExecutionStatus: executionStatus };
        validatePlan(updated);
        this.#state = { ...this.#state, PlanConfirmation: updated };
        return { ...updated };
    }
    GetConfirmedPermissionStatus(reference) { const matches = this.#state.ConfirmedPermissionOutcomes?.filter(result => nativePlanRefEquals(result.PlanRef, reference)) ?? []; if (matches.length > 1)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element'); return matches[0]?.Status ?? null; }
    RecordConfirmedPermissionStatus(reference, status) { if (![0n, 1n, 2n].includes(status))
        throw new NativeChildRuntimeError('ArgumentException', 'Only a confirmed permission outcome may be recorded.'); const outcomes = this.#state.ConfirmedPermissionOutcomes ?? []; if (outcomes.some(result => nativePlanRefEquals(result.PlanRef, reference) && result.Status === 0n))
        return; this.#state = { ...this.#state, ConfirmedPermissionOutcomes: [...outcomes.filter(result => !nativePlanRefEquals(result.PlanRef, reference)), { PlanRef: reference, Status: status }] }; }
    ResetConfirmedPermissionStatus(reference) { this.#state = { ...this.#state, ConfirmedPermissionOutcomes: this.#state.ConfirmedPermissionOutcomes?.filter(result => !nativePlanRefEquals(result.PlanRef, reference)) ?? null }; }
}
