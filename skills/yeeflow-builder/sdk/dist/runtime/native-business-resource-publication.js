import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonSerializerError } from '../core/index.js';
import { validateNativeWorkflowReportSource } from './native-workflow-report-source.js';
import { NativeBusinessResourcePublicationCore, nativeAppPublishRequestsEqual, NativeResourcePublicationOutcome, NativeAppPublishResult, NativeAppPublishError, NativeAppPublication, NativeAppPublishKind as Kind, NativeAppPublishStatus as Status, NativeDesignPlanTree as Tree, NativeAppExecutionPlan, nativeListObject as n, nativeListEnumerable as sequence, filterNativeListSequence as where, anyNativeListSequence as any, allNativeListSequence as all, resolveNativeDesignPlanCopilotTargets } from '../core/index.js';
/** Entire original publication async methods, including uncertain-before-host and receipt CAS boundaries. */
export class NativeBusinessResourcePublication {
    Execution;
    Core;
    Exceptions;
    constructor(Execution, Core, Exceptions) {
        this.Execution = Execution;
        this.Core = Core;
        this.Exceptions = Exceptions;
    }
    async ReadAsync(context, reference, ct) {
        const tree = await this.LoadAsync(context, reference, ct);
        return this.Execution.Bindings.Dictionary.GetValueOrDefault(n(n(n(tree.Revision).Execution).Operations), n(reference).NodeId)?.Publications ?? [];
    }
    async PublishAsync(context, reference, ct) {
        const receipts = [];
        try {
            this.Exceptions.ThrowIfCancellationRequested(ct);
            return await this.PublishCoreAsync(context, reference, receipts, ct);
        }
        catch (error) {
            if (this.Cancelled(error, ct))
                return new NativeResourcePublicationOutcome('publish_unknown', receipts);
            if (this.Exceptions.Is(error, 'OutOfMemoryException'))
                throw error;
            n(context.Logger).LogWarning(error, 'Publication could not complete for {RevisionId}/{NodeId}.', n(reference).RevisionId, reference.NodeId);
            return new NativeResourcePublicationOutcome('publish_unknown', receipts);
        }
    }
    Requests(tree, node, operation) { return this.Core.Requests(tree, node, operation); }
    async PublishCoreAsync(context, reference, receipts, ct) {
        const tree = await this.LoadAsync(context, reference, ct), node = this.Execution.Baselines.Validator.Resolve(tree, reference);
        const operation = this.Execution.Bindings.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, n(reference).NodeId);
        if (operation === null)
            return new NativeResourcePublicationOutcome('not_required', []);
        if (operation.Phase !== 'Saved' || operation.SavedDefinition === null || operation.ResourceRef === null)
            invalid('Publication requires a verified saved definition.');
        for (const receipt of sequence(operation.Publications ?? []))
            receipts.push(receipt);
        if (n(node.Contract).SkipPublish && node.Contract.CopilotDeployment === null && node.Contract.CopilotDeployments === null)
            return new NativeResourcePublicationOutcome('skipped_by_request', receipts);
        const requests = this.Requests(tree, node, operation), skippedWorkflowIds = operation.ResourceRef.Kind === 'datalist' ? [...this.Core.SkippedWorkflowIds(tree, node, operation)] : [];
        const outcome = (status) => {
            const deployments = [...where(receipts, item => n(n(item).Request).ResourceType === Kind.CopilotDeployment)];
            return new NativeResourcePublicationOutcome(node.Contract.SkipPublish ? 'skipped_by_request' : status, receipts, skippedWorkflowIds.length === 0 ? null : skippedWorkflowIds, deployments.length === 0 ? null : all(deployments, item => n(n(item).Result).Status === Status.Published) ? 'deployed'
                : any(deployments, item => n(n(item).Result).Status === Status.Unknown) ? 'deployment_unknown' : 'deployment_failed');
        };
        for (const request of requests) {
            let index = -1;
            for (let i = 0; i < receipts.length; i++)
                if (nativeAppPublishRequestsEqual(n(receipts[i]).Request, request)) {
                    index = i;
                    break;
                }
            const previous = index < 0 ? null : n(receipts[index]).Result;
            if (previous?.Status === Status.Published || previous?.Status === Status.Unknown || previous?.Status === Status.Failed && previous.Error?.Retryable === false)
                continue;
            const put = (receipt) => { if (index < 0) {
                index = receipts.length;
                receipts.push(receipt);
            }
            else
                receipts[index] = receipt; };
            let result, deploymentResult = null;
            const host = n(context.HostServices).AppResources, agents = context.HostServices.AIAgents, isDeployment = request.ResourceType === Kind.CopilotDeployment;
            let sourceError = null;
            if (request.ResourceType === Kind.Workflow && node.Contract.WorkflowReportSource !== null) {
                try {
                    const workflow = this.Execution.Baselines.Bindings.Serialization.Deserialize(operation.SavedDefinition, this.Execution.Baselines.Bindings.DefinitionTypes.Workflow, 'context')
                        ?? invalid('The saved Workflow definition is missing.');
                    validateNativeWorkflowReportSource(node.Contract.WorkflowReportSource, workflow);
                }
                catch (error) {
                    if (error instanceof NativeChildRuntimeError && error.exceptionType === 'InvalidDataException'
                        || error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException')
                        sourceError = new NativeAppPublishError('workflow_report_source_mismatch', error.message);
                    else
                        throw error;
                }
            }
            if (sourceError !== null)
                result = new NativeAppPublishResult(Status.Failed, sourceError);
            else if (isDeployment ? agents === null : host === null)
                result = new NativeAppPublishResult(Status.Failed, isDeployment
                    ? new NativeAppPublishError('deployment_not_supported', 'The host does not provide Copilot deployment.')
                    : new NativeAppPublishError('publication_not_supported', 'The host does not provide application publication.'));
            else {
                put(new NativeAppPublication(request, new NativeAppPublishResult(Status.Unknown)));
                if (!await this.TryPersistAsync(context, reference, receipts, ct)) {
                    put(new NativeAppPublication(request, new NativeAppPublishResult(Status.Unknown, new NativeAppPublishError('publication_progress_unavailable', 'Publication was not started because its progress could not be recorded.'))));
                    break;
                }
                try {
                    if (isDeployment) {
                        const source = await n(agents).GetAgentAsync(request.ResourceId, ct);
                        let response;
                        if (source === null || source.Type !== 1 || this.Core.Primitives.FormatInt64Invariant(source.ID) !== request.ResourceId)
                            response = { Status: 'Rejected', DeploymentID: null, Error: { Code: 'invalid_copilot_source', Message: 'The current source Copilot could not be verified.' } };
                        else if (!source.IsPublished)
                            response = { Status: 'Rejected', DeploymentID: null, Error: { Code: 'copilot_not_published', Message: 'Publish the source Copilot before deploying it.' } };
                        else {
                            const options = n(this.Execution.Baselines.Validator.Bindings.Query.Single(resolveNativeDesignPlanCopilotTargets(node.Contract.CopilotDeployment, node.Contract.CopilotDeployments), target => request.DeploymentCategory === null || n(target).Category === request.DeploymentCategory));
                            const deployment = NativeAppExecutionPlan.Target(tree, node) !== null
                                ? this.Core.CreateDeployment(request.ResourceId, options)
                                : this.Core.CreateDeploymentForAgent(this.Core.Primitives.Serialization.Deserialize(operation.SavedDefinition, this.Core.Primitives.AgentType, 'context'), options);
                            response = await n(agents).DeployCopilotAsync(deployment, ct);
                        }
                        result = this.Core.DeploymentPublicationResult(response);
                        if (response !== null && this.Core.Primitives.IsDefinedDeploymentStatus(response.Status))
                            deploymentResult = response;
                    }
                    else
                        result = await n(host).PublishAppComponentAsync(request, ct);
                    if (result === null || !this.Core.Primitives.IsDefinedPublicationStatus(result.Status) || result.Status === Status.Failed && result.Error === null)
                        result = new NativeAppPublishResult(Status.Unknown, new NativeAppPublishError('invalid_publish_response', 'The host returned an invalid publication result.'));
                }
                catch (error) {
                    if (this.Cancelled(error, ct))
                        throw error;
                    if (this.Exceptions.Is(error, 'NotSupportedException'))
                        result = new NativeAppPublishResult(Status.Failed, new NativeAppPublishError('publication_not_supported', 'The host does not support this publication operation.'));
                    else {
                        if (this.Exceptions.Is(error, 'OutOfMemoryException'))
                            throw error;
                        result = new NativeAppPublishResult(Status.Unknown, new NativeAppPublishError('publish_outcome_unknown', "Publication was interrupted; verify the saved object's publication before retrying."));
                    }
                }
            }
            put(new NativeAppPublication(request, result, deploymentResult));
            if (!await this.TryPersistAsync(context, reference, receipts, ct)) {
                const prior = n(receipts[index]);
                put(new NativeAppPublication(prior.Request, new NativeAppPublishResult(Status.Unknown, new NativeAppPublishError('publication_progress_unavailable', 'The publication receipt could not be recorded; verify publication before retrying.')), prior.DeploymentResult));
                break;
            }
        }
        if (all(receipts, item => n(n(item).Result).Status === Status.Published))
            return outcome(receipts.length === 0 ? skippedWorkflowIds.length === 0 ? 'not_required' : 'skipped_by_request' : 'published');
        const unknown = any(receipts, item => n(n(item).Result).Status === Status.Unknown);
        return outcome(unknown ? 'publish_unknown' : any(receipts, item => n(n(item).Result).Status === Status.Published) ? 'partially_published' : 'publish_failed');
    }
    async LoadAsync(context, reference, ct) {
        return await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(reference).RevisionId, ct) ?? invalid('Approved plan disappeared.');
    }
    async PersistAsync(context, reference, receipts, ct) {
        const dictionary = this.Execution.Bindings.Dictionary;
        for (let attempt = 0; attempt < 3; attempt++) {
            const tree = await this.LoadAsync(context, reference, ct);
            this.Execution.Baselines.Validator.Resolve(tree, reference);
            const operations = dictionary.CopyOperationsOrdinal(n(n(tree.Revision).Execution).Operations), lookup = dictionary.TryGetValue(operations, n(reference).NodeId);
            if (!lookup.found)
                throw new NativeChildRuntimeError('KeyNotFoundException', `The given key '${reference.NodeId ?? ''}' was not present in the dictionary.`);
            dictionary.SetOperation(operations, reference.NodeId, { ...n(lookup.value), Publications: [...sequence(receipts)] });
            const updated = new Tree({ ...n(tree.Revision), Execution: { ...n(tree.Revision.Execution), Operations: operations } }, tree.Nodes);
            if (await n(context.DesignPlans).TrySaveAsync(updated, tree.Revision.VersionNo, ct))
                return;
        }
        invalid('Publication progress could not be persisted.');
    }
    async TryPersistAsync(context, reference, receipts, ct) {
        try {
            await this.PersistAsync(context, reference, receipts, ct);
            return true;
        }
        catch (error) {
            if (this.Cancelled(error, ct) || this.Exceptions.Is(error, 'OutOfMemoryException'))
                throw error;
            n(context.Logger).LogWarning(error, 'Could not record publication progress for {RevisionId}/{NodeId}.', n(reference).RevisionId, reference.NodeId);
            return false;
        }
    }
    Cancelled(error, ct) { return this.Exceptions.Is(error, 'OperationCanceledException') && this.Exceptions.IsCancellationRequested(ct); }
}
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
