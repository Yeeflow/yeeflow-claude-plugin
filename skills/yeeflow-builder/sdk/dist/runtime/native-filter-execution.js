import { NativeFilterConfigureExecution } from './native-filter-configure.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeChildNotNull } from './native-child-errors.js';
/** Binds only SDK-owned operations; host getters, method receivers and full values retain their original identity. */
export function createNativeFilterExecutionHost(context, hostFactory) {
    nativeChildNotNull(context, 'context');
    nativeChildNotNull(hostFactory, 'hostFactory');
    const dependencies = hostFactory(context);
    nativeChildNotNull(dependencies, 'filterHost');
    const dispatch = (requests, signal) => createNativeChildAgentSequence(context, requests, signal);
    const setDefinition = (definition, signal) => context.AgentContext.SetDefinitionAsync(definition, signal);
    // Object spread would snapshot knowledge/Context getters and rebinding prototype methods would break private fields.
    return new Proxy(dependencies, {
        get(target, key) {
            switch (key) {
                case 'task': return context.Task;
                case 'currentContext': return context.AgentContext.Current;
                case 'createChildAgentSequenceAsync': return dispatch;
                case 'setDefinitionAsync': return setDefinition;
                default: {
                    const value = Reflect.get(target, key, target);
                    return typeof value === 'function' ? value.bind(target) : value;
                }
            }
        },
    });
}
/** Raw execution and continuation preserve the complete result union, Definition and NativeJsonElement payloads. */
export class NativeFilterExecutionRuntime {
    context;
    hostFactory;
    constructor(context, hostFactory) {
        this.context = context;
        this.hostFactory = hostFactory;
    }
    ExecuteAsync(path, mode, requirement, signal, source = null) {
        if (requirement !== null && !(requirement instanceof NativeJsonElement))
            throw new TypeError('The retained original NativeJsonElement filter requirement is required.');
        return new NativeFilterConfigureExecution(createNativeFilterExecutionHost(this.context, this.hostFactory)).execute(path, mode, requirement, signal, source);
    }
    ResumeAsync(resume, signal) {
        if (!(resume.ContinuationState instanceof NativeJsonElement))
            throw new TypeError('The retained original NativeJsonElement filter continuation is required.');
        return new NativeFilterConfigureExecution(createNativeFilterExecutionHost(this.context, this.hostFactory)).resume(resume.ContinuationState, resume.ChildResults, signal);
    }
}
/** Original FilterConfigureExecution's Tool result shapes. Persistence/transport may retain the raw result alongside it. */
export function nativeFilterToolExecutionResult(result, serializerHost) {
    switch (result.Kind) {
        case 'WaitForChildAgents':
            // The original wait serializes the actual FilterConfigureState with AIJson StorageOptions, not FilterJsonOptions.
            return NativeToolExecutionResult.WaitForChildAgents(result.Sequence, result.ContinuationState, serializerHost);
        case 'Success': return NativeToolExecutionResult.Ok({ status: 'success', path: result.Path, value: result.Value, operation: result.Operation, validation: { valid: true, errors: [] } });
        case 'NeedsClarification': return NativeToolExecutionResult.Ok({ status: 'needs_clarification', path: result.Path, question: result.Question, candidates: result.Candidates });
        case 'ValidationFailed': return NativeToolExecutionResult.Ok({ status: 'validation_failed', path: result.Path, validation: { valid: false, errors: result.Errors } });
        case 'Rejected': return NativeToolExecutionResult.Reject(result.Code, result.Message);
    }
}
