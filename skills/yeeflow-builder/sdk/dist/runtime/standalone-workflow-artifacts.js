import { assertJson, exact, ProtocolError } from '../contracts/values.js';
import { serializeWorkflowExpression, WorkflowExpressionSubmitValidator } from '../core/index.js';
/** Compile the same structured submission accepted by WorkflowExpressionAgent. */
export function evaluateStandaloneWorkflowExpression(resources, input, frames) {
    return new WorkflowExpressionSubmitValidator(resources).evaluate(input.segments, input.expressionMode, { expressionMode: input.expressionMode }, frames);
}
const namedEntities = { amp: '&', quot: '"', lt: '<', gt: '>' };
export function decodeStandaloneWorkflowHtml(value) {
    return value.replace(/&(amp|quot|lt|gt|#[0-9]{1,7});/gu, (_, name) => name.startsWith('#') ? String.fromCodePoint(Number(name.slice(1))) : namedEntities[name]);
}
function readReference(data) {
    const value = JSON.parse(data.slice(1));
    assertJson(value);
    const reference = exact(value, ['type'], ['param', 'prop'], 'expression/reference');
    if (Object.hasOwn(reference, 'param')) {
        const param = exact(reference.param, [], ['id', 'categoryId', 'defid'], 'expression/reference/param');
        if (typeof param.id === 'string' && param.id.startsWith('${'))
            param.id = readReference(param.id);
    }
    return reference;
}
/** Recover the original Flow structure only when the HTML uses the Builder's exact wire format. */
export function parseStandaloneWorkflowFlowHtml(html) {
    if (typeof html !== 'string')
        return undefined;
    const button = /<input type="button" data="([^"<>]*)" expr="__" tabindex="-1" value="([^"<>]*)">/uy;
    const segments = [];
    let offset = 0;
    try {
        while (offset < html.length) {
            const index = html.indexOf('<', offset);
            if (index !== offset) {
                const end = index === -1 ? html.length : index;
                segments.push({ type: 'text', value: decodeStandaloneWorkflowHtml(html.slice(offset, end)) });
                offset = end;
                continue;
            }
            button.lastIndex = offset;
            const match = button.exec(html);
            if (!match)
                return undefined;
            const data = decodeStandaloneWorkflowHtml(match[1]), label = decodeStandaloneWorkflowHtml(match[2]);
            segments.push(data.startsWith('${') ? { ...readReference(data), label } : { value: data, label });
            offset = button.lastIndex;
        }
        return serializeWorkflowExpression(segments, 'flow') === html ? segments : undefined;
    }
    catch (error) {
        if (error instanceof SyntaxError || error instanceof ProtocolError || error instanceof RangeError)
            return undefined;
        throw error;
    }
}
