import { NativeJsonElement } from '../contracts/native-json-element.js';
import { readCompleteNativeFormReportFieldSampleIndex, validCompleteNativeFormReportFieldSampleMappings, nativeFormReportFieldSampleMappingsJsonType } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
const directory = 'samples/workflow/formreport/fields';
const instruction = 'Each fields item is one complete Settings.Fields object. Choose only the approved variant. Replace example Name/ID/Key/Label/PropName and source references with trusted Workflow metadata and approved labels; preserve fixed system identities. Copy Rules only for that exact L_Type, preserving approved formatting, multiplicity and currency. Flattened children use the parent ID and the child PropName. Do not copy unrelated sample fields or example source IDs into the report.';
/** Exact declared Handler parameters, supplied to the shared CLR delegate materializer. */
export const nativeFormReportFieldSamplesParameters = [
    { Name: 'mappings', ClrType: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.FormReport.FormReportGetFieldSamplesTool+Mapping[]',
        JsonType: nativeFormReportFieldSampleMappingsJsonType, Description: 'Unique Type/L_Type pairs used by the approved fields, or [] to list available mappings.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Complete original Handler; invalid requests do not read Catalog or scopes, and failures do not return partial samples. */
export function createCompleteNativeFormReportGetFieldSamples(bindings) {
    return async (mappings, cancellationToken) => {
        if (!validCompleteNativeFormReportFieldSampleMappings(mappings))
            return NativeToolExecutionResult.Reject('formreport_sample_mappings_invalid', 'Use at most 48 unique, non-empty Type/L_Type pairs.');
        const resourceCatalog = bindings.GetResourceCatalog();
        const document = await resourceCatalog.GetAsync(`${directory}/index.json`, bindings.GetAllowedResourceScopes(), cancellationToken);
        if (document === null)
            return NativeToolExecutionResult.Reject('formreport_sample_index_unavailable', 'The Form Report field sample index is unavailable.');
        const entries = readCompleteNativeFormReportFieldSampleIndex(document.Content);
        if (mappings.length === 0)
            return NativeToolExecutionResult.Ok({ mappings: entries.map(entry => ({ type: entry.Type, lType: entry.LType, description: entry.Description })) });
        const indexed = new Map();
        for (const entry of entries) {
            let values = indexed.get(entry.Type);
            if (values === undefined) {
                values = new Map();
                indexed.set(entry.Type, values);
            }
            values.set(entry.LType, entry);
        }
        if (mappings.some(mapping => !indexed.get(mapping.Type)?.has(mapping.LType)))
            return NativeToolExecutionResult.Reject('formreport_sample_mapping_not_found', 'Use Type/L_Type pairs returned by the field sample index.');
        const loaded = [];
        for (const mapping of mappings) {
            const entry = indexed.get(mapping.Type).get(mapping.LType);
            const sample = await resourceCatalog.GetAsync(`${directory}/${entry.File}`, bindings.GetAllowedResourceScopes(), cancellationToken);
            if (sample === null)
                return NativeToolExecutionResult.Reject('formreport_sample_unavailable', `Field samples for ${entry.Type}/${entry.LType} are unavailable.`);
            loaded.push({ type: entry.Type, lType: entry.LType, description: entry.Description, fields: new NativeJsonElement(sample.Content).clone() });
        }
        return NativeToolExecutionResult.Ok({ mappings: loaded, instruction });
    };
}
export class NativeFormReportGetFieldSamplesTool extends NativeAIBuilderTool {
    operations;
    static ToolName = 'formreport_get_field_samples';
    constructor(platform, operations) {
        super(platform);
        this.operations = operations;
    }
    get Name() { return NativeFormReportGetFieldSamplesTool.ToolName; }
    get EventDisplayName() { return 'Get Form Report Field Samples'; }
    get Description() { return 'Read complete Settings.Fields teaching examples for the approved Type and L_Type pairs. Pass [] to list mappings. Load only the pairs used by the approved report; examples are not Workflow metadata or runtime defaults.'; }
    get AgentContextType() { return this.operations.GetFormReportAgentContextType(); }
    CreateEventDescription(_call) { return null; }
    get InputSchemaJson() {
        return `{"type":"object","additionalProperties":false,"required":["mappings"],"properties":{
    "mappings":{"type":"array","maxItems":48,"uniqueItems":true,"items":{
      "type":"object","additionalProperties":false,"required":["type","lType"],"properties":{
        "type":{"type":"string","minLength":1},"lType":{"type":"string","minLength":1}}}}}}`;
    }
    CreateHandler(context) {
        return this.operations.MaterializeHandler(createCompleteNativeFormReportGetFieldSamples({
            GetResourceCatalog: () => this.operations.GetResourceCatalog(context), GetAllowedResourceScopes: () => this.operations.GetAllowedResourceScopes(context)
        }), nativeFormReportFieldSamplesParameters);
    }
}
