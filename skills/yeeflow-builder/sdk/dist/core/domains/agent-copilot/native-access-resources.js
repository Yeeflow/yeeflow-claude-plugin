import { isBuilderWhitespace } from '../../../contracts/text.js';
import { serializeProviderJsonNode, NativeJsonParseError, NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, writeNativeJsonNode, nativeJsonNodeToString } from '../../native-json-node.js';
import { NativeJsonDictionary, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { AkAgentInitializationError } from './initialization.js';
import { deserializeNativeAccessResourcesJson, serializeNativeAccessResourcesJson, nativeAccessResourcesJsonTypes } from './access-resources-json.js';
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
const masks = [['approvalForms', 57], ['dataLists', 15], ['documentLibraries', 15], ['formReports', 8], ['dataReports', 8], ['aiAgents', 1]];
const nil = (value) => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null';
/** The original method deserializes typed Data/resources before their business normalization. */
export function initializeCompleteNativeAkAgentAccessAppResources(input) {
    const settings = new Map([...input].map(([key, value]) => [key, cloneNativeJsonNode(value)]));
    const node = settings.get('Data'), data = nil(node) ? null : deserializeNativeAccessResourcesJson(writeNativeJsonNode(node, 'basic-latin', 64), 'AccessApplication');
    if (data === null)
        invalid('Access App Resources requires Settings.Data for the selected application.');
    if (data.WorkspaceID === null || isBuilderWhitespace(data.WorkspaceID) || data.AppID < 0 || data.ListSetID === null || isBuilderWhitespace(data.ListSetID))
        invalid('Access App Resources requires non-empty Data.WorkspaceID/ListSetID and a non-negative AppID.');
    if (data.Value !== null && data.Value !== data.ListSetID)
        invalid("Access App Resources Data.Value must equal the selected application's ListSetID.");
    const mutable = nativeNodeObject(node);
    mutable.set('Value', new NativeJsonElement(serializeProviderJsonNode(data.ListSetID)));
    settings.set('Data', mutable);
    const inputs = settings.get('Inputs');
    if (!nil(inputs) && !(Array.isArray(inputs) && !inputs.length || inputs instanceof NativeJsonElement && inputs.valueKind === 'Array' && ![...inputs.enumerateArray()].length))
        invalid('Access App Resources has no input parameters; use Inputs: [].');
    const resources = settings.has('resources') ? nil(settings.get('resources')) ? null
        : deserializeNativeAccessResourcesJson(writeNativeJsonNode(settings.get('resources'), 'basic-latin', 64), 'Resources')
        : new NativeJsonDictionary(nativeAccessResourcesJsonTypes.AccessResourceConfig);
    if (resources === null)
        invalid('Access App Resources resources must be an object.');
    if ([...resources.keys()].some(key => !masks.some(([name]) => name === key)))
        invalid('Access App Resources contains an unsupported resource category.');
    for (const [key, mask] of masks)
        resources.set(key, normalize(key, resources.get(key) ?? null, mask));
    settings.set('resources', new NativeJsonElement(serializeNativeAccessResourcesJson(resources, 'Resources')));
    return settings;
}
function normalize(key, config, mask) {
    if (config === null)
        return null;
    if (config.AdditionalProperties.has('permissions'))
        invalid(`Access App Resources ${key}.permissions must be inside all or items.`);
    const validateMask = (permissions) => {
        if (permissions < 0 || (permissions & ~mask) !== 0)
            invalid(`Access App Resources ${key} has unsupported permissions ${permissions}; allowed mask is ${mask}.`);
    };
    if (config.All !== null)
        validateMask(config.All.Permissions);
    const ids = new Set();
    for (const item of config.Items ?? []) {
        if (item === null || item.Id === null || isBuilderWhitespace(item.Id) || ids.has(item.Id))
            invalid(`Access App Resources ${key}.items requires non-empty, unique resource IDs.`);
        ids.add(item.Id);
        validateMask(item.Permissions);
    }
    if (config.All !== null && config.All.Permissions > 0) {
        if (config.Items?.length)
            invalid(`Access App Resources ${key} must select either all or items, not both.`);
        return { ...config, Items: null };
    }
    const preserveAll = (config.All?.AdditionalProperties.size ?? 0) > 0;
    if (config.Items?.length)
        return preserveAll ? config : { ...config, All: null };
    return config.AdditionalProperties.size > 0 || preserveAll ? config : null;
}
/** Original Validate catches JSON/InvalidOperation failures; unrelated infrastructure failures still escape. */
export function validateCompleteNativeAkAgentAccessAppResources(settings) {
    try {
        const parsed = new NativeJsonElement(settings.getRawText());
        if (parsed.valueKind === 'Null')
            throw Object.assign(new Error('Object reference not set to an instance of an object.'), { exceptionType: 'NullReferenceException' });
        const object = nativeNodeObject(parsed);
        if (!object)
            throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'.");
        initializeCompleteNativeAkAgentAccessAppResources(object);
        return [];
    }
    catch (error) {
        if (error instanceof AkAgentInitializationError || error instanceof NativeJsonParseError
            || error instanceof NativeJsonValueError && ['InvalidOperationException', 'ObjectDisposedException'].includes(error.exceptionType)
            || error instanceof NativeJsonSerializerError && ['JsonException', 'JsonReaderException', 'InvalidOperationException'].includes(error.exceptionType))
            return [error.message];
        throw error;
    }
}
/** Category patches replace their prior mode while omitted categories remain untouched. */
export function prepareCompleteNativeAkAgentAccessResourceReplacement(input, patch) {
    if (!isObject(input) || !isObject(patch))
        throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'.");
    const target = nativeNodeObject(cloneNativeJsonNode(input));
    if (nativeJsonNodeToString(target.get('Type')) !== '2' || nativeJsonNodeToString(target.get('SubType')) !== '10')
        return target;
    const settings = target.get('Settings');
    const resources = property(settings, 'resources');
    if (!isObject(resources))
        return target;
    const changes = property(property(patch, 'Settings'), 'resources');
    if (!isObject(changes))
        return target;
    const keys = nativeNodeObject(changes);
    if (!keys.size)
        return target;
    const mutable = nativeNodeObject(resources);
    for (const key of keys.keys())
        mutable.delete(key);
    const parent = nativeNodeObject(settings);
    parent.set('resources', mutable);
    target.set('Settings', parent);
    return target;
}
function isObject(node) {
    return node instanceof Map || node instanceof NativeJsonElement && node.valueKind === 'Object';
}
function property(node, key) {
    if (nil(node))
        return undefined;
    const object = nativeNodeObject(node);
    if (!object)
        throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'.");
    return object.get(key);
}
