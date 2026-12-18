// Complete task-field validation methods from WorkflowNodeValidationTools.cs, including StringValue.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { parseNativeGuidExact } from '../../../contracts/native-guid.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeJsonDecimalValue, compareNativeJsonDecimal } from '../../native-json-decimal.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { resolveNativeWorkflowSchemaPathValues } from './native-workflow-node-schema-paths.js';
export function readNativeWorkflowValidationStringValue(node) {
    const value = node instanceof Value ? node.tryGetValue(nativeJsonDomTypes.string) : null;
    return value?.success ? value.value : null;
}
export function validateNativeWorkflowMailTaskRequiredEmailFields(alias, stencil, properties, errors) {
    if (stencil !== 'MailTask')
        return;
    for (const name of ['to', 'subject', 'html'])
        if (isBuilderWhitespace(readNativeWorkflowValidationStringValue(n(properties).get(name)) ?? ''))
            n(errors).push(`Element '${alias}': MailTask property '${name}' must be non-empty.`);
}
export function validateNativeWorkflowUserTaskAssignments(alias, stencil, properties, errors, primitives) {
    if (stencil !== 'CandidateTask' && stencil !== 'MultiAssignmentTask')
        return;
    const assignments = n(properties).get('usertaskassignment');
    if (!(assignments instanceof Arr)) {
        if (stencil === 'CandidateTask')
            n(errors).push(`Element '${alias}': CandidateTask requires a non-empty eligible candidate pool in 'usertaskassignment'.`);
        return;
    }
    if (stencil === 'CandidateTask' && assignments.count === 0) {
        n(errors).push(`Element '${alias}': CandidateTask requires a non-empty eligible candidate pool in 'usertaskassignment'.`);
        return;
    }
    validateNativeWorkflowTaskAssignments(alias, 'usertaskassignment', assignments, errors, primitives);
}
export function validateNativeWorkflowTaskAssignments(alias, path, assignments, errors, primitives) {
    for (let index = 0; index < n(assignments).count; index++) {
        const assignment = assignments.get(index);
        if (!(assignment instanceof Obj)) {
            n(errors).push(`Element '${alias}': ${path}[${primitives.FormatInt32CurrentCulture(index)}] must be an object.`);
            continue;
        }
        const type = readNativeWorkflowValidationStringValue(assignment.get('type')), method = readNativeWorkflowValidationStringValue(assignment.get('method')), value = readNativeWorkflowValidationStringValue(assignment.get('value')), title = readNativeWorkflowValidationStringValue(assignment.get('title')), position = readNativeWorkflowValidationStringValue(assignment.get('position'));
        if (type !== 'user' && type !== 'position') {
            n(errors).push(`Element '${alias}': ${path}[${primitives.FormatInt32CurrentCulture(index)}].type must be 'user' or 'position'.`);
            continue;
        }
        const validMethod = type === 'user' ? method === 'direct' || method === 'expression' : ['position', 'positionorg', 'positionorgexpr', 'positionloc', 'positionlocexpr'].includes(method);
        if (!validMethod) {
            n(errors).push(`Element '${alias}': ${path}[${primitives.FormatInt32CurrentCulture(index)}] has invalid type/method combination '${type}/${method ?? '<missing>'}'.`);
            continue;
        }
        if (isBuilderWhitespace(title ?? ''))
            n(errors).push(`Element '${alias}': ${path}[${primitives.FormatInt32CurrentCulture(index)}].title must be populated.`);
        if (type === 'user' && method === 'expression' && isBuilderWhitespace(value ?? ''))
            n(errors).push(`Element '${alias}': expression assignment path '${path}[${primitives.FormatInt32CurrentCulture(index)}].value' must be populated through workflow_nodes_delegate_expression.`);
        else if (type === 'user' && method === 'direct' && (isBuilderWhitespace(value ?? '') || !primitives.AllAsciiDigits(value)))
            n(errors).push(`Element '${alias}': direct assignment path '${path}[${primitives.FormatInt32CurrentCulture(index)}].value' must contain a user ID made only of decimal digits.`);
        else if (type === 'position' && (isBuilderWhitespace(position ?? '') || !primitives.AllAsciiDigits(position)))
            n(errors).push(`Element '${alias}': position assignment path '${path}[${primitives.FormatInt32CurrentCulture(index)}].position' must contain a position ID made only of decimal digits.`);
        else if (type === 'position' && (method === 'positionorg' || method === 'positionloc') && (isBuilderWhitespace(value ?? '') || !primitives.AllAsciiDigits(value))) {
            const resourceType = method === 'positionorg' ? 'organization' : 'location';
            n(errors).push(`Element '${alias}': fixed position assignment method '${method}' requires '${path}[${primitives.FormatInt32CurrentCulture(index)}].value' to contain a ${resourceType} ID made only of decimal digits.`);
        }
        else if (type === 'position' && (method === 'positionorgexpr' || method === 'positionlocexpr') && isBuilderWhitespace(value ?? ''))
            n(errors).push(`Element '${alias}': position assignment method '${method}' requires '${path}[${primitives.FormatInt32CurrentCulture(index)}].value'.`);
    }
}
export function validateNativeWorkflowTaskDueDate(alias, stencil, properties, errors) {
    if ((stencil !== 'CandidateTask' && stencil !== 'MultiAssignmentTask') || readNativeWorkflowValidationStringValue(n(properties).get('duedatetype')) !== 'express')
        return;
    if (isBuilderWhitespace(readNativeWorkflowValidationStringValue(properties.get('duedateexpress')) ?? ''))
        n(errors).push(`Element '${alias}': duedateexpress must be populated through workflow_nodes_delegate_expression when duedatetype is 'express'.`);
}
export function validateNativeWorkflowNodeGuidFields(alias, properties, contract, errors, primitives) {
    const document = new NativeJsonElement(n(properties).toJsonString()), seen = new Set(), paths = new Set();
    for (const property of n(n(contract).Properties).values())
        for (const path of nativeListEnumerable(n(property).GuidPaths)) {
            if (paths.has(path))
                continue;
            paths.add(path);
            for (const value of resolveNativeWorkflowSchemaPathValues(document, path, primitives)) {
                const id = value.valueKind === 'String' ? parseNativeGuidExact(value.getString(), 'D') : null;
                if (id === null || id === '00000000-0000-0000-0000-000000000000')
                    n(errors).push(`Element '${alias}': GUID path '${path}' must contain a non-zero GUID.`);
                else if (seen.has(id))
                    n(errors).push(`Element '${alias}': GUID values at Schema-marked paths must be unique; duplicate '${id}'.`);
                else
                    seen.add(id);
            }
        }
}
export function validateNativeWorkflowTaskNotifyRules(alias, stencil, properties, errors, primitives) {
    if (stencil !== 'MultiAssignmentTask')
        return;
    const rules = n(properties).get('notifyrules');
    if (!(rules instanceof Arr))
        return;
    const taskType = readNativeWorkflowValidationStringValue(properties.get('tasktype'));
    for (let index = 0; index < rules.count; index++) {
        const rule = rules.get(index);
        if (!(rule instanceof Obj))
            continue;
        const prefix = `Element '${alias}': notifyrules[${primitives.FormatInt32CurrentCulture(index)}]`, actionType = readNativeWorkflowValidationStringValue(rule.get('actiontype')), configured = rule.get('actiondate'), relative = configured instanceof Obj ? readNativeWorkflowValidationStringValue(configured.get('relative')) : null, actionDate = rule.get('actiondate');
        if (!(actionDate instanceof Obj) || (relative !== '0' && relative !== '-1' && relative !== '1'))
            n(errors).push(`${prefix}.actiondate.relative must be '0', '-1', or '1'.`);
        else if (relative !== '0') {
            const offset = readNativeWorkflowValidationStringValue(actionDate.get('value'));
            const parsed = offset !== null && offset.length > 0 ? primitives.TryParseDecimalCurrentCulture(offset) : null;
            if (parsed === null || compareNativeJsonDecimal(parsed, new NativeJsonDecimalValue(0n)) <= 0 || !['day', 'hour', 'minute'].includes(readNativeWorkflowValidationStringValue(actionDate.get('type'))))
                n(errors).push(`${prefix}.actiondate requires a positive value and day/hour/minute type for relative offsets.`);
        }
        if (actionType === '1') {
            for (const field of ['from', 'subject', 'content'])
                if (isBuilderWhitespace(readNativeWorkflowValidationStringValue(rule.get(field)) ?? ''))
                    n(errors).push(`${prefix}.${field} must be populated for a reminder action.`);
            const recipients = rule.get('to');
            if (!(recipients instanceof Arr) || recipients.count === 0)
                n(errors).push(`${prefix}.to must contain at least one recipient for a reminder action.`);
            else
                validateNativeWorkflowTaskAssignments(alias, `notifyrules[${primitives.FormatInt32CurrentCulture(index)}].to`, recipients, errors, primitives);
        }
        else if (actionType === '0') {
            const outcome = readNativeWorkflowValidationStringValue(rule.get('content')), allowed = taskType === 'complete' ? ['Completed'] : ['Approved', 'Rejected'];
            if (outcome === null || !allowed.includes(outcome))
                n(errors).push(`${prefix}.content must be one of ${allowed.join(', ')} for automatic processing.`);
        }
        else
            n(errors).push(`${prefix}.actiontype must be '0' or '1'.`);
    }
}
