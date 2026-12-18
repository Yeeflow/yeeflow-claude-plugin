import { nativeRequirementSourceJsonType, nativeDesignRequirementJsonType } from '../design-plan/native-model-json.js';
/** Original WorkflowPlanCompletion input hash: complete Source DTOs, member order and CLR collection identities. */
export const nativeWorkflowPlanCompletionInputHashJsonType = {
    kind: 'object', name: 'System.Object', members: [
        { name: 'Sources', type: { kind: 'array', element: nativeRequirementSourceJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
        { name: 'requirements', type: { kind: 'array', element: nativeDesignRequirementJsonType, clrArray: true } },
        { name: 'Language', type: { kind: 'string' } },
        { name: 'SnapshotId', type: { kind: 'string' } },
    ],
};
