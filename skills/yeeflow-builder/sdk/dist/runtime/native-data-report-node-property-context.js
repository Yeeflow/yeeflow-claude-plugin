import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { mapNativeListSequence as select, deserializeNativeJson, nativeDataListMetadataJsonTypes } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime } from './native-context-scope.js';
export class NativeDataReportNodePropertyRequirements {
    TargetNodeId;
    FilterFields = [];
    constructor(TargetNodeId) {
        this.TargetNodeId = TargetNodeId;
    }
}
function blank(value) { return value === null || isBuilderWhitespace(value); }
export const nativeDataReportNodePropertyRequirementsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.DataReportNodePropertyRequirements', constructorParameters: true, members: [
        { name: 'TargetNodeId', type: { kind: 'string' } }, { name: 'FilterFields', type: { kind: 'array', element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: [], constructorParameter: false },
    ] };
export const nativeDataReportNodePropertyStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.DataReportNodePropertyState', members: [
        { name: 'Definition', type: { kind: 'json-element', nullable: true } }, { name: 'CompiledConditions', type: { kind: 'json-element', nullable: true } }, { name: 'CompiledFilters', type: { kind: 'json-element', nullable: true } },
    ] };
export function bindNativeDataReportNodePropertyStateInterface(value, operations) {
    operations.BindStateInterface(value, { GetDefinition: () => operations.GetStateData(value).Definition,
        WithDefinition: definition => bindNativeDataReportNodePropertyStateInterface(operations.WithRecord(value, () => ({ Definition: definition.clone() })), operations) });
    return value;
}
/** Entire DataReportNodePropertyAgentContext.cs, including original requirements construction and registration. */
export class NativeDataReportNodePropertyAgentContext extends NativeAgentContextRuntime {
    Bindings;
    AgentType = 'DataReportNodePropertyAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, Bindings.RequirementsType, Bindings.State.Type, Bindings.HashContext);
        this.Bindings = Bindings;
        bindNativeDataReportNodePropertyStateInterface(state, Bindings.State);
    }
    get NodePropertyState() { return this.Bindings.State.GetStateData(this.State); }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('DataReportNodePropertyAgent', (execution, requirements, state) => new NativeDataReportNodePropertyAgentContext(execution, requirements, state, bindings), bindings.State.Constructor, { requirementsType: bindings.RequirementsType, stateType: bindings.State.Type, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value), stateContextIs: value => value instanceof NativeDataReportNodePropertyAgentContext,
            childRequirementsFactory: creation => createNativeDataReportNodePropertyRequirements(creation, bindings), artifactSource: NativeAgentArtifactSource.ModelResponse });
    }
}
export function createNativeDataReportNodePropertyRequirements(creation, bindings) {
    const requirements = new NativeDataReportNodePropertyRequirements(creation.TargetObjectKey ?? (() => { throw new NativeChildRuntimeError('ArgumentException', 'A target node ID is required.'); })());
    const node = creation.InitialDefinition;
    if (node === null || blank(creation.Task.TaskInput))
        return requirements;
    const stencil = node.getProperty('stencil').getProperty('id').getString();
    if (stencil !== 'filter' && stencil !== 'input')
        return requirements;
    const document = new NativeJsonDocument(creation.Task.TaskInput);
    try {
        const input = document.rootElement;
        if (stencil === 'input')
            return bindings.WithRecord(requirements, () => ({ FilterFields: deserializeNativeJson(input.getProperty('sourceListFields').getRawText(), { kind: 'array', element: nativeDataListMetadataJsonTypes.DataListFieldMetadata }, 'default') ?? [] }));
        return bindings.WithRecord(requirements, () => ({ FilterFields: [...select(bindings.SelectMany(input.getProperty('inputs').enumerateArray(), edge => edge.getProperty('fields').enumerateArray()), field => {
                    const id = field.getProperty('Id').getString();
                    return { FieldID: id, FieldName: id, InternalName: id, Type: field.getProperty('Type').getString(), DisplayName: field.getProperty('Name').getString(), IsUnique: false, IsSystem: false, ReadOnly: false, Rules: field.getProperty('Rules').clone(), DefaultValue: null };
                })] }));
    }
    finally {
        document.dispose();
    }
}
