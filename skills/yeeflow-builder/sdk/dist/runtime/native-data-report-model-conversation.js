import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types, nativeListObject as n, nativeListEnumerable as source, anyNativeListSequence as any } from '../core/index.js';
import { nativeChildNotNull } from './native-child-errors.js';
import { isBuilderWhitespace } from '../contracts/text.js';
/** Every DataReportModelConversation.cs method. Input history and unmodified messages retain their identities. */
export class NativeDataReportModelConversation {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Project(state, messages) {
        nativeChildNotNull(state, 'state');
        nativeChildNotNull(messages, 'messages');
        const draft = state.Draft;
        if (draft === null)
            return messages;
        const p = this.Primitives, names = p.NewCallNames();
        for (let index = 0; index < messages.length; index++)
            for (const content of source(p.Contents(n(messages[index])))) {
                const call = p.AsFunctionCall(content);
                if (call !== null)
                    p.SetCallName(names, p.CallId(call), p.CallName(call));
            }
        const prepared = new Set();
        let lastResult = -1;
        for (let index = 0; index < messages.length; index++)
            for (const content of source(p.Contents(n(messages[index])))) {
                const result = p.AsFunctionResult(content);
                if (result === null)
                    continue;
                const name = p.TryGetCallName(names, p.ResultCallId(result));
                if (!name.Found || name.Value !== 'datareport_prepare_graph' && name.Value !== 'datareport_prepare_update'
                    || !this.IsSuccessfulPrepareResult(p.ResultValue(result), draft.DraftId))
                    continue;
                prepared.add(p.ResultCallId(result));
                lastResult = index;
            }
        if (lastResult < 0)
            return messages;
        return messages.map((message, index) => this.ProjectMessage(message, index, lastResult, draft, names, prepared));
    }
    ProjectMessage(message, index, lastResult, draft, names, prepared) {
        const p = this.Primitives;
        let changed = false;
        const contents = Array.from(source(p.Contents(n(message))), content => {
            if (p.IsAssistant(message)) {
                const call = p.AsFunctionCall(content);
                if (call !== null && p.CallName(call) === 'datareport_prepare_graph' && prepared.has(p.CallId(call))) {
                    const initial = p.CallArguments(call);
                    if (initial !== null && n(p.CallArguments(call)).has('resource')) {
                        const argumentsValue = p.CloneArguments(n(p.CallArguments(call)));
                        argumentsValue.set('resource', { consumed: true, draftId: draft.DraftId,
                            instruction: 'The successful Resource payload is frozen in trusted Data Report draft State.' });
                        changed = true;
                        const projected = p.NewFunctionCall(p.CallId(call), p.CallName(call), argumentsValue);
                        p.SetCallException(projected, p.CallException(call));
                        return projected;
                    }
                }
            }
            if (p.IsTool(message) && index < lastResult) {
                const result = p.AsFunctionResult(content);
                if (result !== null) {
                    const name = p.TryGetCallName(names, p.ResultCallId(result));
                    if (name.Found) {
                        const receipt = this.TryCreateConsumedToolReceipt(name.Value, p.ResultValue(result));
                        if (receipt !== null) {
                            changed = true;
                            return p.NewFunctionResult(p.ResultCallId(result), receipt);
                        }
                    }
                }
            }
            return content;
        });
        if (!changed)
            return message;
        const projected = p.CloneMessage(message);
        p.SetContents(projected, contents);
        return projected;
    }
    IsSuccessfulPrepareResult(result, draftId) {
        try {
            const value = this.Primitives.SerializeContextToNode(result);
            if (!(value instanceof Obj))
                return false;
            const prepared = value.get('prepared');
            if (!(prepared instanceof Value))
                return false;
            const flag = prepared.tryGetValue(Types.boolean);
            if (!flag.success || !flag.value)
                return false;
            const id = value.get('draftId');
            if (!(id instanceof Value))
                return false;
            const actual = id.tryGetValue(Types.string);
            return actual.success && actual.value === draftId;
        }
        catch (error) {
            if (!this.Primitives.IsJsonOrNotSupportedException(error))
                throw error;
            return false;
        }
    }
    TryCreateConsumedToolReceipt(name, result) {
        if (name === 'get_builder_resource')
            return this.TryCreateConsumedSchemaReceipt(result);
        if (name === 'datareport_get_samples')
            return this.TryCreateConsumedSamplesReceipt(result);
        return null;
    }
    TryCreateConsumedSchemaReceipt(result) {
        try {
            const value = this.Primitives.SerializeContextToNode(result);
            if (!(value instanceof Obj) || !this.TryGetBoolean(value, 'found')
                || !this.Primitives.EqualsOrdinalIgnoreCase(this.GetString(value, 'kind'), 'Schema')
                || !this.TryGetProperty(value, 'Content').Found)
                return null;
            const compact = this.Primitives.NewReceipt([['found', true], ['kind', 'Schema'], ['consumed', true],
                ['instruction', 'Schema content was consumed by successful prepare_graph. Load it again only for a new graph revision.']]);
            this.AddIfPresent(compact, 'relativePath', this.GetString(value, 'RelativePath') ?? this.GetString(value, 'path'));
            this.AddIfPresent(compact, 'mediaType', this.GetString(value, 'MediaType'));
            this.AddIfPresent(compact, 'contentHash', this.GetString(value, 'ContentHash'));
            return compact;
        }
        catch (error) {
            if (!this.Primitives.IsJsonOrNotSupportedException(error))
                throw error;
            return null;
        }
    }
    TryCreateConsumedSamplesReceipt(result) {
        try {
            const value = this.Primitives.SerializeContextToNode(result);
            if (!(value instanceof Obj) || this.Blank(this.GetString(value, 'component')))
                return null;
            const found = this.TryGetProperty(value, 'samples');
            if (!found.Found || !(found.Value instanceof Arr))
                return null;
            const samples = found.Value, loaded = any(samples, item => item instanceof Obj && this.TryGetProperty(item, 'sample').Found);
            const compact = this.Primitives.NewReceipt([['component', this.GetString(value, 'component')], ['consumed', true],
                ['mode', loaded ? 'samples' : 'index'], ['instruction', 'Sample discovery was consumed by successful prepare_graph. Load it again only for a new graph revision.']]);
            if (loaded)
                compact.set('sampleIds', Array.from((function* (self) {
                    for (const sample of samples)
                        if (sample instanceof Obj) {
                            const id = self.GetString(sample, 'id');
                            if (!self.Blank(id))
                                yield id;
                        }
                })(this)));
            else
                compact.set('sampleCount', samples.count);
            return compact;
        }
        catch (error) {
            if (!this.Primitives.IsJsonOrNotSupportedException(error))
                throw error;
            return null;
        }
    }
    TryGetBoolean(value, name) {
        const found = this.TryGetProperty(value, name);
        if (!found.Found || !(found.Value instanceof Value))
            return false;
        const result = found.Value.tryGetValue(Types.boolean);
        return result.success && result.value === true;
    }
    GetString(value, name) {
        const found = this.TryGetProperty(value, name);
        if (!found.Found || !(found.Value instanceof Value))
            return null;
        const result = found.Value.tryGetValue(Types.string);
        return result.success ? result.value : null;
    }
    TryGetProperty(value, name) {
        for (const [key, node] of value)
            if (this.Primitives.EqualsOrdinalIgnoreCase(key, name))
                return { Found: true, Value: node };
        return { Found: false, Value: null };
    }
    AddIfPresent(target, name, value) { if (!this.Blank(value))
        target.set(name, value); }
    Blank(value) { return value === null || isBuilderWhitespace(value); }
}
