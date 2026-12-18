import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonValueError, nativeJsonAssemblyExceptionSource } from '../../../contracts/provider-json.js';
import { tryNativeListJsonInteger } from '../list/native-layout-context-contract.js';
import { serializeNativeExpressionReferenceHtml } from './native-expression-reference-html.js';
const tableStyle = 'width: 100%; border-collapse: collapse; margin: 8px 0px;';
const headerSuffix = ' background-color: rgb(245, 245, 245); font-weight: bold;';
function argument(message, parameter) { throw new NativeChildRuntimeError('ArgumentException', message + ` (Parameter '${parameter}')`, null, parameter); }
function nonNull(value) {
    if (value === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return value;
}
function getInt32(value) {
    const number = tryNativeListJsonInteger(value, 'System.Int32');
    if (number === null)
        throw new NativeJsonValueError('FormatException', 'One of the identified items was in an invalid format.', nativeJsonAssemblyExceptionSource);
    return number;
}
/** Entire original NormalizeColor, preserving Substring/Convert failures in red, green, blue order. */
export function normalizeNativeExpressionRichTextColor(color, primitives) {
    const value = nonNull(color);
    if (!value.startsWith('#'))
        return value;
    const red = primitives.ConvertToInt32FromBase(primitives.Substring(value, 1, 2), 16), green = primitives.ConvertToInt32FromBase(primitives.Substring(value, 3, 2), 16), blue = primitives.ConvertToInt32FromBase(primitives.Substring(value, 5, 2), 16);
    return `rgb(${primitives.FormatCurrentCultureInt64(BigInt(red))}, ${primitives.FormatCurrentCultureInt64(BigInt(green))}, ${primitives.FormatCurrentCultureInt64(BigInt(blue))})`;
}
/** Complete lazy EnumerateObjects traversal, preserving raw property and duplicate-property order. */
function* enumerateObjects(value) {
    if (value.valueKind === 'Object') {
        yield value;
        for (const property of value.enumerateObject())
            yield* enumerateObjects(property.value);
    }
    else if (value.valueKind === 'Array')
        for (const item of value.enumerateArray())
            yield* enumerateObjects(item);
}
export function* enumerateNativeExpressionRichTextReferences(document) {
    for (const value of enumerateObjects(document)) {
        let type = value.tryGetProperty('type');
        if (type !== undefined && ['reference', 'constant'].includes(type.getString() ?? '')) {
            const reference = value.tryGetProperty('value');
            if (reference?.valueKind === 'Object') {
                yield reference;
                continue;
            }
        }
        type = value.tryGetProperty('type');
        if (type !== undefined && type.getString() === 'link') {
            const href = value.tryGetProperty('href');
            if (href?.valueKind === 'Object')
                yield href;
        }
    }
}
function markStart(mark, primitives) {
    switch (mark.getProperty('type').getString()) {
        case 'bold': return '<strong>';
        case 'italic': return '<em>';
        case 'underline': return '<u>';
        case 'strike': return '<s>';
        case 'inlineCode': return '<code class="akrt-inline-code">';
        case 'textColor': return '<span style="color: ' + (primitives.HtmlEncode(normalizeNativeExpressionRichTextColor(mark.getProperty('color').getString(), primitives)) ?? '') + ';">';
        case 'highlight': {
            const color = mark.getProperty('color').getString();
            return '<mark data-color="' + (primitives.HtmlEncode(color) ?? '') + '" style="background-color: ' + (primitives.HtmlEncode(normalizeNativeExpressionRichTextColor(color, primitives)) ?? '') + '; color: inherit;">';
        }
        case 'link': {
            const href = mark.getProperty('href'), target = href.valueKind === 'Object' ? primitives.HtmlDecode(serializeNativeExpressionReferenceHtml(href, primitives)) : href.getString();
            return '<a target="_blank" rel="noopener noreferrer" href="' + (primitives.HtmlEncode(target) ?? '') + '">';
        }
        default: return '';
    }
}
function markEnd(mark) {
    switch (mark.getProperty('type').getString()) {
        case 'bold': return '</strong>';
        case 'italic': return '</em>';
        case 'underline': return '</u>';
        case 'strike': return '</s>';
        case 'inlineCode': return '</code>';
        case 'textColor': return '</span>';
        case 'highlight': return '</mark>';
        case 'link': return '</a>';
        default: return '';
    }
}
function inlines(children, primitives) {
    let html = '';
    for (const child of children.enumerateArray()) {
        const type = child.getProperty('type').getString();
        if (type === 'lineBreak') {
            html += '<br>';
            continue;
        }
        const array = child.tryGetProperty('marks'), marks = array === undefined ? [] : [...array.enumerateArray()];
        for (const mark of marks)
            html += markStart(mark, primitives);
        if (type === 'text')
            html += primitives.HtmlEncode(child.getProperty('value').getString()) ?? '';
        else if (type === 'reference' || type === 'constant')
            html += serializeNativeExpressionReferenceHtml(child.getProperty('value'), primitives);
        else
            argument('Unsupported email rich-text inline node.', 'children');
        for (let index = marks.length - 1; index >= 0; index--)
            html += markEnd(marks[index]);
    }
    return html;
}
function paragraphStyle(paragraph, primitives) {
    let style = '';
    const align = paragraph.tryGetProperty('align');
    if (align !== undefined)
        style += 'text-align: ' + (align.getString() ?? '') + ';';
    const indent = paragraph.tryGetProperty('indent');
    if (indent !== undefined && getInt32(indent) > 0) {
        if (style.length > 0)
            style += ' ';
        style += 'text-indent: ' + primitives.FormatCurrentCultureInt64(BigInt(Math.imul(getInt32(indent), 32))) + 'px;';
    }
    return style;
}
function paragraph(value, primitives) {
    const style = paragraphStyle(value, primitives);
    return '<p' + (style.length > 0 ? ' style="' + style + '"' : '') + '>' + inlines(value.getProperty('children'), primitives) + '</p>';
}
function list(value, primitives) {
    const tag = value.getProperty('type').getString() === 'orderedList' ? 'ol' : 'ul';
    let html = '<' + tag + '>';
    for (const item of value.getProperty('items').enumerateArray()) {
        html += '<li>';
        for (const child of item.getProperty('children').enumerateArray())
            html += paragraph(child, primitives);
        html += '</li>';
    }
    return html + '</' + tag + '>';
}
function table(value, primitives) {
    const columns = value.getProperty('columns'), count = columns.getArrayLength();
    let html = '<table style="' + tableStyle + '"><colgroup>';
    for (const column of columns.enumerateArray()) {
        const width = column.tryGetProperty('width');
        html += '<col style="' + (width === undefined ? 'min-width: 25px;' : 'width: ' + (primitives.HtmlEncode(width.getString()) ?? '') + ';') + '">';
    }
    html += '</colgroup><tbody>';
    for (const row of value.getProperty('rows').enumerateArray()) {
        const cells = row.getProperty('cells');
        if (cells.getArrayLength() !== count)
            argument('Every email table row must have exactly one cell per column.', 'table');
        const isHeader = row.tryGetProperty('header'), header = isHeader !== undefined && isHeader.getBoolean(), tag = header ? 'th' : 'td';
        html += '<tr>';
        const columnValues = columns.enumerateArray();
        for (const cell of cells.enumerateArray()) {
            const alignment = cell.tryGetProperty('align'), align = alignment === undefined ? 'left' : alignment.getString();
            html += '<' + tag + ' colspan="1" rowspan="1"';
            const column = columnValues.next().value, width = column.tryGetProperty('width');
            if (width !== undefined && nonNull(width.getString()).endsWith('px'))
                html += ' colwidth="' + nonNull(width.getString()).slice(0, -2) + '"';
            html += ' style="border: 1px solid rgb(221, 221, 221); padding: 8px; text-align: ' + (align ?? '') + ';';
            if (header)
                html += headerSuffix;
            html += '">' + inlines(cell.getProperty('children'), primitives) + '</' + tag + '>';
        }
        html += '</tr>';
    }
    return html + '</tbody></table>';
}
/** Complete original RichText Serialize/AppendBlock and all reachable generation helpers. */
export function serializeNativeExpressionRichText(document, primitives) {
    let html = '';
    for (const block of document.getProperty('content').enumerateArray()) {
        switch (block.getProperty('type').getString()) {
            case 'paragraph':
                html += paragraph(block, primitives);
                break;
            case 'unorderedList':
            case 'orderedList':
                html += list(block, primitives);
                break;
            case 'table':
                html += table(block, primitives);
                break;
            default: argument('Unsupported email rich-text block.', 'block');
        }
    }
    return html;
}
