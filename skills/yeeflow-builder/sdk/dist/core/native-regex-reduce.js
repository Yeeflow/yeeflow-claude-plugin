import { NativeRegexOptions as O } from './native-regex-parser.js';
import { mergeNativeRegexRanges } from './native-regex-characters.js';
const MAX = 2147483647;
const text = (node) => node.kind === 'multi' ? node.text : node.kind === 'one' && !(node.options & O.IgnoreCase) ? String.fromCharCode(node.value) : undefined;
const stringNode = (value, options) => value.length === 0 ? { kind: 'empty', options, children: [] } :
    value.length === 1 ? { kind: 'one', options, children: [], value: value.charCodeAt(0) } : { kind: 'multi', options, children: [], text: value };
const classKeys = new WeakMap();
const saturatingProduct = (a, b) => Math.floor((MAX - 1) / b) < a ? MAX : a * b;
function scalarEqual(a, b) {
    if (a.kind !== b.kind || a.options !== b.options)
        return false;
    if (a.kind === 'one' || a.kind === 'notone')
        return a.value === b.value;
    if (a.kind !== 'set')
        return false;
    const key = (node) => { let value = classKeys.get(node.charClass); if (value === undefined) {
        value = JSON.stringify(node.charClass);
        classKeys.set(node.charClass, value);
    } return value; };
    return key(a) === key(b);
}
function coalesceConcatenation(children, options) {
    const loops = [];
    for (let next of children) {
        const current = loops.at(-1);
        const a = current?.kind === 'repeat' ? current.children[0] : current, b = next.kind === 'repeat' ? next.children[0] : next;
        if (current && a && b && current.options === next.options && scalarEqual(a, b)) {
            const left = current.kind === 'repeat', right = next.kind === 'repeat';
            const minA = left ? current.min : 1, maxA = left ? current.max : 1, minB = right ? next.min : 1, maxB = right ? next.max : 1;
            const combine = minA !== MAX && minB !== MAX && minA + minB < MAX && (maxA === MAX || maxB === MAX || maxA + maxB < MAX);
            const compatible = left && right ? Boolean(current.lazy) === Boolean(next.lazy) && Boolean(current.atomic) === Boolean(next.atomic) && (!current.atomic || minB === 0) :
                left ? !current.atomic : right || a.kind === 'set' || a.kind === 'notone';
            if (combine && compatible) {
                const loop = left ? current : right ? next : { kind: 'repeat', options: current.options, children: [a], lazy: false, repeatKind: a.kind };
                loops[loops.length - 1] = { ...loop, min: minA + minB, max: maxA === MAX || maxB === MAX ? MAX : maxA + maxB };
                continue;
            }
        }
        // The original loop pass can absorb a following Multi's leading copies of its One.
        if (current?.kind === 'repeat' && !current.atomic && current.children[0].kind === 'one' && !(current.options & O.IgnoreCase) && next.kind === 'multi' && current.options === next.options) {
            const c = String.fromCharCode(current.children[0].value);
            let count = 0;
            while (next.text[count] === c)
                count++;
            if (count && current.min + count < MAX && (current.max === MAX || current.max + count < MAX)) {
                loops[loops.length - 1] = { ...current, min: current.min + count, max: current.max === MAX ? MAX : current.max + count };
                next = stringNode(next.text.slice(count), next.options);
                if (next.kind === 'empty')
                    continue;
            }
        }
        loops.push(next);
    }
    const merged = [];
    const pending = loops.slice().reverse();
    while (pending.length) {
        const next = pending.pop();
        if (next.kind === 'empty')
            continue;
        if (next.kind === 'concat' && (next.options & O.RightToLeft) === (options & O.RightToLeft)) {
            for (let i = next.children.length - 1; i >= 0; i--)
                pending.push(next.children[i]);
            continue;
        }
        const current = merged.at(-1), left = current && text(current), right = text(next);
        if (left !== undefined && right !== undefined && ((current.options ^ next.options) & (O.IgnoreCase | O.RightToLeft)) === 0)
            merged[merged.length - 1] = stringNode(next.options & O.RightToLeft ? right + left : left + right, current.options);
        else
            merged.push(next);
    }
    return merged;
}
function extractCommonPrefix(children, options) {
    if (options & O.RightToLeft)
        return children;
    const startNode = (node) => node.kind === 'concat' ? node.children[0] : node;
    for (let i = 0; i < children.length - 1; i++) {
        const first = startNode(children[i]), initial = text(first);
        if (initial === undefined)
            return children;
        let prefix = initial, end = i + 1;
        for (; end < children.length; end++) {
            const node = startNode(children[end]), value = text(node);
            if (value === undefined || node.options !== first.options)
                break;
            let count = 0;
            while (count < prefix.length && count < value.length && prefix[count] === value[count])
                count++;
            if (!count)
                break;
            prefix = prefix.slice(0, count);
        }
        if (end - i < 2)
            continue;
        const branches = children.slice(i, end).map(branch => {
            const head = startNode(branch), rest = stringNode(text(head).slice(prefix.length), head.options);
            return branch.kind === 'concat' ? reduceNativeRegexNode({ ...branch, children: [rest, ...branch.children.slice(1)] }) : rest;
        });
        const alternate = reduceNativeRegexNode({ kind: 'alternate', options: first.options, children: branches });
        const replacement = reduceNativeRegexNode({ kind: 'concat', options: first.options, children: [stringNode(prefix, first.options), alternate] });
        children.splice(i, end - i, replacement);
    }
    return children;
}
function mergeAlternationSets(children) {
    const merged = [];
    const mergeable = (node) => node.kind === 'one' && !(node.options & O.IgnoreCase) || node.kind === 'set' && !node.charClass.negate && !node.charClass.subtraction;
    const asClass = (node) => node.kind === 'one' ? { ranges: [[node.value, node.value]], negate: false, ignoreCase: false } : node.charClass;
    for (const node of children) {
        const previous = merged.at(-1);
        if (previous && mergeable(previous) && mergeable(node) && ((previous.options ^ node.options) & (O.IgnoreCase | O.RightToLeft)) === 0) {
            const a = asClass(previous), b = asClass(node), ranges = mergeNativeRegexRanges([...a.ranges, ...b.ranges]), categories = [...(a.categories ?? []), ...(b.categories ?? [])];
            // This pass assigns Set directly; Source does not re-run ReduceSet on the merged node.
            merged[merged.length - 1] = { kind: 'set', options: previous.options, children: [], charClass: { ranges, categories, negate: false, ignoreCase: a.ignoreCase } };
        }
        else
            merged.push(node);
    }
    return merged;
}
export function reduceNativeRegexNode(root) {
    const replacements = new WeakMap();
    const frames = [{ node: root, done: false }];
    while (frames.length) {
        const { node, done } = frames.pop();
        if (!done) {
            frames.push({ node, done: true });
            for (const child of node.children)
                frames.push({ node: child, done: false });
            continue;
        }
        const children = node.children.map(child => replacements.get(child));
        let next = { ...node, children };
        const empty = () => ({ kind: 'empty', options: node.options, children: [] });
        const nothing = () => ({ kind: 'nothing', options: node.options, children: [] });
        if (node.kind === 'group')
            next = children[0];
        else if (node.kind === 'set' && !node.charClass.negate && !node.charClass.subtraction && !node.charClass.ranges.length && !node.charClass.categories?.length)
            next = nothing();
        else if (node.kind === 'concat') {
            const impossible = children.find(child => child.kind === 'nothing');
            if (impossible)
                next = impossible;
            else {
                const kept = coalesceConcatenation(children, node.options);
                next = kept.length === 0 ? empty() : kept.length === 1 ? kept[0] : { ...next, children: kept };
            }
        }
        else if (node.kind === 'alternate') {
            const flattened = children.flatMap(child => child.kind === 'nothing' ? [] : child.kind === 'alternate' ? child.children : [child]);
            const factored = extractCommonPrefix(mergeAlternationSets(flattened), node.options);
            let emptySeen = false;
            const kept = factored.filter(child => { if (child.kind !== 'empty')
                return true; if (emptySeen)
                return false; emptySeen = true; return true; });
            next = kept.length === 0 ? nothing() : kept.length === 1 ? kept[0] : { ...next, children: kept };
        }
        else if (node.kind === 'repeat') {
            const scalar = node.repeatKind ? node.repeatKind !== 'general' : ['one', 'notone', 'set'].includes(node.children[0].kind);
            const preserveEndingLoop = node.atomic && !scalar;
            if (node.max === 0 && !preserveEndingLoop)
                next = empty();
            else if (node.min === 1 && node.max === 1 && !preserveEndingLoop)
                next = children[0];
            else if (scalar && children[0].kind === 'nothing')
                next = nothing();
            else if (node.quantifierMulti && node.repeatKind === 'one' && children[0].kind === 'one' && !(children[0].options & O.IgnoreCase))
                next = stringNode(String.fromCharCode(children[0].value).repeat(node.min), node.options);
            // Scalar repeats become One/Set loop opcodes; only general loops use ReduceLoops' Int32.MaxValue sentinel.
            else if (!scalar) {
                let loop = next, min = node.min, max = node.max;
                while (loop.children[0]?.kind === 'repeat') {
                    const child = loop.children[0];
                    if (child.lazy !== loop.lazy || child.atomic && loop.lazy || loop.min === 0 && child.min > 1 || child.max < ((child.min * 2) | 0))
                        break;
                    const childMin = child.min > 0 ? (min = saturatingProduct(min, child.min)) : child.min;
                    const childMax = child.max > 0 ? (max = saturatingProduct(max, child.max)) : child.max;
                    loop = { ...child, min: childMin, max: childMax };
                }
                const child = loop.children[0];
                next = min === 2147483647 ? nothing() : ['one', 'notone', 'set'].includes(child.kind) ? { ...loop, repeatKind: child.kind } : loop;
            }
        }
        else if (node.kind === 'positive' || node.kind === 'negative') {
            if (children[0].kind === 'empty')
                next = node.kind === 'positive' ? empty() : nothing();
        }
        else if (node.kind === 'atomic' && ['atomic', 'empty', 'nothing'].includes(children[0].kind))
            next = children[0];
        replacements.set(node, next);
    }
    return replacements.get(root);
}
