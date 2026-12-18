import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { akAgentSaveContractHash } from '../contracts/akagent-save.generated.js';
import pins from '../contracts/native-agent-copilot.generated.js';
import { prepareAkAgentNativeDomain, checkedAkAgentNativeSaveInput } from '../core/index.js';
import { encodeAkAgentCandidate, akAgentDefinitionFromCarrier, decodeAkAgentCarrier, validateAkAgentCarrier, parseMcpBody } from '../adapters/index.js';
import { validateFixedAkAgentInput, validateFixedAkAgentResources, akAgentNativeFactsHash, AKAGENT_EXECUTION_BINDINGS, akAgentExecutionArguments } from './akagent-execution.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { contentHash } from './content-hash.js';
deepFreeze(pins);
export { akAgentSaveContractHash };
const json = (v) => { assertJson(v); return v; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
export const AKAGENT_SAVE_BINDINGS = deepFreeze({ AIAgent: 'codex-native-agent-t25-save-v1', Copilot: 'codex-native-copilot-t25-save-v1' });
export const isAkAgentSaveBinding = (binding) => Object.values(AKAGENT_SAVE_BINDINGS).some(b => b === binding);
export const akAgentExecutionBinding = (input) => isNativeAkAgentSaveInput(input) ? AKAGENT_SAVE_BINDINGS[input.objectKind] : AKAGENT_EXECUTION_BINDINGS[input.objectKind];
export const anyAkAgentExecutionArguments = (input) => isNativeAkAgentSaveInput(input) ? akAgentSaveExecutionArguments(input) : akAgentExecutionArguments(input);
export function isNativeAkAgentSaveInput(v) {
    return !!v && ['AIAgent', 'Copilot'].includes(v.objectKind) && 'definition' in v
        && v.definition?.kind === 'NativeAkAgentSaveCandidate';
}
export function prepareAkAgentSave(p, resources) {
    requireValue(!(p.kind === 'AkAgentSaveCreate' && p.create.kind === 'Copilot' && p.create.modelSelection), 'AkAgentModelUseScopedDefinition', 'modelSelection');
    const domain = prepareAkAgentNativeDomain(p, resources), base = domain.base, t = base.input.target, kind = base.agentKind;
    validateFixedAkAgentInput(base.input, kind);
    validateFixedAkAgentResources(resources);
    requireValue(base.input.references.knowledge.length === 0 && base.input.references.lists.every(list => list.proof === 'McpListMetadata'), 'AkAgentNativeBindingOutsideScope', 'references');
    if (p.kind === 'AkAgentSaveCreate')
        requireValue(p.create.bindings.every(binding => binding.kind === 'QueryItems')
            && domain.definition.Components.every(component => component.Type === 2 && component.SubType === 3), 'AkAgentNativeBindingOutsideScope', 'bindings');
    else {
        requireValue(p.update.edits.every(edit => !['AddVariable', 'Suggestions', 'Capabilities', 'AddQueryItems', 'ConfigureQueryItems'].includes(edit.kind)), 'AkAgentNativeBindingOutsideScope', 'edits');
        requireValue(same(base.definition.Components, p.update.baseline.definition.Components), 'AkAgentNativeComponentInitializationRequired', 'components');
    }
    const schema = pins.nativeSchemas[kind];
    let detail = structuredClone(encodeAkAgentCandidate(base, schema));
    if (p.kind === 'AkAgentSaveCreate') {
        const alloc = p.allocation, list = p.components, contract = p.contract;
        const ids = [t.agentId, ...domain.definition.Components.map(c => c.ID)], returned = parseMcpBody({ content: alloc.content ?? [] });
        requireValue(ids.every(id => id.length >= 16) && new Set(ids).size === ids.length && alloc.isError !== true
            && same(returned, ids) && same(alloc.structuredContent, { result: ids }), 'AkAgentSaveAllocationMismatch', 'allocation');
        const b = object(parseMcpBody(list), 'components'), shape = object(parseMcpBody(contract), 'contract');
        requireValue(list.isError !== true && b.Status === 0 && Array.isArray(b.Data) && typeof b.TotalCount === 'number'
            && b.TotalCount === b.Data.length && !b.Data.some(e => object(e, 'entry').ID === t.agentId
            || String(object(e, 'entry').Name).trim().toLowerCase() === base.definition.Name.trim().toLowerCase()), 'AkAgentSaveAlreadyExists', 'components');
        requireValue(contract.isError !== true && shape.Type === kind && shape.PayloadProperty === 'detail' && shape.PayloadType === 'AppAgentInfo', 'AkAgentSaveContractMismatch', 'contract');
    }
    else {
        requireValue(p.update.baseline.proof === 'McpOwnBaseline', 'AkAgentSaveNativeBaselineRequired', 'baseline');
        const raw = p.baselineRead, b = object(parseMcpBody(raw), 'baselineRead');
        requireValue(raw.isError !== true && b.Status === 0 && same(decodeAkAgentCarrier(b.Data, kind, schema), p.update.baseline.carrier), 'AkAgentSaveBaselineReadMismatch', 'baselineRead');
        requireValue(base.diff.length > 0, 'AkAgentSaveUpdateUnchanged', 'edits');
        if (p.activateQueryItems) {
            detail.Status = 'Enabled';
            detail.Components[0].Status = 'Enabled';
        }
    }
    validateAkAgentCarrier(detail, kind, schema);
    requireValue(same(akAgentDefinitionFromCarrier(detail, kind, schema), domain.definition), 'AkAgentSaveMappingLoss', 'carrier');
    const request = { applicationId: t.applicationId, componentType: kind, deleteMissing: false, detail };
    return deepFreeze({ kind: 'NativeAkAgentSaveCandidate', agentKind: kind, operation: base.operation, target: structuredClone(t),
        construction: structuredClone(p), domain, request, requestHash: contentHash(json(request)), saveContractHash: akAgentSaveContractHash, nativeSubmit: true });
}
export function akAgentSaveExecutionArguments(value) {
    const input = checkedAkAgentNativeSaveInput(value), pub = input.publication;
    assertResourceReleaseIdentity(input.resourceRelease);
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    text(pub.pluginVersion, 'pluginVersion');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && isNativeHost(pub.host) && pub.environment === 'uat'
        && pub.endpoint === pins.endpoint && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0' && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999
        && input.nativeFactsHash === akAgentNativeFactsHash, 'AkAgentSavePublicationMismatch', 'publication/release');
    const scopes = normalizedScopes(input.allowedScopes);
    for (const r of input.resources)
        requireValue(scopeAllows(r.relativePath, scopes), 'ResourceScopeDenied', r.relativePath);
    const rebuilt = prepareAkAgentSave(input.definition.construction, input.resources);
    requireValue(same(rebuilt, input.definition), 'AkAgentSaveCandidateMismatch', 'candidate');
    return json(rebuilt.request);
}
export function akAgentSaveResponse(input, requestHash, rawResponse) {
    akAgentSaveExecutionArguments(input);
    const result = { status: 'Unknown', partialReceipts: [], error: { code: 'AkAgentSaveNotConfirmed', paths: [], source: 'Transport', disposition: 'manual' } };
    try {
        const raw = rawResponse, b = object(parseMcpBody(raw), 'response');
        if (typeof b.Status === 'number' || typeof b.Status === 'string')
            result.actualStatus = b.Status;
        exact(b, ['Status', 'Data'], ['Message', 'TotalCount'], 'response');
        if (raw.isError !== true && b.Status === 0 && b.Data === true) {
            result.status = 'Succeeded';
            delete result.error;
            const t = input.target;
            result.receipt = { kind: 'AkAgentSaveAcknowledgement', source: 'CompletedAkAgentSaveAndPreservedRequest', agentKind: t.kind,
                applicationId: int64(t.applicationId), listSetId: int64(t.listSetId), appId: t.appId, workspaceId: t.workspaceId, agentId: int64(t.agentId),
                componentIds: input.definition.request.detail.Components.map(c => int64(c.ID)), requestHash: sha256(requestHash),
                responseHash: contentHash(rawResponse), saveContractHash: akAgentSaveContractHash };
        }
    }
    catch { /* Keep the arrived response; Unknown never permits replay. */ }
    return deepFreeze({ result, akAgentSaveResponse: { kind: 'AkAgentSaveResponse', agentKind: input.objectKind,
            rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
export function validateAkAgentSaveResult(input, requestHash, result) {
    akAgentSaveExecutionArguments(input);
    const r = result.receipt, t = input.target;
    requireValue(result.partialReceipts.length === 0 && (!r || r.kind === 'AkAgentSaveAcknowledgement'), 'AkAgentSaveReceiptMismatch', 'receipt');
    if (r?.kind === 'AkAgentSaveAcknowledgement')
        requireValue(r.source === 'CompletedAkAgentSaveAndPreservedRequest' && r.agentKind === input.objectKind
            && r.applicationId === t.applicationId && r.listSetId === t.listSetId && r.appId === t.appId && r.workspaceId === t.workspaceId && r.agentId === t.agentId
            && same(r.componentIds, input.definition.request.detail.Components.map(c => c.ID)) && r.requestHash === requestHash && r.saveContractHash === akAgentSaveContractHash, 'AkAgentSaveReceiptMismatch', 'receipt');
    requireValue(result.status !== 'Succeeded' || result.actualStatus === 0 && r?.kind === 'AkAgentSaveAcknowledgement', 'AkAgentSaveReceiptRequired', 'result');
}
export function validateAkAgentSaveResponse(input, requestHash, result, response) {
    requireValue(response, 'AkAgentSaveResponseRequired', 'response');
    exact(response, ['kind', 'agentKind', 'rawResponse', 'responseHash'], [], 'response');
    const rebuilt = akAgentSaveResponse(input, requestHash, response.rawResponse);
    requireValue(same(rebuilt.result, result) && same(rebuilt.akAgentSaveResponse, response), 'AkAgentSaveResponseMismatch', 'response');
    validateAkAgentSaveResult(input, requestHash, result);
}
function preserved(actual, expected, path = '') {
    if (same(actual, expected))
        return;
    requireValue(actual !== null && expected !== null && typeof actual === 'object' && typeof expected === 'object' && Array.isArray(actual) === Array.isArray(expected), 'AkAgentSavedBaselineChanged', path);
    if (Array.isArray(expected))
        requireValue(actual.length === expected.length, 'AkAgentSavedBaselineChanged', path);
    for (const [key, v] of Object.entries(expected)) {
        requireValue(Object.hasOwn(actual, key), 'AkAgentSavedBaselineChanged', path + '/' + key);
        preserved(actual[key], v, path + '/' + key);
    }
}
export function validateAkAgentSaveParent(input, own, baseline) {
    if (input.operation === 'Create')
        return;
    const p = input.definition.construction;
    requireValue(p.kind === 'AkAgentSaveUpdate', 'AkAgentSaveOwnCreateRequired', 'construction');
    const check = (saved, ref, operation) => {
        exact(ref, ['stepKey', 'attempt', 'requestHash'], [], 'savedStep');
        requireValue(saved && saved.definition.operation === operation && saved.definition.objectKind === input.objectKind && saved.definition.stepKey === ref.stepKey
            && saved.attempt === ref.attempt && saved.requestHash === ref.requestHash && same(saved.definition.target, input.target)
            && same(saved.confirmedIds, [input.target.agentId, ...input.definition.request.detail.Components.map(c => c.ID)]), 'AkAgentSaveOwnParentMismatch', 'parent');
    };
    check(own, p.confirmedCreate, 'Create');
    if (p.baselineParent)
        check(baseline, p.baselineParent, 'Update');
    const prior = (p.baselineParent ? baseline : own).sourceSchema;
    requireValue(prior.kind === 'NativeAkAgentSaveCandidate' && prior.saveContractHash === akAgentSaveContractHash, 'AkAgentSaveOwnParentMismatch', 'prior');
    const expected = akAgentDefinitionFromCarrier(prior.request.detail, input.objectKind, pins.nativeSchemas[input.objectKind]);
    preserved(p.update.baseline.definition, expected);
}
