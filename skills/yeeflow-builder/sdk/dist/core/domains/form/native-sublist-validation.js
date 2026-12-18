import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { requireNativeSublistObject as requireObject } from './native-sublist-support.js';
import { readRequiredNativeSublistNodeString as readNode, throwNativeSublistInvalidData as invalid } from './native-sublist-configuration.js';
import { NativeSublistLayoutSafety } from './native-sublist-layout-safety.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
/** All eight pure members of SublistValidateTool.Handler, including recursive parent/row-action checks. */
export class NativeSublistValidationSupport {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    ValidateDynamicChildren(node) {
        if (node instanceof Obj) {
            const type = text(node.get('type'));
            if (type === 'dynamic-field')
                invalid('dynamic-field is not valid inside a Workflow Form Sublist dynamic layout.');
            if (type === 'dynamic-image' || type === 'dynamic-file' || type === 'dynamic-user')
                this.ValidateDynamicChild(node, type);
            for (const child of node.get('children')?.asArray() ?? [])
                this.ValidateDynamicChildren(child);
        }
        else if (node instanceof Arr)
            for (const child of node)
                this.ValidateDynamicChildren(child);
    }
    ValidateAggregates(attrs, fieldTypes) {
        if (n(attrs).get('list-fields-summary') === null)
            return;
        const summaries = attrs.get('list-fields-summary')?.asArray() ?? invalid('Sublist attrs.list-fields-summary must be an array.'), ids = new Set(), identities = new Set();
        for (const summary of summaries)
            if (summary instanceof Obj) {
                const id = readNode(summary, 'id'), field = readNode(summary, 'field'), type = readNode(summary, 'type');
                if (ids.has(id))
                    invalid(`Sublist aggregate '${id}' is duplicated.`);
                ids.add(id);
                const fieldType = n(fieldTypes).get(field);
                if (fieldType === undefined)
                    invalid(`Sublist aggregate field '${field}' does not exist.`);
                if (!this.IsAggregateAllowed(fieldType, type))
                    invalid(`Sublist field '${field}' has type '${fieldType ?? ''}', which does not support aggregate '${type}'.`);
                const identity = `${field}\u001f${type}`;
                if (identities.has(identity))
                    invalid(`Sublist aggregate '${type}' for field '${field}' is duplicated.`);
                identities.add(identity);
                if (type === 'toArray' && summary.get('display')?.getValue(nativeJsonDomTypes.boolean) === true)
                    invalid('Sublist toArray aggregate must not be displayed.');
                const binding = summary.get('binding');
                if (binding instanceof Obj) {
                    const prefix = readNode(binding, 'prefix');
                    if (prefix !== '__variables_' && prefix !== '__list_')
                        invalid(`Sublist aggregate '${id}' has an unsupported binding prefix '${prefix}'.`);
                    readNode(binding, 'value');
                }
                else if (binding !== null)
                    invalid(`Sublist aggregate '${id}' binding must be an object when supplied.`);
            }
    }
    IsAggregateAllowed(fieldType, aggregateType) { return fieldType === 'number' ? ['total', 'avg', 'max', 'min', 'toArray'].includes(aggregateType ?? '') : fieldType === 'date' ? ['max', 'min', 'toArray'].includes(aggregateType ?? '') : aggregateType === 'toArray'; }
    ValidateDynamicChild(child, type) {
        const attrs = requireObject(child, 'attrs');
        if (text(attrs.get('source')) !== '7')
            invalid(`${type} in a Workflow Form Sublist must use source '7'.`);
        if (type === 'dynamic-image') {
            const value = attrs.get('dynamic-source');
            this.ValidateDynamicValueObject(value instanceof Obj ? value : null, 'dynamic-image', 'url');
        }
        else if (type === 'dynamic-user') {
            const value = attrs.get('users');
            this.ValidateDynamicValueObject(value instanceof Obj ? value : null, 'dynamic-user', 'value');
        }
        else if (type === 'dynamic-file') {
            const value = attrs.get('dynamic-source');
            if (!(value instanceof Arr) || value.count === 0)
                invalid("dynamic-file with source '7' requires a non-empty dynamic-source expression.");
        }
    }
    ValidateDynamicValueObject(source, type, fixedValueProperty) {
        if (source === null)
            invalid(`${type} with source '7' requires its dynamic data property.`);
        const fixed = source.get(fixedValueProperty), hasFixed = fixed instanceof Arr && fixed.count > 0, variable = source.get('variable'), hasFormula = variable instanceof Arr && variable.count > 0;
        if (hasFixed === hasFormula)
            invalid(`${type} with source '7' requires exactly one fixed value or formula expression.`);
    }
    ValidateTableColumns(listColumns, fieldIds, listBinding, sublistId, operationColumnIds, isFinal) {
        const columns = n(listColumns).get('children')?.asArray() ?? invalid('Dynamic Sublist list-columns must contain a children array.');
        if (columns.count === 0)
            invalid('Dynamic Sublist list-columns must contain at least one configured column.');
        const bindings = new Set();
        for (const column of columns)
            if (column instanceof Obj) {
                const columnId = readNode(column, 'id');
                if (text(column.get('attrs')?.get('list_control_id')) !== sublistId)
                    invalid(`Sublist table column '${columnId}' has an invalid list_control_id.`);
                const controls = column.get('children')?.asArray() ?? invalid(`Sublist table column '${columnId}' must contain a children array.`), isOperationColumn = n(operationColumnIds).has(columnId);
                if (isOperationColumn) {
                    if (controls.count === 0) {
                        if (isFinal)
                            invalid(`Sublist operation column '${columnId}' has no actions. Add the explicitly requested actions, remove the column, or validate in draft mode while it is being built.`);
                        continue;
                    }
                    for (const control of controls)
                        if (control instanceof Obj) {
                            if (control.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true)
                                invalid(`Sublist operation column '${columnId}' cannot contain a primary list field editor.`);
                            this.ValidateTableColumnChild(control, fieldIds, listBinding, sublistId, columnId);
                        }
                    continue;
                }
                if (controls.count === 0)
                    invalid(`Sublist table column '${columnId}' requires non-empty content.`);
                for (const control of controls)
                    if (control instanceof Obj) {
                        if (text(control.get('nv_label')) === 'grid_table_col_item_title_column')
                            this.ValidateFirstColumnRowActionContainer(control, fieldIds, listBinding, sublistId, columnId);
                        this.ValidateTableColumnChild(control, fieldIds, listBinding, sublistId, columnId);
                        for (const editor of NativeSublistLayoutSafety.Enumerate(control))
                            if (editor.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true) {
                                const field = readNode(editor, 'binding');
                                if (bindings.has(field))
                                    invalid(`Sublist table has a duplicate field binding '${field}'.`);
                                bindings.add(field);
                            }
                    }
            }
    }
    ValidateFirstColumnRowActionContainer(row, fieldIds, listBinding, sublistId, columnId) {
        this.ValidateTableColumnChild(row, fieldIds, listBinding, sublistId, columnId);
        const children = row.get('children')?.asArray() ?? invalid('Sublist first-column row-action container must contain children.');
        if (children.count !== 2)
            invalid('Sublist first-column row-action container must contain the field editor and action container.');
        const field = children.getAt(0);
        if (!(field instanceof Obj))
            invalid('Sublist first-column row-action container must contain the field editor and action container.');
        const operations = children.getAt(1);
        if (!(operations instanceof Obj))
            invalid('Sublist first-column row-action container must contain the field editor and action container.');
        const rowId = readNode(row, 'id');
        if (field.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) !== true)
            invalid('Sublist first-column row-action container must begin with its primary field editor.');
        this.ValidateTableColumnChild(field, fieldIds, listBinding, sublistId, rowId);
        if (text(operations.get('type')) !== 'container')
            invalid('Sublist first-column row-action container must contain an action container.');
        this.ValidateTableColumnChild(operations, fieldIds, listBinding, sublistId, rowId);
        const nodes = operations.get('children')?.asArray(), only = nodes === undefined ? null : this.Primitives.SingleOrDefaultNoPredicate(nodes);
        if (text(only?.get('type')) !== 'dropbar')
            invalid('Sublist first-column action container must contain one Dropbar.');
        return readNode(field, 'binding');
    }
    ValidateTableColumnChild(child, fieldIds, listBinding, sublistId, expectedParentId) {
        const attrs = requireObject(child, 'attrs');
        if (text(attrs.get('parent')) !== expectedParentId)
            invalid(`Sublist table child '${readNode(child, 'id')}' must set attrs.parent to its containing table node ID.`);
        const type = readNode(child, 'type'), isListField = attrs.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true;
        if (isListField) {
            const binding = readNode(child, 'binding');
            if (!n(fieldIds).has(binding) || text(attrs.get('list_field_binding')) !== listBinding || text(attrs.get('list_control_id')) !== sublistId)
                invalid(`Sublist table field '${binding}' has inconsistent editor binding metadata.`);
            const displayLabel = child.get('displayLabel')?.asArray();
            if (displayLabel === undefined || displayLabel.count < 2 || displayLabel.getAt(1)?.getValue(nativeJsonDomTypes.boolean) !== false)
                invalid(`Sublist table field '${binding}' must hide its duplicate in-cell label.`);
        }
        else if (['input', 'input_number', 'checkbox', 'datepicker', 'file-upload', 'identity-picker', 'cost-center-picker', 'organization-picker', 'location-picker', 'calculated'].includes(type))
            invalid(`Sublist table input control '${type}' must be a clone of a configured list field editor.`);
        const childId = readNode(child, 'id');
        for (const nested of child.get('children')?.asArray() ?? [])
            if (nested instanceof Obj)
                this.ValidateTableColumnChild(nested, fieldIds, listBinding, sublistId, childId);
    }
}
