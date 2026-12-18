import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeDataReportAgentRequirements, normalizeNativeDataReportRequirement, readNativeDataReportRequirementString, createNativeDataListDefinition, completeNativeReportViewsForLayoutEditing, nativeListObject as n } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, appendNativeContextFrames, emptyNativeContextScope } from './native-context-scope.js';
import { NativeDataReportDesignerBaseline } from './native-data-report-designer-baseline.js';
import { NativeDataReportModelConversation } from './native-data-report-model-conversation.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidOperationException', message); };
/** Complete explicit IAIAgentState members on the same nominal State record, preserving clone-before-initializer. */
export function bindNativeDataReportStateInterface(state, operations, baselineReader) {
    operations.BindStateInterface(state, {
        GetDefinition() {
            const value = operations.GetStateData(state);
            return value.DesignerResult ?? (value.Definition === null ? null : operations.SerializeDefinitionToElement(value.Definition));
        },
        WithDefinition(definition) {
            const baseline = definition.valueKind === 'Object' ? definition.tryGetProperty('designerDataReportBaseline') : undefined;
            let updated;
            if (baseline !== undefined) {
                if (baselineReader.IsResource(baseline))
                    updated = operations.WithRecord(state, () => ({ Definition: null, DesignerBaseline: baseline.clone(), DesignerResult: null,
                        DesignerPreparedResource: null, DesignerOutputFields: null, IsEditingExisting: true, ViewDraft: null }));
                else {
                    const reportId = baseline.getProperty('datareport').getProperty('ID').getString() ?? invalid('Designer report ID is required.');
                    updated = operations.WithRecord(state, () => ({ Definition: baselineReader.Read(baseline, reportId), DesignerBaseline: baseline.clone(), DesignerResult: null,
                        DesignerPreparedResource: null, DesignerOutputFields: null, IsEditingExisting: true, ViewDraft: null }));
                }
            }
            else
                updated = operations.WithRecord(state, () => ({ Definition: operations.DeserializeDefinition(definition) ?? invalid('Data Report definition must be a valid composite definition.'),
                    DesignerBaseline: null, DesignerResult: null, DesignerPreparedResource: null, DesignerOutputFields: null, IsEditingExisting: true, ViewDraft: null }));
            return bindNativeDataReportStateInterface(updated, operations, baselineReader);
        },
    });
    return state;
}
export function getNativeDataReportBaselineResource(state, baselineReader) {
    const resource = state.Definition === null ? null : n(state.Definition.DataReport).Resource;
    return resource ?? (state.DesignerBaseline !== null && baselineReader.IsResource(state.DesignerBaseline) ? state.DesignerBaseline.getRawText() : null);
}
/** Complete Context constructor, projector, backing-list projection and registration. */
export class NativeDataReportAgentContextRuntime extends NativeAgentContextRuntime {
    Bindings;
    AgentType = 'DataReportAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, Bindings.RequirementsType, Bindings.State.Type, Bindings.HashContext);
        this.Bindings = Bindings;
        bindNativeDataReportStateInterface(state, Bindings.State, Bindings.DesignerBaseline);
    }
    get DataReportState() { return this.Bindings.State.GetStateData(this.State); }
    ProjectModelMessages(messages) { return this.Bindings.Conversation.Project(this.DataReportState, messages); }
    GetDataListDefinition() {
        const state = this.DataReportState, definition = state.Definition ?? invalid('Build the Data Report backing fields before delegating views.');
        const result = createNativeDataListDefinition(null);
        result.ListInfo = definition.ListInfo;
        result.Fields = definition.Fields;
        result.Layouts = completeNativeReportViewsForLayoutEditing(state.ViewDraft !== null && !state.ViewDraft.Completed
            ? state.ViewDraft.ResolveViews(this.Bindings.ViewDraftPrimitives) : definition.Views, definition.Fields, this.Bindings.NodeSerialization, this.Bindings.HashContext);
        return result;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('DataReportAgent', (execution, requirements, state) => new NativeDataReportAgentContextRuntime(execution, requirements, state, bindings), bindings.State.Constructor, {
            requirementsType: bindings.RequirementsType, stateType: bindings.State.Type, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            stateContextIs: value => value instanceof NativeDataReportAgentContextRuntime,
            rootRequirementsFactory: task => bindings.InitializeRequirements(new NativeDataReportAgentRequirements(readNativeDataReportRequirementString(task.TaskInput, 'reportId', 'dataReportId', 'targetKey'), readNativeDataReportRequirementString(task.TaskInput, 'operation', 'action')), () => ({ UseDraftWorkflow: true })),
            childRequirementsFactory: creation => createNativeDataReportChildRequirements(creation, bindings), artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
}
export function createNativeDataReportChildRequirements(creation, bindings) {
    const requirements = new NativeDataReportAgentRequirements(normalizeNativeDataReportRequirement(creation.TargetObjectKey)
        ?? readNativeDataReportRequirementString(creation.Task.TaskInput, 'reportId', 'dataReportId'), readNativeDataReportRequirementString(creation.Task.TaskInput, 'operation', 'action'));
    return bindings.InitializeRequirements(requirements, () => {
        const UseDraftWorkflow = true, IsDesignerDraft = bindings.IsDesignerContext(creation.ParentContext), SourceLists = bindings.ExternalFrames.Read(creation.AdditionalContextFrames, 'DataReportAgent')?.Resources ?? [], scoped = bindings.GetScopedRequirements(creation.ParentContext.RequirementsObject);
        return { UseDraftWorkflow, IsDesignerDraft, SourceLists, ContextScope: appendNativeContextFrames(scoped === null ? emptyNativeContextScope : scoped.ContextScope, creation.AdditionalContextFrames) };
    });
}
