import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonParseError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes, readNativeFormDefinition, findNativeFormControlLocation, nativeFormDomView, nativeFormDomNode, nativeFormTraverse, NativeFormTreeVisitAction, readNativeDataListFormOptionalString, summarizeNativeDataListForm, applyNativeFormControlPresentationDefaults, setNativeFormControlOneRow, parseNativeDataListFormRules, convertNativeDataListFieldToWorkflowFormControl, resolveNativeDataListFormField } from '../core/index.js';
import { NativeListFormAgentState } from './native-form-context.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
const string = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.string);
const boolean = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.boolean);
const int32 = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.int32);
/** Complete original DataListFormSupport. All field parsing/resolution and GUID generation use their unique owners. */
export class NativeDataListFormSupport {
    Bindings;
    static FormSchemaPath = 'schemas/datalist/form/schema.json';
    static FormSamplePath = 'samples/datalist/form/default.json';
    static PublicFormSamplePath = 'samples/datalist/publicform/form/default.json';
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Read() {
        const context = this.Bindings.AgentContext.GetRequired(this.Bindings.ContextType);
        const state = context.State.Definition ?? invalidOperation('Data List Form must be initialized before this operation.');
        const value = readNativeFormDefinition(state, 'Data List Form', this.Bindings.JsonDomHashContext);
        return { Definition: value.Definition, Roots: value.Controls };
    }
    SaveAsync(definition, cancellationToken) {
        return this.Bindings.AgentContext.UpdateStateAsync(this.Bindings.ContextType, current => new NativeListFormAgentState({ ...current.State, Definition: this.Bindings.SerializeDefaultNodeToElement(definition) }), cancellationToken);
    }
    static Find(definition, controlId) {
        const location = findNativeFormControlLocation(definition, controlId);
        return location === undefined ? null : nativeFormDomNode(location.control).asObject();
    }
    static ReadId(control) {
        if (control === null)
            nullReference();
        const id = readNativeDataListFormOptionalString(control, 'id');
        return id !== null && !isBuilderWhitespace(id) ? id : invalidData('Data List Form controls must contain a non-empty id.');
    }
    static Summarize = summarizeNativeDataListForm;
    static ResolveField = resolveNativeDataListFormField;
    ConvertFieldToControl(field) {
        if (field === null)
            nullReference();
        const rules = parseNativeDataListFormRules(field.Rules, this.Bindings.JsonDomHashContext);
        if (field.Type === 'autonumber')
            rules.remove('required');
        const control = new NativeJsonDomObject(undefined, undefined, this.Bindings.JsonDomHashContext);
        control.set('id', string(NativeSampleJsonIdRegenerator.CreateId()));
        control.set('binding', string(field.FieldName));
        control.set('type', string(field.Type));
        control.set('label', string(field.DisplayName));
        control.set('readonly', boolean(rules.get('readonly')?.getValue(nativeJsonDomTypes.boolean) ?? false));
        control.set('attrs', rules.deepClone());
        control.set('fieldID', string(field.FieldId));
        control.set('isFilter', boolean(field.IsFilter));
        control.set('isUnique', boolean(field.IsUnique));
        control.set('isSystem', boolean(field.IsSystem));
        control.set('status', int32(field.Status));
        applyNativeFormControlPresentationDefaults(control, readNativeDataListFormOptionalString(rules, 'placeholder'), 'field_' + (field.FieldName ?? ''));
        if (['textarea', 'richtext', 'list', 'collection', 'comments', 'kanban', 'gantt', 'table-v2'].includes(field.Type ?? ''))
            setNativeFormControlOneRow(control);
        if (field.DefaultValue !== null && field.DefaultValue.valueKind !== 'Null' && field.DefaultValue.valueKind !== 'Undefined')
            control.set('value', NativeJsonDomNode.parse(field.DefaultValue.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext));
        if (field.Type === 'list')
            this.AddSublistDefaults(control, rules);
        return control;
    }
    ConvertFieldToWorkflowFormControl(field) {
        return convertNativeDataListFieldToWorkflowFormControl(field, () => NativeSampleJsonIdRegenerator.CreateId(), this.Bindings.JsonDomHashContext);
    }
    static InsertControls(definition, roots, sourceControls, parentControlId, beforeControlId, afterControlId) {
        if (beforeControlId !== null && afterControlId !== null)
            throw new NativeChildRuntimeError('ArgumentException', 'Provide at most one insertion anchor.');
        let target = roots;
        if (parentControlId !== null && !isBuilderWhitespace(parentControlId)) {
            const parent = this.Find(definition, trimBuilderWhitespace(parentControlId))
                ?? invalidOperation(`Data List Form parent control '${parentControlId}' was not found.`);
            const children = parent.get('children');
            target = children instanceof NativeJsonDomArray ? children : new NativeJsonDomArray();
            parent.set('children', target);
        }
        let insertionIndex = target.count;
        const anchorId = beforeControlId ?? afterControlId;
        if (anchorId !== null && !isBuilderWhitespace(anchorId)) {
            let anchorIndex = -1;
            for (let index = 0; index < target.count; index++) {
                const item = target.getAt(index);
                if (item instanceof NativeJsonDomObject && readNativeDataListFormOptionalString(item, 'id') === trimBuilderWhitespace(anchorId)) {
                    anchorIndex = index;
                    break;
                }
            }
            if (anchorIndex < 0)
                invalidOperation(`Data List Form insertion anchor '${anchorId}' was not found under the target parent.`);
            insertionIndex = beforeControlId !== null ? anchorIndex : anchorIndex + 1;
        }
        const added = [];
        if (sourceControls === null)
            nullReference();
        for (const control of sourceControls) {
            const owners = [];
            nativeFormTraverse(nativeFormDomView(control), item => {
                const owner = nativeFormDomNode(item).asObject(), oldId = readNativeDataListFormOptionalString(owner, 'id');
                if (oldId !== null && owner.get('attrs')?.get('list-fields') instanceof NativeJsonDomArray)
                    owners.push({ Control: owner, Id: oldId });
                return { action: NativeFormTreeVisitAction.Continue };
            });
            NativeSampleJsonIdRegenerator.RegenerateControlIds(control);
            const id = this.ReadId(control);
            for (const owner of owners) {
                const fields = owner.Control.get('attrs').get('list-fields').asArray();
                for (const field of fields) {
                    if (!(field instanceof NativeJsonDomObject))
                        continue;
                    const attrs = field.get('control')?.get('attrs');
                    if (attrs instanceof NativeJsonDomObject && readNativeDataListFormOptionalString(attrs, 'list_control_id') === owner.Id)
                        attrs.set('list_control_id', string(this.ReadId(owner.Control)));
                }
            }
            target.insert(insertionIndex++, control);
            added.push(id);
        }
        return added;
    }
    AddSublistDefaults(control, rules) {
        if (rules.get('list-fields') instanceof NativeJsonDomArray)
            return;
        const variables = rules.get('list-variables');
        if (!(variables instanceof NativeJsonDomArray))
            return;
        const sublistId = NativeDataListFormSupport.ReadId(control);
        const listBinding = readNativeDataListFormOptionalString(control, 'binding') ?? invalidData('Data List Form Sublist controls must contain a binding.');
        const fields = new NativeJsonDomArray();
        for (const variable of variables) {
            if (!(variable instanceof NativeJsonDomObject))
                continue;
            const sourceType = readNativeDataListFormOptionalString(variable, 'type');
            const binding = readNativeDataListFormOptionalString(variable, 'field') ?? readNativeDataListFormOptionalString(variable, 'id');
            if (sourceType === null || binding === null || isBuilderWhitespace(sourceType) || isBuilderWhitespace(binding))
                continue;
            const type = mapSublistControlType(sourceType);
            const attrs = new NativeJsonDomObject([['list_field', boolean(true)], ['list_field_binding', string(listBinding)], ['list_control_id', string(sublistId)]], undefined, this.Bindings.JsonDomHashContext);
            this.ApplySublistEditorSourceAttributes(sourceType, variable, attrs);
            const field = new NativeJsonDomObject(undefined, undefined, this.Bindings.JsonDomHashContext);
            field.set('idx', string(readNativeDataListFormOptionalString(variable, 'idx') ?? NativeSampleJsonIdRegenerator.CreateId()));
            field.set('id', string(binding));
            field.set('name', string(readNativeDataListFormOptionalString(variable, 'name') ?? binding));
            field.set('type', string(sourceType));
            field.set('editable', boolean(variable.get('editable')?.getValue(nativeJsonDomTypes.boolean) ?? true));
            const editor = new NativeJsonDomObject(undefined, undefined, this.Bindings.JsonDomHashContext);
            editor.set('id', string(NativeSampleJsonIdRegenerator.CreateId()));
            editor.set('type', string(type));
            editor.set('binding', string(binding));
            editor.set('label', string(readNativeDataListFormOptionalString(variable, 'name') ?? binding));
            editor.set('attrs', attrs);
            field.set('control', editor);
            fields.add(field);
        }
        if (fields.count > 0)
            control.get('attrs').set('list-fields', fields);
    }
    ApplySublistEditorSourceAttributes(sourceType, variable, attributes) {
        // Source parses value before deciding whether the particular source type consumes it.
        const value = this.ReadListVariableValue(variable);
        if (sourceType === 'metadata' || sourceType === 'mutiple-metadata') {
            copyAttribute(value, 'source', attributes, 'source');
            copyAttribute(value, 'categoryId', attributes, 'categoryId');
            return;
        }
        if (sourceType !== 'lookup')
            return;
        copyAttribute(value, 'AppID', attributes, 'appid');
        copyAttribute(value, 'ListID', attributes, 'listid');
        attributes.set('listfield', string(readFieldName(variable.get('displayFieldName')) ?? readFieldName(value?.get('displayFieldName') ?? null)
            ?? readFieldName(value?.get('listfield') ?? null) ?? readFieldName(value?.get('listField') ?? null) ?? readFieldName(value?.get('displayField') ?? null) ?? 'Title'));
    }
    ReadListVariableValue(variable) {
        const value = variable.get('value');
        if (value instanceof NativeJsonDomObject)
            return value;
        const text = readNativeDataListFormOptionalString(variable, 'value');
        if (text === null || isBuilderWhitespace(text))
            return null;
        try {
            return NativeJsonDomNode.parse(text, undefined, {}, this.Bindings.JsonDomHashContext)?.asObject() ?? null;
        }
        catch (error) {
            if (error instanceof NativeJsonParseError)
                return null;
            throw error;
        }
    }
}
function copyAttribute(source, sourceProperty, target, targetProperty) {
    const value = source?.get(sourceProperty);
    if (value != null)
        target.set(targetProperty, value.deepClone());
}
function readFieldName(node) {
    if (node instanceof NativeJsonDomValue) {
        const name = node.tryGetValue(nativeJsonDomTypes.string);
        if (name.success && name.value !== null && !isBuilderWhitespace(name.value))
            return trimBuilderWhitespace(name.value);
    }
    return node instanceof NativeJsonDomObject ? readNativeDataListFormOptionalString(node, 'FieldName') ?? readNativeDataListFormOptionalString(node, 'fieldName') : null;
}
function mapSublistControlType(sourceType) {
    switch (sourceType) {
        case 'text': return 'input';
        case 'number': return 'input_number';
        case 'boolean': return 'switch';
        case 'date': return 'datepicker';
        case 'file': return 'file-upload';
        case 'metadata': return 'metadata';
        case 'user': return 'identity-picker';
        case 'costcenter': return 'cost-center-picker';
        case 'groupselect': return 'organization-picker';
        case 'location': return 'location-picker';
        case 'lookup': return 'lookup';
        case 'img': return 'icon-upload';
        case 'mutiple-metadata': return 'mutiple-metadata';
        default: return 'input';
    }
}
