import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { getNativeExpressionSnapshotJson, nativeExpressionResourcePaths, nativeExpressionSampleSupportsScope, NativeJsonDictionary } from '../core/index.js';
import { NativeWorkflowExpressionAgentContext, NativeWorkflowExpressionState } from './native-expression-context.js';
import { getNativeExpressionCatalogJson } from './native-expression-catalog.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeChildArgument, nativeChildNotNull } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
export function createNativeExpressionSamplesHandler(services) {
    return async (sampleIds, signal) => {
        const requested = [];
        for (const value of sampleIds ?? [])
            if (!isBuilderWhitespace(value ?? '')) {
                const id = trimBuilderWhitespace(value);
                if (!requested.includes(id))
                    requested.push(id);
            }
        if (requested.length < 1 || requested.length > 3)
            nativeChildArgument('Select between one and three unique sample ids.', 'sampleIds');
        const index = getNativeExpressionSnapshotJson(services.ResourceSnapshot, nativeExpressionResourcePaths.SampleIndex), scope = services.AgentContext.GetRequired(services.ContextType).Requirements.Scope;
        const entries = new NativeJsonDictionary({ kind: 'json-element' });
        for (const item of index.getProperty('samples').enumerateArray()) {
            const id = item.getProperty('id').getString();
            const clone = item.clone();
            entries.add(id, clone);
        }
        const loaded = [];
        for (const id of requested) {
            const entry = entries.get(id);
            if (entry === undefined)
                nativeChildArgument(`Expression sample id '${id}' is not indexed.`, 'sampleIds');
            if (!nativeExpressionSampleSupportsScope(entry, scope))
                nativeChildArgument(`Expression sample id '${id}' does not support scope '${scope}'.`, 'sampleIds');
            const file = entry.getProperty('file').getString(), sample = await getNativeExpressionCatalogJson(services, `samples/workflow/expression/${file ?? ''}`, signal);
            loaded.push({ id, sample });
        }
        await services.AgentContext.UpdateStateAsync(services.ContextType, current => {
            nativeChildNotNull(current.State.LoadedSamples, 'first');
            const samples = new Set([...current.State.LoadedSamples, ...requested]);
            return new NativeWorkflowExpressionState({ ...current.State, LoadedSamples: [...samples].sort((a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1) });
        }, signal);
        return new NativeToolExecutionResult({ samples: loaded });
    };
}
export const nativeExpressionSamplesParameters = [
    { Name: 'sampleIds', ClrType: 'System.String[]', Description: 'One to three exact sample ids from the preloaded Expression sample index.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeExpressionGetSamplesTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'expression_get_samples';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeExpressionGetSamplesTool.ToolName; }
    get EventDisplayName() { return 'Get Expression Samples'; }
    get Description() { return 'Load up to three approved workflow Expression samples selected by exact id from the preloaded sample index.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeExpressionSamplesHandler(this.bindings.GetExecutionBindings(context)), nativeExpressionSamplesParameters); }
}
