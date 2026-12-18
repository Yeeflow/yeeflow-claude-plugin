import { writeNativeAkAgentDefinition, validateCompleteNativeAkAgentArtifact, NativeAkAgentArtifactSchemaError, nativeAkAgentNullReference, NativeJsonElement, nativeNodeObject } from '../core/index.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { validateCompleteNativeAkAgentServiceSource } from './ak-agent-native-service.js';
/** Original ValidateInContextAsync: pure hard validation precedes new Service reads and no state write occurs here. */
export async function validateCompleteNativeAkAgentArtifactInContext(value, copilot, baseline, run, services, exceptionIs) {
    const invalid = await run(validateCompleteNativeAkAgentArtifact(value, copilot, baseline));
    if (invalid !== null)
        return invalid;
    for (const component of value.Components ?? []) {
        if (component === null)
            nativeAkAgentNullReference();
        if (component.Type !== 2 || component.SubType !== 9 || baseline !== null && (baseline.Components ?? []).some(original => {
            if (original === null)
                nativeAkAgentNullReference();
            return original.ID === component.ID;
        }))
            continue;
        try {
            const parsed = new NativeJsonElement(component.Settings.getRawText());
            if (parsed.valueKind === 'Null')
                nativeAkAgentNullReference();
            if (parsed.valueKind !== 'Object')
                throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'.");
            // The original overload uses current CallApiConnections, baseline=null and refreshConnections=false.
            await validateCompleteNativeAkAgentServiceSource(nativeNodeObject(parsed), { ...services, baseline: null, refreshConnections: false });
        }
        catch (error) {
            if (exceptionIs(error, 'OperationCanceledException') && services.signal?.aborted)
                throw error;
            if (exceptionIs(error, 'InvalidOperationException') || exceptionIs(error, 'InvalidDataException') || exceptionIs(error, 'JsonException'))
                return { code: 'agent_component_source_binding_invalid', message: error.message };
            throw error;
        }
    }
    return null;
}
/** Generic parameters retain the complete original frame/tree/node objects; no projected plan DTO or domain store is constructed.
 * readTree binds IDesignPlanStore.GetAsync; resolveNode binds DesignPlanValidator.Resolve (including frozen revision checks);
 * readBaseline binds BusinessResourceExecution.BaselineAsync<AkAgentDefinition> on the current factory/task.
 * The common Context supplies the last actual approved-design-plan frame, its real store availability and current state baseline.
 */
export async function resolveCompleteNativeAkAgentValidationBaseline(frame, hasDesignPlans, stateBaseline, tenantId, chatId, readTree, resolveNode, readBaseline) {
    if (frame === null || !hasDesignPlans)
        return stateBaseline;
    const tree = await readTree(tenantId, frame);
    // Original DesignPlanStatus.Approved ordinal; the caller passes the actual typed tree, not serialized enum text.
    if (tree === null || tree.Revision.Status !== 3 || tree.Revision.ChatId !== chatId)
        throw new NativeAkAgentArtifactSchemaError('The approved Agent validation baseline is unavailable.');
    const node = resolveNode(tree, frame);
    if (node.Kind !== 'akagent-plan')
        throw new NativeAkAgentArtifactSchemaError('Agent validation requires its approved resource plan.');
    return readBaseline(tree, node);
}
/** Original CommitDraftAsync: resolve approved baseline -> hard validation -> serialize -> actual UpdateState -> receipt.
 * updateState must invoke the common AgentContext.UpdateStateAsync and preserve current connections when null is supplied.
 * It creates no second state store and performs no parent resource save.
 */
export async function commitCompleteNativeAkAgentDraft(value, copilot, current, connections, resolveBaseline, run, updateState, exceptionIs) {
    let rejection;
    try {
        rejection = await run(validateCompleteNativeAkAgentArtifact(value, copilot, await resolveBaseline()));
    }
    catch (error) {
        if (exceptionIs(error, 'InvalidDataException') || exceptionIs(error, 'JsonException'))
            return { accepted: false, rejection: { code: 'agent_definition_invalid', message: error.message } };
        throw error;
    }
    if (rejection !== null)
        return { accepted: false, rejection };
    const result = new NativeJsonElement(writeNativeAkAgentDefinition(value), { maxDepth: 224 });
    await updateState(value, connections);
    return { accepted: true, message: current === null ? 'AgentInfo definition was generated and validated.' : 'AgentInfo definition was modified and validated.', definition: result };
}
