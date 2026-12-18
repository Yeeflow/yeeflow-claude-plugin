import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeAIToolResumeContext } from '../contracts/native-tool-continuation.js';
import { nativeChildAgentRequest, NativeChildAgentStartMode, NativeAgentChildResultMode } from '../contracts/native-child-agent.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { serializeNativeJson, deserializeNativeJson, nativeAIJsonStorageOptions, nativeJsonElementDeepEquals, NativeDomainDesignerOperationState, NativeDomainDesignerGraphImpact, nativeDomainDesignerOperationStateJsonType, nativeDomainDesignerAddressJsonType, nativeListObject as n } from '../core/index.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError, nativeExecutionStateError } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { nativeDesignerExceptionMatches } from './native-designer-primitives.js';
const readType = { kind: 'object', name: 'System.Object', members: [
        { name: 'targets', type: { kind: 'array', element: nativeDomainDesignerAddressJsonType, clrArray: true } }, { name: 'detail', type: { kind: 'string' } },
    ] };
const applyType = { kind: 'object', name: 'System.Object', members: [
        { name: 'expectedRevision', type: { kind: 'string', nullable: true } }, { name: 'changes', type: { kind: 'array', clrArray: true, element: { kind: 'object', name: 'System.Object', members: [
                        { name: 'op', type: { kind: 'string' } }, { name: 'target', type: nativeDomainDesignerAddressJsonType }, { name: 'value', type: { kind: 'json-element' } },
                    ] } } },
    ] };
/** This is the actual declared continuation record's sole Storage serializer, not runtime JSON shape inference. */
const stateSerializer = { SerializeStorageToElement(value) {
        if (!(value instanceof NativeDomainDesignerOperationState))
            throw new NativeChildRuntimeError('AIBuilderConfigurationException', 'The Designer continuation requires its declared DomainDesignerOperationState CLR metadata.', 'AI_CONFIGURATION_INVALID');
        return new NativeJsonElement(serializeNativeJson(value, nativeDomainDesignerOperationStateJsonType, nativeAIJsonStorageOptions), { maxDepth: 224 });
    } };
function stateBaseline(state) {
    if (state.Baseline === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Nullable object must have a value.');
    return state.Baseline;
}
/** Entire durable read/delegate/apply continuation. All business decisions stay here and in the original domain methods. */
export class NativeDomainDesignerOperation {
    context;
    domain;
    primitives;
    constructor(context, domain, primitives) {
        this.context = context;
        this.domain = domain;
        this.primitives = primitives;
    }
    static Read(state) {
        const args = new NativeJsonElement(serializeNativeJson({ targets: [state.Target], detail: 'subtree' }, readType, nativeAIJsonStorageOptions), { maxDepth: 224 });
        return NativeToolExecutionResult.WaitForDesignerClient('readDesignerObjects', args, state, state.Phase, 0, stateSerializer);
    }
    async ResumeAsync(resume, cancellationToken) {
        const data = deserializeNativeJson(resume.ContinuationState.getRawText(), nativeDomainDesignerOperationStateJsonType, nativeAIJsonStorageOptions);
        if (data === null)
            return nativeExecutionStateError('Domain Designer continuation is missing.');
        const state = new NativeDomainDesignerOperationState(data.Target, data.Requirement, data);
        if (state.Version !== 1)
            nativeExecutionStateError('Domain Designer continuation identity/version changed.');
        const target = this.domain.Target(this.context);
        if (state.Target === null || target === null ? state.Target !== target : state.Target.Kind !== target.Kind || state.Target.Id !== target.Id)
            nativeExecutionStateError('Domain Designer continuation identity/version changed.');
        try {
            if (state.Receipt !== null && (state.Phase === 'Refreshing' || state.Phase === 'Recovering'))
                return NativeDomainDesignerOperation.AppliedResult(state, state.Receipt);
            if (state.Phase === 'Refreshing' || state.Phase === 'Recovering')
                nativeExecutionStateError('Applied Designer continuation is missing its receipt.');
            if (state.Phase === 'Generating')
                return await this.CompleteChildAsync(state, resume, cancellationToken);
            const result = resume.ExternalResult ?? nativeExecutionStateError('Client receipt is missing.');
            let failure = !result.getProperty('ok').getBoolean() ? result : null;
            if (failure === null && state.Phase !== 'Applying') {
                const item = this.primitives.ElementAt(result.getProperty('data').getProperty('items'), 0);
                if (!item.getProperty('ok').getBoolean())
                    failure = item.getProperty('error');
            }
            if (failure !== null) {
                const code = failure.getProperty('code').getString();
                if (code === 'DRAFT_CHANGED' || code === 'EXECUTION_BLOCKED')
                    return NativeToolExecutionResult.FailAgent(code, 'Draft baseline changed. Start a new message with the current draft.', { Receipt: state.Receipt });
                return NativeToolExecutionResult.Reject(code, 'The client rejected the draft operation.');
            }
            if (state.Phase === 'Applying')
                return NativeDomainDesignerOperation.AppliedResult(state, result);
            const itemResult = this.primitives.ElementAt(result.getProperty('data').getProperty('items'), 0), definition = itemResult.getProperty('subtree').clone();
            if (state.Phase !== 'Reading')
                nativeExecutionStateError('Invalid domain Designer phase.');
            this.domain.CheckBaseline(this.context, definition);
            return await this.StartChildAsync(state.With({ Phase: 'Generating', Baseline: definition, Revision: itemResult.getProperty('revision').getString() }), null, cancellationToken);
        }
        catch (error) {
            const cancelled = nativeDesignerExceptionMatches(error, 'OperationCanceledException', this.primitives);
            if (cancelled && cancellationToken?.aborted)
                throw error;
            if (!cancelled && this.ShouldRecover(state, resume))
                return NativeToolExecutionResult.WaitForRecovery(state.With({ Phase: 'Recovering', Receipt: state.Receipt ?? resume.ExternalResult }), stateSerializer);
            if (['JsonException', 'InvalidDataException', 'ArgumentException', 'InvalidOperationException', 'KeyNotFoundException', 'AIBuilderValidationException']
                .some(family => nativeDesignerExceptionMatches(error, family, this.primitives)))
                return NativeToolExecutionResult.Reject('INVALID_STRUCTURE', error.message);
            throw error;
        }
    }
    /** CLR exception-filter failures are ignored before evaluating later catches. */
    ShouldRecover(state, resume) {
        try {
            return state.Receipt !== null || state.Phase === 'Applying' && resume.ExternalResult !== null && resume.ExternalResult.tryGetProperty('ok')?.valueKind === 'True';
        }
        catch {
            return false;
        }
    }
    async StartChildAsync(state, impact, ct) {
        const definition = stateBaseline(state), childDomain = this.domain.ForNode(state.NodeId), child = this.context.AgentRegistry.GetRequired(childDomain.ChildAgentType);
        if (!n(this.context.AgentDefinition.ChildAgents).some(binding => n(binding).Enabled && binding.AgentType === child.AgentType && binding.ResultMode === NativeAgentChildResultMode.ReturnToParent))
            nativeExecutionStateError('The domain child Agent is not authorized.');
        const agentType = child.AgentType, targetObjectKey = state.NodeId ?? n(state.Target).Id, displayTitle = 'Edit ' + this.domain.Kind;
        const initial = childDomain.ChildInitialDefinition(definition);
        const input = await childDomain.PrepareChildInputAsync(this.context, definition, state.Requirement, impact, ct);
        const request = nativeChildAgentRequest({ AgentType: agentType, TargetObjectKey: targetObjectKey,
            DisplayTitle: displayTitle, InitialDefinition: initial, UserMessage: input, Resources: childDomain.ChildResources(this.context), StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan });
        const sequence = await createNativeChildAgentSequence(this.context, [request], ct);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, state, stateSerializer);
    }
    static AppliedResult(state, receipt) {
        return NativeToolExecutionResult.Ok({ status: receipt.getProperty('isDirty').getBoolean() ? 'applied' : 'no_change', completionSummary: state.Summary });
    }
    async CompleteChildAsync(state, resume, ct) {
        if (n(resume.ChildResults).length !== 1)
            nativeExecutionStateError('Expected one domain child result.');
        const child = n(resume.ChildResults[0]);
        if (!child.IsSuccessful || child.Artifact === null)
            return NativeToolExecutionResult.Reject('delegated_agent_failed', child.ErrorMessage ?? 'The domain Agent did not return an artifact.');
        const childDomain = this.domain.ForNode(state.NodeId);
        if (n(child.Task).AgentType !== childDomain.ChildAgentType || child.Artifact.ArtifactType !== this.context.AgentRegistry.GetRequired(childDomain.ChildAgentType).OutputArtifactType)
            throw new NativeChildRuntimeError('InvalidDataException', 'Unexpected domain child artifact.');
        const artifact = deserializeNativeJson(child.Artifact.Content, { kind: 'json-element' }, nativeAIJsonStorageOptions);
        let candidate = childDomain.MaterializeCandidate(stateBaseline(state), artifact);
        if (state.NodeId !== null && nativeJsonElementDeepEquals(stateBaseline(state), candidate))
            return NativeToolExecutionResult.Ok({ status: 'no_change' });
        this.domain.CheckBaseline(this.context, candidate);
        if (state.NodeId !== null) {
            await childDomain.ValidateChildChangesAsync(this.context, child, stateBaseline(state), candidate, ct);
            const assessment = await childDomain.AssessNodeEditAsync(this.context, stateBaseline(state), candidate, ct);
            if (n(assessment.AffectedNodes).length !== 0)
                return await this.StartChildAsync(state.With({ NodeId: null }), new NativeDomainDesignerGraphImpact(state.NodeId, assessment.AffectedNodes), ct);
            candidate = assessment.Candidate;
            if (nativeJsonElementDeepEquals(stateBaseline(state), candidate))
                return NativeToolExecutionResult.Ok({ status: 'no_change' });
        }
        const validation = await this.domain.ValidateAsync(this.context, stateBaseline(state), candidate, ct);
        if (validation.Status !== NativeToolExecutionStatus.Completed)
            return validation;
        const args = new NativeJsonElement(serializeNativeJson({ expectedRevision: state.Revision, changes: [{ op: 'replace', target: state.Target, value: candidate }] }, applyType, nativeAIJsonStorageOptions), { maxDepth: 224 });
        return NativeToolExecutionResult.WaitForDesignerClient('applyDesignerChanges', args, state.With({ Phase: 'Applying', Candidate: candidate, Summary: child.CompletionSummary }), 'apply', 0, stateSerializer);
    }
}
export class NativeDomainDesignerEditTool extends NativeAIBuilderTool {
    domain;
    bindings;
    editPolicy;
    constructor(platform, domain, bindings) {
        super(platform);
        this.domain = domain;
        this.bindings = bindings;
        this.editPolicy = platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false));
    }
    get Name() { return this.domain.EditToolName; }
    get Description() { return "Edit the currently open unsaved draft from the user's exact requirement. Engine reads the draft, delegates to the domain Agent, validates and waits for client application. Save/publish are not performed."; }
    get AgentContextType() { return this.bindings.MaterializeContextType(this.domain.ContextType); }
    get Policy() { return this.editPolicy; }
    CreateHandler(factory) {
        const context = this.bindings.GetFactoryContext(factory);
        return this.bindings.MaterializeRequirementHandler(requirement => requirement === null || isBuilderWhitespace(requirement) ? NativeToolExecutionResult.Reject('INVALID_ARGUMENT', 'A nonempty requirement is required.')
            : NativeDomainDesignerOperation.Read(new NativeDomainDesignerOperationState(this.domain.Target(context), requirement)));
    }
    CreateContinuationHandler(factory) {
        return this.bindings.MaterializeContinuation(new NativeDomainDesignerOperation(this.bindings.GetFactoryContext(factory), this.domain, this.bindings));
    }
}
