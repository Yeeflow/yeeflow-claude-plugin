import { parseMcpBody } from '../../adapters/index.js';
import { assertJson, object, ProtocolError, requireValue, text } from '../../contracts/values.js';
import { readWorkflowResource } from '../workflow-resource-container.js';
export function inspectApprovalDefinition(encoded, carrierConfirmsApproval = false) {
    const decoded = readWorkflowResource(encoded);
    let raw;
    try {
        raw = JSON.parse(decoded.text);
    }
    catch {
        throw new ProtocolError('WorkflowNativeJson', 'DefResource');
    }
    const definition = object(raw, 'definition');
    assertJson(definition);
    requireValue(definition.workflowType === 2 || definition.workflowType === undefined && carrierConfirmsApproval, 'WorkflowNativeType', 'definition.workflowType');
    requireValue(definition.graphver === undefined || definition.graphver === 2, 'WorkflowNativeType', 'definition.graphver');
    requireValue(!JSON.stringify(definition).includes('\uFFFD'), 'WorkBuddyWorkflowReplacementCharacter', 'DefResource');
    requireValue(Array.isArray(definition.childshapes), 'InvalidWorkflowGraph', 'definition.childshapes');
    return definition;
}
/** Accept component detail, a successful component-get body, or the original MCP response. */
export function inspectApprovalComponentResponse(input) {
    let body = object(input, 'componentResponse');
    if (body.jsonrpc === '2.0') {
        requireValue(!Object.hasOwn(body, 'error'), 'WorkBuddyComponentReadFailed', 'error');
        body = object(body.result, 'result');
    }
    requireValue(body.isError === undefined || body.isError === false, 'McpIsError', 'isError');
    if (Object.hasOwn(body, 'structuredContent') || Object.hasOwn(body, 'content')) {
        requireValue(body.content === undefined || Array.isArray(body.content) && body.content.every(item => item && typeof item.type === 'string'), 'InvalidMcpContent', 'content');
        try {
            body = object(parseMcpBody(body), 'componentResponse');
        }
        catch (error) {
            if (error instanceof SyntaxError || error instanceof ProtocolError && error.code === 'InvalidMcpEvidenceJson')
                throw new ProtocolError('WorkBuddyIncompleteComponentResponse', 'content');
            throw error;
        }
    }
    if (Object.hasOwn(body, 'result'))
        body = object(body.result, 'result');
    if (Object.hasOwn(body, 'Status') || Object.hasOwn(body, 'Data')) {
        requireValue(body.Status === undefined || body.Status === 0, 'WorkBuddyComponentReadFailed', 'Status');
        body = object(body.Data, 'Data');
    }
    const carrierConfirmsApproval = body.WorkflowType === 2 || body.WorkflowType === '2';
    requireValue(!Object.hasOwn(body, 'WorkflowType') || carrierConfirmsApproval, 'WorkflowNativeType', 'Data.WorkflowType');
    return inspectApprovalDefinition(text(body.DefResource, 'Data.DefResource'), carrierConfirmsApproval);
}
