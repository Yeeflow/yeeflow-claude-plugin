import { exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { defaultViewColumns } from '../list/layout-configure.js';
import { mutateFilter, resolveFilterMetadata, validateFilterDomain } from '../list/filter.js';
import { reportViewSettings } from '../form-report/list-view.js';
import { LAYOUT_CONTRACTS, layoutSettingError, validateAllLayouts } from '../list/layout-contract.js';
/** Column order and sort edits are bound to physical fields after the report backing list is built. */
export function configureReportViews(views, fields, edits, type) {
    requireValue(Array.isArray(edits) && edits.length > 0, 'ReportViewEditRequired', 'views');
    const touched = new Set();
    const resolve = (id) => {
        const field = fields.find(f => f.FieldID === int64(id));
        requireValue(field, 'ReportViewFieldMissing', id);
        return field;
    };
    for (const edit of edits) {
        exact(edit, ['viewId'], ['type', 'title', 'columnFieldIds', 'sort', 'filter'], 'view');
        const id = int64(edit.viewId);
        requireValue(!touched.has(id) && !fields.some(f => f.FieldID === id), 'ReportLayoutIdentityMismatch', id);
        touched.add(id);
        let view = views.find(v => v.LayoutID === id);
        if (!view) {
            requireValue(edit.columnFieldIds !== undefined, 'ReportViewColumnsInvalid', id);
            const kind = edit.type ?? 0;
            requireValue([0, 999, 998, 100, 102, 105].includes(kind), 'ReportViewTypeInvalid', id);
            view = { LayoutID: id, Type: kind, Title: text(edit.title, 'title'), IsDefault: false, IsItemPerm: false,
                LayoutView: kind === 0 || kind === 999 ? { sort: [], query: [], filter: [] }
                    : { query: [], Filter: [], ...(kind === 998 ? { Columns: 2, Records: 10, Sort: [] }
                            : kind === 105 ? { Scope: 'month', Sort: [] } : { Scope: kind === 100 ? 8 : 1 }) },
                Ext1: { Url: 'view-' + id }, Read: [] };
            views.push(view);
        }
        requireValue(Object.keys(edit).some(k => !['viewId', 'type'].includes(k))
            && (edit.type === undefined || view.Type === edit.type), 'ReportViewTypeInvalid', id);
        if (edit.title !== undefined)
            view.Title = text(edit.title, 'title');
        const layout = object(view.LayoutView, 'LayoutView');
        if (edit.filter !== undefined) {
            exact(edit.filter, ['plan', 'fixedKeys'], [], 'filter');
            const { plan, fixedKeys } = edit.filter;
            requireValue(Array.isArray(fixedKeys), 'ReportFilterKeysInvalid', id);
            const key = LAYOUT_CONTRACTS[view.Type]?.view.includes('Filter') ? 'Filter' : 'filter';
            const available = fields.map(f => ({ fieldName: f.FieldName, type: f.Type, rules: f.Rules }));
            const { nodes, allocatedKeys } = mutateFilter(layout[key], plan, 'auto', available, fixedKeys);
            requireValue(allocatedKeys.length === fixedKeys.length, 'ReportFilterKeysInvalid', id);
            const check = (items) => {
                requireValue(items.length <= 50, 'FilterSizeSchema', id);
                for (const item of items) {
                    requireValue(item.pre === 'and' || item.pre === 'or', 'ReportFilterConnectorInvalid', id);
                    if (Array.isArray(item.conditions))
                        check(item.conditions);
                }
            };
            check(nodes);
            resolveFilterMetadata(nodes, layout[key], available);
            validateFilterDomain(nodes, available, undefined, true);
            layout[key] = nodes;
        }
        if (edit.columnFieldIds !== undefined) {
            const ids = edit.columnFieldIds;
            requireValue(Array.isArray(ids) && ids.length && new Set(ids).size === ids.length, 'ReportViewColumnsInvalid', id);
            const selected = ids.map(resolve);
            if (view.Type !== 0 && view.Type !== 999) {
                Object.assign(layout, reportViewSettings(view.Type, selected));
            }
            else {
                const retained = new Map((Array.isArray(layout.layout) ? layout.layout : []).map(item => {
                    const column = object(item, 'column');
                    return [column.FieldID, column];
                }));
                layout.layout = defaultViewColumns(selected).map((column, index) => {
                    const prior = retained.get(column.FieldID);
                    return { ...column, ...prior, FieldName: selected[index].FieldName, Order: index + 1, Show: true, ...(view.Type === 999 && { Mobile: 0 }) };
                });
            }
        }
        if (edit.sort !== undefined) {
            requireValue(Array.isArray(edit.sort) && edit.sort.length <= 2, 'ReportViewSortInvalid', id);
            const sorted = new Set();
            const key = [0, 999].includes(view.Type) ? 'sort' : 'Sort';
            requireValue(LAYOUT_CONTRACTS[view.Type]?.view.includes(key), 'ReportViewSortInvalid', id);
            layout[key] = edit.sort.map(s => {
                exact(s, ['fieldId', 'descending'], [], 'sort');
                requireValue(!sorted.has(s.fieldId) && typeof s.descending === 'boolean', 'ReportViewSortInvalid', s.fieldId);
                sorted.add(s.fieldId);
                return { SortName: resolve(s.fieldId).FieldName, SortByDesc: s.descending };
            });
        }
        const error = layoutSettingError(view.Type, layout);
        requireValue(!error, 'ReportViewSettingsInvalid', error ?? id);
        requireValue(!views.some(other => other !== view && other.Title.trim().toLowerCase() === view.Title.trim().toLowerCase()), 'ReportViewTitleAlreadyExists', view.Title);
    }
    validateAllLayouts(views, type);
}
