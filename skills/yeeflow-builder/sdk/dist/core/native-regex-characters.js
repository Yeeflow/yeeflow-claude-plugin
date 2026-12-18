// The original parser expands IgnoreCase ranges, then RegexNode.Reduce removes the option.
// MIT; see json-schema-native-LICENSE.txt.
import { NativeRegexOptions as O } from './native-regex-parser.js';
import { nativeRegexCaseBehavior, nativeRegexEquivalences } from './native-regex-casing.js';
export function mergeNativeRegexRanges(ranges) {
    const sorted = ranges.map(([lo, hi]) => [lo, hi]).sort((a, b) => a[0] - b[0]), merged = [];
    for (const range of sorted) {
        const previous = merged.at(-1);
        if (previous && range[0] <= previous[1] + 1)
            previous[1] = Math.max(previous[1], range[1]);
        else
            merged.push(range);
    }
    return merged;
}
export function prepareNativeRegexCharacters(root, cultureName) {
    const behavior = nativeRegexCaseBehavior(cultureName), classes = new WeakMap();
    const prepareClass = (input) => {
        const cached = classes.get(input);
        if (cached)
            return cached;
        const ranges = [...input.ranges];
        if (input.ignoreCase)
            for (const [lo, hi] of input.ranges)
                for (let c = lo; c <= hi; c++)
                    for (const equivalent of nativeRegexEquivalences(c, behavior))
                        ranges.push([equivalent, equivalent]);
        const result = { ...input, ranges: mergeNativeRegexRanges(ranges), ignoreCase: false,
            ...(input.subtraction ? { subtraction: prepareClass(input.subtraction) } : {}) };
        classes.set(input, result);
        return result;
    };
    const replacements = new WeakMap(), frames = [{ node: root, done: false }];
    while (frames.length) {
        const { node, done } = frames.pop();
        if (!done) {
            frames.push({ node, done: true });
            for (const child of node.children)
                frames.push({ node: child, done: false });
            continue;
        }
        const options = node.kind === 'reference' ? node.options : node.options & ~O.IgnoreCase;
        let next = { ...node, options, children: node.children.map(child => replacements.get(child)) };
        if (node.kind === 'one' && node.options & O.IgnoreCase) {
            const equivalents = nativeRegexEquivalences(node.value, behavior);
            if (equivalents.length > 1)
                next = { kind: 'set', options, children: [], charClass: { ranges: mergeNativeRegexRanges(equivalents.map(c => [c, c])), negate: false, ignoreCase: false } };
        }
        else if (node.charClass) {
            const charClass = prepareClass(node.charClass);
            next = { ...next, charClass };
            if (!charClass.subtraction && !charClass.categories?.length) {
                if (charClass.ranges.length === 0 && !charClass.negate)
                    next = { kind: 'nothing', options, children: [] };
                else if (charClass.ranges.length === 1 && charClass.ranges[0][0] === charClass.ranges[0][1])
                    next = { kind: charClass.negate ? 'notone' : 'one', options, value: charClass.ranges[0][0], children: [] };
            }
        }
        if (node.kind === 'repeat' && node.repeatKind === 'one' && next.children[0].kind === 'set')
            next = { ...next, repeatKind: 'set' };
        replacements.set(node, next);
    }
    return replacements.get(root);
}
