import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeAppPublishRequest, NativeAppPublishError, NativeAppPublishResult, NativeAppPublishKind as Kind, NativeAppPublishStatus as Status } from './native-models.js';
import { NativeAppExecutionPlan } from './native-app-execution-plan.js';
import { NativeCopilotDeploymentExecutionCore } from './native-business-resource-execution.js';
import { NativeDataListDesignPlanProgressCore as Progress } from '../list/native-design-plan-progress.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select } from '../list/native-definition-projection.js';
import { resolveNativeDesignPlanCopilotTargets } from './native-validator-support.js';
import { validateCompleteNativeAkAgentDefinition } from '../agent-copilot/native-definition-validation.js';
import { validatePermissionCopilotDeploymentOptions } from '../permissions/legacy.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
export function nativeAppPublishRequestsEqual(left, right) {
    return left === right || left !== null && right !== null && left.ResourceType === right.ResourceType && left.ResourceId === right.ResourceId && left.DeploymentCategory === right.DeploymentCategory;
}
/** Complete Requests/BuildRequests/SkippedWorkflowIds/DeploymentPublicationResult Source bodies. */
export class NativeBusinessResourcePublicationCore {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    DeploymentPublicationResult(result) {
        if (result === null || !this.Primitives.IsDefinedDeploymentStatus(result.Status)
            || result.Status === 'Deployed' && (result.DeploymentID === null || isBuilderWhitespace(result.DeploymentID))
            || (result.Status === 'Failed' || result.Status === 'Rejected') && result.Error === null)
            return new NativeAppPublishResult(Status.Unknown, new NativeAppPublishError('invalid_deployment_response', 'The host returned an invalid deployment result.'));
        const error = result.Error === null ? null : new NativeAppPublishError(result.Error.Code, result.Error.Message, result.Status === 'Failed');
        return new NativeAppPublishResult(result.Status === 'Deployed' ? Status.Published : result.Status === 'Rejected' || result.Status === 'Failed' ? Status.Failed : Status.Unknown, error);
    }
    Requests(tree, node, operation) {
        const requests = this.BuildRequests(tree, node, operation);
        if (n(n(node).Contract).SkipPublish)
            return [...where(requests, request => n(request).ResourceType === Kind.CopilotDeployment)];
        if (n(n(operation).ResourceRef).Kind !== 'datalist')
            return requests;
        const skippedIds = new Set(this.SkippedWorkflowIds(tree, node, operation));
        return [...where(requests, request => !skippedIds.has(n(request).ResourceId))];
    }
    BuildRequests(tree, node, operation) {
        const resource = n(n(operation).ResourceRef);
        if (resource.Kind === 'datalist') {
            if (n(node).Kind !== 'datalist-plan')
                return [];
            const result = Progress.ReadObjectResult(this.SavedDefinitionValue(operation), this.Primitives.Progress);
            if (result.ListId !== resource.Id)
                invalid('List publication identity differs from its save result.');
            const requests = [];
            for (const id of Progress.WorkflowResults(tree, node, result, this.Primitives.Progress).values()) {
                const request = new NativeAppPublishRequest(Kind.Workflow, id);
                let seen = false;
                for (const prior of requests)
                    if (nativeAppPublishRequestsEqual(prior, request)) {
                        seen = true;
                        break;
                    }
                if (!seen)
                    requests.push(request);
            }
            return requests;
        }
        const kind = resource.Kind === 'workflow' ? Kind.Workflow : resource.Kind === 'datareport' ? Kind.DataReport
            : resource.Kind === 'custom-service' ? Kind.CustomService : resource.Kind === 'akagent'
                ? n(this.Primitives.Serialization.Deserialize(this.SavedDefinitionValue(operation), this.Primitives.AgentType, 'context')).Type === 1 ? Kind.Copilot : Kind.AIAgent : null;
        if (n(n(node).Contract).CopilotDeployment !== null || node.Contract.CopilotDeployments !== null) {
            if (kind !== Kind.Copilot)
                invalid('Deployment requires a saved Copilot definition.');
            const targets = resolveNativeDesignPlanCopilotTargets(node.Contract.CopilotDeployment, node.Contract.CopilotDeployments);
            const agent = this.Primitives.Serialization.Deserialize(this.SavedDefinitionValue(operation), this.Primitives.AgentType, 'context');
            const deploymentOnly = operation.Verification === NativeCopilotDeploymentExecutionCore.ExistingSourceVerification;
            if (deploymentOnly && !NativeCopilotDeploymentExecutionCore.IsDeploymentOnly(tree, node))
                invalid('The existing Copilot binding requires a deployment-only plan.');
            if (NativeAppExecutionPlan.Target(tree, node) === null)
                validateCompleteNativeAkAgentDefinition(agent, true);
            const deployments = [...select(targets, target => new NativeAppPublishRequest(Kind.CopilotDeployment, resource.Id, node.Contract.CopilotDeployments === null ? null : n(target).Category))];
            return deploymentOnly ? deployments : [new NativeAppPublishRequest(Kind.Copilot, resource.Id), ...deployments];
        }
        if (kind === Kind.Copilot && NativeAppExecutionPlan.Target(tree, node) !== null)
            return [];
        return kind === null ? [] : [new NativeAppPublishRequest(kind, resource.Id)];
    }
    SkippedWorkflowIds(tree, node, operation) {
        if (n(node).Kind !== 'datalist-plan')
            return [];
        const children = where(n(tree).Nodes, child => n(child).ParentNodeId === node.NodeId && child.Kind === 'workflow-plan' && n(child.Contract).SkipPublish);
        const result = Progress.ReadObjectResult(this.SavedDefinitionValue(operation), this.Primitives.Progress), workflows = Progress.WorkflowResults(tree, node, result, this.Primitives.Progress);
        return select(children, child => {
            const key = n(child).NodeId;
            if (!workflows.has(key))
                throw new NativeChildRuntimeError('KeyNotFoundException', `The given key '${key ?? ''}' was not present in the dictionary.`);
            return workflows.get(key);
        });
    }
    /** Both complete DeployCopilotRequest.Create members; all DTOs come from the sole permission metadata owner. */
    CreateDeploymentForAgent(agent, options) {
        validateCompleteNativeAkAgentDefinition(agent, true);
        return this.CreateDeployment(this.Primitives.FormatInt64Invariant(n(agent).ID), options);
    }
    CreateDeployment(sourceAgentID, options) {
        validatePermissionCopilotDeploymentOptions(options);
        this.Primitives.ComponentPermissionRules.PositiveID(sourceAgentID);
        const split = n(n(options).Category).indexOf('_'), destination = [options.Category.slice(0, split), options.Category.slice(split + 1)];
        const read = () => options.IsItemPerm ? [...select(options.Read, identity => ({
                ID: n(identity).ID, Name: identity.Name, Kind: identity.Type === 1 ? 'User' : identity.Type === 2 ? 'Organization' : 'Group',
                GroupScope: identity.Type === 3 ? 'Global' : null, Ref: null, GroupApplication: null,
            }))] : [{ Kind: 'Everyone', ID: null, Name: null, Ref: null, GroupScope: null, GroupApplication: null }];
        return { SourceAgentID: sourceAgentID, TargetApplication: { AppID: this.Primitives.ParseInvariantInt32(destination[0]), ListSetID: destination[1] }, Status: 'Enabled', Access: { Mode: 'Custom', Read: read() } };
    }
    SavedDefinitionValue(operation) {
        return n(operation).SavedDefinition ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', 'Nullable object must have a value.'); })();
    }
}
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
