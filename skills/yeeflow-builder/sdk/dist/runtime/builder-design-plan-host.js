import { deepFreeze, exact, int64, object, ProtocolError, requireValue, text } from '../contracts/values.js';
const settingsPlanPath = '/_api/ver(3.0)/ai/agents/builder/chats/{chatId}/plans/{revisionId}';
export function builderDesignPlanCapabilities(transport) {
    return {
        formalPlanning: {
            available: false,
            owner: 'BuilderCSharp',
            reason: 'TrustedBuilderChatTransportUnavailable',
        },
        planQuery: {
            sdk: true,
            transportBound: typeof transport?.get === 'function',
            method: 'GET',
            pathTemplate: settingsPlanPath,
            permission: 'SettingsEndpoint',
        },
    };
}
/** Preserve the Settings business status without projecting its diagnostic text. */
export class BuilderDesignPlanQueryRejected extends ProtocolError {
    settingsStatus;
    constructor(settingsStatus) {
        super('BuilderDesignPlanQueryRejected', 'response.Status');
        this.settingsStatus = settingsStatus;
    }
}
function opaqueId(value, path) {
    const id = text(value, path);
    requireValue(id.trim().length > 0 && !/[\uD800-\uDFFF]/u.test(id), 'InvalidString', path);
    return id;
}
function stringField(record, field) {
    const value = record[field];
    requireValue(typeof value === 'string', 'InvalidBuilderDesignPlanResponse', field);
    return value;
}
function nodeSummary(node) {
    return {
        nodeId: opaqueId(node.nodeId, 'nodeId'),
        kind: text(node.kind, 'kind'),
        title: stringField(node, 'title'),
        summary: stringField(node, 'summary'),
        contentHash: stringField(node, 'contentHash'),
    };
}
function directoryNode(value, seen) {
    const node = object(value, 'directoryNode');
    const summary = nodeSummary(node);
    requireValue(Array.isArray(node.children), 'InvalidBuilderDesignPlanResponse', 'children');
    // DesignPlanValidator permits at most 100 nodes with unique identities.
    requireValue(seen.size < 100 && !seen.has(summary.nodeId), 'InvalidBuilderDesignPlanResponse', 'nodeId');
    seen.add(summary.nodeId);
    return { ...summary, children: node.children.map(child => directoryNode(child, seen)) };
}
/** Read one frozen revision or node via the authenticated Settings endpoint. */
export async function queryBuilderDesignPlan(transport, input, signal) {
    exact(input, ['chatId', 'revisionId'], ['nodeId'], 'query');
    const chatId = int64(input.chatId, 'chatId');
    const revisionId = opaqueId(input.revisionId, 'revisionId');
    const nodeId = Object.hasOwn(input, 'nodeId') ? opaqueId(input.nodeId, 'nodeId') : undefined;
    requireValue(revisionId !== '.' && revisionId !== '..', 'InvalidString', 'revisionId');
    const path = settingsPlanPath.replace('{chatId}', chatId).replace('{revisionId}', encodeURIComponent(revisionId));
    const query = nodeId === undefined ? '' : `?${new URLSearchParams({ nodeId })}`;
    requireValue(typeof transport?.get === 'function', 'TrustedHostUnavailable', 'builderDesignPlan');
    signal?.throwIfAborted();
    const raw = await transport.get(path + query, signal);
    signal?.throwIfAborted();
    const response = object(raw, 'response');
    const status = response.Status;
    requireValue(typeof status === 'number' && Number.isSafeInteger(status), 'InvalidBuilderDesignPlanResponse', 'response.Status');
    if (status !== 0)
        throw new BuilderDesignPlanQueryRejected(status);
    const data = object(response.Data, 'response.Data');
    requireValue(data.revisionId === revisionId, 'BuilderDesignPlanIdentityMismatch', 'revisionId');
    const treeHash = stringField(data, 'treeHash');
    if (nodeId === undefined) {
        requireValue(data.node === null, 'InvalidBuilderDesignPlanResponse', 'node');
        return deepFreeze({ revisionId, treeHash, rootNode: directoryNode(data.rootNode, new Set()), node: null });
    }
    requireValue(data.rootNode === null, 'InvalidBuilderDesignPlanResponse', 'rootNode');
    const node = object(data.node, 'node');
    requireValue(node.revisionId === revisionId && node.nodeId === nodeId && node.treeHash === treeHash, 'BuilderDesignPlanIdentityMismatch', 'node');
    return deepFreeze({ revisionId, treeHash, rootNode: null,
        node: { ...nodeSummary(node), revisionId, treeHash, markdown: stringField(node, 'markdown') } });
}
