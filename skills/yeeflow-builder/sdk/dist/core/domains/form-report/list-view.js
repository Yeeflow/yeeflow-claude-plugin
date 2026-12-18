import { nativeLayoutTypes } from '../../../contracts/layout.js';
import { exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { layoutResources } from '../list/layout-contract.js';
import { configureLayout, defaultViewColumns } from '../list/layout-configure.js';
export const formReportListViewSample = layoutResources(0).sample;
export function formReportViewSample(input) {
    exact(input, ['title', 'columnFieldIds'], ['type'], 'appendListView');
    const type = input.type === undefined ? 0 : input.type;
    requireValue(nativeLayoutTypes(32).includes(type), 'ReportViewTypeInvalid', 'type');
    return layoutResources(type).sample;
}
export function reportViewSettings(type, fields) {
    if (type === 0 || type === 999) {
        const layout = defaultViewColumns(fields);
        if (type === 999)
            layout.forEach(column => column.Mobile = 0);
        return { layout, sort: [], query: [] };
    }
    const title = fields.find(field => field.Type === 'input');
    requireValue(title, 'ReportViewTitleFieldRequired', 'columnFieldIds');
    if (type === 998)
        return { TitleField: title.FieldName };
    const dates = fields.filter(field => field.Type === 'datepicker' && (type !== 105 || !field.IsSystem));
    const start = dates[0];
    requireValue(start, 'ReportViewDateFieldRequired', 'columnFieldIds');
    if (type === 102)
        return { Columns: { Title: title.FieldName, DateTime: start.FieldName } };
    // A report with one submission date represents a point event, without an invented duration.
    const end = dates[1] ?? start;
    if (type === 100)
        return { Columns: { Title: title.FieldName, StartTime: start.FieldName, EndTime: end.FieldName } };
    return { TaskNameField: title.FieldName, StartDateField: start.FieldName, EndDateField: end.FieldName };
}
export function buildFormReportListView(report, input, layoutId, resources) {
    formReportViewSample(input);
    const type = input.type ?? 0;
    const title = text(input.title, 'appendListView/title').trim();
    requireValue(title.length > 0, 'InvalidString', 'appendListView/title');
    const views = report.Layouts.filter(layout => Number(layout.Type) !== 1);
    const defaults = views.filter(view => view.IsDefault === true);
    requireValue(defaults.length === 1 && defaults[0].IsItemPerm !== true, 'ReportDefaultViewInvalid', 'Layouts');
    requireValue(!views.some(view => text(view.Title, 'Layouts/Title').trim().toLowerCase() === title.toLowerCase()), 'ReportViewTitleAlreadyExists', 'appendListView/title');
    int64(layoutId, 'LayoutID');
    requireValue(layoutId !== report.Model.ID && !report.Fields.some(field => field.FieldID === layoutId)
        && !report.Layouts.some(layout => layout.LayoutID === layoutId), 'ReportLayoutIdentityMismatch', 'LayoutID');
    const ids = input.columnFieldIds;
    requireValue(Array.isArray(ids) && ids.length > 0 && new Set(ids).size === ids.length, 'ReportViewColumnsInvalid', 'appendListView/columnFieldIds');
    const fields = ids.map(id => {
        const stored = report.Fields.find(field => field.FieldID === int64(id, 'columnFieldIds'));
        requireValue(stored, 'ReportViewFieldMissing', id);
        return {
            FieldID: id, FieldName: text(stored.FieldName, 'Fields/FieldName'), InternalName: text(stored.InternalName, 'Fields/InternalName'),
            DisplayName: text(stored.DisplayName, 'Fields/DisplayName'), Type: text(stored.Type, 'Fields/Type'),
            Rules: stored.Rules == null ? {} : object(JSON.parse(text(stored.Rules, 'Fields/Rules')), 'Fields/Rules'),
            IsSystem: stored.IsSystem === true,
        };
    });
    const viewIndex = views.map(view => {
        const ext = view.Ext1 === undefined ? {} : object(JSON.parse(text(view.Ext1, 'Layouts/Ext1')), 'Layouts/Ext1');
        return { LayoutID: int64(view.LayoutID), Url: typeof ext.Url === 'string' ? ext.Url : null };
    });
    return configureLayout({ operation: 'create', type, title, isDefault: false, isItemPerm: false,
        settings: reportViewSettings(type, fields) }, { listType: 32, fields, layouts: [], viewIndex, generatedId: layoutId, resources }).definition;
}
