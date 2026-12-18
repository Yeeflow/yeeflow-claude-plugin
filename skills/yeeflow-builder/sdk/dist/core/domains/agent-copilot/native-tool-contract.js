import { NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject } from '../../native-json-node.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { serializeCompleteNativeAkAgentNodeValue } from './native-component-settings.js';
const reject = (code, message) => ({ accepted: false, code, message });
function property(text, key) {
    const root = new NativeJsonElement(text);
    if (root.valueKind === 'Null')
        return null;
    if (root.valueKind !== 'Object')
        throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'.");
    return nativeNodeObject(root).get(key) ?? null;
}
/** Original RemoveEditorMetadata visits every object/array, removing only allowDevice. */
function removeEditorMetadata(node) {
    if (node instanceof Map || node instanceof NativeJsonElement && node.valueKind === 'Object') {
        const object = nativeNodeObject(node);
        object.delete('allowDevice');
        for (const [key, value] of object)
            object.set(key, removeEditorMetadata(value));
        return object;
    }
    if (Array.isArray(node) || node instanceof NativeJsonElement && node.valueKind === 'Array') {
        const values = Array.isArray(node) ? node : [...node.enumerateArray()];
        return values.map(removeEditorMetadata);
    }
    return node;
}
/** Complete original ReadAsync. Both authorized resources are requested before checking availability. */
export function* readCompleteNativeAkAgentToolContract(subType, generateMode = 'generate') {
    if (subType < 1 || subType > 11 || subType === 11 && !['generate', 'template'].includes(generateMode))
        return reject('agent_tool_contract_invalid', 'Use a subtype from 1 to 11 and a supported document mode.');
    const schemaPath = `schemas/akagent/components/subtype-${subType}.schema.json`;
    const samplePath = `samples/akagent/components/subtype-${subType}${subType === 11 && generateMode === 'template' ? '-template' : ''}.json`;
    const schema = yield { kind: 'ReadToolContractResource', relativePath: schemaPath };
    const sample = yield { kind: 'ReadToolContractResource', relativePath: samplePath };
    if (schema === null || sample === null)
        return reject('agent_tool_contract_unavailable', 'The authorized subtype contract or sample is unavailable.');
    const contract = property(schema.content, 'configurations'), settings = property(sample.content, 'Settings');
    if (contract === null || contract instanceof NativeJsonElement && contract.valueKind === 'Null'
        || settings === null || settings instanceof NativeJsonElement && settings.valueKind === 'Null')
        return reject('agent_tool_contract_invalid', 'The subtype resources lack configurations or sample Settings.');
    return { accepted: true, result: { SubType: subType, Resources: [{ Path: schema.relativePath, ContentHash: schema.contentHash }, { Path: sample.relativePath, ContentHash: sample.contentHash }],
            Configuration: serializeCompleteNativeAkAgentNodeValue(removeEditorMetadata(contract), 'default'),
            SampleSettings: serializeCompleteNativeAkAgentNodeValue(settings, 'default') } };
}
