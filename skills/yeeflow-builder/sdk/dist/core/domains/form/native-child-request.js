import { nativeChildAgentRequest } from '../../../contracts/native-child-agent.js';
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { resolveNativeJsonSerializerPolicy, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeAIJsonStorageOptions } from '../../native-ai-json-options.js';
import { nativeFormSectionContinuationType } from './section-continuation.js';
import { requireFormMutation } from './mutation-primitives.js';
import { nativeWorkflowControlSchemaContextJsonType, nativeControlStyleParentContextJsonType, nativeControlStyleParentFrameKind } from './native-control-context-json.js';
import { nativeControlSortingProducerContextJsonType } from './native-control-query-formula-support.js';
const string = { kind: 'string' }, int32 = { kind: 'int32' }, boolean = { kind: 'boolean' };
const ns = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.';
const target = { kind: 'object', name: ns + 'FormControlAddTarget', constructorParameters: true, members: [
        { name: 'Kind', type: string }, { name: 'Id', type: string }, { name: 'Description', type: string, constructorParameter: false },
    ] };
const placement = { kind: 'object', name: ns + 'FormControlAgentPlacement', constructorParameters: true, members: [
        { name: 'Kind', type: string }, { name: 'Target', type: target }, { name: 'ControlId', type: string }, { name: 'ParentControlId', type: string },
        { name: 'DisplayIndex', type: int32 }, { name: 'Type', type: string }, { name: 'PropertyPath', type: string }, { name: 'AgentType', type: string },
        { name: 'OneRow', type: boolean }, { name: 'Placeholder', type: string }, { name: 'NvLabel', type: string },
    ] };
export const nativeFormControlPlacementJsonType = placement;
/** Compatibility projection for the existing typed preparation API, through the one shared JSON writer. */
export function nativePreparedFormElement(value, profile = 'context') {
    const options = resolveNativeJsonSerializerPolicy(profile);
    return new NativeJsonElement(new NativeJsonElement(JSON.stringify(value), { maxDepth: 224 }).write(options.encoder, { maxDepth: options.maxDepth }), { maxDepth: options.maxDepth });
}
function frame(value) {
    let data = null;
    if (value.data !== null) {
        requireFormMutation(typeof value.data === 'object' && !Array.isArray(value.data), 'A typed Form child Context Frame is required.');
        let type, model;
        if (value.kind === 'workflow.control.schema') {
            type = nativeWorkflowControlSchemaContextJsonType;
            model = { ControlType: value.data.ControlType, ControlSchema: nativePreparedFormElement(value.data.ControlSchema, 'default') };
        }
        else if (value.kind === nativeControlStyleParentFrameKind) {
            type = nativeControlStyleParentContextJsonType;
            model = { ParentType: value.data.ParentType };
        }
        else {
            requireFormMutation(value.kind === 'sorting-filter-bindings', `Unsupported Form child Context Frame '${value.kind}'.`);
            type = nativeControlSortingProducerContextJsonType;
            model = value.data;
        }
        data = new NativeJsonElement(serializeNativeJson(model, type, 'context'), { maxDepth: 224 });
    }
    // Runtime passes these original parameters through the shared Context Frame factory.
    return { Kind: value.kind, ObjectKey: value.objectKey, Data: data };
}
export function nativeFormControlBuildRequest(request) {
    return nativeChildAgentRequest({ AgentType: request.agentType,
        UserMessage: nativePreparedFormElement(request.userMessage, request.agentType === 'WorkflowFormulaAgent' ? 'default' : 'context').getRawText(),
        DisplayTitle: request.displayTitle, TargetObjectKey: request.targetObjectKey,
        InitialDefinition: request.initialDefinition === null ? null : nativePreparedFormElement(request.initialDefinition),
        AdditionalContextFrames: request.additionalContextFrames.map(frame), ResumeData: request.resumeData });
}
/** AIChildAgentSequenceDispatcher serializes placement after the scheduler call, with default options. */
export function serializeNativeFormPlacement(value) {
    const model = { ...value, Target: value.Target === null ? null : { ...value.Target, Description: 'parent control' } };
    return new NativeJsonElement(serializeNativeJson(model, placement), { maxDepth: 64 });
}
/** Complete original SectionContinuationState under the one AIJsonSerializer Storage policy. */
export function serializeNativeFormSectionState(value) {
    return new NativeJsonElement(serializeNativeJson(value, nativeFormSectionContinuationType, nativeAIJsonStorageOptions), { maxDepth: 224 });
}
