// Complete FormulaSearchResourcesTool/FormulaGetResourcesTool and their real Catalog/SDK binding.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { getNativeFormulaSnapshotJson, nativeFormulaResourcePaths, nativeFormulaResourceArgument, findNativeFormulaFunction, nativeFormulaFunctionSupportsScope, filterNativeFormulaSampleIndex, searchNativeFormulaCatalog, selectNativeFormulaFunctionIndex, searchNativeFormulaFunctionIndex, selectNativeHighConfidenceFormulaFunctions, searchNativeFormulaSampleIndex, normalizeNativeFormulaResourceNames, mergeNativeFormulaLoadedResources, NativeJsonDomNode, NativeJsonDictionary, serializeNativeJson, createNativeDirectFormulaContextOperations } from '../core/index.js';
import { NativeWorkflowFormulaAgentContext, NativeWorkflowFormulaState } from './native-formula-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeFormBuilderToolPlatform } from './native-form-init-tools.js';
import { tryGetNativeFormulaCatalogJson } from './native-formula-catalog.js';
export const nativeFormulaSearchResourcesParameters = [
    { Name: 'catalogSections', ClrType: 'System.String[]', Description: 'Exact catalog section names needed by the task.', Optional: true, DefaultValue: null },
    { Name: 'queries', ClrType: 'System.String[]', Description: 'One to four short English searches for discovering relevant functions. Omit when every required function name is already known.', Optional: true, DefaultValue: null },
    { Name: 'functionNames', ClrType: 'System.String[]', Description: 'Exact function names already known from the task or instructions. Exact selection avoids unrelated search matches.', Optional: true, DefaultValue: null },
    { Name: 'sampleQueries', ClrType: 'System.String[]', Description: 'One to four short English searches for specialized Formula samples. Omit when no Formula sample is needed.', Optional: true, DefaultValue: null },
    { Name: 'includeLiteralsAndOperators', ClrType: 'System.Boolean', Description: 'Return literal and operator token definitions only when the expression needs literals or operators.', Optional: true, DefaultValue: false },
    { Name: 'includeDefaultSample', ClrType: 'System.Boolean', Description: 'Return the scope-sensitive default Formula sample only when its basic token sequence is needed.', Optional: true, DefaultValue: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export const nativeFormulaGetResourcesParameters = [
    { Name: 'sampleIds', ClrType: 'System.String[]', Description: 'Zero to three exact Formula sample ids from the supplied Sample Index.', Optional: true, DefaultValue: null },
    { Name: 'functionNames', ClrType: 'System.String[]', Description: 'Exact function names from the supplied Function Index.', Optional: true, DefaultValue: null },
    { Name: 'functionSampleNames', ClrType: 'System.String[]', Description: 'Subset of functionNames whose standard examples are also required. Usually omit because every Function Schema contains an authoritative usage shape.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
function unavailable(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function executionSchema(schema, context) {
    const node = NativeJsonDomNode.parse(schema.getRawText(), undefined, {}, context.JsonDomHashContext);
    if (node === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const object = node.asObject();
    object.remove('scope');
    return new NativeJsonElement(object.toJsonString('default'));
}
export class NativeFormulaSearchResourcesTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeFormBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    static ToolName = 'formula_search_resources';
    get Name() { return NativeFormulaSearchResourcesTool.ToolName; }
    get EventDisplayName() { return 'Search Formula Resources'; }
    get Description() { return 'Search scope-filtered Formula resources. Returns requested catalog sections, compact function signatures, full Schemas for exact or high-confidence function matches, and only explicitly requested optional examples.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Parameters() { return nativeFormulaSearchResourcesParameters; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeFormulaSearchResourcesHandler(this.bindings.GetExecutionBindings(context)), this.Parameters);
    }
}
export function createNativeFormulaSearchResourcesHandler(context) {
    return async (catalogSections = null, queries = null, functionNames = null, sampleQueries = null, includeLiteralsAndOperators = false, includeDefaultSample = false, signal) => {
        const formula = context.AgentContext.GetRequired(context.FormulaContextType), scope = formula.Requirements.Scope, contextKind = formula.Requirements.ContextKind;
        const snapshot = (path) => getNativeFormulaSnapshotJson(context.ResourceSnapshot, path);
        const catalog = searchNativeFormulaCatalog(snapshot(nativeFormulaResourcePaths.Catalog), scope, contextKind, catalogSections ?? [], context.JsonDomHashContext, includeLiteralsAndOperators);
        const exact = normalizeNativeFormulaResourceNames(functionNames);
        if (exact.length > 8)
            nativeFormulaResourceArgument('Select no more than eight exact Formula functions.', 'functionNames');
        const discovery = normalizeNativeFormulaResourceNames(queries);
        const functionIndex = exact.length > 0 && discovery.length === 0
            ? selectNativeFormulaFunctionIndex(snapshot(nativeFormulaResourcePaths.FunctionIndex), scope, exact)
            : searchNativeFormulaFunctionIndex(snapshot(nativeFormulaResourcePaths.FunctionIndex), scope, exact.length === 0 ? discovery : discovery.map((value, index) => index === 0 ? `${exact.join(' ')} ${value}` : value), context.InvariantTextContext);
        const contextReferences = createNativeDirectFormulaContextOperations(context.TargetFieldCodec).BuildContextReferences(formula.Requirements.ContextScope, scope, contextKind);
        const result = new Map([['scope', scope], ['contextKind', contextKind], ['catalog', catalog], ['contextReferences', contextReferences], ['functionIndex', functionIndex]]);
        const expandedNames = [...new Set([...exact, ...selectNativeHighConfidenceFormulaFunctions(snapshot(nativeFormulaResourcePaths.FunctionIndex), scope, discovery, Math.max(0, 8 - exact.length), context.InvariantTextContext)])].slice(0, 8).sort((a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1);
        const expanded = [], completeIndex = snapshot(nativeFormulaResourcePaths.FunctionIndex);
        for (const name of expandedNames) {
            const indexed = findNativeFormulaFunction(completeIndex, name);
            if (indexed === null || !nativeFormulaFunctionSupportsScope(indexed, scope))
                continue;
            const schema = await tryGetNativeFormulaCatalogJson(context, `schemas/workflow/function/${name ?? ''}/schema.json`, signal);
            if (schema === null)
                continue;
            expanded.push(new Map([['name', name], ['schema', executionSchema(schema, context)]]));
        }
        if (expanded.length > 0) {
            result.set('expandedFunctions', expanded);
            const loaded = expanded.map(value => value.get('name'));
            await context.AgentContext.UpdateStateAsync(context.FormulaContextType, current => new NativeWorkflowFormulaState({ ...current.State,
                LoadedFunctions: mergeNativeFormulaLoadedResources(current.State.LoadedFunctions, loaded) }), signal);
        }
        const requestedSamples = normalizeNativeFormulaResourceNames(sampleQueries);
        if (requestedSamples.length > 0)
            result.set('sampleIndex', searchNativeFormulaSampleIndex(snapshot(nativeFormulaResourcePaths.SampleIndex), scope, contextKind, requestedSamples, context.JsonDomHashContext, context.InvariantTextContext));
        if (includeDefaultSample)
            result.set('defaultSample', scope === 'dashboard'
                ? new NativeJsonElement(serializeNativeJson([{ type: 'str', value: 'Example text' }], { kind: 'array', element: { kind: 'object', name: 'System.Object', members: [
                            { name: 'type', type: { kind: 'string' } }, { name: 'value', type: { kind: 'string' } },
                        ] } })) : snapshot(scope === 'list.field' || scope === 'list.form' ? nativeFormulaResourcePaths.ListFieldDefaultSample : nativeFormulaResourcePaths.DefaultSample));
        return new NativeToolExecutionResult(result);
    };
}
export class NativeFormulaGetResourcesTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeFormBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    static ToolName = 'formula_get_resources';
    get Name() { return NativeFormulaGetResourcesTool.ToolName; }
    get EventDisplayName() { return 'Get Formula Resources'; }
    get Description() { return 'Load selected Formula samples and exact function Schemas in one call. Function examples are returned only when explicitly requested.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Parameters() { return nativeFormulaGetResourcesParameters; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeFormulaGetResourcesHandler(this.bindings.GetExecutionBindings(context)), this.Parameters);
    }
}
export function createNativeFormulaGetResourcesHandler(context) {
    return async (sampleIds = null, functionNames = null, functionSampleNames = null, signal) => {
        const requestedSamples = normalizeNativeFormulaResourceNames(sampleIds), requestedFunctions = normalizeNativeFormulaResourceNames(functionNames), requestedFunctionSamples = normalizeNativeFormulaResourceNames(functionSampleNames);
        if (requestedSamples.length > 3)
            nativeFormulaResourceArgument('Select no more than three unique Formula sample ids.', 'sampleIds');
        if (requestedFunctions.length > 8)
            nativeFormulaResourceArgument('Select no more than eight unique Formula functions.', 'functionNames');
        if (requestedFunctionSamples.some(value => !requestedFunctions.includes(value)))
            nativeFormulaResourceArgument('Every requested Function sample must also appear in functionNames.', 'functionSampleNames');
        if (!requestedSamples.length && !requestedFunctions.length)
            nativeFormulaResourceArgument('Select at least one Formula sample or function resource.');
        const formula = context.AgentContext.GetRequired(context.FormulaContextType), scope = formula.Requirements.Scope;
        const snapshot = (path) => getNativeFormulaSnapshotJson(context.ResourceSnapshot, path);
        const filteredSamples = filterNativeFormulaSampleIndex(snapshot(nativeFormulaResourcePaths.SampleIndex), scope, formula.Requirements.ContextKind, context.JsonDomHashContext);
        const indexedSamples = new NativeJsonDictionary({ kind: 'json-element' });
        for (const value of filteredSamples.getProperty('samples').enumerateArray()) {
            const id = value.getProperty('id').getString();
            indexedSamples.add(id, value.clone());
        }
        const samples = [];
        for (const id of requestedSamples) {
            const entry = indexedSamples.get(id);
            if (entry === undefined)
                nativeFormulaResourceArgument(`Formula sample id '${id}' is not available for the current context.`, 'sampleIds');
            const file = entry.getProperty('file').getString();
            samples.push({ id, sample: snapshot(`samples/workflow/formula/${file ?? ''}`) });
        }
        const functionIndex = snapshot(nativeFormulaResourcePaths.FunctionIndex), functions = [];
        for (const name of requestedFunctions) {
            const indexed = findNativeFormulaFunction(functionIndex, name);
            if (indexed === null)
                nativeFormulaResourceArgument(`Formula function '${name}' is not present in the supplied Function Index.`, 'functionNames');
            if (!nativeFormulaFunctionSupportsScope(indexed, scope))
                nativeFormulaResourceArgument(`Formula function '${name}' does not support scope '${scope}'.`, 'functionNames');
            const schema = await tryGetNativeFormulaCatalogJson(context, `schemas/workflow/function/${name}/schema.json`, signal)
                ?? unavailable(`Formula function Schema '${name}' is unavailable.`);
            const loaded = new Map([['name', name], ['schema', executionSchema(schema, context)]]);
            if (requestedFunctionSamples.includes(name))
                loaded.set('sample', await tryGetNativeFormulaCatalogJson(context, `samples/workflow/function/${name}/default.json`, signal)
                    ?? unavailable(`Formula function Sample '${name}' is unavailable.`));
            functions.push(loaded);
        }
        await context.AgentContext.UpdateStateAsync(context.FormulaContextType, current => {
            const LoadedSamples = mergeNativeFormulaLoadedResources(current.State.LoadedSamples, requestedSamples);
            const LoadedFunctions = mergeNativeFormulaLoadedResources(current.State.LoadedFunctions, requestedFunctions);
            return new NativeWorkflowFormulaState({ ...current.State, LoadedSamples, LoadedFunctions });
        }, signal);
        return new NativeToolExecutionResult({ scope, samples, functions });
    };
}
