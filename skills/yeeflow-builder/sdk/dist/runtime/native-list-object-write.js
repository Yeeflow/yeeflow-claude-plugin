import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDictionary, nativeListObject as n, mapNativeListSequence as select, anyNativeListSequence as any, allNativeListSequence as all, NativeDataListObjectKind as Kind, NativeDataListObjectWriteMode as Mode, createNativeDataListSavedObject, nativeDataListSavedObjectEquals } from '../core/index.js';
import { NativeListAgentContext, NativeListAgentState } from './native-list-context.js';
import { equalNativeListChild } from './native-list-child-merge.js';
export function copyNativeListObjectWriteDictionary(values, type = { kind: 'string' }) {
    if (values === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'dictionary')", null, 'dictionary');
    return new NativeJsonDictionary(type, values);
}
export function tryGetNativeListObjectWriteValue(values, key) {
    const dictionary = n(values), found = dictionary.has(key);
    return { Found: found, Value: found ? dictionary.get(key) : null };
}
/** Complete original local Save/Confirm call chain; read/write/validate are the exact Source delegate parameters. */
export class NativeListObjectWriteSession {
    Services;
    CancellationToken;
    constructor(Services, CancellationToken) {
        this.Services = Services;
        this.CancellationToken = CancellationToken;
    }
    async Save(type, key, expected, read, write, validate = null, writeValue = null) {
        const json = type.serialize(expected), writeJson = writeValue === null ? json : type.serialize(writeValue);
        const state = this.Services.AgentContext.GetRequired(this.Services.ContextType).State;
        if (!n(state.PendingObjectWrites).has(key)) {
            const previous = tryGetNativeListObjectWriteValue(state.ObjectWrites, key);
            if (previous.Found && (previous.Value === json || previous.Value === writeJson))
                return;
        }
        const pending = tryGetNativeListObjectWriteValue(state.PendingObjectWrites, key);
        if (pending.Found) {
            const actual = await read(), pendingValue = type.deserialize(pending.Value);
            if (!this.Services.Equivalence.Equivalent(actual, pendingValue))
                throw new NativeChildRuntimeError('InvalidDataException', `The outcome of '${key}' is unknown; no write was repeated.`);
            await this.Confirm(key, pending.Value);
            if (!this.Services.Equivalence.Equivalent(expected, pendingValue) && (writeValue === null || !this.Services.Equivalence.Equivalent(writeValue, pendingValue)))
                await this.Save(type, key, expected, read, write, validate, writeValue);
            return;
        }
        else {
            const acknowledged = tryGetNativeListObjectWriteValue(state.ObjectWrites, key), actual = acknowledged.Found ? type.deserialize(acknowledged.Value) : await read();
            if (this.Services.Equivalence.Equivalent(actual, expected)) {
                await this.Confirm(key, json);
                return;
            }
            if (writeValue !== null && this.Services.Equivalence.Equivalent(actual, writeValue)) {
                await this.Confirm(key, writeJson);
                return;
            }
            validate?.(writeValue ?? expected, actual);
            await this.Services.AgentContext.UpdateStateAsync(this.Services.ContextType, current => {
                const writes = copyNativeListObjectWriteDictionary(current.State.PendingObjectWrites);
                writes.set(key, writeJson);
                return new NativeListAgentState(current.State.Codecs, { ...current.State, PendingObjectWrites: writes });
            }, this.CancellationToken);
            await write(actual);
        }
        await this.Confirm(key, writeJson);
    }
    Confirm(key, json) {
        return this.Services.AgentContext.UpdateStateAsync(this.Services.ContextType, current => {
            const pendingWrites = copyNativeListObjectWriteDictionary(current.State.PendingObjectWrites);
            pendingWrites.delete(key);
            const objectWrites = copyNativeListObjectWriteDictionary(current.State.ObjectWrites);
            objectWrites.set(key, json);
            return new NativeListAgentState(current.State.Codecs, { ...current.State, ObjectWrites: objectWrites, PendingObjectWrites: pendingWrites });
        }, this.CancellationToken);
    }
    async SaveMerged(type, key, expected, read, merge, write, validate) {
        const json = type.serialize(expected);
        const state = this.Services.AgentContext.GetRequired(this.Services.ContextType).State;
        const pending = n(state.PendingObjectWrites).has(key);
        if (!pending && n(state.ObjectWrites).get(key) === json)
            return;
        const current = await read(), payload = current === null ? expected : merge(expected, current);
        if (!equalNativeListChild(type, current, payload)) {
            if (pending)
                throw new NativeChildRuntimeError('InvalidDataException', `The outcome of '${key}' is unknown; no write was repeated.`);
            validate(payload, current);
            await this.Services.AgentContext.UpdateStateAsync(this.Services.ContextType, agent => {
                const writes = copyNativeListObjectWriteDictionary(agent.State.PendingObjectWrites);
                writes.set(key, type.serialize(payload));
                return new NativeListAgentState(agent.State.Codecs, { ...agent.State, PendingObjectWrites: writes });
            }, this.CancellationToken);
            await write(current, payload);
            if (current !== null) {
                const saved = await read();
                if (saved === null || !equalNativeListChild(type, saved, merge(expected, saved)))
                    throw new NativeChildRuntimeError('InvalidDataException', `The write for '${key}' could not be verified.`);
            }
        }
        await this.Confirm(key, json);
    }
    /** Complete original local Delete/RecordDeletion; listId binds the original ApplyDeletions closure. */
    async Delete(listId, kind, id, write, deletedIds = null, alreadyRemoved = false) {
        const receipts = [...select(deletedIds ?? [id], target => createNativeDataListSavedObject(kind, target, Mode.Delete))];
        if (all(receipts, receipt => any(this.Services.AgentContext.GetRequired(this.Services.ContextType).State.DeletedObjects, item => nativeDataListSavedObjectEquals(item, receipt))))
            return;
        const key = 'delete:' + (Kind[kind] ?? String(kind)) + ':' + (id ?? '');
        const recordDeletion = () => this.Services.AgentContext.UpdateStateAsync(this.Services.ContextType, current => {
            const writes = copyNativeListObjectWriteDictionary(current.State.PendingObjectWrites);
            writes.delete(key);
            return new NativeListAgentState(current.State.Codecs, { ...current.State, PendingObjectWrites: writes, DeletedObjects: [...n(current.State.DeletedObjects), ...receipts] });
        }, this.CancellationToken);
        if (alreadyRemoved) {
            await recordDeletion();
            return;
        }
        const pending = n(this.Services.AgentContext.GetRequired(this.Services.ContextType).State.PendingObjectWrites).has(key);
        if (pending && kind !== Kind.Fields)
            throw new NativeChildRuntimeError('InvalidDataException', `The deletion outcome of '${id ?? ''}' is unknown; no write was repeated.`);
        if (pending) {
            const actual = await this.Services.Resources.GetFieldsAsync(listId, this.CancellationToken);
            if (actual === null)
                throw new NativeChildRuntimeError('InvalidDataException', 'The authoritative field collection is unavailable.');
            if (any(actual, field => { const fieldId = n(field).FieldId; return any(deletedIds, target => target === fieldId); }))
                throw new NativeChildRuntimeError('InvalidDataException', `The deletion outcome of '${id ?? ''}' is unknown; no write was repeated.`);
        }
        await this.Services.AgentContext.UpdateStateAsync(this.Services.ContextType, current => {
            const writes = copyNativeListObjectWriteDictionary(current.State.PendingObjectWrites);
            writes.set(key, 'delete');
            return new NativeListAgentState(current.State.Codecs, { ...current.State, PendingObjectWrites: writes });
        }, this.CancellationToken);
        if (!pending) {
            await write();
            if (kind === Kind.Fields) {
                const actual = await this.Services.Resources.GetFieldsAsync(listId, this.CancellationToken);
                if (actual === null)
                    throw new NativeChildRuntimeError('InvalidDataException', 'The authoritative field collection is unavailable.');
                if (any(actual, field => { const fieldId = n(field).FieldId; return any(deletedIds, target => target === fieldId); }))
                    throw new NativeChildRuntimeError('InvalidDataException', 'The field deletion could not be verified; no replacement was created.');
            }
        }
        await recordDeletion();
    }
}
