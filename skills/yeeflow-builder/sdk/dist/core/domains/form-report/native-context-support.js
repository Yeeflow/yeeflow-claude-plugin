import { NativeJsonElement, NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeContextScopeChainJsonType } from '../../native-context-json.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeFormReportDefinitionJsonType, readCompleteNativeFormReportDefinition } from './native-definition-json.js';
import { nativeReportViewPlansJsonType } from '../report/native-view-plan-json.js';
import { normalizeNativeDataListInfoDefinition } from '../list/native-info-definition.js';
import { normalizeNativeDataListFieldDefinition } from '../list/native-field-definition.js';
import { normalizeNativeDataListLayoutDefinition } from '../list/native-layout-definition.js';
export function createCompleteNativeFormReportState(values = {}) {
    return { Definition: null, IsEditingExisting: false, UpdateBaseline: null, UpdateBaselineHash: null, UpdateOperationsHash: null,
        CustomViewsPending: false, AppliedCustomViewIds: [], ApprovedViews: null, ApprovedViewApplicationCategory: null, ...values };
}
export const normalizeCompleteNativeFormReportRequirement = (value) => value === null || isBuilderWhitespace(value) ? null : trimBuilderWhitespace(value);
/** Full original ReadString: first string alias wins even when blank, default64 parse, only JsonException is ignored. */
export function readCompleteNativeFormReportRequirementString(taskInput, ...propertyNames) {
    if (taskInput === null || isBuilderWhitespace(taskInput))
        return null;
    try {
        const document = new NativeJsonDocument(taskInput);
        try {
            if (document.rootElement.valueKind !== 'Object')
                return null;
            for (const property of propertyNames) {
                const value = document.rootElement.tryGetProperty(property);
                if (value?.valueKind === 'String')
                    return normalizeCompleteNativeFormReportRequirement(value.getString());
            }
        }
        finally {
            document.dispose();
        }
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
    }
    return null;
}
export function createCompleteNativeFormReportRootRequirements(taskInput, emptyScope) {
    return { WorkflowKey: readCompleteNativeFormReportRequirementString(taskInput, 'workflowKey', 'key', 'targetKey'),
        ReportId: readCompleteNativeFormReportRequirementString(taskInput, 'reportId', 'formReportId'),
        Operation: readCompleteNativeFormReportRequirementString(taskInput, 'operation', 'action'), ContextScope: emptyScope };
}
const string = { kind: 'string' }, boolean = { kind: 'boolean' };
export const nativeFormReportRequirementsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.FormReportAgentRequirements', constructorParameters: true, members: [
        { name: 'WorkflowKey', type: string }, { name: 'ReportId', type: string }, { name: 'Operation', type: string },
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, constructorParameter: false, defaultValue: { Frames: [] } },
    ] };
export const nativeFormReportStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.FormReportAgentState', members: [
        { name: 'Definition', type: nativeFormReportDefinitionJsonType }, { name: 'IsEditingExisting', type: boolean },
        { name: 'UpdateBaseline', type: nativeFormReportDefinitionJsonType }, { name: 'UpdateBaselineHash', type: string }, { name: 'UpdateOperationsHash', type: string },
        { name: 'CustomViewsPending', type: boolean }, { name: 'AppliedCustomViewIds', type: { kind: 'array', element: string }, defaultValue: [] },
        { name: 'ApprovedViews', type: nativeReportViewPlansJsonType }, { name: 'ApprovedViewApplicationCategory', type: string },
    ] };
export const readCompleteNativeFormReportRequirements = (json) => deserializeNativeJson(json, nativeFormReportRequirementsJsonType, 'context');
export const writeCompleteNativeFormReportRequirements = (value) => serializeNativeJson(value, nativeFormReportRequirementsJsonType, 'context');
export function readCompleteNativeFormReportState(json) {
    const state = deserializeNativeJson(json, nativeFormReportStateJsonType, 'context');
    if (state !== null)
        for (const definition of [state.Definition, state.UpdateBaseline])
            if (definition !== null) {
                normalizeNativeDataListInfoDefinition(definition.ListInfo);
                if (definition.Fields !== null)
                    for (const field of definition.Fields)
                        normalizeNativeDataListFieldDefinition(field);
                if (definition.Views !== null)
                    for (const view of definition.Views)
                        normalizeNativeDataListLayoutDefinition(view);
            }
    return state;
}
export const writeCompleteNativeFormReportState = (value) => serializeNativeJson(value, nativeFormReportStateJsonType, 'context');
/** Original explicit IAIAgentState.Definition uses the unique actual Context typed SerializeToElement. */
export function getCompleteNativeFormReportStateDefinition(state, serializeContextToElement) {
    return state.Definition === null ? null : serializeContextToElement(state.Definition, nativeFormReportDefinitionJsonType);
}
/** Full original explicit WithDefinition reset. ApprovedViews/category and all other original fields remain. */
export function withCompleteNativeFormReportStateDefinition(state, definition) {
    const value = readCompleteNativeFormReportDefinition(definition.getRawText());
    if (value === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Form Report definition must be a valid composite definition.');
    return { ...state, Definition: value, IsEditingExisting: true, CustomViewsPending: false, AppliedCustomViewIds: [],
        UpdateBaseline: null, UpdateBaselineHash: null, UpdateOperationsHash: null };
}
