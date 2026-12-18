import { nativePlanRefJsonType } from '../../../contracts/native-task-runtime-state.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
/** Entire original DesignPlanExecutionFrame record; Source declares no Runtime companion class. */
export class NativeDesignPlanExecutionFrame {
    PlanRef;
    TreeHash;
    static Kind = 'approved-design-plan';
    constructor(PlanRef, TreeHash) {
        this.PlanRef = PlanRef;
        this.TreeHash = TreeHash;
    }
}
export const nativeDesignPlanExecutionFrameJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.DesignPlanExecutionFrame', constructorParameters: true, members: [
        { name: 'PlanRef', type: nativePlanRefJsonType }, { name: 'TreeHash', type: { kind: 'string' } },
    ] };
export function readNativeDesignPlanExecutionFrame(json) {
    const value = deserializeNativeJson(json, nativeDesignPlanExecutionFrameJsonType, 'context');
    return value === null ? null : new NativeDesignPlanExecutionFrame(value.PlanRef, value.TreeHash);
}
export function writeNativeDesignPlanExecutionFrame(value) {
    return serializeNativeJson(value, nativeDesignPlanExecutionFrameJsonType, 'context');
}
