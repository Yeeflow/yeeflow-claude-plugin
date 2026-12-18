import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { nativeListObject as n, anyNativeListSequence as any } from '../list/native-definition-projection.js';
export const nativeControlSortingBindingFrameKind = 'sorting-filter-bindings';
export class NativeControlSortingProducerContext {
    VariableIds;
    constructor(VariableIds) {
        this.VariableIds = VariableIds;
    }
}
export class NativeControlQueryField {
    FieldName;
    constructor(FieldName) {
        this.FieldName = FieldName;
    }
}
export class NativeControlQuerySource {
    ListID;
    Type;
    Fields;
    constructor(ListID, Type, Fields) {
        this.ListID = ListID;
        this.Type = Type;
        this.Fields = Fields;
    }
}
export const nativeControlSortingProducerContextJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.ControlQueryFormulaSupport+SortingProducerContext', constructorParameters: true,
    members: [{ name: 'VariableIds', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] };
export const nativeControlQueryFieldJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.ControlQueryFormulaSupport+QueryField', constructorParameters: true,
    members: [{ name: 'FieldName', type: { kind: 'string' } }] };
export const nativeControlQuerySourceJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.ControlQueryFormulaSupport+QuerySource', constructorParameters: true, members: [
        { name: 'ListID', type: { kind: 'string' } }, { name: 'Type', type: { kind: 'int32', nullable: true } },
        { name: 'Fields', type: { kind: 'array', element: nativeControlQueryFieldJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    ] };
export const nativeControlQuerySourceJsonOptions = 'web';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** Complete pure Source sorting guards, confirmation and full-text final assembly. Runtime owns original context/service ordering. */
export class NativeControlQueryFormulaSupportCore {
    HashContext;
    Primitives;
    constructor(HashContext, Primitives) {
        this.HashContext = HashContext;
        this.Primitives = Primitives;
    }
    RequireSource(control) {
        const listId = n(control).get('attrs')?.get('data')?.get('list')?.get('ListID')?.toString() ?? null;
        return listId !== null && listId.length > 0 ? listId : argument('Select a data source before configuring search or sorting.');
    }
    ValidateSortingReference(control, expression) {
        if (!['data-list', 'collection', 'kanban', 'gallery', 'timeline-h', 'timeline-v'].includes(n(control).get('type')?.toString() ?? ''))
            argument('This control does not support sortingfilter.');
        this.RequireSource(control);
        if (n(expression).count !== 1)
            argument('sortingfilter requires one direct sorting-filter variable reference.');
        const token = expression.getAt(0);
        if (!(token instanceof Obj) || token.get('type')?.toString() !== 'expr' || token.get('exprType')?.toString() !== 'variable'
            || token.get('valueType')?.toString() !== 'string' || any(token, pair => !['type', 'exprType', 'valueType', 'id', 'name'].includes(pair[0])))
            argument('sortingfilter requires one direct sorting-filter variable reference.');
        const id = token.get('id')?.toString() ?? null;
        if (id === null || !id.startsWith('__filter_'))
            argument('sortingfilter requires one direct sorting-filter variable reference.');
        return id;
    }
    ValidateSortingConfirmation(id, producer, bindings) {
        const count = producer !== null ? this.Primitives.Count(producer.VariableIds, value => value === id.slice(9))
            : bindings === null ? null : this.Primitives.Count(bindings, binding => n(binding).FilterVariableId === id.slice(9));
        if (count !== 1)
            argument('The variable must be confirmed by a sorting-filters binding in the trusted context.');
    }
    ReadQuerySource(value) { return deserializeNativeJson(value.getRawText(), nativeControlQuerySourceJsonType, nativeControlQuerySourceJsonOptions); }
    BuildFullText(fields, expression, sourceType, sourceFields) {
        if (sourceType === 64)
            argument('Data Report sources do not support fulltext.');
        if (sourceFields === null || sourceType === null)
            argument('Full-text search requires trusted source type and field metadata.');
        if (fields === null || fields.valueKind !== 'Array' || fields.getArrayLength() === 0)
            argument('fullText requires a non-empty fields array.');
        const names = new Arr(), used = new Set();
        for (const field of fields.enumerateArray()) {
            const name = field.valueKind === 'String' ? field.getString() : null;
            if (name === null || isBuilderWhitespace(name) || !sourceFields.includes(name) || used.has(name))
                argument('Full-text fields must be distinct FieldNames from the bound source.');
            used.add(name);
            names.add(Val.create(name, nativeJsonDomTypes.string));
        }
        const query = new Obj(undefined, undefined, this.HashContext);
        query.set('fields', names);
        query.set('value', expression);
        return new Arr([query]);
    }
}
