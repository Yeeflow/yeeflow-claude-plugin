import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { FormMutationError, nativeFormControlBuildRequest, nativePreparedFormElement, serializeNativeFormSectionState, resumeNativeFormSectionFromState, serializeNativeFormPlacement } from '../core/index.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { createNativeContextFrame } from './native-context-scope.js';
/** Source FormAddSectionTool's publication, sequential child dispatch, and wait branch. */
export async function executeNativePreparedFormSection(context, prepared, signal) {
    // Source prepares/serializes each request before publishing the Form definition.
    const requests = prepared.requests.map(value => {
        const request = nativeFormControlBuildRequest(value);
        return { ...request, AdditionalContextFrames: request.AdditionalContextFrames.map(frame => ({
                ...createNativeContextFrame(frame.Kind, frame.ObjectKey), Data: frame.Data,
            })) };
    });
    const updated = nativePreparedFormElement(prepared.definition);
    await context.AgentContext.UpdateStateAsync(context.FormContextType, current => current.State.WithDefinition(updated), signal);
    if (requests.length === 0) {
        if (prepared.error)
            throw new FormMutationError(prepared.error.message);
        return NativeToolExecutionResult.Ok(prepared.content);
    }
    const sequence = await createNativeChildAgentSequence({
        Task: context.Task, AgentDefinition: context.AgentDefinition, AgentRegistry: context.AgentRegistry,
        ContextRegistry: context.ContextRegistry, IdGenerator: context.IdGenerator, AgentContext: context.AgentContext,
        Scheduler: context.Scheduler, RuntimeState: context.RuntimeState,
        PrepareChildResourceSnapshotAsync: context.PrepareChildResourceSnapshotAsync?.bind(context) ?? null,
        SerializeResumeDataToElement: serializeNativeFormPlacement,
    }, requests, signal);
    if (prepared.error)
        throw new FormMutationError(prepared.error.message);
    const state = prepared.state;
    if (!state)
        throw new FormMutationError('Section continuation state is invalid.');
    return NativeToolExecutionResult.WaitForChildAgents(sequence, state, {
        SerializeStorageToElement(value) {
            // The call site creates this declared CLR record; its identity, not JSON keys, selects the complete codec.
            if (value !== state)
                throw new TypeError('The original Section continuation record is required.');
            return serializeNativeFormSectionState(state);
        },
    });
}
/** Source validates children before accessing Form State, then publishes before constructing the return value. */
export async function resumeNativeFormSectionTool(context, continuation, children, signal) {
    let result;
    try {
        result = resumeNativeFormSectionFromState(() => {
            const definition = context.AgentContext.GetRequired(context.FormContextType).State.Definition;
            if (definition === null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Workflow form definition is unavailable during continuation.');
            if (definition.valueKind === 'Null')
                throw new NativeChildRuntimeError('InvalidDataException', 'Workflow form definition must contain a JSON object.');
            return definition;
        }, continuation, children, context.JsonDomHashContext);
    }
    catch (error) {
        if (error instanceof FormMutationError && error.code)
            return NativeToolExecutionResult.Reject(error.code, error.message, error.detailsRaw ?? error.details);
        throw error;
    }
    if (result.definitionRaw !== undefined) {
        const updated = new NativeJsonElement(result.definitionRaw, { maxDepth: 224 });
        await context.AgentContext.UpdateStateAsync(context.FormContextType, current => current.State.WithDefinition(updated), signal);
    }
    if (result.error)
        throw result.error;
    return NativeToolExecutionResult.Ok(result.content);
}
