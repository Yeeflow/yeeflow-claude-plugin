import { NativeDesignPlanStatus, NativeDesignPlanNodeStatus, NativeDesignPlanTree as Tree } from './native-models.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeDesignObjectRef, nativeDesignObjectRefEquals } from '../../../contracts/native-design-object-ref.js';
import { hashNativeDesignPlanValue, nativeDesignPlanJsonPolicy } from '../../native-design-plan-json.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { nativeRequirementSourceJsonType, nativeDesignRequirementJsonType } from './native-model-json.js';
import { nativeDesignObjectRefJsonType } from './native-models.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { PermissionArgumentError, PermissionArgumentNullError } from '../permissions/rules.js';
import { NativeServicePortalDomain, NativeWorkflowPlanIdentity, nativeDesignPlanBlank as blank, isNativeDesignPlanAppChild, nativeDesignPlanTarget, validateNativeDesignPlanListPermissions, resolveNativeDesignPlanCopilotTargets, validateNativeDesignPlanWorkflowPermissionGroupDependencies, validateNativeDesignPlanResourcePermissionGroupDependencies, nativeDesignPlanPermissionComponent } from './native-validator-support.js';
function invalid(message, inner) {
    const error = new NativeChildRuntimeError('InvalidDataException', message);
    if (inner !== undefined)
        error.cause = inner;
    throw error;
}
const model = (members) => ({ kind: 'object', name: 'System.Object', members });
const string = { kind: 'string' }, integer = { kind: 'int32' };
const strings = { kind: 'array', element: string };
function ordinal(left, right) { return left === right ? 0 : left === null ? -1 : right === null ? 1 : left < right ? -1 : 1; }
/** Full DesignPlanValidator.cs, including every error branch, Source member order, and complete frozen/approved resolution. */
export class NativeDesignPlanValidator {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    static HasValidRequirementSources(requirement, sourceIds) {
        const references = n(requirement).SourceRefs;
        if (references === null || requirement.Status !== 'assumption' && references.length === 0)
            return false;
        // Source creates the instance Contains method group before All enumerates even an empty collection.
        const ids = n(sourceIds), contains = ids.has.bind(ids);
        return references.every(contains);
    }
    Hash(value, type) { return hashNativeDesignPlanValue(value, type); }
    ContentHash(node) {
        const value = { NodeId: n(node).NodeId, ParentNodeId: node.ParentNodeId, Kind: node.Kind, Key: node.Key, PlannerAgentType: node.PlannerAgentType,
            SortOrder: node.SortOrder, Title: node.Title, Summary: node.Summary, Markdown: node.Markdown, Contract: node.Contract,
            PlanningDependsOn: node.PlanningDependsOn, ExecutionDependsOn: node.ExecutionDependsOn, RequirementRefs: node.RequirementRefs };
        const type = model(['NodeId', 'ParentNodeId', 'Kind', 'Key', 'PlannerAgentType'].map(name => ({ name, type: string })).concat([
            { name: 'SortOrder', type: integer }, ...['Title', 'Summary', 'Markdown'].map(name => ({ name, type: string })),
            { name: 'Contract', type: this.Bindings.Models.Contract }, ...['PlanningDependsOn', 'ExecutionDependsOn', 'RequirementRefs'].map(name => ({ name, type: strings }))
        ]));
        return this.Hash(value, type);
    }
    OrderedNodes(tree) {
        const result = [], visited = new Set();
        const Visit = (id) => {
            if (visited.has(id))
                invalid('The plan contains a parent cycle.');
            visited.add(id);
            const node = this.Bindings.Query.Single(n(tree).Nodes, value => n(value).NodeId === id);
            result.push(n(node));
            const children = [];
            for (const value of nativeListEnumerable(tree.Nodes))
                if (n(value).ParentNodeId === id)
                    children.push(value);
            // Original OrderBy computes all primary keys before ThenBy computes all secondary keys.
            const primary = children.map(value => n(value).SortOrder), secondary = children.map(value => n(value).NodeId);
            const indices = children.map((_value, index) => index).sort((a, b) => primary[a] - primary[b] || ordinal(secondary[a], secondary[b]) || a - b);
            for (const index of indices)
                Visit(n(children[index]).NodeId);
        };
        Visit(n(n(tree).Revision).RootNodeId);
        if (result.length !== n(tree.Nodes).length)
            invalid('The plan contains disconnected nodes.');
        return result;
    }
    Validate(tree, complete) {
        this.Bindings.ResourceIntegrity.Validate(tree, this.Bindings.Query);
        const count = n(n(tree).Nodes).length;
        if (count < 1 || count > 100)
            invalid('A plan requires 1–100 nodes.');
        const nodes = this.Bindings.Query.ToDictionaryOrdinal(tree.Nodes, node => n(node).NodeId);
        const root = nodes.TryGetValue(n(tree.Revision).RootNodeId);
        if (!root.found || n(root.value).ParentNodeId !== null || [...nativeListEnumerable(tree.Nodes)].filter(node => n(node).ParentNodeId === null).length !== 1)
            invalid('The plan must have exactly one authoritative root.');
        const sources = new Set();
        for (const source of nativeListEnumerable(n(tree.Revision).Sources))
            sources.add(n(source).Id);
        if (sources.size !== n(n(tree.Revision).Sources).length)
            invalid('Input sources require unique IDs and nonempty kind/text.');
        for (const source of nativeListEnumerable(n(tree.Revision).Sources))
            if (blank(n(source).Id) || blank(n(source).Kind) || blank(n(source).Text))
                invalid('Input sources require unique IDs and nonempty kind/text.');
        const requirements = this.Bindings.Query.ToDictionaryOrdinal(n(tree.Revision).Requirements, requirement => n(requirement).Id);
        for (const value of requirements.Values) {
            const requirement = n(value);
            if (requirement.Status !== 'user-stated' && requirement.Status !== 'answered' && requirement.Status !== 'assumption')
                invalid('Unknown requirement status.');
            if (!NativeDesignPlanValidator.HasValidRequirementSources(requirement, sources))
                invalid(`Requirement '${requirement.Id ?? ''}' must reference fixed input; only assumptions may have empty sourceRefs.`);
        }
        for (const value of nativeListEnumerable(tree.Nodes)) {
            const node = n(value), contract = n(node.Contract);
            if (contract.ServicePortalStatus !== null && (node.PlannerAgentType !== 'ServicePortalPlanAgent' || contract.ServicePortalStatus !== 0 && contract.ServicePortalStatus !== 1))
                invalid('Portal Status belongs only to the Service Portal planner and must be 0 (Disabled) or 1 (Enabled).');
            if (contract.ServicePortalType !== null && (node.PlannerAgentType !== 'ServicePortalPlanAgent' || contract.ServicePortalType !== 1 && contract.ServicePortalType !== 2))
                invalid('Portal Type belongs only to the Service Portal planner and must be 1 (Public) or 2 (Private).');
            if (contract.ServicePortalDomain !== null && node.PlannerAgentType !== 'ServicePortalPlanAgent')
                invalid('Portal domains belong only to the Service Portal planner.');
            if (contract.ServicePortalDomain !== null && nativeDesignPlanTarget(tree, node) === null && !NativeServicePortalDomain.IsValid(contract.ServicePortalDomain, this.Bindings))
                invalid(NativeServicePortalDomain.Rules);
            if (contract.ServicePortalSections !== null) {
                if (node.PlannerAgentType !== 'ServicePortalPlanAgent')
                    invalid('Portal sections belong only to the Service Portal planner.');
                contract.ServicePortalSections.Validate(nativeDesignPlanTarget(tree, node) !== null);
                contract.ServicePortalSections.ResolveReferences(tree, node, false);
            }
            if (contract.DeleteConnection && (node.Kind !== 'app-connection-plan' || node.PlannerAgentType !== 'ConnectionPlanAgent'
                || !isNativeDesignPlanAppChild(tree, node) || contract.TargetRef === null || contract.TargetRef.Kind !== 'connection'
                || !nativeDesignObjectRefEquals(contract.Baseline?.ResourceRef ?? null, contract.TargetRef) || contract.ConnectionConfiguration !== null
                || contract.ConnectionType !== null || contract.ConnectionSchemaResources !== null))
                invalid('Connection deletion requires an application child with its exact target and baseline, without Config or creation Type.');
            if (contract.ConnectionType !== null && (contract.ConnectionType <= 0 || node.PlannerAgentType !== 'ConnectionPlanAgent' || node.Kind !== 'app-connection-plan'
                || contract.ConnectionConfiguration?.Type != null && contract.ConnectionConfiguration.Type !== contract.ConnectionType))
                invalid('The fixed upstream Connection Type is invalid or conflicts with the completed configuration.');
            if (contract.DataListDeletion !== null) {
                const deletion = contract.DataListDeletion;
                if (node.Kind !== 'datalist-plan' || contract.Baseline === null || !nativeDesignObjectRefEquals(contract.Baseline.ResourceRef, new NativeDesignObjectRef('datalist', deletion.ListId))
                    || deletion.Targets === null || deletion.Targets.length === 0 || deletion.Changes === null || deletion.Changes.length === 0
                    || deletion.AdditionalChanges === null || blank(deletion.ResultHash))
                    invalid('Deletion contracts require the exact existing Data List baseline and complete impact.');
            }
            if (contract.DataListPermissions !== null) {
                if (node.Kind !== 'datalist-plan')
                    invalid('Only Data List plans accept list permissions.');
                try {
                    validateNativeDesignPlanListPermissions(contract.DataListPermissions, this.Bindings.DataListPermissionsDefinition);
                }
                catch (error) {
                    this.WrapArgument(error);
                }
            }
            if (contract.CopilotDeployment !== null || contract.CopilotDeployments !== null) {
                if (node.Kind !== 'akagent-plan' || !(contract.AkAgentType === 1 || n(tree.Revision).EntryAgentType === 'CopilotChatAgent'))
                    invalid('Only Copilot plans may configure application deployment.');
                resolveNativeDesignPlanCopilotTargets(contract.CopilotDeployment, contract.CopilotDeployments);
            }
            if (contract.ContractVersion !== '1.0' && contract.ContractVersion !== '1.1' || contract.Baseline !== null && contract.ContractVersion !== '1.1')
                invalid('The plan contract protocol is unsupported or lacks baseline protocol support.');
            if (contract.WorkflowKey !== null && (node.Kind !== 'workflow-plan' || node.ParentNodeId !== null && !isNativeDesignPlanAppChild(tree, node)
                || (isNativeDesignPlanAppChild(tree, node) ? contract.TargetRef : n(tree.Revision).TargetRef) !== null || !NativeWorkflowPlanIdentity.IsValidKey(contract.WorkflowKey)))
                invalid('Workflow keys must be valid and belong to a new root Workflow plan.');
            if (contract.WorkflowPermissions !== null && (node.Kind !== 'workflow-plan' || contract.WorkflowMode !== 'approval'))
                invalid('Only approval Workflow plans may change action permissions.');
            try {
                if (contract.WorkflowPermissions !== null)
                    validateNativeDesignPlanWorkflowPermissionGroupDependencies(contract.WorkflowPermissions, tree, node);
            }
            catch (error) {
                this.WrapArgument(error);
            }
            if (contract.ComponentPermissions !== null) {
                try {
                    nativeDesignPlanPermissionComponent(node.Kind);
                    validateNativeDesignPlanResourcePermissionGroupDependencies(contract.ComponentPermissions, tree, node);
                }
                catch (error) {
                    this.WrapArgument(error);
                }
            }
            if (node.RevisionId !== n(tree.Revision).RevisionId || node.SortOrder < 0 || blank(node.Key) || blank(node.NodeId))
                invalid('Invalid node identity or order.');
            if (node.ParentNodeId !== null && !nodes.ContainsKey(node.ParentNodeId))
                invalid('Unknown parent node.');
            const planning = node.PlanningDependsOn, execution = node.ExecutionDependsOn;
            for (const id of this.Bindings.Query.Concat(planning, execution))
                if (id === node.NodeId || !nodes.ContainsKey(id))
                    invalid('Unknown or self-referencing dependency.');
            for (const id of nativeListEnumerable(node.RequirementRefs))
                if (!requirements.ContainsKey(id))
                    invalid('Unknown requirement reference.');
            if ((complete || node.Status === NativeDesignPlanNodeStatus.Finalized) && (node.Status !== NativeDesignPlanNodeStatus.Finalized
                || blank(node.Title) || n(node.Title).length > 200 || blank(node.Summary) || n(node.Summary).length > 1000 || blank(node.Markdown) || n(node.Markdown).length > 64000))
                invalid(`Node '${node.Key ?? ''}' is incomplete.`);
        }
        const groups = new Map();
        for (const node of nativeListEnumerable(tree.Nodes)) {
            const parent = n(node).ParentNodeId, key = n(node).Key;
            let inner = groups.get(parent);
            if (inner === undefined) {
                inner = new Map();
                groups.set(parent, inner);
            }
            inner.set(key, (inner.get(key) ?? 0) + 1);
        }
        if ([...groups.values()].some(group => [...group.values()].some(count => count > 1)))
            invalid('Node keys must be unique within their parent.');
        this.OrderedNodes(tree);
        this.ValidateDependencies(nodes, node => n(node).PlanningDependsOn);
        this.ValidateDependencies(nodes, node => n(node).ExecutionDependsOn);
    }
    WrapArgument(error) {
        if (error instanceof PermissionArgumentError || error instanceof PermissionArgumentNullError
            || error instanceof NativeChildRuntimeError && (error.exceptionType === 'ArgumentException' || error.exceptionType === 'ArgumentNullException' || error.exceptionType === 'ArgumentOutOfRangeException'))
            invalid(error.message, error);
        if (this.Bindings.ExceptionIs(error, 'ArgumentException'))
            invalid(this.Bindings.ExceptionMessage(error), error);
        throw error;
    }
    ValidateDependencies(nodes, dependencies) {
        const active = new Set(), done = new Set();
        const Visit = (id) => {
            if (done.has(id))
                return;
            if (active.has(id))
                invalid('The plan contains a dependency cycle.');
            active.add(id);
            for (const dependency of n(dependencies(nodes.Get(id))))
                Visit(dependency);
            active.delete(id);
            done.add(id);
        };
        for (const id of nodes.Keys)
            Visit(id);
    }
    Freeze(tree) {
        if (n(n(tree).Revision).Status !== NativeDesignPlanStatus.Draft)
            invalid('Only a draft can be frozen.');
        this.Validate(tree, true);
        const revision = { ...n(tree.Revision), Status: NativeDesignPlanStatus.ReadyForReview, TreeHash: this.TreeHash(tree) };
        return new Tree(revision, tree.Nodes);
    }
    TreeHash(tree) {
        const baselines = n(n(tree).Revision).Baselines;
        if (baselines !== null && baselines.length > 0) {
            const value = { plan: this.LegacyTreeHash(tree), baselines: n(tree.Revision).Baselines };
            return this.Hash(value, model([{ name: 'plan', type: string }, { name: 'baselines', type: { kind: 'array', element: this.Bindings.ResourceBaselineJsonType } }]));
        }
        return this.LegacyTreeHash(tree);
    }
    LegacyTreeHash(tree) {
        const value = { RevisionId: n(n(tree).Revision).RevisionId, RootNodeId: n(tree.Revision).RootNodeId, Language: n(tree.Revision).Language,
            Sources: n(tree.Revision).Sources, Requirements: n(tree.Revision).Requirements, TargetRef: n(tree.Revision).TargetRef,
            nodes: this.OrderedNodes(tree).map(node => ({ NodeId: n(node).NodeId, ContentHash: node.ContentHash })) };
        return this.Hash(value, model(['RevisionId', 'RootNodeId', 'Language'].map(name => ({ name, type: string })).concat([
            { name: 'Sources', type: { kind: 'array', element: nativeRequirementSourceJsonType } }, { name: 'Requirements', type: { kind: 'array', element: nativeDesignRequirementJsonType } },
            { name: 'TargetRef', type: nativeDesignObjectRefJsonType }, { name: 'nodes', type: { kind: 'array', clrArray: true, element: model([{ name: 'NodeId', type: string }, { name: 'ContentHash', type: string }]) } }
        ])));
    }
    ValidateFrozen(tree) {
        if (n(n(tree).Revision).Status === NativeDesignPlanStatus.Draft)
            invalid('The plan revision is not frozen.');
        this.Validate(tree, true);
    }
    Resolve(tree, reference) {
        if (n(n(tree).Revision).Status !== NativeDesignPlanStatus.Approved || n(tree.Revision).RevisionId !== n(reference).RevisionId)
            invalid('Execution requires the approved revision.');
        this.ValidateFrozen(tree);
        return this.Bindings.Query.SingleOrDefault(tree.Nodes, node => n(node).NodeId === reference.NodeId) ?? invalid('The referenced node is outside the approved tree.');
    }
    ValidateArtifactReference(tree, expectedNodeId, artifact) {
        if (n(artifact).ArtifactType !== 'design-plan-ref' || artifact.SchemaVersion !== '1.0')
            invalid('A planner must return a versioned plan reference.');
        if (artifact.Content === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'json')", null, 'json');
        const reference = deserializeNativeJson(artifact.Content, this.Bindings.PlanReferenceJsonType, nativeDesignPlanJsonPolicy)
            ?? invalid('The planner artifact has no reference.');
        const node = this.Bindings.Query.Single(n(tree).Nodes, value => n(value).NodeId === expectedNodeId);
        if (reference.RevisionId !== n(tree.Revision).RevisionId || reference.NodeId !== expectedNodeId || n(node).Status !== NativeDesignPlanNodeStatus.Finalized)
            invalid('The planner artifact does not match its persisted node.');
    }
}
