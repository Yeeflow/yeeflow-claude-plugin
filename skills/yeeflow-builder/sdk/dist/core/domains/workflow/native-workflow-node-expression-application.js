import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray } from '../../native-json-dom.js';
import { tryParseNativeCurrentCultureInt32 } from '../../native-current-culture-int32.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
const invalid = (message) => { throw new NativeChildRuntimeError('ArgumentException', message + " (Parameter 'path')", null, 'path'); };
/** Captures contain only ASCII digits; the existing Integer parser's sign/culture branch is unreachable. */
const arrayIndex = (digits) => tryParseNativeCurrentCultureInt32(digits, { positiveSign: '+', negativeSign: '-', hasInvariantNumberSigns: true, allowHyphenDuringParsing: false });
export function normalizeNativeWorkflowNodeExpressionSchemaPath(path) { return path.replace(/\[[0-9]+\]/g, '[]'); }
/** Full WorkflowNodesDelegateExpressionTool.ResolveOwner / ResolveSegment, including a required existing leaf property. */
export function resolveNativeWorkflowNodeExpressionOwner(properties, path) {
    const segments = path.split('.').map(trimBuilderWhitespace).filter(segment => segment.length > 0);
    if (segments.length === 0)
        invalid('Expression path must not be empty.');
    let current = properties;
    for (const segment of segments.slice(0, -1)) {
        const match = /^([A-Za-z_][A-Za-z0-9_-]*)(?:\[([0-9]+)\])?$/.exec(segment);
        const child = match !== null && current instanceof NativeJsonDomObject ? current.get(match[1]) : null;
        if (child === null)
            invalid(`Expression path '${path}' does not exist on the workflow element.`);
        if (match[2] === undefined) {
            current = child;
            continue;
        }
        const index = child instanceof NativeJsonDomArray ? arrayIndex(match[2]) : null;
        if (index === null || index < 0 || index >= child.count || child.get(index) === null)
            invalid(`Expression path '${path}' contains an invalid array index.`);
        current = child.get(index);
    }
    const leaf = /^([A-Za-z_][A-Za-z0-9_-]*)$/.exec(segments.at(-1));
    if (leaf === null || !(current instanceof NativeJsonDomObject))
        invalid(`Expression path '${path}' does not resolve to an object property.`);
    const owner = current, name = leaf[1];
    if (!owner.containsKey(name))
        invalid(`Expression path '${path}' does not exist on the workflow element.`);
    return [owner, name];
}
export function isNativeWorkflowTaskAssignmentExpressionPath(path, propertyPattern) {
    return new RegExp('^(?:usertaskassignment\\[[0-9]+\\]|notifyrules\\[[0-9]+\\]\\.to\\[[0-9]+\\])\\.(' + propertyPattern + ')$').test(path);
}
/** Full title normalization over the existing shared .NET regex engine. No HTML parsing or model-generated title callback. */
export function formatNativeWorkflowTaskAssignmentTitle(assignment, value, regexServices, originalRegexTimeoutMilliseconds) {
    const type = assignment.get('type')?.getValue('System.String'), method = assignment.get('method')?.getValue('System.String');
    if (type === 'user')
        return `User: ${value ?? ''}`;
    let title = trimBuilderWhitespace(assignment.get('title')?.getValue('System.String') ?? '');
    // The shared Schema matcher selects the native Unicode mode when a category is present.
    // This class is exactly the default .NET Regex \\s set, not ECMAScript whitespace.
    const space = '[\\p{Zs}\\u0009-\\u000D\\u0085\\u2028\\u2029]';
    const pattern = '(?i:' + space + '+By' + space + '+(?:department|location)' + space + '+.*$)';
    const match = new NativeRegexMatcher(pattern, regexServices, originalRegexTimeoutMilliseconds).match(title);
    if (match.success)
        title = title.slice(0, match.index) + title.slice(match.index + match.length);
    if (ordinalIgnoreCaseKey(title.slice(0, 'Job position: '.length)) !== ordinalIgnoreCaseKey('Job position: '))
        title = 'Job position: ' + title;
    return method === 'positionorg' || method === 'positionorgexpr' ? `${title} By department ${value ?? ''}`
        : method === 'positionloc' || method === 'positionlocexpr' ? `${title} By location ${value ?? ''}` : title;
}
