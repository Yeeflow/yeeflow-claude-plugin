import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDictionary, serializeNativeJson, deserializeNativeJson, nativeContextScopeChainJsonType, nativeControlFormulaArtifactJsonType } from '../core/index.js';
import { emptyNativeContextScope } from './native-context-scope.js';
const ns = 'Akmii.AIBuilder.Engine.Context.';
const string = { kind: 'string' }, element = { kind: 'json-element', nullable: true };
const dictionary = (value) => ({ kind: 'dictionary', value, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal' });
const sceneSlot = { kind: 'object', name: ns + 'WorkflowCollectionSceneSlot', constructorParameters: true,
    members: [{ name: 'NvLabel', type: string }, { name: 'Type', type: string }] };
export const nativeWorkflowCollectionSampleSelectionJsonType = {
    kind: 'object', name: ns + 'WorkflowCollectionSampleSelection', constructorParameters: true, members: [
        { name: 'SampleId', type: string }, { name: 'SampleFile', type: string }, { name: 'RootType', type: string },
        { name: 'PrimaryCollectionNodeId', type: string }, { name: 'FallbackUsed', type: { kind: 'boolean' } },
        { name: 'RequestedCapabilities', type: { kind: 'array', element: string }, constructorParameter: false, defaultValue: [] },
        { name: 'SceneSlots', type: dictionary(sceneSlot), constructorParameter: false, defaultValue: new Map() },
    ],
};
function requirementsType(name) {
    return { kind: 'object', name: ns + name, constructorParameters: true, members: [
            { name: 'ControlIntent', type: { kind: 'json-element' } },
            { name: 'ContextScope', type: nativeContextScopeChainJsonType, constructorParameter: false, defaultValue: { Frames: [] } },
        ] };
}
function stateType(name, extra = []) {
    return {
        kind: 'object', name: ns + name, members: [{ name: 'Definition', type: element }, ...extra,
            { name: 'AppliedChildArtifacts', type: dictionary(string), defaultValue: new Map() },
            { name: 'PendingFormulaArtifacts', type: dictionary(nativeControlFormulaArtifactJsonType), defaultValue: new Map() },
        ],
    };
}
/** Shared record fields only; each concrete Source state keeps its own nominal type and WithDefinition behavior. */
class NativeSpecializedControlStateBase {
    Definition;
    AppliedChildArtifacts;
    PendingFormulaArtifacts;
    constructor(values) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary(string) : values.AppliedChildArtifacts;
        this.PendingFormulaArtifacts = values.PendingFormulaArtifacts === undefined
            ? new NativeJsonDictionary(nativeControlFormulaArtifactJsonType) : values.PendingFormulaArtifacts;
    }
}
function createRequirementsCodec(name, ctor) {
    const descriptor = requirementsType(name);
    return { name, is: (value) => value instanceof ctor, scopedRequirements: value => value,
        serialize: value => serializeNativeJson({ ControlIntent: value.ControlIntent, ContextScope: value.ContextScope }, descriptor, 'context'),
        deserialize(json) {
            const value = deserializeNativeJson(json, descriptor, 'context');
            return value === null ? null : new ctor(value.ControlIntent, value.ContextScope);
        },
    };
}
function createStateCodec(name, descriptor, ctor) {
    return { name, is: (value) => value instanceof ctor,
        serialize: value => serializeNativeJson(value, descriptor, 'context'),
        deserialize(json) {
            const value = deserializeNativeJson(json, descriptor, 'context');
            return value === null ? null : new ctor(value);
        },
    };
}
export class NativeWorkflowTableControlAgentRequirements {
    ControlIntent;
    ContextScope;
    constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
        this.ControlIntent = ControlIntent;
        this.ContextScope = ContextScope;
    }
}
export class NativeWorkflowTableControlAgentState extends NativeSpecializedControlStateBase {
    constructor(values = {}) { super(values); }
    WithDefinition(definition) { return new NativeWorkflowTableControlAgentState({ ...this, Definition: definition }); }
}
export const nativeWorkflowTableControlRequirementsType = createRequirementsCodec('WorkflowTableControlAgentRequirements', NativeWorkflowTableControlAgentRequirements);
export const nativeWorkflowTableControlStateType = createStateCodec('WorkflowTableControlAgentState', stateType('WorkflowTableControlAgentState'), NativeWorkflowTableControlAgentState);
export class NativeWorkflowKanbanControlAgentRequirements {
    ControlIntent;
    ContextScope;
    constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
        this.ControlIntent = ControlIntent;
        this.ContextScope = ContextScope;
    }
}
export class NativeWorkflowKanbanControlAgentState extends NativeSpecializedControlStateBase {
    ResolvedDataSource;
    ResolvedFields;
    constructor(values = {}) {
        super(values);
        this.ResolvedDataSource = values.ResolvedDataSource === undefined ? null : values.ResolvedDataSource;
        this.ResolvedFields = values.ResolvedFields === undefined ? null : values.ResolvedFields;
    }
    WithDefinition(definition) { return new NativeWorkflowKanbanControlAgentState({ ...this, Definition: definition }); }
}
export const nativeWorkflowKanbanControlRequirementsType = createRequirementsCodec('WorkflowKanbanControlAgentRequirements', NativeWorkflowKanbanControlAgentRequirements);
export const nativeWorkflowKanbanControlStateType = createStateCodec('WorkflowKanbanControlAgentState', stateType('WorkflowKanbanControlAgentState', [{ name: 'ResolvedDataSource', type: element }, { name: 'ResolvedFields', type: element }]), NativeWorkflowKanbanControlAgentState);
export class NativeWorkflowGanttControlAgentRequirements {
    ControlIntent;
    ContextScope;
    constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
        this.ControlIntent = ControlIntent;
        this.ContextScope = ContextScope;
    }
}
export class NativeWorkflowGanttControlAgentState extends NativeSpecializedControlStateBase {
    constructor(values = {}) { super(values); }
    WithDefinition(definition) { return new NativeWorkflowGanttControlAgentState({ ...this, Definition: definition }); }
}
export const nativeWorkflowGanttControlRequirementsType = createRequirementsCodec('WorkflowGanttControlAgentRequirements', NativeWorkflowGanttControlAgentRequirements);
export const nativeWorkflowGanttControlStateType = createStateCodec('WorkflowGanttControlAgentState', stateType('WorkflowGanttControlAgentState'), NativeWorkflowGanttControlAgentState);
export class NativeWorkflowCollectionControlAgentRequirements {
    ControlIntent;
    ContextScope;
    constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
        this.ControlIntent = ControlIntent;
        this.ContextScope = ContextScope;
    }
}
export class NativeWorkflowCollectionControlAgentState extends NativeSpecializedControlStateBase {
    SelectedSample;
    CardTemplateBodyReplaced;
    constructor(values = {}) {
        super(values);
        this.SelectedSample = values.SelectedSample === undefined ? null : values.SelectedSample;
        this.CardTemplateBodyReplaced = values.CardTemplateBodyReplaced ?? false;
    }
    WithDefinition(definition) { return new NativeWorkflowCollectionControlAgentState({ ...this, Definition: definition }); }
}
export const nativeWorkflowCollectionControlRequirementsType = createRequirementsCodec('WorkflowCollectionControlAgentRequirements', NativeWorkflowCollectionControlAgentRequirements);
export const nativeWorkflowCollectionControlStateType = createStateCodec('WorkflowCollectionControlAgentState', stateType('WorkflowCollectionControlAgentState', [{ name: 'SelectedSample', type: nativeWorkflowCollectionSampleSelectionJsonType }, { name: 'CardTemplateBodyReplaced', type: { kind: 'boolean' } }]), NativeWorkflowCollectionControlAgentState);
export class NativeWorkflowSublistControlAgentRequirements {
    ControlIntent;
    ContextScope;
    constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
        this.ControlIntent = ControlIntent;
        this.ContextScope = ContextScope;
    }
}
export class NativeWorkflowSublistControlAgentState extends NativeSpecializedControlStateBase {
    OperationColumnIds;
    constructor(values = {}) {
        super(values);
        this.OperationColumnIds = values.OperationColumnIds === undefined ? [] : values.OperationColumnIds;
    }
    WithDefinition(definition) { return new NativeWorkflowSublistControlAgentState({ ...this, Definition: definition }); }
}
export const nativeWorkflowSublistControlRequirementsType = createRequirementsCodec('WorkflowSublistControlAgentRequirements', NativeWorkflowSublistControlAgentRequirements);
export const nativeWorkflowSublistControlStateType = createStateCodec('WorkflowSublistControlAgentState', stateType('WorkflowSublistControlAgentState', [{ name: 'OperationColumnIds', type: { kind: 'array', element: string }, defaultValue: [] }]), NativeWorkflowSublistControlAgentState);
export class NativeDashboardAnalyticsControlAgentRequirements {
    ControlIntent;
    ContextScope;
    constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
        this.ControlIntent = ControlIntent;
        this.ContextScope = ContextScope;
    }
}
export class NativeDashboardAnalyticsControlAgentState extends NativeSpecializedControlStateBase {
    constructor(values = {}) { super(values); }
    WithDefinition(definition) { return new NativeDashboardAnalyticsControlAgentState({ ...this, Definition: definition.clone() }); }
}
export const nativeDashboardAnalyticsControlRequirementsType = createRequirementsCodec('DashboardAnalyticsControlAgentRequirements', NativeDashboardAnalyticsControlAgentRequirements);
export const nativeDashboardAnalyticsControlStateType = createStateCodec('DashboardAnalyticsControlAgentState', stateType('DashboardAnalyticsControlAgentState'), NativeDashboardAnalyticsControlAgentState);
/** Actual concrete State recognition and getters for the complete original WorkflowControlModelContext switch. */
export function createNativeSpecializedControlModelStateBindings() {
    return {
        Table: { StateType: nativeWorkflowTableControlStateType, GetPendingFormulaArtifacts: state => state.PendingFormulaArtifacts },
        Kanban: { StateType: nativeWorkflowKanbanControlStateType, GetPendingFormulaArtifacts: state => state.PendingFormulaArtifacts },
        Gantt: { StateType: nativeWorkflowGanttControlStateType, GetPendingFormulaArtifacts: state => state.PendingFormulaArtifacts },
        Collection: { StateType: nativeWorkflowCollectionControlStateType, GetPendingFormulaArtifacts: state => state.PendingFormulaArtifacts, GetSelectedSample: state => state.SelectedSample },
        Sublist: { StateType: nativeWorkflowSublistControlStateType, GetPendingFormulaArtifacts: state => state.PendingFormulaArtifacts },
        Analytics: { StateType: nativeDashboardAnalyticsControlStateType, GetPendingFormulaArtifacts: state => state.PendingFormulaArtifacts },
    };
}
