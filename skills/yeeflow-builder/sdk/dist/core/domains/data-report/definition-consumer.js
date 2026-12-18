import { canonicalJson, int64, deepFreeze } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema } from '../../json-schema.js';
import { validateCompleteDataReportGraph, validateDataReportSourceSuccessors } from './graph.js';
import { layoutCompleteDataReportGraph } from './layout.js';
import { prepareCompleteDataReportSchedule } from './schedule.js';
import { createCompleteDataReportFields, createReportListInfo, validateCompleteDataReportBackingFields } from '../report/backing-list.js';
import { DataReportValidationError } from './errors.js';
const reject = (code, message) => ({ valid: false, code, message });
const message = (error) => error instanceof Error ? error.message : String(error);
/** Complete SetDefinition/Finalize consumer. Every validator is supplied by the trusted runtime; none defaults to approval. */
export async function buildCompleteDataReportDefinition(input, context, fromDraft = false, prepareViews = false) {
    const { state } = context, existing = state.definition;
    if (context.useDraftWorkflow && !fromDraft)
        return reject('datareport_finalize_required', 'New tasks must prepare a graph draft and use datareport_finalize without resubmitting the complete payload.');
    if (state.draft) {
        if (!fromDraft)
            return reject('datareport_finalize_required', 'Use datareport_finalize with no arguments to build the stored draft.');
        if (canonicalJson(input.resource) !== canonicalJson(state.draft.resource))
            return reject('datareport_draft_frozen', 'The graph is already registered. Finalize the stored draft; do not resubmit or rewrite Resource.');
        if (state.draft.operations.some(operation => operation.appliedContentHash == null))
            return reject('datareport_draft_incomplete', 'Complete all registered filter/formula operations before finalizing.');
    }
    if (existing && !state.isEditingExisting)
        return reject('datareport_definition_already_set', 'The Data Report definition has already been set for this task.');
    if (context.operation !== undefined && !['create', 'update'].includes(context.operation))
        return reject('invalid_datareport_operation', 'DataReportAgent operation must be create or update.');
    if (context.operation === 'update' && (!existing || !state.isEditingExisting))
        return reject('datareport_load_required', 'Call datareport_load with the trusted reportId before updating a Data Report.');
    if (context.operation === 'create' && existing)
        return reject('datareport_id_forbidden_on_create', 'A create operation cannot reuse an existing Data Report definition.');
    if (!input.resource || typeof input.resource !== 'object' || Array.isArray(input.resource))
        return reject('datareport_resource_invalid', 'Data Report Resource must be an object, not a serialized JSON string.');
    const schedule = await prepareCompleteDataReportSchedule(input.schedule, context.runContext, context.scheduleInputSchema, context.resolveTimeZone, fromDraft ? state.draft?.metadataTimeZone : existing?.datareport.Schedules.TimeZone);
    if (!schedule.valid)
        return reject('datareport_schedule_invalid', schedule.error);
    let layout, resolved;
    try {
        layout = layoutCompleteDataReportGraph(input.resource, existing?.datareport.Resource);
        if (fromDraft)
            validateDataReportSourceSuccessors(layout.resource);
        resolved = validateCompleteDataReportGraph(layout.resource, context.resources, state.draft?.sourceConditionFields);
        context.validation.authoredOperands(layout.resource, existing?.datareport.Resource);
    }
    catch (error) {
        if (!(error instanceof DataReportValidationError || error instanceof SyntaxError))
            context.onUnexpectedFailure(error, 'datareport_resource');
        return reject('datareport_resource_invalid', message(error));
    }
    const reportId = existing?.listInfo.ListID ?? context.nextId();
    const fields = createCompleteDataReportFields(context.nextId, resolved.outputFields, existing?.fields);
    try {
        validateCompleteDataReportBackingFields(fields, resolved.outputFields, !existing);
        await context.validation.fields(fields, 64);
    }
    catch (error) {
        if (!(error instanceof DataReportValidationError || error instanceof SyntaxError))
            context.onUnexpectedFailure(error, 'datareport_fields');
        return reject('datareport_definition_invalid', 'The generated backing fields are invalid: ' + message(error));
    }
    const views = existing?.views ?? [{ LayoutID: int64(context.nextId()), Type: 0, Title: 'All Items', LayoutView: {}, Ext1: { Url: 'all-items' }, IsDefault: true, IsItemPerm: false, Read: [] }];
    try {
        if (!prepareViews)
            for (const view of views)
                context.validation.viewFields(view, fields);
    }
    catch (error) {
        if (!(error instanceof DataReportValidationError))
            context.onUnexpectedFailure(error, 'datareport_view');
        return reject('datareport_definition_invalid', 'A Data Report view has an invalid backing List field binding: ' + message(error));
    }
    let definition = { listInfo: createReportListInfo(reportId, input.name, input.description, 64, true, existing?.listInfo),
        fields, views: structuredClone(views), datareport: { ID: reportId, Name: input.name.trim(), Description: input.description.trim(), Status: 1,
            Attr: { isExport: true }, Schedules: schedule.schedules, ScheduleTimes: schedule.scheduleTimes, Resource: JSON.stringify(layout.resource) } };
    if (context.isDesignerDraft && existing) {
        definition = { ...definition, listInfo: structuredClone(existing.listInfo), datareport: { ...structuredClone(existing.datareport), Resource: definition.datareport.Resource } };
        context.validation.designerMetadata(existing, definition);
    }
    const resultSchema = JSON.parse(requireFixedResource(context.resources, 'schemas/datareport/schema.json', 'Schema').content);
    const validation = compileJsonSchema(resultSchema).evaluate(definition);
    if (!validation.valid)
        return { valid: false, code: 'datareport_definition_invalid', message: 'The generated Data Report result does not match the authoritative Schema.', issues: validation.issues };
    return deepFreeze({ valid: true, definition, ...(state.draft ? { finalizedDraftId: state.draft.draftId } : {}), configured: true, reportId,
        outputFieldCount: resolved.outputFields.length, layoutPreserved: layout.preservedExistingPositions });
}
