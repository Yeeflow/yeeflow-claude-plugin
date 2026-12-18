import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeJsonSerializerError } from '../../native-json-serializer.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable as source } from '../list/native-definition-projection.js';
import { nativeFilterOperator } from '../list/native-filter-mutation.js';
import { FilterSourceError } from '../list/filter-source-error.js';
import { validateCompleteNativeReportViewSetting } from './native-view-plan-settings.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
/** Reuses the sole migrated Op business, retaining its original CLR null-key and ArgumentException diagnostic at this consumer. */
export function completeNativeReportViewFilterOperator(name) {
    if (name === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", null, 'key');
    try {
        return nativeFilterOperator(name);
    }
    catch (error) {
        if (error instanceof FilterSourceError && error.exceptionType === 'System.ArgumentException') {
            const native = new NativeChildRuntimeError('ArgumentException', error.sourceMessage);
            native.cause = error;
            throw native;
        }
        throw error;
    }
}
function* select(values, projection) { for (const value of values)
    yield projection(value); }
const distinctCount = (values) => new Set(values).size;
function pairCount(values, pair) {
    const seen = new Map();
    let count = 0;
    for (const value of values) {
        const [left, right] = pair(value);
        let rights = seen.get(left);
        if (rights === undefined) {
            rights = new Set();
            seen.set(left, rights);
        }
        if (!rights.has(right)) {
            rights.add(right);
            count++;
        }
    }
    return count;
}
/** Complete original References concatenation; every sequence remains lazy and uses only original output references. */
export function* completeNativeReportViewReferences(view) {
    view = n(view);
    yield* view.Fields ?? [];
    for (const sort of view.Sort ?? [])
        yield n(sort).FieldKey;
    for (const setting of view.Settings ?? [])
        if (n(setting).FieldKey !== null)
            yield n(setting).FieldKey;
    for (const term of view.Filter ?? []) {
        const value = n(term), conditions = value.Condition !== null ? [value.Condition] : value.Group?.Conditions ?? [];
        for (const condition of conditions)
            yield n(condition).FieldKey;
    }
}
/** Complete original ValidatePlans; null/multiple rows and short-circuit validation order are preserved. */
export function validateCompleteNativeReportViewPlans(plans, fields, operations, formReport = false) {
    if (plans === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'plans')", null, 'plans');
    if (plans.length > 20 || plans.some(view => view === null) || distinctCount(select(plans, view => n(view).Title)) !== plans.length)
        argument('reportViews must contain at most 20 uniquely titled configured views.');
    for (const item of plans) {
        const view = n(item);
        if (![0, 100, 102, 105, 998, 999].includes(view.Type) || view.Title === null || isBuilderWhitespace(view.Title) || view.Requirement === null || isBuilderWhitespace(view.Requirement))
            argument('Every configured view needs a supported Type, title and complete requirement.');
        if (view.Fields !== null && distinctCount(view.Fields) !== view.Fields.length
            || view.Sort !== null && distinctCount(select(view.Sort, sort => n(sort).FieldKey)) !== view.Sort.length
            || view.Read !== null && pairCount(view.Read, reader => [n(reader).Id, n(reader).Type]) !== view.Read.length
            || view.Settings !== null && distinctCount(select(view.Settings, setting => n(setting).Path)) !== view.Settings.length)
            argument(`View '${view.Title}' contains duplicate columns, sort fields, readers or setting paths.`);
        if (view.IsDefault && view.IsItemPerm === true)
            argument(`Default view '${view.Title}' must remain available to all users.`);
        if (view.IsItemPerm === true && !(view.Read !== null && view.Read.length > 0) || view.Read !== null && view.Read.length > 0 && view.IsItemPerm !== true
            || view.Read?.some(item => {
                const reader = n(item);
                return reader.Type < 1 || reader.Type > 3 || reader.Id === null || isBuilderWhitespace(reader.Id)
                    || reader.Name === null || isBuilderWhitespace(reader.Name) || reader.CurrentApplicationGroup && reader.Type !== 3;
            }) === true)
            argument(`View '${view.Title}' has invalid access principals or permission mode.`);
        for (const field of completeNativeReportViewReferences(view))
            if (!n(fields).has(field))
                argument(`View '${view.Title}' references non-output field '${field ?? ''}'.`);
        if (view.Sort !== null && view.Sort.length > 0 && [100, 102].includes(view.Type))
            argument(`View Type ${view.Type} does not expose an ordered sort setting.`);
        if (view.Sort !== null && view.Sort.length > 2)
            argument(`View '${view.Title}' supports at most primary and secondary sorting.`);
        if (view.Fields !== null && ![0, 999].includes(view.Type))
            argument('Use type-specific field settings for this view Type, not list/gallery display columns.');
        for (const setting of view.Settings ?? [])
            validateCompleteNativeReportViewSetting(view, n(setting), operations, formReport);
        for (const item of view.Filter ?? []) {
            const term = n(item), group = term.Group;
            if ((term.Condition === null) === (group === null) || group !== null && group.Conditions !== null && group.Conditions.length === 0
                || group !== null && !['and', 'or'].includes(group.Pre))
                argument('Each view-filter term must contain one condition or one non-empty group.');
            for (const item of term.Condition !== null ? [term.Condition] : n(n(group).Conditions)) {
                const condition = n(item);
                if (!['and', 'or'].includes(condition.Pre) || condition.Value !== null && condition.Expression !== null)
                    argument('View filter conditions need and/or joins and at most one operand mode.');
                completeNativeReportViewFilterOperator(condition.Operator);
            }
        }
    }
}
/** Entire original Markdown view-table check, including configured-value annotations and exact known headers. */
export function validateCompleteNativeReportViewTable(markdown, plans, text) {
    let headers = null;
    const configured = (raw) => {
        let value = text.ToLowerInvariant(trimBuilderWhitespace(raw)).replaceAll('（', '(').replaceAll('）', ')');
        const annotation = value.indexOf('(');
        if (annotation >= 0 && value.endsWith(')') && ['标准默认值', '标准默认设置', 'standard defaults', 'default', 'defaults', 'sort=[]', 'filter=[]', '所有用户', 'all users']
            .includes(trimBuilderWhitespace(value.slice(annotation + 1, -1))))
            value = trimBuilderWhitespace(value.slice(0, annotation));
        return !['', '—', '-', 'none', '无', 'default', '默认', 'standard defaults', '标准默认设置', '标准默认排序', '标准默认筛选', '标准默认访问范围',
            '无自定义排序', '无视图筛选', 'no custom sorting', 'no view filter'].includes(value);
    };
    for (const line of n(markdown).split('\n')) {
        if (!trimBuilderWhitespace(line).startsWith('|')) {
            headers = null;
            continue;
        }
        const cells = trimBuilderWhitespace(line).replace(/^\|+|\|+$/g, '').split('|').map(cell => trimBuilderWhitespace(cell).replaceAll('`', ''));
        if (cells.includes('Title') || cells.includes('标题')) {
            headers = cells;
            continue;
        }
        if (headers === null || !headers.some(header => header === 'Default' || header === '默认') || cells.length !== headers.length
            || cells.every(cell => [...cell].every(character => character === '-' || character === ':' || character === ' ')))
            continue;
        const cell = (...names) => { const index = headers.findIndex(header => names.includes(header)); return index >= 0 ? cells[index] : ''; };
        const title = cell('Title', '标题'), access = cell('Access', '访问权限', '权限'), restricted = configured(access)
            && !['all users', 'everyone', '全部人员', '所有人员', '所有用户'].includes(text.ToLowerInvariant(access));
        const sorting = cell('Sorting', '排序'), filtering = cell('Filtering', '筛选', '过滤'), sorted = configured(sorting), filtered = configured(filtering);
        if (!sorted && !filtered && !restricted)
            continue;
        let plan = null;
        for (const item of source(plans))
            if (n(item).Title === title) {
                if (plan !== null)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
                plan = n(item);
            }
        if (sorted && (plan === null || plan.Sort === null || plan.Sort.length === 0))
            argument(`View table '${title}' Sorting cell '${sorting}' requires draft.reportViews[].sort. Use '—' when no custom sorting is requested.`);
        if (filtered && (plan === null || plan.Filter === null || plan.Filter.length === 0))
            argument(`View table '${title}' Filtering cell '${filtering}' requires draft.reportViews[].filter. Use '—' when no view filter is requested.`);
        if (restricted && (plan?.IsItemPerm !== true || plan.Read === null || plan.Read.length === 0))
            argument(`View table '${title}' Access cell '${access}' requires draft.reportViews[].isItemPerm/read. Use 'All users' for unrestricted access.`);
    }
}
/** Entire ValidateDraft; result construction uses the caller's actual shared ToolExecutionResult.Reject. */
export function validateCompleteNativeReportViewDraft(draft, fields, operations, reject, isUpdate = false, exceptionIs) {
    try {
        draft = n(draft);
        validateCompleteNativeReportViewPlans(draft.ReportViews, new Set(source(fields)), operations, draft.FormReportName !== null);
        const plans = n(draft.ReportViews), defaults = () => plans.filter(view => n(view).IsDefault).length;
        if (defaults() > 1 || !isUpdate && plans.length > 0 && defaults() !== 1)
            argument('A new configured view set requires exactly one default; an update may retain its existing default.');
        validateCompleteNativeReportViewTable(draft.Markdown, plans, operations);
        if (plans.length > 0 && draft.FormReportName !== null) {
            const left = draft.FormReportViews ?? [];
            const first = select(left, view => [n(view).Type, n(view).Title])[Symbol.iterator](), second = select(plans, view => [n(view).Type, n(view).Title])[Symbol.iterator]();
            let equal = true;
            for (;;) {
                const one = first.next();
                if (one.done) {
                    equal = second.next().done === true;
                    break;
                }
                const two = second.next();
                if (two.done || one.value[0] !== two.value[0] || one.value[1] !== two.value[1]) {
                    equal = false;
                    break;
                }
            }
            if (!equal)
                argument('formReportViews and reportViews must identify the same configured views in plan order.');
        }
        return null;
    }
    catch (error) {
        if ((error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError) && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType)
            || exceptionIs?.(error, 'ArgumentException'))
            return reject('report_view_plan_invalid', error.message);
        throw error;
    }
}
/** Entire ConfigureDraftSchema and SetLiteralSchema, using the unique DOM and original enabled branch. */
export function configureCompleteNativeReportViewDraftSchema(schema, enabled, hashContext) {
    const properties = n(schema.get('properties')).asObject();
    if (!enabled) {
        properties.remove('reportViews');
        const required = schema.get('required');
        if (required instanceof Arr) {
            const removed = [...required].filter(item => item?.getValue('System.String') === 'reportViews');
            for (const item of removed)
                required.remove(item);
        }
        return;
    }
    const objectAt = (root, path) => { let node = root; for (const key of path)
        node = n(node.get(key)).asObject(); return node; };
    const literal = (target) => {
        target.clear();
        target.set('description', Value.create('A fixed scalar, scalar array, or null literal. Use expression for dynamic values.', nativeJsonDomTypes.string));
        const types = (values) => new Arr(values.map(value => Value.create(value, nativeJsonDomTypes.string)), undefined, hashContext);
        target.set('type', types(['string', 'number', 'boolean', 'array', 'null']));
        target.set('items', new Obj([['type', types(['string', 'number', 'boolean'])]], undefined, hashContext));
    };
    const view = objectAt(properties, ['reportViews', 'items', 'properties']);
    literal(objectAt(view, ['settings', 'items', 'properties', 'value']));
    const term = objectAt(view, ['filter', 'items', 'properties']);
    literal(objectAt(term, ['condition', 'properties', 'value']));
    literal(objectAt(term, ['group', 'properties', 'conditions', 'items', 'properties', 'value']));
}
