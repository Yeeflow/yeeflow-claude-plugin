import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativePlanRefEquals, NativePlanConfirmationStatus } from '../contracts/native-task-runtime-state.js';
import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { nativeChildAgentRequest, NativeChildAgentStartMode } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, concatNativeListSequence, requiredNativeDesignPlanExecutionNodes, NativeJsonDictionary, writeNativeAppAgentRequirements, createNativeAppAgentJsonTypes, createNativePlanRef, NativeAppExecutionBlocker, readNativeAppToolResultPayload, readNativeAppDelegationPlanRef, writeNativeApprovedApplication } from '../core/index.js';
import { NativeAppAgentRequirements } from './native-app-agent-context.js';
import { NativeTaskRuntimeStateAccessor } from './native-task-runtime-state.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Both Source tools construct the identical full anonymous completion value in the same member order. */
function completionData(b, tree, permissionState) {
    const core = b.AppExecution.Bindings.Core;
    return { completed: true, saved: n(n(n(tree.Revision).Execution).SavedObjects).size > 0, resources: n(n(tree.Revision).Execution).SavedObjects,
        verifiedPortalResourceChanges: core.VerifiedPortalResourceChanges(tree), deletedResources: core.DeletedResources(tree), skippedConnections: core.SkippedConnectionTitles(tree),
        permissions: (() => {
            // CompleteTool reads context.RuntimeState only at this initializer, after the preceding completion fields.
            const state = permissionState();
            return core.PermissionOutcomes(tree, state === null ? null : { GetConfirmedPermissionStatus: reference => {
                    const status = state.GetConfirmedPermissionStatus(reference);
                    return status === null ? null : b.Primitives.PermissionApplyStatusToString(status);
                } });
        })(),
        publications: [...b.Primitives.SelectMany(b.Primitives.Values(n(n(n(tree.Revision).Execution).Operations)), operation => n(operation).Publications ?? [])], };
}
/** Entire original delegate handler, including approval checks and full approvedApplication input. */
export class NativeAppDelegationHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async DelegateAsync(planRef, cancellationToken) {
        const b = this.Bindings, context = b.Factory, p = b.Primitives;
        if (b.Task(context).AgentType !== 'AppChatAgent' || b.DesignPlans(context) === null)
            return NativeToolExecutionResult.Reject('approved_app_plan_required', 'Pass the current approved application rootPlanRef.');
        const confirmation = await b.AppExecution.ConfirmationAsync(context, cancellationToken, planRef);
        if (confirmation?.Status !== NativePlanConfirmationStatus.Approved || !nativePlanRefEquals(confirmation.RootPlanRef, planRef))
            return NativeToolExecutionResult.Reject('approved_app_plan_required', 'Pass the current approved application rootPlanRef.');
        const tree = await n(b.DesignPlans(context)).GetAsync(b.Task(context).TenantId, n(planRef).RevisionId, cancellationToken) ?? invalid('Application plan is unavailable.');
        const root = b.Validator.Resolve(tree, planRef);
        if (root.Kind !== 'app-plan' || !b.AppExecution.MatchesScope(context, tree, planRef, confirmation))
            return NativeToolExecutionResult.Reject('app_plan_scope_mismatch', 'The plan must match this application chat and approved card.');
        const resources = [...where(tree.Nodes, node => n(node).ParentNodeId === root.NodeId)];
        const requirementIds = p.ToOrdinalStringSet(concatNativeListSequence(root.RequirementRefs, p.SelectMany(resources, node => n(node).RequirementRefs)));
        const sequence = await createNativeChildAgentSequence(b.ChildFactoryContext(context), [nativeChildAgentRequest({
                AgentType: 'AppAgent', DisplayTitle: root.Title, OperationKey: `app:execute:${n(planRef).RevisionId ?? ''}`, StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan,
                UserMessage: writeNativeAppAgentRequirements(new NativeAppAgentRequirements({ PlanRef: planRef, TreeHash: n(tree.Revision).TreeHash,
                    Context: new NativeJsonDictionary({ kind: 'json-element' }, [['approvedApplication', new NativeJsonElement(writeNativeApprovedApplication({
                                Language: n(tree.Revision).Language, Markdown: root.Markdown,
                                requirements: [...where(tree.Revision.Requirements, requirement => p.ContainsString(requirementIds, n(requirement).Id))],
                                resources: [...select(resources, node => ({ Key: n(node).Key, Title: node.Title, Markdown: node.Markdown, PlannerAgentType: node.PlannerAgentType,
                                        Contract: node.Contract, ExecutionDependsOn: node.ExecutionDependsOn, RequirementRefs: node.RequirementRefs,
                                        planRef: createNativePlanRef(node.RevisionId, node.NodeId, node.ContentHash),
                                        savedObject: b.AppExecution.Bindings.Core.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).SavedObjects, node.NodeId),
                                        deletedObject: n(node.Contract).DeleteConnection && b.AppExecution.Bindings.Core.IsNodeComplete(tree, n(node)) ? node.Contract.TargetRef : null,
                                        publications: b.AppExecution.Bindings.Core.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId)?.Publications ?? null,
                                    }))],
                            }, b.Models), { maxDepth: 224 })]]) }), createNativeAppAgentJsonTypes()),
            })], cancellationToken);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, planRef, b.StorageSerializer);
    }
}
/** Full original private Continuation; neither failed attempts nor tool-result errors are filtered away. */
export class NativeAppDelegationContinuation {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ReadBlockersAsync(rootRunId, cancellationToken) {
        const b = this.Bindings, context = b.Factory, p = b.Primitives;
        if (b.ExecutionStore(context) === null)
            return [];
        const tasks = await b.GetTasksByPlanAsync(n(b.ExecutionStore(context)), b.Task(context).TenantId, b.Task(context).PlanId, cancellationToken);
        const descendants = p.NewLongSet([rootRunId]);
        let changed;
        do {
            changed = false;
            for (const task of n(tasks)) {
                const parent = n(task).ParentRunId;
                if (parent !== null && p.ContainsLong(descendants, parent)) {
                    // Source |= always evaluates Add, even when an earlier task already changed the set.
                    const added = p.AddLong(descendants, task.RunId);
                    changed = changed || added;
                }
            }
        } while (changed);
        const blockers = [];
        for (const task of where(tasks, task => p.ContainsLong(descendants, n(task).RunId) && task.Status === NativeTaskStatus.Failed)) {
            const attempt = await b.GetLatestAttemptAsync(n(b.ExecutionStore(context)), b.Task(context).TenantId, task.RunId, cancellationToken);
            if (attempt !== null && (!isBuilderWhitespace(attempt.ErrorCode ?? '') || !isBuilderWhitespace(attempt.ErrorMessageSafe ?? '')))
                blockers.push(new NativeAppExecutionBlocker(task.RunId, task.AgentType, attempt.ErrorCode, attempt.ErrorMessageSafe));
        }
        for (const task of where(tasks, task => p.ContainsLong(descendants, n(task).RunId))) {
            const checkpoint = await b.GetCheckpointAsync(n(b.ExecutionStore(context)), b.Task(context).TenantId, task.RunId, cancellationToken);
            if (checkpoint === null)
                continue;
            const callNames = p.NewOrdinalDictionary(), latestResults = p.NewOrdinalDictionary();
            for (const content of p.SelectMany(checkpoint.Messages, message => p.Contents(message))) {
                const call = p.AsFunctionCall(content);
                if (call !== null)
                    p.Set(callNames, p.CallId(call), p.CallName(call));
                else {
                    const result = p.AsFunctionResult(content);
                    if (result !== null) {
                        const name = p.TryGetValue(callNames, p.ResultCallId(result));
                        if (name.found)
                            p.Set(latestResults, name.value, p.ResultValue(result));
                    }
                }
            }
            for (const result of p.Values(latestResults)) {
                const json = p.SerializeDefaultObjectToElement(result);
                if (json.valueKind !== 'Object')
                    continue;
                const error = readNativeAppToolResultPayload(json)?.Error;
                if (error !== null && error !== undefined)
                    blockers.push(new NativeAppExecutionBlocker(task.RunId, task.AgentType, error.Code, error.Message));
            }
        }
        return blockers;
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings, factory = b.Factory;
        if (n(n(context).ChildResults).length !== 1)
            return NativeToolExecutionResult.Reject('app_execution_failed', 'One application execution result is required.');
        const child = n(context.ChildResults[0]);
        if (!child.IsSuccessful || child.Artifact?.ArtifactType !== 'app-orchestration-result')
            return child.StructuredOutcome !== null ? new NativeToolExecutionResult(child.StructuredOutcome.clone())
                : NativeToolExecutionResult.Reject('app_execution_failed', child.ErrorMessage ?? 'Application execution did not complete.');
        const reference = readNativeAppDelegationPlanRef(context.ContinuationState) ?? invalid('Missing application plan reference.');
        const tree = await n(b.DesignPlans(factory)).GetAsync(b.Task(factory).TenantId, reference.RevisionId, cancellationToken) ?? invalid('Application execution plan disappeared.');
        b.Validator.Resolve(tree, reference);
        if (!b.AppExecution.Bindings.Core.IsComplete(tree)) {
            const blockers = await this.ReadBlockersAsync(n(child.Task).RunId, cancellationToken);
            return NativeToolExecutionResult.Reject('app_execution_incomplete', 'Some application resources have not been saved. Report saved and unfinished resources separately; retain saved progress when recovering.', {
                savedResources: [...select(where(tree.Nodes, node => b.AppExecution.Bindings.Core.Dictionary.ContainsKey(n(n(tree.Revision).Execution).SavedObjects, n(node).NodeId)), node => ({ Key: n(node).Key, Title: node.Title, savedObject: b.AppExecution.Bindings.Core.Dictionary.Get(n(n(tree.Revision).Execution).SavedObjects, node.NodeId) }))],
                unfinishedResources: [...select(where(requiredNativeDesignPlanExecutionNodes(tree), node => !b.AppExecution.Bindings.Core.IsNodeComplete(tree, node)), node => ({ Key: node.Key, Title: node.Title }))],
                verifiedPortalResourceChanges: b.AppExecution.Bindings.Core.VerifiedPortalResourceChanges(tree), executionSummary: child.CompletionSummary ?? child.Artifact?.Content ?? null, blockers,
            });
        }
        let permissionState = null;
        try {
            const executionStore = b.ExecutionStore(factory), checkpoint = executionStore !== null
                ? await b.GetCheckpointAsync(executionStore, b.Task(factory).TenantId, n(child.Task).RunId, cancellationToken) : null;
            permissionState = NativeTaskRuntimeStateAccessor.Create(checkpoint?.StateData ?? null, b.RuntimeStateSerializer);
        }
        catch (error) {
            if ((error instanceof NativeChildRuntimeError && error.exceptionType === 'OperationCanceledException' || b.Primitives.ExceptionIs(error, 'OperationCanceledException'))
                && b.Primitives.IsCancellationRequested(cancellationToken))
                throw error;
            n(b.Logger(factory)).LogWarning(error, 'Could not load confirmed permission outcomes for application run {RunId}.', n(child.Task).RunId);
        }
        return NativeToolExecutionResult.Ok(completionData(b, tree, () => permissionState));
    }
}
/** Entire original CompleteAppExecutionTool handler. Todo validation precedes requirements/confirmation reads. */
export class NativeCompleteAppExecutionHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async CompleteAsync(cancellationToken) {
        const b = this.Bindings, context = b.Factory;
        if (b.RuntimeState(context).HasUnresolvedTodos)
            return NativeToolExecutionResult.Reject('app_todos_unresolved', 'Verify saved resources and explicitly resolve every local Todo before completing the application.');
        const requirements = n(n(n(b.AgentContext(context)).GetRequired(b.AppContextType)).Requirements), reference = requirements.PlanRef;
        const confirmation = await b.AppExecution.ConfirmationAsync(context, cancellationToken);
        if (reference === null || confirmation?.Status !== NativePlanConfirmationStatus.Approved || !nativePlanRefEquals(confirmation.RootPlanRef, reference))
            return NativeToolExecutionResult.Reject('approved_app_plan_required', 'The application plan is no longer approved.');
        const tree = await n(b.DesignPlans(context)).GetAsync(b.Task(context).TenantId, reference.RevisionId, cancellationToken) ?? invalid('Application plan is unavailable.');
        b.Validator.Resolve(tree, reference);
        if (n(tree.Revision).ChatId !== b.Task(context).ChatId || !b.AppExecution.Bindings.Core.IsComplete(tree))
            return NativeToolExecutionResult.Reject('app_execution_incomplete', 'Complete every approved save or deletion before finishing.');
        return NativeToolExecutionResult.CompleteAgent('All approved application operations completed.', completionData(b, tree, () => b.RuntimeState(context)));
    }
}
export const nativeAppDelegationParameters = [
    { Name: 'planRef', ClrType: 'Akmii.AIBuilder.Engine.DesignPlans.PlanRef', Optional: false }, { Name: 'ct', ClrType: 'System.Threading.CancellationToken', Optional: false },
];
export const nativeCompleteAppExecutionParameters = [{ Name: 'ct', ClrType: 'System.Threading.CancellationToken', Optional: false }];
export class NativeAppAgentDelegationTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'delegate_to_app_agent';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeAppAgentDelegationTool.ToolName; }
    get EventDisplayName() { return 'Application Agent'; }
    get Description() { return 'Execute the approved complete application plan through domain Agents; retain saved progress on retries.'; }
    get AgentContextType() { return this.Operations.GetChatAgentContextType(); }
    CreateEventDescription(_call) { return this.Name; }
    CreateHandler(context) {
        return this.Operations.MaterializeDelegationHandler(new NativeAppDelegationHandler(this.Operations.GetExecutionBindings(context)), nativeAppDelegationParameters);
    }
    CreateContinuationHandler(context) {
        return this.Operations.MaterializeContinuationHandler(new NativeAppDelegationContinuation(this.Operations.GetExecutionBindings(context)));
    }
}
export class NativeCompleteAppExecutionTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'complete_app_execution';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeCompleteAppExecutionTool.ToolName; }
    get EventDisplayName() { return 'Complete application execution'; }
    get Description() { return 'Finish application execution only after all approved saves and deletions have been validated.'; }
    get AgentContextType() { return this.Operations.GetAppAgentContextType(); }
    CreateEventDescription(_call) { return this.Name; }
    CreateHandler(context) {
        return this.Operations.MaterializeCompleteHandler(new NativeCompleteAppExecutionHandler(this.Operations.GetExecutionBindings(context)), nativeCompleteAppExecutionParameters);
    }
}
