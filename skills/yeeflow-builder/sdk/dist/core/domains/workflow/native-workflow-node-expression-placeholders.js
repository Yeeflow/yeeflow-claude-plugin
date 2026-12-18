// Complete WorkflowNodeGraphJson expression placeholder normalization and assignment title helpers.
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { getNativeWorkflowNodeExpressionKind, NativeWorkflowNodeExpressionKind } from './native-workflow-node-contract.js';
import { getNativeWorkflowNodeExpressionPaths } from './native-workflow-node-property-validation.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const readString = (node) => { const read = node instanceof Value ? node.tryGetValue(nativeJsonDomTypes.string) : null; return read?.success ? read.value : null; };
function matcher(pattern, primitives) { return new NativeRegexMatcher(pattern, primitives.RegexServices, primitives.RegexTimeoutMilliseconds); }
const group = (match, name) => n(match.groups.find(group => group.name === name));
export function isNativeWorkflowTaskAssignmentPrefix(path, primitives) {
    return matcher('^(?:usertaskassignment\\[[0-9]+\\]|notifyrules\\[[0-9]+\\]\\.to\\[[0-9]+\\])$', primitives).test(path);
}
export function nativeWorkflowTaskAssignmentObjectRequiresDelegation(assignment, property) {
    return (property === 'title' || property === 'value') && ['expression', 'positionorgexpr', 'positionlocexpr'].includes(text(n(assignment).get('method')));
}
export function normalizeNativeWorkflowTaskAssignmentTitles(values, primitives) {
    const assignments = n(values).get('usertaskassignment');
    if (!(assignments instanceof Arr))
        return;
    for (const assignment of assignments)
        if (assignment instanceof Obj) {
            if (text(assignment.get('type')) !== 'position')
                continue;
            const title = readString(assignment.get('title'));
            if (isBuilderWhitespace(title ?? ''))
                continue;
            const method = text(assignment.get('method')), scope = method === 'positionorg' ? 'department' : method === 'positionloc' ? 'location' : '';
            if (scope.length === 0)
                continue;
            const label = scope === 'department' ? 'Department' : 'Location';
            const parts = matcher(`(?i)^(?:Job position:\\s*)?(?<position>.+?)\\s*(?:;\\s*${label}\\s*:|\\s+By\\s+${scope}\\s+)\\s*(?<scope>.+)$`, primitives).match(trimBuilderWhitespace(title));
            if (parts.success)
                assignment.set('title', Value.create(`Job position: ${trimBuilderWhitespace(group(parts, 'position').value)} By ${scope} ${trimBuilderWhitespace(group(parts, 'scope').value)}`, nativeJsonDomTypes.string, undefined, assignment.hashContext));
        }
}
export function normalizeNativeWorkflowExpressionPlaceholders(values, contract, primitives, present = null) {
    normalizeNativeWorkflowTaskAssignmentTitles(values, primitives);
    const normalized = [];
    for (const path of getNativeWorkflowNodeExpressionPaths(contract))
        normalizeAtPath(values, path.split('.').map(trimBuilderWhitespace).filter(part => part.length > 0), 0, '', normalized, present, primitives);
    const distinct = new Set(normalized), pattern = matcher('^(?:usertaskassignment\\[[0-9]+\\]|notifyrules\\[[0-9]+\\]\\.to\\[[0-9]+\\])\\.value$', primitives);
    for (const path of [...distinct].filter(path => pattern.test(path)))
        distinct.delete(path.slice(0, -'value'.length) + 'title');
    return [...distinct];
}
function normalizeAtPath(current, segments, index, concretePrefix, normalized, present, primitives) {
    if (index >= segments.length || !(current instanceof Obj))
        return;
    const match = matcher('^(?<name>[A-Za-z_][A-Za-z0-9_-]*)(?<array>\\[\\])?$', primitives).match(segments[index]);
    if (!match.success)
        return;
    const name = group(match, 'name').value, child = current.get(name);
    if (child === null)
        return;
    const prefix = concretePrefix.length === 0 ? name : concretePrefix + '.' + name;
    if (group(match, 'array').success) {
        if (!(child instanceof Arr))
            return;
        for (let item = 0; item < child.count; item++)
            normalizeAtPath(child.get(item), segments, index + 1, `${prefix}[${item}]`, normalized, present, primitives);
        return;
    }
    if (index !== segments.length - 1) {
        normalizeAtPath(child, segments, index + 1, prefix, normalized, present, primitives);
        return;
    }
    present?.push(prefix);
    if (name === 'title' && isNativeWorkflowTaskAssignmentPrefix(concretePrefix, primitives) && text(current.get('type')) === 'position' && ['positionorgexpr', 'positionlocexpr'].includes(text(current.get('method')))) {
        if (child instanceof Value) {
            const read = child.tryGetValue(nativeJsonDomTypes.string);
            if (read.success) {
                const title = read.value ?? '', match = matcher('(?i)\\s+By\\s+(?:department|location)\\s+.*$', primitives).match(title);
                // This end-anchored Source Replace has at most one match; retain the unmatched suffix, including a final newline.
                const stem = trimBuilderWhitespace(match.success ? title.slice(0, match.index) + title.slice(match.index + match.length) : title);
                current.set(name, Value.create(ordinalIgnoreCaseKey(stem).startsWith(ordinalIgnoreCaseKey('Job position: ')) ? stem : 'Job position: ' + stem, nativeJsonDomTypes.string, undefined, current.hashContext));
            }
        }
        return;
    }
    if ((name === 'title' || name === 'value') && isNativeWorkflowTaskAssignmentPrefix(concretePrefix, primitives) && !nativeWorkflowTaskAssignmentObjectRequiresDelegation(current, name))
        return;
    if (name === 'content' && matcher('^notifyrules\\[[0-9]+\\]$', primitives).test(concretePrefix) && text(current.get('actiontype')) === '0')
        return;
    if (!(child instanceof Value))
        return;
    const read = child.tryGetValue(nativeJsonDomTypes.string);
    if (!read.success)
        return;
    if (name === 'value' && isNativeWorkflowTaskAssignmentPrefix(concretePrefix, primitives) && nativeWorkflowTaskAssignmentObjectRequiresDelegation(current, name)) {
        current.set(name, Value.create('', nativeJsonDomTypes.string, undefined, current.hashContext));
        normalized.push(prefix);
    }
    else if (read.value?.length === 0 || read.value === null)
        normalized.push(prefix);
}
export function normalizeNativeWorkflowSequenceExpressionPlaceholders(values, contract, primitives, present = null) {
    const normalized = new Set(normalizeNativeWorkflowExpressionPlaceholders(values, contract, primitives, present)), conditions = n(values).get('conditioninfo');
    if (!(conditions instanceof Arr))
        return [...normalized];
    for (let index = 0; index < conditions.count; index++) {
        const condition = conditions.get(index);
        if (!(condition instanceof Obj))
            continue;
        for (const operand of ['left', 'right']) {
            const value = condition.get(operand);
            if (!(value instanceof Value) || !value.tryGetValue(nativeJsonDomTypes.string).success)
                continue;
            const path = `conditioninfo[${index}].${operand}`;
            if ((getNativeWorkflowNodeExpressionKind(contract, path) & NativeWorkflowNodeExpressionKind.Flow) !== 0) {
                normalized.add(path);
                present?.push(path);
            }
        }
    }
    return [...normalized];
}
