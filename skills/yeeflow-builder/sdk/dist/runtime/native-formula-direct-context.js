import { createNativeDirectFormulaContextOperations } from '../core/index.js';
import { NativeDirectFormulaResolver, NativeDirectFormulaTool } from './native-direct-formula.js';
import { resolveNativeWorkflowFormulaScope, resolveNativeWorkflowFormulaContextKind } from './native-formula-context.js';
/** The supplied codecs come from actual registration.options.requirementsType, never from model keys or AgentType strings. */
export function createNativeFormulaScopedRequirementsResolver(registeredTypes) {
    return (value) => {
        for (const type of registeredTypes)
            if (type.is(value))
                return type.scopedRequirements?.(value) ?? null;
        return null;
    };
}
export function createNativeFormulaDirectResolverHost(context) {
    return {
        AgentContext: context.AgentContext, ResourceCatalog: context.ResourceCatalog,
        ContextOperations: createNativeDirectFormulaContextOperations(context.TargetFieldCodec),
        ScopedRequirements: createNativeFormulaScopedRequirementsResolver(context.RegisteredRequirementsTypes),
        ResolveScope: resolveNativeWorkflowFormulaScope, ResolveContextKind: resolveNativeWorkflowFormulaContextKind,
    };
}
export const createNativeFormulaDirectResolver = (context) => new NativeDirectFormulaResolver(createNativeFormulaDirectResolverHost(context));
export function createNativeFormulaDirectTool(context, eventHost) {
    return new NativeDirectFormulaTool(createNativeFormulaDirectResolverHost(context), eventHost);
}
