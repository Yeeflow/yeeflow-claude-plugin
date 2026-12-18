import { NativeJsonElement, NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { isNativeFormAnalyticsControlType } from '../form/native-control-build.js';
import { NativeControlOperationKind } from '../form/native-control-tool-support.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
export const nativeAnalyticsControlSchemaDirectory = 'schemas/control';
export const nativeAnalyticsControlSchemaScopes = ['control'];
export const nativeAnalyticsFilterOperators = new Map([
    ['equals', '0'], ['lessThanOrEqual', '1'], ['greaterThanOrEqual', '2'], ['greaterThan', '3'], ['lessThan', '4'], ['notEqual', '5'],
    ['empty', '6'], ['notEmpty', '7'], ['startsWith', '8'], ['in', '9'], ['contains', '10'], ['endsWith', '14'], ['between', '16'], ['notIn', '17'], ['notContains', '18'],
]);
export class NativeAnalyticsFormulaRequest {
    Key;
    Requirement;
    constructor(Key, Requirement) {
        this.Key = Key;
        this.Requirement = Requirement;
    }
}
export class NativeAnalyticsDirectFormulaRequest {
    Key;
    Source;
    constructor(Key, Source) {
        this.Key = Key;
        this.Source = Source;
    }
}
export class NativeAnalyticsConfigurationContinuationState {
    ControlType;
    Formulas;
    DirectFormulasApplied;
    constructor(ControlType, Formulas, DirectFormulasApplied) {
        this.ControlType = ControlType;
        this.Formulas = Formulas;
        this.DirectFormulasApplied = DirectFormulasApplied;
    }
}
const ns = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.AnalyticsControlConfigureTool+';
export const nativeAnalyticsFormulaRequestJsonType = { kind: 'object', name: ns + 'FormulaRequest', constructorParameters: true,
    members: [{ name: 'Key', type: { kind: 'string' } }, { name: 'Requirement', type: { kind: 'string' } }] };
export const nativeAnalyticsDirectFormulaRequestJsonType = { kind: 'object', name: ns + 'DirectFormulaRequest', constructorParameters: true,
    members: [{ name: 'Key', type: { kind: 'string' } }, { name: 'Source', type: { kind: 'json-element' } }] };
export const nativeAnalyticsConfigurationContinuationJsonType = { kind: 'object', name: ns + 'ContinuationState', constructorParameters: true, members: [
        { name: 'ControlType', type: { kind: 'string' } }, { name: 'Formulas', type: { kind: 'array', element: nativeAnalyticsFormulaRequestJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
        { name: 'DirectFormulasApplied', type: { kind: 'int32' } },
    ] };
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
/** All pure original AnalyticsControlConfigureTool helpers. Runtime owns BuildFilters and Catalog/context orchestration. */
export class NativeAnalyticsControlConfiguration {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Object() { return new Obj(undefined, undefined, this.Primitives.HashContext); }
    AddConfigurationValue(target, name, value) {
        if (value === null || typeof value === 'string' && isBuilderWhitespace(value))
            return;
        const element = value instanceof NativeJsonElement ? value : value instanceof NativeJsonDocument ? value.rootElement.clone() : this.Primitives.SerializeDefaultObjectToElement(value);
        n(target).set(name, Node.parse(element.getRawText(), undefined, {}, this.Primitives.HashContext));
    }
    ConfigureExtensionEnvelope(extension, type, controlId) {
        if (controlId === null || isBuilderWhitespace(controlId))
            throw new NativeChildRuntimeError('InvalidOperationException', 'Analytics control must have an id before its extension can be configured.');
        n(extension).set('category', str('___Pivot___'));
        extension.set('key', str(type === 'pivot-table' ? 'PivotTable' : type));
        extension.set('i', str(controlId));
    }
    GetOrCreateExtensionAttributes(extension) {
        const attributes = n(extension).get('attr');
        if (attributes instanceof Obj)
            return attributes;
        const migrated = this.Object();
        for (const [key, value] of [...extension]) {
            if (['category', 'key', 'i', 'attr'].includes(key))
                continue;
            migrated.set(key, value?.deepClone() ?? null);
            extension.remove(key);
        }
        extension.set('attr', migrated);
        return migrated;
    }
    ConfigureSource(exts, source) {
        source = this.RequireJsonKind(source, 'Object', 'configuration.source');
        n(exts).set('AppID', str(this.ReadAppId(source)));
        exts.set('ListID', str(this.ReadRequiredString(source, 'listId')));
        exts.set('ListSetID', str(this.ReadRequiredString(source, 'listSetId')));
    }
    BuildDimensions(source, mapKeys, name) {
        source = this.RequireJsonKind(source, 'Array', `configuration.${name}`);
        if (source.getArrayLength() === 0)
            return new Arr();
        const result = new Arr();
        let index = 0;
        for (const item of source.enumerateArray()) {
            const dimension = this.RequireJsonKind(item, 'Object', `configuration.${name}[${this.Primitives.FormatCurrentCultureInt32(index)}]`), field = this.ReadRequiredString(dimension, 'field'), value = dimension.tryGetProperty('function');
            const funcName = value === undefined ? 'none' : this.ReadNonEmptyString(value, 'function');
            let func;
            switch (funcName) {
                case 'none':
                    func = '';
                    break;
                case 'date':
                    func = 'DATE';
                    break;
                case 'day':
                    func = 'DAY';
                    break;
                case 'month':
                    func = 'MONTH';
                    break;
                case 'quarter':
                    func = 'QUARTER';
                    break;
                case 'year':
                    func = 'YEAR';
                    break;
                default: argument('Dimension function must be none, date, day, month, quarter, or year.');
            }
            const id = mapKeys ? func.length === 0 ? field : `${field}_${func}` : this.ReadOptionalString(dimension, 'fieldId') ?? field;
            const output = this.Object();
            output.set('fieldName', str(field));
            output.set('func', str(func));
            output.set('id', str(id));
            if (mapKeys)
                output.set('mapkey', str('pt_c_' + this.Primitives.FormatCurrentCultureInt32(index)));
            result.add(output);
            index = (index + 1) | 0;
        }
        return result;
    }
    BuildMeasures(source, type) {
        source = this.RequireJsonKind(source, 'Array', 'configuration.values');
        if (source.getArrayLength() === 0)
            argument('configuration.values must be a non-empty array.');
        const result = new Arr();
        let index = 0;
        for (const item of source.enumerateArray()) {
            const measure = this.RequireJsonKind(item, 'Object', `configuration.values[${this.Primitives.FormatCurrentCultureInt32(index)}]`), field = this.ReadRequiredString(measure, 'field'), aggregation = this.ReadRequiredString(measure, 'aggregation');
            let func;
            switch (aggregation) {
                case 'count':
                    func = 'COUNT';
                    break;
                case 'countDistinct':
                    func = 'COUNT_DISTINCT';
                    break;
                case 'sum':
                    func = 'SUM';
                    break;
                case 'avg':
                    func = 'AVG';
                    break;
                case 'max':
                    func = 'MAX';
                    break;
                case 'min':
                    func = 'MIN';
                    break;
                default: argument('Unsupported measure aggregation.');
            }
            const id = type === 'pivot-table' ? `${field}_${func}` : this.ReadOptionalString(measure, 'fieldId') ?? (type === 'summary' ? field : `${field}_${func}`);
            const output = this.Object();
            output.set('fieldName', str(field));
            output.set('func', str(func));
            output.set('id', str(id));
            if (type === 'pivot-table')
                output.set('mapkey', str('pt_c_' + this.Primitives.FormatCurrentCultureInt32(index)));
            result.add(output);
            index = (index + 1) | 0;
        }
        return result;
    }
    ConfigureVariant(exts, type, value) {
        const variant = this.ReadNonEmptyString(value, 'configuration.variant');
        let chartType;
        switch (type + ':' + variant) {
            case 'pie-chart:pie':
                chartType = '0';
                break;
            case 'line-chart:line':
                chartType = '1';
                break;
            case 'line-chart:area':
                chartType = '6';
                break;
            case 'bar-chart:column':
                chartType = '2';
                break;
            case 'bar-chart:stacked-column':
                chartType = '3';
                break;
            case 'bar-chart:bar':
                chartType = '4';
                break;
            case 'bar-chart:stacked-bar':
                chartType = '5';
                break;
            case 'funnel-chart:funnel':
                chartType = '7';
                break;
            case 'dashboard-chart:gauge':
                chartType = '9';
                break;
            case 'colorblock-chart:heatmap':
                chartType = '10';
                break;
            case 'pivot-table:pivot':
            case 'summary:summary':
                chartType = null;
                break;
            default: argument(`Variant '${variant}' is not supported by analytics control type '${type}'.`);
        }
        if (type === 'pivot-table')
            n(exts).set('modelType', Val.create(3, nativeJsonDomTypes.int32));
        else if (chartType !== null)
            n(exts).set('chartType', str(chartType));
    }
    ConfigureScaleRange(exts, type, value) {
        if (type !== 'dashboard-chart')
            argument('scaleRange is supported only by dashboard-chart.');
        value = this.RequireJsonKind(value, 'Object', 'configuration.scaleRange');
        const start = value.tryGetProperty('start');
        if (start === undefined)
            argument('scaleRange requires numeric start and end.');
        const end = value.tryGetProperty('end');
        if (end === undefined || start.valueKind !== 'Number' || end.valueKind !== 'Number')
            argument('scaleRange requires numeric start and end.');
        if (this.Primitives.GetDouble(start) > this.Primitives.GetDouble(end))
            argument('scaleRange.start cannot exceed scaleRange.end.');
        n(exts).set('scaleRange', Node.parse(value.getRawText(), undefined, {}, this.Primitives.HashContext));
    }
    ConfigureSort(settings, value, supportedSorts) {
        const sort = this.ReadNonEmptyString(value, 'configuration.sort');
        let persisted;
        switch (sort) {
            case 'categoryAscending':
                persisted = 'categoryField_0';
                break;
            case 'categoryDescending':
                persisted = 'categoryField_1';
                break;
            case 'subCategoryAscending':
                persisted = 'subCategoryField_0';
                break;
            case 'subCategoryDescending':
                persisted = 'subCategoryField_1';
                break;
            case 'valueAscending':
                persisted = 'valueField_0';
                break;
            case 'valueDescending':
                persisted = 'valueField_1';
                break;
            default: argument('sort must be categoryAscending, categoryDescending, subCategoryAscending, subCategoryDescending, valueAscending, or valueDescending.');
        }
        const rows = this.Count(settings, 'rows'), values = this.Count(settings, 'values');
        if (persisted.startsWith('categoryField') && rows < 1)
            argument('Category sorting requires a first row dimension.');
        if (persisted.startsWith('subCategoryField') && rows < 2)
            argument('Sub-category sorting requires a second row dimension.');
        if (persisted.startsWith('valueField') && values < 1)
            argument('Value sorting requires a value measure.');
        if (!n(supportedSorts).has(persisted))
            argument(`The current analytics control Schema does not support sort '${sort}'.`);
        settings.set('sort', str(persisted));
    }
    ValidateSettings(type, settings) {
        const rows = this.Count(settings, 'rows'), columns = this.Count(settings, 'columns'), values = this.Count(settings, 'values');
        if (values === 0)
            argument(`Analytics control '${type}' requires at least one value measure.`);
        if (type === 'bar-chart' || type === 'line-chart') {
            const dimensionless = type === 'bar-chart' && rows === 0 && values === 2, invalidRows = rows < 1 || rows > 2, invalidValues = values < 1 || values > 2, invalidColumns = columns !== 0, conflicting = rows === 2 && values === 2;
            if (invalidRows && !dimensionless || invalidValues || invalidColumns || conflicting)
                argument(type === 'bar-chart' ? "Analytics control 'bar-chart' requires one or two rows, except that exactly two value measures may be configured without rows; a second row and second value cannot be combined." : `Analytics control '${type}' requires one or two rows and values.`);
            return;
        }
        if (type === 'summary' || type === 'dashboard-chart') {
            if (rows !== 0 || columns !== 0 || values !== 1)
                argument(`Analytics control '${type}' supports exactly one value and no rows or columns.`);
            return;
        }
        if (type === 'pie-chart' || type === 'funnel-chart') {
            if (rows < 1 || rows > 2 || columns !== 0 || values !== 1)
                argument(type === 'pie-chart' ? "Analytics control 'pie-chart' requires one or two rows, no columns, and one value." : "Analytics control 'funnel-chart' requires one semantic row, no columns, and one value.");
            if (type === 'funnel-chart') {
                const funnelRows = settings.get('rows');
                if (funnelRows instanceof Arr && funnelRows.count === 1)
                    funnelRows.add(null);
            }
            return;
        }
        if (type === 'colorblock-chart') {
            if (rows !== 1 || columns !== 1 || values !== 1)
                argument("Analytics control 'colorblock-chart' requires exactly one row, one column, and one value.");
            return;
        }
        if (type === 'pivot-table') {
            if (rows === 0 || values === 0)
                argument("Analytics control 'pivot-table' requires rows and at least one value; columns may be empty.");
            return;
        }
        if (rows === 0 || columns !== 0 || values !== 1)
            argument(`Analytics control '${type}' requires rows and one value, with no columns.`);
    }
    EnsureCreateSelections(type, operation, configuration) {
        if (n(operation).Kind !== NativeControlOperationKind.Create)
            return;
        if (configuration.tryGetProperty('values') === undefined)
            argument('Creating an analytics control requires configuration.values.');
        if (!['summary', 'dashboard-chart', 'bar-chart'].includes(type) && configuration.tryGetProperty('rows') === undefined)
            argument(`Creating analytics control '${type}' requires configuration.rows.`);
        if (type === 'colorblock-chart' && configuration.tryGetProperty('columns') === undefined)
            argument(`Creating analytics control '${type}' requires configuration.columns.`);
    }
    Count(settings, name) { const values = n(settings).get(name); return values instanceof Arr ? values.count : 0; }
    RequireAnalyticsType(control) {
        const value = n(control).get('type');
        if (value instanceof Val) {
            const result = value.tryGetValue(nativeJsonDomTypes.string);
            if (result.success && isNativeFormAnalyticsControlType(result.value))
                return result.value;
        }
        throw new NativeChildRuntimeError('InvalidOperationException', 'analytics_control_configure requires an analytics control root.');
    }
    ReadAppId(source) {
        source = this.RequireJsonKind(source, 'Object', 'source');
        const value = source.tryGetProperty('appId');
        if (value === undefined)
            argument('source.appId is required.');
        if (value.valueKind === 'String' && !isBuilderWhitespace(value.getString()))
            return trimBuilderWhitespace(value.getString());
        if (value.valueKind === 'Number')
            return value.getRawText();
        return argument('source.appId must be a non-empty string or integer.');
    }
    ReadRequiredString(source, name) { source = this.RequireJsonKind(source, 'Object', `object containing '${name}'`); const value = source.tryGetProperty(name); return value === undefined ? argument(`${name} is required.`) : this.ReadNonEmptyString(value, name); }
    ReadOptionalString(source, name) { source = this.RequireJsonKind(source, 'Object', `object containing '${name}'`); const value = source.tryGetProperty(name); return value === undefined ? null : this.ReadNonEmptyString(value, name); }
    ReadNonEmptyString(value, name) { return value.valueKind === 'String' && !isBuilderWhitespace(value.getString()) ? trimBuilderWhitespace(value.getString()) : argument(`${name} must be a non-empty string.`); }
    RequireJsonKind(value, expectedKind, name) { if (value.valueKind === expectedKind)
        return value; return argument(`${name} must be a JSON ${{ Undefined: 'undefined', Object: 'object', Array: 'array', String: 'string', Number: 'number', True: 'true', False: 'false', Null: 'null' }[expectedKind]}; quoted JSON is not supported.`); }
}
/** Complete original FormulaToolResources.HasExactString and MatchesContextIdReference. */
export function hasExactNativeAnalyticsReferenceString(element, name, expected) {
    const property = element.tryGetProperty(name);
    return property !== undefined && property.valueKind === 'String' && property.getString() === expected;
}
export function matchesNativeAnalyticsContextIdReference(reference, prefix, contextId) {
    return hasExactNativeAnalyticsReferenceString(reference, 'type', 'expr') && hasExactNativeAnalyticsReferenceString(reference, 'exprType', 'variable')
        && hasExactNativeAnalyticsReferenceString(reference, 'valueType', 'string') && hasExactNativeAnalyticsReferenceString(reference, 'id', prefix + (contextId ?? ''))
        && hasExactNativeAnalyticsReferenceString(reference, 'name', contextId) && reference.tryGetProperty('key') === undefined && reference.tryGetProperty('ctx') === undefined;
}
