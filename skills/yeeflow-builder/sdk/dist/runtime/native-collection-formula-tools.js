import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, nativeJsonDomTypes, NativeCollectionSceneToolSupport, NativeFormJsonPointer, nativeListObject as n } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeControlQueryFormulaSupport } from './native-control-query-formula-support.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function argument(message, name) { throw new NativeChildRuntimeError('ArgumentException', `${message} (Parameter '${name}')`, null, name); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Entire original CollectionApplyFormulaTool.Handler.ApplyAsync, including ordered pending removal and state write. */
export class NativeCollectionFormulaHandler {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    async ApplyAsync(path, formulaArtifactRunId, fields = null, cancellationToken) {
        const b = this.Context, current = b.AgentContext.GetRequired(b.ContextType), root = b.Support.GetCurrentDefinition(current);
        const collection = NativeCollectionSceneToolSupport.GetPrimaryCollection(root, n(current.State).SelectedSample?.PrimaryCollectionNodeId ?? null), fullText = path === '/attrs/data/fulltext';
        let properties = await b.Support.LoadControlConfigurationsAsync('collection', cancellationToken), property = null;
        for (const segment of NativeFormJsonPointer.Parse(path)) {
            property = properties.get(segment)?.asObject() ?? argument('Path is not documented by the Collection Schema.', 'path');
            properties = property.get('properties')?.asObject() ?? new Obj(undefined, undefined, b.HashContext);
        }
        if (!fullText && (property?.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) !== true || property.get('valueType')?.getValue(nativeJsonDomTypes.string) !== 'array'))
            argument('Path must be a Collection Schema-marked isFormula array property.', 'path');
        const pending = b.ClonePendingFormulaArtifacts(n(current.State).PendingFormulaArtifacts), removed = b.RemovePendingFormulaArtifact(pending, formulaArtifactRunId);
        if (!removed.Removed)
            argument('Formula artifact must be pending and can only be consumed once.', 'formulaArtifactRunId');
        const expression = Node.parse(n(removed.Value).Expression.getRawText(), undefined, {}, b.HashContext)?.asArray() ?? invalidData('Formula artifact must contain an expression array.');
        if (expression.count === 0)
            invalidData('Formula artifact must contain a non-empty expression array.');
        if (path === '/attrs/data/sortingfilter')
            b.Query.ValidateSorting(b, collection, expression);
        const value = fullText ? await b.Query.BuildFullTextAsync(b, collection, fields, expression, cancellationToken) : expression;
        NativeFormJsonPointer.Set(collection, path, value);
        await b.AgentContext.UpdateStateAsync(b.ContextType, state => b.WithCollectionState(state.State, () => ({ Definition: b.SerializeDefaultNodeToElement(root), PendingFormulaArtifacts: pending })), cancellationToken);
        return new Result({ applied: true, path });
    }
}
export const nativeCollectionFormulaParameters = [
    { Name: 'path', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'formulaArtifactRunId', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'fields', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: null, Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeCollectionApplyFormulaTool extends NativeAIBuilderTool {
    Bindings;
    constructor(Bindings) {
        super(createNativeBuilderToolPlatform(Bindings.Base, Bindings.Factory));
        this.Bindings = Bindings;
    }
    get Name() { return 'collection_apply_formula'; }
    get EventDisplayName() { return 'Apply Collection Formula'; }
    get Description() { return 'Apply one pending Formula artifact to one exact Schema-marked isFormula array property of the Collection root. Use /attrs/data/fulltext with fields for keyword search on the bound non-Data-Report source; /attrs/data/sortingfilter accepts only a direct sorting-filters variable. Paths are relative to the primary Collection, including scene layouts. Data filters and display rules use their dedicated Tools; never pass Formula tokens.'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) { return this.Bindings.BindHandler(new NativeCollectionFormulaHandler(this.Bindings.GetExecutionBindings(context)), nativeCollectionFormulaParameters); }
}
