import { NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, mapNativeListSequence as select, anyNativeListSequence as any, deserializeNativeJson } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
export class NativeDataReportSampleEntry {
    Id;
    Name;
    Description;
    File;
    Tags;
    constructor(Id, Name, Description, File, Tags) {
        this.Id = Id;
        this.Name = Name;
        this.Description = Description;
        this.File = File;
        this.Tags = Tags;
    }
}
export class NativeDataReportSampleIndex {
    Samples;
    constructor(Samples) {
        this.Samples = Samples;
    }
}
export const nativeDataReportSampleEntryJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportGetSamplesTool+SampleEntry', constructorParameters: true, members: [
        { name: 'Id', type: { kind: 'string' } }, { name: 'Name', type: { kind: 'string' } }, { name: 'Description', type: { kind: 'string' } }, { name: 'File', type: { kind: 'string' } }, { name: 'Tags', type: { kind: 'array', element: { kind: 'string' } } },
    ] };
export const nativeDataReportSampleIndexJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportGetSamplesTool+SampleIndex', constructorParameters: true, members: [
        { name: 'Samples', type: { kind: 'array', element: nativeDataReportSampleEntryJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    ] };
const components = new Set(['merge', 'append', 'group-by', 'data-filter', 'field-settings', 'remove-duplicate', 'data-output', 'sequence-flow']);
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function blank(value) { return value === null || isBuilderWhitespace(value); }
/** Entire original sample index/list/load handler, using the existing Catalog and Web serializer. */
export class NativeDataReportGetSamplesHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ExecuteAsync(component, sampleIds = null, cancellationToken) {
        const b = this.Bindings, resourceCatalog = b.ResourceCatalog, allowedResourceScopes = b.AllowedResourceScopes;
        if (!components.has(component))
            return NativeToolExecutionResult.Reject('datareport_sample_component_invalid', 'Select a supported Data Report component.');
        const requestedIds = sampleIds ?? [];
        if (requestedIds.length > 3 || any(requestedIds, id => id === null || isBuilderWhitespace(id)) || [...b.DistinctOrdinal(requestedIds)].length !== requestedIds.length)
            return NativeToolExecutionResult.Reject('datareport_sample_ids_invalid', 'Select at most three unique, non-empty indexed sample IDs.');
        const directory = `samples/datareport/components/${component ?? ''}`, indexDocument = await resourceCatalog.GetAsync(`${directory}/index.json`, allowedResourceScopes, cancellationToken);
        if (indexDocument === null)
            return NativeToolExecutionResult.Reject('datareport_sample_index_unavailable', `No teaching sample index is available for '${component ?? ''}'.`);
        const index = deserializeNativeJson(indexDocument.Content, nativeDataReportSampleIndexJsonType, 'web');
        if (index === null)
            invalidData(`Data Report sample index '${component ?? ''}' is invalid.`);
        const entries = index.Samples ?? invalidData(`Data Report sample index '${component ?? ''}' requires samples.`);
        if (any(entries, entry => entry === null || blank(entry.Id) || blank(entry.Name) || blank(entry.File)
            || b.IndexOfAny(entry.File, ['/', '\\', ':']) >= 0 || !n(entry.File).endsWith('.json')) || [...b.DistinctOrdinal(select(entries, entry => n(entry).Id))].length !== entries.length)
            invalidData(`Data Report sample index '${component ?? ''}' contains invalid or duplicated entries.`);
        if (requestedIds.length === 0)
            return NativeToolExecutionResult.Ok({ component, samples: select(entries, entry => ({ id: n(entry).Id, name: entry.Name, description: entry.Description, tags: entry.Tags })) });
        const indexed = b.Dictionary.ToOrdinal(entries, entry => n(entry).Id, entry => entry);
        if (any(requestedIds, id => !b.Dictionary.ContainsKey(indexed, id)))
            return NativeToolExecutionResult.Reject('datareport_sample_not_found', "Use only sample IDs from the selected component's index.");
        const loaded = [];
        for (const id of requestedIds) {
            const entry = b.Dictionary.Get(indexed, id), document = await resourceCatalog.GetAsync(`${directory}/${n(entry).File ?? ''}`, allowedResourceScopes, cancellationToken);
            if (document === null)
                return NativeToolExecutionResult.Reject('datareport_sample_unavailable', `Indexed sample '${id ?? ''}' is unavailable.`);
            const sample = new NativeJsonDocument(document.Content);
            try {
                loaded.push({ id, sample: sample.rootElement.clone() });
            }
            finally {
                sample.dispose();
            }
        }
        return NativeToolExecutionResult.Ok({ component, samples: loaded, instruction: 'Use only relevant confirmed structure. Replace example identities once and retain required field lineage/mappings; omit tool-owned positions. When preparing a new graph, leave conditions/filters/calculated expressions empty. Register the graph, then delegate filters by nodeId and formulas by nodeId/fieldId; Tools derive fields and apply child results. Do not copy sample tokens or resubmit the final Resource.' });
    }
}
export const nativeDataReportGetSamplesInputSchema = '{"type":"object","additionalProperties":false,"required":["component"],"properties":{"component":{"type":"string","enum":["merge","append","group-by","data-filter","field-settings","remove-duplicate","data-output","sequence-flow"]},"sampleIds":{"type":"array","maxItems":3,"uniqueItems":true,"items":{"type":"string","minLength":1},"description":"Omit or pass [] to list sample metadata. Otherwise use exact IDs returned by this component\'s index."}}}';
export const nativeDataReportGetSamplesParameters = [{ Name: 'component', ClrType: 'System.String', Description: "Exact component name from the tool's component enum.", Optional: false },
    { Name: 'sampleIds', ClrType: 'System.String[]', Description: 'Up to three exact indexed sample IDs, or [] to list available samples.', Optional: true, DefaultValue: null }, { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export class NativeDataReportGetSamplesTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_get_samples';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportGetSamplesTool.ToolName; }
    get EventDisplayName() { return 'Get Data Report Samples'; }
    get Description() { return 'List indexed teaching samples for one Data Report component, or load up to three exact sample IDs from that index. Samples explain configuration and references; they are not runtime defaults.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    get InputSchemaJson() { return nativeDataReportGetSamplesInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportGetSamplesHandler(this.Operations.GetExecutionBindings(context)), nativeDataReportGetSamplesParameters); }
}
