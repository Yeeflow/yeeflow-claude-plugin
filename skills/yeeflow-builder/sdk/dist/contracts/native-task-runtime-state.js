export const NativeTodoStatus = { Pending: 0n, InProgress: 1n, Completed: 2n, Cancelled: 3n };
export const NativePlanConfirmationStatus = { AwaitingConfirmation: 0n, Approved: 1n, Superseded: 2n, Cancelled: 3n };
export const NativePlanExecutionStatus = { NotStarted: 0n, Running: 1n, Completed: 2n, Failed: 3n, Cancelled: 4n };
export const nativeTaskRuntimeState = (values = {}) => ({ SchemaVersion: 1, Todo: { Revision: 0n, Items: [] }, ChildTodoBindings: [], PendingToolContinuation: null, DesignerReceiptHashes: new Map(), ToolOwnedChildRunIds: [], UserInputRequest: null, PlannerInputHandoff: null, DeliveredPlannerAnswerId: null, AgentAnswers: [], PlanConfirmation: null, ToolAgentCompletion: null, ConfirmedPermissionOutcomes: null, ChildAgentRetryDrafts: [], ...values });
export const nativePlanRefEquals = (left, right) => left === right || left !== null && right !== null && left.RevisionId === right.RevisionId && left.NodeId === right.NodeId;
/** Sole original three-member PlanRef metadata, shared by runtime state and domain contexts. */
export const nativePlanRefJsonType = {
    kind: 'object', name: 'PlanRef', constructorParameters: true, members: [
        { name: 'RevisionId', type: { kind: 'string' } }, { name: 'NodeId', type: { kind: 'string' } },
        { name: 'ContentHash', type: { kind: 'string' }, defaultValue: '' },
    ],
};
