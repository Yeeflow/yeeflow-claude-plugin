import { assertJson, deepFreeze, object, requireValue, text } from '../../../contracts/values.js';
/** Interpret supplied client acknowledgements without a transport, save readback or execution claim. */
export function analyzeWorkflowDesignerReceipt(receipt) {
    assertJson(receipt);
    const input = object(receipt, 'receipt');
    requireValue(input.ok === true && ['applied', 'no_change'].includes(String(input.status)), 'InvalidWorkflowDesignerReceipt', 'status');
    const readiness = input.executionReady ?? null;
    requireValue(readiness === null || typeof readiness === 'boolean', 'InvalidWorkflowDesignerReceipt', 'executionReady');
    requireValue(Array.isArray(input.warnings), 'InvalidWorkflowDesignerReceipt', 'warnings');
    for (const raw of input.warnings) {
        if (typeof raw === 'string')
            continue;
        const warning = object(raw, 'warning');
        requireValue(warning.code === 'workflow_variable_existing_invalid'
            && ['basic', 'listref', 'filter', 'tempVars'].includes(String(warning.variableGroup)), 'InvalidWorkflowDesignerReceipt', 'warning');
        for (const key of ['message', 'path', 'id'])
            text(warning[key], 'warning/' + key);
        for (const key of ['name', 'listrefId'])
            requireValue(warning[key] === null || typeof warning[key] === 'string', 'InvalidWorkflowDesignerReceipt', 'warning/' + key);
    }
    const nodes = input.configuredNodes ?? [];
    requireValue(Array.isArray(nodes), 'InvalidWorkflowDesignerReceipt', 'configuredNodes');
    for (const raw of nodes) {
        const node = object(raw, 'configuredNode');
        text(node.id, 'node/id');
        text(node.type, 'node/type');
        object(node.changedProperties, 'changedProperties');
        requireValue(Object.hasOwn(node, 'name') && ['added', 'updated'].includes(String(node.changeKind))
            && ['artifact_applied', 'artifact_no_change'].includes(String(node.evidence)) && node.runtimeVerified === false
            && Array.isArray(node.removedProperties) && node.removedProperties.every(key => typeof key === 'string'), 'InvalidWorkflowDesignerReceipt', 'configuredNode');
    }
    return deepFreeze({ kind: 'WorkflowDesignerReceiptAnalysis', applicationStatus: input.status,
        executionReady: readiness, warnings: structuredClone(input.warnings), configuredNodes: structuredClone(nodes),
        runtimeVerified: false, nativeSubmit: false });
}
