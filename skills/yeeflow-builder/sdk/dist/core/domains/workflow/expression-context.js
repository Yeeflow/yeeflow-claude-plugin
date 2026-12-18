import { assertJson, requireValue } from '../../../contracts/values.js';
import { buildWorkflowExpressionCatalog, CURRENT_TASK_EXPRESSION_LABELS } from './expression-catalog.js';
import { workflowExpressionReferenceKey } from './expression-html.js';
import { trimBuilderWhitespace as trim } from '../../../contracts/text.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const obj = (value) => record(value) ? value : {};
const rows = (value) => Array.isArray(value) ? value.filter(record) : [];
const alias = (value, primary, secondary) => Object.hasOwn(value, primary) ? value[primary] : value[secondary];
const fieldString = (value, primary, secondary) => {
    const result = alias(value, primary, secondary);
    return typeof result === 'string' && trim(result) ? result : undefined;
};
const last = (frames, kind) => {
    for (let i = frames.length - 1; i >= 0; i--)
        if (frames[i].kind === kind)
            return obj(frames[i].data);
    return {};
};
export function normalizeWorkflowExpressionMode(value) {
    const mode = value === undefined || value === null ? '' : trim(value).toLowerCase();
    requireValue(['', 'flow', 'email'].includes(mode), 'ExpressionModeInvalid', "ExpressionMode must be empty, 'flow', or 'email'. (Parameter 'source')");
    return mode === 'email' ? 'email' : 'flow';
}
export function resolveWorkflowExpressionScope(frames) {
    assertJson(frames);
    const nearest = [...frames].reverse().find(frame => frame.kind !== 'workflow.expression');
    if (nearest?.kind === 'copilot')
        return 'copilot';
    if (nearest?.kind === 'datalist')
        return 'list.notification';
    const workflow = last(frames, 'workflow'), type = alias(workflow, 'WorkflowType', 'workflowType');
    return typeof type === 'number' && Number.isInteger(type) && type >= -2147483648 && type <= 2147483647 && type === 1 ? 'list.workflow' : 'workflow';
}
const entity = { 'identity-picker': 'user', 'location-picker': 'loc', metadata: 'metadata', 'organization-picker': 'org', 'cost-center-picker': 'costcenter' };
const derived = {
    user: { OrganizationID: ['org', 'Department'], Email: [null, 'Email'], JobGrade: [null, 'Job grade'], LineManager: ['user', 'Line Manager'], LocationID: ['loc', 'Location'], Name: [null, 'Name'] },
    org: { Manager: ['user', 'Manager'], Name: [null, 'Name'], Parent: ['org', 'The superior department'] },
    loc: { Addresses: [null, 'Address'], LocationManger: ['user', 'Location Management'], LocationNum: [null, 'Location Number'], Location: [null, 'Name'], PhoneNumber: [null, 'Phone'] },
    metadata: { Code: [null, 'Code'], Ext: [null, 'Extension'], '': [null, 'Id'], Name: [null, 'Name'] },
    costcenter: { OrgID: [null, 'Department'], Managers: [null, 'Manager'], Name: [null, 'Name'], Code: [null, 'Number'], Status: [null, 'Status'] }
};
function resolveField(reference, fields) {
    if (typeof reference.type !== 'string')
        return 'Nested List field reference is missing its type.';
    if (reference.type === 'listitem') {
        if (typeof reference.prop !== 'string')
            return 'Nested List field reference is missing its InternalName prop.';
        const field = fields.find(field => field.internalName === reference.prop);
        return field ? { type: Object.hasOwn(entity, field.type) ? entity[field.type] : null, label: 'List field:' + field.displayName, field }
            : `List field InternalName '${reference.prop}' is not available in the inherited Data List Context.`;
    }
    const param = obj(reference.param), source = record(param.id) ? resolveField(param.id, fields) : undefined;
    if (typeof source === 'string')
        return source;
    if (!source)
        return `List field derived reference '${reference.type}' is missing a valid nested param.id.`;
    if (source.type !== reference.type)
        return source.type === null ? `List field path '${source.label}' is a terminal value and cannot be expanded.`
            : `List field path '${source.label}' exposes '${source.type}' properties, not '${reference.type}'.`;
    const prop = typeof reference.prop === 'string' ? reference.prop : '', properties = Object.hasOwn(derived, reference.type) ? derived[reference.type] : undefined;
    const property = properties && Object.hasOwn(properties, prop) ? properties[prop] : undefined;
    if (!property)
        return `Property '${prop}' is not available for List field derived type '${reference.type}'.`;
    if (reference.type === 'metadata' && (!source.field.categoryId || !trim(source.field.categoryId) || param.categoryId !== source.field.categoryId))
        return `Metadata List field '${source.field.internalName}' must use its Context Rules.categoryId '${source.field.categoryId ?? ''}'.`;
    return { type: property[0], label: source.label + ':' + property[1], field: source.field };
}
const nested = (value) => record(obj(value.param).id) ? obj(value.param).id : undefined;
const hasList = (value) => value.type === 'listitem' || !!nested(value) && hasList(nested(value));
/** All nested reference/constant/link values, in native object/array traversal order. */
export function enumerateWorkflowEmailReferences(value) {
    const result = [];
    const visit = (value) => {
        if (Array.isArray(value)) {
            value.forEach(visit);
            return;
        }
        if (!record(value))
            return;
        if (['reference', 'constant'].includes(String(value.type)) && record(value.value))
            result.push(value.value);
        else if (value.type === 'link' && record(value.href))
            result.push(value.href);
        Object.values(value).forEach(visit);
    };
    visit(value);
    return result;
}
/** Context is the trusted native frame chain, never generated reference claims or query narration. */
export function validateWorkflowExpressionReferences(segments, mode, resources, frames) {
    assertJson(segments);
    assertJson(frames);
    const scope = resolveWorkflowExpressionScope(frames), owner = last(frames, 'workflow.node.expression-owner');
    const catalog = buildWorkflowExpressionCatalog(resources, scope, typeof owner.Type === 'string' ? owner.Type : undefined);
    const templates = [...catalog.sources, ...catalog.userDerivedProperties, ...Object.values(catalog.derivedPropertySchemas).flat()].map(entry => entry.template);
    const allowedTypes = new Set(templates.filter(value => Object.hasOwn(value, 'type')).map(value => value.type));
    const fixed = new Set(catalog.sources.map(entry => entry.template).filter(value => typeof value.type === 'string' && typeof value.label === 'string' && !JSON.stringify(value).includes('{{')).map(workflowExpressionReferenceKey));
    const constants = new Set(catalog.sources.map(entry => entry.template).filter(value => typeof value.value === 'string' && typeof value.label === 'string' && !JSON.stringify(value).includes('{{')).map(value => value.value + '\u001f' + value.label));
    const basic = rows(obj(last(frames, 'workflow').Variables).basic);
    const variables = new Set(basic.map(value => workflowExpressionReferenceKey({ type: 'variable', param: { id: value.id ?? null },
        label: typeof value.name === 'string' && value.name.startsWith('Workflow Variables:') ? value.name : 'Workflow Variables:' + (value.name ?? '') })));
    const users = new Set(basic.filter(value => value.type === 'user').map(value => value.id));
    const fields = [], fieldKeys = new Set();
    for (const frame of frames.filter(frame => frame.kind === 'datalist'))
        for (const field of rows(alias(obj(frame.data), 'fields', 'Fields'))) {
            const internalName = fieldString(field, 'InternalName', 'internalName'), displayName = fieldString(field, 'DisplayName', 'displayName'), type = fieldString(field, 'Type', 'type');
            if (!internalName || !displayName)
                continue;
            fieldKeys.add(workflowExpressionReferenceKey({ type: 'listitem', prop: internalName, label: 'List field:' + displayName }));
            if (type) {
                const category = alias(obj(alias(field, 'Rules', 'rules')), 'categoryId', 'CategoryId');
                fields.push({ internalName, displayName, type, ...(typeof category === 'string' ? { categoryId: category } : {}) });
            }
        }
    const issues = [], issue = (code, message) => issues.push({ code, path: '$', message });
    const checkUsers = (value) => {
        const id = nested(value);
        if (!id)
            return;
        if (id.type === 'variable') {
            const variableId = obj(id.param).id;
            if (typeof variableId !== 'string' || !users.has(variableId))
                issue('REFERENCE_NOT_AVAILABLE', `Nested user Workflow Variable '${typeof variableId === 'string' ? variableId : ''}' is not available as a user-type variable in the inherited Workflow Context.`);
        }
        checkUsers(id);
    };
    const checkTask = (value, isNested) => {
        if (value.type === 'task' && typeof obj(value.param).defid !== 'string') {
            if (!['MultiAssignmentTask', 'CandidateTask'].includes(String(owner.Type)))
                issue('CURRENT_TASK_CONTEXT_NOT_AVAILABLE', 'Current Task Context is available only for expressions owned by a MultiAssignmentTask or CandidateTask node.');
            else if (record(value.param))
                issue('CURRENT_TASK_CONTEXT_PARAM_NOT_ALLOWED', "Current Task Context must omit param and defid; use type 'task' with one supported prop.");
            else {
                const prop = typeof value.prop === 'string' ? value.prop : '', expected = Object.hasOwn(CURRENT_TASK_EXPRESSION_LABELS, prop)
                    ? CURRENT_TASK_EXPRESSION_LABELS[prop] : undefined;
                if (!expected)
                    issue('CURRENT_TASK_CONTEXT_PROPERTY_NOT_AVAILABLE', `Current Task Context property '${prop}' is not supported. Allowed properties are AssigneeID, DueDate, TaskID, Name, and TaskURL.`);
                else if (isNested && prop !== 'AssigneeID')
                    issue('CURRENT_TASK_CONTEXT_NESTED_PROPERTY_NOT_AVAILABLE', 'Only Current Task Context AssigneeID is a User reference that may be nested under another expression property.');
                else if (!isNested && value.label !== expected)
                    issue('CURRENT_TASK_CONTEXT_LABEL_INVALID', `Current Task Context property '${prop}' must use label '${expected}'.`);
            }
        }
        const id = nested(value);
        if (id)
            checkTask(id, true);
    };
    const references = mode === 'email' ? enumerateWorkflowEmailReferences(segments) : rows(segments);
    for (const segment of references) {
        if (!Object.hasOwn(segment, 'type')) {
            if (Object.hasOwn(segment, 'value') && Object.hasOwn(segment, 'label') && !constants.has(segment.value + '\u001f' + segment.label))
                issue('REFERENCE_NOT_AVAILABLE', `Expression constant '${segment.label ?? ''}' is not available for scope '${scope}'.`);
            continue;
        }
        if (segment.type === null || segment.type === 'text')
            continue;
        checkUsers(segment);
        if (hasList(segment)) {
            const resolved = resolveField(segment, fields);
            if (typeof resolved === 'string')
                issue('LIST_FIELD_REFERENCE_INVALID', resolved);
            else if (segment.label !== resolved.label)
                issue('LIST_FIELD_REFERENCE_INVALID', `List field reference label must be '${resolved.label}', but was '${typeof segment.label === 'string' ? segment.label : ''}'.`);
        }
        checkTask(segment, false);
        const key = workflowExpressionReferenceKey(segment);
        const available = allowedTypes.has(segment.type) && (segment.type === 'variable' ? variables.has(key)
            : ['application', 'instance', 'list'].includes(String(segment.type)) ? fixed.has(key) : segment.type === 'listitem' ? fieldKeys.has(key) : true);
        if (!available)
            issue('REFERENCE_NOT_AVAILABLE', `Expression reference '${segment.label ?? ''}' does not match the current Workflow Variables or a fixed Expression Context element.`);
    }
    return issues;
}
