import { readNativeAkAgentDefinition, writeNativeAkAgentDefinition } from '../../agent-json.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject, cloneNativeJsonNode, nativeJsonNodeDeepEquals } from '../../native-json-node.js';
import { deserializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { AkAgentInitializationError } from './initialization.js';
import { serializeCompleteNativeAkAgentNodeValue } from './native-component-settings.js';
const isObject = (value) => value instanceof Map || value instanceof NativeJsonElement && value.valueKind === 'Object';
const nil = (value) => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null';
function text(value) {
    if (nil(value))
        return null;
    if (value instanceof NativeJsonElement && value.valueKind === 'String')
        return value.getString();
    throw new NativeJsonValueError('InvalidOperationException', value instanceof NativeJsonElement && ['Number', 'True', 'False'].includes(value.valueKind)
        ? `An element of type '${value.valueKind}' cannot be converted to a 'System.String'.` : "The node must be of type 'JsonValue'.");
}
const literal = (value) => new NativeJsonElement(value);
const invalid = (message) => { throw new AkAgentInitializationError('agent_definition_invalid', message); };
/** Original root validation and PrepareModelPatch, before native DTO materialization. */
export function prepareCompleteNativeAkAgentInitializationPatch(value, baseline, componentsPrepared = false) {
    if (value.valueKind !== 'Object')
        invalid('definition must be an object.');
    const patch = nativeNodeObject(new NativeJsonElement(value.getRawText()));
    if (patch.has('resType') || patch.has('messageToDisplay'))
        invalid('resType and messageToDisplay belong to Tool component Settings, not the Agent/Copilot definition root.');
    const draftNode = patch.get('Draft');
    if (!isObject(draftNode))
        return patch;
    const draft = nativeNodeObject(draftNode), modelNode = draft.get('Model');
    if (!isObject(modelNode) || componentsPrepared)
        return patch;
    const model = nativeNodeObject(modelNode);
    if (model.has('Temperature')) {
        const temperature = model.get('Temperature');
        let number = null;
        if (temperature instanceof NativeJsonElement && temperature.valueKind === 'Number') {
            try {
                number = deserializeNativeJson(temperature.getRawText(), { kind: 'double' });
            }
            catch (error) {
                if (!(error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException'))
                    throw error;
            }
        }
        if (number === null || !Number.isFinite(number) || number < 0 || number > 2)
            invalid('/Draft/Model/Temperature: must be a number between 0 and 2.');
    }
    if (baseline !== null && !['Id', 'Type', 'ConnectionId'].some(key => model.has(key)))
        return patch;
    if (text(model.get('Id')) === 'default' && !model.has('Type'))
        model.set('Type', literal('""'));
    const type = model.has('Type') ? text(model.get('Type')) : baseline?.Type ?? '';
    if (type === '' && model.has('Type') && !model.has('Id'))
        model.set('Id', literal('"default"'));
    const identityChanged = baseline === null || model.has('Id') && text(model.get('Id')) !== baseline.Id
        || model.has('Type') && type !== baseline.Type || model.has('ConnectionId') && text(model.get('ConnectionId')) !== baseline.ConnectionId;
    if (type === 'connection') {
        if ((baseline?.Type !== type || model.has('ConnectionId') && text(model.get('ConnectionId')) !== baseline.ConnectionId) && !model.has('Id'))
            invalid("/Draft/Model/Id: supply the selected connection's DefaultModel or a Models entry.");
        model.set('Reasoning', null);
    }
    else {
        if (type !== '' && type !== baseline?.Type && !model.has('Id'))
            invalid('/Draft/Model/Id: supply the queried model when changing provider.');
        model.set('ConnectionId', literal('""'));
        if (identityChanged && !model.has('Reasoning'))
            model.set('Reasoning', type === '' ? literal('"medium"') : null);
    }
    draft.set('Model', model);
    patch.set('Draft', draft);
    return patch;
}
/** Original recursive MergeDefinition: objects merge and all other values, including arrays/null, replace. */
export function mergeCompleteNativeAkAgentDefinitionNodes(baseline, patch) {
    if (!isObject(baseline) || !isObject(patch))
        return cloneNativeJsonNode(patch);
    const target = nativeNodeObject(baseline), changes = nativeNodeObject(patch);
    for (const [key, value] of changes)
        target.set(key, isObject(target.get(key)) && isObject(value)
            ? mergeCompleteNativeAkAgentDefinitionNodes(target.get(key), value) : cloneNativeJsonNode(value));
    return target;
}
/** Original Handler merge/identity restoration and Copilot Prompt insertion, using the sole complete DTO codec. */
export function readCompleteNativeAkAgentDefinitionPatch(patch, baseline, copilot, componentsPrepared = false) {
    if (baseline !== null && !componentsPrepared && patch.has('Components'))
        throw new AkAgentInitializationError('agent_components_configure_required', 'Use agent_components_configure to add, edit or remove components.');
    const original = baseline === null ? null : nativeNodeObject(new NativeJsonElement(writeNativeAkAgentDefinition(baseline), { maxDepth: 224 }));
    const merged = original === null || componentsPrepared ? patch : nativeNodeObject(mergeCompleteNativeAkAgentDefinitionNodes(cloneNativeJsonNode(original), patch));
    if (original !== null)
        for (const key of ['ID', 'Type', 'IsPublished']) {
            if (original.has(key))
                merged.set(key, cloneNativeJsonNode(original.get(key)));
            else
                merged.delete(key);
        }
    if (baseline === null && copilot && isObject(merged.get('Draft'))) {
        const draft = nativeNodeObject(merged.get('Draft'));
        if (!draft.has('Prompt'))
            draft.set('Prompt', null);
        merged.set('Draft', draft);
    }
    return readNativeAkAgentDefinition(serializeCompleteNativeAkAgentNodeValue(merged).getRawText());
}
/** Complete original Compare/CompareNodes: arrays are atomic and removal differs from an explicit null value. */
export function compareCompleteNativeAkAgentDefinitionChanges(before, after) {
    const changes = [];
    function compare(original, updated, path) {
        if (nativeJsonNodeDeepEquals(original, updated))
            return;
        if (isObject(original) && isObject(updated)) {
            const a = nativeNodeObject(original), b = nativeNodeObject(updated);
            for (const key of new Set([...a.keys(), ...b.keys()])) {
                const child = path + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1');
                if (!b.has(key))
                    changes.push({ path: child, value: null, removed: true });
                else if (!a.has(key))
                    changes.push({ path: child, value: serializeCompleteNativeAkAgentNodeValue(b.get(key)), removed: false });
                else
                    compare(a.get(key), b.get(key), child);
            }
        }
        else
            changes.push({ path, value: serializeCompleteNativeAkAgentNodeValue(updated), removed: false });
    }
    compare(new NativeJsonElement(writeNativeAkAgentDefinition(before), { maxDepth: 224 }), new NativeJsonElement(writeNativeAkAgentDefinition(after), { maxDepth: 224 }), '');
    return changes;
}
