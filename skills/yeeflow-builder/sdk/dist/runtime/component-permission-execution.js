import { product } from '../contracts/product-profile.js';
import permissionTools from '../contracts/native-permission-tools.generated.js';
import { assertJson, canonicalJson, deepFreeze, exact, requireValue, sha256, text } from '../contracts/values.js';
import { checkedComponentPermissionExecutionInput } from '../core/index.js';
import { validateNativeComponentPermissionTools, nativeComponentPermissionRead, restoreNativeComponentPermissions, observeNativeComponentPermissions, compareNativeComponentPermissionReadback } from './native-component-permissions.js';
import { contentHash } from './content-hash.js';
export const COMPONENT_PERMISSION_BINDING = 'native-component-permissions-v1';
export const componentPermissionToolHash = contentHash(permissionTools);
const json = (v) => { assertJson(v); return v; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
export function isComponentPermissionInput(input) { return input?.objectKind === 'ComponentPermissions'; }
export function componentPermissionExecutionArguments(value) {
    const input = checkedComponentPermissionExecutionInput(value);
    validateNativeComponentPermissionTools(input.declarations);
    const p = restoreNativeComponentPermissions(input.definition, true), pub = input.publication;
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    text(pub.pluginVersion, 'pluginVersion');
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && pub.environment === 'uat' && pub.endpoint === product.endpoints.uat
        && ['codex', 'claude', 'workbuddy', 'product'].includes(pub.host) && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0'
        && pub.parameters.appId === p.input.scope.AppID && p.toolHash === componentPermissionToolHash, 'PermissionPublicationMismatch', 'publication');
    return json(p.arguments);
}
export function componentPermissionResponse(input, requestHash, rawResponse, source = 'Apply', readActionHash) {
    componentPermissionExecutionArguments(input);
    sha256(requestHash);
    assertJson(rawResponse);
    let result;
    if (source === 'Apply')
        result = structuredClone(observeNativeComponentPermissions(input.definition, rawResponse, true).result);
    else {
        sha256(readActionHash, 'readActionHash');
        result = { status: 'Unknown', partialReceipts: [], error: { code: 'PermissionReadbackUnconfirmed', paths: [], source: 'Host', disposition: 'manual' } };
        try {
            if (compareNativeComponentPermissionReadback(input.definition, rawResponse, true).matched)
                result = { status: 'Succeeded', partialReceipts: [], actualStatus: 'Applied', receipt: { kind: 'Applied' } };
        }
        catch { /* A malformed or different fresh read never proves NoWrite or triggers a write. */ }
    }
    const responseHash = contentHash(rawResponse);
    if (result.status === 'Succeeded')
        result.receipt = { kind: 'ComponentPermissionAcknowledgement', source: source === 'Apply' ? 'AppliedResponse' : 'VerifiedReadback', target: structuredClone(input.target), requestHash, responseHash, toolHash: componentPermissionToolHash };
    const permissionResponse = { kind: 'ComponentPermissionResponse', source, rawResponse: structuredClone(rawResponse), responseHash, ...(source === 'Readback' ? { readActionHash: readActionHash } : {}) };
    return deepFreeze({ result, permissionResponse });
}
export function validateComponentPermissionResult(input, requestHash, result) {
    componentPermissionExecutionArguments(input);
    requireValue(result.partialReceipts.length === 0 && (!result.receipt || result.receipt.kind === 'ComponentPermissionAcknowledgement'), 'PermissionReceiptMismatch', 'receipt');
    if (result.receipt?.kind === 'ComponentPermissionAcknowledgement') {
        const r = result.receipt;
        requireValue(same(r.target, input.target) && r.requestHash === requestHash && r.toolHash === componentPermissionToolHash && ['AppliedResponse', 'VerifiedReadback'].includes(r.source), 'PermissionReceiptMismatch', 'receipt');
    }
    requireValue(result.status !== 'Succeeded' || result.actualStatus === 'Applied' && result.receipt?.kind === 'ComponentPermissionAcknowledgement', 'PermissionReceiptRequired', 'result');
}
export function validateComponentPermissionResponse(input, requestHash, result, response, readActionHash) {
    requireValue(response, 'PermissionResponseRequired', 'response');
    exact(response, ['kind', 'source', 'rawResponse', 'responseHash'], ['readActionHash'], 'response');
    requireValue(response.kind === 'ComponentPermissionResponse' && ['Apply', 'Readback'].includes(response.source), 'PermissionResponseMismatch', 'response');
    requireValue(response.source === 'Readback' ? response.readActionHash === readActionHash && readActionHash !== undefined : response.readActionHash === undefined, 'PermissionReadbackActionMismatch', 'response');
    const rebuilt = componentPermissionResponse(input, requestHash, response.rawResponse, response.source, response.readActionHash);
    requireValue(same(result, rebuilt.result) && same(response, rebuilt.permissionResponse), 'PermissionResponseMismatch', 'response');
    validateComponentPermissionResult(input, requestHash, result);
}
export function componentPermissionReadbackCall(input) {
    componentPermissionExecutionArguments(input);
    const target = input.definition.target;
    return nativeComponentPermissionRead({ AppID: target.AppID, ListSetID: target.ListSetID }, { Component: target.Component, ID: target.ID, ...(target.ParentListID == null ? {} : { ParentListID: target.ParentListID }) }, input.definition.input.context);
}
export function validatePermissionReadbackAction(input, requestHash, action) {
    const call = componentPermissionReadbackCall(input), pub = input.publication;
    requireValue(action.kind === 'Read' && same(action.target, input.target) && same(action.binding, { environment: pub.environment, host: pub.host, objectId: 'component.permissions', operation: 'read', toolName: call.toolName, contractHash: componentPermissionToolHash, adapterBinding: COMPONENT_PERMISSION_BINDING })
        && action.artifactHash === requestHash && action.payloadHash === contentHash(json(call.arguments)) && action.snapshots.length === 0, 'PermissionReadbackActionMismatch', 'action');
}
