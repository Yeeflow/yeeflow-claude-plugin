import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeJsonElementDeepEquals } from '../../native-json-dom.js';
import { NativeJsonSerializerError } from '../../native-json-serializer.js';
import { nativeListObject as n, nativeListEnumerable as source } from '../list/native-definition-projection.js';
import { nativeDataListLayoutDefinitionJsonType } from '../list/native-layout-definition.js';
import { applyNativeFilterRawSchema } from '../list/native-filter-mutation.js';
import { FilterSourceError } from '../list/filter-source-error.js';
import { completeNativeReportViewFilterOperator } from './native-view-plan-validation.js';
const descriptor = { kind: 'object', name: 'ReportViewPlanSupport.FieldDescriptor', members: [
        { name: 'DisplayName', type: { kind: 'string' } }, { name: 'FieldName', type: { kind: 'string' } }, { name: 'FieldID', type: { kind: 'string' } },
    ] };
const nil = () => new NativeJsonElement('null');
/** Full original ValidateResults and per-plan single-title lookup. */
export function validateCompleteNativeReportViewResults(plans, views, fields, operations, applicationCategory = null) {
    for (const item of plans ?? []) {
        let found = null;
        for (const view of source(views))
            if (n(view).Title === n(item).Title) {
                if (found !== null)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
                found = n(view);
            }
        if (found === null)
            throw new NativeChildRuntimeError('ArgumentException', `Approved view '${n(item).Title ?? ''}' was not configured; standard/default views cannot bypass Layout.`);
        validateCompleteNativeReportViewResult(n(item), found, fields, operations, applicationCategory);
    }
}
/** Full original exception filter; malformed primitive configuration preserves inner exception and diagnostic. */
export function validateCompleteNativeReportViewResult(plan, view, fields, operations, applicationCategory = null) {
    try {
        validateCompleteNativeReportViewResultCore(plan, view, fields, operations, applicationCategory);
    }
    catch (error) {
        const families = ['KeyNotFoundException', 'InvalidOperationException', 'FormatException'];
        const known = (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError)
            && (families.some(family => family === error.exceptionType) || error.exceptionType === 'ObjectDisposedException');
        if (known || families.some(family => operations.ExceptionIs(error, family))) {
            const failure = new NativeChildRuntimeError('ArgumentException', `View '${n(plan).Title ?? ''}' has malformed configuration: ${error.message}`);
            failure.cause = error;
            throw failure;
        }
        throw error;
    }
}
/** Complete ValidateResultCore: identities, columns, sort, readers, arbitrary approved paths and full fixed/dynamic filter operands. */
export function validateCompleteNativeReportViewResultCore(plan, view, fields, operations, applicationCategory) {
    const mismatch = (setting) => { throw new NativeChildRuntimeError('ArgumentException', `View '${plan.Title ?? ''}' does not match approved ${setting}.`); };
    plan = n(plan);
    view = n(view);
    if (plan.Title !== view.Title || plan.Type !== view.Type || plan.IsDefault !== view.IsDefault || plan.LayoutId !== null && plan.LayoutId !== view.LayoutId)
        mismatch('identity/Type/default status');
    const resolve = (reference) => {
        let matches = [...source(fields)].filter(field => n(field).InternalName === reference);
        if (matches.length === 0)
            matches = [...source(fields)].filter(field => n(field).DisplayName === reference);
        if (matches.length !== 1)
            throw new NativeChildRuntimeError('ArgumentException', `View '${plan.Title ?? ''}' field '${reference ?? ''}' is missing or ambiguous.`);
        return n(matches[0]);
    };
    if (plan.Fields !== null) {
        const actual = view.LayoutView.tryGetProperty('layout');
        if (actual === undefined || actual.valueKind !== 'Array')
            mismatch('displayed columns');
        const shown = [...actual.enumerateArray()].map((column, index) => ({ column, index })).filter(({ column }) => column.valueKind === 'String' || column.tryGetProperty('Show')?.valueKind !== 'False');
        const ordered = shown.map(item => {
            const order = item.column.valueKind === 'Object' ? item.column.tryGetProperty('Order') : undefined;
            return { ...item, order: order === undefined ? item.index + 1 : operations.GetInt32(order) };
        }).sort((a, b) => a.order - b.order);
        const actualFields = ordered.map(({ column }) => column.valueKind === 'String' ? column.getString() : column.getProperty('FieldName').getString());
        // SequenceEqual evaluates the complete actual array first, then resolves requested columns lazily until mismatch.
        let index = 0, equal = true;
        for (const reference of plan.Fields) {
            const name = resolve(reference).FieldName;
            if (index >= actualFields.length || name !== actualFields[index++]) {
                equal = false;
                break;
            }
        }
        if (!equal || index !== actualFields.length)
            mismatch('displayed column order');
    }
    if (plan.Sort !== null) {
        const property = [998, 105].includes(plan.Type) ? 'Sort' : 'sort', sort = view.LayoutView.tryGetProperty(property), actual = sort?.valueKind === 'Array' ? [...sort.enumerateArray()] : [];
        if (actual.length !== plan.Sort.length)
            mismatch('sort count/priority');
        for (let index = 0; index < plan.Sort.length; index++)
            if (actual[index].getProperty('SortName').getString() !== resolve(n(plan.Sort[index]).FieldKey).FieldName
                || actual[index].getProperty('SortByDesc').getBoolean() !== n(plan.Sort[index]).Descending)
                mismatch(`sort[${index}] field/direction`);
    }
    if (plan.IsItemPerm !== null && view.IsItemPerm !== plan.IsItemPerm)
        mismatch('access mode');
    if (plan.Read !== null) {
        const actual = view.Read === null ? [] : [...view.Read.enumerateArray()];
        if (actual.length !== plan.Read.length)
            mismatch('reader count');
        for (const item of plan.Read) {
            const reader = n(item), matches = actual.filter(item => item.getProperty('ID').getString() === reader.Id && operations.GetInt32(item.getProperty('Type')) === reader.Type && item.getProperty('Name').getString() === reader.Name);
            if (matches.length !== 1)
                mismatch(`reader '${reader.Id ?? ''}'`);
            const attr = matches[0].tryGetProperty('Attr'), category = attr?.tryGetProperty('Category'), hasCategory = category !== undefined;
            if (reader.CurrentApplicationGroup && (!hasCategory || applicationCategory === null || isBuilderWhitespace(applicationCategory) || attr.getProperty('Category').getString() !== applicationCategory)
                || !reader.CurrentApplicationGroup && hasCategory)
                mismatch(`reader '${reader.Id ?? ''}' scope`);
        }
    }
    for (const item of plan.Settings ?? []) {
        let actual = operations.SerializeContextToElement(view, nativeDataListLayoutDefinitionJsonType);
        const setting = n(item);
        for (const segment of n(setting.Path).split('/')) {
            const index = actual.valueKind === 'Array' ? operations.TryParseInt32(segment) : null;
            if (index !== null && index >= 0 && index < actual.getArrayLength())
                actual = operations.GetArrayItem(actual, index);
            else {
                const child = actual.valueKind === 'Object' ? actual.tryGetProperty(segment) : undefined;
                if (child === undefined)
                    mismatch(setting.Path);
                actual = child;
            }
        }
        let expected;
        if (setting.FieldKey !== null) {
            const field = resolve(setting.FieldKey);
            expected = ['Ext1/TitleField', 'Ext1/CoverField', 'Ext1/CategoryField'].includes(setting.Path)
                ? operations.SerializeDefaultToElement({ DisplayName: field.DisplayName, FieldName: field.FieldName, FieldID: field.FieldId }, descriptor)
                : operations.SerializeDefaultToElement(field.FieldName, { kind: 'string' });
        }
        else
            expected = setting.Value ?? nil();
        if (!nativeJsonElementDeepEquals(actual, expected))
            mismatch(setting.Path);
    }
    if (plan.Filter !== null) {
        const property = [0, 999].includes(plan.Type) ? 'filter' : 'Filter', conditions = view.LayoutView.tryGetProperty(property), actual = conditions?.valueKind === 'Array' ? [...conditions.enumerateArray()] : [];
        if (actual.length !== plan.Filter.length)
            mismatch('filter condition count');
        const check = (condition, saved) => {
            const field = resolve(n(condition).FieldKey), op = completeNativeReportViewFilterOperator(condition.Operator);
            if (saved.getProperty('left').getString() !== field.FieldName || saved.getProperty('op').getString() !== op || saved.getProperty('pre').getString() !== condition.Pre)
                mismatch('filter field/operator/join');
            if (condition.Expression !== null) {
                const mode = saved.tryGetProperty('showCus');
                if (mode?.valueKind !== 'False')
                    mismatch('dynamic filter operand');
                const expression = saved.tryGetProperty('right');
                if (expression?.valueKind !== 'Array' || expression.getArrayLength() === 0)
                    mismatch('dynamic filter operand');
            }
            else {
                if (['6', '7', '11', '12'].includes(op)) {
                    const unused = saved.tryGetProperty('right');
                    if (unused !== undefined && unused.valueKind !== 'Null')
                        mismatch('operand-free filter');
                    return;
                }
                const metadata = { FieldID: field.FieldId, FieldName: field.FieldName, InternalName: field.InternalName, Type: field.Type,
                    DisplayName: field.DisplayName, IsUnique: false, IsSystem: false, ReadOnly: false, Rules: field.Rules, DefaultValue: null };
                let result;
                try {
                    result = applyNativeFilterRawSchema(new NativeJsonElement('[]'), { Operation: 'create', Conditions: [{ FieldName: field.FieldName, Operator: condition.Operator,
                                Value: condition.Value, Pre: condition.Pre, FormulaRef: null, Conditions: null }], Changes: [], Unresolved: [] }, { ...operations.FilterEnvironment, mode: 'create', controlType: 'collection', formulas: new Map(), fields: [metadata], fixedKeys: operations.AllocateFilterKeys() });
                }
                catch (error) {
                    if (error instanceof FilterSourceError) {
                        const failure = new NativeChildRuntimeError(error.exceptionType.replace(/^System\./, ''), error.sourceMessage);
                        failure.cause = error;
                        throw failure;
                    }
                    throw error;
                }
                const expected = operations.GetArrayItem(new NativeJsonElement(result.json), 0), operand = expected.tryGetProperty('right'), actualOperand = saved.tryGetProperty('right');
                if ((operand !== undefined) !== (actualOperand !== undefined) || operand !== undefined && !nativeJsonElementDeepEquals(operand, actualOperand)
                    || saved.tryGetProperty('showCus')?.valueKind === 'False')
                    mismatch('fixed filter operand');
            }
        };
        for (let index = 0; index < plan.Filter.length; index++) {
            const term = n(plan.Filter[index]);
            if (term.Condition !== null)
                check(term.Condition, actual[index]);
            else {
                const group = term.Group, saved = actual[index];
                if (saved.getProperty('pre').getString() !== n(group).Pre)
                    mismatch('filter group');
                const children = saved.tryGetProperty('conditions');
                if (children === undefined || children.getArrayLength() !== n(n(group).Conditions).length)
                    mismatch('filter group');
                const nested = saved.getProperty('conditions');
                for (let child = 0; child < n(n(group).Conditions).length; child++)
                    check(n(n(group).Conditions[child]), operations.GetArrayItem(nested, child));
            }
        }
    }
}
