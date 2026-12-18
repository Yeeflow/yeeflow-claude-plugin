import { getCompleteNativeFormReportContextStateData } from './form-report-native-context.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, buildCompleteNativeFormReportInputSchema, writeCompleteNativeFormReportDefinition, serializeNativeJson, NativeJsonSerializerError, NativeSchemaBuildError, NativeReportNullReferenceError, hashNativeDesignPlanValue, nativeFormReportDefinitionJsonType, validateAllNativeDataListLayouts, compileNativeJsonSchemaRaw, validateCompleteNativeFormReportDefinitionSchema, createCompleteNativeFormReportFields, normalizeCompleteNativeFormReportSystemFields, normalizeCompleteNativeFormReportSourceFields, applyCompleteNativeFormReportMutations, projectCompleteNativeFormReportMutationFields, findCompleteNativeFormReportMutationField, checkCompleteNativeFormReportPrepared, completeNativeFormReportViewProgress, describeCompleteNativeFormReportUpdate, nativeFormReportNotNull as n, nativeFormReportSource as source, validateCompleteNativeFormReportViewFields, completeNativeFormReportViewsForDataListValidation, applyCompleteNativeFormReportDefaultViewDetail, validateCompleteNativeReportViewResult, validateCompleteNativeReportViewResults } from '../core/index.js';
import { resolveFormReportApprovalSource } from './form-report-native-definition.js';
import { validateCompleteNativeFormReportApprovedFields } from './form-report-native-approved-fields.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { loadCompleteNativeReportViewPlans, completeNativeReportViewApplicationCategory } from './report-native-view-plan-load.js';
function matches(error, families, actual) {
    if (error instanceof NativeSchemaBuildError && families.includes('JsonSchemaException'))
        return true;
    if (error instanceof NativeJsonParseError && families.includes('JsonException'))
        return true;
    if (error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError || error instanceof NativeChildRuntimeError) {
        if (families.includes('ArgumentException') && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType))
            return true;
        if (families.includes('JsonException') && ['JsonException', 'JsonReaderException'].includes(error.exceptionType))
            return true;
        if (families.includes('InvalidOperationException') && error.exceptionType === 'ObjectDisposedException')
            return true;
        if (families.some(family => family === error.exceptionType))
            return true;
    }
    return families.some(family => actual(error, family));
}
const message = (error) => error instanceof NativeSchemaBuildError ? error.nativeMessage : error.message;
const mutationInputType = { kind: 'object', name: 'FormReportMutateTool.Input', members: [
        { name: 'name', type: { kind: 'string' } }, { name: 'description', type: { kind: 'string' } }, { name: 'settings', type: { kind: 'json-element' } },
    ] };
const is = (bindings, error, families) => matches(error, families, (value, family) => bindings.exceptionIs(value, family));
const hashDefinition = (bindings, value) => bindings.hashDefinition === undefined ? hashNativeDesignPlanValue(value, nativeFormReportDefinitionJsonType) : bindings.hashDefinition(value);
const hashOperations = (bindings, value) => bindings.hashOperations === undefined ? hashNativeDesignPlanValue(value, { kind: 'json-element' }) : bindings.hashOperations(value);
const viewProgress = (bindings, definition, plans, category) => completeNativeFormReportViewProgress(definition, plans, category, (plan, view, fields, currentCategory) => validateCompleteNativeReportViewResult(plan, view, fields, bindings.ViewResultOperations, currentCategory), error => is(bindings, error, ['ArgumentException']));
/** Original FromText executes before the definition's serialization, including its failure ordering. */
function resultValid(bindings, definition) {
    const schema = compileNativeJsonSchemaRaw(bindings.schemas.resultSchemaJson, bindings.schemas.options);
    const input = new NativeJsonElement(writeCompleteNativeFormReportDefinition(definition), { maxDepth: 224 });
    return schema.evaluateHierarchyText(input.getRawText()).valid;
}
/** Complete PrepareUpdate ExecuteAsync; no definition/settings are accepted from the model. */
export function createCompleteNativeFormReportPrepareUpdate(bindings) {
    return async (signal) => {
        const agent = bindings.accessor.GetRequired(bindings.contextType), state = getCompleteNativeFormReportContextStateData(agent), definition = state.Definition;
        if (!state.IsEditingExisting || definition === null)
            return NativeToolExecutionResult.Reject('formreport_update_baseline_missing', 'Load the existing Form Report before preparing an update.');
        const info = n(definition.FormReport), requirements = agent.RequirementsObject;
        if (info.Id !== requirements.ReportId && requirements.ReportId !== null || info.DefKey !== requirements.WorkflowKey && requirements.WorkflowKey !== null)
            return NativeToolExecutionResult.Reject('formreport_update_target_mismatch', 'The loaded report differs from the trusted update target.');
        if (state.UpdateBaseline === null) {
            if (n(definition.ListInfo).ListId !== info.Id || !resultValid(bindings, definition))
                return NativeToolExecutionResult.Reject('formreport_update_baseline_invalid', 'The loaded Form Report baseline is not a valid complete definition.');
            let plans;
            try {
                plans = await loadCompleteNativeReportViewPlans(bindings.ApprovedViewPlanOperations, signal);
            }
            catch (error) {
                if (is(bindings, error, ['ArgumentException']))
                    return NativeToolExecutionResult.Reject('report_view_plan_invalid', message(error));
                throw error;
            }
            const category = completeNativeReportViewApplicationCategory(plans, () => bindings.ApprovedViewPlanOperations.GetRequiredApplicationScope()), progress = viewProgress(bindings, definition, plans, category);
            await bindings.accessor.UpdateStateAsync(bindings.contextType, current => bindings.asAgentState({ ...getCompleteNativeFormReportContextStateData(current),
                UpdateBaseline: definition, UpdateBaselineHash: hashDefinition(bindings, definition), UpdateOperationsHash: null,
                ApprovedViews: plans, ApprovedViewApplicationCategory: category, CustomViewsPending: progress.Pending, AppliedCustomViewIds: progress.Verified }), signal);
        }
        return NativeToolExecutionResult.Ok(describeCompleteNativeFormReportUpdate(getCompleteNativeFormReportContextStateData(bindings.accessor.GetRequired(bindings.contextType))));
    };
}
/** Complete NormalizeAddedAsync, including required metadata and Source's absence of an older-host NotSupported fallback. */
async function normalizeAdded(bindings, settings, added, workflow) {
    const hashContext = bindings.schemas.snapshot.jsonDomHashContext;
    function* selectedFields() {
        for (const field of n(settings.get('Fields')).asArray())
            if (added.has(n(n(field).get('Key')).getValue('System.String')))
                yield n(field).deepClone();
    }
    const selected = new Obj([
        ['Fields', new Arr([...selectedFields()], undefined, hashContext)], ['SubListID', n(settings.get('SubListID')).deepClone()],
    ], undefined, hashContext);
    normalizeCompleteNativeFormReportSystemFields(selected);
    if ([...n(selected.get('Fields')).asArray()].some(field => n(field).get('IsSystem')?.getValue('System.Boolean') !== true)) {
        normalizeCompleteNativeFormReportSourceFields(selected, workflow.Variables);
    }
    const fields = n(settings.get('Fields')).asArray();
    for (const field of n(selected.get('Fields')).asArray()) {
        const key = n(n(field).get('Key')).getValue('System.String');
        fields.setAt(fields.indexOf(findCompleteNativeFormReportMutationField(fields, key)), n(field).deepClone());
    }
}
async function approvedFields(bindings, agent, settings, signal) {
    // Source CreateBuilder constructs its fixed input Schema before the approved-field helper, even when no frame exists.
    buildCompleteNativeFormReportInputSchema(bindings.schemas.resultSchemaJson, bindings.schemas.snapshot.jsonDomHashContext);
    return validateCompleteNativeFormReportApprovedFields(agent.RequirementsObject.ContextScope, settings, bindings.tenantId, bindings.chatId, bindings.approvedFields, signal);
}
/** Complete Mutate ExecuteAsync: one hash-guarded ordered batch, exact Native field projection, then actual SDK state/readback. */
export function createCompleteNativeFormReportMutate(bindings) {
    return async (operations, signal) => {
        try {
            const agent = bindings.accessor.GetRequired(bindings.contextType);
            checkCompleteNativeFormReportPrepared(getCompleteNativeFormReportContextStateData(agent), value => hashDefinition(bindings, value));
            if (operations.valueKind !== 'Array' || operations.getArrayLength() < 1 || operations.getArrayLength() > 50)
                throw new NativeJsonValueError('ArgumentException', 'Supply 1–50 ordered mutation operations.');
            const key = n(n(getCompleteNativeFormReportContextStateData(agent).Definition).FormReport).DefKey;
            const workflow = await resolveFormReportApprovalSource(bindings, agent.RequirementsObject.ContextScope, agent.RequirementsObject.WorkflowKey ?? key, key, signal);
            const hash = hashOperations(bindings, operations), applied = getCompleteNativeFormReportContextStateData(agent).UpdateOperationsHash;
            if (applied !== null)
                return applied === hash ? NativeToolExecutionResult.Ok(describeCompleteNativeFormReportUpdate(getCompleteNativeFormReportContextStateData(agent)))
                    : NativeToolExecutionResult.Reject('formreport_update_already_mutated', 'Apply every definition change in one batch before delegating views.');
            const original = n(getCompleteNativeFormReportContextStateData(agent).Definition), draftSteps = applyCompleteNativeFormReportMutations(original, operations, bindings.schemas.snapshot.jsonDomHashContext, node => bindings.SerializeDefaultNodeToElement(node));
            let step = draftSteps.next();
            while (!step.done)
                step = draftSteps.next(step.value.kind === 'ParseGuid' ? bindings.parseGuid(step.value.value) : bindings.newGuid());
            const draft = step.value;
            let candidate = draft.Candidate;
            if (draft.Added.size > 0)
                await normalizeAdded(bindings, draft.Settings, draft.Added, workflow);
            const planError = await approvedFields(bindings, agent, draft.Settings, signal);
            if (planError !== null)
                return NativeToolExecutionResult.Reject(planError.code, planError.message, planError.details ?? null);
            const settingsValue = bindings.SerializeDefaultNodeToElement(draft.Settings);
            const input = new NativeJsonElement(serializeNativeJson({ name: n(candidate.FormReport).Name, description: n(candidate.FormReport).Description, settings: settingsValue }, mutationInputType, 'default'));
            const inputSchemaJson = buildCompleteNativeFormReportInputSchema(bindings.schemas.resultSchemaJson, bindings.schemas.snapshot.jsonDomHashContext);
            const validation = validateCompleteNativeFormReportDefinitionSchema(input, 'settings', { ...bindings.schemas, inputSchemaJson, resultSchemaJson: bindings.schemas.resultSchemaJson });
            if (!validation.valid)
                return NativeToolExecutionResult.Reject('formreport_mutation_invalid', 'The modified metadata or settings do not match the Form Report Schema.', { issues: validation.issues });
            if (draft.SettingsChanged) {
                const built = draft.Rebuilt.size === 0 ? original.Fields : createCompleteNativeFormReportFields(settingsValue, original.Fields, () => bindings.nextId(), bindings.schemas.snapshot.jsonDomHashContext, rules => bindings.normalizeRoundedTo(rules), bindings.getNextFieldIndex === undefined ? undefined : (values, storage) => bindings.getNextFieldIndex(values, storage), bindings.createFieldName === undefined ? undefined : (storage, index) => bindings.createFieldName(storage, index));
                const projected = projectCompleteNativeFormReportMutationFields(original.Fields, built, draft.Fields, draft.Changed, draft.Rebuilt);
                await bindings.validateFields(projected, 32, signal);
                candidate = { ...candidate, Fields: projected, FormReport: { ...n(candidate.FormReport), Settings: draft.Settings.toJsonString() } };
            }
            const progress = viewProgress(bindings, candidate, getCompleteNativeFormReportContextStateData(agent).ApprovedViews, getCompleteNativeFormReportContextStateData(agent).ApprovedViewApplicationCategory);
            await bindings.accessor.UpdateStateAsync(bindings.contextType, current => bindings.asAgentState({ ...getCompleteNativeFormReportContextStateData(current),
                Definition: candidate, UpdateOperationsHash: hash, CustomViewsPending: progress.Pending, AppliedCustomViewIds: progress.Verified }), signal);
            return NativeToolExecutionResult.Ok(describeCompleteNativeFormReportUpdate(getCompleteNativeFormReportContextStateData(bindings.accessor.GetRequired(bindings.contextType))));
        }
        catch (error) {
            if (is(bindings, error, ['OperationCanceledException']) && signal?.aborted)
                throw error;
            if (is(bindings, error, ['ArgumentException', 'InvalidOperationException', 'JsonException', 'KeyNotFoundException', 'AIExecutionStateException', 'JsonSchemaException']))
                return NativeToolExecutionResult.Reject('formreport_mutation_invalid', message(error));
            throw error;
        }
    };
}
/** Complete Finalize ExecuteAsync; cross-domain Layout/approved-view contracts stay actual full shared operations. */
export function createCompleteNativeFormReportFinalize(bindings) {
    return async (signal) => {
        const context = bindings.accessor.GetRequired(bindings.contextType);
        let definition = getCompleteNativeFormReportContextStateData(context).Definition;
        if (definition === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Form Report definition has not been initialized.');
        const updating = getCompleteNativeFormReportContextStateData(context).UpdateBaseline !== null;
        if (!getCompleteNativeFormReportContextStateData(context).CustomViewsPending && !updating)
            return NativeToolExecutionResult.Reject('formreport_custom_views_not_pending', 'No custom Form Report view replacement is pending.');
        if (updating) {
            try {
                checkCompleteNativeFormReportPrepared(getCompleteNativeFormReportContextStateData(context), value => hashDefinition(bindings, value));
            }
            catch (error) {
                if (is(bindings, error, ['ArgumentException', 'AIExecutionStateException']))
                    return NativeToolExecutionResult.Reject('formreport_update_baseline_invalid', message(error));
                throw error;
            }
            const settings = n(Node.parse(n(definition.FormReport).Settings, undefined, {}, bindings.schemas.snapshot.jsonDomHashContext)).asObject();
            const planError = await approvedFields(bindings, context, settings, signal);
            if (planError !== null)
                return NativeToolExecutionResult.Reject(planError.code, planError.message, planError.details ?? null);
        }
        const appliedIds = new Set(source(getCompleteNativeFormReportContextStateData(context).AppliedCustomViewIds)), configured = getCompleteNativeFormReportContextStateData(context).ApprovedViews;
        if (getCompleteNativeFormReportContextStateData(context).CustomViewsPending && configured !== null && configured.length > 0) {
            if (configured.some(plan => !source(definition.Views).some(view => n(view).Title === n(plan).Title && appliedIds.has(n(view).LayoutId))))
                return NativeToolExecutionResult.Reject('report_view_configuration_incomplete', 'Apply every approved view configuration before finalizing; unchanged views are retained.');
        }
        else if (getCompleteNativeFormReportContextStateData(context).CustomViewsPending)
            definition = { ...definition, Views: source(definition.Views).filter(view => appliedIds.has(n(view).LayoutId)) };
        try {
            if (definition.Views === null)
                throw new NativeReportNullReferenceError();
            for (const view of definition.Views)
                validateCompleteNativeFormReportViewFields(view, definition.Fields, bindings.getLayoutSettingValidationError === undefined ? undefined : (type, settings) => bindings.getLayoutSettingValidationError(type, settings));
            const views = completeNativeFormReportViewsForDataListValidation(definition.Views, bindings.schemas.snapshot.jsonDomHashContext);
            if (bindings.validateAllLayouts === undefined)
                validateAllNativeDataListLayouts(views, 32);
            else
                bindings.validateAllLayouts(views, 32);
        }
        catch (error) {
            if (updating && is(bindings, error, ['ArgumentException', 'AIExecutionStateException']))
                return NativeToolExecutionResult.Reject('formreport_view_dependency_invalid', message(error));
            throw error;
        }
        const allowViewDetails = n(definition.ListInfo).LayoutView.getProperty('isViewDetail').getBoolean();
        if (!updating)
            definition = { ...definition, Views: applyCompleteNativeFormReportDefaultViewDetail(definition.Views, allowViewDetails, bindings.schemas.snapshot.jsonDomHashContext) };
        try {
            validateCompleteNativeReportViewResults(getCompleteNativeFormReportContextStateData(context).ApprovedViews, definition.Views, definition.Fields, bindings.ViewResultOperations, getCompleteNativeFormReportContextStateData(context).ApprovedViewApplicationCategory);
        }
        catch (error) {
            if (is(bindings, error, ['ArgumentException']))
                return NativeToolExecutionResult.Reject('report_view_configuration_mismatch', message(error));
            throw error;
        }
        if (!resultValid(bindings, definition))
            return NativeToolExecutionResult.Reject('formreport_definition_invalid', 'The completed Form Report does not match the authoritative Schema.');
        const finalDefinition = definition;
        await bindings.accessor.UpdateStateAsync(bindings.contextType, current => bindings.asAgentState({ ...getCompleteNativeFormReportContextStateData(current), Definition: finalDefinition, CustomViewsPending: false }), signal);
        const result = { finalized: true, reportId: n(definition.FormReport).Id, viewCount: n(definition.Views).length };
        return updating ? NativeToolExecutionResult.CompleteAgent('The Form Report update has been validated.', result) : NativeToolExecutionResult.Ok(result);
    };
}
