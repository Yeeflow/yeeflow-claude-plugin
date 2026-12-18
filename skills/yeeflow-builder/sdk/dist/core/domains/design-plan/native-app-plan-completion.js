import { NativeDesignPlanAgentTypes as Types } from './native-single-node-design-plan-support.js';
import { resolveNativeAppPlanRequirements } from './native-single-node-design-plan-support.js';
import { NativeBusinessChatDomains } from './native-business-resource-baselines.js';
import { isNativeDesignPlanAppChild } from './native-validator-support.js';
import { NativeAppSettingsPlanCatalog } from '../../native-resource-baseline.js';
import { emptyNativeContextScope } from '../../../contracts/native-context-scope.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, anyNativeListSequence as any } from '../list/native-definition-projection.js';
/** Entire original DesignPlanPublicationPolicy; publication services are independently owned. */
export class NativeDesignPlanPublicationPolicy {
    static Supports(planner) {
        return planner === Types.App || planner === Types.ApprovalWorkflow || planner === Types.ScheduledWorkflow
            || planner === Types.ListWorkflow || planner === Types.DataList || planner === Types.DocumentLibrary
            || planner === Types.DataReport || planner === Types.CustomService || planner === Types.AkAgent;
    }
}
/** Entire original AppPlanCompletion pure members. Existing Source members delegate to their sole shared bodies. */
export class NativeAppPlanCompletion {
    Query;
    constructor(Query) {
        this.Query = Query;
    }
    static Kind(planner) {
        switch (planner) {
            case Types.ApprovalWorkflow:
            case Types.ScheduledWorkflow:
            case Types.DataList:
            case Types.DocumentLibrary:
            case Types.Dashboard:
            case Types.FormReport:
            case Types.DataReport:
            case Types.AkAgent:
            case Types.Knowledge:
            case Types.CustomService:
            case Types.Connection:
            case Types.ServicePortal: return NativeBusinessChatDomains.GetPlanDomain(planner) + '-plan';
            default: return null;
        }
    }
    Configuration(declaration) {
        return this.Query.SingleOrDefault(NativeAppSettingsPlanCatalog.All, domain => n(declaration).Kind === 'app-' + (n(domain).Section ?? '') + '-plan');
    }
    ValidDeclaration(declaration) {
        const value = n(declaration), portalOperation = value.ServicePortalOperation;
        if (portalOperation !== null && (value.PlannerAgentType !== Types.ServicePortal
            || portalOperation !== 'create' && portalOperation !== 'update' || portalOperation === 'create' && value.TargetRef !== null))
            return false;
        if (value.DeleteConnection === true && (value.PlannerAgentType !== Types.Connection || value.TargetRef === null || value.ConnectionType !== null))
            return false;
        if (value.PlannerAgentType === Types.Connection && value.TargetRef === null && value.ConnectionType === null)
            return false;
        const connectionType = value.ConnectionType;
        if (connectionType !== null && (connectionType <= 0 || value.PlannerAgentType !== Types.Connection || value.TargetRef !== null))
            return false;
        const resourceKind = NativeBusinessChatDomains.ResolveKind(value.PlannerAgentType ?? '');
        if ((resourceKind === 'knowledge' || resourceKind === 'custom-service' || resourceKind === 'connection')
            && value.TargetRef !== null && value.TargetRef.Kind !== resourceKind)
            return false;
        if (this.Configuration(value) !== null) {
            if (value.PlannerAgentType !== null && value.PlannerAgentType !== Types.App)
                return false;
            const configuration = value.Configuration;
            return configuration !== null && configuration.ResourceRefs !== null && !blank(configuration.Title)
                && !blank(configuration.Summary) && !blank(configuration.Markdown);
        }
        return value.Configuration === null && value.PlannerAgentType !== null && NativeAppPlanCompletion.Kind(value.PlannerAgentType) === value.Kind;
    }
    static IsAppChild(tree, node) {
        return isNativeDesignPlanAppChild(tree, node);
    }
    static RequiresWorkflowReportSource(tree, node) {
        if (node.PlannerAgentType !== Types.ApprovalWorkflow)
            return false;
        const workflow = n(node.Contract), workflowKey = workflow.WorkflowReportSource?.WorkflowKey ?? workflow.WorkflowKey;
        return any(n(tree).Nodes, report => report.PlannerAgentType === Types.FormReport
            && any(report.PlanningDependsOn, id => id === node.NodeId)
            && (() => {
                const reference = n(report.Contract).ResourceRefs?.find(item => item?.Kind === 'workflow');
                return reference === undefined || reference === null || workflowKey === null || reference.Id?.trim() === workflowKey;
            })());
    }
    static ResolveRequirements(tree, node, submitted) {
        return resolveNativeAppPlanRequirements(tree, node, submitted);
    }
}
const blank = (value) => value === null || isBuilderWhitespace(value);
/** Complete five-field DesignPlanAgentRequirements record; its Context class is a separate Source migration. */
export class NativeDesignPlanAgentRequirements {
    RevisionId;
    NodeId;
    Instructions;
    IsRevision;
    ContextScope;
    constructor(RevisionId, NodeId, Instructions, IsRevision = false, contextScope = emptyNativeContextScope) {
        this.RevisionId = RevisionId;
        this.NodeId = NodeId;
        this.Instructions = Instructions;
        this.IsRevision = IsRevision;
        this.ContextScope = contextScope;
    }
}
export function createNativeDesignPlanAgentRequirementsJsonType(scope) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.DesignPlanAgentRequirements', constructorParameters: true, members: [
            { name: 'RevisionId', type: { kind: 'string' } }, { name: 'NodeId', type: { kind: 'string' } }, { name: 'Instructions', type: { kind: 'string' } },
            { name: 'IsRevision', type: { kind: 'boolean' }, defaultValue: false },
            { name: 'ContextScope', type: scope, constructorParameter: false, defaultValue: emptyNativeContextScope },
        ] };
}
/** Complete original private continuation record. Its actual Storage-options serialization remains the ToolResult primitive. */
export class NativeAppPlanContinuationState {
    RevisionId;
    RootNodeId;
    ChildNodeId;
    constructor(RevisionId, RootNodeId, ChildNodeId) {
        this.RevisionId = RevisionId;
        this.RootNodeId = RootNodeId;
        this.ChildNodeId = ChildNodeId;
    }
}
export const nativeAppPlanContinuationStateJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.DesignPlans.AppPlanCompletion+ContinuationState', constructorParameters: true,
    members: ['RevisionId', 'RootNodeId', 'ChildNodeId'].map(name => ({ name, type: { kind: 'string' } })) };
/** Original anonymous dispatch instructions, keeping every Source member and its order. */
export function createNativeAppPlanInstructionsJsonType(node, requirement, source, reference, knowledge, customService, previous) {
    const string = { kind: 'string' };
    const dependencies = { kind: 'object', name: 'System.Object', members: [
            { name: 'Key', type: string }, { name: 'Markdown', type: string }, { name: 'Contract', type: n(node.members.find(member => member.name === 'Contract')).type },
        ] };
    return { kind: 'object', name: 'System.Object', members: [
            { name: 'Language', type: string }, { name: 'Sources', type: { kind: 'array', element: source, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
            { name: 'targetRef', type: reference }, { name: 'existingKnowledge', type: knowledge }, { name: 'existingCustomService', type: customService },
            { name: 'requirements', type: { kind: 'array', element: requirement, clrArray: true } }, { name: 'currentNode', type: node },
            { name: 'applicationPlan', type: string }, { name: 'requiresWorkflowReportSource', type: { kind: 'boolean' } },
            { name: 'previousPlan', type: previous }, { name: 'changeRequest', type: source },
            { name: 'dependencies', type: { kind: 'array', element: dependencies, clrArray: true } },
        ] };
}
