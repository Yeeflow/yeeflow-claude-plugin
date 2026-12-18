import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes, nativeListObject as n, materializeNativeWorkflowGuidFieldsAtPath, getNativeWorkflowDelayLimitRejection } from '../core/index.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const validText = (node) => { const read = node instanceof Value ? node.tryGetValue(nativeJsonDomTypes.string) : null; return read?.success === true && !isBuilderWhitespace(read.value ?? ''); };
function label(node) { const read = node instanceof Value ? node.tryGetValue(nativeJsonDomTypes.string) : null; return read?.success && !isBuilderWhitespace(read.value ?? '') ? read.value : null; }
const emailNotificationNodeTypes = new Set(['CandidateTask', 'MultiAssignmentTask', 'StartNoneEvent', 'EndNoneEvent', 'EndRejectEvent']);
export async function applyNativeWorkflowEmailNotificationDefaults(catalog, type, properties, delegated, ct) {
    if (!emailNotificationNodeTypes.has(type) || n(properties).get('isenabledemail')?.getValue(nativeJsonDomTypes.boolean) !== true)
        return;
    const path = `defaults/workflow/node/${type}/email-notification.json`, document = await n(catalog).GetAsync(path, ['workflow/node'], ct);
    if (document === null)
        throw new NativeChildRuntimeError('InvalidOperationException', `Email notification defaults for workflow node '${type}' were not found.`);
    const defaults = Node.parse(document.Content, undefined, {}, properties.hashContext)?.asObject();
    if (defaults == null)
        throw new NativeChildRuntimeError('InvalidDataException', `Email notification defaults for workflow node '${type}' must be an object.`);
    for (const [name, value] of defaults) {
        if (n(delegated).has(name) || validText(properties.get(name)))
            continue;
        properties.set(name, value?.deepClone() ?? null);
    }
}
export async function materializeNativeWorkflowWatermarkDefaults(catalog, properties, primitives, ct) {
    const watermarks = n(properties).get('watermarks');
    if (!(watermarks instanceof Arr))
        return;
    materializeNativeWorkflowGuidFieldsAtPath(properties, ['watermarks[]', 'id'], 0, false, primitives);
    const entries = [];
    for (const entry of watermarks)
        if (entry instanceof Obj)
            entries.push(entry);
    const textEntries = entries.filter(entry => text(entry.get('type')) === 'text');
    if (textEntries.length > 0) {
        const path = 'defaults/workflow/node/AddWatermark/text-watermark.json', document = await n(catalog).GetAsync(path, ['workflow/node'], ct);
        if (document === null)
            throw new NativeChildRuntimeError('InvalidOperationException', `Text watermark defaults were not found at '${path}'.`);
        const defaultsNode = Node.parse(document.Content, undefined, {}, properties.hashContext);
        if (!(defaultsNode instanceof Obj))
            throw new NativeChildRuntimeError('InvalidDataException', 'Text watermark defaults must be an object.');
        for (const entry of textEntries) {
            if (!entry.containsKey('style'))
                entry.set('style', defaultsNode.get('style')?.deepClone() ?? null);
            const repeat = text(entry.get('style')) === 'repeat';
            for (const [name, value] of defaultsNode) {
                if (entry.containsKey(name) || !repeat && ['repeatPattern', 'horizontal', 'vertical'].includes(name))
                    continue;
                entry.set(name, value?.deepClone() ?? null);
            }
        }
    }
    const labels = new Set();
    for (const entry of entries) {
        const name = label(entry.get('label'));
        if (name !== null)
            labels.add(name);
    }
    let next = 0;
    for (const entry of entries) {
        if (label(entry.get('label')) !== null)
            continue;
        let candidate;
        do {
            candidate = next === 0 ? 'Watermark' : 'Watermark' + primitives.FormatInt32Invariant(next);
            next = primitives.AddInt32Unchecked(next, 1);
        } while (labels.has(candidate));
        labels.add(candidate);
        entry.set('label', Value.create(candidate, nativeJsonDomTypes.string, undefined, properties.hashContext));
    }
}
export async function saveNativeWorkflowNodeGraphDefinition(accessor, type, graph, serialization, ct, elements = null, aliasTargets = null, requiredExpressionTargets = null) {
    const updated = serialization.SerializeDefaultNodeToElement(graph);
    await n(accessor).UpdateStateAsync(type, context => context.State.With({ Definition: updated,
        Elements: elements ?? context.State.Elements, AliasTargets: aliasTargets ?? context.State.AliasTargets,
        RequiredExpressionTargets: requiredExpressionTargets ?? context.State.RequiredExpressionTargets }), ct);
}
export function createNativeWorkflowDelayLimitRejection(alias, type, values, serverNow, primitives) {
    const rejection = getNativeWorkflowDelayLimitRejection(alias, type, values, serverNow, primitives);
    return rejection === null ? null : NativeToolExecutionResult.Reject(rejection.Code, rejection.Message, rejection.Details);
}
