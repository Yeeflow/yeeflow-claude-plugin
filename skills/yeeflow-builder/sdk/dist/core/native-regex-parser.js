// .NET 8.0.30 RegexParser grammar, capture prescan and UTF-16 character classes.
// MIT; see json-schema-native-LICENSE.txt. The tree keeps language semantics before engine optimizations.
import { NativeSchemaBuildError } from './json-schema-errors.js';
import { nativeRegexBlocks, nativeRegexMessages } from './native-regex-data.js';
import { nativeUnicodeRanges } from './json-schema-unicode.js';
export const NativeRegexOptions = { IgnoreCase: 1, Multiline: 2, ExplicitCapture: 4, Compiled: 8, Singleline: 16,
    IgnorePatternWhitespace: 32, RightToLeft: 64, ECMAScript: 256 };
const O = NativeRegexOptions, MAX = 2147483647;
const wordCategories = ['Lu', 'Ll', 'Lt', 'Lm', 'Lo', 'Mn', 'Nd', 'Pc'];
const ecmaWord = [[48, 57], [65, 90], [95, 95], [97, 122], [304, 304]];
const optionBits = { i: O.IgnoreCase, m: O.Multiline, n: O.ExplicitCapture, s: O.Singleline, x: O.IgnorePatternWhitespace };
const characterEscapes = { a: 7, b: 8, e: 27, f: 12, n: 10, r: 13, t: 9, v: 11 };
const anchorKinds = { b: 'boundary', B: 'nonBoundary', A: 'beginning', G: 'start', Z: 'endZ', z: 'end' };
const rangesContain = (ranges, n) => ranges.some(([lo, hi]) => n >= lo && n <= hi);
export function nativeRegexWord(n, ecma, boundary = false) {
    if (n < 0 || n > 65535)
        return false;
    return ecma ? rangesContain(ecmaWord, n) :
        wordCategories.some(c => rangesContain(nativeUnicodeRanges[c], n)) || boundary && (n === 8204 || n === 8205);
}
const isWord = (c) => c !== undefined && nativeRegexWord(c.charCodeAt(0), false, true);
const isDigit = (c) => c !== undefined && c >= '0' && c <= '9';
const isSpace = (c) => c !== undefined && ' \t\n\r\f'.includes(c);
function category(name) {
    return (Object.hasOwn(nativeUnicodeRanges, name) ? nativeUnicodeRanges[name] : undefined) ??
        (Object.hasOwn(nativeRegexBlocks, name) ? nativeRegexBlocks[name] : undefined) ?? (name.length === 1 && 'CLMNPSZ'.includes(name) ?
        Object.entries(nativeUnicodeRanges).filter(([key]) => key[0] === name).flatMap(([, ranges]) => ranges) : undefined);
}
function complement(ranges) {
    const bits = new Uint8Array(65536);
    for (const [lo, hi] of ranges)
        bits.fill(1, lo, hi + 1);
    const result = [];
    for (let i = 0; i < bits.length; i++)
        if (!bits[i]) {
            const lo = i;
            while (i + 1 < bits.length && !bits[i + 1])
                i++;
            result.push([lo, i]);
        }
    return result;
}
const shorthand = (c, ecma) => {
    const lower = c.toLowerCase();
    const ranges = lower === 'd' ? ecma ? [[48, 57]] : nativeUnicodeRanges.Nd :
        lower === 's' ? ecma ? [[9, 13], [32, 32]] : [[9, 13], [32, 32], [133, 133], [160, 160], [5760, 5760], [8192, 8202], [8232, 8233], [8239, 8239], [8287, 8287], [12288, 12288]] :
            ecma ? ecmaWord : wordCategories.flatMap(c => nativeUnicodeRanges[c]);
    return c === lower ? ranges : complement(ranges);
};
class Parser {
    pattern;
    initialOptions;
    pos = 0;
    options;
    auto = 1;
    captop = 1;
    ignoreNext = false;
    slots = new Map([[0, 0]]);
    names = new Map();
    nameOrder = [];
    constructor(pattern, initialOptions) {
        this.pattern = pattern;
        this.initialOptions = initialOptions;
        this.options = initialOptions;
    }
    error(key, ...args) {
        let message = nativeRegexMessages[key];
        if (message === undefined)
            throw new Error('Unknown native regex resource ' + key);
        message = message.replace(/\{(\d+)\}/g, (_, n) => String(args[Number(n)]));
        throw new NativeSchemaBuildError('InvalidJsonSchemaPattern', 'pattern', `Invalid pattern '${this.pattern}' at offset ${this.pos}. ${message}`, 'RegexParseException');
    }
    node(kind, data = {}) {
        return { kind, options: this.options, children: [], ...data };
    }
    decimal() {
        let n = 0;
        while (isDigit(this.pattern[this.pos])) {
            const d = Number(this.pattern[this.pos++]);
            if (n > 214748364 || n === 214748364 && d > 7)
                this.error('QuantifierOrCaptureGroupOutOfRange');
            n = n * 10 + d;
        }
        return n;
    }
    capname() { const start = this.pos; while (isWord(this.pattern[this.pos]))
        this.pos++; return this.pattern.slice(start, this.pos); }
    scanOptions() {
        let off = false;
        for (; this.pos < this.pattern.length; this.pos++) {
            const c = this.pattern[this.pos];
            if (c === '-')
                off = true;
            else if (c === '+')
                off = false;
            else {
                const bit = optionBits[c.toLowerCase()];
                if (!bit)
                    return;
                this.options = off ? this.options & ~bit : this.options | bit;
            }
        }
    }
    blank() {
        for (;;) {
            if (this.options & O.IgnorePatternWhitespace)
                while (isSpace(this.pattern[this.pos]))
                    this.pos++;
            if (this.options & O.IgnorePatternWhitespace && this.pattern[this.pos] === '#') {
                const end = this.pattern.indexOf('\n', this.pos);
                this.pos = end < 0 ? this.pattern.length : end;
            }
            else if (this.pattern.slice(this.pos, this.pos + 3) === '(?#') {
                const end = this.pattern.indexOf(')', this.pos);
                if (end < 0) {
                    this.pos = this.pattern.length;
                    this.error('UnterminatedComment');
                }
                this.pos = end + 1;
            }
            else
                return;
        }
    }
    charEscape() {
        const c = this.pattern[this.pos++];
        if (c >= '0' && c <= '7') {
            this.pos--;
            let n = 0, count = 0;
            while (count++ < 3 && this.pattern[this.pos] !== undefined && this.pattern[this.pos] >= '0' && this.pattern[this.pos] <= '7') {
                n = n * 8 + Number(this.pattern[this.pos++]);
                if (this.options & O.ECMAScript && n >= 32)
                    break;
            }
            return n & 255;
        }
        if (c === 'u' || c === 'x') {
            let count = c === 'u' ? 4 : 2, n = 0;
            if (this.pos + count <= this.pattern.length)
                while (count > 0) {
                    const digit = this.pattern[this.pos++];
                    if (!/^[0-9A-Fa-f]$/.test(digit))
                        break;
                    n = n * 16 + parseInt(digit, 16);
                    count--;
                }
            if (count > 0)
                this.error('InsufficientOrInvalidHexDigits');
            return n;
        }
        if (characterEscapes[c] !== undefined)
            return characterEscapes[c];
        if (c === 'c') {
            if (this.pos === this.pattern.length)
                this.error('MissingControlCharacter');
            let n = this.pattern.charCodeAt(this.pos++);
            if (n >= 97 && n <= 122)
                n -= 32;
            n = (n - 64) & 65535;
            if (n >= 32)
                this.error('UnrecognizedControlCharacter');
            return n;
        }
        if (!(this.options & O.ECMAScript) && isWord(c))
            this.error('UnrecognizedEscape', c);
        return c.charCodeAt(0);
    }
    property() {
        if (this.pos + 2 >= this.pattern.length)
            this.error('InvalidUnicodePropertyEscape');
        if (this.pattern[this.pos++] !== '{')
            this.error('MalformedUnicodePropertyEscape');
        const start = this.pos;
        while (isWord(this.pattern[this.pos]) || this.pattern[this.pos] === '-')
            this.pos++;
        const name = this.pattern.slice(start, this.pos);
        if (this.pos === this.pattern.length || this.pattern[this.pos++] !== '}')
            this.error('InvalidUnicodePropertyEscape');
        return name;
    }
    charClass(scanOnly) {
        let previous = 0, inRange = false, first = true, closed = false, negate = false, subtraction;
        const ranges = [];
        const categories = [];
        if (this.pattern[this.pos] === '^') {
            this.pos++;
            negate = true;
            // RegexParser's ECMA first-']' check indexes the pattern here, including its observed failure for '[^'.
            if (this.options & O.ECMAScript) {
                if (this.pos === this.pattern.length)
                    throw new NativeSchemaBuildError('InvalidJsonSchemaPattern', 'pattern', 'Index was outside the bounds of the array.', 'IndexOutOfRangeException');
                if (this.pattern[this.pos] === ']')
                    first = false;
            }
        }
        for (; this.pos < this.pattern.length; first = false) {
            let translated = false, c = this.pattern[this.pos++], n = c.charCodeAt(0);
            if (c === ']' && !first) {
                closed = true;
                break;
            }
            if (c === '\\' && this.pos < this.pattern.length) {
                c = this.pattern[this.pos++];
                if ('dDsSwWpP'.includes(c)) {
                    if (!scanOnly && inRange)
                        this.error('ShorthandClassInCharacterRange', c);
                    if (c === 'p' || c === 'P') {
                        const name = this.property();
                        if (!scanOnly) {
                            let added = category(name);
                            if (!added)
                                this.error('UnrecognizedUnicodeProperty', name);
                            // IgnoreCase categories Lu/Ll/Lt represent all cased letters before complement.
                            if (this.options & O.IgnoreCase && ['Lu', 'Ll', 'Lt'].includes(name))
                                added = ['Lu', 'Ll', 'Lt'].flatMap(n => nativeUnicodeRanges[n]);
                            if (Object.hasOwn(nativeRegexBlocks, name))
                                ranges.push(...(c === 'P' ? complement(added) : added));
                            else
                                categories.push({ ranges: added, negate: c === 'P' });
                        }
                    }
                    else if (!scanOnly) {
                        if (this.options & O.ECMAScript)
                            ranges.push(...shorthand(c, true));
                        else
                            categories.push({ ranges: shorthand(c.toLowerCase(), false), negate: c !== c.toLowerCase() });
                    }
                    continue;
                }
                if (c === '-') {
                    if (!scanOnly) {
                        if (inRange) {
                            if (previous > 45)
                                this.error('ReversedCharacterRange');
                            ranges.push([previous, 45]);
                            inRange = false;
                            previous = 0;
                        }
                        else
                            ranges.push([45, 45]);
                    }
                    continue;
                }
                this.pos--;
                n = this.charEscape();
                c = String.fromCharCode(n);
                translated = true;
            }
            if (inRange) {
                inRange = false;
                if (!scanOnly) {
                    if (c === '[' && !translated && !first) {
                        ranges.push([previous, previous]);
                        subtraction = this.charClass(scanOnly);
                        if (this.pos < this.pattern.length && this.pattern[this.pos] !== ']')
                            this.error('ExclusionGroupNotLast');
                    }
                    else {
                        if (previous > n)
                            this.error('ReversedCharacterRange');
                        ranges.push([previous, n]);
                    }
                }
            }
            else if (this.pos + 1 < this.pattern.length && this.pattern[this.pos] === '-' && this.pattern[this.pos + 1] !== ']') {
                previous = n;
                inRange = true;
                this.pos++;
            }
            else if (c === '-' && !translated && this.pattern[this.pos] === '[' && !first) {
                this.pos++;
                const sub = this.charClass(scanOnly);
                if (!scanOnly) {
                    subtraction = sub;
                    if (this.pos < this.pattern.length && this.pattern[this.pos] !== ']')
                        this.error('ExclusionGroupNotLast');
                }
            }
            else if (!scanOnly)
                ranges.push([n, n]);
        }
        if (!closed)
            this.error('UnterminatedBracket');
        return { ranges, negate, ignoreCase: Boolean(this.options & O.IgnoreCase), ...(categories.length ? { categories } : {}), ...(subtraction ? { subtraction } : {}) };
    }
    backslash(scanOnly) {
        const c = this.pattern[this.pos];
        if (anchorKinds[c]) {
            this.pos++;
            return this.node(anchorKinds[c]);
        }
        if ('wWsSdD'.includes(c)) {
            this.pos++;
            return this.node('set', { charClass: { ranges: scanOnly ? [] : shorthand(c, Boolean(this.options & O.ECMAScript)), negate: false, ignoreCase: false } });
        }
        if (c === 'p' || c === 'P') {
            this.pos++;
            if (scanOnly)
                return this.node('empty');
            const name = this.property();
            let ranges = category(name);
            if (!ranges)
                this.error('UnrecognizedUnicodeProperty', name);
            if (this.options & O.IgnoreCase && ['Lu', 'Ll', 'Lt'].includes(name))
                ranges = ['Lu', 'Ll', 'Lt'].flatMap(n => nativeUnicodeRanges[n]);
            const isBlock = Object.hasOwn(nativeRegexBlocks, name);
            return this.node('set', { charClass: { ranges: isBlock ? (c === 'P' ? complement(ranges) : ranges) : [], negate: false,
                    ignoreCase: Boolean(this.options & O.IgnoreCase), ...(!isBlock ? { categories: [{ ranges, negate: c === 'P' }] } : {}) } });
        }
        return this.basicBackslash(scanOnly);
    }
    basicBackslash(scanOnly) {
        const start = this.pos;
        let c = this.pattern[this.pos], close = '', angled = false;
        if (c === 'k') {
            if (this.pos + 1 < this.pattern.length) {
                this.pos++;
                c = this.pattern[this.pos++];
                if (c === '<' || c === "'") {
                    angled = true;
                    close = c === "'" ? "'" : '>';
                }
            }
            if (!angled || this.pos === this.pattern.length)
                this.error('MalformedNamedReference');
            c = this.pattern[this.pos];
        }
        else if ((c === '<' || c === "'") && this.pos + 1 < this.pattern.length) {
            angled = true;
            close = c === "'" ? "'" : '>';
            this.pos++;
            c = this.pattern[this.pos];
        }
        if (angled && isDigit(c)) {
            const n = this.decimal();
            if (this.pos < this.pattern.length && this.pattern[this.pos++] === close) {
                if (!scanOnly && !this.slots.has(n))
                    this.error('UndefinedNumberedReference', n);
                return this.node('reference', { value: n });
            }
        }
        else if (!angled && c >= '1' && c <= '9') {
            if (this.options & O.ECMAScript) {
                let n = -1, next = Number(c);
                const refPosition = this.pos - 1;
                while (next <= this.captop) {
                    if (this.slots.has(next) && this.slots.get(next) < refPosition)
                        n = next;
                    this.pos++;
                    if (this.pos === this.pattern.length || !isDigit(c = this.pattern[this.pos]))
                        break;
                    next = (next * 10 + Number(c)) | 0;
                }
                if (n >= 0)
                    return this.node('reference', { value: n });
            }
            else {
                const n = this.decimal();
                if (scanOnly)
                    return this.node('empty');
                if (this.slots.has(n))
                    return this.node('reference', { value: n });
                if (n <= 9)
                    this.error('UndefinedNumberedReference', n);
            }
        }
        else if (angled && isWord(c)) {
            const name = this.capname();
            if (this.pos < this.pattern.length && this.pattern[this.pos++] === close) {
                if (!scanOnly && !this.names.has(name))
                    this.error('UndefinedNamedReference', name);
                return this.node('reference', { value: this.names.get(name) ?? -1 });
            }
        }
        this.pos = start;
        return this.node('one', { value: this.charEscape() });
    }
    noteSlot(n, pos) { if (!this.slots.has(n)) {
        this.slots.set(n, pos);
        if (this.captop <= n)
            this.captop = n === MAX ? n : n + 1;
    } }
    countCaptures() {
        const stack = [];
        while (this.pos < this.pattern.length) {
            const start = this.pos, c = this.pattern[this.pos++];
            if (c === '\\') {
                if (this.pos < this.pattern.length)
                    this.backslash(true);
            }
            else if (c === '#' && this.options & O.IgnorePatternWhitespace) {
                this.pos--;
                this.blank();
            }
            else if (c === '[')
                this.charClass(true);
            else if (c === ')') {
                if (stack.length)
                    this.options = stack.pop();
            }
            else if (c === '(') {
                if (this.pattern.slice(this.pos, this.pos + 2) === '?#') {
                    this.pos--;
                    this.blank();
                }
                else {
                    stack.push(this.options);
                    if (this.pattern[this.pos] === '?') {
                        this.pos++;
                        if (this.pos + 1 < this.pattern.length && (this.pattern[this.pos] === '<' || this.pattern[this.pos] === "'")) {
                            this.pos++;
                            const first = this.pattern[this.pos];
                            if (first !== '0' && isWord(first)) {
                                if (first >= '1' && first <= '9')
                                    this.noteSlot(this.decimal(), start);
                                else {
                                    const name = this.capname();
                                    if (!this.names.has(name)) {
                                        this.names.set(name, start);
                                        this.nameOrder.push(name);
                                    }
                                }
                            }
                        }
                        else {
                            this.scanOptions();
                            if (this.pattern[this.pos] === ')') {
                                this.pos++;
                                stack.pop();
                            }
                            else if (this.pattern[this.pos] === '(') {
                                this.ignoreNext = true;
                                continue;
                            }
                        }
                    }
                    else if (!(this.options & O.ExplicitCapture) && !this.ignoreNext)
                        this.noteSlot(this.auto++, start);
                }
                this.ignoreNext = false;
            }
        }
        for (const name of this.nameOrder) {
            while (this.slots.has(this.auto))
                this.auto++;
            const position = this.names.get(name);
            this.names.set(name, this.auto);
            this.noteSlot(this.auto++, position);
        }
        this.pos = 0;
        this.options = this.initialOptions;
        this.auto = 1;
        this.ignoreNext = false;
    }
    trueQuantifier() { return '*+?'.includes(this.pattern[this.pos] ?? '!') || /^\{[0-9]+(?:,[0-9]*)?\}/.test(this.pattern.slice(this.pos)); }
    concatenate(children) {
        if (this.options & O.RightToLeft)
            children.reverse();
        return children.length === 0 ? this.node('empty') : children.length === 1 ? children[0] : this.node('concat', { children });
    }
    groupOpen(parentKind) {
        let kind = 'capture', value = -1, uncap = -1;
        if (this.pos === this.pattern.length || this.pattern[this.pos] !== '?' || this.pattern[this.pos + 1] === ')') {
            if (this.options & O.ExplicitCapture || this.ignoreNext) {
                this.ignoreNext = false;
                kind = 'group';
            }
            else
                value = this.auto++;
        }
        else {
            this.pos++;
            if (this.pos === this.pattern.length)
                this.error('InvalidGroupingConstruct');
            const c = this.pattern[this.pos++];
            if (c === ':')
                kind = 'group';
            else if (c === '=' || c === '!') {
                kind = c === '=' ? 'positive' : 'negative';
                this.options &= ~O.RightToLeft;
            }
            else if (c === '>')
                kind = 'atomic';
            else if (c === '<' || c === "'") {
                const close = c === "'" ? "'" : '>';
                if (this.pos === this.pattern.length)
                    this.error('InvalidGroupingConstruct');
                const first = this.pattern[this.pos];
                if (c === '<' && (first === '=' || first === '!')) {
                    this.pos++;
                    kind = first === '=' ? 'positive' : 'negative';
                    this.options |= O.RightToLeft;
                }
                else {
                    let proceed = false;
                    if (isDigit(first)) {
                        value = this.decimal();
                        if (!this.slots.has(value))
                            value = -1;
                        if (this.pos < this.pattern.length && this.pattern[this.pos] !== close && this.pattern[this.pos] !== '-')
                            this.error('CaptureGroupNameInvalid');
                        if (value === 0)
                            this.error('CaptureGroupOfZero');
                    }
                    else if (isWord(first)) {
                        value = this.names.get(this.capname()) ?? -1;
                        if (this.pos < this.pattern.length && this.pattern[this.pos] !== close && this.pattern[this.pos] !== '-')
                            this.error('CaptureGroupNameInvalid');
                    }
                    else if (first === '-')
                        proceed = true;
                    else
                        this.error('CaptureGroupNameInvalid');
                    if ((value !== -1 || proceed) && this.pos + 1 < this.pattern.length && this.pattern[this.pos] === '-') {
                        this.pos++;
                        const first = this.pattern[this.pos];
                        if (isDigit(first)) {
                            uncap = this.decimal();
                            if (!this.slots.has(uncap))
                                this.error('UndefinedNumberedReference', uncap);
                        }
                        else if (isWord(first)) {
                            const name = this.capname();
                            uncap = this.names.get(name) ?? -1;
                            if (uncap === -1)
                                this.error('UndefinedNamedReference', name);
                        }
                        else
                            this.error('CaptureGroupNameInvalid');
                        if (this.pos < this.pattern.length && this.pattern[this.pos] !== close)
                            this.error('CaptureGroupNameInvalid');
                    }
                    if ((value === -1 && uncap === -1) || this.pos === this.pattern.length)
                        this.error('InvalidGroupingConstruct');
                    if (this.pattern[this.pos++] !== close)
                        this.error('InvalidGroupingConstruct');
                }
            }
            else if (c === '(') {
                const paren = this.pos;
                if (isDigit(this.pattern[this.pos])) {
                    value = this.decimal();
                    if (this.pos === this.pattern.length || this.pattern[this.pos++] !== ')')
                        this.error('AlternationHasMalformedReference', value);
                    if (!this.slots.has(value))
                        this.error('AlternationHasUndefinedReference', value);
                    kind = 'referenceConditional';
                }
                else {
                    if (isWord(this.pattern[this.pos])) {
                        const name = this.capname();
                        if (this.names.has(name) && this.pos < this.pattern.length && this.pattern[this.pos++] === ')') {
                            value = this.names.get(name);
                            kind = 'referenceConditional';
                        }
                    }
                    if (kind !== 'referenceConditional') {
                        kind = 'expressionConditional';
                        this.pos = paren - 1;
                        this.ignoreNext = true;
                        if (this.pattern.slice(this.pos, this.pos + 3) === '(?#')
                            this.error('AlternationHasComment');
                        if (this.pattern.slice(this.pos, this.pos + 3) === "(?'" || this.pattern.slice(this.pos, this.pos + 3) === '(?<' && !['!', '='].includes(this.pattern[this.pos + 3] ?? ''))
                            this.error('AlternationHasNamedCapture');
                    }
                }
            }
            else {
                this.pos--;
                kind = 'group';
                if (parentKind !== 'expressionConditional')
                    this.scanOptions();
                if (this.pos === this.pattern.length)
                    this.error('InvalidGroupingConstruct');
                const end = this.pattern[this.pos++];
                if (end === ')')
                    return undefined;
                if (end !== ':')
                    this.error('InvalidGroupingConstruct');
            }
        }
        return this.node(kind, { value, uncap });
    }
    scan() {
        const root = { open: this.node('capture', { value: 0, uncap: -1 }), parts: [], children: [], savedOptions: this.options };
        const stack = [];
        let frame = root, previousQuantifier = false;
        const addPart = () => frame.parts.push(this.concatenate(frame.children.splice(0)));
        const finish = () => {
            addPart();
            const open = frame.open;
            if (open.kind === 'referenceConditional' || open.kind === 'expressionConditional') {
                if (frame.parts.length > 2)
                    this.error('AlternationHasTooManyConditions');
                return { ...open, children: frame.condition ? [frame.condition, ...frame.parts] : frame.parts };
            }
            const child = frame.parts.length === 1 ? frame.parts[0] : { kind: 'alternate', options: open.options, children: frame.parts };
            // Source MakeQuantifier sees the group before AddChild invokes ReduceGroup.
            return { ...open, children: [child] };
        };
        for (;;) {
            this.blank();
            const c = this.pattern[this.pos];
            if (c === undefined) {
                if (stack.length)
                    this.error('InsufficientClosingParentheses');
                return finish();
            }
            if (c === '|') {
                this.pos++;
                addPart();
                previousQuantifier = false;
                continue;
            }
            if (this.trueQuantifier()) {
                this.pos++;
                this.error(previousQuantifier ? 'NestedQuantifiersNotParenthesized' : 'QuantifierAfterNothing', c);
            }
            previousQuantifier = false;
            this.pos++;
            let unit;
            if (c === '(') {
                const savedOptions = this.options, open = this.groupOpen(frame.open.kind);
                if (open) {
                    stack.push(frame);
                    frame = { open, parts: [], children: [], savedOptions };
                }
                continue;
            }
            if (c === ')') {
                if (!stack.length)
                    this.error('InsufficientOpeningParentheses');
                unit = finish();
                this.options = frame.savedOptions;
                frame = stack.pop();
                if (frame.open.kind === 'expressionConditional' && !frame.condition) {
                    frame.condition = unit;
                    continue;
                }
            }
            else if (c === '[')
                unit = this.node('set', { charClass: this.charClass(false) });
            else if (c === '\\') {
                if (this.pos === this.pattern.length)
                    this.error('UnescapedEndingBackslash');
                unit = this.backslash(false);
            }
            else if (c === '^')
                unit = this.node(this.options & O.Multiline ? 'bol' : 'beginning');
            else if (c === '$')
                unit = this.node(this.options & O.Multiline ? 'eol' : 'endZ');
            else if (c === '.')
                unit = this.node('set', { charClass: { ranges: this.options & O.Singleline ? [[0, 65535]] : [[10, 10]], negate: !(this.options & O.Singleline), ignoreCase: false } });
            else
                unit = this.node('one', { value: c.charCodeAt(0) });
            this.blank();
            if (this.trueQuantifier()) {
                const q = this.pattern[this.pos++];
                let min = 0, max = MAX;
                if (q === '?')
                    max = 1;
                else if (q === '+')
                    min = 1;
                else if (q === '{') {
                    min = max = this.decimal();
                    if (this.pattern[this.pos] === ',') {
                        this.pos++;
                        max = this.pattern[this.pos] === '}' ? MAX : this.decimal();
                    }
                    this.pos++;
                }
                this.blank();
                let lazy = false;
                if (this.pattern[this.pos] === '?') {
                    this.pos++;
                    lazy = true;
                }
                if (min > max)
                    this.error('ReversedQuantifierRange');
                const repeatKind = unit.kind === 'one' || unit.kind === 'notone' || unit.kind === 'set' ? unit.kind : 'general';
                const quantifierMulti = repeatKind === 'one' && min === max && min >= 2 && max <= 64;
                unit = this.node('repeat', { children: [unit], min, max, lazy, repeatKind, quantifierMulti });
                previousQuantifier = true;
            }
            frame.children.push(unit);
        }
    }
    parse() {
        this.countCaptures();
        const root = this.scan();
        const numbers = [...this.slots.keys()].sort((a, b) => a - b), numberNames = new Map();
        for (const [name, n] of this.names)
            numberNames.set(n, name);
        return { pattern: this.pattern, options: this.initialOptions, root,
            groupNumbers: numbers, groupNames: numbers.map(n => numberNames.get(n) ?? String(n)) };
    }
}
export function parseNativeRegex(pattern, options) { return new Parser(pattern, options).parse(); }
/** JsonSchema.Net RegexOrPattern.CreateRegex applies these before invoking the .NET parser. */
export function normalizeNativeRegexPattern(pattern) {
    return pattern.replaceAll('{Letter}', '{L}').replaceAll('{digit}', '{Nd}');
}
export function nativeRegexRequiresUnicode(pattern) {
    for (let i = 0; i < pattern.length - 1; i++)
        if (pattern[i] === '\\') {
            if ('pPu'.includes(pattern[i + 1]) && pattern[i + 2] === '{')
                return true;
            i++;
        }
    return false;
}
export function parseNativeSchemaRegex(patternInput, compiled = false) {
    const pattern = normalizeNativeRegexPattern(patternInput);
    return parseNativeRegex(pattern, (nativeRegexRequiresUnicode(pattern) ? 0 : O.ECMAScript) | (compiled ? O.Compiled : 0));
}
