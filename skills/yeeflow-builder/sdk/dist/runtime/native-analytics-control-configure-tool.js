import { NativeJsonElement } from '../contracts/native-json-element.js';
import { emptyNativeContextScope } from '../contracts/native-context-scope.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeAnalyticsControlConfiguration, NativeAnalyticsFormulaRequest, NativeAnalyticsDirectFormulaRequest, NativeAnalyticsConfigurationContinuationState, nativeAnalyticsConfigurationContinuationJsonType, nativeAnalyticsControlSchemaDirectory, nativeAnalyticsControlSchemaScopes, nativeAnalyticsFilterOperators, applyNativeDashboardTrustedFieldMeasure, applyNativeDashboardTrustedSort, NativeControlOperationKind, deserializeNativeJson, nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeAnalyticsVariableReferences } from './native-analytics-variable-references.js';
import { NativeDirectFormulaResolver } from './native-direct-formula.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function argument(message, parameter) { throw new NativeChildRuntimeError('ArgumentException', parameter === undefined ? message : `${message} (Parameter '${parameter}')`, null, parameter ?? null); }
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeAnalyticsControlConfigureHandler {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    async ConfigureAsync(label = null, source = null, variant = null, rows = null, columns = null, values = null, filters = null, sort = null, scaleRange = null, cancellationToken) {
        const b = this.Context, control = b.Support.GetCurrentDefinition(b.AgentContext.Current), type = b.Core.RequireAnalyticsType(control), operation = b.Support.ReadOperation(b.AgentContext.Current);
        const configurationNode = b.Core.Object();
        for (const [name, value] of [['label', label], ['source', source], ['variant', variant], ['rows', rows], ['columns', columns], ['values', values], ['filters', filters], ['sort', sort], ['scaleRange', scaleRange]])
            b.Core.AddConfigurationValue(configurationNode, name, value);
        if (b.AgentContext.Current.AgentType === 'DashboardAnalyticsControlAgent') {
            const analytics = b.AgentContext.GetRequired(b.AnalyticsContextType);
            applyNativeDashboardTrustedFieldMeasure(configurationNode, n(analytics.Requirements).ControlIntent, b.IntentOperations, type === 'pivot-table');
            applyNativeDashboardTrustedSort(configurationNode, n(analytics.Requirements).ControlIntent, b.IntentOperations);
        }
        const configuration = b.SerializeDefaultNodeToElement(configurationNode), extension = control.get('exts')?.asObject() ?? b.Core.Object();
        control.set('exts', extension);
        b.Core.ConfigureExtensionEnvelope(extension, type, text(control.get('id')));
        const exts = b.Core.GetOrCreateExtensionAttributes(extension);
        const labelElement = configuration.tryGetProperty('label');
        if (labelElement !== undefined) {
            control.set('label', str(b.Core.ReadNonEmptyString(labelElement, 'configuration.label')));
            if (type === 'dashboard-chart')
                exts.set('label', n(control.get('label')).deepClone());
        }
        const sourceElement = configuration.tryGetProperty('source');
        if (sourceElement !== undefined)
            b.Core.ConfigureSource(exts, sourceElement);
        else if (operation.Kind === NativeControlOperationKind.Create)
            argument('Creating an analytics control requires configuration.source.', 'configuration');
        const settings = exts.get('settings')?.asObject() ?? b.Core.Object();
        exts.set('settings', settings);
        b.Core.EnsureCreateSelections(type, operation, configuration);
        const rowsElement = configuration.tryGetProperty('rows');
        if (rowsElement !== undefined)
            settings.set('rows', b.Core.BuildDimensions(rowsElement, type === 'pivot-table', 'rows'));
        const columnsElement = configuration.tryGetProperty('columns');
        if (columnsElement !== undefined)
            settings.set('columns', b.Core.BuildDimensions(columnsElement, type === 'pivot-table', 'columns'));
        else if (type === 'pivot-table' && operation.Kind === NativeControlOperationKind.Create)
            settings.set('columns', new Arr());
        if (type === 'pivot-table' && b.Core.Count(settings, 'columns') === 0) {
            const attrs = control.get('attrs');
            if (attrs instanceof Obj)
                attrs.set('columns', b.Core.Object());
        }
        const valuesElement = configuration.tryGetProperty('values');
        if (valuesElement !== undefined)
            settings.set('values', b.Core.BuildMeasures(valuesElement, type));
        const variantElement = configuration.tryGetProperty('variant');
        if (variantElement !== undefined)
            b.Core.ConfigureVariant(exts, type, variantElement);
        const rangeElement = configuration.tryGetProperty('scaleRange');
        if (rangeElement !== undefined)
            b.Core.ConfigureScaleRange(exts, type, rangeElement);
        const sortElement = configuration.tryGetProperty('sort');
        if (sortElement !== undefined) {
            const supported = await this.LoadSupportedSortsAsync(b.ResourceCatalog, type, cancellationToken);
            b.Core.ConfigureSort(settings, sortElement, supported);
        }
        const formulas = [], directFormulas = [], filtersElement = configuration.tryGetProperty('filters');
        if (filtersElement !== undefined)
            settings.set('Conditions', this.BuildFilters(filtersElement, formulas, directFormulas, b.ScopedRequirements(n(b.AgentContext.Current).RequirementsObject)?.ContextScope ?? emptyNativeContextScope));
        else if (operation.Kind === NativeControlOperationKind.Create)
            settings.set('Conditions', new Arr());
        if (settings.get('preConditions') === null)
            settings.set('preConditions', null);
        if (directFormulas.length > 0) {
            const conditions = n(settings.get('Conditions')).asArray();
            for (const direct of directFormulas)
                try {
                    const resolution = await b.DirectFormulaResolver.ResolveAsync(direct.Source, cancellationToken), filter = b.Single(where(conditions, node => node instanceof Obj), item => text(item.get('key')) === direct.Key);
                    filter.set('right', Node.parse(resolution.Expression.getRawText(), undefined, {}, b.HashContext));
                    filter.set('showCus', Val.create(false, nativeJsonDomTypes.boolean));
                }
                catch (error) {
                    if (!(error instanceof NativeDirectFormulaBuildError))
                        throw error;
                    return Result.Reject(error.Code, error.message, error.Details);
                }
        }
        b.Core.ValidateSettings(type, settings);
        if (formulas.length === 0) {
            await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(control), cancellationToken);
            return new Result({ configured: true, controlType: type, formulasApplied: directFormulas.length, directFormulasApplied: directFormulas.length });
        }
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(control), cancellationToken);
        const sequence = await b.CreateChildAgentSequenceAsync([...select(formulas, item => nativeChildAgentRequest({ AgentType: 'WorkflowFormulaAgent',
                UserMessage: 'Build only the formula expression used as the right operand of an analytics filter. The caller already stores the left field name and comparison operator outside this expression. Do not generate a boolean comparison, reference the left list field, request its InternalName/technical ID, or implement condition omission inside the right operand. If the requirement describes a whole condition, extract only its right-side value. Use the inherited trusted context (including Dashboard or List Form variables when present) and this requirement: ' + (item.Requirement ?? ''),
                DisplayTitle: 'Configure analytics filter formula', TargetObjectKey: item.Key,
            }))], cancellationToken);
        return Result.WaitForChildAgents(sequence, new NativeAnalyticsConfigurationContinuationState(type, formulas, directFormulas.length), b.ResultSerializer);
    }
    async LoadSupportedSortsAsync(resourceCatalog, type, cancellationToken) {
        const path = `${nativeAnalyticsControlSchemaDirectory}/${type}/schema.json`, document = await resourceCatalog.GetAsync(path, nativeAnalyticsControlSchemaScopes, cancellationToken) ?? invalid(`Required Analytics control Schema '${path}' is unavailable.`);
        const schema = Node.parse(document.Content, undefined, {}, this.Context.HashContext)?.asObject() ?? invalid(`Analytics control Schema '${path}' must be a JSON object.`);
        const sortEnum = schema.get('configurations')?.get('exts')?.get('properties')?.get('attr')?.get('properties')?.get('settings')?.get('properties')?.get('sort')?.get('enum')?.asObject();
        return sortEnum === undefined ? new Set() : new Set(select(sortEnum, item => item[0]));
    }
    BuildFilters(value, formulas, directFormulas, scope) {
        const b = this.Context, input = b.Core.RequireJsonKind(value, 'Object', 'configuration.filters'), logic = b.Core.ReadRequiredString(input, 'logic');
        if (logic !== 'and' && logic !== 'or')
            argument('configuration.filters.logic must be and or or.');
        const conditions = input.tryGetProperty('conditions');
        if (conditions === undefined || conditions.valueKind !== 'Array')
            argument('configuration.filters.conditions must be an array.');
        const result = new Arr();
        let index = 0;
        for (const item of conditions.enumerateArray()) {
            const condition = b.Core.RequireJsonKind(item, 'Object', `configuration.filters.conditions[${b.Core.Primitives.FormatCurrentCultureInt32(index)}]`), field = b.Core.ReadRequiredString(condition, 'field'), operatorName = b.Core.ReadRequiredString(condition, 'operator'), op = nativeAnalyticsFilterOperators.get(operatorName);
            if (op === undefined)
                argument(`Unsupported analytics filter operator '${operatorName}'.`);
            const staticValue = condition.tryGetProperty('staticValue'), formula = condition.tryGetProperty('formulaRequirement'), direct = condition.tryGetProperty('formulaDirectSource'), variable = condition.tryGetProperty('filterVariableId');
            const hasStatic = staticValue !== undefined, hasFormula = formula !== undefined, hasDirect = direct !== undefined, hasVariable = variable !== undefined;
            if (Number(hasStatic) + Number(hasFormula) + Number(hasDirect) + Number(hasVariable) > 1)
                argument('An analytics filter accepts only one of staticValue, formulaRequirement, formulaDirectSource, or filterVariableId.');
            const filter = b.Core.Object();
            filter.set('key', str(b.NextGuid()));
            filter.set('pre', str(index === 0 ? 'and' : logic));
            filter.set('left', str(field));
            filter.set('op', str(op));
            if (op === '6' || op === '7') {
                if (hasStatic || hasFormula || hasDirect || hasVariable)
                    argument(`Analytics filter '${operatorName}' does not accept a right operand.`);
                filter.set('right', null);
            }
            else if (hasVariable) {
                const id = b.Core.ReadNonEmptyString(variable, 'filterVariableId'), reference = b.Core.Object();
                reference.set('type', str('expr'));
                reference.set('exprType', str('variable'));
                reference.set('valueType', str('string'));
                reference.set('id', str('__filter_' + id));
                reference.set('name', str(id));
                const token = b.SerializeDefaultNodeToElement(reference);
                if (!b.References.IsDashboardVariableReference(scope, token) && !b.References.IsListFormVariableReference(scope, token))
                    argument(`Filter variable '${id}' is absent from the trusted context.`);
                filter.set('right', new Arr([reference]));
                filter.set('showCus', Val.create(false, nativeJsonDomTypes.boolean));
            }
            else if (hasFormula) {
                const requirement = b.Core.ReadNonEmptyString(formula, 'formulaRequirement');
                filter.set('right', new Arr());
                filter.set('showCus', Val.create(false, nativeJsonDomTypes.boolean));
                formulas.push(new NativeAnalyticsFormulaRequest(text(n(filter.get('key'))), requirement));
            }
            else if (hasDirect) {
                if (direct.valueKind !== 'Object')
                    argument('formulaDirectSource must be an object.');
                filter.set('right', new Arr());
                filter.set('showCus', Val.create(false, nativeJsonDomTypes.boolean));
                directFormulas.push(new NativeAnalyticsDirectFormulaRequest(text(n(filter.get('key'))), direct.clone()));
            }
            else if (hasStatic) {
                filter.set('right', Node.parse(staticValue.getRawText(), undefined, {}, b.HashContext));
                filter.set('showCus', Val.create(true, nativeJsonDomTypes.boolean));
            }
            else
                argument(`Analytics filter '${operatorName}' requires staticValue, formulaRequirement, formulaDirectSource, or filterVariableId.`);
            result.add(filter);
            index = (index + 1) | 0;
        }
        return result;
    }
}
export class NativeAnalyticsControlConfigureContinuation {
    AgentContext;
    Bindings;
    constructor(AgentContext, Bindings) {
        this.AgentContext = AgentContext;
        this.Bindings = Bindings;
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings, state = deserializeNativeJson(context.ContinuationState.getRawText(), nativeAnalyticsConfigurationContinuationJsonType, 'default');
        if (state === null)
            invalid('Analytics configuration continuation state is invalid.');
        if (n(context.ChildResults).length !== n(state.Formulas).length)
            return Result.Reject('analytics_formula_result_count_invalid', 'Analytics filters did not return every expected Formula result.');
        const control = b.Support.GetCurrentDefinition(this.AgentContext.Current);
        if (b.Core.RequireAnalyticsType(control) !== state.ControlType)
            invalid('Analytics control type changed before Formula results were applied.');
        const filters = control.get('exts')?.get('attr')?.get('settings')?.get('Conditions')?.asArray() ?? invalid('Analytics configuration lost its filter conditions.');
        for (const [formula, childValue] of b.Zip(state.Formulas, context.ChildResults)) {
            const child = n(childValue);
            if (!child.IsSuccessful || child.Artifact === null)
                return Result.Reject('analytics_formula_agent_failed', child.ErrorMessage ?? 'WorkflowFormulaAgent did not produce an analytics filter formula.', { childRunId: n(child.Task).RunId, ErrorCode: child.ErrorCode });
            if (n(child.Artifact).ArtifactType !== 'workflow-formula-expression')
                return Result.Reject('analytics_formula_artifact_invalid', 'Analytics filter Formula result must be a workflow-formula-expression Artifact.');
            const expression = Node.parse(n(child.Artifact).Content, undefined, {}, b.HashContext)?.asArray() ?? invalid('WorkflowFormulaAgent returned an invalid analytics filter formula.');
            const filter = b.SingleOrDefault(where(filters, item => item instanceof Obj), item => text(item.get('key')) === n(formula).Key) ?? invalid(`Analytics filter '${n(formula).Key ?? ''}' no longer exists.`);
            filter.set('right', expression);
            filter.set('showCus', Val.create(false, nativeJsonDomTypes.boolean));
        }
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(control), cancellationToken);
        return new Result({ configured: true, controlType: state.ControlType, formulasApplied: (n(state.Formulas).length + state.DirectFormulasApplied) | 0, directFormulasApplied: state.DirectFormulasApplied });
    }
}
export const nativeAnalyticsControlConfigureParameters = [{ "Name": "label", "ClrType": "System.String", "Description": "Optional visual label for the current control.", "Optional": true, "DefaultValue": null }, { "Name": "source", "ClrType": "System.Object", "Description": "Trusted analytics source with appId, listId, and listSetId. Required when creating.", "Optional": true, "DefaultValue": null }, { "Name": "variant", "ClrType": "System.String", "Description": "Semantic chart variant supported by the current control type.", "Optional": true, "DefaultValue": null }, { "Name": "rows", "ClrType": "System.Object", "Description": "Optional row dimensions. Each item has field, optional function, and optional fieldId.", "Optional": true, "DefaultValue": null }, { "Name": "columns", "ClrType": "System.Object", "Description": "Optional column dimensions. Each item has field, optional function, and optional fieldId.", "Optional": true, "DefaultValue": null }, { "Name": "values", "ClrType": "System.Object", "Description": "Value measures. Each item has field, aggregation, and optional fieldId.", "Optional": true, "DefaultValue": null }, { "Name": "filters", "ClrType": "System.Object", "Description": "Optional semantic filter group with logic and conditions.", "Optional": true, "DefaultValue": null }, { "Name": "sort", "ClrType": "System.String", "Description": "Optional category, sub-category, or value sort order supported by the current analytics control type.", "Optional": true, "DefaultValue": null }, { "Name": "scaleRange", "ClrType": "System.Object", "Description": "Optional dashboard-chart scale range with numeric start and end.", "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeAnalyticsControlConfigureInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"properties\": {\n    \"label\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 200 },\n    \"source\": {\n      \"type\": \"object\",\n      \"description\": \"Required for create. The trusted App, List, and ListSet IDs.\",\n      \"additionalProperties\": false,\n      \"required\": [\"appId\", \"listId\", \"listSetId\"],\n      \"properties\": {\n        \"appId\": { \"type\": [\"string\", \"integer\"], \"minLength\": 1 },\n        \"listId\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 128 },\n        \"listSetId\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 128 }\n      }\n    },\n    \"variant\": { \"type\": \"string\", \"enum\": [\"pie\", \"line\", \"area\", \"column\", \"stacked-column\", \"bar\", \"stacked-bar\", \"funnel\", \"heatmap\", \"gauge\", \"pivot\", \"summary\"] },\n    \"rows\": { \"type\": \"array\", \"maxItems\": 10, \"items\": { \"$ref\": \"#/$defs/dimension\" } },\n    \"columns\": { \"type\": \"array\", \"maxItems\": 10, \"items\": { \"$ref\": \"#/$defs/dimension\" } },\n    \"values\": { \"type\": \"array\", \"minItems\": 1, \"maxItems\": 10, \"items\": { \"$ref\": \"#/$defs/measure\" } },\n    \"filters\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\"logic\", \"conditions\"],\n      \"properties\": {\n        \"logic\": { \"type\": \"string\", \"enum\": [\"and\", \"or\"] },\n        \"conditions\": { \"type\": \"array\", \"maxItems\": 50, \"items\": { \"$ref\": \"#/$defs/filter\" } }\n      }\n    },\n    \"sort\": {\n      \"type\": \"string\",\n      \"enum\": [\"categoryAscending\", \"categoryDescending\", \"subCategoryAscending\", \"subCategoryDescending\", \"valueAscending\", \"valueDescending\"],\n      \"description\": \"Sort the first row/category, second row/sub-category, or first value measure. Date/time dimensions are the first category.\"\n    },\n    \"scaleRange\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\"start\", \"end\"],\n      \"properties\": { \"start\": { \"type\": \"number\" }, \"end\": { \"type\": \"number\" } }\n    }\n  },\n  \"$defs\": {\n    \"dimension\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\"field\"],\n      \"properties\": {\n        \"field\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 128 },\n        \"function\": { \"type\": \"string\", \"enum\": [\"none\", \"date\", \"day\", \"month\", \"quarter\", \"year\"] },\n        \"fieldId\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 256, \"description\": \"Optional stable field-selection ID supplied only by trusted metadata.\" }\n      }\n    },\n    \"measure\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\"field\", \"aggregation\"],\n      \"properties\": {\n        \"field\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 128 },\n        \"aggregation\": { \"type\": \"string\", \"enum\": [\"count\", \"countDistinct\", \"sum\", \"avg\", \"max\", \"min\"] },\n        \"fieldId\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 256, \"description\": \"Optional stable aggregate-selection ID supplied only by trusted metadata.\" }\n      }\n    },\n    \"filter\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\"field\", \"operator\"],\n      \"properties\": {\n        \"field\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 128 },\n        \"operator\": { \"type\": \"string\", \"enum\": [\"equals\", \"lessThanOrEqual\", \"greaterThanOrEqual\", \"greaterThan\", \"lessThan\", \"notEqual\", \"empty\", \"notEmpty\", \"startsWith\", \"in\", \"contains\", \"endsWith\", \"between\", \"notIn\", \"notContains\"] },\n        \"staticValue\": {},\n        \"formulaRequirement\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 20000, \"description\": \"Describe only the right operand expression. Do not ask for a comparison, left field reference, operator, or whole filter condition.\" },\n        \"formulaDirectSource\": { \"type\": \"object\", \"additionalProperties\": false, \"required\": [\"kind\"], \"description\": \"Use only when the entire right operand is one literal, Workflow variable, Workflow list variable, temporary variable, filter variable, or List field.\", \"properties\": { \"kind\": { \"type\": \"string\", \"enum\": [\"string\",\"number\",\"boolean\",\"empty\",\"workflowVariable\",\"workflowListVariable\",\"temporaryVariable\",\"filterVariable\",\"listField\"] }, \"value\": {}, \"id\": { \"type\": \"string\", \"minLength\": 1 }, \"fieldId\": { \"type\": \"string\", \"minLength\": 1 } } },\n        \"filterVariableId\": { \"type\": \"string\", \"minLength\": 1, \"description\": \"Exact trusted Dashboard/List Form filter ID for a direct right operand binding, e.g. filterSeverity. No Formula Agent is needed. Mutually exclusive with staticValue and formulaRequirement.\" }\n      },\n      \"allOf\": [\n        { \"not\": { \"required\": [\"staticValue\", \"formulaRequirement\"] } },\n        { \"not\": { \"required\": [\"staticValue\", \"formulaDirectSource\"] } },\n        { \"not\": { \"required\": [\"staticValue\", \"filterVariableId\"] } },\n        { \"not\": { \"required\": [\"formulaRequirement\", \"formulaDirectSource\"] } },\n        { \"not\": { \"required\": [\"formulaRequirement\", \"filterVariableId\"] } },\n        { \"not\": { \"required\": [\"formulaDirectSource\", \"filterVariableId\"] } }\n      ]\n    }\n  }\n}";
export class NativeAnalyticsControlConfigureTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "analytics_control_configure";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeAnalyticsControlConfigureTool.ToolName; }
    get EventDisplayName() { return "Configure Analytics Control"; }
    get Description() { return "Configure one analytics control's logical data source, dimensions, measures, semantic filters, sort order, and chart variant. It writes the payload to exts.attr and generates the exts category, key, and i envelope fields. For a dynamic filter operand, use formulaDirectSource for one complete supported literal or trusted source; otherwise use formulaRequirement. It never writes the raw Formcraft _ak_c_opt envelope. Pass source, rows, columns, and values as separate semantic arguments."; }
    get InputSchemaJson() { return nativeAnalyticsControlConfigureInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["label"]); }
    CreateHandler(context) {
        const handler = new NativeAnalyticsControlConfigureHandler(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler(execute, nativeAnalyticsControlConfigureParameters);
    }
    CreateContinuationHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context);
        return this.bindings.MaterializeContinuation(new NativeAnalyticsControlConfigureContinuation(execution.AgentContext, execution));
    }
}
