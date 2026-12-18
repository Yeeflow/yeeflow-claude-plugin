import { readJsonPointer } from '../contracts/json-pointer.js';
import { requireValue } from '../contracts/values.js';
import { readWorkflowResource } from './workflow-resource-container.js';
import { same } from './step-record.js';
export function readDefinitionChecks(raw) {
    if (!Array.isArray(raw))
        return [{ issue: 'Expected an array of definition checks.' }];
    return raw.map((item) => {
        if (!isRecord(item) || !Object.hasOwn(item, 'expected'))
            return { issue: 'Missing expected value.' };
        const { path, expected, stepKey, binding } = item;
        if (typeof path !== 'string' || !path.startsWith('/') || /~(?![01])/.test(path))
            return { issue: 'Invalid definition path.' };
        if (stepKey !== undefined && (typeof stepKey !== 'string' || !stepKey.trim()))
            return { issue: 'Invalid step key.' };
        if (binding !== undefined && (typeof binding !== 'string' || !binding.trim()))
            return { issue: 'Invalid field binding.' };
        if (Object.keys(item).some(key => !['path', 'expected', 'stepKey', 'binding'].includes(key)))
            return { issue: 'Unknown definition check property.' };
        return { path, expected: expected, ...(binding === undefined ? {} : { binding }), ...(stepKey === undefined ? {} : { stepKey }) };
    });
}
function isRecord(value) {
    return value != null && typeof value === 'object' && !Array.isArray(value);
}
function boundControl(definition, binding) {
    const matches = [];
    function visit(node) {
        if (!isRecord(node))
            return;
        if (node.binding === binding)
            matches.push(node);
        if (Array.isArray(node.children))
            node.children.forEach(visit);
    }
    if (isRecord(definition) && definition.LayoutView !== undefined)
        visit(definition.LayoutView);
    return matches.length === 1 ? matches[0] : undefined;
}
/** Complete an unambiguous required flag before the create plan is frozen for review. */
export function completeNewFormRequiredFlags(definition, requirements, stepKey) {
    let result = definition;
    for (const requirement of requirements) {
        for (const check of requirement.definitionChecks ?? []) {
            if ('issue' in check || !check.binding || check.path !== '/attrs/required' || check.expected !== true
                || (check.stepKey ?? stepKey) !== stepKey)
                continue;
            const control = boundControl(result, check.binding);
            if (!control || !['input', 'textarea', 'lookup', 'datepicker'].includes(String(control.type))
                || control.readonly === true || !isRecord(control.attrs) || control.attrs.readonly === true
                || Object.hasOwn(control.attrs, 'required'))
                continue;
            if (result === definition)
                result = structuredClone(definition);
            const target = boundControl(result, check.binding);
            target.attrs.required = true;
        }
    }
    return result;
}
/** Read only explicitly planned properties of the local candidate. Receipt state is reported separately. */
export function planDefinitionEvidence(requirements, rootStep, definitionFor) {
    const evidence = requirements.flatMap(({ sourceText, design, definitionChecks }) => (definitionChecks ?? []).map(check => {
        if ('issue' in check)
            return { sourceText, design, stepKey: rootStep, status: 'CannotCheck', detail: check.issue };
        const stepKey = check.stepKey ?? rootStep;
        const definition = definitionFor(stepKey);
        const root = definition !== undefined && check.binding ? boundControl(definition, check.binding) : definition;
        const actual = root === undefined ? undefined : readJsonPointer(root, check.path);
        let status = 'AwaitingDefinition';
        if (definition !== undefined)
            status = actual !== undefined && same(actual, check.expected) ? 'Matched' : 'MissingOrDifferent';
        return { sourceText, design, stepKey, ...(check.binding ? { binding: check.binding } : {}), path: check.path, status };
    }));
    return evidence.length ? { definitionEvidence: evidence } : {};
}
/** Check the actual save definition, including serialized schedule settings and the validated graph. */
export function plannedDefinition(input) {
    const definition = input.definition;
    if (input.objectKind === 'ListWorkflowBundle' && isRecord(definition) && isRecord(definition.logical))
        return definition.logical.definition;
    if (input.objectKind === 'Workflow' && isRecord(definition) && isRecord(definition.request)
        && isRecord(definition.request.detail) && definition.request.componentType === 'ScheduleForm') {
        const detail = definition.request.detail;
        if (typeof detail.Settings === 'string' && typeof detail.DefResource === 'string')
            return { ...detail, Settings: JSON.parse(detail.Settings), definitionJson: JSON.parse(readWorkflowResource(detail.DefResource).text) };
    }
    return definition;
}
export function checkPlannedUpdate(plan, definition, code = 'ObjectDefinitionPlanMismatch') {
    if (!plan?.workflowRequirements?.length)
        return;
    const key = plan.step.stepKey;
    const evidence = planDefinitionEvidence(plan.workflowRequirements, key, id => id === key ? definition : undefined);
    const failed = evidence.definitionEvidence?.find(item => item.status !== 'Matched');
    requireValue(!failed, code, failed && 'path' in failed ? failed.path : key);
}
