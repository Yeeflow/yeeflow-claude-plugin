// Complete WorkflowNodeGraphJson deterministic task-form binding and validation.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { parseNativeGuidExact } from '../../../contracts/native-guid.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
const taskTypes = ['StartNoneEvent', 'CandidateTask', 'MultiAssignmentTask'];
export function bindNativeWorkflowDeterministicFormReference(scope, type, properties, bindWhenMissing, operations) {
    if (!taskTypes.includes(type))
        return;
    if (n(n(scope).Frames).length === 0)
        return;
    const workflow = operations.GetRequiredWorkflowFrame(scope);
    if (type === 'StartNoneEvent' && (workflow.WorkflowType === 1 || workflow.WorkflowType === 3)) {
        n(properties).remove('taskurl');
        return;
    }
    const expected = type === 'StartNoneEvent' ? 1 : 2, candidates = [];
    for (const page of nativeListEnumerable(workflow.Pages))
        if (n(page).Type === expected)
            candidates.push(page);
    if (!bindWhenMissing && !n(properties).containsKey('taskurl'))
        return;
    if (candidates.length === 1) {
        n(properties).set('taskurl', Value.create(candidates[0].Id, nativeJsonDomTypes.string, undefined, properties.hashContext));
        return;
    }
    if (type === 'StartNoneEvent')
        properties.remove('taskurl');
}
export function getNativeWorkflowTaskFormReferenceErrors(scope, type, properties, operations) {
    if (!taskTypes.includes(type))
        return [];
    let workflow = null;
    // Source FirstOrDefault is forward and stops before reading any later frame.
    for (const frame of nativeListEnumerable(n(scope).Frames))
        if (n(frame).Kind === 'workflow') {
            workflow = operations.GetWorkflowFrameData(frame);
            break;
        }
    if (workflow === null)
        return [`Workflow node '${type}' property 'taskurl' cannot be verified because the workflow Context Frame is missing.`];
    const taskUrl = properties.valueKind === 'Object' ? properties.tryGetProperty('taskurl') : undefined;
    if (type === 'StartNoneEvent' && (workflow.WorkflowType === 1 || workflow.WorkflowType === 3))
        return taskUrl === undefined || (taskUrl.valueKind === 'String' && taskUrl.getString() === '') ? []
            : ["Workflow node 'StartNoneEvent' must not define 'taskurl' for a Data List or Scheduled workflow; these workflow types start without a request Form."];
    if (taskUrl === undefined)
        return [`Workflow node '${type}' property 'taskurl' is required and must reference an existing Form GUID.`];
    const raw = taskUrl.valueKind === 'String' ? taskUrl.getString() : null, value = raw === null ? null : trimBuilderWhitespace(raw);
    if (isBuilderWhitespace(value ?? ''))
        return [`Workflow node '${type}' property 'taskurl' must not be empty.`];
    const id = parseNativeGuidExact(value, 'D');
    if (id === null)
        return [`Workflow node '${type}' property 'taskurl' must be a GUID in D format for an existing Workflow Form; a Data List Form LayoutID is not valid here.`];
    if (id === '00000000-0000-0000-0000-000000000000')
        return [`Workflow node '${type}' property 'taskurl' must not be the all-zero GUID.`];
    let form = null;
    for (const page of nativeListEnumerable(workflow.Pages)) {
        const pageId = parseNativeGuidExact(n(page).Id, 'D');
        if (pageId !== null && pageId === id) {
            form = page;
            break;
        }
    }
    if (form === null)
        return [`Workflow node '${type}' property 'taskurl' must reference an existing Form GUID from the workflow Context Frame; '${value}' was not found.`];
    const expected = type === 'StartNoneEvent' ? 1 : 2;
    return form.Type === expected ? [] : [`Workflow node '${type}' property 'taskurl' must reference a ${expected === 1 ? 'request' : 'task'} Form (type = ${expected}); '${value}' has type=${form.Type}.`];
}
export function validateNativeWorkflowTaskFormReference(scope, type, properties, operations) {
    const errors = getNativeWorkflowTaskFormReferenceErrors(scope, type, properties, operations);
    if (errors.length > 0)
        throw new NativeChildRuntimeError('ArgumentException', errors.join('; '));
}
