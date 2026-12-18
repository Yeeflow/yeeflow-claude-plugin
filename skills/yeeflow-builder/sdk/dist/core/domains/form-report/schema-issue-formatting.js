import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue } from '../../native-json-dom.js';
import { tryParseNativeCurrentCultureInt32 } from '../../native-current-culture-int32.js';
import { getNativeSchemaListDetails } from '../../json-schema-diagnostics.js';
import { describeNativeFormReportFieldSchema } from './field-schema-diagnostics.js';
function arrayAt(array, index) {
    if (index < 0 || index >= array.getArrayLength())
        throw new NativeJsonValueError('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'index')");
    let at = 0;
    for (const element of array.enumerateArray())
        if (at++ === index)
            return element;
    throw new Error('The JSON array changed during enumeration.');
}
function reportFieldIndex(path, culture) {
    const prefix = '/settings/Fields/';
    return path.startsWith(prefix) ? tryParseNativeCurrentCultureInt32(path.slice(prefix.length).split('/')[0], culture) : null;
}
function failingFieldIndexes(details, culture) {
    const indexes = new Set();
    for (const detail of details) {
        if (detail.path !== '/settings/Fields' || !Object.hasOwn(detail.errors, 'items'))
            continue;
        const message = detail.errors.items, start = message.indexOf('['), end = message.indexOf(']', start + 1);
        if (start < 0 || end < 0)
            continue;
        for (const value of message.slice(start + 1, end).split(',')) {
            const index = tryParseNativeCurrentCultureInt32(trimBuilderWhitespace(value), culture);
            if (index !== null)
                indexes.add(index);
        }
    }
    return indexes;
}
function findFilterDefinitions(node) {
    const definitions = node instanceof NativeJsonDomObject ? node.get('$defs') : null;
    if (definitions instanceof NativeJsonDomObject && definitions.containsKey('conditionCore') && definitions.containsKey('conditionGroup'))
        return definitions;
    const children = node instanceof NativeJsonDomObject ? node.values : node instanceof NativeJsonDomArray ? node : [];
    for (const child of children) {
        const found = findFilterDefinitions(child);
        if (found !== null)
            return found;
    }
    return null;
}
function filterOperatorBranches(node) {
    const result = new Map(), definitions = findFilterDefinitions(node), branches = definitions?.get('condition')?.get('oneOf');
    if (!(branches instanceof NativeJsonDomArray))
        return result;
    for (let index = 0; index < branches.count; index++) {
        const name = branches.getAt(index).get('$ref').getValue('System.String').split('/').at(-1);
        const parts = definitions.get(name)?.get('allOf')?.asArray();
        for (const part of parts ?? []) {
            const op = part?.get('properties')?.get('op'), values = op?.get('enum'), constant = op?.get('const');
            if (values instanceof NativeJsonDomArray)
                for (const value of values)
                    result.set(value.getValue('System.String'), index);
            if (constant instanceof NativeJsonDomValue)
                result.set(constant.getValue('System.String'), index);
        }
    }
    return result;
}
function filterCondition(input, path, culture) {
    const prefix = '/settings/Filters/';
    if (!path.startsWith(prefix))
        return undefined;
    const settings = input.tryGetProperty('settings'), filters = settings?.tryGetProperty('Filters');
    if (!settings || filters?.valueKind !== 'Array')
        return undefined;
    const parts = path.slice(prefix.length).split('/'), index = tryParseNativeCurrentCultureInt32(parts[0], culture);
    if (index === null || index < 0 || index >= filters.getArrayLength())
        return undefined;
    let condition = arrayAt(filters, index);
    if (parts.length > 2 && parts[1] === 'conditions') {
        const childIndex = tryParseNativeCurrentCultureInt32(parts[2], culture);
        if (childIndex !== null && condition.valueKind === 'Object') {
            const children = condition.tryGetProperty('conditions');
            if (children?.valueKind === 'Array' && childIndex >= 0 && childIndex < children.getArrayLength())
                condition = arrayAt(children, childIndex);
        }
    }
    return condition.valueKind === 'Object' ? condition : undefined;
}
function mismatchedFilterBranch(issue, input, branches, culture) {
    const condition = filterCondition(input, issue.path, culture);
    if (!condition)
        return false;
    // Evaluation paths are emitted pointers; their array-index segments contain ASCII decimal digits.
    const choices = [...issue.schemaPath.matchAll(/\/oneOf\/(?<index>[0-9]+)\//g)];
    if (!choices.length)
        return false;
    const isChild = issue.path.includes('/conditions/'), isGroup = condition.tryGetProperty('conditions') !== undefined;
    if (Number(choices[0].groups.index) !== (isChild || isGroup ? 1 : 0))
        return true;
    const op = condition.tryGetProperty('op');
    if (choices.length <= 1 || isGroup || op?.valueKind !== 'String')
        return false;
    const expected = branches.get(op.getString());
    return expected !== undefined && Number(choices[1].groups.index) !== expected;
}
function mismatchedFieldKindBranch(issue, input, culture) {
    const index = reportFieldIndex(issue.path, culture);
    if (index === null)
        return false;
    const fields = input.tryGetProperty('settings')?.tryGetProperty('Fields');
    if (fields?.valueKind !== 'Array' || index >= fields.getArrayLength())
        return false;
    const system = arrayAt(fields, index).tryGetProperty('IsSystem');
    return system?.valueKind === 'True' ? issue.schemaPath.includes('/$ref/oneOf/1/')
        : system?.valueKind === 'False' ? issue.schemaPath.includes('/$ref/oneOf/0/') : false;
}
const slashes = (value) => [...value].filter(character => character === '/').length;
function issuePriority(issue) {
    return issue.keyword === 'items' && ordinalIgnoreCaseKey(issue.message).includes(ordinalIgnoreCaseKey('failing indexes')) ? 0
        : ['const', 'type', 'enum', 'required', 'pattern', 'format'].includes(issue.keyword) ? 1
            : ['oneOf', 'allOf', 'properties'].includes(issue.keyword) ? 3 : 2;
}
/** FormReportSetDefinitionTool.FormatSchemaIssues and its complete diagnostic helper chain. */
export function formatNativeFormReportSchemaIssues(validation, input, schemaJson, snapshot, culture) {
    const details = getNativeSchemaListDetails(validation), failingIndexes = failingFieldIndexes(details, culture);
    const fieldIssues = describeNativeFormReportFieldSchema(snapshot, input, failingIndexes);
    const describedFields = new Set(fieldIssues.map(issue => reportFieldIndex(issue.path, culture) ?? -1));
    const branches = filterOperatorBranches(NativeJsonDomNode.parse(schemaJson, undefined, {}, snapshot.jsonDomHashContext)), seen = new Set(), issues = [];
    for (const detail of details) {
        if (detail.valid)
            continue;
        for (const [keyword, message] of Object.entries(detail.errors)) {
            const issue = { path: detail.path, schemaPath: detail.evaluationPath, keyword, message }, index = reportFieldIndex(issue.path, culture);
            if (issue.schemaPath.includes('/contains/') && slashes(issue.path) > 2
                || index !== null && (!failingIndexes.has(index) || describedFields.has(index))
                || mismatchedFieldKindBranch(issue, input, culture) || mismatchedFilterBranch(issue, input, branches, culture))
                continue;
            const key = JSON.stringify([issue.path, keyword, message]);
            if (seen.has(key))
                continue;
            seen.add(key);
            issues.push(issue);
        }
    }
    issues.sort((left, right) => issuePriority(left) - issuePriority(right) || slashes(right.path) - slashes(left.path));
    return [...issues.slice(0, 40), ...fieldIssues].map(issue => {
        const index = reportFieldIndex(issue.path, culture), fields = index === null ? undefined : input.tryGetProperty('settings')?.tryGetProperty('Fields');
        const field = index !== null && fields?.valueKind === 'Array' && index < fields.getArrayLength() ? arrayAt(fields, index) : undefined;
        const fieldValue = (name) => {
            const value = field?.valueKind === 'Object' ? field.tryGetProperty(name) : undefined;
            return value?.valueKind === 'String' ? value.getString() : null;
        };
        let fieldKey = fieldValue('Key');
        if (fieldKey === null) {
            const left = filterCondition(input, issue.path, culture)?.tryGetProperty('left');
            if (left?.valueKind === 'String')
                fieldKey = left.getString();
        }
        return { ...issue, fieldKey, fieldName: fieldValue('Label'), sourceType: fieldValue('Type'), controlType: fieldValue('L_Type') };
    });
}
