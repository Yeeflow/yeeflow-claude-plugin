import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonSerializerError, readNativeDataListLayoutDefinition, readCompleteNativeFormReportLayoutContinuation, nativeFormReportLayoutIntentJsonType, completeNativeReportViewChildRequirement, normalizeCompleteNativeFormReportRequirement, nativeListObject as n, nativeListEnumerable as source, nativeFormReportSource as arraySource, nativeFormReportSingle as single } from '../core/index.js';
import { getCompleteNativeFormReportDataListDefinition, getCompleteNativeFormReportContextStateData } from './form-report-native-context.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeChildArtifactIntegrator } from './native-child-artifact-integrator.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
function matches(error, family, actual) {
    if (family === 'JsonException' && error instanceof NativeJsonParseError)
        return true;
    if (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError) {
        if (error.exceptionType === family || family === 'JsonException' && error.exceptionType === 'JsonReaderException'
            || family === 'ArgumentException' && ['ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType))
            return true;
    }
    return actual(error, family);
}
function first(values, predicate) { for (const value of values)
    if (predicate(value))
        return value; return null; }
/** Full original Handler.ExecuteAsync, including every approved-plan branch and original rejection boundary. */
export function createCompleteNativeFormReportLayoutDelegation(bindings) {
    return async (operation, requirement, type = null, title = null, layoutId = null, isDefault = null, isItemPerm = null, cancellationToken) => {
        if (operation !== 'create' && operation !== 'update')
            return NativeToolExecutionResult.Reject('invalid_layout_operation', 'operation must be create or update.');
        if (requirement === null || isBuilderWhitespace(requirement))
            return NativeToolExecutionResult.Reject('formreport_view_details_required', 'View requirement is required.');
        const reportContext = bindings.AgentContext.GetRequired(bindings.ContextType);
        if (!getCompleteNativeFormReportContextStateData(reportContext).CustomViewsPending)
            return NativeToolExecutionResult.Reject('formreport_custom_views_not_pending', 'Initialize the Form Report with hasCustomViews true before delegating views.');
        const definition = getCompleteNativeFormReportDataListDefinition(reportContext, bindings.NodeSerialization, bindings.JsonDomHashContext);
        const configured = getCompleteNativeFormReportContextStateData(reportContext).ApprovedViews;
        if (configured !== null && configured.length > 0) {
            const targetTitle = title ?? first(source(definition.Layouts), view => layoutId === null ? n(view).IsDefault : n(view).LayoutId === layoutId)?.Title ?? null;
            const approved = single(configured, view => n(view).Title === targetTitle);
            if (approved === null || type !== null && type !== approved.Type || layoutId !== null && layoutId !== approved.LayoutId)
                return NativeToolExecutionResult.Reject('report_view_configuration_mismatch', 'The view target must match the approved view configuration.');
            type = approved.Type;
            isDefault = approved.IsDefault;
            isItemPerm = approved.IsItemPerm;
            title = approved.Title;
            if (approved.LayoutId !== null)
                operation = 'update';
            layoutId = approved.LayoutId;
            requirement = completeNativeReportViewChildRequirement(approved)
                + '\nForm Report Tool applies LayoutView/Attr_IsViewDetail after accepting the layout artifact. Do not submit that property to list_layout_configure or classify the approved record-detail setting as unsupported.';
            if (n(definition.Layouts).length === 0 && !approved.IsDefault)
                return NativeToolExecutionResult.Reject('formreport_default_view_first', 'Create the approved unrestricted default view before other views.', { view: single(configured, view => n(view).IsDefault) });
        }
        const normalizedId = normalizeCompleteNativeFormReportRequirement(layoutId), normalizedTitle = normalizeCompleteNativeFormReportRequirement(title);
        if (operation === 'create') {
            if (normalizedId !== null)
                return NativeToolExecutionResult.Reject('layout_id_forbidden_on_create', 'layoutId is generated for a new view.');
            if (type === null || normalizedTitle === null || isDefault === null)
                return NativeToolExecutionResult.Reject('layout_create_details_required', 'Creating a view requires type, title, and isDefault.');
        }
        else {
            if (normalizedId === null && isDefault !== true)
                return NativeToolExecutionResult.Reject('layout_update_target_required', 'Updating a view requires layoutId unless the current default is targeted.');
            if (normalizedId !== null && first(source(definition.Layouts), view => n(view).LayoutId === normalizedId) === null)
                return NativeToolExecutionResult.Reject('layout_not_found', `Form Report view '${normalizedId}' was not found.`);
        }
        const viewTitle = normalizedTitle ?? first(source(definition.Layouts), view => normalizedId === null ? n(view).IsDefault : n(view).LayoutId === normalizedId)?.Title ?? null;
        if (viewTitle === null)
            return NativeToolExecutionResult.Reject('layout_update_target_required', 'The current default view was not found; create a new view instead.');
        let approvedView = null, item = null;
        const frames = arraySource(n(n(reportContext.RequirementsObject).ContextScope).Frames);
        for (let index = frames.length - 1; index >= 0; index--)
            if (n(frames[index]).Kind === 'approved-design-plan') {
                item = frames[index];
                break;
            }
        const frame = item === null ? null : bindings.ReadPlanFrameData(item);
        if (frame !== null) {
            if (bindings.DesignPlans === null)
                return NativeToolExecutionResult.Reject('approved_formreport_plan_unavailable', 'The approved Form Report plan store is unavailable.');
            const tree = await bindings.DesignPlans.GetAsync(bindings.Task.TenantId, n(frame.PlanRef).RevisionId, cancellationToken);
            if (tree === null || bindings.Task.ChatId === null || n(tree.Revision).ChatId !== bindings.Task.ChatId)
                return NativeToolExecutionResult.Reject('approved_formreport_plan_invalid', 'The approved Form Report plan scope differs from execution context.');
            let node;
            try {
                node = bindings.Resolve(tree, frame.PlanRef);
            }
            catch (error) {
                if (matches(error, 'InvalidDataException', (error, family) => bindings.ExceptionIs(error, family)))
                    return NativeToolExecutionResult.Reject('approved_formreport_plan_invalid', error.message);
                throw error;
            }
            const approvedViews = n(n(node).Contract).FormReportViews;
            if (approvedViews !== null) {
                approvedView = single(approvedViews, view => n(view).Title === viewTitle);
                if (approvedView === null || type !== null && type !== approvedView.Type)
                    return NativeToolExecutionResult.Reject('approved_formreport_view_mismatch', 'View title and Type must match the approved Form Report plan.');
            }
        }
        let requiredImageFieldName = null;
        if (approvedView !== null && approvedView.ImageFieldKey !== null) {
            const imageKey = approvedView.ImageFieldKey, imageField = single(source(definition.Fields), field => n(field).InternalName === imageKey);
            if (imageField?.Type !== 'icon-upload')
                return NativeToolExecutionResult.Reject('approved_formreport_image_field_missing', `The approved News image source '${imageKey}' is not an icon-upload field in the backing List.`);
            requiredImageFieldName = imageField.FieldName;
        }
        // Select's source guard occurs at construction; element dereferences remain lazy during SerializeToElement.
        const selected = source(definition.Fields);
        function* fields() { for (const item of selected) {
            const field = n(item);
            yield { sourceKey: field.InternalName, fieldName: field.FieldName, fieldType: field.Type };
        } }
        const intent = bindings.SerializeContextToElement({ operation, requirement: trimBuilderWhitespace(requirement), type, title: normalizedTitle,
            layoutId: normalizedId, isDefault, isItemPerm, reportFields: fields(), requiredImageFieldName }, nativeFormReportLayoutIntentJsonType);
        const sequence = await createNativeChildAgentSequence(bindings.GetChildFactoryContext(), [nativeChildAgentRequest({ AgentType: 'ListLayoutAgent',
                DisplayTitle: normalizedTitle ?? 'Update Form Report view', TargetObjectKey: normalizedId, UserMessage: intent.getRawText() })], cancellationToken);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, bindings.MaterializeContinuationState({ TargetLayoutId: normalizedId,
            ApprovedTitle: viewTitle, ApprovedType: approvedView?.Type ?? null, RequiredImageFieldName: requiredImageFieldName }), bindings.StorageSerializer);
    };
}
/** Entire original ValidateApprovedArtifact; only the original JsonException family converts invalid JSON to a mismatch. */
export function validateCompleteNativeFormReportApprovedLayoutArtifact(content, title, type, requiredImageFieldName, exceptionIs) {
    let view;
    try {
        view = readNativeDataListLayoutDefinition(content);
    }
    catch (error) {
        if (!matches(error, 'JsonException', exceptionIs))
            throw error;
        view = null;
    }
    if (view === null || view.Type !== type || view.Title !== title)
        return NativeToolExecutionResult.Reject('approved_formreport_view_mismatch', 'The delegated view does not preserve the approved title and Type.');
    if (requiredImageFieldName !== null) {
        if (view.LayoutView.valueKind !== 'Object')
            return NativeToolExecutionResult.Reject('approved_formreport_image_field_missing', `The News view must bind ImageField to backing FieldName '${requiredImageFieldName}'.`);
        const image = view.LayoutView.tryGetProperty('ImageField');
        if (image === undefined || image.valueKind !== 'String' || image.getString() !== requiredImageFieldName)
            return NativeToolExecutionResult.Reject('approved_formreport_image_field_missing', `The News view must bind ImageField to backing FieldName '${requiredImageFieldName}'.`);
    }
    return null;
}
/** Full continuation body over the same original captured AgentContext accessor and whole actual resumed SDK objects. */
export class NativeFormReportLayoutContinuation {
    bindings;
    constructor(bindings) {
        this.bindings = bindings;
    }
    async ResumeAsync(context, cancellationToken) {
        const state = readCompleteNativeFormReportLayoutContinuation(this.bindings.GetContinuationState(context).getRawText());
        if (state === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'Form Report view delegation continuation is invalid.');
        if (n(this.bindings.GetChildResults(context)).length !== 1)
            throw new NativeChildRuntimeError('InvalidDataException', 'Form Report view delegation must receive exactly one child result.');
        const child = n(n(this.bindings.GetChildResults(context))[0]);
        if (!child.IsSuccessful || child.Artifact === null)
            return NativeToolExecutionResult.Reject('delegated_agent_failed', child.ErrorMessage ?? 'ListLayoutAgent did not produce a completed view.');
        if (state.ApprovedType !== null) {
            const mismatch = validateCompleteNativeFormReportApprovedLayoutArtifact(child.Artifact.Content, state.ApprovedTitle, state.ApprovedType, state.RequiredImageFieldName, (error, family) => this.bindings.ExceptionIs(error, family));
            if (mismatch !== null)
                return mismatch;
        }
        let applied;
        try {
            applied = await this.bindings.GetDefaultIntegrator().ApplyArtifactAsync(this.bindings.AgentContext, child.Artifact, state.TargetLayoutId, cancellationToken);
        }
        catch (error) {
            if (matches(error, 'ArgumentException', (error, family) => this.bindings.ExceptionIs(error, family)))
                return NativeToolExecutionResult.Reject('report_view_configuration_mismatch', error.message);
            throw error;
        }
        return NativeToolExecutionResult.Ok({ delegated: true, applied: true, layoutId: applied.TargetKey });
    }
}
