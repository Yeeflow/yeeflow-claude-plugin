import { nativePlanRefJsonType } from '../../../contracts/native-task-runtime-state.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonDictionary } from '../../native-json-serializer.js';
/** Complete original AppAgentContext.cs DTO metadata. PlanRef is the sole original owning descriptor, never a local subset. */
export function createNativeAppAgentJsonTypes() {
    return {
        Requirements: { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppAgentRequirements', members: [
                { name: 'PlanRef', type: nativePlanRefJsonType }, { name: 'TreeHash', type: { kind: 'string' } },
                { name: 'Context', type: { kind: 'dictionary', collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal', value: { kind: 'json-element' } }, defaultValue: new NativeJsonDictionary({ kind: 'json-element' }) },
            ] },
        State: { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppAgentState', members: [
                { name: 'AppliedChildArtifacts', type: { kind: 'dictionary', collection: 'System.Collections.Generic.IReadOnlyDictionary`2', value: { kind: 'string' } }, defaultValue: new NativeJsonDictionary({ kind: 'string' }) },
                { name: 'Definition', type: { kind: 'json-element', nullable: true }, readOnly: true, defaultValue: null },
            ] },
    };
}
export function readNativeAppAgentRequirements(json, types) {
    return deserializeNativeJson(json, types.Requirements, 'context');
}
export function writeNativeAppAgentRequirements(value, types) {
    return serializeNativeJson(value, types.Requirements, 'context');
}
export function readNativeAppAgentState(json, types) {
    return deserializeNativeJson(json, types.State, 'context');
}
export function writeNativeAppAgentState(value, types) {
    return serializeNativeJson(value, types.State, 'context');
}
