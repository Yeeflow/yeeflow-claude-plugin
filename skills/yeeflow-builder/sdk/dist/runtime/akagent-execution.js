import { pinnedTool } from '../contracts/tool-names.js';
import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
import { isNativeHost } from '../contracts/native-host.js';
import { isAkAgentKind } from '../contracts/agent-copilot.js';
import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { AKAGENT_RESOURCE_REQUIREMENTS, validateAkAgentResources, validateOfflineAkAgentCandidate, validateAkAgentReferences, checkedAkAgentExecutionInput } from '../core/index.js';
import { encodeAkAgentCandidate, validateAkAgentCarrier } from '../adapters/index.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import pins from '../contracts/native-agent-copilot.generated.js';
import { contentHash } from './content-hash.js';
deepFreeze(pins);
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
const json = (v) => { assertJson(v); return v; };
export function validateFixedAkAgentResources(resources) {
    validateAkAgentResources(resources);
}
export function validateFixedAkAgentInput(input, kind) {
    object(input, 'input');
    object(input.target, 'target');
    validateAkAgentReferences(input.references, input.target);
    requireValue(input.references.knowledge.every(k => k.proof === 'OfflineFixture'), 'AkAgentKnowledgeProofUnconfirmed', 'references/knowledge');
    requireValue(input.kind === kind && input.target.applicationId === input.target.listSetId, 'AkAgentAdapterTargetMismatch', 'input');
}
/** Public Runtime encoding always rebuilds Core first; the Adapter codec performs representation mapping only. */
export function encodeValidatedAkAgentCandidate(candidate, agentKind) {
    validateOfflineAkAgentCandidate(candidate);
    const kind = agentKind ?? candidate.agentKind;
    validateFixedAkAgentInput(candidate.input, kind);
    validateFixedAkAgentResources(candidate.input.resources);
    const schema = pins.nativeSchemas[kind], carrier = encodeAkAgentCandidate(candidate, schema);
    return deepFreeze({ prepared: candidate, carrier, projectionIgnored: validateAkAgentCarrier(carrier, kind, schema), status: 'OfflineHardValidatedCandidateAndCodec' });
}
export const AKAGENT_EXECUTION_BINDINGS = deepFreeze({ AIAgent: 'codex-local-agent-t25-v1', Copilot: 'codex-local-copilot-t25-v1' });
export function isAkAgentBinding(binding) { return Object.values(AKAGENT_EXECUTION_BINDINGS).some(b => b === binding); }
export const akAgentObjectId = (kind) => kind === 'AIAgent' ? 'agent.definition' : 'copilot.definition';
export const akAgentSaveToolHash = sha256(pins.tools[pinnedTool('appbuilder_component_save')].declarationHash);
export const akAgentNativeFactsHash = contentHash(json(pins.nativeSchemas));
export function prepareNativeAkAgentUpdate(prepared) {
    const encoded = encodeValidatedAkAgentCandidate(prepared);
    requireValue(prepared.operation === 'Update' && 'baseline' in prepared.input, 'AkAgentUpdateBaselineRequired', 'prepared');
    const request = { applicationId: prepared.input.target.applicationId, componentType: prepared.agentKind, deleteMissing: false, detail: encoded.carrier };
    return deepFreeze({ kind: 'NativeAkAgentUpdateCandidate', agentKind: prepared.agentKind, operation: 'Update', target: structuredClone(prepared.input.target),
        baseline: structuredClone(prepared.input.baseline.carrier), request, requestHash: contentHash(json(request)),
        saveSemantics: 'Unconfirmed', formalIdentity: null, nativeSubmit: false });
}
export function akAgentExecutionArguments(value) {
    const input = checkedAkAgentExecutionInput(value), pub = input.publication;
    assertResourceReleaseIdentity(input.resourceRelease);
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    text(pub.pluginVersion, 'pluginVersion');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && isNativeHost(pub.host) && pub.environment === 'uat'
        && pub.endpoint === pins.endpoint && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0'
        && input.nativeFactsHash === akAgentNativeFactsHash, 'AkAgentExecutionPublicationMismatch', 'publication/release/facts');
    const scopes = normalizedScopes(input.allowedScopes);
    for (const [path] of AKAGENT_RESOURCE_REQUIREMENTS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    const rebuilt = prepareNativeAkAgentUpdate(input.preparation);
    requireValue(same(rebuilt, input.definition), 'AkAgentNativeCandidateMismatch', 'definition');
    return json(rebuilt.request);
}
/** Local observation only; each kind keeps its original response without issuing a formal receipt. */
export function akAgentSimulationResponse(rawResponse, kind) {
    requireValue(isAkAgentKind(kind), 'AkAgentKindInvalid', 'kind');
    assertAkAgentSecretFree(rawResponse);
    const b = object(rawResponse, 'response');
    const result = { status: 'Unknown', partialReceipts: [], error: { code: 'AkAgentIdentityReceiptUnconfirmed', paths: [], source: 'Transport', disposition: 'manual' },
        ...(typeof b.Status === 'number' || typeof b.Status === 'string' ? { actualStatus: b.Status } : {}) };
    return deepFreeze({ result, akAgentResponse: { kind: 'AkAgentSimulationResponse', agentKind: kind, rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
export function validateAkAgentResult(result) {
    requireValue(result.status !== 'Succeeded' && result.receipt === undefined && result.partialReceipts.length === 0, 'AkAgentIdentityReceiptUnconfirmed', 'result');
}
export function validateAkAgentSimulationResponse(result, response, kind) {
    requireValue(response, 'AkAgentSimulationResponseRequired', 'response');
    exact(response, ['kind', 'agentKind', 'rawResponse', 'responseHash'], [], 'response');
    const rebuilt = akAgentSimulationResponse(response.rawResponse, kind);
    requireValue(same(rebuilt.result, result) && same(rebuilt.akAgentResponse, response), 'AkAgentSimulationResponseMismatch', 'response');
}
