import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeReportNullReferenceError } from '../report/native-backing-list.js';
export function nativeFormReportNotNull(value) { if (value === null)
    throw new NativeReportNullReferenceError(); return value; }
export function nativeFormReportSource(value) {
    if (value === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", undefined, 'source');
    return value;
}
export function nativeFormReportSingle(values, predicate, required = false) {
    let found = null, hasMatch = false;
    for (const value of values)
        if (predicate(value)) {
            if (hasMatch)
                throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains more than one matching element');
            found = value;
            hasMatch = true;
        }
    if (!hasMatch && required)
        throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains no matching element');
    return found;
}
/** Full original ViewProgress; shared ReportViewPlanSupport.ValidateResult receives complete original records. */
export function completeNativeFormReportViewProgress(definition, plans, category, validateResult, exceptionIs) {
    const verified = [];
    let pending = false;
    for (const plan of plans ?? []) {
        const view = nativeFormReportSingle(nativeFormReportSource(definition.Views), item => nativeFormReportNotNull(item).Title === nativeFormReportNotNull(plan).Title);
        if (view === null) {
            pending = true;
            continue;
        }
        try {
            validateResult(nativeFormReportNotNull(plan), view, definition.Fields, category);
            verified.push(view.LayoutId);
        }
        catch (error) {
            if (exceptionIs(error, 'ArgumentException'))
                pending = true;
            else
                throw error;
        }
    }
    return { Pending: pending, Verified: verified };
}
/** Original Hash uses complete typed baseline and the unique DesignPlanValidator.Hash options/serializer supplied by code. */
export function checkCompleteNativeFormReportPrepared(state, hashDefinition) {
    if (!state.IsEditingExisting || state.Definition === null || state.UpdateBaseline === null)
        throw new NativeJsonValueError('ArgumentException', 'Call formreport_prepare_update after loading the existing report.');
    if (state.UpdateBaselineHash !== hashDefinition(state.UpdateBaseline))
        throw new NativeChildRuntimeError('AIExecutionStateException', 'The prepared Form Report baseline changed; reload before editing.', 'AI_EXECUTION_INVALID_STATE');
}
/** Complete Describe projection; settings retain original default64 JsonDocument strict property/string reads. */
export function describeCompleteNativeFormReportUpdate(state) {
    const definition = nativeFormReportNotNull(state.Definition), info = nativeFormReportNotNull(definition.FormReport), settings = new NativeJsonElement(info.Settings);
    return { prepared: true, reportId: info.Id, name: info.Name, description: info.Description,
        fields: [...settings.getProperty('Fields').enumerateArray()].map(field => ({ key: field.getProperty('Key').getString(), name: field.getProperty('Label').getString(),
            type: field.getProperty('Type').getString(), control: field.getProperty('L_Type').getString() })),
        views: nativeFormReportSource(definition.Views).map(item => { const view = nativeFormReportNotNull(item); return { layoutId: view.LayoutId, title: view.Title, type: view.Type, isDefault: view.IsDefault }; }),
        pendingViews: (state.ApprovedViews ?? []).filter(plan => !nativeFormReportSource(definition.Views).some(item => {
            const view = nativeFormReportNotNull(item);
            return view.Title === nativeFormReportNotNull(plan).Title && nativeFormReportSource(state.AppliedCustomViewIds).includes(view.LayoutId);
        })).map(plan => nativeFormReportNotNull(plan).Title), customViewsPending: state.CustomViewsPending };
}
