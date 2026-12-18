import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import { parseMcpBody } from '../adapters/index.js';
import { cliReleaseRoot, contentHash, NativeAgentRunStore } from '../runtime/index.js';
import pins from '../contracts/native-agent-copilot.generated.js';
export const AGENT_RUNTIME_COMMANDS = Object.freeze({ prepare: 'agent runtime-prepare', claim: 'agent runtime-claim',
    accept: 'agent runtime-accept', status: 'agent runtime-status' });
export const AGENT_RUNTIME_COMMAND_INPUTS = Object.freeze({
    [AGENT_RUNTIME_COMMANDS.prepare]: ['identity', 'scope', 'stepKey', 'attempt', 'agentID', 'request', 'publishedListRead', 'agentRead'],
    [AGENT_RUNTIME_COMMANDS.claim]: ['identity', 'stepKey', 'requestHash'],
    [AGENT_RUNTIME_COMMANDS.accept]: ['identity', 'stepKey', 'requestHash', 'response'],
    [AGENT_RUNTIME_COMMANDS.status]: ['identity', 'stepKey', 'requestHash'],
});
export function assertAgentRunPublication(release) {
    requireValue(release?.environment === 'uat' && isNativeHost(release.host)
        && release.capabilities?.agentRuntime?.available === true
        && release.hostActions?.some(action => action.id === 'AIAgent/Run' && action.toolName === 'agents_run'
            && action.path.prepare.includes(AGENT_RUNTIME_COMMANDS.prepare)
            && action.path.claim === AGENT_RUNTIME_COMMANDS.claim && action.path.accept === AGENT_RUNTIME_COMMANDS.accept), 'AgentRunPublicationRequired', 'release');
    cliReleaseRoot(release);
}
function mcp(value, path) { return object(value, path); }
function checkPublishedMember(scope, agentID, raw) {
    const evidence = object(raw, 'publishedListRead');
    exact(evidence, ['toolName', 'arguments', 'response'], [], 'publishedListRead');
    requireValue(evidence.toolName === 'agents_list', 'AgentRunPublishedListToolMismatch', 'publishedListRead.toolName');
    const args = object(evidence.arguments, 'publishedListRead.arguments');
    exact(args, ['listID', 'listScope'], ['pageIndex', 'pageSize'], 'publishedListRead.arguments');
    requireValue(args.listID === scope.applicationId && args.listScope === (scope.appId === 30 ? 'Settings' : 'Flowcraft'), 'AgentRunApplicationMembershipScopeMismatch', 'publishedListRead.arguments');
    requireValue(args.pageIndex === undefined || Number.isSafeInteger(args.pageIndex) && args.pageIndex > 0, 'AgentRunPublishedListArgumentsInvalid', 'publishedListRead.arguments.pageIndex');
    requireValue(args.pageSize === undefined || Number.isSafeInteger(args.pageSize) && args.pageSize > 0 && args.pageSize <= 1000, 'AgentRunPublishedListArgumentsInvalid', 'publishedListRead.arguments.pageSize');
    const response = mcp(evidence.response, 'publishedListRead.response');
    const body = object(parseMcpBody(response), 'agents_list');
    requireValue(body.Status === 0 && Array.isArray(body.Data), 'AgentRunApplicationMembershipUnconfirmed', 'publishedListResponse');
    const members = body.Data.map((value, index) => object(value, `agents_list.Data[${index}]`));
    requireValue(members.some(member => String(member.Id) === agentID), 'AgentRunApplicationMembershipUnconfirmed', 'agentID');
    assertJson({ arguments: args, body });
    requireValue(scope.appId === 30 || scope.appId === 41, 'AgentRunScopeMismatch', 'scope.appId');
    return { arguments: args, body: body };
}
function checkAgentRead(agentID, raw) {
    const evidence = object(raw, 'agentRead');
    exact(evidence, ['toolName', 'arguments', 'response'], [], 'agentRead');
    requireValue(evidence.toolName === 'agents_get', 'AgentRunGetToolMismatch', 'agentRead.toolName');
    const args = object(evidence.arguments, 'agentRead.arguments');
    exact(args, ['agentID'], [], 'agentRead.arguments');
    requireValue(args.agentID === agentID, 'AgentRunGetArgumentMismatch', 'agentRead.arguments.agentID');
    const body = object(parseMcpBody(mcp(evidence.response, 'agentRead.response')), 'agents_get');
    requireValue(body.Status === 0, 'AgentRunPublishedContractReadFailed', 'agentRead.response');
    const detail = object(body.Data, 'agents_get.Data');
    requireValue(String(detail.Id) === agentID && detail.InputVariables !== undefined && detail.InputVariables !== null, 'AgentRunPublishedContractMismatch', 'agentRead.response.Data');
    assertJson({ arguments: args, detail });
    return { detail, material: { arguments: args, detail: detail } };
}
function variableType(value, path) {
    requireValue(['text', 'number', 'boolean', 'date', 'img', 'file', 'richtext'].includes(value), 'AgentRunInputContractUnsupported', path);
    return value;
}
function validateRequest(request, variables) {
    const input = object(request, 'request');
    requireValue(Array.isArray(variables), 'AgentRunInputContractUnavailable', 'agentResponse.Data.InputVariables');
    const contract = variables.map((item, index) => {
        const record = object(item, `InputVariables[${index}]`);
        const id = text(record.Id, `InputVariables[${index}].Id`), type = variableType(record.Type, `InputVariables[${index}].Type`);
        return { id, type };
    });
    requireValue(new Set(contract.map(item => item.id)).size === contract.length, 'AgentRunInputContractInvalid', 'InputVariables');
    const byId = new Map(contract.map(item => [item.id, item.type]));
    for (const [key, value] of Object.entries(input)) {
        const type = byId.get(key);
        requireValue(type !== undefined, 'AgentRunInputVariableUnknown', `request.${key}`);
        const valid = type === 'number' ? typeof value === 'number'
            : type === 'boolean' ? typeof value === 'boolean'
                : ['text', 'richtext', 'date'].includes(type) ? typeof value === 'string' : false;
        requireValue(valid, 'AgentRunInputValueTypeMismatch', `request.${key}`);
    }
}
/** Uses positive agents_list membership and the published agents_get contract; it never reads draft state. */
export class AgentRuntimeCliAdapter {
    store;
    constructor(store) {
        this.store = store;
    }
    async prepare(raw) {
        const run = object(raw.identity, 'identity');
        const scope = object(raw.scope, 'scope');
        const actionKey = text(raw.stepKey, 'stepKey'), attempt = Number(raw.attempt), agentID = int64(raw.agentID, 'agentID');
        requireValue(isNativeHost(run.host) && run.environment === 'uat' && run.endpoint === pins.endpoint, 'AgentRunHostUnsupported', 'identity');
        requireValue(scope.applicationId === scope.listSetId && (scope.appId === 30 || scope.appId === 41), 'AgentRunScopeMismatch', 'scope');
        const membership = checkPublishedMember(scope, agentID, need(raw.publishedListRead, 'publishedListRead'));
        const { detail, material: agentMaterial } = checkAgentRead(agentID, need(raw.agentRead, 'agentRead'));
        const request = need(raw.request, 'request');
        assertJson(request);
        assertAkAgentSecretFree(request);
        validateRequest(request, detail.InputVariables);
        const call = { run, scope, actionKey, attempt, agentID, request: structuredClone(request), membershipHash: contentHash(membership),
            inputContractHash: contentHash(agentMaterial) };
        return this.store.prepare(deepFreeze({ ...call, requestHash: contentHash(call) }));
    }
    claim(run, actionKey, requestHash) { return this.store.claim(run, actionKey, requestHash); }
    accept(run, actionKey, requestHash, response) {
        return this.store.acceptResponse(run, actionKey, requestHash, response);
    }
    status(call) { return this.store.lookup(call); }
}
function need(value, path) {
    requireValue(value !== undefined && value !== null, 'MissingInput', path);
    return value;
}
export function agentRunMcpCall(call) {
    return deepFreeze({ actionKey: call.actionKey, attempt: call.attempt, requestHash: call.requestHash,
        toolName: 'agents_run', arguments: { agentID: call.agentID, request: structuredClone(call.request) } });
}
