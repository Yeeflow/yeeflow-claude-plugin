// .NET regex language execution: UTF-16, capture history, balancing and backtracking continuations.
// MIT; see json-schema-native-LICENSE.txt. Engine optimizations are a separate step.
import { ProtocolError } from '../contracts/values.js';
import { NativeRegexOptions as O, parseNativeSchemaRegex, nativeRegexWord } from './native-regex-parser.js';
import { nativeRegexCaseBehavior, nativeRegexEquivalences, nativeRegexCaseEqual } from './native-regex-casing.js';
import { createNativeRegexTimeout } from './native-regex-timeout.js';
import { reduceNativeRegexNode } from './native-regex-reduce.js';
const push = (task, next) => ({ task, next });
const nodeTask = (node, next) => push({ kind: 'node', node }, next);
function classBits(charClass, behavior) {
    const bits = new Uint8Array(65536);
    for (const [lo, hi] of charClass.ranges)
        bits.fill(1, lo, hi + 1);
    if (charClass.ignoreCase)
        for (const [lo, hi] of charClass.ranges)
            for (let c = lo; c <= hi; c++)
                for (const equivalent of nativeRegexEquivalences(c, behavior))
                    bits[equivalent] = 1;
    for (const category of charClass.categories ?? []) {
        if (!category.negate) {
            for (const [lo, hi] of category.ranges)
                bits.fill(1, lo, hi + 1);
        }
        else {
            const excluded = new Uint8Array(65536);
            for (const [lo, hi] of category.ranges)
                excluded.fill(1, lo, hi + 1);
            for (let c = 0; c < 65536; c++)
                if (!excluded[c])
                    bits[c] = 1;
        }
    }
    if (charClass.negate)
        for (let c = 0; c < bits.length; c++)
            bits[c] = bits[c] ? 0 : 1;
    if (charClass.subtraction) {
        const sub = classBits(charClass.subtraction, behavior);
        for (let c = 0; c < bits.length; c++)
            if (sub[c])
                bits[c] = 0;
    }
    return bits;
}
export class NativeRegexMatcher {
    services;
    timeoutMilliseconds;
    pattern;
    #tree;
    #behavior;
    #classes = new WeakMap();
    constructor(pattern, services, timeoutMilliseconds = 5000) {
        this.services = services;
        this.timeoutMilliseconds = timeoutMilliseconds;
        const tree = parseNativeSchemaRegex(pattern);
        this.#tree = { ...tree, root: reduceNativeRegexNode(tree.root) };
        this.pattern = this.#tree.pattern;
        if (services?.cultureName === undefined)
            throw new ProtocolError('NativeRegexCultureUnavailable', 'cultureName');
        this.#behavior = nativeRegexCaseBehavior(services.cultureName);
        const nodes = [this.#tree.root];
        while (nodes.length) {
            const node = nodes.pop();
            for (const child of node.children)
                nodes.push(child);
            if (node.charClass)
                this.#classes.set(node.charClass, classBits(node.charClass, this.#behavior));
        }
    }
    test(input) { return this.#execute(input, true) === true; }
    match(input) { return this.#execute(input, false); }
    #execute(input, exists) {
        const checkTimeout = createNativeRegexTimeout(input, this.pattern, this.timeoutMilliseconds, this.services);
        const captures = new Map(), undo = [], choices = [];
        let tasks, position = 0;
        const addCapture = (slot, capture) => {
            let stack = captures.get(slot);
            if (!stack) {
                stack = [];
                captures.set(slot, stack);
            }
            stack.push(capture);
            undo.push({ slot });
        };
        const removeCapture = (slot) => { const capture = captures.get(slot).pop(); undo.push({ slot, capture }); };
        const restore = (depth) => {
            while (undo.length > depth) {
                const item = undo.pop();
                if (item.capture)
                    captures.get(item.slot).push(item.capture);
                else
                    captures.get(item.slot).pop();
            }
        };
        const last = (slot) => captures.get(slot)?.at(-1);
        const choose = (next) => choices.push({ tasks: next, position, trail: undo.length });
        const backtrack = () => {
            checkTimeout();
            const choice = choices.pop();
            if (!choice)
                return false;
            restore(choice.trail);
            tasks = choice.tasks;
            position = choice.position;
            return true;
        };
        const result = (success) => {
            if (exists)
                return success;
            const capture = (r) => r ? { index: r.index, length: r.length, value: input.slice(r.index, r.index + r.length) } : { index: 0, length: 0, value: '' };
            const groups = this.#tree.groupNumbers.map((number, i) => {
                const history = success ? captures.get(number) ?? [] : [], latest = history.at(-1);
                return { ...capture(latest), number, name: this.#tree.groupNames[i], success: latest !== undefined, captures: history.map(capture) };
            });
            return { ...capture(success ? last(0) : undefined), success, groups };
        };
        for (let start = 0; start <= input.length; start++) {
            checkTimeout();
            restore(0);
            choices.length = 0;
            position = start;
            tasks = nodeTask(this.#tree.root, undefined);
            let viable = true;
            while (viable && tasks) {
                const task = tasks.task;
                tasks = tasks.next;
                let matched = true;
                if (task.kind === 'capture') {
                    let lo = Math.min(task.start, position), hi = Math.max(task.start, position);
                    const slot = task.node.value, uncap = task.node.uncap;
                    if (uncap !== -1) {
                        const old = last(uncap);
                        if (!old)
                            matched = false;
                        else {
                            const end = old.index + old.length;
                            if (lo >= end) {
                                hi = lo;
                                lo = end;
                            }
                            else if (hi <= old.index)
                                lo = old.index;
                            else {
                                hi = Math.min(hi, end);
                                lo = Math.max(lo, old.index);
                            }
                            removeCapture(uncap);
                        }
                    }
                    if (matched && slot !== -1)
                        addCapture(slot, { index: lo, length: hi - lo });
                }
                else if (task.kind === 'repeat') {
                    checkTimeout();
                    const { node, count, previous } = task, min = node.min, max = node.max;
                    if (count < max && !(previous === position && count >= min)) {
                        const more = nodeTask(node.children[0], push({ kind: 'repeat', node, count: count + 1, previous: position }, tasks));
                        if (count < min)
                            tasks = more;
                        else if (node.lazy) {
                            choose(more);
                        }
                        else {
                            choose(tasks);
                            tasks = more;
                        }
                    }
                }
                else if (task.kind === 'atomic')
                    choices.length = task.backtracks;
                else if (task.kind === 'probeSuccess') {
                    choices.length = task.backtracks;
                    position = task.position;
                    if (task.mode === 'negative') {
                        restore(task.trail);
                        matched = false;
                    }
                    else if (task.mode === 'conditional' && task.yes)
                        tasks = nodeTask(task.yes, tasks);
                }
                else if (task.kind === 'probeFailure') {
                    if (task.mode === 'positive')
                        matched = false;
                    else if (task.mode === 'conditional' && task.no)
                        tasks = nodeTask(task.no, tasks);
                }
                else {
                    const node = task.node, rtl = Boolean(node.options & O.RightToLeft), ecma = Boolean(node.options & O.ECMAScript);
                    switch (node.kind) {
                        case 'empty': break;
                        case 'nothing':
                            matched = false;
                            break;
                        case 'multi': {
                            const at = rtl ? position - node.text.length : position;
                            matched = at >= 0 && input.slice(at, at + node.text.length) === node.text;
                            if (matched)
                                position += rtl ? -node.text.length : node.text.length;
                            break;
                        }
                        case 'one':
                        case 'notone':
                        case 'set': {
                            const at = rtl ? position - 1 : position, c = input.charCodeAt(at);
                            matched = at >= 0 && at < input.length && (node.kind === 'set' ? Boolean(this.#classes.get(node.charClass)[c]) :
                                node.kind === 'notone' ? c !== node.value : node.options & O.IgnoreCase ? nativeRegexCaseEqual(node.value, c, this.#behavior) : c === node.value);
                            if (matched)
                                position += rtl ? -1 : 1;
                            break;
                        }
                        case 'concat':
                        case 'group':
                            for (let i = node.children.length - 1; i >= 0; i--)
                                tasks = nodeTask(node.children[i], tasks);
                            break;
                        case 'alternate':
                            for (let i = node.children.length - 1; i > 0; i--)
                                choose(nodeTask(node.children[i], tasks));
                            tasks = nodeTask(node.children[0], tasks);
                            break;
                        case 'capture':
                            tasks = nodeTask(node.children[0], push({ kind: 'capture', node, start: position }, tasks));
                            break;
                        case 'repeat':
                            tasks = push({ kind: 'repeat', node, count: 0 }, tasks);
                            break;
                        case 'atomic':
                            checkTimeout();
                            tasks = nodeTask(node.children[0], push({ kind: 'atomic', backtracks: choices.length }, tasks));
                            break;
                        case 'positive':
                        case 'negative':
                        case 'expressionConditional': {
                            checkTimeout();
                            const mode = node.kind === 'expressionConditional' ? 'conditional' : node.kind;
                            const depth = choices.length, trail = undo.length, original = position;
                            choose(push({ kind: 'probeFailure', mode, ...(mode === 'conditional' ? { no: node.children[2] } : {}) }, tasks));
                            tasks = nodeTask(node.children[0], push({ kind: 'probeSuccess', mode, position: original, trail, backtracks: depth,
                                ...(mode === 'conditional' ? { yes: node.children[1] } : {}) }, tasks));
                            break;
                        }
                        case 'reference': {
                            const old = last(node.value);
                            if (!old) {
                                matched = ecma;
                                break;
                            }
                            const at = rtl ? position - old.length : position;
                            matched = at >= 0 && at + old.length <= input.length;
                            for (let i = old.length - 1; matched && i >= 0; i--) {
                                const a = input.charCodeAt(old.index + i), b = input.charCodeAt(at + i);
                                matched = node.options & O.IgnoreCase ? nativeRegexCaseEqual(a, b, this.#behavior) : a === b;
                            }
                            if (matched)
                                position += rtl ? -old.length : old.length;
                            break;
                        }
                        case 'referenceConditional': {
                            const branch = node.children[last(node.value) ? 0 : 1];
                            if (branch)
                                tasks = nodeTask(branch, tasks);
                            break;
                        }
                        case 'beginning':
                            matched = position === 0;
                            break;
                        case 'start':
                            matched = position === 0;
                            break;
                        case 'bol':
                            matched = position === 0 || input[position - 1] === '\n';
                            break;
                        case 'eol':
                            matched = position === input.length || input[position] === '\n';
                            break;
                        case 'endZ':
                            matched = position === input.length || position === input.length - 1 && input[position] === '\n';
                            break;
                        case 'end':
                            matched = position === input.length;
                            break;
                        case 'boundary':
                        case 'nonBoundary': {
                            const boundary = nativeRegexWord(input.charCodeAt(position - 1), ecma, true) !== nativeRegexWord(input.charCodeAt(position), ecma, true);
                            matched = node.kind === 'boundary' ? boundary : !boundary;
                            break;
                        }
                    }
                }
                if (!matched)
                    viable = backtrack();
            }
            if (viable)
                return result(true);
        }
        return result(false);
    }
}
