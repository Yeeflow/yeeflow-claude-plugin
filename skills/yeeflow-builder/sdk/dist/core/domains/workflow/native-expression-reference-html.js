import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
const dataOptions = { ...resolveNativeJsonSerializerPolicy('default'), encoder: 'unsafe-relaxed' };
/** Entire original BuildReferenceJson/BuildParam business, using the sole physical DOM. */
export function buildNativeExpressionReferenceJson(reference, primitives) {
    const node = new NativeJsonDomObject(undefined, undefined, primitives.HashContext);
    const text = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.string, undefined, primitives.HashContext);
    node.add('type', text(reference.getProperty('type').getString()));
    const param = reference.tryGetProperty('param');
    if (param !== undefined) {
        const value = new NativeJsonDomObject(undefined, undefined, primitives.HashContext), id = param.tryGetProperty('id');
        if (id !== undefined)
            value.add('id', text(id.valueKind === 'Object' ? '$' + buildNativeExpressionReferenceJson(id, primitives) : id.getString()));
        for (const name of ['categoryId', 'defid']) {
            const property = param.tryGetProperty(name);
            if (property !== undefined)
                value.add(name, text(property.getString()));
        }
        node.add('param', value);
    }
    const prop = reference.tryGetProperty('prop');
    if (prop !== undefined)
        node.add('prop', text(prop.getString()));
    return node.toJsonString(dataOptions);
}
/** Complete original ReferenceKey; null labels concatenate as CLR empty strings. */
export function nativeExpressionReferenceKey(reference, primitives) {
    return buildNativeExpressionReferenceJson(reference, primitives) + '\u001f' + (reference.getProperty('label').getString() ?? '');
}
/** Complete original SerializeReference. General Serialize/RichText remain separate Source business. */
export function serializeNativeExpressionReferenceHtml(reference, primitives) {
    const label = reference.getProperty('label').getString();
    const data = reference.tryGetProperty('type') !== undefined ? '$' + buildNativeExpressionReferenceJson(reference, primitives) : reference.getProperty('value').getString();
    return '<input type="button" data="' + (primitives.HtmlEncode(data) ?? '') + '" expr="__" tabindex="-1" value="' + (primitives.HtmlEncode(label) ?? '') + '">';
}
