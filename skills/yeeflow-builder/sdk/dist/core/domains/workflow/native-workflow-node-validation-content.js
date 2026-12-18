// Complete anonymous report models from the two original Workflow node validators, with their actual field types.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
export class NativeWorkflowNodePositionConflictMember {
    alias;
    id;
    type;
    constructor(alias, id, type) {
        this.alias = alias;
        this.id = id;
        this.type = type;
    }
}
export class NativeWorkflowNodePositionConflict {
    x;
    y;
    nodes;
    constructor(x, y, nodes) {
        this.x = x;
        this.y = y;
        this.nodes = nodes;
    }
}
export class NativeWorkflowNodeValidationMetrics {
    nodeCount;
    sequenceFlowCount;
    constructor(nodeCount, sequenceFlowCount) {
        this.nodeCount = nodeCount;
        this.sequenceFlowCount = sequenceFlowCount;
    }
}
export class NativeWorkflowNodeIdentityValidationContent {
    valid;
    errors;
    warnings;
    positionConflicts;
    constructor(valid, errors, warnings, positionConflicts) {
        this.valid = valid;
        this.errors = errors;
        this.warnings = warnings;
        this.positionConflicts = positionConflicts;
    }
}
export class NativeWorkflowNodeStrictValidationContent {
    valid;
    errors;
    warnings;
    positionConflicts;
    metrics;
    constructor(valid, errors, warnings, positionConflicts, metrics) {
        this.valid = valid;
        this.errors = errors;
        this.warnings = warnings;
        this.positionConflicts = positionConflicts;
        this.metrics = metrics;
    }
}
export class NativeWorkflowNodeDraftValidationContent {
    valid;
    errors;
    warnings;
    executionReady;
    constructor(valid, errors, warnings, executionReady) {
        this.valid = valid;
        this.errors = errors;
        this.warnings = warnings;
        this.executionReady = executionReady;
    }
}
const text = { kind: 'string' }, boolean = { kind: 'boolean' };
export const nativeWorkflowNodePositionConflictMemberJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'alias', type: text }, { name: 'id', type: text }, { name: 'type', type: text },
    ] };
export const nativeWorkflowNodePositionConflictJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'x', type: { kind: 'double' } }, { name: 'y', type: { kind: 'double' } }, { name: 'nodes', type: { kind: 'array', element: nativeWorkflowNodePositionConflictMemberJsonType, clrArray: true } },
    ] };
export const nativeWorkflowNodeValidationMetricsJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'nodeCount', type: { kind: 'int32' } }, { name: 'sequenceFlowCount', type: { kind: 'int32' } },
    ] };
export const nativeWorkflowNodeIdentityValidationContentJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'valid', type: boolean }, { name: 'errors', type: { kind: 'array', element: text } }, { name: 'warnings', type: { kind: 'array', element: text, clrArray: true } },
        { name: 'positionConflicts', type: { kind: 'array', element: { kind: 'object', name: 'System.Object', members: [] }, clrArray: true } },
    ] };
export const nativeWorkflowNodeStrictValidationContentJsonType = { kind: 'object', name: 'System.Object', members: [
        ...nativeWorkflowNodeIdentityValidationContentJsonType.members.slice(0, 3), { name: 'positionConflicts', type: { kind: 'array', element: nativeWorkflowNodePositionConflictJsonType, clrArray: true } },
        { name: 'metrics', type: nativeWorkflowNodeValidationMetricsJsonType },
    ] };
export const nativeWorkflowNodeDraftValidationContentJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'valid', type: boolean }, { name: 'errors', type: { kind: 'array', element: text } }, { name: 'warnings', type: { kind: 'array', element: text } }, { name: 'executionReady', type: boolean },
    ] };
/** Source strict.Content has exactly these two concrete anonymous report constructors. No JSON-shape or AgentType inference. */
export function serializeNativeWorkflowNodeStrictContent(content) {
    return new NativeJsonElement(serializeNativeJson(content, content instanceof NativeWorkflowNodeIdentityValidationContent ? nativeWorkflowNodeIdentityValidationContentJsonType : nativeWorkflowNodeStrictValidationContentJsonType, 'default'));
}
