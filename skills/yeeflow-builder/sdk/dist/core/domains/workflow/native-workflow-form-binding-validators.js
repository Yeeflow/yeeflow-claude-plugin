// Complete WorkflowListFieldBindingValidator.cs and WorkflowFilterBindingValidator.cs.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable, anyNativeListSequence } from '../list/native-definition-projection.js';
import { convertNativeDataListFieldToWorkflowFormControl } from '../list/native-field-definition.js';
function read(value, name) { const item = value.tryGetProperty(name); return item?.valueKind === 'String' ? item.getString() : null; }
function issue(Code, Path, Message, Fragment, SuggestedFix = null) {
    return { Code, Path, Message, Fragment, SchemaPath: null, SuggestedFix };
}
export function validateNativeWorkflowFormListFieldBindings(definition, list, variables, primitives) {
    const issues = [];
    if (list === null)
        return issues;
    function visit(value, path) {
        if (value.valueKind === 'Array') {
            let index = 0;
            for (const item of value.enumerateArray())
                visit(item, `${path}[${index++}]`);
            return;
        }
        if (value.valueKind !== 'Object')
            return;
        const binding = read(value, 'binding'), nativeBinding = binding?.startsWith('____customListFields_') === true, flag = value.tryGetProperty('isListControl'), nativeControl = flag?.valueKind === 'True', nativeName = read(value, 'nv_label');
        const workflowVariable = binding !== null && variables !== null && (anyNativeListSequence(variables.Basic, variable => n(variable).Id === binding)
            || anyNativeListSequence(variables.ListReferences, variable => n(variable).Id === binding) || anyNativeListSequence(variables.Filters, variable => n(variable).Id === binding)
            || anyNativeListSequence(variables.TemporaryVariables, variable => n(variable).Id === binding));
        let field = null;
        for (const candidate of nativeListEnumerable(n(list).Fields))
            if (binding !== null && (binding === n(candidate).FieldId || binding === '____customListFields_' + (n(candidate).InternalName ?? ''))
                || !workflowVariable && nativeName === 'field_' + (n(candidate).FieldName ?? '')) {
                field = candidate;
                break;
            }
        if (field !== null || nativeBinding || nativeControl) {
            const expected = field === null ? null : convertNativeDataListFieldToWorkflowFormControl(field, () => primitives.CreateSampleId(), primitives.JsonDomHashContext);
            if (expected === null || ['isListControl', 'identifier', 'InternalName', 'fieldID', 'binding'].some(key => {
                const actual = value.tryGetProperty(key);
                return actual === undefined || !Node.deepEquals(Node.parse(actual.getRawText(), undefined, {}, primitives.JsonDomHashContext), expected.get(key));
            })) {
                const target = field === null ? 'a trusted Data List field' : `field '${field.InternalName ?? ''}' (fieldName='${field.FieldName ?? ''}', fieldID='${field.FieldId ?? ''}')`;
                const fix = `Remove this invalid generic control with form_delete_control, then use addListField with fields referencing ${target}. For a read-only field pass properties:[{path:'/readonly',value:true}]; preserve requested label overrides. Do not bind a generic control to a FieldID.`;
                issues.push(issue('LIST_FIELD_BINDING_INVALID', path, fix, value.clone(), fix));
            }
        }
        const form = value.tryGetProperty('formdef');
        if (form !== undefined)
            visit(form, path + '.formdef');
        const children = value.tryGetProperty('children');
        if (children !== undefined)
            visit(children, path + '.children');
    }
    visit(definition, '$');
    return issues;
}
export function validateNativeWorkflowFormFilterBindings(form, variables) {
    const issues = [];
    function visit(value, path) {
        if (value.valueKind === 'Array') {
            let index = 0;
            for (const child of value.enumerateArray())
                visit(child, `${path}[${index++}]`);
            return;
        }
        if (value.valueKind !== 'Object')
            return;
        const type = read(value, 'type'), binding = read(value, 'binding');
        const producer = ['search-filter', 'select-filter', 'check-filter', 'radio-filter', 'range-filter', 'check-range', 'date-filter', 'hierarchy-filter', 'relative-period', 'sorting-filters'].includes(type);
        if (producer || binding?.startsWith('__filter_') === true) {
            const id = binding?.startsWith('__filter_') === true ? binding.slice(9) : null;
            let count = null;
            if (id !== null && !isBuilderWhitespace(id) && variables !== null) {
                count = 0;
                for (const variable of nativeListEnumerable(variables.Filters))
                    if (n(variable).Id === id)
                        count++;
            }
            if (id === null || isBuilderWhitespace(id) || count !== 1)
                issues.push(issue('FILTER_VARIABLE_BINDING_INVALID', path + '.binding', `Control '${type ?? ''}' must bind to one registered Workflow filter variable. WorkflowAgent must register the logical ID in variables.filter with workflow_upsert_variable, then bind '__filter_<id>'; never retain a Sample binding or use a basic variable.`, value.clone()));
        }
        const definition = value.tryGetProperty('formdef');
        if (definition !== undefined)
            visit(definition, path + '.formdef');
        const children = value.tryGetProperty('children');
        if (children !== undefined)
            visit(children, path + '.children');
    }
    visit(form, '$');
    return issues;
}
