import { assertJson, object, requireValue } from '../../../contracts/values.js';
import { normalizeWorkflowExpressionMode } from './expression-context.js';
import { serializeWorkflowExpressionReference, workflowExpressionHtmlEncode as encode } from './expression-html.js';
const obj = (value) => object(value, 'richText');
const string = (value) => { requireValue(value === null || typeof value === 'string', 'ExpressionStringRequired', 'richText'); return value ?? ''; };
const array = (value) => { requireValue(Array.isArray(value), 'ExpressionArrayRequired', 'richText'); return value; };
// Only decode this codec's own HtmlEncode output. Editor HTML parsing requires the separate full native decoder.
function decodeReferenceOutput(value) {
    return value.replace(/&(quot|amp|lt|gt);|&#([0-9]+);/g, (entity, name, number) => {
        if (number !== undefined)
            return String.fromCodePoint(Number(number));
        return { quot: '"', amp: '&', lt: '<', gt: '>' }[name] ?? entity;
    });
}
function color(value) {
    if (!value.startsWith('#'))
        return value;
    const parts = [value.slice(1, 3), value.slice(3, 5), value.slice(5, 7)];
    requireValue(parts.every(part => part.length === 2 && /^[a-f0-9]{2}$/i.test(part)), 'ExpressionColorInvalid', 'color');
    return 'rgb(' + parts.map(part => parseInt(part, 16)).join(', ') + ')';
}
function markStart(mark) {
    switch (mark.type) {
        case 'bold': return '<strong>';
        case 'italic': return '<em>';
        case 'underline': return '<u>';
        case 'strike': return '<s>';
        case 'inlineCode': return '<code class="akrt-inline-code">';
        case 'textColor': return '<span style="color: ' + encode(color(string(mark.color))) + ';">';
        case 'highlight': return '<mark data-color="' + encode(string(mark.color)) + '" style="background-color: ' + encode(color(string(mark.color))) + '; color: inherit;">';
        case 'link': {
            const target = mark.href !== null && typeof mark.href === 'object' && !Array.isArray(mark.href)
                ? decodeReferenceOutput(serializeWorkflowExpressionReference(mark.href)) : string(mark.href);
            return '<a target="_blank" rel="noopener noreferrer" href="' + encode(target) + '">';
        }
        default: return '';
    }
}
function markEnd(mark) {
    const tags = { bold: 'strong', italic: 'em', underline: 'u', strike: 's', inlineCode: 'code', textColor: 'span', highlight: 'mark', link: 'a' };
    return typeof mark.type === 'string' && Object.hasOwn(tags, mark.type) ? '</' + tags[mark.type] + '>' : '';
}
function inlines(children) {
    return children.map(value => {
        const child = obj(value);
        if (child.type === 'lineBreak')
            return '<br>';
        const marks = Object.hasOwn(child, 'marks') ? array(child.marks).map(obj) : [];
        const starts = marks.map(markStart).join(''), ends = [...marks].reverse().map(markEnd).join('');
        requireValue(['text', 'reference', 'constant'].includes(string(child.type)), 'ExpressionInlineInvalid', 'children');
        return starts + (child.type === 'text' ? encode(string(child.value)) : serializeWorkflowExpressionReference(child.value)) + ends;
    }).join('');
}
function paragraph(value) {
    let style = Object.hasOwn(value, 'align') ? 'text-align: ' + string(value.align) + ';' : '';
    if (Object.hasOwn(value, 'indent')) {
        requireValue(typeof value.indent === 'number' && Number.isInteger(value.indent) && value.indent >= -2147483648 && value.indent <= 2147483647, 'ExpressionIndentInvalid', 'indent');
        if (value.indent > 0)
            style += (style ? ' ' : '') + 'text-indent: ' + (Math.imul(value.indent, 32)) + 'px;';
    }
    return '<p' + (style ? ' style="' + style + '"' : '') + '>' + inlines(array(value.children)) + '</p>';
}
function table(value) {
    const columns = array(value.columns).map(obj);
    let html = '<table style="width: 100%; border-collapse: collapse; margin: 8px 0px;"><colgroup>';
    for (const column of columns)
        html += '<col style="' + (Object.hasOwn(column, 'width') ? 'width: ' + encode(string(column.width)) + ';' : 'min-width: 25px;') + '">';
    html += '</colgroup><tbody>';
    for (const rowValue of array(value.rows)) {
        const row = obj(rowValue), cells = array(row.cells).map(obj);
        requireValue(cells.length === columns.length, 'ExpressionTableColumnsInvalid', 'Every email table row must have exactly one cell per column.');
        if (Object.hasOwn(row, 'header'))
            requireValue(typeof row.header === 'boolean', 'ExpressionHeaderInvalid', 'header');
        const header = row.header === true, tag = header ? 'th' : 'td';
        html += '<tr>';
        for (const [index, cell] of cells.entries()) {
            const column = columns[index], width = Object.hasOwn(column, 'width') ? string(column.width) : undefined;
            html += '<' + tag + ' colspan="1" rowspan="1"' + (width?.endsWith('px') ? ' colwidth="' + width.slice(0, -2) + '"' : '')
                + ' style="border: 1px solid rgb(221, 221, 221); padding: 8px; text-align: ' + (Object.hasOwn(cell, 'align') ? string(cell.align) : 'left') + ';'
                + (header ? ' background-color: rgb(245, 245, 245); font-weight: bold;' : '') + '">' + inlines(array(cell.children)) + '</' + tag + '>';
        }
        html += '</tr>';
    }
    return html + '</tbody></table>';
}
/** Native rich-text serialization after Schema and Context reference validation; no generated HTML gains save authority. */
export function serializeWorkflowExpression(value, expressionMode) {
    assertJson(value);
    const mode = normalizeWorkflowExpressionMode(expressionMode);
    if (mode === 'email' && value !== null && typeof value === 'object' && !Array.isArray(value))
        return array(value.content).map(value => {
            const block = obj(value);
            if (block.type === 'paragraph')
                return paragraph(block);
            if (block.type === 'table')
                return table(block);
            requireValue(['orderedList', 'unorderedList'].includes(string(block.type)), 'ExpressionBlockInvalid', 'block');
            const tag = block.type === 'orderedList' ? 'ol' : 'ul';
            return '<' + tag + '>' + array(block.items).map(item => '<li>' + array(obj(item).children).map(value => paragraph(obj(value))).join('') + '</li>').join('') + '</' + tag + '>';
        }).join('');
    const html = array(value).map(value => {
        const segment = obj(value);
        if (segment.type !== 'text')
            return serializeWorkflowExpressionReference(segment);
        const text = encode(string(segment.value));
        return mode === 'email' ? text.replace(/\r\n|\r|\n/g, '<br>') : text;
    }).join('');
    return mode === 'email' ? '<p>' + html + '</p>' : html;
}
