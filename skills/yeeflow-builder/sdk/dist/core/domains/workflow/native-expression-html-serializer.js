import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { normalizeNativeWorkflowExpressionMode } from './native-expression-intent.js';
import { serializeNativeExpressionReferenceHtml } from './native-expression-reference-html.js';
import { serializeNativeExpressionRichText } from './native-expression-rich-text.js';
/** Entire original HtmlSerializer.Serialize; its other four methods have one native reference leaf. */
export function serializeNativeWorkflowExpression(segments, primitives, expressionMode = 'flow') {
    const email = normalizeNativeWorkflowExpressionMode(expressionMode, primitives.InvariantTextContext) === 'email';
    if (email && segments.valueKind === 'Object')
        return serializeNativeExpressionRichText(segments, primitives);
    let html = '';
    for (const segment of segments.enumerateArray()) {
        const type = segment.tryGetProperty('type');
        if (type !== undefined && type.getString() === 'text') {
            const encoded = primitives.HtmlEncode(segment.getProperty('value').getString() ?? '');
            html += email ? encoded.split('\r\n').join('\n').split('\r').join('\n').split('\n').join('<br>') : encoded;
            continue;
        }
        html += serializeNativeExpressionReferenceHtml(segment, primitives);
    }
    return email ? '<p>' + html + '</p>' : html;
}
