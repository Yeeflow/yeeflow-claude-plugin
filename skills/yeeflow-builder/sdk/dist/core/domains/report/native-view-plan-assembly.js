import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select } from '../list/native-definition-projection.js';
import { writeCompleteNativeReportViewPlan } from './native-view-plan-json.js';
const column = { kind: 'object', name: 'ReportViewPlanSupport.ForLayoutEditing.Column', members: [
        { name: 'DisplayName', type: { kind: 'string' } }, { name: 'FieldName', type: { kind: 'string' } }, { name: 'FieldID', type: { kind: 'string' } },
        { name: 'Show', type: { kind: 'boolean' } }, { name: 'Order', type: { kind: 'int32' } }, { name: 'Type', type: { kind: 'string' } },
    ] };
/** Full original NormalizeTitles; generic constraints retain the caller's whole PlanNodeDraft/requirement records. */
export function normalizeCompleteNativeReportViewTitles(draft, withRecord) {
    draft = n(draft);
    if (withRecord !== undefined)
        return withRecord(draft, () => {
            const reports = draft.ReportViews;
            const ReportViews = reports === null ? null : [...select(reports, view => view === null ? null : withRecord(view, () => ({ Title: normalizedReportTitle(view.Title) })))];
            const forms = draft.FormReportViews;
            const FormReportViews = forms === null ? null : [...select(forms, view => view === null ? null : withRecord(view, () => ({ Title: normalizedReportTitle(view.Title) })))];
            return { ReportViews, FormReportViews };
        });
    // Existing one-argument compatibility callers retain their former behavior; complete Source callers provide the exact clone primitive.
    return { ...draft, ReportViews: draft.ReportViews?.map(view => view === null ? null : { ...view, Title: view.Title === null ? '' : trimBuilderWhitespace(view.Title) }) ?? null,
        FormReportViews: draft.FormReportViews?.map(view => view === null ? null : { ...view, Title: view.Title === null ? '' : trimBuilderWhitespace(view.Title) }) ?? null };
}
const normalizedReportTitle = (value) => value === null ? '' : trimBuilderWhitespace(value);
export function completeNativeReportViewChildRequirement(plan) {
    plan = n(plan);
    return (plan.Requirement ?? '') + '\nApproved structured view configuration (field references are report keys/output names; preserve every setting):\n'
        + writeCompleteNativeReportViewPlan(plan);
}
/** Complete ForLayoutEditing; authored layout stays unchanged, implicit all-columns uses original typed projection and default overloads. */
export function completeNativeReportViewsForLayoutEditing(views, fields, serialization, hashContext) {
    const result = [];
    for (const item of source(views)) {
        const view = n(item);
        if (view.Type !== 0 || view.LayoutView.tryGetProperty('layout') !== undefined) {
            result.push(view);
            continue;
        }
        const layout = n(Node.parse(view.LayoutView.getRawText(), undefined, {}, hashContext)).asObject();
        const selected = source(fields);
        function* columns() {
            let index = 0;
            for (const item of selected) {
                const field = n(item);
                yield { DisplayName: field.DisplayName, FieldName: field.FieldName,
                    FieldID: field.FieldId, Show: true, Order: ++index, Type: field.Type };
            }
        }
        layout.set('layout', serialization.SerializeDefaultToNode(columns(), { kind: 'array', element: column, collection: 'System.Collections.Generic.IEnumerable`1' }));
        result.push({ ...view, LayoutView: serialization.SerializeDefaultNodeToElement(layout) });
    }
    return result;
}
/** Complete ApplyFormReportMetadata; duplicate approved detail settings fail before parsing or mutation. */
export function applyCompleteNativeReportViewFormMetadata(plan, view, serialization, hashContext) {
    plan = n(plan);
    let detail = null;
    for (const setting of plan.Settings ?? [])
        if (n(setting).Path === 'LayoutView/Attr_IsViewDetail') {
            if (detail !== null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
            detail = setting;
        }
    if (detail === null)
        return view;
    const enabled = detail.Value;
    if (enabled === null || enabled.valueKind !== 'True' && enabled.valueKind !== 'False')
        throw new NativeChildRuntimeError('ArgumentException', 'Form Report view record-detail setting must be Boolean.');
    const layout = n(Node.parse(n(view).LayoutView.getRawText(), undefined, {}, hashContext)).asObject();
    layout.set('Attr_IsViewDetail', Value.create(enabled.getBoolean(), nativeJsonDomTypes.boolean));
    return { ...view, LayoutView: serialization.SerializeDefaultNodeToElement(layout) };
}
