// .NET 8.0.30 RegexCaseEquivalences.GetRegexBehavior and I mappings. MIT; see json-schema-native-LICENSE.txt.
import { nativeRegexCaseEquivalences } from './native-regex-casing-data.js';
export function nativeRegexCaseBehavior(cultureName) {
    if (cultureName.length === 0)
        return 'Invariant';
    return /^(tr|az)(-|$)/.test(cultureName) ? 'Turkish' : 'NonTurkish';
}
export function nativeRegexEquivalences(c, behavior) {
    if (c === 73 || c === 105 || c === 304 || c === 305) {
        if (behavior === 'Invariant')
            return c === 73 || c === 105 ? [73, 105] : [];
        if (behavior === 'NonTurkish')
            return c !== 305 ? [73, 105, 304] : [];
        return c === 73 || c === 305 ? [73, 305] : [105, 304];
    }
    return nativeRegexCaseEquivalences[c] ?? [];
}
export function nativeRegexCaseEqual(a, b, behavior) {
    return a === b || nativeRegexEquivalences(a, behavior).includes(b);
}
