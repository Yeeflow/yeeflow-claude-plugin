import { assertJson, object, requireValue } from '../../../contracts/values.js';
import { serializeNativeJsonString } from '../../../contracts/provider-json.js';
/** System.Net.WebUtility.HtmlEncode, including Latin-1 and supplementary code points. */
export function workflowExpressionHtmlEncode(value) {
    let encoded = '';
    for (const character of value) {
        const code = character.codePointAt(0);
        encoded += character === '"' ? '&quot;' : character === '&' ? '&amp;' : character === '<' ? '&lt;'
            : character === '>' ? '&gt;' : character === "'" ? '&#39;'
                : code >= 160 && code <= 255 || code > 65535 ? `&#${code};` : character;
    }
    return encoded;
}
function string(value, path) {
    requireValue(value === null || typeof value === 'string', 'ExpressionReferenceStringRequired', path);
    return value;
}
const jsonString = (value) => serializeNativeJsonString(value, 'unsafe-relaxed');
/** AIJsonSerializer's JavaScriptEncoder.Create(UnicodeRanges.All) persistence string policy. */
export function workflowStorageJsonString(value) { return serializeNativeJsonString(value, 'storage'); }
function encodedJson(value) {
    if (typeof value === 'string')
        return jsonString(value);
    if (value === null)
        return 'null';
    const fields = object(value, 'referenceJson');
    return '{' + Object.entries(fields).map(([name, field]) => jsonString(name) + ':' + encodedJson(field)).join(',') + '}';
}
function referenceJson(value) {
    const reference = object(value, 'reference'), node = { type: string(reference.type, 'reference/type') };
    if (Object.hasOwn(reference, 'param')) {
        const param = object(reference.param, 'reference/param'), result = {};
        if (Object.hasOwn(param, 'id'))
            result.id = param.id !== null && typeof param.id === 'object' && !Array.isArray(param.id)
                ? '$' + referenceJson(param.id) : string(param.id, 'reference/param/id');
        for (const name of ['categoryId', 'defid'])
            if (Object.hasOwn(param, name))
                result[name] = string(param[name], 'reference/param/' + name);
        node.param = result;
    }
    if (Object.hasOwn(reference, 'prop'))
        node.prop = string(reference.prop, 'reference/prop');
    return encodedJson(node);
}
/** WorkflowExpressionHtmlSerializer.SerializeReference. Raw numeric Formula values do not cross this string-only codec. */
export function serializeWorkflowExpressionReference(value) {
    assertJson(value);
    const reference = object(value, 'reference'), label = string(reference.label, 'reference/label');
    const data = Object.hasOwn(reference, 'type') ? '$' + referenceJson(value) : string(reference.value, 'reference/value');
    return `<input type="button" data="${workflowExpressionHtmlEncode(data ?? '')}" expr="__" tabindex="-1" value="${workflowExpressionHtmlEncode(label ?? '')}">`;
}
export function workflowExpressionReferenceKey(value) {
    assertJson(value);
    const reference = object(value, 'reference');
    return referenceJson(value) + '\u001f' + (string(reference.label, 'reference/label') ?? '');
}
