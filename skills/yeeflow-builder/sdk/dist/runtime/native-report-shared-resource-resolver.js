import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeExternalResource, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeListObject as n, filterNativeListSequence as where, anyNativeListSequence as any, nativeListEnumerable as source, nativeApplicationScopeEquals, getRequiredApplicationScopeFromToolContext, readNativeWorkflowInitializationRequirements, serializeNativeJson, nativeWorkflowSourceJsonTypes, nativeWorkflowVariablesJsonType, nativeDataListMetadataJsonTypes, NativeDesignPlanAgentTypes, NativeAppPublishKind, NativeAppPublishStatus, nativeDesignObjectRefEquals, NativeFormReportPlanCompletionCore } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original ReportSharedResourceResolver, retaining full shared bindings, host metadata and external envelopes. */
export class NativeReportSharedResourceResolver {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    WorkflowProducer(tree, consumer, reference) {
        const candidates = [...where(n(tree).Nodes, node => node.Kind === 'workflow-plan'
                && (n(node.Contract).WorkflowReportSource?.WorkflowKey === reference || n(node.Contract).WorkflowKey === reference))];
        if (candidates.length > 1)
            invalid('The approved resource reference is ambiguous.');
        const producer = candidates[0];
        if (producer === undefined || producer === null)
            return null;
        if (producer.PlannerAgentType !== NativeDesignPlanAgentTypes.ApprovalWorkflow)
            invalid('Only an Approval Workflow can supply a Form Report.');
        if (n(producer.Contract).SkipPublish)
            invalid('The referenced Approval Workflow will not be published by this plan.');
        if (!any(consumer.PlanningDependsOn, id => id === producer.NodeId) || !any(consumer.ExecutionDependsOn, id => id === producer.NodeId))
            invalid('Declare the same-batch Workflow as a direct planning and execution dependency of the Form Report.');
        return producer;
    }
    async FindAsync(context, tree, consumer, reference, sourceType, cancellationToken) {
        const data = await n(this.Bindings.SharedResources(context)).ReadAsync(cancellationToken);
        if (sourceType === 'workflow') {
            const producer = this.WorkflowProducer(tree, consumer, reference ?? '');
            if (producer === null)
                return this.Bindings.Query.SingleOrDefault(data.Resources, resource => n(resource).Ref === reference && resource.Type === 'workflow');
            return this.Bindings.Query.SingleOrDefault(data.Resources, resource => n(resource).Ref === n(producer).Key)
                ?? invalid(`Planned report source '${reference ?? ''}' has no saved shared binding.`);
        }
        const producers = [...where(n(tree).Nodes, node => n(node).NodeId !== n(consumer).NodeId && any(consumer.ExecutionDependsOn, id => id === node.NodeId)
                && ['datalist-plan', 'formreport-plan', 'datareport-plan'].includes(node.Kind) && node.Key === reference)];
        if (producers.length > 1)
            invalid('The approved resource reference is ambiguous.');
        if (producers.length === 0)
            return this.Bindings.Query.SingleOrDefault(data.Resources, resource => n(resource).Ref === reference
                && ['data-list', 'document-library', 'form-report', 'data-report'].includes(resource.Type));
        return this.Bindings.Query.SingleOrDefault(data.Resources, resource => n(resource).Ref === n(producers[0]).Key) ?? invalid(`Planned report source '${reference ?? ''}' has no saved shared binding.`);
    }
    async WorkflowVariablesAsync(context, tree, consumer, reference, cancellationToken) {
        const b = this.Bindings, scope = getRequiredApplicationScopeFromToolContext(context), producer = this.WorkflowProducer(tree, consumer, reference), binding = await this.FindAsync(context, tree, consumer, reference, 'workflow', cancellationToken);
        const service = b.Workflows(context) ?? invalid('Workflow reads are unavailable.');
        let key = reference, id = null;
        if (binding !== null) {
            if (binding.Type !== 'workflow' || !nativeApplicationScopeEquals(binding.Scope, scope))
                invalid('Form Report source must be a Workflow in the current application.');
            const workflow = await service.GetWorkflowAsync(binding.Id, 2, cancellationToken) ?? invalid('The saved Approval Workflow source could not be read.');
            if (workflow.Id !== binding.Id || workflow.WorkflowType !== 2)
                invalid('Form Report source is not the bound Approval Workflow.');
            key = workflow.Key;
            id = workflow.Id;
            if (producer !== null) {
                const contract = n(producer.Contract), declared = contract.WorkflowReportSource;
                const operation = n(n(tree.Revision).Execution).Operations?.get(producer.NodeId ?? '');
                const savedObject = n(n(tree.Revision).Execution).SavedObjects?.get(producer.NodeId ?? '');
                const receipts = operation?.Publications ?? [];
                const receipt = receipts.length === 1 ? receipts[0] : null, identity = operation?.ResourceRef;
                if (declared === null || declared.WorkflowKey !== reference || contract.SkipPublish || operation?.Phase !== 'Saved'
                    || operation.PlanRef?.RevisionId !== n(tree.Revision).RevisionId || operation.PlanRef?.NodeId !== producer.NodeId
                    || operation.SavedDefinition === null || identity === null || identity?.Kind !== 'workflow' || identity.Id !== workflow.Id
                    || !nativeDesignObjectRefEquals(savedObject?.ObjectRef ?? null, identity)
                    || contract.TargetRef !== null && !nativeDesignObjectRefEquals(contract.TargetRef, identity)
                    || receipt?.Request?.ResourceType !== NativeAppPublishKind.Workflow || receipt.Result?.Status !== NativeAppPublishStatus.Published
                    || receipt.Request.ResourceId !== identity.Id || binding.OperationId !== operation.OperationId)
                    invalid('The report requires a successful publication of this plan\'s saved Workflow.');
            }
        }
        const metadata = await service.GetWorkflowMetadataAsync(key, cancellationToken) ?? invalid('Approval Workflow variables could not be read.');
        if (metadata.WorkflowType !== 2 || metadata.Key !== key || !metadata.Published || producer !== null && (metadata.AppId !== scope.AppId || metadata.ListSetId !== scope.ListSetId))
            invalid('Approval Workflow source identity, publication state or application scope mismatch.');
        if (producer !== null) {
            const declared = n(producer.Contract).WorkflowReportSource;
            const declaredKeys = NativeFormReportPlanCompletionCore.RequireDeclaredWorkflowFields(metadata.Variables, declared?.Fields ?? []);
            const system = new Set([...NativeFormReportPlanCompletionCore.SystemFieldKeys]);
            for (const selectedKey of n(consumer.Contract).FormReportFieldKeys ?? [])
                if (selectedKey !== null && (selectedKey.startsWith('v_') || selectedKey.startsWith('vlist_')) && !system.has(selectedKey) && !declaredKeys.has(selectedKey))
                    invalid(`Report field '${selectedKey}' is not declared by the approved Workflow source.`);
        }
        const parsed = Node.parse(metadata.Variables.getRawText(), undefined, {}, b.HashContext), variables = parsed instanceof Obj ? parsed : invalid('Approval Workflow variables must be an object.');
        for (const category of ['basic', 'listref', 'filter', 'tempVars'])
            if (!variables.containsKey(category))
                variables.set(category, new Arr([], undefined, b.HashContext));
        const requirements = readNativeWorkflowInitializationRequirements(b.SerializeDefaultWorkflowInput({ workflow: { key, name: metadata.Name, description: '', workflowType: 2 }, variables }));
        return NativeExternalResource.Create('workflow', reference, id, metadata.Name, b.WithRecord(metadata, () => ({
            Variables: new NativeJsonElement(serializeNativeJson(requirements.Variables, nativeWorkflowVariablesJsonType, 'context')), Forms: [],
        })), nativeWorkflowSourceJsonTypes.WorkflowMetadata, b.Serialization);
    }
    async ValidateFormReportAsync(context, tree, consumer, definition, cancellationToken) {
        const contract = n(consumer.Contract), reference = contract.ResourceRefs?.find(item => item?.Kind === 'workflow')?.Id;
        if (reference === undefined || reference === null || n(definition.FormReport).DefKey !== reference)
            invalid('Report source differs from the approved Workflow key.');
        const workflowKey = reference ?? invalid('The approved Workflow key is missing.');
        const external = await this.WorkflowVariablesAsync(context, tree, consumer, workflowKey, cancellationToken);
        const metadata = external.GetData(nativeWorkflowSourceJsonTypes.WorkflowMetadata, this.Bindings.Serialization)
            ?? invalid('The Workflow metadata is unavailable.');
        const sourceFields = NativeFormReportPlanCompletionCore.WorkflowFields(metadata.Variables);
        const reportSettings = (() => {
            try {
                return JSON.parse(n(definition.FormReport).Settings ?? '');
            }
            catch {
                return invalid('The Form Report settings are invalid.');
            }
        })();
        if (!Array.isArray(reportSettings.Fields))
            invalid('The Form Report field selection is missing.');
        const selected = reportSettings.Fields;
        const approved = contract.FormReportFieldKeys ?? [];
        if (selected.length !== approved.length || selected.some((field, index) => field.Key !== approved[index]))
            invalid('Report source or selected fields differ from the approved report.');
        const variable = (key) => {
            if (!key.startsWith('v_') && !key.startsWith('vlist_'))
                return null;
            const field = sourceFields.get(key);
            return field === undefined || field === null ? null : field;
        };
        if (typeof reportSettings.SubListID === 'string' && reportSettings.SubListID.length > 0
            && (variable(reportSettings.SubListID) === null || variable(reportSettings.SubListID).Type !== 'list' || variable(reportSettings.SubListID).PropertyId.length !== 0))
            invalid(`Report list '${reportSettings.SubListID}' does not identify a Workflow list variable.`);
        const validateFilters = (conditions) => {
            if (!Array.isArray(conditions))
                return;
            for (const item of conditions)
                if (item !== null && typeof item === 'object') {
                    const condition = item, left = condition.left;
                    if (typeof left === 'string' && (left.startsWith('v_') || left.startsWith('vlist_')) && variable(left) === null)
                        invalid(`Report filter field '${left}' does not identify a Workflow variable.`);
                    validateFilters(condition.conditions);
                }
        };
        validateFilters(reportSettings.Filters);
        for (const field of selected) {
            if (typeof field.Key !== 'string' || !field.Key.startsWith('v_') && !field.Key.startsWith('vlist_'))
                continue;
            const actual = variable(field.Key);
            const property = typeof field.PropName === 'string' ? field.PropName : '';
            if (actual === null || field.ID !== actual.Id || property !== actual.PropertyId || field.Type !== actual.Type)
                invalid(`Report field '${field.Key}' does not identify the approved Workflow variable.`);
        }
    }
    async ListsAsync(context, tree, consumer, references, cancellationToken) {
        const b = this.Bindings, scope = getRequiredApplicationScopeFromToolContext(context), service = b.DataLists(context) ?? invalid('Report source field reads are unavailable.');
        const result = [];
        for (const reference of source(references)) {
            const binding = await this.FindAsync(context, tree, consumer, reference, 'list', cancellationToken);
            if (binding !== null && (!['data-list', 'document-library', 'form-report', 'data-report'].includes(binding.Type) || !nativeApplicationScopeEquals(binding.Scope, scope)))
                invalid('Data Report source must be a saved list-compatible object in the current application.');
            const id = binding?.Id ?? reference, metadata = await service.GetDataListMetadataAsync(id, cancellationToken) ?? invalid(`Report source '${reference ?? ''}' could not be read. Save its binding first.`);
            if (metadata.ListId !== id || metadata.AppId !== scope.AppId || metadata.ListSetId !== scope.ListSetId)
                invalid('Data Report source identity or application scope mismatch.');
            result.push(NativeExternalResource.Create(binding?.Type ?? 'data-list', reference, id, metadata.Title, metadata, nativeDataListMetadataJsonTypes.DataListMetadata, b.Serialization));
        }
        return result;
    }
}
