import { nativePlanRefJsonType } from '../../../contracts/native-task-runtime-state.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
/** Entire private Source positional record; absent/default JSON constructor arguments retain null. */
export class NativeFormReportDelegationContinuationState {
    ExpectedArtifactType;
    TargetKey;
    WorkflowKey;
    PlanRef;
    constructor(ExpectedArtifactType, TargetKey, WorkflowKey, PlanRef) {
        this.ExpectedArtifactType = ExpectedArtifactType;
        this.TargetKey = TargetKey;
        this.WorkflowKey = WorkflowKey;
        this.PlanRef = PlanRef;
    }
}
export const nativeFormReportDelegationContinuationStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Delegation.FormReportAgentDelegationTool+ContinuationState', constructorParameters: true, members: [
        { name: 'ExpectedArtifactType', type: { kind: 'string' } }, { name: 'TargetKey', type: { kind: 'string' } }, { name: 'WorkflowKey', type: { kind: 'string' } }, { name: 'PlanRef', type: nativePlanRefJsonType },
    ] };
export function readNativeFormReportDelegationContinuationState(json) {
    const value = deserializeNativeJson(json, nativeFormReportDelegationContinuationStateJsonType, 'default');
    return value === null ? null : new NativeFormReportDelegationContinuationState(value.ExpectedArtifactType, value.TargetKey, value.WorkflowKey, value.PlanRef);
}
const intent = { kind: 'object', name: 'FormReportAgentDelegationTool.Handler.Intent', members: [
        ...['operation', 'workflowKey', 'reportId', 'requirement'].map(name => ({ name, type: { kind: 'string' } })),
    ] };
export function writeNativeFormReportDelegationIntent(value) {
    return serializeNativeJson(value, intent, 'context');
}
