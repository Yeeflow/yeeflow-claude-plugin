/** .NET 8 Char.IsWhiteSpace, used by Source string.IsNullOrWhiteSpace/Trim. */
const whitespace = '[\\u0009-\\u000d\\u0020\\u0085\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]';
const blank = new RegExp(`^${whitespace}*$`), trim = new RegExp(`^${whitespace}+|${whitespace}+$`, 'g');
export function permissionBlank(value) { return value == null || blank.test(value); }
export function permissionTrim(value) { return value.replace(trim, ''); }
