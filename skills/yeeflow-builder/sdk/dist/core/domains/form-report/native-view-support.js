import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { getNativeDataListLayoutSettingValidationError } from '../list/native-layout-contract.js';
import { NativeReportNullReferenceError } from '../report/native-backing-list.js';
const requiredSource = (source) => {
    if (source === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", undefined, 'source');
    return source;
};
/** Complete ApplyDefaultViewDetail/ForDataListValidation. Unchanged layouts keep their original reference/extension data. */
export function applyCompleteNativeFormReportDefaultViewDetail(views, allowViewDetails, hashContext) {
    return requiredSource(views).map(view => {
        if (view === null)
            throw new NativeReportNullReferenceError();
        if (!view.IsDefault)
            return view;
        const layout = NativeJsonDomNode.parse(view.LayoutView.getRawText(), undefined, {}, hashContext)?.asObject() ?? new NativeJsonDomObject(undefined, undefined, hashContext);
        layout.set('Attr_IsViewDetail', NativeJsonDomValue.create(allowViewDetails, nativeJsonDomTypes.boolean));
        return { ...view, LayoutView: new NativeJsonElement(layout.toJsonString('context'), { maxDepth: 224 }) };
    });
}
export function completeNativeFormReportViewsForDataListValidation(views, hashContext) {
    return requiredSource(views).map(view => {
        if (view === null)
            throw new NativeReportNullReferenceError();
        if (view.LayoutView.tryGetProperty('Attr_IsViewDetail') === undefined)
            return view;
        const layout = NativeJsonDomNode.parse(view.LayoutView.getRawText(), undefined, {}, hashContext)?.asObject() ?? new NativeJsonDomObject(undefined, undefined, hashContext);
        layout.remove('Attr_IsViewDetail');
        return { ...view, LayoutView: new NativeJsonElement(layout.toJsonString('context'), { maxDepth: 224 }) };
    });
}
const otherFieldType = { kind: 'object', name: 'FormReportViewFieldValidator.OtherField', members: [{ name: 'OtherField', type: { kind: 'json-element' } }] };
const invalid = (message) => { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); };
function isFieldBinding(path) {
    return path.endsWith('.FieldName') || path.endsWith('.SortName') && (path.startsWith('LayoutView.sort[') || path.startsWith('LayoutView.Sort['))
        || path.endsWith('.left') && (path.startsWith('LayoutView.filter[') || path.startsWith('LayoutView.Filter['))
        || ['LayoutView.TitleField', 'LayoutView.ImageField', 'LayoutView.SummaryField', 'LayoutView.TaskNameField', 'LayoutView.StartDateField', 'LayoutView.EndDateField',
            'LayoutView.GroupByField', 'LayoutView.ColorClass', 'LayoutView.Columns.StartTime', 'LayoutView.Columns.EndTime', 'LayoutView.Columns.DateTime',
            'LayoutView.Columns.Title', 'LayoutView.Columns.SubTitle', 'LayoutView.Columns.Description', 'Ext1.TitleField', 'Ext1.CoverField', 'Ext1.CategoryField'].includes(path);
}
/** Full FormReportViewFieldValidator; the actual sole shared DataListLayoutContract supplies setting validation. */
export function validateCompleteNativeFormReportViewFields(view, fields, getSettingValidationError = getNativeDataListLayoutSettingValidationError) {
    if (view === null)
        throw new NativeReportNullReferenceError();
    if (view.Type === 998) {
        const otherFields = view.LayoutView.tryGetProperty('OtherField');
        if (otherFields !== undefined) {
            const error = getSettingValidationError(998, new NativeJsonElement(serializeNativeJson({ OtherField: otherFields }, otherFieldType, 'default')));
            if (error !== null)
                invalid(error);
        }
    }
    const sourceFields = requiredSource(fields), byName = new Map();
    for (const field of sourceFields) {
        if (field === null)
            throw new NativeReportNullReferenceError();
        if (field.FieldName === null)
            throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", undefined, 'key');
        if (byName.has(field.FieldName))
            throw new NativeJsonValueError('ArgumentException', `An item with the same key has already been added. Key: ${field.FieldName}`);
        byName.set(field.FieldName, field);
    }
    const requireKnown = (name, path) => {
        const field = name === null || isBuilderWhitespace(name) ? undefined : byName.get(name);
        if (field === undefined)
            return invalid(`${path} references unknown backing List FieldName '${name ?? ''}'.`);
        return field;
    };
    function visit(element, path) {
        if (element.valueKind === 'String') {
            if (isFieldBinding(path))
                requireKnown(element.getString(), path);
            return;
        }
        if (element.valueKind === 'Array') {
            let index = 0;
            for (const child of element.enumerateArray())
                visit(child, `${path}[${index++}]`);
            return;
        }
        if (element.valueKind !== 'Object')
            return;
        const name = element.tryGetProperty('FieldName');
        if (name?.valueKind === 'String') {
            const id = element.tryGetProperty('FieldID');
            if (id?.valueKind === 'String') {
                const field = requireKnown(name.getString(), `${path}.FieldName`);
                if (id.getString() !== field.FieldId)
                    invalid(`${path}.FieldID does not match backing List field '${field.FieldName ?? ''}'.`);
            }
        }
        for (const property of element.enumerateObject())
            if (property.name !== 'ExternalSetting')
                visit(property.value, `${path}.${property.name}`);
    }
    visit(view.LayoutView, 'LayoutView');
    if (view.Ext1?.valueKind === 'Object')
        for (const property of ['TitleField', 'CoverField', 'CategoryField']) {
            const descriptor = view.Ext1.tryGetProperty(property);
            if (descriptor !== undefined)
                visit(descriptor, `Ext1.${property}`);
        }
}
