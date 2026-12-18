import { NativeConnectionDeletionReceipt } from '../contracts/native-connection-deletion.js';
import { nativePlanRefEquals } from '../contracts/native-task-runtime-state.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeAppResourceDeleteRequest, NativeAppResourceKind, NativeDesignPlanTree, createNativeDesignPlanOperationRecord, nativeAppResourceDeleteRequestJsonType, nativeDesignObjectRefEquals, nativeListObject as n } from '../core/index.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeConnectionDeletionOperation } from './native-connection-deletion-operation.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Complete approved-deletion body and three-attempt CAS persistence; its operation is the actual whole owning class. */
export class NativeConnectionDeletionExecution {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ExecuteAsync(context, tree, node, reference, ct) {
        const b = this.Bindings, dictionary = b.Execution.Bindings.Dictionary;
        const target = n(n(node).Contract).TargetRef ?? invalid('The deletion target is missing.');
        const prior = dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId);
        if (prior !== null && (!nativeDesignObjectRefEquals(prior.ResourceRef, target) || !nativePlanRefEquals(prior.PlanRef, reference)))
            return NativeToolExecutionResult.Reject('connection_deletion_conflict', 'The deletion receipt has another target.');
        const baselineHash = prior === null ? b.Operation.Hash(await b.Execution.BaselineAsync(context, tree, node, b.ConnectionType, ct)
            ?? invalid('The fixed deletion baseline is unavailable.')) : '';
        const request = new NativeAppResourceDeleteRequest(NativeAppResourceKind.Connection, [target.Id]);
        const record = prior ?? createNativeDesignPlanOperationRecord({
            OperationId: b.Execution.OperationIdForReference(context.Task.TenantId, reference, 'delete'), PlanRef: reference,
            Phase: 'Deleting', RunId: context.Task.RunId, ResourceRef: target,
            RequestHash: b.Validator.Hash(request, nativeAppResourceDeleteRequestJsonType),
        });
        const result = await b.Operation.ExecuteAsync(b.Host(context), target.Id, baselineHash, prior === null ? null : new NativeConnectionDeletionReceipt(prior.Phase, prior.Verification), (receipt, expected, token) => this.PersistAsync(context, reference, { ...record, Phase: receipt.Phase, Verification: receipt.Verification }, expected, token), context.Logger, ct);
        return result.Status === NativeToolExecutionStatus.Completed ? new NativeToolExecutionResult({ deleted: true, status: 'completed', planRef: reference, deletedObject: target, replayed: prior !== null }, result.StructData, result.Status, result.Confirmation, result.Error, result.CompletesAgent, result.Summary) : result;
    }
    async PersistAsync(context, reference, record, expectedPhase, ct) {
        const b = this.Bindings, dictionary = b.Execution.Bindings.Dictionary;
        for (let attempt = 0; attempt < 3; attempt++) {
            const tree = await n(context.DesignPlans).GetAsync(context.Task.TenantId, n(reference).RevisionId, ct)
                ?? invalid('The approved deletion plan is unavailable.');
            const node = b.Validator.Resolve(tree, reference), prior = dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId);
            if ((prior?.Phase ?? null) !== expectedPhase) {
                if (expectedPhase === null)
                    return false;
                if (prior?.Phase === 'Deleted' && prior.Verification === 'AbsentVerified' && nativeDesignObjectRefEquals(prior.ResourceRef, record.ResourceRef))
                    return true;
                invalid('The deletion receipt changed concurrently.');
            }
            const operations = b.CopyOperations(n(n(tree.Revision).Execution).Operations);
            dictionary.SetOperation(operations, node.NodeId, record);
            let updated = new NativeDesignPlanTree({ ...n(tree.Revision), Execution: { ...n(n(tree.Revision).Execution), Operations: operations, ActiveRootRunId: context.Task.RunId } }, tree.Nodes);
            updated = new NativeDesignPlanTree({ ...n(updated.Revision), Execution: { ...n(n(updated.Revision).Execution), Status: b.AppExecution.IsComplete(updated) ? 'Completed' : 'Running' } }, updated.Nodes);
            if (await n(context.DesignPlans).TrySaveAsync(updated, n(tree.Revision).VersionNo, ct))
                return true;
        }
        return invalid('Deletion progress could not be persisted.');
    }
}
