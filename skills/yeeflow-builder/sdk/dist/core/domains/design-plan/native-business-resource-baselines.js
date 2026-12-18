import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { nativeDesignObjectRefEquals } from '../../../contracts/native-design-object-ref.js';
import { getRequiredApplicationScopeFromToolContext } from '../../native-application-scope.js';
import { NativeDesignPlanTree as Tree } from './native-models.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select } from '../list/native-definition-projection.js';
import { NativeDesignPlanStatus } from './native-models.js';
import { NativeDesignPlanAgentTypes as Types } from './native-single-node-design-plan-support.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Whole original BusinessChatDomains catalog, with all three switches and original defaults. */
export class NativeBusinessChatDomains {
    static GetPlanDomain(planner) {
        switch (planner) {
            case Types.App: return 'app';
            case Types.ApprovalWorkflow:
            case Types.ScheduledWorkflow:
            case Types.ListWorkflow: return 'workflow';
            case Types.DataList:
            case Types.DocumentLibrary: return 'datalist';
            case Types.DataListField: return 'datalist-field';
            case Types.Dashboard: return 'dashboard';
            case Types.FormReport: return 'formreport';
            case Types.DataReport: return 'datareport';
            case Types.AkAgent: return 'akagent';
            case Types.Knowledge: return 'app-knowledge';
            case Types.CustomService: return 'app-custom-service';
            case Types.Connection: return 'app-connection';
            case Types.ServicePortal: return 'app-service-portal';
            default: throw new NativeChildRuntimeError('ArgumentException', `Unsupported design planner: ${planner ?? ''} (Parameter 'planner')`, null, 'planner');
        }
    }
    static ResolvePlanner(entry) {
        switch (entry) {
            case 'WorkflowChatAgent': return Types.ApprovalWorkflow;
            case 'ScheduledWorkflowChatAgent': return Types.ScheduledWorkflow;
            case 'DataListChatAgent': return Types.DataList;
            case 'DocumentChatAgent': return Types.DocumentLibrary;
            case 'DataListFieldChatAgent': return Types.DataListField;
            case 'DashboardChatAgent': return Types.Dashboard;
            case 'FormReportChatAgent': return Types.FormReport;
            case 'DataReportChatAgent': return Types.DataReport;
            case 'AkAgentChatAgent':
            case 'CopilotChatAgent': return Types.AkAgent;
            case 'AppChatAgent': return Types.App;
            case 'KnowledgeChatAgent': return Types.Knowledge;
            case 'CustomServiceChatAgent': return Types.CustomService;
            case 'ServicePortalChatAgent': return Types.ServicePortal;
            default: return '';
        }
    }
    static ResolveKind(planner) {
        switch (planner) {
            case Types.ApprovalWorkflow:
            case Types.ScheduledWorkflow:
            case Types.ListWorkflow: return 'workflow';
            case Types.DataList:
            case Types.DocumentLibrary:
            case Types.DataListField: return 'datalist';
            case Types.Dashboard: return 'dashboard';
            case Types.FormReport: return 'formreport';
            case Types.DataReport: return 'datareport';
            case Types.AkAgent: return 'akagent';
            case Types.App: return 'application';
            case Types.Knowledge: return 'knowledge';
            case Types.CustomService: return 'custom-service';
            case Types.Connection: return 'connection';
            case Types.ServicePortal: return 'service-portal';
            default: return null;
        }
    }
}
/** Original DesignPlanAgentContext.cs positional baseline; every reference is the complete owning model. */
export class NativeDesignPlanRevisionBaseline {
    RevisionId;
    RootNodeId;
    Sources;
    Requirements;
    Nodes;
    constructor(RevisionId, RootNodeId, Sources, Requirements, Nodes) {
        this.RevisionId = RevisionId;
        this.RootNodeId = RootNodeId;
        this.Sources = Sources;
        this.Requirements = Requirements;
        this.Nodes = Nodes;
    }
}
export function createNativeDesignPlanRevisionBaselineJsonType(nodeType, sourceType, requirementType) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.DesignPlanRevisionBaseline', constructorParameters: true, members: [
            { name: 'RevisionId', type: { kind: 'string' } }, { name: 'RootNodeId', type: { kind: 'string' } },
            { name: 'Sources', type: { kind: 'array', element: sourceType } }, { name: 'Requirements', type: { kind: 'array', element: requirementType } },
            { name: 'Nodes', type: { kind: 'array', element: nodeType } },
        ] };
}
/** Complete pure ForNode method from DesignPlanRevisionInputs; LoadPreviousAsync lives in the Runtime companion. */
export class NativeDesignPlanRevisionInputs {
    Validator;
    constructor(Validator) {
        this.Validator = Validator;
    }
    ForNode(previous, current, node) {
        if (previous === null)
            return null;
        const priorRevision = n(previous.Revision), revision = n(current.Revision);
        const sourceRootRun = n(revision.Generation).RecoverySourceRootRunId ?? n(revision.Generation).RootRunId;
        const retriesAppDraft = priorRevision.Status === NativeDesignPlanStatus.Draft && revision.BasedOnRevisionId === priorRevision.RevisionId
            && revision.EntryAgentType === 'AppChatAgent' && sourceRootRun > 0n
            && sourceRootRun === n(priorRevision.Generation).RootRunId;
        const path = [];
        for (let ancestor = node; ancestor !== null;) {
            path.push(ancestor);
            const id = ancestor.ParentNodeId;
            ancestor = id !== null ? this.Validator.Bindings.Query.Single(n(current).Nodes, candidate => n(candidate).NodeId === id) : null;
        }
        let matched = null, parentId = null;
        for (const segment of path.reverse()) {
            const candidates = [...where(n(previous).Nodes, value => {
                    const candidate = n(value);
                    if (candidate.ParentNodeId !== parentId)
                        return false;
                    const left = candidate.Key, right = segment.Key;
                    return left === right || left !== null && right !== null && ordinalIgnoreCaseKey(left) === ordinalIgnoreCaseKey(right);
                })];
            if (candidates.length === 0)
                return null;
            if (candidates.length !== 1)
                invalid('The previous design node is ambiguous.');
            if (n(candidates[0]).Kind !== segment.Kind || n(candidates[0]).PlannerAgentType !== segment.PlannerAgentType
                || !nativeDesignObjectRefEquals(n(n(candidates[0]).Contract).TargetRef, n(segment.Contract).TargetRef)) {
                if (retriesAppDraft && segment.ParentNodeId !== null)
                    return null;
                invalid('The previous design node has a different domain or target.');
            }
            matched = n(candidates[0]);
            parentId = matched.NodeId;
        }
        const included = new Set([n(matched).NodeId]), nodes = [];
        for (const candidate of this.Validator.OrderedNodes(previous)) {
            const current = n(candidate);
            if (current.NodeId !== n(matched).NodeId && (current.ParentNodeId === null || !included.has(current.ParentNodeId)))
                continue;
            included.add(current.NodeId);
            nodes.push(current);
        }
        const requirementIds = new Set();
        for (const candidate of nodes)
            for (const reference of nativeListEnumerable(candidate.RequirementRefs))
                requirementIds.add(reference);
        return new NativeDesignPlanRevisionBaseline(n(n(previous).Revision).RevisionId, n(matched).NodeId, previous.Revision.Sources, [...where(previous.Revision.Requirements, requirement => requirementIds.has(n(requirement).Id))], nodes);
    }
}
/** Pure owning members of BusinessResourceBaselines; Target differs from AppExecutionPlan.Target. */
export class NativeBusinessResourceBaselineCore {
    static Target(tree, node) {
        return n(n(node).Contract).TargetRef ?? (node.ParentNodeId === null ? n(n(tree).Revision).TargetRef : null);
    }
    static ValidateTarget(context, node, target) {
        if (n(node).PlannerAgentType === Types.ServicePortal) {
            const id = getRequiredApplicationScopeFromToolContext(context).AppCategory;
            if (n(target).Kind !== 'service-portal' || target.Id !== id)
                invalid(`Service Portal targetRef must be {kind:"service-portal",id:"${id}"} for the current application singleton; do not use the native Portal ID or kind application.`);
        }
        const expected = NativeBusinessChatDomains.ResolveKind(node.PlannerAgentType);
        if (n(target).Kind !== expected)
            invalid(`Target kind '${target.Kind ?? ''}' does not match this planning domain; use targetRef.kind '${expected ?? ''}'.`);
    }
    static Scope(context) { return getRequiredApplicationScopeFromToolContext(context); }
}
/** Original Baseline node replacement materializes Select into ToArray, preserving untouched whole nodes. */
export function assignNativeBusinessResourceBaseline(tree, node, target, baseline) {
    return new Tree(n(tree).Revision, [...select(tree.Nodes, candidate => n(candidate).NodeId === n(node).NodeId
            ? { ...candidate, Contract: { ...n(candidate.Contract), ContractVersion: '1.1', TargetRef: target, Baseline: baseline } } : candidate)]);
}
