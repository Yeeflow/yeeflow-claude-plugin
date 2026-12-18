import { nativePlanRefJsonType } from '../../../contracts/native-task-runtime-state.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
/** Entire private Source positional continuation record, retaining JSON null constructor arguments. */
export class NativeDashboardDelegationContinuationState {
    ExpectedArtifactType;
    LayoutId;
    PlanRef;
    constructor(ExpectedArtifactType, LayoutId, PlanRef) {
        this.ExpectedArtifactType = ExpectedArtifactType;
        this.LayoutId = LayoutId;
        this.PlanRef = PlanRef;
    }
}
export const nativeDashboardDelegationContinuationStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Delegation.DashboardAgentDelegationTool+ContinuationState', constructorParameters: true, members: [
        { name: 'ExpectedArtifactType', type: { kind: 'string' } }, { name: 'LayoutId', type: { kind: 'string' } }, { name: 'PlanRef', type: nativePlanRefJsonType },
    ] };
/** Source continuation Read uses default JsonSerializer options, independently of the SDK's Storage writer. */
export function readNativeDashboardDelegationContinuationState(json) {
    const value = deserializeNativeJson(json, nativeDashboardDelegationContinuationStateJsonType, 'default');
    return value === null ? null : new NativeDashboardDelegationContinuationState(value.ExpectedArtifactType, value.LayoutId, value.PlanRef);
}
export function writeNativeDashboardDelegationContinuationState(value) {
    return serializeNativeJson(value, nativeDashboardDelegationContinuationStateJsonType, 'default');
}
