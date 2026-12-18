import { NativeJsonDomNode as Node, nativeListObject as n, parseNativeWorkflowNodeSampleIndex, normalizeNativeWorkflowNodeSampleValues, isNativeWorkflowNodeSampleTypeSafe } from '../core/index.js';
import { NativeChildRuntimeError, nativeChildArgument } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
export async function getNativeWorkflowNodeSampleEntries(services, type, ct) {
    const document = await n(services.ResourceCatalog).GetAsync(`samples/workflow/node/${type}/index.json`, ['workflow/node'], ct);
    return document === null ? [] : parseNativeWorkflowNodeSampleIndex(document.Content, type, services, services.JsonDomHashContext);
}
export async function getNativeWorkflowNodeSampleIndex(services, type, ct) {
    return (await getNativeWorkflowNodeSampleEntries(services, type, ct)).map(entry => ({ id: entry.Id, name: entry.Name, description: entry.Description, tags: entry.Tags }));
}
export async function getNativeWorkflowNodeSamples(services, types, sampleIds, ct) {
    const requestedTypes = normalizeNativeWorkflowNodeSampleValues(types, 'types'), requestedIds = normalizeNativeWorkflowNodeSampleValues(sampleIds, 'sampleIds');
    if (requestedTypes.length > 3)
        nativeChildArgument('Select at most three unique node types.', 'types');
    if (requestedIds.length > 3)
        nativeChildArgument('Select at most three unique sample ids.', 'sampleIds');
    if (requestedTypes.some(type => !isNativeWorkflowNodeSampleTypeSafe(type)))
        nativeChildArgument('Node types must be exact stencil names.', 'types');
    const indexed = new Map();
    for (const type of requestedTypes)
        for (const entry of await getNativeWorkflowNodeSampleEntries(services, type, ct)) {
            if (indexed.has(entry.Id))
                throw new NativeChildRuntimeError('InvalidDataException', `Teaching sample id '${entry.Id}' is duplicated across the requested node types.`);
            indexed.set(entry.Id, { Type: type, File: entry.File });
        }
    const loaded = [];
    for (const id of requestedIds) {
        const entry = indexed.get(id);
        if (entry === undefined)
            nativeChildArgument(`Workflow node sample id '${id}' is not indexed for the requested types.`, 'sampleIds');
        const document = await services.ResourceCatalog.GetAsync(`samples/workflow/node/${entry.Type}/${entry.File}`, ['workflow/node'], ct);
        if (document === null)
            throw new NativeChildRuntimeError('InvalidDataException', `Indexed workflow node sample '${id}' was not found.`);
        const sample = Node.parse(document.Content, undefined, {}, services.JsonDomHashContext);
        if (sample === null)
            throw new NativeChildRuntimeError('InvalidDataException', `Workflow node sample '${id}' is not valid JSON.`);
        loaded.push({ id, type: entry.Type, sample });
    }
    return new NativeToolExecutionResult({ samples: loaded, instruction: 'Use these as teaching references only. Keep only relevant structure and replace all example-specific values with current-workflow values.' });
}
export class NativeWorkflowNodesGetSamplesTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_get_samples';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesGetSamplesTool.ToolName; }
    get EventDisplayName() { return 'Get Workflow Node Samples'; }
    get Description() { return 'Load up to three approved teaching samples by exact id for selected workflow node types. Use only when the build guide is insufficient for a specialized configuration.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["types","sampleIds"],"properties":{"types":{"type":"array","minItems":1,"maxItems":3,"uniqueItems":true,"items":{"type":"string","minLength":1}},"sampleIds":{"type":"array","minItems":1,"maxItems":3,"uniqueItems":true,"items":{"type":"string","minLength":1}}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) {
        const services = this.bindings.GetExecutionBindings(context);
        return this.bindings.BindHandler((...args) => getNativeWorkflowNodeSamples(services, ...args), [
            { Name: 'types', ClrType: 'System.String[]', Description: 'One to three exact node types from the completed build guide.', Optional: false },
            { Name: 'sampleIds', ClrType: 'System.String[]', Description: "One to three exact ids from those types' teachingSamples metadata.", Optional: false },
            { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: false },
        ]);
    }
}
