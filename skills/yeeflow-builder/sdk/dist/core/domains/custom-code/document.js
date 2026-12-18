import { exact, requireValue } from '../../../contracts/values.js';
export function codeLineLengths(code) { return code.split('\n').map(line => line.endsWith('\r') ? line.length - 1 : line.length); }
export function codePositionAt(code, offset, countCr = false) {
    let line = 0, character = 0;
    for (let i = 0; i < offset; i++) {
        if (code[i] === '\n') {
            line++;
            character = 0;
        }
        else if (countCr || code[i] !== '\r' || code[i + 1] !== '\n')
            character++;
    }
    return { line, character };
}
function offsetAt(code, p) {
    exact(p, ['line', 'character'], [], 'position');
    requireValue(Number.isInteger(p.line) && Number.isInteger(p.character) && p.line >= 0 && p.character >= 0, 'INVALID_RANGE', 'position');
    let line = 0, offset = 0;
    while (line < p.line && offset < code.length)
        if (code[offset++] === '\n')
            line++;
    requireValue(line === p.line, 'INVALID_RANGE', 'The line is outside the document.');
    let end = code.indexOf('\n', offset);
    if (end < 0)
        end = code.length;
    if (end > offset && code[end - 1] === '\r')
        end--;
    requireValue(p.character <= end - offset, 'INVALID_RANGE', `The character ${p.character} is outside line ${p.line}; the valid character range is 0..${end - offset}.`);
    return offset + p.character;
}
function offsets(code, range) {
    exact(range, ['start', 'end'], [], 'range');
    const start = offsetAt(code, range.start), end = offsetAt(code, range.end);
    requireValue(end >= start, 'INVALID_RANGE', 'The text range end must not precede its start.');
    return [start, end];
}
export function getCodeRange(code, range) { const [start, end] = offsets(code, range); return code.slice(start, end); }
export function applyCodeEdits(code, edits) {
    requireValue(Array.isArray(edits) && edits.length > 0, 'INVALID_RANGE', 'At least one text edit is required.');
    const resolved = edits.map(edit => {
        exact(edit, ['range', 'newText'], [], 'edit');
        requireValue(typeof edit.newText === 'string', 'INVALID_EDITS', 'newText');
        const [start, end] = offsets(code, edit.range);
        return { start, end, newText: edit.newText };
    }).sort((a, b) => b.start - a.start || b.end - a.end);
    for (let i = 0; i < resolved.length - 1; i++)
        requireValue(resolved[i + 1].end <= resolved[i].start, 'INVALID_EDITS', 'Text edits must not overlap.');
    for (const { start, end, newText } of resolved)
        code = code.slice(0, start) + newText + code.slice(end);
    return code;
}
/** Matches the Builder's declaration-level symbol contract; no user code is evaluated. */
export function getCodeDocumentSymbols(code, maxSymbols = 100) {
    maxSymbols = Math.max(1, Math.min(500, maxSymbols));
    // .NET multiline anchors advance after LF, whereas JS anchors also advance after CR.
    const declarations = /(?:^|(?<=\n))(\s*)(?:(?:export\s+(?:default\s+)?)?)(?:(async)\s+)?(?:(class|interface|function|enum)\s+([$\p{L}\p{Mn}\p{Nd}\p{Pc}]+)|(const|let|var)\s+([$\p{L}\p{Mn}\p{Nd}\p{Pc}]+))/gu;
    const methods = /(?:^|(?<=\n))(\s*)(?:(?:public|private|protected|static|readonly|async)\s+)*([$\p{L}\p{Mn}\p{Nd}\p{Pc}]+)\s*(?:<[^>]*>)?\([^\r\n]*\)\s*(?::[^\r\n{=>]+)?(?:=>)?\s*\{?/gu;
    const symbols = [], lines = new Set();
    const add = (m, name, kind) => {
        const start = m.index, end = start + m[0].length, nameOffset = code.indexOf(name, start);
        symbols.push({ name, kind, range: { start: codePositionAt(code, start), end: codePositionAt(code, end) },
            selectionRange: { start: codePositionAt(code, nameOffset), end: codePositionAt(code, nameOffset + name.length) }, children: [] });
    };
    for (const m of code.matchAll(declarations)) {
        if (symbols.length === maxSymbols)
            return symbols;
        lines.add(codePositionAt(code, m.index).line);
        add(m, m[4] ?? m[6], m[3] ?? 'variable');
    }
    for (const m of code.matchAll(methods)) {
        if (symbols.length === maxSymbols)
            break;
        if (!lines.has(codePositionAt(code, m.index).line) && !['if', 'for', 'while', 'switch', 'catch'].includes(m[2]))
            add(m, m[2], 'method');
    }
    return symbols.sort((a, b) => a.range.start.line - b.range.start.line || a.range.start.character - b.range.start.character);
}
