import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { createCompleteNativeFormReportRootRequirements, readCompleteNativeFormReportRequirementString, normalizeCompleteNativeFormReportRequirement, readCompleteNativeFormReportRequirements, writeCompleteNativeFormReportRequirements, readCompleteNativeFormReportState, writeCompleteNativeFormReportState, getCompleteNativeFormReportStateDefinition, withCompleteNativeFormReportStateDefinition, createNativeDataListDefinition, completeNativeFormReportViewsForDataListValidation, completeNativeReportViewsForLayoutEditing, nativeListObject as n } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, appendNativeContextFrames } from './native-context-scope.js';
import { nativeChildConfigurationError } from './native-child-errors.js';
/** The original concrete Context constructor and AgentType, over the sole generic SDK Context. */
export class NativeFormReportAgentContextRuntime extends NativeAgentContextRuntime {
    Bindings;
    AgentType = 'FormReportAgent';
    constructor(execution, requirements, state, Bindings) {
        const runtime = formReportStateRuntime(Bindings);
        super(execution, requirements, state, Bindings.RequirementsType, runtime.Type, Bindings.JsonDomHashContext, Bindings.InstructionSerializer);
        this.Bindings = Bindings;
        runtime.Bind(state);
    }
    /** Public FormReportAgentState.Definition is composite DTO data; the same State/StateObject has a distinct explicit IState projection. */
    get FormReportState() { return this.Bindings.StateOperations.GetStateData(this.State); }
}
/** Sole public record view for FormReport business consumers. StateObject keeps the same nominal IState identity. */
export function getCompleteNativeFormReportContextStateData(context) {
    context = n(context);
    if (context instanceof NativeFormReportAgentContextRuntime)
        return n(context.FormReportState);
    // Existing typed FormReport adapters already expose the complete public DTO as StateObject.
    // This compatibility entry point does not infer CLR identity from any property or JSON shape.
    return n(context.StateObject);
}
/** Complete original child requirements factory, constructor argument order, exact aliases and sole Scope AppendRange. */
export function createCompleteNativeFormReportChildRequirements(creation, getScopedRequirements) {
    const WorkflowKey = readCompleteNativeFormReportRequirementString(creation.Task.TaskInput, 'workflowKey', 'key'), ReportId = normalizeCompleteNativeFormReportRequirement(creation.TargetObjectKey) ?? readCompleteNativeFormReportRequirementString(creation.Task.TaskInput, 'reportId', 'formReportId'), Operation = readCompleteNativeFormReportRequirementString(creation.Task.TaskInput, 'operation', 'action');
    const scoped = getScopedRequirements(creation.ParentContext.RequirementsObject), scope = scoped === null ? emptyNativeContextScope : n(scoped.ContextScope);
    return { WorkflowKey, ReportId, Operation, ContextScope: appendNativeContextFrames(scope, creation.AdditionalContextFrames) };
}
/** Entire original registration; generic state construction/typed checks/initial-definition logic are the one formal SDK implementation. */
export function createCompleteNativeFormReportContextRegistration(bindings) {
    const runtime = formReportStateRuntime(bindings);
    return NativeAgentContextRegistrationRuntime.Create('FormReportAgent', (execution, requirements, state) => new NativeFormReportAgentContextRuntime(execution, requirements, state, bindings), runtime.Constructor, { requirementsType: bindings.RequirementsType, stateType: runtime.Type,
        getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value), stateContextIs: context => context instanceof NativeFormReportAgentContextRuntime,
        rootRequirementsFactory: task => bindings.MaterializeRequirements(createCompleteNativeFormReportRootRequirements(task.TaskInput, emptyNativeContextScope)),
        childRequirementsFactory: creation => bindings.MaterializeRequirements(createCompleteNativeFormReportChildRequirements(creation, value => bindings.GetScopedRequirements(value))),
        artifactSource: NativeAgentArtifactSource.ContextStateDefinition });
}
/** Complete original GetDataListDefinition; all original DataList default members come from the sole complete shared constructor. */
export function getCompleteNativeFormReportDataListDefinition(context, serialization, hashContext) {
    const definition = getCompleteNativeFormReportContextStateData(context).Definition;
    if (definition === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Form Report backing Data List must be initialized before a layout Agent is delegated.');
    return createNativeDataListDefinition(definition.ListInfo, { Fields: definition.Fields,
        Layouts: completeNativeReportViewsForLayoutEditing(completeNativeFormReportViewsForDataListValidation(definition.Views, hashContext), definition.Fields, serialization, hashContext) });
}
export function createCompleteNativeFormReportStateClrType(operations) {
    return { name: 'FormReportAgentState', is: value => operations.IsState(value),
        serialize: state => writeCompleteNativeFormReportState(operations.GetStateData(state)),
        deserialize: json => { const state = readCompleteNativeFormReportState(json); return state === null ? null : operations.MaterializeState(state); } };
}
export function createCompleteNativeFormReportRequirementsClrType(operations) {
    return { name: 'FormReportAgentRequirements', is: value => operations.IsRequirements(value),
        serialize: value => writeCompleteNativeFormReportRequirements(value),
        deserialize: json => { const value = readCompleteNativeFormReportRequirements(json); return value === null ? null : operations.MaterializeRequirements(value); },
        scopedRequirements: value => value };
}
/** Original explicit interface bodies over the complete actual CLR record, using only interface dispatch/materialization primitives. */
export function createCompleteNativeFormReportStateInterface(state, operations, serializeContextToElement) {
    const WithDefinition = (definition) => operations.MaterializeState(withCompleteNativeFormReportStateDefinition(operations.GetStateData(state), definition));
    return { GetDefinition: () => getCompleteNativeFormReportStateDefinition(operations.GetStateData(state), serializeContextToElement),
        WithDefinition, WithInitialDefinition: WithDefinition };
}
// Cache only code-side binding identity and installed interface identity, never state data or serializer results.
const formReportStateRuntimes = new WeakMap();
function formReportStateRuntime(bindings) {
    const existing = formReportStateRuntimes.get(bindings);
    if (existing !== undefined)
        return existing;
    const installed = new WeakSet();
    const operations = {
        IsState: value => bindings.StateOperations.IsState(value),
        GetStateData: state => bindings.StateOperations.GetStateData(state),
        MaterializeState: value => Bind(bindings.StateOperations.MaterializeState(value)),
    };
    function Bind(state) {
        if (state === null || typeof state !== 'object')
            return nativeChildConfigurationError('The actual FormReportAgentState CLR materializer must return its original record.');
        if (!installed.has(state)) {
            if (typeof bindings.BindStateInterface !== 'function')
                return nativeChildConfigurationError('The actual FormReportAgentState explicit interface dispatcher is required.');
            bindings.BindStateInterface(state, createCompleteNativeFormReportStateInterface(state, operations, bindings.SerializeContextToElement));
            installed.add(state);
        }
        return state;
    }
    // A code-side new() bridge returns the actual constructor's same record, without a derived State class or wrapper.
    const Constructor = function () { return Bind(new bindings.StateConstructor()); };
    const runtime = { Type: createCompleteNativeFormReportStateClrType(operations), Constructor, Bind };
    formReportStateRuntimes.set(bindings, runtime);
    return runtime;
}
