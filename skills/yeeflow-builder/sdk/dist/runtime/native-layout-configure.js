import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeJsonDomNode as Node, NativeJsonDomArray as Arr, NativeJsonDomObject as Obj, NativeJsonDomValue as Val, NativeJsonSerializerError, deserializeNativeJson, nativeListObject, nativeListEnumerable, nativeJsonDomTypes, NativeDataListLayoutConfiguration, nativeDataListLayoutContract as contract, readNativeDataListLayoutDefinition, writeNativeDataListLayoutDefinition, nativeDataListFieldDefinitionJsonType, normalizeNativeDataListFieldDefinition, nativeLibraryDefaultFieldsSamplePath, selectNativeDataListDefaultViewFields, nativeDataListBusinessFields, nativeDataListDefaultViewColumns, validateAllNativeDataListLayouts, applyViewQueryChanges, queryChangesProperty, resolveNativeDataListLayoutFieldName } from '../core/index.js';
import { NativeListLayoutAgentContext } from './native-list-layout-context.js';
import { NativeDirectFormulaResolver } from './native-direct-formula.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildArgument } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
export const nativeLayoutFormulaContinuationJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListLayoutConfigureTool+FormulaContinuationState', constructorParameters: true,
    members: [
        { name: 'Formulas', type: { kind: 'array', element: { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListLayoutConfigureTool+FormulaTargetState', constructorParameters: true,
                    members: [{ name: 'Root', type: { kind: 'string' } }, { name: 'Pointer', type: { kind: 'string' } }] } } },
        { name: 'DirectFormulasApplied', type: { kind: 'int32' } },
    ],
};
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
const isJsonException = (error) => error instanceof NativeJsonSerializerError && (error.exceptionType === 'JsonException' || error.exceptionType === 'JsonReaderException');
const isArgumentException = (error) => error instanceof NativeChildRuntimeError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType);
/** Full original ExecuteAsync, composed with the shared original domain implementations and actual Factory services. */
export class NativeDataListLayoutConfigureHandler {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    async ExecuteAsync(operation, settings, type = null, layoutId = null, title = null, isDefault = null, isItemPerm = null, read = null, signal) {
        const services = this.Services, configuration = services.Configuration, context = services.AgentContext.GetRequired(services.ContextType);
        if (settings.valueKind !== 'Object')
            nativeChildArgument('settings must be an object.');
        const create = operation === 'create';
        let existing = null;
        if (!create) {
            try {
                existing = context.State.Definition === null ? context.Requirements.ExistingLayout : readNativeDataListLayoutDefinition(context.State.Definition.getRawText());
            }
            catch (error) {
                if (!isJsonException(error))
                    throw error;
                return NativeToolExecutionResult.Reject('datalist_layout_definition_invalid', 'The current layout definition is invalid. Reload the complete target layout, including LayoutID, before updating it.');
            }
            if (existing !== null && isBuilderWhitespace(existing.LayoutId ?? ''))
                return NativeToolExecutionResult.Reject('datalist_layout_definition_invalid', 'The current layout definition must contain a nonempty LayoutID. Reload the target layout before updating it.');
        }
        if (!create && existing === null)
            invalidOperation('update requires an existing target layout.');
        if (!create && !isBuilderWhitespace(layoutId ?? '') && trimBuilderWhitespace(layoutId) !== existing.LayoutId)
            nativeChildArgument('layoutId must match the trusted target layout when supplied.', 'layoutId');
        if (create && !isBuilderWhitespace(layoutId ?? ''))
            nativeChildArgument('layoutId is system-generated when creating a layout.', 'layoutId');
        const actualType = create ? type ?? nativeChildArgument('type is required when creating a layout.') : existing.Type;
        if (!create && type !== null && type !== actualType)
            invalidOperation('Layout Type is immutable; create a new layout to change view type.');
        if (!contract.IsKnownType(actualType))
            nativeChildArgument(`Unsupported layout Type '${actualType}'.`);
        const firstView = create && nativeListObject(context.Requirements.ViewIndex).length === 0;
        if (firstView && isDefault === false)
            nativeChildArgument('The first created view must be the default view.', 'isDefault');
        const queryChanges = settings.tryGetProperty(queryChangesProperty);
        if (queryChanges !== undefined && settings.tryGetProperty('query') !== undefined)
            return NativeToolExecutionResult.Reject('datalist_layout_query_invalid', 'Use either queryChanges or query.');
        for (const property of settings.enumerateObject()) {
            if (property.name === 'rowColor')
                nativeChildArgument('Configure LayoutView.rowColor with list_layout_configure_row_color after the layout has been created or updated; do not supply it in settings.');
            if (ordinalIgnoreCaseKey(property.name) === 'FILTER')
                nativeChildArgument('Configure LayoutView.filter with data_filter_configure after the layout has been created or updated; do not supply it in settings.');
            if (!contract.GetViewProperties(actualType).has(property.name) && property.name !== 'Ext1' && property.name !== queryChangesProperty)
                nativeChildArgument(`'${property.name}' is not valid for layout Type '${actualType}'.`);
        }
        configuration.RejectInlineExternalFilters(actualType, settings);
        const view = create ? await this.LoadViewAsync(actualType, signal) : configuration.Parse(existing.LayoutView)?.asObject() ?? configuration.Object();
        const ext1 = create ? await this.LoadExt1Async(actualType, signal) : configuration.Parse(existing.Ext1 ?? new NativeJsonElement('{}'))?.asObject() ?? configuration.Object();
        if (create)
            configuration.ClearSampleFieldReferences(actualType, view, ext1);
        if (create)
            configuration.SanitizeTypeSpecificProperties(actualType, view, ext1);
        let hasRequestedUrl = false;
        for (const property of settings.enumerateObject()) {
            if (property.name === queryChangesProperty)
                continue;
            if (property.name === 'Ext1') {
                if (property.value.valueKind !== 'Object')
                    nativeChildArgument('settings.Ext1 must be an object.');
                for (const item of property.value.enumerateObject()) {
                    configuration.ValidateExt1Property(actualType, item.name);
                    ext1.set(item.name, configuration.Parse(item.value));
                    hasRequestedUrl ||= item.name === 'Url';
                }
            }
            else {
                view.set(property.name, configuration.Parse(property.value));
                configuration.RemoveDisplayStyle(view.get(property.name));
            }
        }
        if (queryChanges !== undefined) {
            try {
                const current = view.get('query');
                const existing = !view.containsKey('query') ? undefined : current instanceof Arr ? [...current] : nativeChildArgument('The existing query must be an array.');
                const fields = context.Requirements.Fields;
                const result = applyViewQueryChanges(JSON.parse(queryChanges.getRawText()), existing, nativeListObject(context.Requirements.ListInfo).Type, [...nativeListEnumerable(fields)].map(field => nativeListObject(field)), name => resolveNativeDataListLayoutFieldName(name, fields, false), field => configuration.CreateQueryField(field), entry => {
                    const name = entry instanceof Obj ? entry.get('FieldName') : null;
                    const value = name instanceof Val ? name.tryGetValue(nativeJsonDomTypes.string) : null;
                    return value?.success ? value.value : null;
                }, entry => entry?.deepClone() ?? null, nativeChildArgument);
                view.set('query', configuration.Array(result));
            }
            catch (error) {
                if (!isArgumentException(error) && !isJsonException(error))
                    throw error;
                return NativeToolExecutionResult.Reject('datalist_layout_query_invalid', error.message);
            }
        }
        if (create)
            configuration.ApplyCreationDefaults(actualType, view, ext1);
        if (create || hasRequestedUrl) {
            const source = ext1.get('Url')?.getValue('System.String') ?? title ?? '';
            ext1.set('Url', configuration.String(configuration.CreateUniqueUrl(source, title, actualType, context.Requirements.ViewIndex, create ? null : existing?.LayoutId ?? null)));
        }
        if (create && actualType === 0 && settings.tryGetProperty('layout') === undefined) {
            let libraryFields = [];
            if (nativeListObject(context.Requirements.ListInfo).Type === 16) {
                const sample = await services.ResourceCatalog.GetAsync(nativeLibraryDefaultFieldsSamplePath, ['datalist'], signal) ?? invalidOperation('Document library field sample is unavailable.');
                libraryFields = deserializeNativeJson(sample.Content, { kind: 'array', element: nativeDataListFieldDefinitionJsonType }, 'context') ?? invalidData('Document library field sample is invalid.');
                for (const field of libraryFields)
                    normalizeNativeDataListFieldDefinition(field);
            }
            try {
                const selected = selectNativeDataListDefaultViewFields(nativeListObject(context.Requirements.ListInfo).Type, context.Requirements.Fields, nativeDataListBusinessFields(context.Requirements.Fields, libraryFields));
                view.set('layout', configuration.Parse(nativeDataListDefaultViewColumns(selected)));
            }
            catch (error) {
                if (!isArgumentException(error))
                    throw error;
                return NativeToolExecutionResult.Reject('datalist_default_view_fields_invalid', error.message);
            }
        }
        const metadataOnly = !create && [...settings.enumerateObject()].every(property => property.name === 'Ext1' && [...property.value.enumerateObject()].every(item => item.name === 'Url'));
        if (!metadataOnly) {
            configuration.NormalizeFieldReferences(actualType, view, ext1, context.Requirements.Fields, create ? null : existing.LayoutView, create || settings.tryGetProperty('layout') !== undefined, queryChanges === undefined && (create || settings.tryGetProperty('query') !== undefined), create, settings);
            if (create || ['DefaultColor', 'ColorClassSetting', 'ExternalSetting'].some(name => settings.tryGetProperty(name) !== undefined))
                configuration.NormalizeCalendarColors(actualType, view);
        }
        const formulaTargets = metadataOnly ? [] : configuration.FindFormulaTargets(view, ext1);
        let directFormulaCount = 0;
        for (const formula of formulaTargets.filter(item => item.DirectSource !== null)) {
            try {
                const resolution = await services.DirectFormulaResolver.ResolveAsync(formula.DirectSource, signal);
                const expression = configuration.Parse(resolution.Expression)?.asArray() ?? invalidData('Direct Formula returned an invalid layout expression token array.');
                configuration.ReplaceFormula(formula.Root === 'LayoutView' ? view : ext1, formula.Pointer, expression);
                directFormulaCount++;
            }
            catch (error) {
                if (!(error instanceof NativeDirectFormulaBuildError))
                    throw error;
                return NativeToolExecutionResult.Reject(error.Code, error.message, error.Details);
            }
        }
        const resolvedIsItemPerm = isItemPerm ?? existing?.IsItemPerm ?? false, requestedRead = read ?? existing?.Read ?? null;
        const unchangedPermissions = !create && (isItemPerm === null || isItemPerm === existing.IsItemPerm)
            && (read === null || Node.deepEquals(Node.serializeToNode(read, nativeJsonDomTypes.element, configuration.HashContext), Node.serializeToNode(existing.Read ?? new NativeJsonElement('[]'), nativeJsonDomTypes.element, configuration.HashContext)));
        let currentApplicationCategory = null;
        if (!unchangedPermissions && configuration.HasCurrentApplicationGroup(requestedRead)) {
            try {
                currentApplicationCategory = services.GetApplicationCategory(services.GetRequiredApplicationScope());
            }
            catch (error) {
                if (!services.IsValidationException(error))
                    throw error;
                return NativeToolExecutionResult.Reject('datalist_application_scope_invalid', error.message);
            }
        }
        const resolvedRead = unchangedPermissions ? existing?.Read ?? null : configuration.ValidateRead(resolvedIsItemPerm, requestedRead, currentApplicationCategory, read !== null);
        configuration.Validate(actualType, view, ext1, create);
        if (create)
            configuration.ValidateFieldContracts(actualType, view, context.Requirements.Fields);
        if (actualType === 100 && (create || settings.tryGetProperty('ExternalSetting') !== undefined))
            configuration.ValidateCalendarExternalSettings(view);
        const result = {
            LayoutId: create ? services.IdGenerator.NextStringId() : existing.LayoutId, Type: actualType, Title: title ?? (create ? '' : existing.Title),
            LayoutView: configuration.Element(view), Ext1: configuration.Element(ext1), Ext2: existing?.Ext2 ?? null, Ext3: existing?.Ext3 ?? null,
            IsDefault: isDefault ?? existing?.IsDefault ?? firstView, IsItemPerm: resolvedIsItemPerm, Read: resolvedRead, AdditionalProperties: existing?.AdditionalProperties ?? new Map(),
        };
        const allViews = [...nativeListEnumerable(context.Requirements.Layouts)].filter(item => nativeListObject(item).LayoutId !== result.LayoutId).map(nativeListObject);
        allViews.push(result);
        validateAllNativeDataListLayouts(allViews, nativeListObject(context.Requirements.ListInfo).Type, false);
        await services.AgentContext.SetDefinitionAsync(new NativeJsonElement(writeNativeDataListLayoutDefinition(result), { maxDepth: 224 }), signal);
        const formulas = formulaTargets.filter(item => item.Requirement !== null);
        if (formulas.length > 0) {
            const sequence = await services.CreateChildAgentSequenceAsync(formulas.map(formula => nativeChildAgentRequest({
                AgentType: 'WorkflowFormulaAgent', DisplayTitle: 'Configure Data List layout formula', TargetObjectKey: `${result.LayoutId ?? ''}:${formula.Pointer}`,
                UserMessage: `Use the expression editor to generate the value for Data List layout property '${formula.Pointer}'. ${formula.Requirement ?? ''} Return one non-empty formula token array only.`,
            })), signal);
            const state = { Formulas: formulas.map(formula => ({ Root: formula.Root, Pointer: formula.Pointer })), DirectFormulasApplied: directFormulaCount };
            return NativeToolExecutionResult.WaitForChildAgents(sequence, state, services.StorageSerializer);
        }
        return NativeToolExecutionResult.Ok({ configured: true, layoutId: result.LayoutId, type: actualType, formulasApplied: directFormulaCount, directFormulasApplied: directFormulaCount });
    }
    async LoadViewAsync(type, signal) { return this.LoadSamplePropertyAsync(type, 'LayoutView', signal); }
    async LoadExt1Async(type, signal) { return this.LoadSamplePropertyAsync(type, 'Ext1', signal); }
    async LoadSamplePropertyAsync(type, property, signal) {
        const document = await this.Services.ResourceCatalog.GetAsync(contract.GetSamplePath(type), ['datalist/layout'], signal) ?? invalidOperation('Layout sample is unavailable.');
        const root = nativeListObject(Node.parse(document.Content, undefined, {}, this.Services.Configuration.HashContext)).asObject();
        return nativeListObject(root.get(property)).asObject();
    }
}
export class NativeDataListLayoutConfigureContinuation {
    Services;
    Resume;
    constructor(Services, Resume) {
        this.Services = Services;
        this.Resume = Resume;
    }
    async ResumeAsync(context, signal) {
        const state = deserializeNativeJson(this.Resume.GetContinuationState(context).getRawText(), nativeLayoutFormulaContinuationJsonType, 'default')
            ?? invalidData('Layout formula continuation state is invalid.');
        const children = nativeListObject(this.Resume.GetChildResults(context)), formulas = nativeListObject(state.Formulas);
        if (children.length !== formulas.length)
            return NativeToolExecutionResult.Reject('datalist_layout_formula_result_count_invalid', 'Formula Agent did not produce every expected layout formula.');
        const layoutContext = this.Services.AgentContext.GetRequired(this.Services.ContextType), configuration = this.Services.Configuration;
        const layout = layoutContext.State.Definition === null ? null : readNativeDataListLayoutDefinition(layoutContext.State.Definition.getRawText());
        if (layout === null)
            invalidData('Current layout definition is missing.');
        const view = configuration.Parse(layout.LayoutView)?.asObject() ?? invalidData('Current LayoutView is invalid.');
        const ext1 = configuration.Parse(layout.Ext1 ?? new NativeJsonElement('{}'))?.asObject() ?? invalidData('Current Ext1 is invalid.');
        for (let index = 0; index < formulas.length; index++) {
            const target = formulas[index], child = nativeListObject(children[index]);
            // Source short-circuits IsSuccessful before it reads Artifact.
            const artifact = this.Resume.IsSuccessful(child) ? this.Resume.GetArtifact(child) : null;
            if (artifact === null || artifact.ArtifactType !== 'workflow-formula-expression')
                return NativeToolExecutionResult.Reject('datalist_layout_formula_agent_failed', 'Formula Agent did not produce a layout formula expression.');
            const formula = Node.parse(artifact.Content, undefined, {}, configuration.HashContext)?.asArray() ?? invalidData('Formula Agent returned an invalid expression token array.');
            if (formula.count === 0)
                invalidData('Formula Agent returned an empty expression token array.');
            configuration.ReplaceFormula(nativeListObject(target).Root === 'LayoutView' ? view : ext1, nativeListObject(target).Pointer, formula);
        }
        const completed = { ...layout, LayoutView: configuration.Element(view, 'context'), Ext1: configuration.Element(ext1, 'context') };
        await this.Services.AgentContext.SetDefinitionAsync(new NativeJsonElement(writeNativeDataListLayoutDefinition(completed), { maxDepth: 224 }), signal);
        return NativeToolExecutionResult.Ok({ configured: true, formulasApplied: formulas.length + state.DirectFormulasApplied, directFormulasApplied: state.DirectFormulasApplied, layoutId: completed.LayoutId });
    }
}
export const nativeLayoutConfigureParameters = [
    { Name: 'operation', ClrType: 'System.String', Description: null, Optional: false }, { Name: 'settings', ClrType: 'System.Text.Json.JsonElement', Description: null, Optional: false },
    { Name: 'type', ClrType: 'System.Nullable<System.Int32>', Description: null, Optional: true, DefaultValue: null },
    ...['layoutId', 'title'].map(Name => ({ Name, ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null })),
    ...['isDefault', 'isItemPerm'].map(Name => ({ Name, ClrType: 'System.Nullable<System.Boolean>', Description: null, Optional: true, DefaultValue: null })),
    { Name: 'read', ClrType: 'System.Nullable<System.Text.Json.JsonElement>', Description: null, Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Only Source overrides; registration, policy, schema/reflection and invocation use the unique shared Base/Factory. */
export class NativeDataListLayoutConfigureTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'list_layout_configure';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeDataListLayoutConfigureTool.ToolName; }
    get EventDisplayName() { return 'Configure Data List Layout'; }
    get Description() { return 'Create or update one Data List layout. settings are strictly limited by layout Type; never pass raw LayoutView or Ext1. A formula-valued setting may use a {formulaDirectSource:...} wrapper only when its complete value is one supported direct Formula source.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return nativeLayoutConfigureInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['operation', 'type', 'title']); }
    CreateHandler(context) {
        const handler = new NativeDataListLayoutConfigureHandler(this.bindings.GetExecutionServices(context));
        return this.bindings.BindHandler((...args) => handler.ExecuteAsync(...args), nativeLayoutConfigureParameters);
    }
    CreateContinuationHandler(context) {
        const continuation = new NativeDataListLayoutConfigureContinuation(this.bindings.GetExecutionServices(context), this.bindings.Resume);
        return this.bindings.BindContinuation((resume, cancellationToken) => continuation.ResumeAsync(resume, cancellationToken));
    }
}
export const nativeLayoutConfigureInputSchema = '{"type":"object","additionalProperties":false,"required":["operation","settings"],"properties":{"operation":{"type":"string","enum":["create","update"]},"type":{"type":"integer","enum":[0,100,102,104,105,998,999]},"layoutId":{"type":"string"},"title":{"type":"string"},"isDefault":{"type":"boolean"},"isItemPerm":{"type":"boolean"},"read":{"type":"array","description":"View-permission principals. Persisted entries use uppercase ID, Name, and numeric Type: 1=user, 2=organization, 3=user group. For a current-application Type 3 group, pass currentApplicationGroup:true; the tool fills the required category metadata from trusted application context. For a global Type 3 group, omit Attr and currentApplicationGroup."},"settings":{"type":"object"}}}';
