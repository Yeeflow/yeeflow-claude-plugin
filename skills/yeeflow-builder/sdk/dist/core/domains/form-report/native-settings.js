import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
const systemKeys = ['FormID', 'TrackingNo', 'RequestTitle', 'EmployeeNo', 'Applicant', 'Submitter', 'LineManager', 'Department', 'Submitted', 'LastModified', 'Status'];
const stringValue = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.string);
const boolValue = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.boolean);
const nodeString = (value) => {
    if (!(value instanceof NativeJsonDomValue))
        return null;
    const read = value.tryGetValue('System.String');
    return read.success ? read.value : null;
};
function property(value, key) {
    return value.valueKind === 'Object' ? value.tryGetProperty(key) : undefined;
}
const elementString = (value, key) => {
    const result = property(value, key);
    return result?.valueKind === 'String' ? result.getString() : null;
};
function required(value, key) {
    const result = elementString(value, key);
    if (result !== null)
        return result;
    throw new NativeJsonValueError('ArgumentException', `Workflow metadata property '${key}' is required.`);
}
const getArray = (value, key) => {
    const result = property(value, key);
    return result?.valueKind === 'Array' ? result : new NativeJsonElement('[]');
};
function findListChild(variable, references, propertyName, key) {
    const value = property(variable, 'value');
    if (required(variable, 'type') !== 'list' || value?.valueKind !== 'String')
        throw new NativeJsonValueError('ArgumentException', `Report field '${key ?? propertyName}' specifies PropName but its source is not a Workflow list variable.`);
    const id = value.getString();
    for (const reference of references.enumerateArray()) {
        const children = property(reference, 'fields');
        if (elementString(reference, 'id') !== id || children?.valueKind !== 'Array')
            continue;
        for (const child of children.enumerateArray())
            if (elementString(child, 'id') === propertyName)
                return child;
    }
    throw new NativeJsonValueError('ArgumentException', `Report field '${key ?? propertyName}' does not match an authoritative Workflow list child.`);
}
/** Full NormalizeSourceFields/GetArray/FindSourceVariable/FindListChild/ReadString chain, retaining raw variable Elements. */
export function normalizeCompleteNativeFormReportSourceFields(settings, variables) {
    const fields = settings.get('Fields');
    if (!(fields instanceof NativeJsonDomArray))
        return;
    const basic = getArray(variables, 'basic'), references = getArray(variables, 'listref');
    const keys = new Map();
    const add = (key, variable) => keys.set(key, [...(keys.get(key) ?? []), variable]);
    for (const variable of basic.enumerateArray()) {
        const id = elementString(variable, 'id'), type = elementString(variable, 'type');
        if (id === null || type === null || isBuilderWhitespace(id) || isBuilderWhitespace(type))
            continue;
        add((type === 'list' ? 'vlist_' : 'v_') + id, variable);
        const value = property(variable, 'value');
        if (type !== 'list' || value?.valueKind !== 'String')
            continue;
        for (const reference of references.enumerateArray()) {
            if (elementString(reference, 'id') !== value.getString())
                continue;
            for (const child of getArray(reference, 'fields').enumerateArray()) {
                const childId = elementString(child, 'id');
                if (childId)
                    add(`vlist_${id}_${childId}`, variable);
            }
        }
    }
    for (const field of fields) {
        if (!(field instanceof NativeJsonDomObject) || systemKeys.includes(nodeString(field.get('Key')) ?? ''))
            continue;
        const id = nodeString(field.get('ID')), key = nodeString(field.get('Key'));
        const byKey = key === null ? [] : keys.get(key) ?? [];
        if (byKey.length > 1)
            throw new NativeChildRuntimeError('InvalidDataException', `Ambiguous Workflow field '${key}'.`);
        const byId = [...basic.enumerateArray()].filter(variable => id !== null && elementString(variable, 'id') === id);
        const selectedId = byId.length ? id : byKey[0] && elementString(byKey[0], 'id');
        const parents = [...basic.enumerateArray()].filter(variable => selectedId !== null && selectedId !== undefined && elementString(variable, 'id') === selectedId);
        const variable = parents.length === 1 ? parents[0] : null;
        if (variable === null)
            throw new NativeChildRuntimeError('InvalidDataException', `Report field '${key ?? id ?? ''}' does not match an authoritative Workflow variable.`);
        const variableId = required(variable, 'id');
        let type = required(variable, 'type');
        const propertyName = nodeString(field.get('PropName')) ?? '';
        const canonical = `${propertyName || type === 'list' ? 'vlist_' : 'v_'}${variableId}${propertyName ? '_' + propertyName : ''}`;
        const canonicalMatches = keys.get(canonical) ?? [];
        if (canonicalMatches.length > 1)
            throw new NativeChildRuntimeError('InvalidDataException', `Ambiguous Workflow field '${canonical}'.`);
        if (canonicalMatches.length === 0)
            throw new NativeChildRuntimeError('InvalidDataException', `Report field '${key ?? id ?? ''}' does not match an authoritative Workflow variable.`);
        let name;
        if (propertyName.length > 0) {
            const child = findListChild(variable, references, propertyName, key);
            name = required(child, 'name');
            type = required(child, 'type');
            field.set('Key', stringValue(`vlist_${variableId}_${propertyName}`));
        }
        else {
            name = required(variable, 'name');
            field.set('Key', stringValue(type === 'list' ? `vlist_${variableId}` : `v_${variableId}`));
        }
        field.set('Name', stringValue(name));
        const label = nodeString(field.get('Label'));
        if (label === null || isBuilderWhitespace(label))
            field.set('Label', stringValue(name));
        field.set('ID', stringValue(variableId));
        field.set('Type', stringValue(type));
        if (type === 'img') {
            field.set('L_Type', stringValue('icon-upload'));
            field.set('Rules', null);
        }
        field.set('IsSystem', boolValue(false));
        field.set('Required', boolValue(false));
        field.set('PropName', stringValue(propertyName));
        field.set('Error', new NativeJsonDomObject(undefined, undefined, settings.hashContext));
    }
}
function rules(field, values) {
    return new NativeJsonDomObject(values, undefined, field.hashContext);
}
function setSystemField(field, name, key, type, required, rule) {
    const requested = nodeString(field.get('Label')), label = requested !== null && !isBuilderWhitespace(requested) ? requested : name;
    for (const [property, value] of [['Name', name], ['Label', label], ['ID', key], ['Key', key], ['Type', type]])
        field.set(property, stringValue(value));
    field.set('IsSystem', boolValue(true));
    field.set('Required', boolValue(required));
    field.set('PropName', stringValue(''));
    field.set('L_Type', stringValue(type));
    field.set('Rules', rule);
    field.set('Error', new NativeJsonDomObject(undefined, undefined, field.hashContext));
}
/** Full NormalizeSystemFields/SetSystemField/DateSystemRules, with actual authored CLR strings and booleans. */
export function normalizeCompleteNativeFormReportSystemFields(settings) {
    const fields = settings.get('Fields');
    if (!(fields instanceof NativeJsonDomArray))
        return;
    for (const field of fields) {
        if (!(field instanceof NativeJsonDomObject))
            continue;
        const key = nodeString(field.get('Key'));
        switch (key) {
            case 'FormID':
                setSystemField(field, 'Form ID', key, 'input', true, null);
                break;
            case 'TrackingNo':
                setSystemField(field, 'Tracking No.', key, 'input', false, null);
                break;
            case 'RequestTitle':
                setSystemField(field, 'Request title', key, 'input', false, null);
                break;
            case 'EmployeeNo':
                setSystemField(field, 'Employee No.', key, 'input', false, null);
                break;
            case 'Applicant':
                setSystemField(field, 'Applicant', key, 'identity-picker', false, rules(field, [['multiple', boolValue(false)]]));
                break;
            case 'Submitter':
                setSystemField(field, 'Submitter', key, 'identity-picker', false, rules(field, [['multiple', boolValue(false)]]));
                break;
            case 'LineManager':
                setSystemField(field, 'Line Manager', key, 'identity-picker', false, rules(field, [['multiple', boolValue(false)]]));
                break;
            case 'Department':
                setSystemField(field, 'Department', key, 'organization-picker', false, rules(field, [['multiple', boolValue(false)], ['treeselect', boolValue(true)]]));
                break;
            case 'Submitted':
                setSystemField(field, 'Submission Date', key, 'datepicker', false, rules(field, [['showtime', boolValue(true)], ['dateformat', stringValue('0')]]));
                break;
            case 'LastModified':
                setSystemField(field, 'Modified Time', key, 'datepicker', false, rules(field, [['showtime', boolValue(true)], ['dateformat', stringValue('0')]]));
                break;
            case 'Status':
                setSystemField(field, 'Flow status', key, 'radio', false, rules(field, [['displayStyle', stringValue('dropdown')],
                    ['choices', new NativeJsonDomArray(['In process', 'Completed', 'Rejected', 'Error', 'Recalled', 'Canceled'].map(stringValue), undefined, field.hashContext)]]));
                break;
        }
    }
}
/** Original ExecuteAsync numeric rule pass runs after optional source normalization, even without Workflow metadata.
 * The callback is the shared DataListFieldRulesValidator.NormalizeRoundedTo implementation, not a local rule copy.
 */
export function normalizeCompleteNativeFormReportNumericRules(settings, normalizeRoundedTo) {
    const fields = settings.get('Fields');
    if (!(fields instanceof NativeJsonDomArray))
        return;
    for (const field of fields) {
        if (!(field instanceof NativeJsonDomObject))
            continue;
        const type = nodeString(field.get('L_Type')), rules = field.get('Rules');
        if (type !== null && ['input_number', 'currency', 'percent'].includes(type) && rules instanceof NativeJsonDomObject)
            normalizeRoundedTo(rules);
    }
}
/** Replies are real Guid values formatted as D by the shared platform producer, used only as opaque identity keys. */
export function* normalizeCompleteNativeFormReportFilterKeys(settings) {
    const used = new Set();
    function* normalize(conditions) {
        for (const condition of conditions) {
            if (!(condition instanceof NativeJsonDomObject))
                continue;
            const value = condition.get('key'), parsed = value instanceof NativeJsonDomValue ? value.tryGetValue('System.String') : null;
            if (value === null || parsed?.success) {
                const key = value === null ? null : value.getValue('System.String');
                let id = yield { kind: 'ParseGuid', value: key };
                if (id === null || used.has(id)) {
                    do {
                        id = yield { kind: 'NewGuid' };
                    } while (used.has(id));
                }
                used.add(id);
                condition.set('key', stringValue(id));
            }
            const children = condition.get('conditions');
            if (children instanceof NativeJsonDomArray)
                yield* normalize(children);
        }
    }
    const filters = settings.get('Filters');
    if (filters instanceof NativeJsonDomArray)
        yield* normalize(filters);
}
