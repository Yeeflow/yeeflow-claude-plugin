import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDictionary, deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
/** Complete original ChatAgentRequirements. Each omitted dictionary receives its own ordinal instance. */
export class NativeChatAgentRequirements {
    RetryApprovedPlan;
    Context;
    ChatContext;
    constructor(values = {}) {
        this.RetryApprovedPlan = values.RetryApprovedPlan === undefined ? false : values.RetryApprovedPlan;
        this.Context = values.Context === undefined ? new NativeJsonDictionary({ kind: 'json-element' }) : values.Context;
        this.ChatContext = values.ChatContext === undefined ? new NativeJsonDictionary({ kind: 'json-element' }) : values.ChatContext;
    }
}
export class NativeChatAgentState {
    get Definition() { return null; }
    WithDefinition(_definition) {
        throw new NativeChildRuntimeError('InvalidOperationException', 'A chat Agent does not own a business definition.');
    }
}
const element = { kind: 'json-element' };
const contextDictionary = { kind: 'dictionary', value: element, comparer: 'ordinal', collection: 'System.Collections.Generic.IReadOnlyDictionary`2' };
export const nativeChatAgentRequirementsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.ChatAgentRequirements', members: [
        { name: 'RetryApprovedPlan', type: { kind: 'boolean' }, ignore: 'default' },
        { name: 'Context', type: contextDictionary, defaultValue: new NativeJsonDictionary(element) },
        { name: 'ChatContext', type: contextDictionary, defaultValue: new NativeJsonDictionary(element) },
    ] };
export const nativeChatAgentStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.ChatAgentState', members: [
        { name: 'Definition', type: { kind: 'json-element', nullable: true }, readOnly: true },
    ] };
/** Actual declared Source requirements/state metadata over the sole Context-options serializer. No CLR identity comes from JSON shape. */
export const nativeChatAgentRequirementsType = {
    name: 'ChatAgentRequirements', is: (value) => value instanceof NativeChatAgentRequirements,
    serialize: value => serializeNativeJson(value, nativeChatAgentRequirementsJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, nativeChatAgentRequirementsJsonType, 'context');
        return value === null ? null : new NativeChatAgentRequirements({ RetryApprovedPlan: value.RetryApprovedPlan,
            Context: value.Context, ChatContext: value.ChatContext });
    },
};
export const nativeChatAgentStateType = {
    name: 'ChatAgentState', is: (value) => value instanceof NativeChatAgentState,
    serialize: value => serializeNativeJson(value, nativeChatAgentStateJsonType, 'context'),
    deserialize: json => deserializeNativeJson(json, nativeChatAgentStateJsonType, 'context') === null ? null : new NativeChatAgentState(),
};
