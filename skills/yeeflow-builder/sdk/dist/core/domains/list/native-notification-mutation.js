import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson, deserializeNativeJson } from '../../native-json-serializer.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
import { nativeListRemindRuleInfoJsonType } from './native-definition.js';
const conditionPath = /^rules\.conditions\.data\[(?:[0-9]+)\](?:\.conditions\[(?:[0-9]+)\])*\.(left|right)$/;
export function normalizeNativeNotificationExpressionPath(path) {
    if (path === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const value = trimBuilderWhitespace(path);
    if (value === 'subject' || value === 'content' || conditionPath.test(value))
        return value;
    throw new NativeChildRuntimeError('ArgumentException', "path must be subject, content, or a rules.conditions.data[N](.conditions[N])*.left/right path. (Parameter 'path')", null, 'path');
}
/** Full Reminder clone, through the sole complete owning metadata and original default options. */
export function cloneNativeListReminder(source) {
    const value = deserializeNativeJson(serializeNativeJson(source, nativeListRemindRuleInfoJsonType, 'default'), nativeListRemindRuleInfoJsonType, 'default');
    if (value !== null)
        value.AdditionalProperties ??= new Map();
    return value;
}
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Full original continuation Apply; the delegated Html is stored as text after the String artifact codec has decoded it. */
export function applyNativeNotificationExpression(notification, path, html, serialization, hashContext, regexServices, originalRegexTimeoutMilliseconds) {
    const updated = cloneNativeListReminder(notification);
    if (updated === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    if (path === 'subject') {
        updated.Subject = html;
        return updated;
    }
    if (path === 'content') {
        updated.Content = html;
        return updated;
    }
    const root = NativeJsonDomNode.parse(notification.Rules.getRawText(), undefined, {}, hashContext);
    if (root === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const object = root.asObject();
    if (path === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'input')", null, 'input');
    // Native Regex.Matches uses Unicode Nd; normalization's accepted concrete paths use ASCII digits.
    const matcher = new NativeRegexMatcher('\\[(\\p{Nd}+)\\]', regexServices, originalRegexTimeoutMilliseconds), indices = [];
    let rows = object.get('Conditions')?.get('Data')?.asArray() ?? invalid('Reminder Rules.Conditions.Data is missing.'), row = null;
    for (let offset = 0; offset <= path.length;) {
        const match = matcher.match(path.slice(offset));
        if (!match.success)
            break;
        indices.push(match.groups.find(group => group.number === 1).value);
        offset += match.index + match.length;
    }
    for (const [depth, digits] of indices.entries()) {
        if (!/^[0-9]+$/.test(digits))
            throw new NativeChildRuntimeError('FormatException', `The input string '${digits}' was not in a correct format.`);
        const number = BigInt(digits);
        if (number > 2147483647n)
            throw new NativeChildRuntimeError('OverflowException', 'Value was either too large or too small for an Int32.');
        row = rows.get(Number(number))?.asObject() ?? invalid('Reminder condition path does not identify a condition row.');
        if (depth < indices.length - 1)
            rows = row.get('conditions')?.asArray() ?? invalid('Reminder condition path does not identify nested conditions.');
    }
    const property = conditionPath.exec(path)?.[1] ?? '';
    if (row === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    row.set(property, NativeJsonDomValue.create(html, nativeJsonDomTypes.string, undefined, hashContext));
    updated.Rules = serialization.SerializeDefaultNodeToElement(object);
    return updated;
}
