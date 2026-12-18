// Complete DirectFormulaTool.cs Tool/Handler and Resolver, composed with the actual shared Context/Catalog.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { compileNativeJsonSchemaRaw, serializeNativeJson, NativeDirectFormulaBuilder, nativeDirectFormulaSourceSchemaPath, nativeDirectFormulaResourceScopes, nativeDirectFormulaCatalogPath } from '../core/index.js';
import { emptyNativeContextScope } from './native-context-scope.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeChildConfigurationError } from './native-child-errors.js';
export class NativeDirectFormulaResolver {
    host;
    #builder;
    constructor(host) {
        this.host = host;
        this.#builder = new NativeDirectFormulaBuilder(host.ContextOperations);
    }
    async ResolveAsync(source, signal) {
        const document = await this.host.ResourceCatalog.GetAsync(nativeDirectFormulaSourceSchemaPath, nativeDirectFormulaResourceScopes, signal);
        if (document === null)
            throw new NativeDirectFormulaBuildError('direct_formula_schema_unavailable', `Direct Formula source Schema '${nativeDirectFormulaSourceSchemaPath}' is unavailable.`);
        const schema = compileNativeJsonSchemaRaw(document.Content), validation = schema.evaluateListText(source.getRawText());
        if (!validation.valid) {
            const message = [...new Set(validation.diagnostics.flatMap(detail => Object.values(detail.errors)))].join('; ');
            throw new NativeDirectFormulaBuildError('direct_formula_source_invalid', isBuilderWhitespace(message) ? 'Direct Formula source does not match its Schema.' : message);
        }
        const kind = source.getProperty('kind').getString();
        if (kind === 'string' || kind === 'number' || kind === 'boolean' || kind === 'empty') {
            const optionalScope = this.host.ScopedRequirements(this.host.AgentContext.Current.RequirementsObject)?.ContextScope ?? null, hasContext = optionalScope !== null && optionalScope.Frames.length > 0;
            const scope = hasContext ? this.host.ResolveScope(optionalScope) : 'none', contextKind = hasContext ? this.host.ResolveContextKind(optionalScope) : 'none';
            const emptyCatalog = new NativeJsonElement(serializeNativeJson({}, { kind: 'object', name: 'System.Object', members: [] }, 'default'));
            return { Expression: this.#builder.Build(source, optionalScope ?? emptyNativeContextScope, emptyCatalog, scope, contextKind), Scope: scope, ContextKind: contextKind };
        }
        const scoped = this.host.ScopedRequirements(this.host.AgentContext.Current.RequirementsObject);
        if (scoped === null || scoped.ContextScope.Frames.length === 0)
            throw new NativeDirectFormulaBuildError('direct_formula_context_unavailable', 'Direct Formula requires a non-empty inherited Agent Context Scope.');
        const catalogDocument = await this.host.ResourceCatalog.GetAsync(nativeDirectFormulaCatalogPath, nativeDirectFormulaResourceScopes, signal);
        if (catalogDocument === null)
            throw new NativeDirectFormulaBuildError('direct_formula_catalog_unavailable', `Formula Catalog '${nativeDirectFormulaCatalogPath}' is unavailable.`);
        const catalog = new NativeJsonElement(catalogDocument.Content).clone(), scope = this.host.ResolveScope(scoped.ContextScope), contextKind = this.host.ResolveContextKind(scoped.ContextScope);
        return { Expression: this.#builder.Build(source, scoped.ContextScope, catalog, scope, contextKind), Scope: scope, ContextKind: contextKind };
    }
}
export const nativeDirectFormulaToolName = 'formula_build_direct';
export const nativeDirectFormulaEventPaths = Object.freeze(['source.kind', 'source.id', 'source.fieldId']);
/** Metadata and handler only; like Source, this does not register the Tool in an Agent ToolSet. */
export class NativeDirectFormulaTool {
    host;
    eventHost;
    static ToolName = nativeDirectFormulaToolName;
    #resolver;
    constructor(host, eventHost) {
        this.host = host;
        this.eventHost = eventHost;
        this.#resolver = new NativeDirectFormulaResolver(host);
    }
    get Name() { return nativeDirectFormulaToolName; }
    get EventDisplayName() { return 'Build Direct Formula'; }
    get Description() {
        return 'Build a complete one-token Formula without calling Formula Agent. Supports only string, number, '
            + 'boolean, empty, complete Workflow or Workflow-list variables, Temporary Variables, Filter Variables, '
            + 'and complete List Field references. Do not use it for platform elements, properties, functions, '
            + 'operators, or multi-token expressions.';
    }
    CreateEventDescription(call) {
        const host = this.eventHost ?? nativeChildConfigurationError('The original AIBuilderTool.DescribeEvent implementation is required.');
        return host.DescribeEvent(call, nativeDirectFormulaEventPaths);
    }
    CreateHandler() { return (source, signal) => this.ExecuteAsync(source, signal); }
    async ExecuteAsync(source, signal) {
        try {
            const resolution = await this.#resolver.ResolveAsync(source, signal);
            return NativeToolExecutionResult.Ok({ success: true, scope: resolution.Scope, contextKind: resolution.ContextKind, expression: resolution.Expression });
        }
        catch (error) {
            if (error instanceof NativeDirectFormulaBuildError)
                return NativeToolExecutionResult.Reject(error.Code, error.message, error.Details);
            throw error;
        }
    }
}
