import { getCompleteNativeFormReportContextStateData } from './form-report-native-context.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, serializeNativeJson, NativeJsonSerializerError, createCompleteNativeReportAttr, createCompleteNativeReportListInfo, NativeReportNullReferenceError, writeCompleteNativeFormReportDefinition, createCompleteNativeFormReportFields, buildCompleteNativeFormReportInputSchema, normalizeCompleteNativeFormReportFilterKeys, normalizeCompleteNativeFormReportNumericRules, normalizeCompleteNativeFormReportSourceFields, normalizeCompleteNativeFormReportSystemFields, validateCompleteNativeFormReportDefinitionSchema, deserializeNativeJson, nativeExternalResourcesJsonType } from '../core/index.js';
import { validateCompleteNativeFormReportApprovedFields } from './form-report-native-approved-fields.js';
import { loadCompleteNativeReportViewPlans, completeNativeReportViewApplicationCategory } from './report-native-view-plan-load.js';
const inputType = { kind: 'object', name: 'FormReportSetDefinitionTool.Input', members: [
        { name: 'name', type: { kind: 'string' } }, { name: 'description', type: { kind: 'string' } }, { name: 'settings', type: { kind: 'json-element' } },
        { name: 'allowViewDetails', type: { kind: 'boolean' } }, { name: 'hasCustomViews', type: { kind: 'boolean' } },
    ] };
const viewType = { kind: 'object', name: 'FormReportSetDefinitionTool.LayoutView', members: [{ name: 'Attr_IsViewDetail', type: { kind: 'boolean' } }] };
const extType = { kind: 'object', name: 'FormReportSetDefinitionTool.Ext1', members: [{ name: 'Url', type: { kind: 'string' } }] };
const reject = (code, message) => ({ accepted: false, rejection: { code, message } });
export async function resolveFormReportApprovalSource(bindings, scope, requirementKey, key, signal) {
    let workflow;
    try {
        const frame = [...scope.Frames].reverse().find(value => value.Kind === 'external-resources' && value.ObjectKey === 'FormReportAgent');
        if (frame) {
            const data = frame.Data === null ? null : deserializeNativeJson(frame.Data.getRawText(), nativeExternalResourcesJsonType, 'context');
            const sources = (data?.Resources ?? []).filter(value => value?.Kind === 'workflow');
            if (sources.length > 1)
                throw new NativeJsonValueError('InvalidOperationException', 'Duplicate Workflow source');
            workflow = sources[0]?.Ref === key ? bindings.readExternalWorkflow(scope) : null;
        }
        else
            workflow = bindings.workflowService === null ? null : await bindings.workflowService.GetWorkflowMetadataAsync(key, signal);
    }
    catch (error) {
        if (error instanceof NativeJsonParseError || error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException'
            || error instanceof NativeJsonValueError && ['InvalidOperationException', 'JsonException'].includes(error.exceptionType)
            || ['NotSupportedException', 'JsonException', 'InvalidOperationException', 'AIBuilderValidationException'].some(family => bindings.exceptionIs(error, family)))
            throw new NativeJsonValueError('ArgumentException', 'The Approval Workflow source could not be verified.');
        throw error;
    }
    if (requirementKey === null || trimBuilderWhitespace(requirementKey) !== key || workflow === null || workflow.Key !== key || workflow.WorkflowType !== 2)
        throw new NativeJsonValueError('ArgumentException', 'The report source must be the referenced Approval Workflow.');
    if (!workflow.Published)
        throw new NativeJsonValueError('ArgumentException', 'The Approval Workflow source has no confirmed published definition.');
    return workflow;
}
function argument(error, exceptionIs) {
    return error instanceof NativeJsonValueError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType)
        || exceptionIs(error, 'ArgumentException');
}
/** LINQ SingleOrDefault preserves duplicate and null-element failures outside the settings-validation catch. */
function single(items, predicate) {
    let found = null;
    for (const item of items ?? []) {
        if (item === null)
            throw new NativeReportNullReferenceError();
        if (!predicate(item))
            continue;
        if (found !== null)
            throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains more than one matching element');
        found = item;
    }
    return found;
}
/** Complete original CreateBuilder/Handler.ExecuteAsync business chain. BuildInputSchema runs at builder creation.
 * The caller wraps this handler with the shared Tool factory/result contracts; no local SDK, serializer or save route exists.
 */
export function createCompleteNativeFormReportSetDefinition(bindings) {
    const inputSchemaJson = buildCompleteNativeFormReportInputSchema(bindings.schemas.resultSchemaJson, bindings.schemas.snapshot.jsonDomHashContext);
    const schemas = { ...bindings.schemas, inputSchemaJson, resultSchemaJson: bindings.schemas.resultSchemaJson };
    const isArgument = (error) => argument(error, (value, family) => bindings.exceptionIs(value, family));
    return async function execute(name, description, settings, allowViewDetails = null, hasCustomViews = false, signal) {
        if (settings.valueKind !== 'Object')
            return reject('formreport_definition_invalid', 'Form Report settings must be an object.');
        const current = bindings.accessor.GetRequired(bindings.contextType), requirements = current.RequirementsObject, state = getCompleteNativeFormReportContextStateData(current);
        if (state.IsEditingExisting || requirements.Operation !== null && ordinalIgnoreCaseKey(requirements.Operation) === ordinalIgnoreCaseKey('update'))
            return reject('formreport_update_requires_mutation', 'Load and prepare the existing report, then use formreport_mutate; do not resubmit the complete settings.');
        let approvedViews;
        try {
            approvedViews = await loadCompleteNativeReportViewPlans(bindings.ApprovedViewPlanOperations, signal);
        }
        catch (error) {
            if (isArgument(error))
                return reject('report_view_plan_invalid', error.message);
            throw error;
        }
        if (approvedViews !== null && approvedViews.length > 0)
            hasCustomViews = true;
        const definitionKey = requirements.WorkflowKey === null ? null : trimBuilderWhitespace(requirements.WorkflowKey);
        if (definitionKey === null || isBuilderWhitespace(definitionKey))
            return reject('workflow_key_required', 'The authoritative Workflow key is required to build a Form Report definition.');
        if (state.Definition !== null)
            return reject('formreport_definition_already_set', 'The Form Report definition has already been set for this task.');
        let resolvedAllowViewDetails = allowViewDetails ?? true;
        const detail = single(single(approvedViews, view => view.IsDefault)?.Settings ?? null, setting => setting.Path === 'LayoutView/Attr_IsViewDetail')?.Value;
        if (detail?.valueKind === 'True' || detail?.valueKind === 'False')
            resolvedAllowViewDetails = detail.getBoolean();
        try {
            const normalized = NativeJsonDomNode.parse(settings.getRawText(), undefined, {}, schemas.snapshot.jsonDomHashContext).asObject();
            normalizeCompleteNativeFormReportSystemFields(normalized);
            const keys = normalizeCompleteNativeFormReportFilterKeys(normalized);
            let step = keys.next();
            while (!step.done)
                step = keys.next(step.value.kind === 'ParseGuid' ? bindings.parseGuid(step.value.value) : bindings.newGuid());
            const workflow = await resolveFormReportApprovalSource(bindings, requirements.ContextScope, requirements.WorkflowKey, definitionKey, signal);
            normalizeCompleteNativeFormReportSourceFields(normalized, workflow.Variables);
            normalizeCompleteNativeFormReportNumericRules(normalized, rules => bindings.normalizeRoundedTo(rules));
            settings = new NativeJsonElement(normalized.toJsonString('context'), { maxDepth: 224 });
            const invalid = await validateCompleteNativeFormReportApprovedFields(requirements.ContextScope, normalized, bindings.tenantId, bindings.chatId, bindings.approvedFields, signal);
            if (invalid !== null)
                return { accepted: false, rejection: invalid };
        }
        catch (error) {
            if (isArgument(error) || error instanceof NativeJsonParseError || error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException'
                || error instanceof NativeChildRuntimeError && error.exceptionType === 'InvalidDataException'
                || bindings.exceptionIs(error, 'InvalidDataException') || bindings.exceptionIs(error, 'JsonException'))
                return reject('formreport_definition_invalid', error.message);
            throw error;
        }
        const input = new NativeJsonElement(serializeNativeJson({ name, description, settings, allowViewDetails: resolvedAllowViewDetails, hasCustomViews }, inputType, 'default'));
        const validation = validateCompleteNativeFormReportDefinitionSchema(input, 'settings', schemas);
        if (!validation.valid)
            return { accepted: false, rejection: { code: validation.code, message: validation.message, details: { issues: validation.issues } } };
        const definitionId = bindings.nextId();
        let fields;
        try {
            fields = createCompleteNativeFormReportFields(settings, null, () => bindings.nextId(), schemas.snapshot.jsonDomHashContext, rules => bindings.normalizeRoundedTo(rules), bindings.getNextFieldIndex?.bind(bindings), bindings.createFieldName?.bind(bindings));
            await bindings.validateFields(fields, 32, signal);
        }
        catch (error) {
            if (isArgument(error) || bindings.exceptionIs(error, 'AIExecutionStateException') || bindings.exceptionIs(error, 'JsonException')
                || error instanceof NativeJsonParseError || error instanceof NativeJsonSerializerError && ['JsonException', 'JsonReaderException'].includes(error.exceptionType))
                return reject('formreport_definition_invalid', `The generated backing fields are invalid: ${error.message}`);
            throw error;
        }
        const listInfo = createCompleteNativeReportListInfo(definitionId, name, description, 32, resolvedAllowViewDetails);
        const views = hasCustomViews ? [] : [{ AdditionalProperties: new Map(), LayoutId: bindings.nextId(), Type: 0, Title: 'All Items',
                LayoutView: new NativeJsonElement(serializeNativeJson({ Attr_IsViewDetail: resolvedAllowViewDetails }, viewType, 'default')),
                Ext1: new NativeJsonElement(serializeNativeJson({ Url: 'all-items' }, extType, 'default')), IsDefault: true, IsItemPerm: false,
                Read: new NativeJsonElement(serializeNativeJson([], { kind: 'array', element: { kind: 'object', name: 'System.Object', members: [] } }, 'default')), Ext2: null, Ext3: null }];
        const definition = { ListInfo: listInfo, Fields: fields, Views: views,
            FormReport: { Id: definitionId, DefKey: definitionKey, Name: trimBuilderWhitespace(name), Description: trimBuilderWhitespace(description),
                Attr: createCompleteNativeReportAttr(resolvedAllowViewDetails, true), Settings: settings.getRawText() } };
        const serialized = new NativeJsonElement(writeCompleteNativeFormReportDefinition(definition), { maxDepth: 224 });
        const resultValidation = validateCompleteNativeFormReportDefinitionSchema(serialized, 'definition', schemas, hasCustomViews);
        if (!resultValidation.valid)
            return { accepted: false, rejection: { code: resultValidation.code, message: resultValidation.message, details: { issues: resultValidation.issues } } };
        await bindings.accessor.UpdateStateAsync(bindings.contextType, actual => bindings.asAgentState({ ...getCompleteNativeFormReportContextStateData(actual), Definition: definition,
            CustomViewsPending: hasCustomViews, AppliedCustomViewIds: [], ApprovedViews: approvedViews,
            ApprovedViewApplicationCategory: completeNativeReportViewApplicationCategory(approvedViews, () => bindings.ApprovedViewPlanOperations.GetRequiredApplicationScope()) }), signal);
        return { accepted: true, content: { configured: true, customViewsPending: hasCustomViews } };
    };
}
