import { lintApprovalDesignerGraph } from '../../core/index.js';
import { assertJson, exact, object, requireValue } from '../../contracts/values.js';
export function lintWorkBuddyWorkflow(input) {
    const { childshapes, variables, fieldNamesByNodeId, noRule } = exact(input, ['childshapes'], ['variables', 'fieldNamesByNodeId', 'noRule'], 'input');
    assertJson(childshapes, 'childshapes');
    requireValue(Array.isArray(childshapes) && childshapes.length > 0, 'InvalidWorkflowGraph', 'childshapes');
    if (variables !== undefined) {
        assertJson(variables, 'variables');
        const registry = object(variables, 'variables');
        requireValue(Array.isArray(registry.basic) && registry.basic.every(variable => variable && typeof variable.id === 'string' && variable.id.trim()), 'InvalidWorkflowVariableRegistry', 'variables.basic');
    }
    let fields;
    if (fieldNamesByNodeId !== undefined) {
        assertJson(fieldNamesByNodeId, 'fieldNamesByNodeId');
        const entries = object(fieldNamesByNodeId, 'fieldNamesByNodeId');
        requireValue(Object.values(entries).every(names => Array.isArray(names) && names.every(name => typeof name === 'string' && name.trim())), 'InvalidWorkflowTargetFields', 'fieldNamesByNodeId');
        fields = entries;
    }
    const lint = lintApprovalDesignerGraph(childshapes, { variables, fieldNamesByNodeId: fields });
    if (noRule !== undefined && noRule !== null) {
        assertJson(noRule, 'noRule');
        const rule = object(noRule, 'noRule');
        const prefix = typeof rule.Prefix === 'string' ? rule.Prefix : null;
        if (prefix?.split('{index}').length !== 2) {
            lint.diagnostics.push({ nodeIndex: null, nodeId: null, nodeType: null, path: '/noRule/Prefix',
                expected: 'exactly one {index} placeholder', actual: prefix, severity: 'error',
                hint: 'Include one {index} segment in the tracking number, for example EQREQ{date}{index}.' });
            lint.valid = false;
        }
    }
    return lint;
}
export function diffWorkBuddyWorkflow(input) {
    const { before, after } = exact(input, ['before', 'after'], [], 'input');
    assertJson(before, 'before');
    assertJson(after, 'after');
    for (const [name, value] of [['before', before], ['after', after]]) {
        const definition = object(value, name);
        requireValue((definition.workflowType === undefined || definition.workflowType === 2)
            && (definition.graphver === undefined || definition.graphver === 2) && Array.isArray(definition.childshapes), 'WorkflowNativeType', name);
    }
    const changes = [];
    function compare(left, right, path) {
        if (left === right)
            return;
        if (left === undefined)
            changes.push({ path, operation: 'add', after: right });
        else if (right === undefined)
            changes.push({ path, operation: 'remove', before: left });
        else if (Array.isArray(left) && Array.isArray(right)) {
            for (let i = 0; i < Math.max(left.length, right.length); i++)
                compare(left[i], right[i], path + '/' + i);
        }
        else if (left && right && typeof left === 'object' && typeof right === 'object'
            && !Array.isArray(left) && !Array.isArray(right)) {
            for (const key of [...new Set([...Object.keys(left), ...Object.keys(right)])].sort())
                compare(Object.hasOwn(left, key) ? left[key] : undefined, Object.hasOwn(right, key) ? right[key] : undefined, path + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1'));
        }
        else
            changes.push({ path, operation: 'replace', before: left, after: right });
    }
    compare(before, after, '');
    return changes;
}
