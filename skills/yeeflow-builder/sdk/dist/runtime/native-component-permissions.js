import { permissionToolNames } from '../contracts/permission-tool-names.js';
import { isMcpPermissionDenied, parseMcpBody } from '../adapters/index.js';
import { assertJson, canonicalJson, deepFreeze, exact, requireValue } from '../contracts/values.js';
import { scanNativeJson } from '../contracts/provider-json.js';
import pins from '../contracts/native-permission-tools.generated.js';
import { normalizePermissionConfiguration, permissionPrincipalKey, prepareComponentPermissionChanges, resolveComponentPermissionToolTarget, validateComponentPermissionSnapshot, validatePermissionPreparationContext, deserializePermissionJson, serializePermissionJson } from '../core/index.js';
import { contentHash } from './content-hash.js';
import { decodePermissionApply } from './receipts.js';
export const nativeComponentPermissionTools = deepFreeze({
    ...pins,
    get: { ...pins.get, name: permissionToolNames.get },
    apply: { ...pins.apply, name: permissionToolNames.apply }
});
const same = (a, b) => {
    assertJson(a);
    assertJson(b);
    return canonicalJson(a) === canonicalJson(b);
};
const json = (value) => { assertJson(value); return value; };
const toolHash = contentHash(pins);
/** The registered tools are identified by name. The codec validates request and response data. */
export function validateNativeComponentPermissionTools(observed) {
    requireValue(observed.get?.name === permissionToolNames.get && observed.apply?.name === permissionToolNames.apply, 'PermissionToolDeclarationChanged', 'tools');
}
function argumentsFor(target) {
    return { applicationId: target.ListSetID, component: target.Component, componentId: target.ID,
        ...(target.ParentListID == null ? {} : { parentListId: target.ParentListID }) };
}
/** Retain text when available, so duplicate members and numeric token spelling reach the original DTO reader. */
function permissionResponseJson(response) {
    requireValue(response.isError === undefined || response.isError === false, 'McpIsError', 'isError');
    const texts = response.content?.filter(part => part.type === 'text') ?? [];
    if (response.structuredContent === undefined) {
        requireValue(texts.length === 1 && typeof texts[0]?.text === 'string', 'InvalidMcpContent', 'content');
        return texts[0].text; // The shared DTO lexer, rather than JSON.parse, validates the original tokens.
    }
    const body = parseMcpBody(response); // Retain the existing mixed-carrier conflict guard.
    return texts[0]?.text ?? JSON.stringify(body);
}
/** MCP object members are unordered. Move only the discriminator for the strict DTO reader. */
function permissionSnapshotJson(text) {
    let inConfiguration = false, configurations = 0;
    const members = [];
    scanNativeJson(text, token => {
        if (token.depth === 1 && token.type === 'PropertyName') {
            inConfiguration = String(token.value).toLowerCase() === 'configuration';
            if (inConfiguration)
                configurations++;
        }
        if (inConfiguration && token.depth === 2)
            members.push(token);
    });
    const tags = members.filter(token => token.type === 'PropertyName' && token.value === 'Type');
    if (configurations !== 1 || tags.length !== 1)
        return text;
    const tag = tags[0], index = members.indexOf(tag), first = members[0];
    const tagValue = members[index + 1];
    if (index === 0 || first.type !== 'PropertyName' || tagValue?.type !== 'String')
        return text;
    // Preserve other tokens, including duplicate names and the exact spelling of numeric values.
    return text.slice(0, first.start) + text.slice(tag.start, tagValue.end) + ','
        + text.slice(first.start, members[index - 1].end) + text.slice(tagValue.end);
}
function permissionDto(value, type, options) {
    assertJson(value);
    return deserializePermissionJson(JSON.stringify(value), type, options);
}
/** This transport projection follows the Source wire options after full DTO conversion. Domain rules run next. */
function permissionWire(value, type) {
    return JSON.parse(serializePermissionJson(value, type, 'wire'));
}
function permissionSnapshot(response) {
    const dto = deserializePermissionJson(permissionSnapshotJson(permissionResponseJson(response)), 'ComponentPermissionSnapshot', 'web');
    return permissionWire(dto, 'ComponentPermissionSnapshot');
}
function normalizedPermissionInput(value) {
    return { ...value,
        scope: permissionWire(permissionDto(value.scope, 'ApplicationRef', 'default'), 'ApplicationRef'),
        target: permissionWire(permissionDto(value.target, 'ComponentPermissionToolTarget', 'tool'), 'ComponentPermissionToolTarget'),
        changes: permissionWire(permissionDto(value.changes, 'ComponentPermissionChanges', 'tool'), 'ComponentPermissionChanges') };
}
export function nativeComponentPermissionRead(scope, target, task, metadata) {
    assertJson({ scope, target, task, ...(metadata ? { metadata } : {}) });
    validatePermissionPreparationContext(task, false);
    const resolved = resolveComponentPermissionToolTarget(scope, target, metadata);
    return deepFreeze({ toolName: permissionToolNames.get, arguments: argumentsFor(resolved), target: resolved, toolHash });
}
/** Entire memberships are merged by the original Core rules before representation conversion. No host call occurs. */
export function prepareNativeComponentPermissions(value, allowApprovedPlan = false) {
    assertJson(value);
    exact(value, ['scope', 'target', 'changes', 'baseline', 'context'], ['metadata'], 'input');
    const input = deepFreeze(normalizedPermissionInput(deepFreeze(structuredClone(value))));
    validatePermissionPreparationContext(input.context, true);
    requireValue(!('source' in input.context) || allowApprovedPlan, 'PermissionObjectPlanBindingRequired', 'context');
    const requested = resolveComponentPermissionToolTarget(input.scope, input.target, input.metadata);
    const baseline = permissionSnapshot(input.baseline);
    validateComponentPermissionSnapshot(requested, baseline);
    const target = structuredClone(baseline.Target), configuration = prepareComponentPermissionChanges(baseline, input.changes);
    // A Copilot deployment may resolve another authorized application. Its actual target owns application groups.
    const material = { formatVersion: 'native-component-permissions-2.0', input, target, baseline,
        configuration, arguments: { ...argumentsFor(target), configuration }, toolHash };
    return deepFreeze({ ...material, contentHash: contentHash(json(material)) });
}
/** Rebuild from the retained original read/intent and compare every member before handing data to a caller. */
export function restoreNativeComponentPermissions(value, allowApprovedPlan = false) {
    assertJson(value);
    exact(value, ['formatVersion', 'input', 'target', 'baseline', 'configuration', 'arguments', 'toolHash', 'contentHash'], [], 'prepared');
    requireValue(value.formatVersion === 'native-component-permissions-2.0', 'PermissionPreparedRequestChanged', 'formatVersion');
    const expected = prepareNativeComponentPermissions(value.input, allowApprovedPlan);
    requireValue(same(expected, value), 'PermissionPreparedRequestChanged', 'prepared');
    return expected;
}
/** Malformed responses after an attempted write remain unknown; no automatic retry or write is exposed here. */
export function observeNativeComponentPermissions(prepared, response, allowApprovedPlan = false) {
    restoreNativeComponentPermissions(prepared, allowApprovedPlan);
    json(response);
    const rawResponse = deepFreeze(structuredClone(response));
    let body;
    try {
        const readable = { ...rawResponse, isError: false };
        deserializePermissionJson(permissionResponseJson(readable), 'ApplyComponentPermissionsResult', 'default');
        body = parseMcpBody(readable);
    }
    catch {
        body = null;
    }
    const result = isMcpPermissionDenied(rawResponse) ? {
        status: 'Failed', partialReceipts: [], error: { code: 'PermissionDenied', paths: [], source: 'Host', disposition: 'none' },
    } : decodePermissionApply(body, rawResponse.isError === true);
    return deepFreeze({ result, rawResponse, readbackRequired: result.status === 'Unknown', automaticReplay: false });
}
function comparablePermissionConfiguration(configuration) {
    const normalized = normalizePermissionConfiguration(configuration);
    if (normalized.Type !== 'ListRoles' || !normalized.DirectGrants)
        return normalized;
    // List grants are membership by principal. The service can return the same grants in a different order.
    return { ...normalized, DirectGrants: [...normalized.DirectGrants].sort((a, b) => permissionPrincipalKey(a.Principal).localeCompare(permissionPrincipalKey(b.Principal))) };
}
/** A fresh read must keep the actual target. A difference remains visible and never triggers another write. */
export function compareNativeComponentPermissionReadback(prepared, response, allowApprovedPlan = false) {
    const expected = restoreNativeComponentPermissions(prepared, allowApprovedPlan);
    return comparePermissionSnapshot(expected.target, expected.configuration, response);
}
export function comparePermissionSnapshot(target, configuration, response) {
    const rawResponse = deepFreeze(structuredClone(response));
    const observed = permissionSnapshot(rawResponse);
    validateComponentPermissionSnapshot(target, observed, false);
    return deepFreeze({ matched: same(comparablePermissionConfiguration(observed.Configuration), comparablePermissionConfiguration(configuration)),
        target, expected: configuration, observed, rawResponse, automaticReplay: false });
}
