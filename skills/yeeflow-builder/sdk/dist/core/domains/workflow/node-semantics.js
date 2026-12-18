import { workflowPathValues } from './node-contract.js';
import { workflowPositiveDecimal } from './node-values.js';
import { parseNativeGuidExact } from '../../../contracts/native-guid.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v) => typeof v === 'string' ? v : undefined;
const blank = (v) => typeof v !== 'string' || !v.trim();
const digits = (v) => typeof v === 'string' && /^[0-9]+$/.test(v);
const zeroGuid = '00000000-0000-0000-0000-000000000000';
function taskAssignments(alias, path, assignments, errors) {
    assignments.forEach((row, i) => {
        const prefix = `Element '${alias}': ${path}[${i}]`;
        if (!record(row)) {
            errors.push(`${prefix} must be an object.`);
            return;
        }
        const type = str(row.type), method = str(row.method);
        if (!['user', 'position'].includes(type ?? '')) {
            errors.push(`${prefix}.type must be 'user' or 'position'.`);
            return;
        }
        const methods = type === 'user' ? ['direct', 'expression'] : ['position', 'positionorg', 'positionorgexpr', 'positionloc', 'positionlocexpr'];
        if (!methods.includes(method ?? '')) {
            errors.push(`${prefix} has invalid type/method combination '${type}/${method ?? '<missing>'}'.`);
            return;
        }
        if (blank(row.title))
            errors.push(`${prefix}.title must be populated.`);
        if (type === 'user' && method === 'expression' && blank(row.value))
            errors.push(`Element '${alias}': expression assignment path '${path}[${i}].value' must be populated through workflow_nodes_delegate_expression.`);
        else if (type === 'user' && method === 'direct' && !digits(row.value))
            errors.push(`Element '${alias}': direct assignment path '${path}[${i}].value' must contain a user ID made only of decimal digits.`);
        else if (type === 'position' && !digits(row.position))
            errors.push(`Element '${alias}': position assignment path '${path}[${i}].position' must contain a position ID made only of decimal digits.`);
        else if (type === 'position' && ['positionorg', 'positionloc'].includes(method) && !digits(row.value))
            errors.push(`Element '${alias}': fixed position assignment method '${method}' requires '${path}[${i}].value' to contain a ${method === 'positionorg' ? 'organization' : 'location'} ID made only of decimal digits.`);
        else if (type === 'position' && ['positionorgexpr', 'positionlocexpr'].includes(method) && blank(row.value))
            errors.push(`Element '${alias}': position assignment method '${method}' requires '${path}[${i}].value'.`);
    });
}
/** WorkflowNodeGraphJson.GetTaskFormReferenceErrors, including Type1/Type3 request-form rules. */
export function workflowTaskFormReferenceErrors(type, properties, context) {
    if (!['StartNoneEvent', 'CandidateTask', 'MultiAssignmentTask'].includes(type))
        return [];
    const prefix = `Workflow node '${type}' property 'taskurl'`;
    if (!context)
        return [`${prefix} cannot be verified because the workflow Context Frame is missing.`];
    if (type === 'StartNoneEvent' && context.workflowType !== 2)
        return Object.hasOwn(properties, 'taskurl') && properties.taskurl !== '' ? ["Workflow node 'StartNoneEvent' must not define 'taskurl' for a Data List or Scheduled workflow; these workflow types start without a request Form."] : [];
    if (!Object.hasOwn(properties, 'taskurl'))
        return [`${prefix} is required and must reference an existing Form GUID.`];
    const raw = str(properties.taskurl), value = raw === undefined ? undefined : trimBuilderWhitespace(raw);
    if (!value)
        return [`${prefix} must not be empty.`];
    const parsed = parseNativeGuidExact(value, 'D');
    if (parsed === null)
        return [`${prefix} must be a GUID in D format for an existing Workflow Form; a Data List Form LayoutID is not valid here.`];
    if (parsed === zeroGuid)
        return [`${prefix} must not be the all-zero GUID.`];
    const form = context.pages.find(page => parseNativeGuidExact(page.id, 'D') === parsed);
    if (!form)
        return [`${prefix} must reference an existing Form GUID from the workflow Context Frame; '${value}' was not found.`];
    const role = type === 'StartNoneEvent' ? 1 : 2;
    return form.type === role ? [] : [`${prefix} must reference a ${role === 1 ? 'request' : 'task'} Form (type = ${role}); '${value}' has type=${form.type}.`];
}
/** Remaining finalized node property stages from WorkflowNodesValidateTool. */
export function workflowNodeSemanticErrors(node, contract, alias = node.id, context, requiredExpressionTargets = context?.requiredExpressionTargets ?? []) {
    const type = node.stencil.id, properties = node.properties, errors = workflowTaskFormReferenceErrors(type, properties, context).map(e => `Element '${alias}': ${e}`);
    if (type === 'HttpRequest') {
        if (properties.requesttype === 'url' && blank(properties.httpaddress) && !requiredExpressionTargets.includes(`${alias}:httpaddress`))
            errors.push(`Element '${alias}': HttpRequest with requesttype 'url' requires a non-empty httpaddress.`);
        if (properties.requesttype === 'connection')
            for (const name of ['connectionId', 'userConnectionId'])
                if (blank(properties[name]))
                    errors.push(`Element '${alias}': HttpRequest with requesttype 'connection' requires a non-empty ${name}.`);
    }
    if (type === 'MailTask')
        for (const name of ['to', 'subject', 'html'])
            if (blank(properties[name]))
                errors.push(`Element '${alias}': MailTask property '${name}' must be non-empty.`);
    if (['CandidateTask', 'MultiAssignmentTask'].includes(type)) {
        const assignments = properties.usertaskassignment;
        if (type === 'CandidateTask' && (!Array.isArray(assignments) || !assignments.length))
            errors.push(`Element '${alias}': CandidateTask requires a non-empty eligible candidate pool in 'usertaskassignment'.`);
        else if (Array.isArray(assignments))
            taskAssignments(alias, 'usertaskassignment', assignments, errors);
        if (properties.duedatetype === 'express' && blank(properties.duedateexpress))
            errors.push(`Element '${alias}': duedateexpress must be populated through workflow_nodes_delegate_expression when duedatetype is 'express'.`);
    }
    const seen = new Set();
    for (const path of new Set(Object.values(contract.properties).flatMap(p => p.guidPaths)))
        for (const item of workflowPathValues(properties, path)) {
            const parsed = typeof item.value === 'string' ? parseNativeGuidExact(item.value, 'D') : null;
            if (parsed === null || parsed === zeroGuid)
                errors.push(`Element '${alias}': GUID path '${path}' must contain a non-zero GUID.`);
            else if (seen.has(parsed))
                errors.push(`Element '${alias}': GUID values at Schema-marked paths must be unique; duplicate '${parsed}'.`);
            else
                seen.add(parsed);
        }
    if (type === 'MultiAssignmentTask' && Array.isArray(properties.notifyrules))
        properties.notifyrules.forEach((rule, i) => {
            if (!record(rule))
                return;
            const prefix = `Element '${alias}': notifyrules[${i}]`, action = str(rule.actiontype), date = rule.actiondate;
            if (!record(date) || !['0', '-1', '1'].includes(str(date.relative) ?? ''))
                errors.push(`${prefix}.actiondate.relative must be '0', '-1', or '1'.`);
            else if (date.relative !== '0' && (!workflowPositiveDecimal(date.value) || !['day', 'hour', 'minute'].includes(str(date.type) ?? '')))
                errors.push(`${prefix}.actiondate requires a positive value and day/hour/minute type for relative offsets.`);
            if (action === '1') {
                for (const field of ['from', 'subject', 'content'])
                    if (blank(rule[field]))
                        errors.push(`${prefix}.${field} must be populated for a reminder action.`);
                if (!Array.isArray(rule.to) || !rule.to.length)
                    errors.push(`${prefix}.to must contain at least one recipient for a reminder action.`);
                else
                    taskAssignments(alias, `notifyrules[${i}].to`, rule.to, errors);
            }
            else if (action === '0') {
                const allowed = properties.tasktype === 'complete' ? ['Completed'] : ['Approved', 'Rejected'];
                if (!allowed.includes(str(rule.content) ?? ''))
                    errors.push(`${prefix}.content must be one of ${allowed.join(', ')} for automatic processing.`);
            }
            else
                errors.push(`${prefix}.actiontype must be '0' or '1'.`);
        });
    return errors;
}
