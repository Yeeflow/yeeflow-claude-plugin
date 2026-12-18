import { nativePlanRefJsonType } from '../../../contracts/native-task-runtime-state.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
/** Entire Source private positional record, including the optional null resolved source identities. */
export class NativeDataReportDelegationContinuationState {
    ExpectedArtifactType;
    TargetKey;
    PlanRef;
    ResolvedSourceIds;
    constructor(ExpectedArtifactType, TargetKey, PlanRef, ResolvedSourceIds = null) {
        this.ExpectedArtifactType = ExpectedArtifactType;
        this.TargetKey = TargetKey;
        this.PlanRef = PlanRef;
        this.ResolvedSourceIds = ResolvedSourceIds;
    }
}
export const nativeDataReportDelegationContinuationStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Delegation.DataReportAgentDelegationTool+ContinuationState', constructorParameters: true, members: [
        { name: 'ExpectedArtifactType', type: { kind: 'string' } }, { name: 'TargetKey', type: { kind: 'string' } }, { name: 'PlanRef', type: nativePlanRefJsonType },
        { name: 'ResolvedSourceIds', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: null },
    ] };
export function readNativeDataReportDelegationContinuationState(json) {
    const value = deserializeNativeJson(json, nativeDataReportDelegationContinuationStateJsonType, 'default');
    return value === null ? null : new NativeDataReportDelegationContinuationState(value.ExpectedArtifactType, value.TargetKey, value.PlanRef, value.ResolvedSourceIds);
}
const intent = { kind: 'object', name: 'DataReportAgentDelegationTool.Handler.Intent', members: [
        ...['operation', 'reportId', 'requirement'].map(name => ({ name, type: { kind: 'string' } })),
    ] };
export function writeNativeDataReportDelegationIntent(value) {
    return serializeNativeJson(value, intent, 'context');
}
