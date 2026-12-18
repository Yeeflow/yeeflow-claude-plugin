import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeJsonDictionary } from '../../native-json-serializer.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
export const nativeCollectionDisplayFieldJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.CollectionDisplayField', constructorParameters: true,
    members: ['FieldName', 'Label', 'Type', 'Kind'].map(name => ({ name, type: { kind: 'string' } })) };
export const nativeCollectionStatusStyleJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.CollectionStatusStyle', constructorParameters: true,
    members: ['Value', 'Tone'].map(name => ({ name, type: { kind: 'string' } })) };
function argument(message, parameterName = null) {
    throw new NativeChildRuntimeError('ArgumentException', message + (parameterName === null || parameterName.length === 0 ? '' : ` (Parameter '${parameterName}')`), null, parameterName);
}
function nullArgument(parameterName) {
    throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${parameterName}')`, null, parameterName);
}
/** Entire DataListFieldStorageType.Resolve: all builtins and the complete anchored storage-field pattern. */
export function resolveNativeDataListFieldStorageType(fieldName) {
    switch (fieldName) {
        case 'Title':
        case '_Path': return 'input';
        case 'ListDataID': return 'input_number';
        case 'Created':
        case 'Modified': return 'datepicker';
        case 'CreatedBy':
        case 'ModifiedBy': return 'identity-picker';
    }
    if (fieldName === null)
        nullArgument('input');
    const match = /^(Text|Datetime|Decimal|Bigint|Bit)[1-9][0-9]*$/.exec(fieldName);
    // Regex \z is stricter than JS $ before a final newline. Require the entire input span.
    if (match === null || match[0].length !== fieldName.length)
        return null;
    switch (match[1]) {
        case 'Text': return 'input';
        case 'Datetime': return 'datepicker';
        case 'Decimal':
        case 'Bigint': return 'input_number';
        case 'Bit': return 'switch';
        default: return null;
    }
}
/** Complete CollectionFieldDisplayComposer, including historical style normalization and every renderer/helper. */
export class NativeCollectionFieldDisplayComposer {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    scalar(value) {
        return Val.create(value, typeof value === 'number' ? nativeJsonDomTypes.int32 : typeof value === 'boolean' ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.string, undefined, this.Primitives.JsonDomHashContext);
    }
    object(entries) { return new Obj(entries, undefined, this.Primitives.JsonDomHashContext); }
    array(values) { return new Arr(values, undefined, this.Primitives.JsonDomHashContext); }
    ReadFields(input) {
        if (input.valueKind !== 'Array')
            argument('fields must be an array.', 'input');
        const result = [];
        for (const item of input.enumerateArray()) {
            if (item.valueKind !== 'Object')
                argument('Each field must be an object.', 'input');
            const fieldName = this.RequiredAny(item, ['FieldName', 'fieldName']), label = this.RequiredAny(item, ['label', 'DisplayName', 'displayName', 'FieldName', 'fieldName']);
            let type = null;
            for (const name of ['type', 'Type', 'FieldType', 'fieldType']) {
                const value = item.tryGetProperty(name), candidate = value?.valueKind === 'String' ? value.getString() : null;
                const trimmed = candidate === null ? null : trimBuilderWhitespace(candidate);
                if (trimmed !== null && trimmed.length > 0) {
                    type = trimmed;
                    break;
                }
            }
            type ??= resolveNativeDataListFieldStorageType(fieldName);
            if (type === null)
                argument(`Field '${fieldName}' has no type and its non-standard FieldName does not identify storage type.`);
            result.push({ FieldName: fieldName, Label: label, Type: type, Kind: this.GetKind(type) });
        }
        const groups = new Map();
        for (const field of result)
            groups.set(field.FieldName, (groups.get(field.FieldName) ?? 0) + 1);
        if (result.length === 0 || [...groups.values()].some(count => count > 1))
            argument('fields must contain unique FieldNames.', 'input');
        return result;
    }
    TryReadTrustedFields(controlIntent) {
        if (controlIntent.valueKind !== 'Object')
            return null;
        const dataContext = controlIntent.tryGetProperty('dataContext');
        if (dataContext?.valueKind === 'Object') {
            const fields = dataContext.tryGetProperty('fields');
            if (fields?.valueKind === 'Array')
                return this.ReadFields(fields);
        }
        const fields = controlIntent.tryGetProperty('fields');
        return fields?.valueKind === 'Array' ? this.ReadFields(fields) : null;
    }
    ResolveFields(fieldNames, fields, argumentName) {
        if (fieldNames === null)
            return [];
        const result = [];
        for (const raw of fieldNames) {
            const fieldName = raw === null ? '' : trimBuilderWhitespace(raw);
            if (fieldName.length === 0)
                argument(`${argumentName ?? ''} contains a FieldName that is not present in fields.`, argumentName);
            const found = n(fields).tryGetValue(fieldName);
            if (!found.found)
                argument(`${argumentName ?? ''} contains a FieldName that is not present in fields.`, argumentName);
            if (result.some(existing => n(existing).FieldName === fieldName))
                argument(`${argumentName ?? ''} must not contain duplicate FieldNames.`, argumentName);
            // A Source dictionary can physically contain null; preserve it rather than inventing a missing-field rejection.
            result.push(found.value);
        }
        return result;
    }
    ReadStatusStyles(input, fields) {
        if (input === null || input.valueKind === 'Null' || input.valueKind === 'Undefined')
            return new NativeJsonDictionary({ kind: 'array', element: nativeCollectionStatusStyleJsonType });
        const element = this.NormalizeStatusStyles(input), result = new NativeJsonDictionary({ kind: 'array', element: nativeCollectionStatusStyleJsonType });
        for (const item of element.enumerateArray()) {
            if (item.valueKind !== 'Object')
                argument('Each status style must be an object.', 'input');
            const fieldName = this.Required(item, 'fieldName'), field = n(fields).tryGetValue(fieldName);
            if (!field.found || n(field.value).Kind !== 'status')
                argument('statusStyles.fieldName must refer to a status field.', 'input');
            const valuesElement = item.tryGetProperty('values');
            if (valuesElement?.valueKind !== 'Array')
                argument('statusStyles.values must be an array.', 'input');
            const values = [];
            for (const value of valuesElement.enumerateArray()) {
                const text = this.Required(value, 'value'), tone = this.Primitives.ToLowerInvariant(this.Required(value, 'tone'));
                if (!['primary', 'secondary', 'success', 'warning', 'danger', 'neutral'].includes(tone))
                    argument('status style tone must be primary, secondary, success, warning, danger, or neutral.', 'input');
                values.push({ Value: text, Tone: tone });
            }
            if (!result.tryAdd(fieldName, values))
                argument(`statusStyles must not repeat field '${fieldName}'.`, 'input');
        }
        return result;
    }
    NormalizeStatusStyles(input) {
        const entries = this.array();
        if (input.valueKind === 'Object' && input.tryGetProperty('fieldName') === undefined) {
            for (const field of input.enumerateObject())
                entries.add(this.object([['fieldName', this.scalar(field.name)], ['values', this.NormalizeValues(field.value)]]));
        }
        else {
            let items;
            switch (input.valueKind) {
                case 'Array':
                    items = [...input.enumerateArray()];
                    break;
                case 'Object':
                    items = [input];
                    break;
                default: argument('statusStyles must be an array of fieldName/values entries.');
            }
            for (const item of items) {
                if (item.valueKind !== 'Object')
                    argument('Each status style must be an object.');
                const values = item.tryGetProperty('values'), styles = item.tryGetProperty('styles');
                if (values !== undefined && styles !== undefined)
                    argument('A status style cannot contain both values and styles.');
                if (values === undefined && styles === undefined)
                    argument('Each status style requires fieldName and values.');
                entries.add(this.object([['fieldName', this.scalar(this.Required(item, 'fieldName'))], ['values', this.NormalizeValues((values ?? styles))]]));
            }
        }
        return this.Primitives.SerializeNodeToElement(entries, 'default');
    }
    NormalizeValues(values) {
        if (values.valueKind === 'Array')
            return Node.parse(values.getRawText(), undefined, {}, this.Primitives.JsonDomHashContext);
        if (values.valueKind !== 'Object')
            argument('statusStyles.values must be an array of value/tone entries.');
        const result = this.array();
        for (const value of values.enumerateObject())
            result.add(this.object([['value', this.scalar(value.name)], ['tone', Node.parse(value.value.getRawText(), undefined, {}, this.Primitives.JsonDomHashContext)]]));
        return result;
    }
    AppendColumns(columns, fields, styles, sortableFieldNames = null) {
        for (const field of n(fields)) {
            const fieldName = n(field).FieldName;
            if (styles === null)
                nullArgument('dictionary');
            const style = styles.tryGetValue(fieldName).value, sortable = sortableFieldNames?.has(fieldName) === true;
            const column = this.CreateColumn(n(field), style, sortable);
            n(columns).add(column);
        }
    }
    RendererFor(field) { return n(field).Kind === 'progress' ? 'progress' : 'dynamic-field'; }
    CreateColumn(field, styles, sortable) {
        const cell = field.Kind === 'progress' ? this.object([
            ['id', this.scalar(this.Primitives.NextGuid())], ['type', this.scalar('progress')], ['label', this.scalar('Progress bar')],
            ['attrs', this.object([['bar', this.object([
                            ['per', this.object([['value', null], ['variable', this.array([this.BuildVariable(field)])]])],
                            ['title', this.object([['value', this.scalar('')], ['variable', null]])], ['disp', this.scalar('1')],
                            ['it', this.object([['value', this.scalar('')], ['variable', null]])],
                        ])]])],
        ]) : this.object([
            ['id', this.scalar(this.Primitives.NextGuid())], ['type', this.scalar('dynamic-field')], ['label', this.scalar('Dynamic field')],
            ['attrs', this.object([
                    ['source', this.scalar('3')], ['obj-f', this.scalar(field.FieldName)],
                    ['item_style', this.object([['ty', this.object([['size', this.array([null, this.scalar(12)])], ['wei', this.scalar('0')]])]])],
                    ['common', this.object([['positioning', this.object([['widthtype', this.array([null, this.scalar('2')])]])]])],
                ])],
        ]);
        if (field.Kind === 'status' && styles !== null && styles.length > 0)
            this.ConfigureBadgeHeading(cell, field, styles);
        return this.object([
            ['id', this.scalar(this.Primitives.NextGuid())], ['mapkey', this.scalar(this.Primitives.NextGuid())], ['type', this.scalar('list-column')],
            ['attrs', this.object([
                    ['title', this.object([['value', this.scalar(field.Label)], ['variable', null]])], ['iconType', this.scalar('1')], ['sortingEnabled', this.scalar(sortable)], ['style', this.object()],
                    ['cw', this.array([null, this.scalar(160)])], ['cwu', this.array([null, this.scalar('px')])], ['sortingField', this.scalar(sortable ? field.FieldName : null)],
                ])], ['children', this.array([cell])],
        ]);
    }
    ConfigureBadgeHeading(node, field, styles) {
        node.set('type', this.scalar('heading'));
        node.set('label', this.scalar('Text'));
        node.set('attrs', this.object([
            ['heads', this.object([['ty', this.object([['size', this.array([null, this.scalar(12)])], ['wei', this.scalar('500')]])]])],
            ['headc', this.object([['title', this.object([['value', null], ['variable', this.array([this.BuildVariable(field)])]])], ['align', this.array([null, this.scalar('center')])]])],
            ['control_display', this.BuildStatusRules(field, styles, node.get('id')?.getValue(nativeJsonDomTypes.string)
                    ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', 'Generated Collection display control requires an id.'); })())],
            ['common', this.object([
                    ['padding', this.array([null, this.object([['top', this.scalar(5)], ['right', this.scalar(10)], ['bottom', this.scalar(5)], ['left', this.scalar(10)]])])],
                    ['positioning', this.object([['widthtype', this.array([null, this.scalar('0')])]])],
                ])],
        ]));
    }
    BuildStatusRules(field, styles, controlId) {
        const result = this.array();
        for (const style of styles)
            result.add(this.object([
                ['id', this.scalar(this.Primitives.NextGuid())], ['controlId', this.scalar(controlId)],
                ['formulas', this.array([this.BuildVariable(field), this.object([['type', this.scalar('op')], ['op', this.scalar('==')]]), this.object([['type', this.scalar('str')], ['value', this.scalar(n(style).Value)]])])],
                ['actions', this.object([['id', this.scalar(this.Primitives.NextGuid())], ['type', this.scalar(1)], ['attrs', this.object([
                                ['style_regulation_action', this.scalar('style_class')], ['style_regulation_action_color', null], ['action_style', this.scalar(this.StatusActionStyle(n(style).Tone))],
                            ])]])],
            ]));
        return result;
    }
    BuildVariable(field) {
        return this.object([
            ['exprType', this.scalar('variable_ctx')], ['valueType', this.scalar(field.Type)], ['id', this.scalar(field.FieldName)], ['ctx', this.scalar('__ctx_coll')],
            ['type', this.scalar('expr')], ['name', this.scalar(`Collection item:${field.Label ?? ''}`)],
        ]);
    }
    StatusActionStyle(tone) {
        const palette = tone === 'primary' ? 'primary' : tone === 'secondary' ? 'secondary' : tone === 'success' ? 'success' : tone === 'warning' ? 'warning' : tone === 'danger' ? 'danger' : 'neutral';
        return '{"normal":{"bgcolor":"var(--c--' + palette + '-light)","color":"var(--c--' + palette + '-dark)"}}';
    }
    GetKind(type) {
        const normalized = this.Primitives.ToLowerInvariant(trimBuilderWhitespace(n(type)));
        if (normalized.includes('percent') || normalized.includes('progress'))
            return 'progress';
        if (normalized.includes('date') || normalized.includes('time'))
            return 'date';
        if (normalized.includes('radio') || normalized.includes('select') || normalized.includes('status') || normalized.includes('priority'))
            return 'status';
        if (normalized.includes('number') || normalized.includes('decimal') || normalized.includes('currency') || normalized.includes('rate') || normalized.includes('amount'))
            return 'number';
        return 'text';
    }
    Required(value, property) {
        const child = value.tryGetProperty(property);
        if (child?.valueKind === 'String') {
            const text = child.getString();
            if (text !== null && !isBuilderWhitespace(text))
                return trimBuilderWhitespace(n(child.getString()));
        }
        return argument(`${property ?? ''} must be a non-empty string.`);
    }
    RequiredAny(value, properties) {
        for (const property of properties) {
            const child = value.tryGetProperty(property);
            if (child?.valueKind === 'String') {
                const text = child.getString();
                if (text !== null && !isBuilderWhitespace(text))
                    return trimBuilderWhitespace(n(child.getString()));
            }
        }
        return argument(`Field metadata must contain one of: ${properties.join(', ')}.`);
    }
}
