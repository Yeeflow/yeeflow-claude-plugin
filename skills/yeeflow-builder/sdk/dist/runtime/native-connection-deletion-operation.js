import { NativeConnectionDeletionReceipt } from '../contracts/native-connection-deletion.js';
import { NativeDesignObjectRef } from '../contracts/native-design-object-ref.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeAppResourceDeleteRequest, NativeAppResourceKind, NativeResourceBaselineIntegrity, nativeListObject as n, filterNativeListSequence as where } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
/** Entire ConnectionDeletionOperation.cs, including original intent-before-delete and uncertain-write recovery. */
export class NativeConnectionDeletionOperation {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Hash(definition) { return this.Primitives.Integrity.Hash(this.Primitives.SerializeConnectionContext(definition)); }
    MustRethrow(error, ct) {
        return this.Primitives.ExceptionIs(error, 'OperationCanceledException') && this.Primitives.IsCancellationRequested(ct)
            || this.Primitives.ExceptionIs(error, 'OutOfMemoryException');
    }
    async ExecuteAsync(host, id, baselineHash, prior, persist, logger, ct, readTarget = null) {
        const target = new NativeDesignObjectRef('connection', id), request = new NativeAppResourceDeleteRequest(NativeAppResourceKind.Connection, [id]);
        request.Validate(this.Primitives.DeleteRequest);
        readTarget ??= token => this.FindAsync(host, id, token);
        if (prior !== null) {
            if (prior.Phase !== 'Deleting' && prior.Phase !== 'DeleteUnknown' && prior.Phase !== 'Deleted'
                || prior.Phase === 'Deleted' && prior.Verification !== 'AbsentVerified')
                return NativeToolExecutionResult.Reject('connection_deletion_conflict', 'The fixed deletion operation does not match its receipt.');
            try {
                if (await readTarget(ct) !== null)
                    return NativeToolExecutionResult.Reject('connection_delete_outcome_unknown', 'The connection is still present. The previous deletion was not repeated.');
            }
            catch (error) {
                if (this.MustRethrow(error, ct))
                    throw error;
                n(logger).LogWarning(error, 'Could not recover connection deletion. ResourceId={ResourceId}', id);
                return NativeToolExecutionResult.Reject('connection_delete_outcome_unknown', 'The prior deletion could not be read back; it was not repeated.');
            }
            if (prior.Phase !== 'Deleted')
                await persist(new NativeConnectionDeletionReceipt('Deleted', 'AbsentVerified'), prior.Phase, ct);
            return this.Result(target, true);
        }
        const current = await readTarget(ct);
        if (current === null)
            return NativeToolExecutionResult.Reject('connection_not_found', 'The target is already absent; this operation did not delete it.');
        if (baselineHash !== null && this.Hash(current) !== baselineHash)
            return NativeToolExecutionResult.Reject('resource_baseline_conflict', 'The connection changed after its target was fixed. Confirm a fresh deletion request from its current state.');
        const intent = new NativeConnectionDeletionReceipt('Deleting');
        if (!await persist(intent, null, ct))
            return NativeToolExecutionResult.Reject('connection_deletion_in_progress', 'A deletion is already recorded; resume its original operation.');
        try {
            await host.DeleteAppResourcesAsync(request, ct);
            if (await readTarget(ct) !== null)
                throw new NativeChildRuntimeError('InvalidDataException', 'The host returned but the connection is still present.');
        }
        catch (error) {
            if (this.MustRethrow(error, ct))
                throw error;
            n(logger).LogWarning(error, 'Connection deletion requires outcome verification. ResourceId={ResourceId}', id);
            let absent = false;
            try {
                absent = await readTarget(ct) === null;
            }
            catch (readError) {
                if (this.MustRethrow(readError, ct))
                    throw readError;
                n(logger).LogWarning(readError, 'Could not verify connection deletion. ResourceId={ResourceId}', id);
            }
            if (!absent) {
                await persist(new NativeConnectionDeletionReceipt('DeleteUnknown', intent.Verification), 'Deleting', ct);
                return NativeToolExecutionResult.Reject('connection_delete_outcome_unknown', 'Deletion could not be verified; no automatic deletion retry was performed.');
            }
        }
        await persist(new NativeConnectionDeletionReceipt('Deleted', 'AbsentVerified'), 'Deleting', ct);
        return this.Result(target, false);
    }
    Result(target, replayed) {
        return NativeToolExecutionResult.Ok({ deleted: true, status: 'completed', deletedObject: target, replayed });
    }
    async FindAsync(host, id, ct) {
        const matches = [...where(await host.GetAppConnectionsAsync(ct), item => this.Primitives.FormatInt64Invariant(n(item).ID) === id)];
        if (matches.length > 1)
            throw new NativeChildRuntimeError('InvalidDataException', 'The connection inventory contains duplicate IDs.');
        return matches[0] ?? null;
    }
}
