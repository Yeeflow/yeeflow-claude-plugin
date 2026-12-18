// Source Context/Agents/Workflow/Formula/WorkflowFormulaAgentContext.cs.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError, nativeFormulaExpectedResultTypeFromFrames, nativeContextScopeChainJsonType, nativeContextFramesJsonType, getNativeFormulaSnapshotJson, filterNativeFormulaFunctionIndex, validateNativeFormulaUniqueProperties, validateNativeFormulaResultSchema, validateNativeFormulaTokenOrder, validateNativeFormulaTokens, validateNativeFormulaFunctionSemantics, enumerateNativeFormulaFunctionTokens, validateNativeFormulaFunctionSignature, createNativeFormulaReferenceFrames, normalizeNativeFormulaSubmission } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, appendNativeContextFrame, appendNativeContextFrames, createNativeContextFrame } from './native-context-scope.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildArgument, nativeChildNotNull } from './native-child-errors.js';
import { getNativeFormulaCatalogJson, tryGetNativeFormulaCatalogJson } from './native-formula-catalog.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeFormBuilderToolPlatform } from './native-form-init-tools.js';
const ns = 'Akmii.AIBuilder.Engine.Context.';
const string = { kind: 'string' }, element = { kind: 'json-element', nullable: true };
const requirementsReadType = { kind: 'object', name: ns + 'WorkflowFormulaAgentRequirements', constructorParameters: true, members: [
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
        { name: 'ExistingFormula', type: element, constructorParameter: false },
    ] };
const requirementsWriteType = { ...requirementsReadType, members: [...requirementsReadType.members, { name: 'Operation', type: string }] };
const stateType = { kind: 'object', name: ns + 'WorkflowFormulaAgentState', members: [
        { name: 'Definition', type: element }, { name: 'IsSubmitted', type: { kind: 'boolean' } },
        { name: 'LoadedFunctions', type: { kind: 'array', element: string }, defaultValue: [] },
        { name: 'LoadedSamples', type: { kind: 'array', element: string }, defaultValue: [] },
    ] };
const invocationType = { kind: 'object', name: ns + 'AIWorkflowFormulaInvocationContextFrame', constructorParameters: true,
    members: ['NodeType', 'Path', 'FormulaSurface'].map(name => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string })) };
/** Formula owns only its values. Source record-with methods clone JsonElement; the SDK base retains references. */
export class NativeWorkflowFormulaRequirements {
    DelegationInput;
    ContextScope;
    ExistingFormula;
    constructor(DelegationInput, ContextScope = emptyNativeContextScope, ExistingFormula = null) {
        this.DelegationInput = DelegationInput;
        this.ContextScope = ContextScope;
        this.ExistingFormula = ExistingFormula;
    }
    get Operation() { return this.ExistingFormula === null ? 'create' : 'update'; }
    get Scope() { return resolveNativeWorkflowFormulaScope(this.ContextScope); }
    get ContextKind() { return resolveNativeWorkflowFormulaContextKind(this.ContextScope); }
    get Intent() { return parseNativeWorkflowFormulaIntent(this.DelegationInput); }
}
export class NativeWorkflowFormulaState {
    Definition;
    InitialDefinition;
    IsSubmitted;
    LoadedFunctions;
    LoadedSamples;
    constructor(values = {}) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.InitialDefinition = values.InitialDefinition === undefined ? null : values.InitialDefinition;
        this.IsSubmitted = values.IsSubmitted ?? false;
        this.LoadedFunctions = values.LoadedFunctions === undefined ? [] : values.LoadedFunctions;
        this.LoadedSamples = values.LoadedSamples === undefined ? [] : values.LoadedSamples;
    }
    WithDefinition(definition) {
        return new NativeWorkflowFormulaState({ ...this, ...(!this.IsSubmitted && this.Definition === null
                ? { InitialDefinition: definition.clone() } : { Definition: definition.clone() }) });
    }
}
export function createNativeFormulaRequirementsType(_bindings) {
    return {
        name: 'WorkflowFormulaAgentRequirements', is: (value) => value instanceof NativeWorkflowFormulaRequirements,
        scopedRequirements: value => value,
        serialize(value) {
            return serializeNativeJson({ ContextScope: value.ContextScope,
                ExistingFormula: value.ExistingFormula, Operation: value.Operation }, requirementsWriteType, 'context');
        },
        deserialize(json) {
            const value = deserializeNativeJson(json, requirementsReadType, 'context');
            if (value === null)
                return null;
            return new NativeWorkflowFormulaRequirements(new NativeJsonElement(), value.ContextScope, value.ExistingFormula);
        },
    };
}
export const nativeFormulaStateType = {
    name: 'WorkflowFormulaAgentState', is: (value) => value instanceof NativeWorkflowFormulaState,
    serialize: value => serializeNativeJson({ Definition: value.Definition, IsSubmitted: value.IsSubmitted,
        LoadedFunctions: value.LoadedFunctions, LoadedSamples: value.LoadedSamples }, stateType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, stateType, 'context');
        return value === null ? null : new NativeWorkflowFormulaState(value);
    },
};
export function createNativeFormulaContextType(bindings) {
    return { name: 'WorkflowFormulaAgentContext', is: (value) => value instanceof NativeWorkflowFormulaAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
export class NativeWorkflowFormulaAgentContext extends NativeAgentContextRuntime {
    bindings;
    static FrameKind = 'workflow.formula';
    AgentType = 'WorkflowFormulaAgent';
    constructor(execution, requirements, state, bindings) {
        super(execution, requirements, state, createNativeFormulaRequirementsType(bindings), nativeFormulaStateType);
        this.bindings = bindings;
    }
    BuildModelInstructions(resourceSnapshot) {
        nativeChildNotNull(resourceSnapshot, 'resourceSnapshot');
        const index = buildNativeFormulaFilteredFunctionIndex(getNativeFormulaSnapshotFunctionIndex(resourceSnapshot), this.Requirements.Scope);
        const inputType = { kind: 'object', name: 'System.Object', members: [
                { name: 'Context', type: element }, { name: 'ExistingFormula', type: element }, { name: 'ExpectedResultType', type: string },
                { name: 'FormulaContextKind', type: string }, { name: 'FormulaScope', type: string }, { name: 'FormulaFunctionIndex', type: element },
            ] };
        const context = this.Requirements.ContextScope.Frames, existing = this.Requirements.ExistingFormula?.clone() ?? null;
        const expected = nativeFormulaExpectedResultTypeFromFrames(context, this.bindings.TargetFieldCodec);
        const contextKind = this.Requirements.ContextKind, formulaScope = this.Requirements.Scope;
        const serializedFrames = new NativeJsonElement(serializeNativeJson(context, nativeContextFramesJsonType, 'context'), { maxDepth: 224 });
        const input = { Context: serializedFrames, ExistingFormula: existing, ExpectedResultType: expected,
            FormulaContextKind: contextKind, FormulaScope: formulaScope, FormulaFunctionIndex: index };
        return 'Formula Agent trusted inputs (the Intent is the current user message):\n' + serializeNativeJson(input, inputType, 'context');
    }
}
export function createNativeWorkflowFormulaRegistration(bindings) {
    return NativeAgentContextRegistrationRuntime.Create('WorkflowFormulaAgent', (execution, requirements, state) => new NativeWorkflowFormulaAgentContext(execution, requirements, state, bindings), NativeWorkflowFormulaState, {
        requirementsType: createNativeFormulaRequirementsType(bindings), stateType: nativeFormulaStateType,
        getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
        childRequirementsFactory: creation => createNativeWorkflowFormulaChildRequirements(creation, bindings.Parents),
        stateContextIs: context => context instanceof NativeWorkflowFormulaAgentContext,
        artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
    });
}
export function createNativeWorkflowFormulaChildRequirements(creation, parents) {
    const parent = creation.ParentContext;
    const scoped = parents.ScopedRequirements(parent.RequirementsObject);
    const inherited = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
    let scope = inherited;
    if (parents.Workflow.ContextType.is(parent))
        scope = parents.Workflow.InheritScope(creation);
    else if (parents.List.ContextType.is(parent))
        scope = parents.List.InheritScope(creation);
    else if (parents.Copilot.ContextType.is(parent))
        scope = appendNativeContextFrame(inherited, createNativeContextFrame('copilot', parents.Copilot.GetAgentIdText(parent)));
    else if (parents.AkAgent.ContextType.is(parent)) {
        const id = parents.AkAgent.GetAgentIdText(parent), variables = parents.AkAgent.GetDraftInputVariables(parent);
        const type = { kind: 'object', name: 'System.Object', members: [{ name: 'InputVariables', type: variables.type }] };
        scope = appendNativeContextFrame(inherited, createNativeContextFrame('akagent', id, { value: { InputVariables: variables.value }, type }));
    }
    else if (parents.Action.ContextType.is(parent))
        scope = parents.Action.CreateCurrentFrame(parent, inherited);
    else if (parents.Dashboard.ContextType.is(parent))
        scope = parents.Dashboard.CreateCurrentFrame(parent, inherited);
    else if (parents.ListForm.ContextType.is(parent))
        scope = parents.ListForm.CreateCurrentFrame(parent, inherited);
    const intent = new NativeJsonElement(serializeNativeJson(creation.Task.TaskInput ?? '', string, 'default'));
    // Source appends caller frames before normalizing InitialDefinition, then adds the Formula frame.
    const parentScope = appendNativeContextFrames(scope, creation.AdditionalContextFrames);
    const existing = normalizeNativeWorkflowFormulaInitialDefinition(creation.InitialDefinition);
    return createNativeWorkflowFormulaRequirements(intent, parentScope, creation.TargetObjectKey, existing);
}
function createNativeWorkflowFormulaRequirements(intent, parentScope, targetObjectKey, initialDefinition) {
    return new NativeWorkflowFormulaRequirements(intent, appendNativeContextFrame(parentScope, createNativeContextFrame('workflow.formula', targetObjectKey)), initialDefinition?.clone() ?? null);
}
export function createNativeWorkflowFormulaRootRequirements(workflow, intent, parents) {
    return createNativeWorkflowFormulaRequirements(intent, parents.CreateRootWorkflowScope(workflow), null, null);
}
export function normalizeNativeWorkflowFormulaInitialDefinition(source) {
    if (source === null)
        return null;
    let value = source;
    if (value.valueKind === 'String') {
        const text = value.getString();
        if (text === null)
            nativeChildArgument('Formula InitialDefinition cannot be null.');
        value = new NativeJsonElement(text, { maxDepth: 64 }).clone();
    }
    if (value.valueKind !== 'Array' || value.getArrayLength() === 0)
        nativeChildArgument('Formula InitialDefinition must be a non-empty expression array or its serialized JSON string.');
    return value.clone();
}
function frames(scope) {
    nativeChildNotNull(scope, 'contextScope');
    if (scope.Frames === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return scope.Frames;
}
function kind(frame) {
    if (frame === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return frame.Kind;
}
export function resolveNativeWorkflowFormulaScope(scope) {
    const source = frames(scope);
    const workflow = [...source].reverse().find(frame => kind(frame) === 'workflow');
    let workflowType = null;
    const data = workflow?.Data;
    if (data?.valueKind === 'Object') {
        const type = data.tryGetProperty('WorkflowType') ?? data.tryGetProperty('workflowType');
        if (type?.valueKind === 'Number') {
            try {
                workflowType = deserializeNativeJson(type.getRawText(), { kind: 'int32' }, 'context');
            }
            catch (error) {
                if (!(error instanceof NativeJsonSerializerError) || error.exceptionType !== 'JsonException')
                    throw error;
            }
        }
    }
    const nonWorkflowForm = source.some(frame => ['dashboard', 'datalist.form'].includes(kind(frame)));
    for (let index = source.length - 1; index >= 0; index--) {
        const value = kind(source[index]);
        if (value === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (nonWorkflowForm && (value === 'workflow.form.control' || value.startsWith('workflow.form.control.')))
            continue;
        if (['workflow.formula', 'workflow.control.schema', 'workflow.control.style-parent', 'workflow.node.references'].includes(value))
            continue;
        const segments = value.split('.').filter(Boolean), first = segments[0];
        if (first === undefined)
            continue;
        if (first === 'datareport')
            return 'datareport';
        if (first === 'akagent' || first === 'copilot')
            return 'akagent';
        if (first === 'datalist')
            return segments[1] === 'form' ? 'list.form' : 'list.field';
        if (first === 'list')
            return segments[1] === 'form' ? 'list.form' : segments[1] === 'workflow' ? 'list.workflow' : 'list.field';
        if (first === 'dashboard')
            return 'dashboard';
        if (first === 'workflow')
            return workflowType === 1 ? segments[1] === 'form' ? 'list.workflow.form' : 'list.workflow'
                : segments[1] === 'form' ? 'workflow.form' : 'workflow';
    }
    return workflowType === 1 ? 'list.workflow' : 'workflow';
}
export function resolveNativeWorkflowFormulaContextKind(scope) {
    const source = frames(scope);
    const invocation = [...source].reverse().find(frame => kind(frame) === 'workflow.formula.invocation');
    const value = invocation?.Data == null ? null : deserializeNativeJson(invocation.Data.getRawText(), invocationType, 'context');
    if (value?.FormulaSurface === 'approval-log-row')
        return value.FormulaSurface;
    const action = [...source].reverse().find(frame => ['workflow.form.action', 'datalist.form.action'].includes(kind(frame)));
    if (action !== undefined) {
        const type = action.Data?.valueKind === 'Object' ? action.Data.tryGetProperty('type') : undefined;
        if (type?.valueKind !== 'String')
            return 'general';
        return type.getString() === 'coll' ? 'collection' : type.getString() === 'list' ? 'sublist' : 'general';
    }
    const control = [...source].reverse().find(frame => ['workflow.form.control.kanban', 'workflow.form.control.gantt',
        'workflow.form.control.collection', 'workflow.form.control.list'].includes(kind(frame)));
    return control === undefined ? 'general' : control.Kind === 'workflow.form.control.kanban' ? 'kanban'
        : control.Kind === 'workflow.form.control.gantt' ? 'gantt' : control.Kind === 'workflow.form.control.collection' ? 'collection' : 'sublist';
}
export function normalizeNativeWorkflowFormulaScope(scope) {
    if (scope === 'form')
        return 'workflow.form';
    if (scope === 'list')
        return 'list.field';
    if (['workflow', 'workflow.form', 'list.field', 'list.form', 'list.workflow', 'akagent', 'datareport', 'dashboard', 'list.workflow.form'].includes(scope))
        return scope;
    return nativeChildArgument("Formula scope must be 'workflow', 'workflow.form', 'list.field', 'list.form', 'list.workflow', 'list.workflow.form', 'akagent', 'datareport', or 'dashboard'.", 'scope');
}
export function parseNativeWorkflowFormulaIntent(source) {
    const invalid = (message) => nativeChildArgument(message, 'source');
    const optional = (value, name) => {
        const property = value.tryGetProperty(name);
        if (property === undefined)
            return null;
        if (property.valueKind !== 'String' || isBuilderWhitespace(property.getString() ?? ''))
            invalid("Formula intent property '" + name + "' must be a non-empty string.");
        return property.getString();
    };
    const required = (value, name) => optional(value, name)
        ?? invalid("Formula intent property '" + name + "' must be a non-empty string.");
    if (source.valueKind !== 'Object')
        invalid('Formula intent must be a JSON object.');
    const scope = normalizeNativeWorkflowFormulaScope(required(source, 'scope')), expected = required(source, 'expectedValueType');
    const insertion = source.tryGetProperty('insertionContext');
    if (insertion !== undefined && insertion.valueKind !== 'Object')
        invalid('Formula intent insertionContext must be an object.');
    const insertionContext = insertion?.clone() ?? null;
    const references = source.tryGetProperty('references');
    if (references?.valueKind !== 'Array')
        invalid('Formula intent references must be an array.');
    const items = [];
    for (const reference of references.enumerateArray()) {
        if (reference.valueKind !== 'Object')
            invalid('Each Formula intent reference must be an object.');
        if (required(reference, 'type') !== 'expr')
            invalid("Each Formula intent reference type must be 'expr'.");
        const key = optional(reference, 'key'), ctx = optional(reference, 'ctx');
        const unexpected = [...reference.enumerateObject()].find(property => !['type', 'exprType', 'valueType', 'id', 'name', 'key', 'ctx'].includes(property.name));
        if (unexpected !== undefined)
            invalid("Formula intent reference property '" + unexpected.name + "' is not supported.");
        items.push({ ExprType: required(reference, 'exprType'), ValueType: required(reference, 'valueType'),
            Id: required(reference, 'id'), Name: required(reference, 'name'), Key: key, Ctx: ctx });
    }
    return { Scope: scope, ExpectedValueType: expected, InsertionContext: insertionContext, References: items };
}
export function getNativeFormulaSnapshotFunctionIndex(snapshot) {
    return getNativeFormulaSnapshotJson(snapshot, 'schemas/workflow/function/index.json');
}
export function buildNativeFormulaFilteredFunctionIndex(index, scope) {
    return filterNativeFormulaFunctionIndex(index, scope);
}
/** Source ValidateArtifactAsync calls ValidateAsync directly and never performs Submit normalization. */
export async function validateNativeFormulaArtifactAsync(context, expression, formula, signal) {
    let issues = validateNativeFormulaUniqueProperties(expression);
    if (issues.length > 0)
        return issues;
    issues = validateNativeFormulaResultSchema(expression, context.ResourceSnapshot.ResultSchemaJson);
    if (issues.length > 0)
        return issues;
    if (expression.valueKind !== 'Array')
        return issues;
    issues = validateNativeFormulaTokenOrder(expression);
    if (issues.length > 0)
        return issues;
    const index = await getNativeFormulaCatalogJson(context, 'schemas/workflow/function/index.json', signal);
    const scope = formula.Requirements.Scope, contextKind = formula.Requirements.ContextKind;
    issues = validateNativeFormulaTokens(expression, index, context.ResourceSnapshot, () => createNativeFormulaReferenceFrames(formula.Requirements.ContextScope.Frames), scope, contextKind, { get LoadedFunctions() { return formula.State.LoadedFunctions; }, get TaskInput() { return context.Task.TaskInput; },
        get DelegationInput() { return formula.Requirements.DelegationInput; }, get ExistingFormula() { return formula.Requirements.ExistingFormula; } }, context.TargetFieldCodec);
    if (issues.length > 0)
        return issues;
    issues = validateNativeFormulaFunctionSemantics(expression);
    if (issues.length > 0)
        return issues;
    const schemas = new Map();
    for (const token of enumerateNativeFormulaFunctionTokens(expression)) {
        const name = token.getProperty('func').getString();
        let schema = schemas.get(name);
        if (schema === undefined) {
            const loaded = await tryGetNativeFormulaCatalogJson(context, `schemas/workflow/function/${name ?? ''}/schema.json`, signal);
            if (loaded === null)
                continue;
            schema = loaded;
            schemas.set(name, schema);
        }
        issues.push(...validateNativeFormulaFunctionSignature(token, schema));
    }
    return issues;
}
export const nativeFormulaSubmitExpressionParameters = [
    { Name: 'expression', ClrType: 'System.Text.Json.JsonElement', Description: 'The complete non-empty Yeeflow formula expression token array.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeFormulaSubmitExpressionTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'formula_submit_expression';
    constructor(bindings) {
        super(createNativeFormBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeFormulaSubmitExpressionTool.ToolName; }
    get EventDisplayName() { return 'Submit Formula Expression'; }
    get Description() { return 'Validate and persist the completed Yeeflow formula expression token array.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['valueType']); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeFormulaSubmitExpressionHandler(this.bindings.GetExecutionBindings(context)), nativeFormulaSubmitExpressionParameters);
    }
}
export function createNativeFormulaSubmitExpressionTool(platform) {
    return new NativeFormulaSubmitExpressionTool(platform);
}
export function createNativeFormulaSubmitExpressionHandler(context) {
    return async (expression, signal) => {
        const formula = context.AgentContext.GetRequired(context.FormulaContextType);
        const duplicates = validateNativeFormulaUniqueProperties(expression);
        if (duplicates.length > 0)
            return NativeToolExecutionResult.Ok({ accepted: false, issues: duplicates });
        const normalized = normalizeNativeFormulaSubmission(expression, formula.Requirements.ContextScope.Frames);
        if (!normalized.accepted)
            return NativeToolExecutionResult.Ok({ accepted: false, issues: normalized.issues });
        const issues = await validateNativeFormulaArtifactAsync(context, normalized.definition, formula, signal);
        if (issues.length > 0)
            return NativeToolExecutionResult.Ok({ accepted: false, issues });
        await context.AgentContext.UpdateStateAsync(context.FormulaContextType, current => new NativeWorkflowFormulaState({ ...current.State,
            Definition: normalized.definition, IsSubmitted: true }), signal);
        return NativeToolExecutionResult.Ok({ accepted: true, version: context.AgentContext.Current.Version });
    };
}
