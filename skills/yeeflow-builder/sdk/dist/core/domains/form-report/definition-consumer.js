import { deepFreeze, int64 } from '../../../contracts/values.js';
import { compileJsonSchema } from '../../json-schema.js';
import { createCompleteFormReportFields, createReportListInfo } from '../report/backing-list.js';
import { normalizeFormReportSystemSettings, normalizeFormReportSourceSettings, normalizeFormReportFilterKeys } from './settings.js';
import { FormReportValidationError } from './errors.js';
import { validateCompleteNativeFormReportDefinitionSchema } from './native-schema-validation.js';
const reject = (code, message) => ({ valid: false, code, message });
const errorMessage = (error) => error instanceof Error ? error.message : String(error);
export function buildCompleteFormReportInputSchema(resultSchema) {
    const root = resultSchema && typeof resultSchema === 'object' && !Array.isArray(resultSchema) ? resultSchema : undefined;
    const definitions = root?.$defs;
    if (!definitions?.formReportSettings)
        throw new Error("Form Report Schema 'schemas/workflow/formreport/schema.json' must define $defs.formReportSettings.");
    const schema = { type: 'object', additionalProperties: false, required: ['name', 'description', 'settings'],
        properties: { name: { type: 'string', minLength: 1, pattern: '\\S', description: 'Confirmed Form Report display name.' },
            description: { type: 'string', description: 'Confirmed Form Report description. Use an empty string when none was requested.' },
            settings: structuredClone(definitions.formReportSettings), allowViewDetails: { type: 'boolean', default: true, description: 'Whether clicking a record in the default report view opens its details.' },
            hasCustomViews: { type: 'boolean', default: false, description: 'True when any approved view needs configuration, including sorting, columns, filters, access or type-specific settings on the standard/default view.' } },
        $defs: structuredClone(definitions) };
    const visit = (node) => {
        if (node && typeof node === 'object' && !Array.isArray(node)) {
            const properties = node.properties;
            if (properties && typeof properties === 'object' && !Array.isArray(properties) && properties.key && typeof properties.key === 'object' && !Array.isArray(properties.key) && Object.hasOwn(properties, 'pre') && Object.hasOwn(properties, 'op')) {
                properties.key.description = 'Tool-owned condition UUID. Omit for new conditions; preserve a loaded key on update. The Tool generates missing IDs and normalizes UUID formatting.';
                if (Array.isArray(node.required))
                    node.required = node.required.filter(v => v !== 'key');
            }
            for (const child of Object.values(node))
                visit(child);
        }
        else if (Array.isArray(node))
            for (const child of node)
                visit(child);
    };
    visit(schema);
    return schema;
}
/** Consumes fixed Tool/result Schemas and trusted source/approved-plan services supplied by the runtime. */
export async function buildCompleteFormReportDefinition(input, context) {
    if (!input.settings || typeof input.settings !== 'object' || Array.isArray(input.settings))
        return reject('formreport_definition_invalid', 'Form Report settings must be an object.');
    if (context.isEditingExisting || context.operation?.toLowerCase() === 'update')
        return reject('formreport_update_requires_mutation', 'Load and prepare the existing report, then use formreport_mutate; do not resubmit the complete settings.');
    let approvedViews;
    try {
        approvedViews = await context.loadApprovedViews();
    }
    catch (error) {
        if (!(error instanceof FormReportValidationError))
            context.onUnexpectedFailure(error, 'report_view_plan');
        return reject('report_view_plan_invalid', errorMessage(error));
    }
    const hasCustomViews = (approvedViews?.length ?? 0) > 0 || input.hasCustomViews === true, key = context.workflowKey?.trim();
    if (!key)
        return reject('workflow_key_required', 'The authoritative Workflow key is required to build a Form Report definition.');
    if (context.definition)
        return reject('formreport_definition_already_set', 'The Form Report definition has already been set for this task.');
    let allowViewDetails = input.allowViewDetails ?? true;
    const defaults = approvedViews?.filter(v => v.isDefault) ?? [];
    if (defaults.length > 1)
        throw new Error('Sequence contains more than one matching element');
    const policy = defaults[0]?.settings?.filter(s => s.path === 'LayoutView/Attr_IsViewDetail') ?? [];
    if (policy.length > 1)
        throw new Error('Sequence contains more than one matching element');
    if (typeof policy[0]?.value === 'boolean')
        allowViewDetails = policy[0].value;
    let settings;
    try {
        const normalized = normalizeFormReportFilterKeys(normalizeFormReportSystemSettings(input.settings), context.nextGuid);
        if (context.sourceWorkflow && (context.sourceWorkflow.key !== key || context.sourceWorkflow.workflowType !== 2))
            throw new FormReportValidationError('The supplied source variables belong to another Workflow.');
        settings = normalizeFormReportSourceSettings(normalized, context.sourceWorkflow?.variables);
        const approved = await context.validateApprovedFields(settings);
        if (approved)
            return approved;
    }
    catch (error) {
        if (!(error instanceof FormReportValidationError))
            context.onUnexpectedFailure(error, 'formreport_settings');
        return reject('formreport_definition_invalid', errorMessage(error));
    }
    const schemaOptions = context.schemaReferences ? { references: context.schemaReferences } : {};
    const schemaInput = { name: input.name, description: input.description, settings, allowViewDetails, hasCustomViews };
    if (context.nativeSchemas) {
        const validation = validateCompleteNativeFormReportDefinitionSchema(context.nativeSchemas.serialize(schemaInput, 'default'), 'settings', context.nativeSchemas);
        if (!validation.valid)
            return { ...validation, issues: validation.issues };
    }
    else {
        const validation = compileJsonSchema(context.inputSchema, schemaOptions).evaluate(schemaInput);
        if (!validation.valid)
            return { valid: false, code: 'formreport_definition_invalid', message: 'Form Report settings do not match the authoritative Schema.', issues: validation.issues };
    }
    const id = context.nextId();
    let fields;
    try {
        fields = createCompleteFormReportFields(context.nextId, settings);
        await context.validateFields(fields, 32);
    }
    catch (error) {
        if (!(error instanceof FormReportValidationError || error instanceof SyntaxError))
            context.onUnexpectedFailure(error, 'formreport_fields');
        return reject('formreport_definition_invalid', 'The generated backing fields are invalid: ' + errorMessage(error));
    }
    const definition = {
        listInfo: createReportListInfo(id, input.name, input.description, 32, allowViewDetails), fields,
        views: hasCustomViews ? [] : [{ LayoutID: int64(context.nextId()), Type: 0, Title: 'All Items', LayoutView: { Attr_IsViewDetail: allowViewDetails }, Ext1: { Url: 'all-items' }, IsDefault: true, IsItemPerm: false, Read: [] }],
        formreport: { ID: id, DefKey: key, Name: input.name.trim(), Description: input.description.trim(), Attr: JSON.stringify({ isViewDetail: allowViewDetails, isExport: true }), Settings: JSON.stringify(settings) }
    };
    if (context.nativeSchemas) {
        const validation = validateCompleteNativeFormReportDefinitionSchema(context.nativeSchemas.serialize(definition, 'context'), 'definition', context.nativeSchemas, hasCustomViews);
        if (!validation.valid)
            return { ...validation, issues: validation.issues };
    }
    else {
        const resultValidation = compileJsonSchema(context.resultSchema, schemaOptions).evaluate(definition);
        if (!hasCustomViews && !resultValidation.valid)
            return { valid: false, code: 'formreport_definition_invalid', message: 'The generated Form Report result does not match the authoritative Schema.', issues: resultValidation.issues };
    }
    return deepFreeze({ valid: true, definition, customViewsPending: hasCustomViews, appliedCustomViewIds: [],
        ...(approvedViews ? { approvedViews: structuredClone(approvedViews) } : {}), ...(context.approvedViewApplicationCategory !== undefined ? { approvedViewApplicationCategory: context.approvedViewApplicationCategory } : {}) });
}
/** Native schema consumption is explicit; callers cannot omit snapshot/culture bindings through this entry. */
export function buildCompleteFormReportDefinitionWithNativeSchema(input, context, schemas) {
    return buildCompleteFormReportDefinition(input, { ...context, nativeSchemas: schemas });
}
