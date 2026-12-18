import { NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject, writeNativeJsonNode } from '../../native-json-node.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeJsonSerializerError, resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
import { prepareCompleteNativeAkAgentComponentBase } from './component-defaults.js';
/** Original JsonElement/encoded-string entry before subtype source reads and defaults.
 * Only the root object materializes at its first runType lookup; descendants retain their raw spans.
 */
export function prepareCompleteNativeAkAgentComponentSettings(component) {
    const source = component.Settings;
    if (component.Type !== 2)
        return source.valueKind === 'Undefined' ? new NativeJsonElement('{}') : source;
    const parsed = source.valueKind === 'Object' ? new NativeJsonElement(source.getRawText())
        : source.valueKind === 'String' ? new NativeJsonElement(source.getString() ?? '{}') : null;
    return prepareCompleteNativeAkAgentComponentBase(parsed == null ? new Map() : nativeNodeObject(parsed) ?? new Map());
}
/** Original SerializeToElement(settings, AIAgentContextJson.Options) after all subtype and response stages. */
export function serializeCompleteNativeAkAgentComponentSettings(settings) {
    return serializeCompleteNativeAkAgentNodeValue(new Map(settings));
}
/** The same original SerializeToElement boundary also reads document-name JsonNode values without materializing them. */
export function serializeCompleteNativeAkAgentNodeValue(node, options = 'context') {
    const { maxDepth: depth, encoder } = resolveNativeJsonSerializerPolicy(options);
    try {
        return new NativeJsonElement(writeNativeJsonNode(node, encoder, depth), { maxDepth: depth });
    }
    catch (error) {
        if (error instanceof NativeJsonValueError && error.exceptionType === 'InvalidOperationException')
            throw new NativeJsonSerializerError('JsonException', 'The object or value could not be serialized. Path: $.', '$', null, null);
        throw error;
    }
}
