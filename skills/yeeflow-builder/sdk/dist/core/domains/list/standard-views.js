import { defaultViewColumns } from './layout-configure.js';
import { validateAllLayouts } from './layout-contract.js';
import { ProtocolError } from '../../../contracts/values.js';
/** Mirrors the distinct list_create_standard_views fast path, including its exact default shapes. */
const fail = (message) => { throw new ProtocolError('StandardViewsRejected', message); };
export function validateStandardViewBatchInput(inputs, listType, existingViewCount) {
    if (!Array.isArray(inputs))
        fail("views must be an array. (Parameter 'views')");
    if (listType !== 1)
        fail('list_create_standard_views currently supports only Data List Type 1.');
    if (existingViewCount !== 0)
        fail('list_create_standard_views creates the initial view batch only; update or add views through ListLayoutAgent.');
    if (!inputs.length)
        fail("views must not be empty. (Parameter 'views')");
}
/** Prepare each item before its host identity is allocated. Final batch checks occur after all items. */
export function createStandardViews(inputs, fields, ids, listType, existingViewCount) {
    validateStandardViewBatchInput(inputs, listType, existingViewCount);
    const layouts = inputs.map((input, index) => {
        const prepared = prepareStandardView(input, fields, index, index);
        if (!ids[index])
            fail('A fixed identity is required for every standard view.');
        return { ...prepared, LayoutID: ids[index] };
    });
    finalizeStandardViews(layouts, listType);
    return layouts;
}
export function prepareStandardView(input, fields, index, createdCount) {
    if (input === null || typeof input !== 'object' || Array.isArray(input))
        fail('Each views item must be an object.');
    const required = (v, key) => typeof v === 'string' && v.trim() ? v.trim() : fail(`views[].${key} is required.`);
    const field = (name) => {
        const matches = fields.filter(f => f.FieldName === name);
        if (matches.length > 1)
            throw new ProtocolError('InvalidOperationException', 'Sequence contains more than one matching element');
        return matches[0] ?? fail(`Data List field '${name}' was not found. Use its exact FieldName.`);
    };
    const typed = (name, type, path) => {
        const f = field(name);
        if (f.Type !== type)
            fail(`${path} must reference ${path.startsWith('News') ? 'an' : 'a'} ${type} field.`);
        return f.FieldName;
    };
    const display = (name, path) => {
        const f = field(name);
        if (['richtext', 'file-upload', 'icon-upload', 'signer'].includes(f.Type))
            fail(`${path} cannot reference a ${f.Type} field.`);
        return f.FieldName;
    };
    const kinds = { list: 0, gallery: 999, kanban: 104, calendar: 100, timeline: 102, news: 998, gantt: 105 };
    const kind = required(input.kind, 'kind').toLowerCase(), title = required(input.title, 'title'), type = Object.hasOwn(kinds, kind) ? kinds[kind] : undefined;
    const explicitDefault = Object.hasOwn(input, 'isDefault');
    if (explicitDefault && typeof input.isDefault !== 'boolean') {
        const value = input.isDefault;
        const type = value === null ? 'Null' : Array.isArray(value) ? 'Array' : { number: 'Number', string: 'String', object: 'Object' }[typeof value];
        throw new ProtocolError('InvalidOperationException', `The requested operation requires an element of type 'Boolean', but the target element has type '${type}'.`);
    }
    const url = Object.hasOwn(input, 'url') ? required(input.url, 'url') : type === undefined
        ? fail("views[].kind is not a supported standard view type. (Parameter 'kind')") : `view-${kind}-${createdCount + 1}`;
    if (type === undefined)
        fail('views[].kind is not a supported standard view type.');
    let view;
    if (['list', 'gallery', 'kanban'].includes(kind)) {
        // RequireField(Title) is eagerly evaluated by the product DefaultIfEmpty call.
        let selected;
        if (input.fieldNames !== undefined) {
            if (!Array.isArray(input.fieldNames))
                fail('fieldNames must be an array.');
            const names = input.fieldNames.map(n => typeof n === 'string' && n.trim() ? n.trim() : fail('fieldNames entries must be non-empty strings.'));
            if (new Set(names).size !== names.length)
                fail('fieldNames must not contain duplicates.');
            selected = names.map(field);
        }
        else {
            const titleField = field('Title');
            selected = fields.filter(f => !f.IsSystem);
            if (!selected.length)
                selected = [titleField];
        }
        const columns = defaultViewColumns(selected);
        if (type !== 0)
            columns.forEach(c => c.Mobile = 0);
        view = { layout: columns, sort: [], query: [], filter: [] };
    }
    else if (kind === 'calendar' || kind === 'timeline') {
        const label = kind === 'calendar' ? 'Calendar' : 'Timeline';
        const columns = kind === 'calendar' ? { StartTime: typed(required(input.startDateFieldName, 'startDateFieldName'), 'datepicker', 'Calendar startDateFieldName'), EndTime: typed(required(input.endDateFieldName, 'endDateFieldName'), 'datepicker', 'Calendar endDateFieldName') }
            : { DateTime: typed(required(input.dateTimeFieldName, 'dateTimeFieldName'), 'datepicker', 'Timeline dateTimeFieldName') };
        columns.Title = display(required(input.titleFieldName, 'titleFieldName'), `${label} titleFieldName`);
        if (input.descriptionFieldName !== undefined)
            columns.Description = display(required(input.descriptionFieldName, 'descriptionFieldName'), `${label} descriptionFieldName`);
        view = { Scope: kind === 'calendar' ? 8 : 1, Columns: columns, DefaultColor: kind === 'calendar' ? { background: '#1536F6', color: '#ffffff' } : '#2197f5', query: [], Filter: [] };
        if (kind === 'calendar') {
            view.Hidden = false;
            view.ExternalSetting = [];
        }
    }
    else if (kind === 'news') {
        const titleField = typed(required(input.titleFieldName, 'titleFieldName'), 'input', 'News titleFieldName');
        const summary = input.summaryFieldName === undefined ? undefined : typed(required(input.summaryFieldName, 'summaryFieldName'), 'input', 'News summaryFieldName');
        const integer = (value, fallback) => {
            if (typeof value !== 'number')
                return fallback;
            if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647)
                throw new ProtocolError('FormatException', 'One of the identified items was in an invalid format.');
            return value;
        };
        view = { Columns: integer(input.columns, 2), Records: integer(input.records, 10), TitleField: titleField, ...(summary === undefined ? {} : { SummaryField: summary }), ImageSetting: { Position: 'top', Ratio: 0.5, width: 50 }, SummaryLength: 50, OtherField: [], OtherFieldSplit: '', Sort: [], query: [], Filter: [] };
    }
    else {
        view = { Scope: 'month', TaskNameField: typed(required(input.titleFieldName, 'titleFieldName'), 'input', 'Gantt titleFieldName'), StartDateField: typed(required(input.startDateFieldName, 'startDateFieldName'), 'datepicker', 'Gantt startDateFieldName'), EndDateField: typed(required(input.endDateFieldName, 'endDateFieldName'), 'datepicker', 'Gantt endDateFieldName'), Sort: [], query: [], Filter: [] };
    }
    return { Type: type, Title: title, IsDefault: explicitDefault ? input.isDefault : index === 0, IsItemPerm: false, Read: [], LayoutView: view, Ext1: { Url: url } };
}
export function finalizeStandardViews(layouts, listType) {
    if (layouts.filter(l => l.IsDefault).length !== 1)
        fail("The standard view batch must contain exactly one default view. (Parameter 'views')");
    validateAllLayouts(layouts, listType);
}
