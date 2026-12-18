import { NativeJsonElement } from '../contracts/native-json-element.js';
import { describeNativePlanningFailure, nativeListPlanRepairLimitCode } from './native-planning-answer-evidence.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeChildAgentStartMode, nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeAppPlanCompletion, NativeDesignPlanAgentTypes as Types, NativeDesignPlanStatus as RevisionStatus, NativeDesignPlanNodeStatus as NodeStatus, NativeDesignPlanValidator, NativeDesignPlanTree as Tree, createNativeDesignPlanNode, createNativeDesignPlanContract, createNativePlanRef, nativeSingleNodeInputHashJsonType, NativeDesignPlanAgentRequirements, NativeDataListPlanContinuationState, nativeDesignPlanJsonPolicy, nativeListDeletionImpactMarkdown, NativeDataListDeletionKind, nativeDataListDeletionTargetEquals, NativeDataListPermissionChanges, nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, allNativeListSequence as all } from '../core/index.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const blank = (value) => value === null || isBuilderWhitespace(value);
const trim = (value) => trimBuilderWhitespace(n(value));
/** Entire original Complete/Dispatch/Finish/Stop and continuation flow, including two-repair and reservation limits. */
export class NativeDataListPlanCompletion {
    Bindings;
    static MaxChildRepairs = 2;
    static RepairLimitMessage = 'List Workflow planning failed after two repairs. The design has been stopped.';
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Is(error, family) {
        return error instanceof NativeChildRuntimeError && (error.exceptionType === family
            || family === 'ArgumentException' && (error.exceptionType === 'ArgumentNullException' || error.exceptionType === 'ArgumentOutOfRangeException'))
            || this.Bindings.Primitives.ExceptionIs(error, family);
    }
    Reject(code, error) { return NativeToolExecutionResult.Reject(code, this.Bindings.Primitives.ExceptionMessage(error)); }
    async CompleteAsync(context, tree, node, requirements, draft, ct) {
        const { Validator: validator, Baselines: baselines, Primitives: p } = this.Bindings;
        if ((n(n(context).Task).AgentType !== Types.DataList && context.Task.AgentType !== Types.DocumentLibrary)
            || n(node).Kind !== 'datalist-plan' || node.ParentNodeId !== null && !NativeAppPlanCompletion.IsAppChild(tree, node))
            return NativeToolExecutionResult.Reject('invalid_datalist_plan_node', 'The planner must complete its assigned unfinished node.');
        requirements = NativeAppPlanCompletion.ResolveRequirements(tree, node, requirements);
        const repairing = any(n(tree).Nodes, value => n(value).ParentNodeId === node.NodeId && value.Status === NodeStatus.Failed);
        if (node.Status === NodeStatus.Finalized && !repairing)
            return await this.DispatchAsync(context, tree, node, ct);
        if (repairing && p.GetRepairCount(n(n(tree.Revision).Generation).RepairCounts, node.NodeId) >= NativeDataListPlanCompletion.MaxChildRepairs)
            return await this.StopAsync(context, tree, node.NodeId, null, ct);
        if (blank(n(draft).Title) || n(draft.Title).length > 200 || blank(draft.Summary) || n(draft.Summary).length > 1000
            || blank(draft.Markdown) || n(draft.Markdown).length > 64000 || draft.ResourceRefs === null)
            return NativeToolExecutionResult.Reject('invalid_plan_content', 'Provide title, summary, complete Markdown and resource references.');
        const sourceIds = new Set(select(n(tree.Revision).Sources, value => n(value).Id));
        if (n(requirements).length === 0 || p.DistinctStringCount(select(requirements, value => n(value).Id), 'Ordinal') !== requirements.length
            || any(requirements, value => !NativeDesignPlanValidator.HasValidRequirementSources(n(value), sourceIds)))
            return NativeToolExecutionResult.Reject('invalid_requirement_source', 'Use unique requirements and valid fixed source IDs. Only assumptions may have empty sourceRefs.');
        const permissions = draft.DataListPermissions;
        if (permissions !== null) {
            try {
                (permissions instanceof NativeDataListPermissionChanges ? permissions : NativeDataListPermissionChanges.FromData(permissions, this.Bindings.Permissions)).Validate();
            }
            catch (error) {
                if (this.Is(error, 'ArgumentException'))
                    return this.Reject('invalid_datalist_permissions', error);
                throw error;
            }
        }
        let deletionPlan = null;
        const deletions = draft.DataListDeletionTargets;
        if (deletions !== null && deletions.length > 0) {
            try {
                const captured = await this.Bindings.DeletionCapture.CaptureAsync(context, tree, node, deletions, ct);
                tree = captured[0];
                node = captured[1];
                const baseline = captured[2], additional = draft.DataListAdditionalChanges;
                if (additional !== null && (additional.length > 20 || any(additional, change => blank(change) || n(change).length > 2000
                    || !any(n(tree.Revision).Sources, source => n(n(source).Text).includes(n(change))))))
                    return NativeToolExecutionResult.Reject('datalist_deletion_invalid', 'Additional edits must be exact excerpts from the fixed user input sources. Set dataListAdditionalChanges to [] for deletion-only requests; do not put automatic column, sort, query/search or bound-control cascade there.');
                const deletion = this.Bindings.DefinitionDeletion.Build(baseline, deletions, draft.DataListAdditionalChanges, draft.DataListFieldReplacements);
                await this.Bindings.DefinitionValidator.ValidateAsync(deletion.Definition, context.ResourceCatalog, ct, baseline, !any(baseline.Layouts, view => n(view).IsDefault && any(deletions, target => nativeDataListDeletionTargetEquals(target, { Kind: NativeDataListDeletionKind.View, Id: view.LayoutId }))));
                deletionPlan = deletion.Plan;
            }
            catch (error) {
                if (this.Is(error, 'OperationCanceledException') && ct?.aborted)
                    throw error;
                if (this.Is(error, 'InvalidDataException') || this.Is(error, 'AIExecutionStateException') || this.Is(error, 'ArgumentException') || this.Is(error, 'DataListFieldRulesValidationException'))
                    return this.Reject('datalist_deletion_invalid', error);
                if (!this.Is(error, 'OutOfMemoryException'))
                    return NativeToolExecutionResult.Reject('datalist_deletion_validation_unavailable', 'The fixed Data List baseline could not be validated for deletion.');
                throw error;
            }
        }
        const declarations = draft.Children === null ? [] : Array.from(draft.Children);
        if (declarations.length > 20 || p.DistinctStringCount(select(declarations, child => n(child).Key), 'OrdinalIgnoreCase') !== declarations.length
            || any(declarations, child => blank(n(child).Key) || child.Key === node.Key || !p.RegexIsMatch(n(child.Key), '^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$', 'CultureInvariant')
                || child.Kind !== 'workflow-plan' || child.RequirementRefs === null || child.RequirementRefs.length === 0 || any(child.RequirementRefs, id => !any(requirements, value => n(value).Id === id))))
            return NativeToolExecutionResult.Reject('invalid_datalist_plan_children', 'Declare only unique List Workflow child keys with existing requirement references.');
        const existingChildren = [...where(tree.Nodes, value => n(value).ParentNodeId === node.NodeId)];
        if (repairing && (declarations.length !== existingChildren.length || any(declarations, child => !any(existingChildren, value => n(value).Key === n(child).Key))))
            return NativeToolExecutionResult.Reject('invalid_repair_children', 'Repair the existing workflow declarations without adding, removing or renaming children.');
        const children = declarations.map((value, index) => {
            const child = n(value);
            return createNativeDesignPlanNode({ RevisionId: n(tree.Revision).RevisionId,
                NodeId: repairing ? n(validator.Bindings.Query.Single(existingChildren, item => n(item).Key === child.Key)).NodeId : n(context.IdGenerator).NextStringId(),
                ParentNodeId: node.NodeId, Kind: child.Kind, Key: child.Key, SortOrder: index, RequirementRefs: child.RequirementRefs, PlannerAgentType: Types.ListWorkflow,
                Contract: createNativeDesignPlanContract({ TargetRef: child.TargetRef, ContractVersion: n(node.Contract).ContractVersion, SkipPublish: draft.SkipPublish }) });
        });
        node = { ...node, Title: trim(draft.Title), Summary: trim(draft.Summary), Markdown: trim(draft.Markdown)
                + (deletionPlan === null ? '' : nativeListDeletionImpactMarkdown(deletionPlan, n(n(tree.Revision).Language))),
            Contract: createNativeDesignPlanContract({ TargetRef: n(node.Contract).TargetRef, Baseline: node.Contract.Baseline, ContractVersion: node.Contract.ContractVersion,
                ResourceRefs: draft.ResourceRefs, DataListPermissions: permissions, DataListDeletion: deletionPlan, SkipPublish: draft.SkipPublish }),
            RequirementRefs: [...select(requirements, value => n(value).Id)], Status: NodeStatus.Finalized, ProducerRunId: context.Task.RunId,
            VersionNo: p.AddInt64Unchecked(node.VersionNo, 1n), InputHash: validator.Hash({ Sources: n(tree.Revision).Sources, requirements,
                SnapshotId: context.ResourceSnapshot.SnapshotId }, nativeSingleNodeInputHashJsonType()) };
        node = { ...node, ContentHash: validator.ContentHash(node) };
        let generation = n(tree.Revision).Generation;
        if (repairing) {
            const runs = p.CopyRunsOrdinal(n(generation).ActiveRuns);
            for (const child of existingChildren)
                p.RemoveRunId(runs, n(child).NodeId);
            const repairs = p.CopyRepairsOrdinal(n(generation).RepairCounts);
            p.SetRepairCount(repairs, node.NodeId, (p.GetRepairCount(repairs, node.NodeId) + 1) | 0);
            generation = { ...n(generation), ActiveRuns: runs, RepairCounts: repairs };
        }
        tree = new Tree({ ...n(tree.Revision), Requirements: node.ParentNodeId === null ? requirements : tree.Revision.Requirements, Generation: generation }, [...select(where(tree.Nodes, value => !repairing || n(value).ParentNodeId !== node.NodeId), value => n(value).NodeId === node.NodeId ? node : value), ...children]);
        try {
            for (const child of children)
                tree = await baselines.CaptureAsync(context, tree, child, ct);
            if (children.length === 0 && node.ParentNodeId === null)
                tree = validator.Freeze(tree);
            else
                validator.Validate(tree, false);
        }
        catch (error) {
            if (this.Is(error, 'InvalidDataException'))
                return this.Reject('invalid_complete_design_plan', error);
            throw error;
        }
        await baselines.SaveTreeAsync(context, tree, ct);
        return await this.DispatchAsync(context, tree, node, ct);
    }
    async DispatchAsync(context, tree, node, ct) {
        const { Validator: validator, Baselines: baselines, Primitives: p } = this.Bindings;
        let children = [...where(validator.OrderedNodes(tree), child => n(child).ParentNodeId === n(node).NodeId)];
        if (children.length === 0)
            return await this.FinishAsync(context, node, ct);
        let previous;
        try {
            const loaded = await baselines.LoadPreviousAsync(context, tree, ct);
            previous = p.ToChildBaselineDictionary(children, child => n(child).NodeId, child => baselines.RevisionInputs.ForNode(loaded, tree, child));
        }
        catch (error) {
            if (this.Is(error, 'InvalidDataException'))
                return this.Reject('invalid_revision_baseline', error);
            throw error;
        }
        for (let retry = 0;; retry++) {
            tree = await baselines.GetStore(context).GetAsync(context.Task.TenantId, n(tree.Revision).RevisionId, ct) ?? invalid('The Data List design revision disappeared.');
            const runs = p.CopyRunsOrdinal(n(n(tree.Revision).Generation).ActiveRuns);
            if (all(children, child => p.TryGetRunId(runs, n(child).NodeId).Found))
                break;
            for (const child of children)
                if (!p.TryGetRunId(runs, n(child).NodeId).Found)
                    p.SetRunId(runs, child.NodeId, n(context.IdGenerator).NextId());
            const reserved = new Tree({ ...n(tree.Revision), Generation: { ...n(n(tree.Revision).Generation), ActiveRuns: runs } }, tree.Nodes);
            if (await baselines.GetStore(context).TrySaveAsync(reserved, tree.Revision.VersionNo, ct)) {
                tree = reserved;
                break;
            }
            if (retry === 2)
                invalid('Could not reserve child planning runs.');
        }
        children = children.map(child => n(validator.Bindings.Query.Single(tree.Nodes, value => n(value).NodeId === child.NodeId)));
        const requests = [];
        for (const child of children) {
            const planningScope = await this.Bindings.BaselineContext.BuildAsync(context, tree, child, ct);
            const reservedRunId = p.GetRunId(n(n(tree.Revision).Generation).ActiveRuns, child.NodeId), agentType = child.PlannerAgentType, displayTitle = child.Key, operationKey = 'design-plan:' + (tree.Revision.RevisionId ?? '') + ':' + (child.NodeId ?? '');
            const instructions = p.SerializeInstructions({ Language: n(tree.Revision).Language, Sources: tree.Revision.Sources, targetRef: n(child.Contract).TargetRef,
                requirements: [...where(tree.Revision.Requirements, value => p.ContainsString(child.RequirementRefs, n(value).Id))],
                previousPlan: p.GetChildBaseline(previous, child.NodeId), changeRequest: tree.Revision.BasedOnRevisionId === null ? null : p.Last(tree.Revision.Sources),
                parentContract: node.Contract, parentPlan: node,
                currentNode: createNativeDesignPlanNode({ RevisionId: child.RevisionId, NodeId: child.NodeId, ParentNodeId: child.ParentNodeId,
                    Kind: child.Kind, Key: child.Key, SortOrder: child.SortOrder, RequirementRefs: child.RequirementRefs, PlannerAgentType: child.PlannerAgentType, Contract: child.Contract }) }, p.InstructionsType, nativeDesignPlanJsonPolicy);
            requests.push(nativeChildAgentRequest({ ReservedRunId: reservedRunId,
                AgentType: agentType, DisplayTitle: displayTitle, OperationKey: operationKey,
                StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan,
                UserMessage: p.Serialize(new NativeDesignPlanAgentRequirements(tree.Revision.RevisionId, child.NodeId, instructions, p.GetChildBaseline(previous, child.NodeId) !== null, planningScope), p.AgentRequirementsType, nativeDesignPlanJsonPolicy) }));
        }
        const childSequence = await createNativeChildAgentSequence(context, requests, ct);
        return NativeToolExecutionResult.WaitForChildAgents(childSequence, new NativeDataListPlanContinuationState(n(tree.Revision).RevisionId, node.NodeId, children.map(child => child.NodeId)), p.ContinuationStorageSerializer);
    }
    async FinishAsync(context, node, ct) {
        const reference = createNativePlanRef(n(node).RevisionId, node.NodeId, node.ContentHash);
        await context.AgentContext.SetDefinitionAsync(this.Bindings.Primitives.SerializePlanRefToElement(reference, nativeDesignPlanJsonPolicy), ct);
        return NativeToolExecutionResult.CompleteAgent('Complete domain design finalized.', reference);
    }
    async StopAsync(context, tree, nodeId, child, ct) {
        const node = n(this.Bindings.Validator.Bindings.Query.Single(tree.Nodes, value => n(value).NodeId === nodeId));
        const message = NativeDataListPlanCompletion.RepairLimitMessage;
        if (NativeAppPlanCompletion.IsAppChild(tree, node)) {
            const outcome = child?.StructuredOutcome;
            const details = describeNativePlanningFailure(outcome) ? outcome : new NativeJsonElement(JSON.stringify({
                outcome: 'error', summary: message, data: { reason: child?.ErrorMessage ?? message },
            }));
            return NativeToolExecutionResult.FailAgent(nativeListPlanRepairLimitCode, message, details);
        }
        if (n(n(tree).Revision).Status === RevisionStatus.Draft)
            await this.Bindings.Baselines.SaveTreeAsync(context, new Tree({ ...tree.Revision, Status: RevisionStatus.Failed }, tree.Nodes), ct);
        const details = child === null ? null : { childRunId: child.Task.RunId, StructuredOutcome: child.StructuredOutcome, ErrorMessage: child.ErrorMessage };
        return NativeToolExecutionResult.FailAgent(nativeListPlanRepairLimitCode, message, details);
    }
    CreateContinuation(factory) { return new NativeDataListPlanCompletionContinuation(this, factory); }
}
/** Complete original nested continuation, retaining each ordered child's real outcome and frozen-replay branch. */
export class NativeDataListPlanCompletionContinuation {
    Completion;
    Factory;
    constructor(Completion, Factory) {
        this.Completion = Completion;
        this.Factory = Factory;
    }
    async ResumeAsync(context, ct) {
        const { Validator: validator, Baselines: baselines, Primitives: p } = this.Completion.Bindings, factory = this.Factory;
        const state = p.Deserialize(context.ContinuationState, p.ContinuationType, nativeDesignPlanJsonPolicy) ?? invalid('Missing Data List plan continuation.');
        let tree = await baselines.GetStore(factory).GetAsync(factory.Task.TenantId, state.RevisionId, ct) ?? invalid('The Data List design revision is unavailable.');
        if (context.ChildResults.length !== n(state.ChildNodeIds).length)
            return NativeToolExecutionResult.Reject('design_plan_child_failed', 'Every declared Data List child must complete before publication.');
        for (let index = 0; index < context.ChildResults.length; index++) {
            const child = n(context.ChildResults[index]), childNodeId = state.ChildNodeIds[index], active = p.TryGetRunId(n(n(tree.Revision).Generation).ActiveRuns, childNodeId);
            if (active.Found && active.Value !== child.Task.RunId)
                return NativeToolExecutionResult.Reject('stale_design_plan_child', 'The child result belongs to an earlier planning generation.');
            const terminal = child.TerminalError;
            if (terminal !== null)
                return NativeToolExecutionResult.FailAgent(terminal.Code, terminal.Message, terminal.Details);
            if (!child.IsSuccessful || (child.Artifact?.ArtifactType ?? null) !== 'design-plan-ref') {
                if (n(tree.Revision).Status !== RevisionStatus.Draft)
                    return NativeToolExecutionResult.Reject('design_plan_child_failed', 'A failed child cannot modify a frozen design.');
                if (n(validator.Bindings.Query.Single(tree.Nodes, value => n(value).NodeId === childNodeId)).Status !== NodeStatus.Failed) {
                    tree = new Tree(tree.Revision, [...select(tree.Nodes, value => n(value).NodeId === childNodeId ? { ...value, Status: NodeStatus.Failed } : value)]);
                    await baselines.SaveTreeAsync(factory, tree, ct);
                    tree = await baselines.GetStore(factory).GetAsync(factory.Task.TenantId, state.RevisionId, ct) ?? invalid('The design disappeared after recording child failure.');
                }
                if (p.GetRepairCount(n(n(tree.Revision).Generation).RepairCounts, state.NodeId) >= NativeDataListPlanCompletion.MaxChildRepairs)
                    return await this.Completion.StopAsync(factory, tree, state.NodeId, child, ct);
                if (!child.IsSuccessful) {
                    const outcome = child.StructuredOutcome;
                    if (outcome !== null)
                        return new NativeToolExecutionResult(outcome.clone());
                }
                return NativeToolExecutionResult.Reject('design_plan_child_failed', child.ErrorMessage ?? 'The List Workflow planner did not produce a complete design.', { childRunId: child.Task.RunId, ErrorCode: child.ErrorCode });
            }
        }
        for (let index = 0; index < n(state.ChildNodeIds).length; index++)
            validator.ValidateArtifactReference(tree, state.ChildNodeIds[index], n(context.ChildResults[index]).Artifact);
        try {
            if (n(tree.Revision).Status === RevisionStatus.ReadyForReview)
                validator.ValidateFrozen(tree);
            else {
                if (n(validator.Bindings.Query.Single(tree.Nodes, value => n(value).NodeId === state.NodeId)).ParentNodeId === null)
                    tree = validator.Freeze(tree);
                else
                    validator.Validate(tree, false);
                await baselines.SaveTreeAsync(factory, tree, ct);
            }
        }
        catch (error) {
            if (this.Completion.Is(error, 'InvalidDataException'))
                return NativeToolExecutionResult.Reject('invalid_complete_design_plan', p.ExceptionMessage(error));
            throw error;
        }
        return await this.Completion.FinishAsync(factory, n(validator.Bindings.Query.Single(tree.Nodes, value => n(value).NodeId === state.NodeId)), ct);
    }
}
