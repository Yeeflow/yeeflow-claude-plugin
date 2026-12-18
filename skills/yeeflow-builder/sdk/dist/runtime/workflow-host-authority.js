import { deepFreeze, requireValue } from '../contracts/values.js';
import { asJson, connectionOf, same } from './step-record.js';
export function checkWorkflowHostContract(host, release, identity, toolName, contractHash, signal) {
    signal?.throwIfAborted();
    requireValue(same(host.connection, connectionOf(identity)), 'WorkflowHostConnectionMismatch', 'connection');
    requireValue(host.registeredContractHashes[toolName] && release.contractHashes.includes(contractHash), 'WorkflowHostToolContractMismatch', 'tool');
}
export async function withWorkflowHostAction(host, release, action, execute, signal) {
    const fixed = deepFreeze(structuredClone(action));
    const check = () => checkWorkflowHostContract(host, release, fixed.identity, fixed.registeredToolName, fixed.contractHash, signal);
    check();
    let operation;
    await host.withAuthorizedCall(fixed, dispatch => {
        check();
        requireValue(!operation && typeof dispatch === 'function', 'WorkflowHostAuthorityRequired', 'host');
        let dispatched = false;
        operation = execute(async (transportSignal) => {
            check();
            transportSignal?.throwIfAborted();
            requireValue(!dispatched, 'WorkflowHostCallAlreadyDispatched', 'host');
            dispatched = true;
            const raw = await dispatch(transportSignal);
            asJson(raw);
            return deepFreeze(structuredClone(raw));
        });
        return operation;
    }, signal);
    requireValue(operation, 'WorkflowHostAuthorityRequired', 'host');
    return operation;
}
