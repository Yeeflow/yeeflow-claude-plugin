import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema } from '../../json-schema.js';
import { FormReportValidationError } from './errors.js';
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const read = (v, key) => object(v) ? Object.entries(v).find(([k]) => k.toLowerCase() === key.toLowerCase() && typeof v[k] === 'string')?.[1] : undefined;
const system = {
    FormID: ['Form ID', 'input', true, null], TrackingNo: ['Tracking No.', 'input', false, null], RequestTitle: ['Request title', 'input', false, null], EmployeeNo: ['Employee No.', 'input', false, null],
    Applicant: ['Applicant', 'identity-picker', false, { multiple: false }], Submitter: ['Submitter', 'identity-picker', false, { multiple: false }], LineManager: ['Line Manager', 'identity-picker', false, { multiple: false }],
    Department: ['Department', 'organization-picker', false, { multiple: false, treeselect: true }], Submitted: ['Submission Date', 'datepicker', false, { showtime: true, dateformat: '0' }],
    LastModified: ['Modified Time', 'datepicker', false, { showtime: true, dateformat: '0' }], Status: ['Flow status', 'radio', false, { displayStyle: 'dropdown', choices: ['In process', 'Completed', 'Rejected', 'Error', 'Recalled', 'Canceled'] }],
};
/** Actual Builder normalization: mapping control/Rules are model inputs, not a fixed sample match. */
export function normalizeFormReportSystemSettings(input) {
    const settings = structuredClone(input);
    if (!Array.isArray(settings.Fields))
        return settings;
    for (const field of settings.Fields) {
        if (!object(field))
            continue;
        const key = typeof field.Key === 'string' ? field.Key : undefined;
        if (key && Object.hasOwn(system, key)) {
            const [name, type, required, rules] = system[key];
            Object.assign(field, { Name: name, Label: typeof field.Label === 'string' && field.Label.trim() ? field.Label : name, ID: key, Key: key,
                Type: type, IsSystem: true, Required: required, PropName: '', L_Type: type, Rules: structuredClone(rules), Error: {} });
        }
    }
    return settings;
}
export function normalizeFormReportSourceSettings(input, variables) {
    const settings = structuredClone(input);
    if (!Array.isArray(settings.Fields))
        return settings;
    for (const field of settings.Fields) {
        if (!object(field))
            continue;
        const key = typeof field.Key === 'string' ? field.Key : undefined;
        if (!variables || key && Object.hasOwn(system, key))
            continue;
        const basic = variables.basic ?? [], refs = variables.listref ?? [], id = typeof field.ID === 'string' ? field.ID : undefined;
        const variable = basic.find(v => read(v, 'id') === id) ?? basic.find(v => {
            const variableId = read(v, 'id') ?? '';
            return key === 'v_' + variableId || key === 'vlist_' + variableId || key?.startsWith('vlist_' + variableId + '_');
        });
        if (!variable)
            throw new FormReportValidationError(`Report field '${key ?? id ?? '<unknown>'}' does not match an authoritative Workflow variable.`);
        const required = (v, property) => read(v, property) ?? (() => { throw new FormReportValidationError(`Workflow metadata property '${property}' is required.`); })();
        const variableId = required(variable, 'id'), propertyName = typeof field.PropName === 'string' ? field.PropName : '';
        let name = required(variable, 'name'), type = required(variable, 'type');
        if (propertyName) {
            if (type !== 'list' || typeof variable.value !== 'string')
                throw new FormReportValidationError(`Report field '${key ?? propertyName}' specifies PropName but its source is not a Workflow list variable.`);
            const child = refs.filter(ref => read(ref, 'id') === variable.value).flatMap(ref => ref.fields ?? []).find(v => read(v, 'id') === propertyName);
            if (!child)
                throw new FormReportValidationError(`Report field '${key ?? propertyName}' does not match an authoritative Workflow list child.`);
            name = required(child, 'name');
            type = required(child, 'type');
            field.Key = `vlist_${variableId}_${propertyName}`;
        }
        else
            field.Key = type === 'list' ? 'vlist_' + variableId : 'v_' + variableId;
        Object.assign(field, { Name: name, Label: typeof field.Label === 'string' && field.Label.trim() ? field.Label : name,
            ID: variableId, Type: type, IsSystem: false, Required: false, PropName: propertyName, Error: {} });
        if (type === 'img') {
            field.L_Type = 'icon-upload';
            field.Rules = null;
        }
    }
    for (const field of settings.Fields)
        if (object(field) && ['input_number', 'currency', 'percent'].includes(field.L_Type) && object(field.Rules))
            normalizeReportRoundedTo(field.Rules);
    return settings;
}
export function normalizeCompleteFormReportSettings(input, variables) {
    return normalizeFormReportSourceSettings(normalizeFormReportSystemSettings(input), variables);
}
export function normalizeReportRoundedTo(rules) {
    const value = rules['rounded-to'];
    if (value == null)
        return;
    const number = typeof value === 'number' && Number.isInteger(value) ? value : typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
    if (!Number.isInteger(number) || number < 0 || number > 10)
        throw new FormReportValidationError("rules.rounded-to must be a string or number from 0 to 10. (Parameter 'rules.rounded-to')");
    rules['rounded-to'] = String(number);
}
export function formReportBackingRules(field, fieldType) {
    if (!object(field.Rules) || fieldType === 'textarea' && field.Type === 'list')
        return {};
    const rules = structuredClone(field.Rules);
    if (fieldType && ['input_number', 'currency', 'percent'].includes(fieldType))
        normalizeReportRoundedTo(rules);
    if (fieldType === 'currency' && Object.hasOwn(rules, '')) {
        delete rules[''];
        rules.displayFormat = 'symbol';
    }
    if (fieldType === 'organization-picker' && Object.hasOwn(rules, 'treeselect')) {
        rules['metadata-treeselect'] = rules.treeselect;
        delete rules.treeselect;
    }
    return rules;
}
export function validateCompleteFormReportSettings(settings, resources) {
    const schema = JSON.parse(requireFixedResource(resources, 'schemas/workflow/formreport/schema.json', 'Schema').content);
    const fields = JSON.parse(requireFixedResource(resources, 'schemas/workflow/formreport/fields/schema.json', 'Schema').content);
    const filters = JSON.parse(requireFixedResource(resources, 'schemas/workflow/formreport/filters/schema.json', 'Schema').content);
    const root = { ...schema, $ref: '#/$defs/formReportSettings' };
    delete root.properties;
    delete root.required;
    delete root.additionalProperties;
    return compileJsonSchema(root, { references: { 'fields/schema.json': fields, 'filters/schema.json': filters } }).evaluate(settings);
}
/** IDs remain opaque UI identities; predicates, group boundaries and order remain unchanged. */
function guidHex(value) {
    value = value.trim();
    if (/^[a-f0-9]{32}$/i.test(value))
        return value.toLowerCase();
    const dashed = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
    if (dashed.test(value))
        return value.replace(/-/g, '').toLowerCase();
    if ((value.startsWith('{') && value.endsWith('}') || value.startsWith('(') && value.endsWith(')')) && dashed.test(value.slice(1, -1)))
        return value.slice(1, -1).replace(/-/g, '').toLowerCase();
    const parts = /^\{0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),\{0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+)\}\}$/i.exec(value.replace(/\s/g, ''));
    if (!parts)
        return undefined;
    const widths = [8, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2], result = [];
    for (const [index, part] of parts.slice(1).entries()) {
        const canonical = BigInt('0x' + part).toString(16);
        if (canonical.length > widths[index])
            return undefined;
        result.push(canonical.padStart(widths[index], '0'));
    }
    return result.join('');
}
export function normalizeFormReportFilterKeys(settings, nextGuid) {
    const result = structuredClone(settings), used = new Set();
    const visit = (conditions) => {
        for (const condition of conditions)
            if (object(condition)) {
                if (condition.key == null || typeof condition.key === 'string') {
                    let id = typeof condition.key === 'string' ? guidHex(condition.key) : undefined;
                    if (!id || used.has(id)) {
                        do {
                            id = guidHex(nextGuid());
                            if (!id)
                                throw new Error('The ID allocator must return a valid GUID.');
                        } while (used.has(id));
                    }
                    used.add(id);
                    condition.key = `${id.slice(0, 8)}-${id.slice(8, 12)}-${id.slice(12, 16)}-${id.slice(16, 20)}-${id.slice(20)}`;
                }
                if (Array.isArray(condition.conditions))
                    visit(condition.conditions);
            }
    };
    if (Array.isArray(result.Filters))
        visit(result.Filters);
    return result;
}
