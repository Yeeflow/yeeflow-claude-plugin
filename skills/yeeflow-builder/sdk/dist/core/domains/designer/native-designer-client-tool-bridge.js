import { nativeDesignerClientToolBridgeMaxResultBytes } from '../../../contracts/native-designer-client-tools.js';
import { NativeTaskStatus } from '../../../contracts/native-task-models.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
import { NATIVE_AI_JSON_DEFAULT_MAX_DEPTH } from '../../native-ai-json-options.js';
/** Complete direct DesignerJsonPayloadSize.WireOptions initializer; actual typed UTF8 serialization receives this policy. */
export const nativeDesignerJsonPayloadWireOptions = Object.freeze({
    ...resolveNativeJsonSerializerPolicy('default'), encoder: 'unsafe-relaxed', maxDepth: NATIVE_AI_JSON_DEFAULT_MAX_DEPTH,
});
function validation(message) { throw new NativeChildRuntimeError('AIBuilderValidationException', message, 'AI_INVALID_REQUEST'); }
/** Complete DesignerAgentTypes.cs: the private, immutable set has no model-controlled registration. */
export class NativeDesignerAgentTypes {
    static Types = new Set(['WorkflowDesignerChatAgent', 'ListFormDesignerChatAgent', 'PublicFormDesignerChatAgent', 'DashboardDesignerChatAgent', 'DataReportDesignerChatAgent']);
    static Contains(agentType) { return agentType !== null && this.Types.has(agentType); }
}
/** All non-IO Bridge members; Hash/WriteCanonical keep their existing single Runtime owner. */
export class NativeDesignerClientToolBridgeCore {
    Primitives;
    static MaxActionBytes = 128 * 1024;
    static MaxResultBytes = nativeDesignerClientToolBridgeMaxResultBytes;
    static MaxCalls = 30;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    ValidateInvocation(invocation) {
        if (n(invocation).RequiredFollowupCalls < 0 || invocation.RequiredFollowupCalls >= NativeDesignerClientToolBridgeCore.MaxCalls)
            validation('INVALID_ARGUMENT: Invalid Designer follow-up call reservation.');
        if (invocation.ToolName !== 'readDesignerObjects' && invocation.ToolName !== 'searchDesignerObjects' && invocation.ToolName !== 'applyDesignerChanges')
            validation('UNSUPPORTED_OPERATION: Unknown Designer client tool.');
        if (invocation.Arguments.valueKind !== 'Object')
            validation('INVALID_ARGUMENT: Designer arguments must be an object.');
        const arguments_ = invocation.Arguments;
        const allowed = invocation.ToolName === 'readDesignerObjects' ? ['targets', 'detail', 'limit', 'cursor']
            : invocation.ToolName === 'searchDesignerObjects' ? ['kinds', 'formIDs', 'variableGroups', 'keyword', 'fields', 'match', 'sourceID', 'targetID', 'limit', 'cursor'] : ['changes', 'expectedRevision'];
        if (any(arguments_.enumerateObject(), property => !allowed.includes(property.name)))
            validation('INVALID_ARGUMENTS: Unknown Designer argument; depth and legacy query wrappers are not supported.');
        for (const name of ['cursor', 'expectedRevision', 'sourceID', 'targetID']) {
            const text = arguments_.tryGetProperty(name);
            if (text !== undefined && (text.valueKind !== 'String' || isBuilderWhitespace(text.getString() ?? '')))
                validation(`INVALID_ARGUMENT: ${name} must be a nonempty string.`);
        }
        const keyword = arguments_.tryGetProperty('keyword');
        if (keyword !== undefined && keyword.valueKind !== 'String')
            validation('INVALID_ARGUMENT: keyword must be a string.');
        const detail = arguments_.tryGetProperty('detail');
        if (detail !== undefined && (detail.valueKind !== 'String' || !['summary', 'self', 'subtree'].includes(detail.getString())))
            validation('INVALID_ARGUMENT: detail must be summary, self or subtree.');
        const match = arguments_.tryGetProperty('match');
        if (match !== undefined && (match.valueKind !== 'String' || !['contains', 'exact'].includes(match.getString())))
            validation('INVALID_ARGUMENT: match must be contains or exact.');
        for (const name of ['kinds', 'formIDs', 'variableGroups', 'fields']) {
            const values = arguments_.tryGetProperty(name);
            if (values !== undefined && (values.valueKind !== 'Array' || any(values.enumerateArray(), value => value.valueKind !== 'String' || isBuilderWhitespace(value.getString() ?? ''))))
                validation(`INVALID_ARGUMENT: ${name} must be an array of nonempty strings.`);
        }
        const validateEnumArray = (name, allowedValues) => {
            const values = arguments_.tryGetProperty(name);
            if (values !== undefined && any(values.enumerateArray(), value => !allowedValues.includes(value.getString())))
                validation(`INVALID_ARGUMENT: Unknown ${name} value.`);
        };
        validateEnumArray('kinds', ['form', 'control', 'flow', 'node', 'sequenceFlow', 'variable', 'dataReport']);
        validateEnumArray('variableGroups', ['basic', 'listref', 'tempVars', 'filter']);
        validateEnumArray('fields', ['id', 'label', 'nv_label', 'type', 'name', 'binding', 'title', 'variableGroup']);
        const limit = arguments_.tryGetProperty('limit');
        if (limit !== undefined) {
            if (limit.valueKind !== 'Number')
                validation('INVALID_ARGUMENT: limit must be between 1 and 100.');
            const count = this.Primitives.TryGetInt32(limit);
            if (!count.Success || count.Value < 1 || count.Value > 100)
                validation('INVALID_ARGUMENT: limit must be between 1 and 100.');
        }
        const collection = invocation.ToolName === 'readDesignerObjects' ? 'targets' : 'changes';
        if (invocation.ToolName !== 'searchDesignerObjects') {
            const entries = arguments_.tryGetProperty(collection);
            if (entries === undefined || entries.valueKind !== 'Array' || entries.getArrayLength() > 100 || collection === 'changes' && entries.getArrayLength() === 0)
                validation(`INVALID_ARGUMENT: ${collection} must be an array with at most 100 entries (changes cannot be empty).`);
        }
    }
    static IsTerminal(status) { return status === NativeTaskStatus.Completed || status === NativeTaskStatus.Failed || status === NativeTaskStatus.Cancelled; }
}
