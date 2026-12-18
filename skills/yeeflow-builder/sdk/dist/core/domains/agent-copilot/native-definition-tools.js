import { nativeAkAgentNullReference } from './native-validation-json.js';
import { executeCompleteNativeAkAgentDefinition } from './native-definition-handler.js';
import { compareCompleteNativeAkAgentDefinitionChanges } from './native-definition-editing.js';
/** Original CreateHandler guard reads actual loaded state and the fixed instruction snapshot supplied by the SDK. */
export function* executeCompleteNativeAkAgentInitialization(usesUpdateTool, snapshotInstructions, ...args) {
    if (args[1] !== null && usesUpdateTool && snapshotInstructions.includes('agent_update'))
        return { accepted: false, rejection: { code: 'agent_already_initialized',
                message: 'The draft is already loaded. Use agent_update for metadata or agent_components_configure for components.' } };
    return yield* executeCompleteNativeAkAgentDefinition(...args);
}
/** Original Update handler uses the actual state after successful initialization, then constructs the change receipt. */
export function* executeCompleteNativeAkAgentUpdate(...args) {
    const before = args[1];
    if (before === null)
        return { accepted: false, rejection: { code: 'agent_not_initialized',
                message: 'Load an existing Agent or create it with agent_initialize before agent_update.' } };
    const result = yield* executeCompleteNativeAkAgentDefinition(...args);
    if (!result.accepted)
        return result;
    const after = (yield { kind: 'ReadCurrentDefinition' });
    if (after === null)
        nativeAkAgentNullReference();
    return { accepted: true, result: { agentId: after.ID.toString(), validated: true, saved: false,
            changes: compareCompleteNativeAkAgentDefinitionChanges(before, after), componentIds: (after.Components ?? []).map(component => {
                if (component === null)
                    nativeAkAgentNullReference();
                return component.ID.toString();
            }) } };
}
