import { NativeAkAgentArtifactSchemaError, validateNativeCallApiConnectionDetails, nativeAkAgentNullReference } from '../core/index.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
function invalid(message) { throw new NativeAkAgentArtifactSchemaError(message); }
/** Original ValidateValue uses the actual selected model capability, rather than a requested approval flag. */
export function validateCompleteNativeAkAgentTemperatureValue(temperature, allowTemperature) {
    if (!Number.isFinite(temperature) || temperature < 0 || temperature > 2)
        invalid('/Draft/Model/Temperature: must be a number between 0 and 2.');
    if (allowTemperature !== true)
        invalid("Temperature changes require the selected model's authoritative AllowTemperature=true.");
}
/** The generic contract remains the complete original DesignPlanContract object. */
export function validateCompleteNativeAkAgentTemperature(contract, model, baseline) {
    if (model.Temperature === (baseline?.Temperature ?? null))
        return;
    if (model.Temperature === null)
        invalid('Temperature changes must specify an approved numeric value.');
    validateCompleteNativeAkAgentTemperatureValue(model.Temperature, contract.AkAgentModelAllowTemperature);
    const approved = contract.AkAgentModel;
    if (approved === null || approved.Id !== model.Id || approved.Type !== model.Type
        || approved.ConnectionId !== model.ConnectionId || approved.Temperature !== model.Temperature)
        invalid('Temperature and model identity must match the approved model selection.');
}
/** Complete ValidateDraftAsync ordering. The SDK supplies the last actual execution frame and original store/Resolve calls.
 * Generic parameters retain full objects; no requirement JSON, projected approval DTO or local store is accepted.
 */
export async function validateCompleteNativeAkAgentTemperatureDraft(model, baseline, frame, hasDesignPlans, tenantId, chatId, readTree, resolveNode) {
    if (model === null || model.Temperature === (baseline?.Temperature ?? null))
        return;
    if (frame === null)
        invalid('Temperature changes require approved model metadata; resolve AllowTemperature during planning.');
    const tree = hasDesignPlans ? await readTree(tenantId, frame) : null;
    if (tree === null || tree.Revision.Status !== 3 || tree.Revision.TenantId !== tenantId || tree.Revision.ChatId !== chatId)
        invalid('The approved model metadata is unavailable for this Agent execution.');
    const node = resolveNode(tree, frame);
    if (node.Kind !== 'akagent-plan')
        invalid('Temperature metadata must belong to the approved Agent plan.');
    validateCompleteNativeAkAgentTemperature(node.Contract, model, baseline);
}
/** Complete ResolveAsync: approved connection validation precedes current-state overrides.
 * The full actual plan is resolved before checking ownership, and ownership is checked only for a nonempty approved list.
 * This preserves the original business order, including its absence of a separate Status check in this method.
 */
export async function resolveCompleteNativeAkAgentConnections(frame, hasDesignPlans, tenantId, chatId, current, readTree, resolveNode) {
    const connections = new Map();
    if (frame !== null) {
        if (!hasDesignPlans)
            throw new NativeJsonValueError('InvalidOperationException', 'Approved connection query results require the design plan store.');
        const tree = await readTree(tenantId, frame);
        if (tree === null)
            invalid('The approved connection query results are unavailable.');
        const node = resolveNode(tree, frame), approved = node.Contract.CallApiConnections;
        if (approved !== null && approved.length > 0) {
            if (tree.Revision.TenantId !== tenantId || tree.Revision.ChatId !== chatId || node.Kind !== 'akagent-plan')
                invalid('Connection query results must belong to the current approved Agent plan.');
            for (const details of approved) {
                if (details === null)
                    nativeAkAgentNullReference();
                validateNativeCallApiConnectionDetails(details);
                if (connections.has(details.Id))
                    invalid('The approved plan contains duplicate connection IDs.');
                connections.set(details.Id, details);
            }
        }
    }
    for (const [key, value] of current)
        connections.set(key, value);
    return connections;
}
