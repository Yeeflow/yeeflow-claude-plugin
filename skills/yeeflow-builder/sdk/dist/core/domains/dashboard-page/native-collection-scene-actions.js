import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomObject as ObjectNode, NativeJsonDomArray as ArrayNode, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeJsonDictionary } from '../../native-json-serializer.js';
import { findNativeCollectionSceneLabel, requiredNativeCollectionSceneElement, requiredNativeCollectionSceneText } from './native-collection-scene-support.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
const argument = (message, parameterName = null) => { throw new NativeChildRuntimeError('ArgumentException', parameterName === null ? message : `${message} (Parameter '${parameterName}')`, null, parameterName); };
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const duplicate = () => { throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element'); };
function toActionValue(value, hash) {
    switch (value.valueKind) {
        case 'String': return new ObjectNode([['type', Value.create('str', nativeJsonDomTypes.string)], ['value', Value.create(value.getString(), nativeJsonDomTypes.string)]], undefined, hash);
        case 'Number': return new ObjectNode([['type', Value.create('num', nativeJsonDomTypes.string)], ['value', Value.create(value.getRawText(), nativeJsonDomTypes.string)]], undefined, hash);
        case 'True':
        case 'False': return new ObjectNode([['type', Value.create('bool', nativeJsonDomTypes.string)], ['value', Value.create(value.getBoolean(), nativeJsonDomTypes.boolean)]], undefined, hash);
        default: return argument('Action update value must be a scalar string, number, or boolean.');
    }
}
export function buildNativeCollectionSceneListDataUpdates(updates, fields, hash) {
    const result = new ArrayNode(undefined, undefined, hash), used = new Set();
    for (const update of updates.enumerateArray()) {
        if (update.valueKind !== 'Object')
            argument('Each Action update must be an object.', 'updates');
        const fieldName = requiredNativeCollectionSceneElement(update, 'fieldName'), found = n(fields).tryGetValue(fieldName);
        if (!found.found || used.has(fieldName))
            argument('Action updates must use unique fields from the supplied field metadata.', 'updates');
        used.add(fieldName);
        const value = update.tryGetProperty('value');
        if (value === undefined || ['Null', 'Undefined', 'Object', 'Array'].includes(value.valueKind))
            return argument('Action update value must be a scalar string, number, or boolean.', 'updates');
        result.add(new ObjectNode([['Per', Value.create('0', nativeJsonDomTypes.string)], ['Columns', Value.create(n(found.value).FieldName, nativeJsonDomTypes.string)],
            ['Data', new ArrayNode([toActionValue(value, hash)], undefined, hash)]], undefined, hash));
    }
    return result;
}
function buildActionLabel(updates, fields, elements) {
    if (updates.getArrayLength() === 1) {
        const update = elements.GetArrayItem(updates, 0), fieldName = requiredNativeCollectionSceneElement(update, 'fieldName'), found = n(fields).tryGetValue(fieldName);
        if (found.found) {
            const value = update.tryGetProperty('value');
            if (value !== undefined)
                return `Set selected ${n(found.value).Label ?? ''} to ${value.getRawText().replace(/^"+|"+$/g, '')}`;
        }
    }
    return 'Update selected items';
}
/** Entire original ConfigureActionOverrides, BuildListDataUpdates, ToActionValue and BuildActionLabel. */
export function configureNativeCollectionSceneActionOverrides(definition, root, slots, input, fields, hash, elements) {
    if (input === null || input.valueKind === 'Null' || input.valueKind === 'Undefined')
        return [];
    if (input.valueKind !== 'Array')
        argument('actionOverrides must be an array.', 'input');
    const actions = n(definition).get('actions')?.asArray() ?? invalid('Dashboard definition must contain Actions before configuring a Collection Action.'), configured = [];
    for (const item of input.enumerateArray()) {
        if (item.valueKind !== 'Object')
            argument('Each action override must be an object.', 'input');
        const keyElement = item.tryGetProperty('key'), requestedKey = keyElement === undefined ? null : requiredNativeCollectionSceneText(keyElement, 'key');
        let slot = null;
        if (requestedKey !== null) {
            for (const candidate of n(slots))
                if (n(candidate).Key === requestedKey) {
                    if (slot !== null)
                        duplicate();
                    slot = candidate;
                }
            if (slot === null)
                return argument(`Collection scene does not declare Action slot '${requestedKey}'.`, 'input');
        }
        else {
            if (slots.length !== 1)
                return argument('This Collection scene has multiple batch-update Actions; provide the declared key.', 'input');
            slot = n(slots[0]);
        }
        const key = slot.Key;
        if (configured.includes(key))
            argument('actionOverrides must not repeat an Action slot.', 'input');
        const updates = item.tryGetProperty('updates');
        if (updates === undefined || updates.valueKind !== 'Array' || updates.getArrayLength() === 0)
            return argument('Each action override requires a non-empty updates array.', 'input');
        const button = findNativeCollectionSceneLabel(root, slot.ButtonNvLabel), id = button.get('attrs')?.get('control_action')?.getValue(nativeJsonDomTypes.string);
        const actionId = id !== null && id !== undefined && id.length > 0 ? id : invalid(`Collection Action slot '${key}' button has no Action binding.`);
        let action = null;
        for (const candidate of actions)
            if (candidate instanceof ObjectNode && (candidate.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === actionId) {
                if (action !== null)
                    duplicate();
                action = candidate;
            }
        const selected = action ?? invalid(`Collection Action slot '${key}' references an Action outside this Dashboard.`), steps = selected.get('steps')?.asArray();
        let editStep = null;
        if (steps !== undefined)
            for (const step of steps)
                if (step instanceof ObjectNode && step.get('type')?.getValue(nativeJsonDomTypes.string) === 'setdatalist' && step.get('attrs')?.get('type')?.getValue(nativeJsonDomTypes.string) === 'edit') {
                    if (editStep !== null)
                        duplicate();
                    editStep = step;
                }
        const edit = editStep?.get('attrs')?.asObject() ?? invalid(`Collection Action slot '${key}' does not match its approved edit Action template.`);
        edit.set('listdatas', buildNativeCollectionSceneListDataUpdates(updates, fields, hash));
        if (!n(slot.Mutable).has('label'))
            invalid(`Collection Action slot '${key}' must allow its label to reflect the configured behavior.`);
        const label = item.tryGetProperty('label'), text = label === undefined ? buildActionLabel(updates, fields, elements) : requiredNativeCollectionSceneText(label, 'label');
        button.set('label', Value.create(text, nativeJsonDomTypes.string));
        selected.set('name', Value.create(text, nativeJsonDomTypes.string));
        configured.push(key);
    }
    return configured;
}
