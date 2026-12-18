import { describeNativePlanningFailure, nativeListPlanRepairLimitCode } from './native-planning-answer-evidence.js';
import { NativeTaskRuntimeStateAccessor } from './native-task-runtime-state.js';
import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildAgentStartMode, nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeDesignObjectRef, nativeDesignObjectRefEquals } from '../contracts/native-design-object-ref.js';
import { createNativePlanRef, NativeDesignPlanTree as Tree, createNativeDesignPlanNode, createNativeDesignPlanContract, NativeDesignPlanStatus as RevisionStatus, NativeDesignPlanNodeStatus as NodeStatus, NativeDesignPlanAgentTypes as Types, NativeAppPlanCompletion, NativeDesignPlanPublicationPolicy, NativeAppPlanContinuationState, NativeDesignPlanAgentRequirements, NativeDesignPlanValidator, nativeDesignPlanJsonPolicy, nativeSingleNodeInputHashJsonType, getRequiredApplicationScopeFromToolContext, nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any, allNativeListSequence as all, customServiceFromCompleteNativeHost } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeBuilderImageAttachments } from './native-image-attachments.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const trim = (value) => trimBuilderWhitespace(n(value));
const maxDirectResources = 50;
function orderedChildren(tree, root) {
    const children = Array.from(where(n(tree).Nodes, node => n(node).ParentNodeId === n(root).NodeId));
    const keys = children.map(node => ({ node: n(node), key: n(node).SortOrder }));
    keys.sort((a, b) => a.key - b.key);
    return keys.map(value => value.node);
}
/** Entire original AppPlanCompletion asynchronous parent control flow and its continuation. */
export class NativeAppPlanCompletionRuntime {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Is(error, family) {
        return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.Primitives.ExceptionIs(error, family);
    }
    Reject(code, error) { return NativeToolExecutionResult.Reject(code, this.Bindings.Primitives.ExceptionMessage(error)); }
    async CompleteAsync(context, tree, node, requirements, draft, ct) {
        const { Core: core, Validator: validator, Baselines: baselines, Primitives: p } = this.Bindings;
        if (n(node).ParentNodeId !== null || node.Kind !== 'app-plan')
            return NativeToolExecutionResult.Reject('app_root_required', 'The application planner must own the root.');
        if (node.Status === NodeStatus.Finalized)
            return await this.DispatchAsync(context, tree, node, ct, true);
        const missingField = [['title', draft.Title], ['summary', draft.Summary], ['markdown', draft.Markdown]]
            .find(([, value]) => value === null || isBuilderWhitespace(value));
        if (missingField)
            return NativeToolExecutionResult.Reject('invalid_plan_draft', `Provide a nonblank draft.${missingField[0]}.`);
        const sourceIds = new Set(select(n(n(tree).Revision).Sources, source => n(source).Id));
        if (n(requirements).length === 0 || p.DistinctStringCount(select(requirements, requirement => n(requirement).Id), 'Ordinal') !== requirements.length
            || any(requirements, requirement => !NativeDesignPlanValidator.HasValidRequirementSources(n(requirement), sourceIds)))
            return NativeToolExecutionResult.Reject('invalid_requirement_source', 'Use unique requirements and valid fixed source IDs. Only assumptions may have empty sourceRefs.');
        const submittedChildren = n(draft).Children;
        let declarations = submittedChildren === null ? [] : Array.from(submittedChildren, child => n(child));
        if (declarations.length < 1 || declarations.length > maxDirectResources || draft.ResourceRefs === null
            || p.DistinctStringCount(select(declarations, child => n(child).Key), 'OrdinalIgnoreCase') !== declarations.length
            || any(declarations, child => !core.ValidDeclaration(n(child)) || !p.RegexIsMatch(child.Key ?? '', '^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$', 'CultureInvariant')
                || child.RequirementRefs === null || child.RequirementRefs.length === 0 || any(child.RequirementRefs, id => !any(requirements, requirement => n(requirement).Id === id))))
            return NativeToolExecutionResult.Reject('invalid_app_children', `Declare 1–${maxDirectResources} uniquely keyed supported resource plans with exact requirement references. New Connections require connectionType; edits, deletions and other resources leave it null.`);
        if (any(requirements, requirement => !any(declarations, child => p.ContainsString(n(child).RequirementRefs, n(requirement).Id))))
            return NativeToolExecutionResult.Reject('unassigned_app_requirement', 'Assign every application requirement to at least one resource plan.');
        for (let index = 0; index < declarations.length; index++) {
            const declaration = n(declarations[index]);
            if (declaration.ServicePortalOperation !== 'update')
                continue;
            let target;
            try {
                target = new NativeDesignObjectRef('service-portal', getRequiredApplicationScopeFromToolContext(context).AppCategory);
            }
            catch (error) {
                if (this.Is(error, 'AIBuilderValidationException'))
                    return this.Reject('invalid_target', error);
                throw error;
            }
            if (declaration.TargetRef !== null && !nativeDesignObjectRefEquals(declaration.TargetRef, target))
                return NativeToolExecutionResult.Reject('invalid_target', "A Portal update must target the current application's Portal.");
            declarations[index] = { ...declaration, TargetRef: target };
        }
        const connectionGroups = p.GroupByDesignObject(where(declarations, child => n(child).PlannerAgentType === Types.Connection && child.TargetRef !== null), child => n(child).TargetRef);
        if (any(connectionGroups, group => n(group).length > 1))
            return NativeToolExecutionResult.Reject('conflicting_connection_targets', 'Declare one operation per existing connection; do not edit and delete the same target in one plan.');
        const configurations = Array.from(where(declarations, child => core.Configuration(n(child)) !== null));
        if (p.DistinctStringCount(select(configurations, child => n(child).Kind), 'Ordinal') !== configurations.length)
            return NativeToolExecutionResult.Reject('duplicate_app_classification', 'Declare one batch node per application settings classification.');
        let previous;
        try {
            previous = await baselines.LoadPreviousAsync(context, tree, ct);
        }
        catch (error) {
            if (this.Is(error, 'InvalidDataException'))
                return this.Reject('invalid_revision', error);
            throw error;
        }
        if (previous !== null)
            declarations = this.PreserveOmittedDependencies(declarations, previous);
        const ids = p.ToStringDictionary(declarations, child => n(child).Key, () => n(context.IdGenerator).NextStringId());
        if (any(declarations, child => child.DependsOn !== null && any(child.DependsOn, key => key === child.Key || !ids.ContainsKey(key))))
            return NativeToolExecutionResult.Reject('invalid_app_dependency', 'Dependencies must reference other declared resource keys.');
        let index = 0;
        let children = Array.from(select(declarations, value => {
            const child = n(value), sort = index++;
            const values = { RevisionId: node.RevisionId, NodeId: ids.Get(child.Key), ParentNodeId: node.NodeId, Kind: child.Kind, Key: child.Key,
                PlannerAgentType: core.Configuration(child) !== null ? Types.App : child.PlannerAgentType,
                SortOrder: sort, RequirementRefs: child.RequirementRefs, Title: child.Configuration === null ? '' : trim(child.Configuration.Title),
                Summary: child.Configuration === null ? '' : trim(child.Configuration.Summary), Markdown: child.Configuration === null ? '' : trim(child.Configuration.Markdown),
                Status: child.Configuration === null ? NodeStatus.Declared : NodeStatus.Finalized, ProducerRunId: child.Configuration === null ? null : context.Task.RunId,
                VersionNo: child.Configuration === null ? 0n : 1n, InputHash: child.Configuration === null ? null : this.InputHash(context, tree, requirements),
                PlanningDependsOn: child.DependsOn === null ? [] : Array.from(select(child.DependsOn, key => ids.Get(key))),
                ExecutionDependsOn: child.DependsOn === null ? [] : Array.from(select(child.DependsOn, key => ids.Get(key))),
                Contract: createNativeDesignPlanContract({ TargetRef: child.TargetRef ?? (core.Configuration(child) !== null && n(node.Contract).Baseline !== null
                        ? new NativeDesignObjectRef('application', getRequiredApplicationScopeFromToolContext(context).AppCategory) : null),
                    ConnectionType: child.ConnectionType, DeleteConnection: child.DeleteConnection === true,
                    SkipPublish: draft.SkipPublish && child.PlannerAgentType !== null && NativeDesignPlanPublicationPolicy.Supports(child.PlannerAgentType),
                    ResourceRefs: child.Configuration?.ResourceRefs ?? [], ContractVersion: n(node.Contract).ContractVersion }) };
            return createNativeDesignPlanNode(values);
        }));
        children = Array.from(select(children, child => child.Status === NodeStatus.Finalized ? { ...child, ContentHash: validator.ContentHash(child) } : child));
        node = { ...node, Title: trim(draft.Title), Summary: trim(draft.Summary), Markdown: trim(draft.Markdown),
            Contract: { ...n(node.Contract), ResourceRefs: draft.ResourceRefs, SkipPublish: draft.SkipPublish },
            RequirementRefs: Array.from(select(requirements, requirement => n(requirement).Id)), Status: NodeStatus.Finalized,
            ProducerRunId: context.Task.RunId, VersionNo: p.AddInt64Unchecked(node.VersionNo, 1n), InputHash: this.InputHash(context, tree, requirements) };
        node = { ...node, ContentHash: validator.ContentHash(node) };
        tree = new Tree({ ...n(tree.Revision), Requirements: requirements }, [node, ...children]);
        try {
            for (const child of children) {
                if (child.PlannerAgentType === Types.App && n(node.Contract).Baseline === null && n(child.Contract).TargetRef !== null)
                    return NativeToolExecutionResult.Reject('application_baseline_required', 'Replan the application with its fixed configuration baseline.');
                tree = await baselines.CaptureAsync(context, tree, child, ct);
            }
            tree = new Tree(tree.Revision, Array.from(select(tree.Nodes, value => n(value).Status === NodeStatus.Finalized
                ? { ...value, ContentHash: validator.ContentHash(value) } : value)));
            validator.Validate(tree, false);
        }
        catch (error) {
            if (this.Is(error, 'InvalidDataException'))
                return this.Reject('invalid_complete_design_plan', error);
            throw error;
        }
        await baselines.SaveTreeAsync(context, tree, ct);
        tree = await baselines.GetStore(context).GetAsync(context.Task.TenantId, node.RevisionId, ct) ?? invalid('Application design disappeared after saving.');
        return await this.DispatchAsync(context, tree, validator.Bindings.Query.Single(tree.Nodes, value => n(value).NodeId === node.NodeId), ct);
    }
    PreserveOmittedDependencies(declarations, previous) {
        const priorChildrenByKey = new Map();
        for (const entry of n(previous.Nodes)) {
            const prior = n(entry);
            if (prior.ParentNodeId === n(previous.Revision).RootNodeId && prior.Key !== null)
                priorChildrenByKey.set(ordinalIgnoreCaseKey(prior.Key), prior);
        }
        const retainedByKey = new Map();
        const retainedKeysByPriorId = new Map();
        for (const declaration of declarations) {
            const key = n(declaration.Key), prior = priorChildrenByKey.get(ordinalIgnoreCaseKey(key));
            if (!prior || prior.Kind !== declaration.Kind || !nativeDesignObjectRefEquals(n(prior.Contract).TargetRef, declaration.TargetRef)
                || prior.PlannerAgentType !== (declaration.PlannerAgentType ?? Types.App))
                continue;
            retainedByKey.set(key, prior);
            retainedKeysByPriorId.set(prior.NodeId, key);
        }
        return declarations.map(declaration => {
            const prior = retainedByKey.get(n(declaration.Key));
            if (declaration.DependsOn !== null || this.Bindings.Core.Configuration(declaration) !== null || !prior)
                return declaration;
            const dependencies = Array.from(n(prior.ExecutionDependsOn)).flatMap(id => {
                const key = retainedKeysByPriorId.get(id);
                return key === undefined ? [] : [key];
            });
            return { ...declaration, DependsOn: dependencies };
        });
    }
    InputHash(context, tree, requirements) {
        const value = { Sources: n(n(tree).Revision).Sources, requirements, SnapshotId: context.ResourceSnapshot.SnapshotId };
        return this.Bindings.Validator.Hash(value, nativeSingleNodeInputHashJsonType());
    }
    async DispatchAsync(context, tree, root, ct, resubmitting = false) {
        const { Baselines: baselines, Validator: validator, Primitives: p } = this.Bindings;
        const children = orderedChildren(tree, root);
        let next = p.FirstOrDefault(children, node => node.Status !== NodeStatus.Finalized
            && all(node.PlanningDependsOn, id => n(validator.Bindings.Query.Single(tree.Nodes, dependency => n(dependency).NodeId === id)).Status === NodeStatus.Finalized));
        if (resubmitting) {
            const reserved = children.find(node => any(tree.Nodes, child => child.ParentNodeId === node.NodeId
                && child.Status === NodeStatus.Failed)) ?? next;
            if (reserved !== null) {
                const failure = await this.ReadBlockedChildAsync(context, tree, reserved, ct);
                if (failure !== null)
                    return failure;
            }
        }
        if (next === null) {
            if (any(children, node => node.Status !== NodeStatus.Finalized))
                return NativeToolExecutionResult.Reject('app_planning_blocked', 'Resource planning dependencies are unfinished.');
            if (n(tree.Revision).Status === RevisionStatus.Draft) {
                tree = validator.Freeze(tree);
                await baselines.SaveTreeAsync(context, tree, ct);
            }
            else
                validator.ValidateFrozen(tree);
            const reference = createNativePlanRef(root.RevisionId, root.NodeId, root.ContentHash);
            await context.AgentContext.SetDefinitionAsync(p.SerializePlanRefToElement(reference, nativeDesignPlanJsonPolicy), ct);
            return NativeToolExecutionResult.CompleteAgent('Complete application design finalized.', reference);
        }
        let previousPlan;
        try {
            previousPlan = baselines.RevisionInputs.ForNode(await baselines.LoadPreviousAsync(context, tree, ct), tree, next);
        }
        catch (error) {
            if (this.Is(error, 'InvalidDataException'))
                return this.Reject('invalid_revision_baseline', error);
            throw error;
        }
        let runId;
        for (let retry = 0;; retry++) {
            const active = p.TryGetRunId(n(n(tree.Revision).Generation).ActiveRuns, next.NodeId);
            if (active.Found) {
                runId = active.Value;
                break;
            }
            runId = n(context.IdGenerator).NextId();
            const runs = p.CopyRunsOrdinal(n(n(tree.Revision).Generation).ActiveRuns);
            p.SetRunId(runs, next.NodeId, runId);
            let sources = n(tree.Revision).Sources;
            if (next.PlannerAgentType === Types.ServicePortal) {
                try {
                    sources = await this.Bindings.ImageAttachments.InspectSourcesAsync(sources, context.OriginalImages, ct, true);
                }
                catch (error) {
                    if (this.Is(error, 'InvalidDataException'))
                        return this.Reject('image_inspection_failed', error);
                    throw error;
                }
            }
            const reserved = new Tree({ ...n(tree.Revision), Sources: sources, Generation: { ...n(n(tree.Revision).Generation), ActiveRuns: runs } }, tree.Nodes);
            if (await baselines.GetStore(context).TrySaveAsync(reserved, n(tree.Revision).VersionNo, ct)) {
                tree = reserved;
                break;
            }
            if (retry === 2)
                invalid('Could not reserve application resource planning run.');
            tree = await baselines.GetStore(context).GetAsync(context.Task.TenantId, root.RevisionId, ct) ?? invalid('Application design disappeared.');
        }
        next = validator.Bindings.Query.Single(tree.Nodes, node => n(node).NodeId === n(next).NodeId);
        const planningScope = await this.Bindings.BaselineContext.BuildAsync(context, tree, next, ct);
        const baseline = await baselines.ResolveAsync(context, tree, next, ct);
        const existingKnowledge = next.PlannerAgentType === Types.Knowledge && baseline !== null
            ? p.Deserialize(baseline.Definition, p.KnowledgeType, nativeDesignPlanJsonPolicy) : null;
        const existingCustomService = next.PlannerAgentType === Types.CustomService && baseline !== null
            ? customServiceFromCompleteNativeHost(p.Deserialize(baseline.Definition, p.CustomServiceType, nativeDesignPlanJsonPolicy)
                ?? invalid('The Custom Service baseline is invalid.'), getRequiredApplicationScopeFromToolContext(context).AppCategory) : null;
        const value = { Language: n(tree.Revision).Language, Sources: n(tree.Revision).Sources, targetRef: n(next.Contract).TargetRef, existingKnowledge, existingCustomService,
            requirements: Array.from(where(n(tree.Revision).Requirements, requirement => p.ContainsString(n(next).RequirementRefs, n(requirement).Id))),
            currentNode: next, applicationPlan: root.Markdown, requiresWorkflowReportSource: NativeAppPlanCompletion.RequiresWorkflowReportSource(tree, next), previousPlan,
            changeRequest: n(tree.Revision).BasedOnRevisionId === null ? null : p.Last(n(tree.Revision).Sources, source => n(source).Kind !== NativeBuilderImageAttachments.InspectedSourceKind),
            dependencies: Array.from(select(where(tree.Nodes, node => p.ContainsString(n(next).PlanningDependsOn, n(node).NodeId)), node => ({ Key: n(node).Key, Markdown: node.Markdown, Contract: node.Contract }))) };
        const instructions = p.SerializeInstructions(value, p.InstructionsType, nativeDesignPlanJsonPolicy);
        const request = nativeChildAgentRequest({ ReservedRunId: runId, AgentType: next.PlannerAgentType, DisplayTitle: next.Key,
            OperationKey: 'design-plan:' + (root.RevisionId ?? '') + ':' + (next.NodeId ?? ''), StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan,
            UserMessage: p.Serialize(new NativeDesignPlanAgentRequirements(root.RevisionId, next.NodeId, instructions, previousPlan !== null, planningScope), p.AgentRequirementsType, nativeDesignPlanJsonPolicy) });
        const sequence = await createNativeChildAgentSequence(context, [request], ct);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, new NativeAppPlanContinuationState(root.RevisionId, root.NodeId, next.NodeId), p.ContinuationStorageSerializer);
    }
    CreateContinuation(factory) {
        return new NativeAppPlanCompletionContinuation(this, factory);
    }
    async ReadBlockedChildAsync(context, tree, node, ct) {
        const run = this.Bindings.Primitives.TryGetRunId(n(n(tree.Revision).Generation).ActiveRuns, node.NodeId);
        const store = context.ExecutionStore;
        if (!run.Found || store === null)
            return null;
        const parent = context.Task;
        const tasks = await store.GetTasksByPlanAsync(parent.TenantId, parent.PlanId, ct);
        const child = tasks?.find(task => task?.RunId === run.Value);
        if (!child)
            return null;
        if (child.TenantId !== parent.TenantId || child.PlanId !== parent.PlanId || child.ParentRunId !== parent.RunId
            || child.ChatId !== parent.ChatId || child.RootMessageId !== parent.RootMessageId
            || child.RunAsUserId !== parent.RunAsUserId || child.AgentType !== node.PlannerAgentType)
            return NativeToolExecutionResult.FailAgent('app_planning_child_binding_invalid', 'The reserved planning Run does not match the assigned child task.');
        if (child.Status !== NativeTaskStatus.Failed && child.Status !== NativeTaskStatus.Cancelled)
            return null;
        const checkpoint = await store.GetCheckpointAsync(parent.TenantId, child.RunId, ct);
        const terminal = NativeTaskRuntimeStateAccessor.Create(checkpoint?.StateData, this.Bindings.AnswerEvidence.RuntimeStateSerializer).GetToolAgentCompletion()?.Error;
        if (terminal)
            return NativeToolExecutionResult.FailAgent(terminal.Code, terminal.Message, terminal.Details);
        return NativeToolExecutionResult.FailAgent('app_planning_child_failed', 'The assigned child planning Run has ended. Submit a new application plan from Chat to continue.', { RunId: child.RunId, status: NativeTaskStatus[child.Status] });
    }
}
/** Entire original nested Continuation.ResumeAsync, including terminal-error priority and evidence from unsuccessful child outcomes. */
export class NativeAppPlanCompletionContinuation {
    Owner;
    Factory;
    constructor(Owner, Factory) {
        this.Owner = Owner;
        this.Factory = Factory;
    }
    async ResumeAsync(context, cancellationToken) {
        const { Baselines: baselines, Validator: validator, Primitives: p } = this.Owner.Bindings, factory = this.Factory;
        const state = p.Deserialize(context.ContinuationState, p.ContinuationType, nativeDesignPlanJsonPolicy) ?? invalid('Application planning continuation is missing.');
        if (n(context.ChildResults).length !== 1)
            return NativeToolExecutionResult.Reject('app_planning_child_failed', 'One resource planning result is required.');
        const child = n(context.ChildResults[0]), terminal = child.TerminalError;
        if (terminal !== null) {
            const failure = terminal.Code === nativeListPlanRepairLimitCode ? describeNativePlanningFailure(terminal.Details) : null;
            return failure === null ? NativeToolExecutionResult.FailAgent(terminal.Code, terminal.Message, terminal.Details)
                : NativeToolExecutionResult.FailAgent(failure.code, failure.message, terminal.Details);
        }
        if (!child.IsSuccessful || child.Artifact === null) {
            const outcome = child.StructuredOutcome;
            return outcome !== null ? new NativeToolExecutionResult(await this.Owner.Bindings.AnswerEvidence.IncludeAsync(factory.ExecutionStore, child.Task, outcome, cancellationToken))
                : NativeToolExecutionResult.Reject('app_planning_child_failed', child.ErrorMessage ?? 'Resource planning did not complete.');
        }
        const tree = await baselines.GetStore(factory).GetAsync(factory.Task.TenantId, state.RevisionId, cancellationToken) ?? invalid('Application design is missing.');
        validator.ValidateArtifactReference(tree, state.ChildNodeId, child.Artifact);
        return await this.Owner.DispatchAsync(factory, tree, validator.Bindings.Query.Single(tree.Nodes, node => n(node).NodeId === state.RootNodeId), cancellationToken);
    }
}
