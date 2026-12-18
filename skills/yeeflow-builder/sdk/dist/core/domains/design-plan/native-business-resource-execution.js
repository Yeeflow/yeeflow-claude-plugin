import { contentDigest } from '../../../contracts/content-digest.js';
import { NativeJsonDomNode } from '../../native-json-dom.js';
import { NativeAppExecutionPlan } from './native-app-execution-plan.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { NativeDesignPlanAgentTypes as Types } from './native-single-node-design-plan-support.js';
/** Whole BusinessResourcePublication.cs positional outcome, including both nullable init members. */
export class NativeResourcePublicationOutcome {
    Status;
    Publications;
    SkippedWorkflowIds;
    DeploymentStatus;
    constructor(Status, Publications, SkippedWorkflowIds = null, DeploymentStatus = null) {
        this.Status = Status;
        this.Publications = Publications;
        this.SkippedWorkflowIds = SkippedWorkflowIds;
        this.DeploymentStatus = DeploymentStatus;
    }
}
export function createNativeResourcePublicationOutcomeJsonType(publicationType) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.ResourcePublicationOutcome', constructorParameters: true, members: [
            { name: 'Status', jsonName: 'status', type: { kind: 'string' } },
            { name: 'Publications', jsonName: 'publications', type: { kind: 'array', element: publicationType } },
            { name: 'SkippedWorkflowIds', jsonName: 'skippedWorkflowIds', type: { kind: 'array', element: { kind: 'string' } }, ignore: 'null', constructorParameter: false },
            { name: 'DeploymentStatus', jsonName: 'deploymentStatus', type: { kind: 'string' }, ignore: 'null', constructorParameter: false },
        ] };
}
/** Original SHA256 UTF8 ID, with actual CLR CurrentCulture interpolation for the tenant Int64. */
export function nativeBusinessResourceOperationId(tenantId, reference, operation, numbers) {
    return contentDigest(`${numbers.FormatCurrentCultureInt64(tenantId)}:${n(reference).RevisionId ?? ''}:${reference.NodeId ?? ''}:${operation ?? ''}`);
}
export class NativeBusinessResourceExecutionCore {
    Validator;
    Dictionary;
    Numbers;
    constructor(Validator, Dictionary, Numbers) {
        this.Validator = Validator;
        this.Dictionary = Dictionary;
        this.Numbers = Numbers;
    }
    OperationId(tenantId, tree, reference, operation) {
        const node = this.Validator.Resolve(tree, reference);
        return this.Dictionary.GetValueOrDefault(n(n(n(tree).Revision).Execution).Operations, n(node).NodeId)?.OperationId
            ?? nativeBusinessResourceOperationId(tenantId, reference, operation, this.Numbers);
    }
}
/** Exact non-Connection/non-Portal Equivalent branch: two independent default Parse calls then DeepEquals. */
export function equivalentNativeBusinessResourceDefinitions(left, right, hashContext) {
    return NativeJsonDomNode.deepEquals(NativeJsonDomNode.parse(left.getRawText(), undefined, {}, hashContext), NativeJsonDomNode.parse(right.getRawText(), undefined, {}, hashContext));
}
/** Pure Source SharedResourceExecution.ResourceType; async validation/registration use the Runtime companion. */
export class NativeSharedResourceExecutionCore {
    static ResourceType(node, kind) {
        switch (kind) {
            case 'datalist': return n(node).PlannerAgentType === Types.DocumentLibrary ? 'document-library' : 'data-list';
            case 'formreport': return 'form-report';
            case 'datareport': return 'data-report';
            case 'workflow':
            case 'dashboard':
            case 'akagent':
            case 'knowledge':
            case 'custom-service':
            case 'connection':
            case 'service-portal': return kind;
            default: return null;
        }
    }
}
/** Whole pure members of Source CopilotDeploymentExecution; execution is in the Runtime companion. */
export class NativeCopilotDeploymentExecutionCore {
    static ExistingSourceVerification = 'ExistingPublishedCopilot';
    static IsDeploymentOnly(tree, node) {
        return n(node).Kind === 'akagent-plan' && NativeAppExecutionPlan.Target(tree, node)?.Kind === 'akagent'
            && (n(node.Contract).AkAgentType === 1 || n(n(tree).Revision).EntryAgentType === 'CopilotChatAgent')
            && (node.Contract.CopilotDeployment !== null || node.Contract.CopilotDeployments !== null)
            && node.Contract.AkAgentUpdate?.UpdatedPaths?.length === 0 && node.Contract.AkAgentUpdate.RemovedComponentIds?.length === 0
            && node.Contract.AkAgentUpdate.EditedComponentIds?.length === 0 && node.Contract.AkAgentUpdate.AddedComponents?.length === 0
            && node.Contract.AkAgentModel === null && node.Contract.AkAgentModelAllowTemperature === null
            && node.Contract.AccessAppResourceSources === null && node.Contract.CallApiConnections === null && node.Contract.ComponentPermissions === null;
    }
}
