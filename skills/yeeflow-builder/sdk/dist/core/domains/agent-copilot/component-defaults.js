import { serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, writeNativeJsonNode } from '../../native-json-node.js';
import { AkAgentInitializationError } from './initialization.js';
function input(name, id, type) {
    return new Map([['Name', name], ['Label', name], ['Desc', name], ['Id', id], ['Type', type], ['FillType', '1']]);
}
function output(name, id, type, description) {
    return new Map([['Name', name], ['Label', name], ['Id', id], ['Type', type], ['FillType', '1'], ['Desc', description]]);
}
/** Complete original CreateDefaultInputs; these are initialization defaults, not a subtype admission gate. */
export function completeAkAgentDefaultInputs(subType) {
    if (subType === 3)
        return [input('数据过滤', 'Filters', 'text'), input('字段', 'Fields', 'text'), input('排序', 'Sorts', 'text'),
            input('页码', 'PageNumber', 'number'), input('每页记录数', 'PageSize', 'number')];
    if (subType === 5 || subType === 6)
        return [input('记录标识', 'ListDataID', 'input')];
    return subType === 11 ? [input('内容', 'Content', 'richtext')] : [];
}
/** Complete original CreateDefaultOutputs, including the null fallback supplied by its caller. */
export function completeAkAgentDefaultOutputs(subType) {
    if (subType === 3)
        return [output('数据', 'Data', 'list', 'Query retrieved items'), output('消息', 'Message', 'text', '消息'),
            output('状态码', 'Status', 'number', '状态码'), output('总数', 'TotalCount', 'number', '总数')];
    if ([4, 5, 6].includes(subType))
        return [output('Data', 'Data', 'text', 'Affected record data'),
            output('Message', 'Message', 'text', 'Result message'), output('Status', 'Status', 'number', 'Status code')];
    if ([7, 8, 10].includes(subType))
        return [output('Data', 'Data', 'text', 'Result data'), output('Status', 'Status', 'number', 'Status code')];
    return subType === 11 ? [output('File', 'FileObject', 'file', 'Generated document')] : null;
}
/** Applied before Run Agent/Workflow source reads. Input has already passed the original JsonNode materialization stage. */
export function prepareCompleteAkAgentComponentBase(input) {
    const settings = structuredClone(input);
    applyBase(settings, value => value == null, value => value);
    return settings;
}
/** Applied after Run Agent/Workflow source reads and before subtype 3–11 initialization. */
export function applyCompleteAkAgentComponentDefaults(input, subType) {
    const settings = structuredClone(input);
    applyDefaults(settings, subType, value => value == null, value => value);
    return settings;
}
const providerText = (value) => typeof value === 'string' ? value
    : value != null && !Array.isArray(value) && !(value instanceof Map) && typeof value === 'object' ? value.number : undefined;
/** Final Source response/run behavior, after all real subtype initialization has completed. */
export function finishCompleteAkAgentComponentSettings(input, agentType) {
    const settings = structuredClone(input);
    applyFinish(settings, agentType, value => value == null, value => value, providerText, value => typeof value === 'string' ? value : undefined);
    return settings;
}
function applyBase(settings, missing, text) {
    if (missing(settings.get('runType')))
        settings.set('runType', text('1'));
    if (missing(settings.get('userType')))
        settings.set('userType', text('1'));
}
function applyDefaults(settings, subType, missing, defaults) {
    if (missing(settings.get('Inputs')))
        settings.set('Inputs', defaults(completeAkAgentDefaultInputs(subType)));
    if (missing(settings.get('Outputs')))
        settings.set('Outputs', defaults(completeAkAgentDefaultOutputs(subType) ?? []));
}
function applyFinish(settings, agentType, missing, text, readText, readString) {
    if (agentType === 1) {
        if (missing(settings.get('resType')))
            settings.set('resType', text(missing(settings.get('messageToDisplay')) ? '1' : '3'));
        if (readText(settings.get('resType')) === '3') {
            const message = readString(settings.get('messageToDisplay'));
            if (message === undefined || isBuilderWhitespace(message))
                throw new AkAgentInitializationError('agent_definition_invalid', 'Component response behavior 3 requires messageToDisplay. Generate it with copilot_delegate_response and the componentId.');
        }
        else
            settings.delete('messageToDisplay');
    }
    if (readText(settings.get('runType')) === '2')
        settings.delete('Outputs');
}
const nativeMissing = (value) => value == null
    || value instanceof NativeJsonElement && value.valueKind === 'Null';
function nativeText(value) {
    if (value == null)
        return undefined;
    if (value instanceof NativeJsonElement) {
        if (value.valueKind === 'String')
            return value.getString();
        if (value.valueKind === 'Number')
            return value.getRawText();
    }
    // JsonNode.ToString writes non-string values before the comparison, preserving failures in raw children.
    writeNativeJsonNode(value);
    return undefined;
}
const nativeString = (value) => new NativeJsonElement(serializeProviderJsonNode(value));
const cloneNativeSettings = (input) => new Map([...input].map(([key, value]) => [key, cloneNativeJsonNode(value)]));
/** Native variants preserve unvisited raw child nodes instead of eagerly materializing the whole Settings tree. */
export function prepareCompleteNativeAkAgentComponentBase(input) {
    const settings = cloneNativeSettings(input);
    applyBase(settings, nativeMissing, nativeString);
    return settings;
}
export function applyCompleteNativeAkAgentComponentDefaults(input, subType) {
    const settings = cloneNativeSettings(input);
    applyDefaults(settings, subType, nativeMissing, value => new NativeJsonElement(serializeProviderJsonNode(value)));
    return settings;
}
export function finishCompleteNativeAkAgentComponentSettings(input, agentType) {
    const settings = cloneNativeSettings(input);
    applyFinish(settings, agentType, nativeMissing, nativeString, nativeText, value => value instanceof NativeJsonElement && value.valueKind === 'String' ? value.getString() : undefined);
    return settings;
}
