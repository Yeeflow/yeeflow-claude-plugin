import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { NativeAppSettingsSaveOperation, NativeAppSettingsSavePhase as Phase, NativeAppSettingsSaveException, NativeAppSettingsSaveOutcome, nativeListObject as n, hashNativeDesignPlanValue } from '../core/index.js';
import { isBuilderWhitespace } from '../contracts/text.js';
const blank = (value) => value === null || isBuilderWhitespace(value);
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Complete original fixed-batch lifecycle. New save_app_settings uses the separate direct persistence class. */
export class NativeAppSettingsSaveLifecycle {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Is(error, family) {
        return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.Primitives.ExceptionIs(error, family);
    }
    async ExecuteAsync(task, identity, input, prepare, save, verify, validateBeforeWrite, ct = this.Bindings.Cancellation.None) {
        const { Operations: operations, Ids: ids, Primitives: p, Cancellation: cancellation } = this.Bindings;
        n(identity).Validate();
        if (n(task).TenantId !== identity.TenantId || task.ChatId !== identity.ChatId || task.RunAsUserId !== identity.UserId)
            invalid('The settings request differs from the executing task identity.');
        const inputHash = NativeAppSettingsSaveOperation.HashInput(input, this.Bindings.HashContext);
        let operation = await operations.GetAsync(identity, ct);
        this.ValidateInput(operation, inputHash);
        this.RequireOpen(operation);
        if (operation?.Phase === Phase.Saved)
            return new NativeAppSettingsSaveOutcome(operation, true);
        const writer = p.NewGuidN();
        await this.ClaimAsync(task, identity, writer, verify, ct);
        try {
            operation = await operations.GetAsync(identity, ct);
            this.ValidateInput(operation, inputHash);
            this.RequireOpen(operation);
            if (operation?.Phase === Phase.Saved)
                return new NativeAppSettingsSaveOutcome(operation, true);
            if (operation === null) {
                const prepared = await n(prepare)(ct);
                await this.ValidateClaimAsync(task, identity, writer, ct);
                operation = await operations.CreateOrGetAsync(new NativeAppSettingsSaveOperation(this.Bindings.HashContext, {
                    OperationId: n(ids).NextId(), Identity: identity, OriginPlanId: task.PlanId, OriginRunId: task.RunId,
                    Input: input.clone(), InputHash: inputHash, PreparedDefinition: n(prepared).Definition.clone(),
                    RequestHash: hashNativeDesignPlanValue(prepared.Definition, { kind: 'json-element' }), Bindings: prepared.Bindings.clone(),
                }), writer, ct);
            }
            if (n(operation).Phase === Phase.Saving || operation.Phase === Phase.Unknown) {
                const recovered = await this.VerifyAsync(operation, verify, ct);
                if (recovered === null)
                    throw this.Unknown();
                return new NativeAppSettingsSaveOutcome(await this.FinishAsync(operation, recovered, 'ReadVerified', ct), true);
            }
            try {
                await n(validateBeforeWrite)(ct);
            }
            catch (error) {
                if (!this.Is(error, 'InvalidDataException') && !(this.Is(error, 'OperationCanceledException') && cancellation.IsCancellationRequested(ct)))
                    throw error;
                const abort = cancellation.CreateTimeoutSource(5000);
                try {
                    try {
                        await operations.TryUpdateAsync(p.WithRecord(operation, () => ({ Phase: Phase.Abandoned, Verification: 'NotWritten',
                            Version: BigInt.asIntN(64, operation.Version + 1n) })), operation.Version, abort.Token);
                    }
                    catch (storeError) {
                        if (this.Is(storeError, 'OutOfMemoryException'))
                            throw storeError;
                    }
                    throw error;
                }
                finally {
                    abort.Dispose();
                }
            }
            await this.ValidateClaimAsync(task, identity, writer, ct);
            const saving = p.WithRecord(operation, () => ({ Phase: Phase.Saving, Owner: writer, Version: BigInt.asIntN(64, operation.Version + 1n) }));
            if (!await operations.TryUpdateAsync(saving, operation.Version, ct))
                throw new NativeAppSettingsSaveException('app_settings_operation_changed', 'Another writer claimed this batch; no host call was made.');
            operation = saving;
            await this.ValidateClaimAsync(task, identity, writer, ct);
            cancellation.ThrowIfCancellationRequested(ct);
            let receipt, verification = 'HostAcknowledged';
            try {
                receipt = await n(save)(operation, ct);
                if (receipt.valueKind !== 'Object')
                    invalid('The host save receipt must be an object.');
            }
            catch (error) {
                if (this.Is(error, 'OperationCanceledException') && cancellation.IsCancellationRequested(ct))
                    throw error;
                if (this.Is(error, 'OutOfMemoryException'))
                    throw error;
                const recovered = await this.VerifyAsync(operation, verify, ct);
                if (recovered === null) {
                    await operations.TryUpdateAsync(p.WithRecord(operation, () => ({ Phase: Phase.Unknown, Version: BigInt.asIntN(64, operation.Version + 1n) })), operation.Version, ct);
                    throw this.Unknown(error);
                }
                receipt = recovered;
                verification = 'ReadVerified';
            }
            return new NativeAppSettingsSaveOutcome(await this.FinishAsync(operation, receipt, verification, ct), false);
        }
        finally {
            const cleanup = cancellation.CreateTimeoutSource(5000);
            try {
                try {
                    await this.RelinquishAsync(identity, writer, cleanup.Token);
                }
                catch (error) {
                    if (this.Is(error, 'OutOfMemoryException'))
                        throw error;
                }
            }
            finally {
                cleanup.Dispose();
            }
        }
    }
    async ClaimAsync(task, identity, writer, verify, ct) {
        const { Operations: operations, Tasks: tasks, Primitives: p } = this.Bindings;
        const currentTask = await this.RequireLiveTaskAsync(task, ct);
        for (let attempt = 0; attempt < 8; attempt++) {
            const application = n(await operations.GetApplicationWriteAsync(identity.TenantId, identity.Application, ct));
            if (application.Writer !== null) {
                const priorTask = await tasks.GetTaskAsync(identity.TenantId, p.NullableInt64Value(application.WriterRunId), ct);
                if (priorTask === null || this.IsLive(priorTask, application.WriterTaskLease))
                    throw new NativeAppSettingsSaveException('app_settings_write_in_progress', 'Another settings call is writing this application.');
            }
            const pending = application.Pending;
            if (pending !== null && pending.Key !== identity.Key) {
                let previous = await operations.GetAsync(pending, ct);
                if (previous?.Phase === Phase.Saving || previous?.Phase === Phase.Unknown) {
                    const receipt = await this.VerifyAsync(previous, verify, ct);
                    if (receipt !== null)
                        previous = await this.FinishAsync(previous, receipt, 'ReadVerified', ct);
                }
                if (previous !== null && previous.Phase !== Phase.Saved && previous.Phase !== Phase.Abandoned)
                    throw new NativeAppSettingsSaveException('app_settings_pending_write', 'Resolve the previous fixed settings batch before changing this application.');
            }
            const claimed = p.WithRecord(application, () => ({ Pending: identity, Writer: writer, WriterRunId: task.RunId,
                WriterTaskLease: currentTask.LeaseOwner, Version: BigInt.asIntN(64, application.Version + 1n) }));
            if (await operations.TryUpdateApplicationWriteAsync(claimed, application.Version, ct))
                return;
        }
        throw new NativeAppSettingsSaveException('app_settings_write_contended', 'The application write reservation changed repeatedly; no host call was made.');
    }
    async ValidateClaimAsync(task, identity, writer, ct) {
        const current = n(await this.Bindings.Operations.GetApplicationWriteAsync(identity.TenantId, identity.Application, ct));
        if (current.Writer !== writer || (current.Pending?.Key ?? null) !== identity.Key || current.WriterRunId !== task.RunId)
            throw new NativeAppSettingsSaveException('app_settings_write_ownership_lost', 'Application write ownership was lost; no further host call is allowed.');
        const live = await this.RequireLiveTaskAsync(task, ct);
        if (live.LeaseOwner !== current.WriterTaskLease)
            throw new NativeAppSettingsSaveException('app_settings_task_lease_changed', 'The executing task lease changed; no further host call is allowed.');
    }
    async RequireLiveTaskAsync(task, ct) {
        const current = await this.Bindings.Tasks.GetTaskAsync(task.TenantId, task.RunId, ct);
        if (current === null || !this.IsLive(current, current.LeaseOwner) || blank(current.LeaseOwner))
            throw new NativeAppSettingsSaveException('app_settings_task_not_running', 'A live execution lease is required before settings can be written.');
        return current;
    }
    IsLive(task, lease) {
        if (task.Status !== NativeTaskStatus.Running || task.LeaseOwner !== lease)
            return false;
        const expiry = task.LeaseExpiresAt, now = this.Bindings.Clock.UtcNow();
        return expiry !== null && expiry.utcTicks > now.utcTicks;
    }
    async RelinquishAsync(identity, writer, ct) {
        const { Operations: operations, Primitives: p } = this.Bindings;
        for (let attempt = 0; attempt < 4; attempt++) {
            const current = n(await operations.GetApplicationWriteAsync(identity.TenantId, identity.Application, ct));
            if (current.Writer !== writer)
                return;
            const operation = await operations.GetAsync(identity, ct);
            const updated = p.WithRecord(current, () => ({ Pending: operation === null || operation.Phase === Phase.Saved || operation.Phase === Phase.Abandoned ? null : current.Pending,
                Writer: null, WriterRunId: null, WriterTaskLease: null, Version: BigInt.asIntN(64, current.Version + 1n) }));
            if (await operations.TryUpdateApplicationWriteAsync(updated, current.Version, ct))
                return;
        }
    }
    async FinishAsync(operation, receipt, verification, ct) {
        const { Operations: operations, Primitives: p, Cancellation: cancellation } = this.Bindings;
        const saved = p.WithRecord(operation, () => ({ Phase: Phase.Saved, Result: receipt.clone(), Verification: verification, Version: BigInt.asIntN(64, operation.Version + 1n) }));
        try {
            if (await operations.TryUpdateAsync(saved, operation.Version, ct))
                return saved;
        }
        catch (error) {
            if (this.Is(error, 'OperationCanceledException') && cancellation.IsCancellationRequested(ct))
                throw error;
            if (this.Is(error, 'OutOfMemoryException'))
                throw error;
            throw this.Unknown(error);
        }
        const latest = await operations.GetAsync(operation.Identity, ct);
        if (latest?.Phase === Phase.Saved)
            return latest;
        throw this.Unknown();
    }
    async VerifyAsync(operation, verify, ct) {
        try {
            const result = await n(verify)(operation, ct);
            return result !== null && result.valueKind === 'Object' ? result : null;
        }
        catch (error) {
            if (this.Is(error, 'OperationCanceledException') && this.Bindings.Cancellation.IsCancellationRequested(ct))
                throw error;
            if (this.Is(error, 'OutOfMemoryException'))
                throw error;
            return null;
        }
    }
    ValidateInput(operation, inputHash) {
        if (operation !== null && operation.InputHash !== inputHash)
            throw new NativeAppSettingsSaveException('app_settings_fixed_batch_changed', 'This request already has a fixed batch for this section; restore the original input.');
    }
    RequireOpen(operation) {
        if (operation?.Phase === Phase.Abandoned)
            throw new NativeAppSettingsSaveException('app_settings_not_written', 'This fixed batch was closed before the host call. A new request is required.');
    }
    Unknown(error = null) {
        return new NativeAppSettingsSaveException('app_settings_save_outcome_unknown', 'The previous host save outcome cannot be verified. The write was not repeated.', error);
    }
}
