import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeServicePortalBasicConflictException, nativeServicePortalAppliedInput, compileNativeJsonSchemaRaw, resolveNativeJsonSerializerPolicy, nativeListObject as n, filterNativeListSequence as where } from '../core/index.js';
import { NativeServicePortalAgentState } from './native-service-portal-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeDesignerExceptionMatches } from './native-designer-primitives.js';
/** Complete original ServicePortalSectionExecution.ApplyAsync; pure input helpers have their sole Core implementation. */
export class NativeServicePortalSectionExecution {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ApplyAsync(factory, section, parameter, input, schema, change, result, ct, prepare = null) {
        const b = this.Bindings, execution = b.ObjectExecution, support = execution.Bindings.ObjectSupport, p = b.Primitives;
        try {
            let agent = factory.AgentContext.GetRequired(b.ContextType);
            if (agent.State.PortalConfiguration === null)
                return NativeToolExecutionResult.Reject('service_portal_not_initialized', 'Initialize the Portal before configuring its sections.');
            if (agent.State.ExecutionResult !== null)
                return NativeToolExecutionResult.Reject('service_portal_execution_completed', 'Finish from the saved execution result; do not replay completed configuration.');
            const deferred = n(agent.State.DeferredSectionInputs).get(section);
            if (deferred !== undefined && !support.Equal(deferred, input, execution.Bindings.Primitives.Types.Element))
                return NativeToolExecutionResult.Reject('service_portal_section_input_changed', 'Complete the original deferred section request before changing its input.');
            await execution.SaveReadyAsync(factory, ct);
            agent = factory.AgentContext.GetRequired(b.ContextType);
            const previous = nativeServicePortalAppliedInput(agent.State, section, b.HashContext, b.Inputs);
            if (previous === null || !support.Equal(previous, input, execution.Bindings.Primitives.Types.Element)) {
                const values = p.CreateDefaultElementDictionary();
                values.Set(parameter, input);
                const argumentsValue = p.SerializeDefaultElementDictionaryToElement(values);
                if (!compileNativeJsonSchemaRaw(schema).evaluateListText(argumentsValue.getRawText()).valid)
                    return NativeToolExecutionResult.Reject('service_portal_configuration_invalid', 'The section input does not match its tool input schema.');
                if (prepare !== null) {
                    const prepared = await prepare(agent.State.SavedConfiguration);
                    await execution.SaveReadyAsync(factory, ct, { Projection: prepared.Projection, Key: section, Input: input }, prepared.Baseline);
                }
                else {
                    const projected = n(support.Json.SerializeToNode(agent.State.PortalConfiguration, execution.Bindings.Primitives.Types.Portal, resolveNativeJsonSerializerPolicy('context'))).asObject();
                    change(projected);
                    const next = p.DeserializePortalNode(projected, execution.Bindings.Primitives.Types.Portal, resolveNativeJsonSerializerPolicy('context'));
                    if (next === null)
                        throw new NativeChildRuntimeError('InvalidDataException', 'The Portal section projection is invalid.');
                    await execution.SaveReadyAsync(factory, ct, { Projection: next, Key: section, Input: input });
                }
            }
            if (n(factory.AgentContext.GetRequired(b.ContextType).State.DeferredSectionInputs).has(section)) {
                await factory.AgentContext.UpdateStateAsync(b.ContextType, current => new NativeServicePortalAgentState(current.Bindings, {
                    ...current.State,
                    DeferredSectionInputs: p.ToOrdinalElementDictionary(where(current.State.DeferredSectionInputs, pair => pair[0] !== section)),
                }), ct);
            }
            return NativeToolExecutionResult.Ok(result(factory.AgentContext.GetRequired(b.ContextType).State.PortalConfiguration));
        }
        catch (error) {
            if (error instanceof NativeServicePortalBasicConflictException || p.ExceptionIs(error, 'ServicePortalBasicConflictException'))
                throw error;
            if (['ArgumentException', 'InvalidOperationException', 'InvalidDataException', 'JsonException', 'AIBuilderValidationException'].some(family => nativeDesignerExceptionMatches(error, family, p))
                || error instanceof NativeChildRuntimeError && error.exceptionType === 'NotSupportedException' || p.ExceptionIs(error, 'NotSupportedException')) {
                return NativeToolExecutionResult.Reject('service_portal_configuration_invalid', error instanceof Error ? error.message : p.ExceptionMessage(error));
            }
            throw error;
        }
    }
}
