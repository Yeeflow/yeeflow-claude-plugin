import { emptyNativeContextScope } from '../../../contracts/native-context-scope.js';
import { NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeContextScopeChainJsonType } from '../../native-context-json.js';
import { nativeExternalResourceJsonType } from '../../native-external-resources.js';
/** All original requirements, including legacy defaults and the scoped initializer. */
export class NativeDataReportAgentRequirements {
    ReportId;
    Operation;
    ContextScope = emptyNativeContextScope;
    UseDraftWorkflow = false;
    IsDesignerDraft = false;
    SourceLists = [];
    constructor(ReportId = null, Operation = null) {
        this.ReportId = ReportId;
        this.Operation = Operation;
    }
}
export function createNativeDataReportAgentStateData() {
    return { Definition: null, DesignerBaseline: null, DesignerResult: null, DesignerPreparedResource: null,
        DesignerOutputFields: null, IsEditingExisting: false, Metadata: null, Draft: null, FinalizedDraftId: null,
        ViewDraft: null, ApprovedViews: null, ApprovedViewApplicationCategory: null };
}
export const nativeDataReportAgentRequirementsJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Context.DataReportAgentRequirements', constructorParameters: true, members: [
        { name: 'ReportId', type: { kind: 'string' }, defaultValue: null }, { name: 'Operation', type: { kind: 'string' }, defaultValue: null },
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: emptyNativeContextScope, constructorParameter: false },
        { name: 'UseDraftWorkflow', type: { kind: 'boolean' }, constructorParameter: false },
        { name: 'IsDesignerDraft', type: { kind: 'boolean' }, constructorParameter: false },
        { name: 'SourceLists', type: { kind: 'array', element: nativeExternalResourceJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: [], constructorParameter: false },
    ] };
export function normalizeNativeDataReportRequirement(value) {
    return value === null || isBuilderWhitespace(value) ? null : trimBuilderWhitespace(value);
}
export function readNativeDataReportRequirementString(taskInput, ...propertyNames) {
    if (taskInput === null || isBuilderWhitespace(taskInput))
        return null;
    try {
        const document = new NativeJsonDocument(taskInput);
        try {
            if (document.rootElement.valueKind !== 'Object')
                return null;
            for (const name of propertyNames) {
                const value = document.rootElement.tryGetProperty(name);
                if (value?.valueKind === 'String')
                    return normalizeNativeDataReportRequirement(value.getString());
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
