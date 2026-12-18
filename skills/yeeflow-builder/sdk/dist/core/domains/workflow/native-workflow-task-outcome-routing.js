// Complete WorkflowNodeGraphJson deterministic task-outcome conditions, references, synchronization and routing diagnostics.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { parseNativeGuid } from '../../../contracts/native-guid.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil } from './native-workflow-node-graph-mutations.js';
import { serializeNativeWorkflowExpression } from './native-expression-html-serializer.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
function stringValue(value) {
    const read = value instanceof Value ? value.tryGetValue(nativeJsonDomTypes.string) : null;
    return { success: read?.success === true, value: read?.success ? read.value : null };
}
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
const task = (source) => ['CandidateTask', 'MultiAssignmentTask'].includes(readNativeWorkflowNodeStencil(source));
const defidPattern = '\\"defid\\":\\"(?<id>[^\\"]+)\\"';
function sourceIdMatch(html, primitives) { return new NativeRegexMatcher(defidPattern, primitives.RegexServices, primitives.RegexTimeoutMilliseconds).match(html); }
export function isNativeWorkflowTaskOutcomeReference(html, primitives) {
    if (isBuilderWhitespace(html ?? ''))
        return false;
    const decoded = n(primitives.Expression.HtmlDecode(html)), match = sourceIdMatch(decoded, primitives);
    return decoded.includes('"type":"task"') && decoded.includes('"prop":"Outcome"') && match.success && parseNativeGuid(n(match.groups.find(group => group.name === 'id')).value) !== null;
}
export function readNativeWorkflowTaskOutcomeSourceId(html, primitives) {
    if (isBuilderWhitespace(html ?? ''))
        return null;
    const match = sourceIdMatch(n(primitives.Expression.HtmlDecode(html)), primitives);
    return match.success ? n(match.groups.find(group => group.name === 'id')).value : null;
}
export function isNativeWorkflowDeterministicTaskOutcomeExpression(html, primitives) {
    if (isNativeWorkflowTaskOutcomeReference(html, primitives))
        return true;
    if (isBuilderWhitespace(html ?? ''))
        return false;
    const decoded = n(primitives.Expression.HtmlDecode(html));
    for (const outcome of ['Approved', 'Rejected', 'Completed', 'Revoked', 'Cancelled', 'Terminated'])
        if (decoded.includes(`data="${outcome}"`) && decoded.includes(`value="Task outcome:${outcome}"`))
            return true;
    return false;
}
const string = { kind: 'string' };
const taskReferenceType = { kind: 'object', name: 'System.Object', members: [
        { name: 'type', type: string }, { name: 'param', type: { kind: 'object', name: 'System.Object', members: [{ name: 'defid', type: string }] } }, { name: 'prop', type: string }, { name: 'label', type: string },
    ] };
const constantType = { kind: 'object', name: 'System.Object', members: [{ name: 'value', type: string }, { name: 'label', type: string }] };
function tokens(value, type) { return new NativeJsonElement(serializeNativeJson([value], { kind: 'array', element: type, clrArray: true }, 'default')); }
export function ensureNativeWorkflowRequiredTaskOutcomeCondition(conditions, source, declared, primitives, retainedKey = null) {
    if (!task(source))
        return null;
    const taskType = text(source.get('properties')?.get('tasktype') ?? null) ?? text(source.get('properties')?.get('tasktype ') ?? null);
    let expected;
    if (taskType === 'approve' && (declared === 'Approved' || declared === 'Rejected'))
        expected = declared;
    else if (taskType === 'approve' && declared === null)
        expected = null;
    else if (taskType === 'complete' && (declared === null || declared === 'Completed'))
        expected = 'Completed';
    else if (taskType === 'complete')
        return argument('Every outgoing SequenceFlow from a completion task must use taskOutcome Completed.');
    else if (declared !== null)
        return argument('taskOutcome is valid only for an outgoing approval/completion task SequenceFlow.');
    else
        expected = null;
    if (expected === null)
        return null;
    const sourceId = text(n(source.get('id'))), hash = source.hashContext;
    let index = -1;
    for (let item = 0; item < n(conditions).count; item++) {
        const condition = conditions.get(item);
        if (!(condition instanceof Obj) || text(condition.get('op')) !== 's.=' || text(condition.get('group')) !== 'string')
            continue;
        const left = stringValue(condition.get('left'));
        if (left.success && isNativeWorkflowTaskOutcomeReference(left.value, primitives)) {
            index = item;
            break;
        }
    }
    if (index < 0) {
        const reservations = [];
        for (const condition of conditions)
            if (condition instanceof Obj) {
                const key = stringValue(condition.get('key'));
                if (!key.success || isBuilderWhitespace(key.value ?? '') || retainedKey === null || key.value !== retainedKey
                    || text(condition.get('op')) !== 's.=' || text(condition.get('group')) !== 'string')
                    continue;
                const left = stringValue(condition.get('left'));
                if (!left.success || !isBuilderWhitespace(left.value ?? ''))
                    continue;
                const right = stringValue(condition.get('right'));
                if (right.success && isBuilderWhitespace(right.value ?? ''))
                    reservations.push(condition);
            }
        if (reservations.length === 1)
            index = conditions.indexOf(reservations[0]);
    }
    let condition;
    if (index >= 0)
        condition = n(conditions.get(index)).asObject();
    else {
        index = conditions.count;
        condition = new Obj([['key', Value.create(retainedKey ?? primitives.NewGuidString(), nativeJsonDomTypes.string, undefined, hash)],
            ['pre', Value.create('and', nativeJsonDomTypes.string, undefined, hash)], ['op', Value.create('s.=', nativeJsonDomTypes.string, undefined, hash)], ['group', Value.create('string', nativeJsonDomTypes.string, undefined, hash)]], undefined, hash);
        conditions.add(condition);
    }
    const name = text(source.get('properties')?.get('name') ?? null), sourceName = name === null ? readNativeWorkflowNodeStencil(source) : trimBuilderWhitespace(name);
    const reference = tokens({ type: 'task', param: { defid: sourceId }, prop: 'Outcome', label: (sourceName ?? '') + ':Outcome' }, taskReferenceType);
    const constant = tokens({ value: expected, label: 'Task outcome:' + expected }, constantType);
    condition.set('left', Value.create(serializeNativeWorkflowExpression(reference, primitives.Expression), nativeJsonDomTypes.string, undefined, hash));
    condition.set('right', Value.create(serializeNativeWorkflowExpression(constant, primitives.Expression), nativeJsonDomTypes.string, undefined, hash));
    return { ExpectedOutcome: expected, DeterministicPaths: new Set([`conditioninfo[${index}].left`, `conditioninfo[${index}].right`]) };
}
export function nativeWorkflowTaskOutcomeConditionKey(conditions, sourceId, primitives) {
    for (const condition of n(conditions))
        if (condition instanceof Obj && text(condition.get('op')) === 's.=' && text(condition.get('group')) === 'string') {
            const left = stringValue(condition.get('left'));
            if (left.success && isNativeWorkflowTaskOutcomeReference(left.value, primitives) && readNativeWorkflowTaskOutcomeSourceId(left.value, primitives) === sourceId)
                return text(condition.get('key'));
        }
    return null;
}
export function readNativeWorkflowTaskOutcomeCondition(conditions, primitives) {
    for (const condition of n(conditions))
        if (condition instanceof Obj && text(condition.get('op')) === 's.=' && text(condition.get('group')) === 'string') {
            const left = stringValue(condition.get('left'));
            if (!left.success || !isNativeWorkflowTaskOutcomeReference(left.value, primitives))
                continue;
            const right = stringValue(condition.get('right'));
            if (!right.success)
                continue;
            const decoded = n(primitives.Expression.HtmlDecode(right.value));
            for (const outcome of ['Approved', 'Rejected', 'Completed'])
                if (decoded.includes(`data="${outcome}"`))
                    return outcome;
        }
    return null;
}
export function removeNativeWorkflowDeterministicTaskOutcomeConditions(conditions, primitives, retained = null) {
    for (let index = n(conditions).count - 1; index >= 0; index--) {
        const condition = conditions.get(index);
        if (!(condition instanceof Obj) || condition === retained || text(condition.get('op')) !== 's.=' || text(condition.get('group')) !== 'string')
            continue;
        const left = stringValue(condition.get('left'));
        if (left.success && isNativeWorkflowTaskOutcomeReference(left.value, primitives))
            conditions.removeAt(index);
    }
}
export function findNativeWorkflowDirectTaskOutcomeRoutingErrors(nodes, flows, aliases, primitives) {
    const errors = [], nodesById = primitives.ToDictionaryOrdinal(nativeListEnumerable(nodes), node => text(n(n(node).get('id'))));
    for (const flow of n(flows)) {
        const sourceId = text(n(flow).get('source')?.get('id') ?? null), targetId = text(flow.get('target')?.get('id') ?? null);
        if (sourceId === null || targetId === null || !nodesById.has(sourceId) || !nodesById.has(targetId))
            continue;
        const source = n(nodesById.get(sourceId)), target = n(nodesById.get(targetId));
        if (!task(source))
            continue;
        const flowId = text(n(flow.get('id'))), flowAlias = primitives.GetValueOrDefault(aliases, flowId, flowId), taskAlias = primitives.GetValueOrDefault(aliases, sourceId, sourceId);
        const taskType = text(source.get('properties')?.get('tasktype') ?? null) ?? text(source.get('properties')?.get('tasktype ') ?? null), value = flow.get('properties')?.get('conditioninfo'), conditions = value instanceof Arr ? value : new Arr([], undefined, flow.hashContext);
        const outcome = readNativeWorkflowTaskOutcomeCondition(conditions, primitives);
        if (readNativeWorkflowNodeStencil(target) === 'EndRejectEvent' && taskType === 'approve' && outcome !== 'Rejected')
            errors.push(`SequenceFlow '${flowAlias ?? ''}' targets EndRejectEvent directly from task '${taskAlias ?? ''}', so an approval task route must use taskOutcome Rejected.`);
    }
    for (const node of nativeListEnumerable(nodes)) {
        if (!task(node))
            continue;
        const id = text(n(node.get('id'))), alias = primitives.GetValueOrDefault(aliases, id, id), grouped = new Map();
        for (const flow of nativeListEnumerable(flows)) {
            if (text(n(flow).get('source')?.get('id') ?? null) !== id)
                continue;
            const value = flow.get('properties')?.get('conditioninfo'), conditions = value instanceof Arr ? value : new Arr([], undefined, flow.hashContext), outcome = readNativeWorkflowTaskOutcomeCondition(conditions, primitives);
            if (conditions.count !== 1 || outcome === null)
                continue;
            const group = grouped.get(outcome);
            if (group === undefined)
                grouped.set(outcome, [flow]);
            else
                group.push(flow);
        }
        for (const [outcome, routes] of grouped)
            if (routes.length > 1) {
                const names = routes.map(flow => { const id = text(n(flow.get('id'))); return primitives.GetValueOrDefault(aliases, id, id); }).sort((a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1);
                errors.push(`Task '${alias ?? ''}' has multiple SequenceFlows '${names.map(value => value ?? '').join("', '")}' gated only by the same taskOutcome ${outcome}. Add distinct business conditions or keep only one route. If one route represents rejection, create the source with tasktype 'approve' and use taskOutcome Rejected.`);
            }
    }
    return [...new Set(errors)];
}
export function synchronizeNativeWorkflowTaskOutcomeConditions(elements, primitives) {
    function* nodes() { for (const element of nativeListEnumerable(elements)) {
        const value = n(element).asObject();
        if (readNativeWorkflowNodeStencil(value) !== 'SequenceFlow')
            yield value;
    } }
    const nodesById = primitives.ToDictionaryOrdinal(nodes(), node => text(n(node.get('id'))));
    for (const element of nativeListEnumerable(elements)) {
        const flow = n(element).asObject();
        if (readNativeWorkflowNodeStencil(flow) !== 'SequenceFlow')
            continue;
        const sourceId = text(flow.get('source')?.get('id') ?? null);
        if (sourceId === null || !nodesById.has(sourceId))
            continue;
        const source = n(nodesById.get(sourceId));
        const properties = flow.get('properties')?.asObject() ?? new Obj([], undefined, flow.hashContext);
        flow.set('properties', properties);
        const value = properties.get('conditioninfo'), conditions = value instanceof Arr ? value : new Arr([], undefined, flow.hashContext);
        properties.set('conditioninfo', conditions);
        const declared = readNativeWorkflowTaskOutcomeCondition(conditions, primitives), isTask = task(source);
        let retained = null;
        if (isTask && declared !== null)
            for (const condition of conditions)
                if (condition instanceof Obj) {
                    const left = stringValue(condition.get('left'));
                    if (left.success && isNativeWorkflowTaskOutcomeReference(left.value, primitives) && readNativeWorkflowTaskOutcomeSourceId(left.value, primitives) === sourceId
                        && readNativeWorkflowTaskOutcomeCondition(new Arr([condition.deepClone()], undefined, condition.hashContext), primitives) === declared) {
                        retained = condition;
                        break;
                    }
                }
        removeNativeWorkflowDeterministicTaskOutcomeConditions(conditions, primitives, retained);
        const result = ensureNativeWorkflowRequiredTaskOutcomeCondition(conditions, source, declared, primitives);
        if (result === null)
            continue;
        const raw = text(properties.get('documentation')), documentation = raw === null ? '' : trimBuilderWhitespace(raw);
        if (isBuilderWhitespace(documentation) || ['Approved', 'Rejected', 'Completed'].includes(documentation))
            properties.set('documentation', Value.create(result.ExpectedOutcome, nativeJsonDomTypes.string, undefined, properties.hashContext));
    }
}
