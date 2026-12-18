/** .NET String.IsNullOrWhiteSpace for a known string (including U+0085). */
export function isBuilderWhitespace(value) {
    return /^[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]*$/.test(value);
}
export function trimBuilderWhitespace(value) {
    let start = 0, end = value.length;
    while (start < end && isBuilderWhitespace(value[start]))
        start++;
    while (end > start && isBuilderWhitespace(value[end - 1]))
        end--;
    return value.slice(start, end);
}
