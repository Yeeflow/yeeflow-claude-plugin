import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeFormJsonPointer as Pointer, nativeListObject as n, nativeFormDomNode, resolveNativeFormRoot, serializeNativeJson, readNativeFormPropertyContinuationState, validateNativeWorkflowFormPropertyIssues, prepareNativeLegacyFormControlForEdit, applyNativeControlToolOverrides, NativeLookupControlFieldError, nativeLookupControlAttrs, resolveNativeLookupControlSourceFields, validateNativeLookupListBindings } from '../core/index.js';
import { NativeFormContextSupport, NativeFormControlMutationSupport } from './native-form-context-support.js';
import { NativeFormControlBuildSupport } from './native-form-control-build-support.js';
import { NativeFormPropertySchema } from './native-form-property-schema.js';
import { parseNativeWorkflowFormulaIntent } from './native-formula-context.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeWorkflowFormAgentContext } from './native-form-context.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function argument(message, parameter) {
    throw new NativeChildRuntimeError('ArgumentException', message + (parameter === undefined ? '' : ` (Parameter '${parameter}')`), null, parameter ?? null);
}
function source(values) {
    if (values === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return values;
}
function defaultElement(value, type) {
    return new NativeJsonElement(serializeNativeJson(value, type, 'default'));
}
const codeIntentType = { kind: 'object', name: 'System.Object', members: [
        { name: 'codeType', type: { kind: 'string' } }, { name: 'requirement', type: { kind: 'string' } }, { name: 'propertyPath', type: { kind: 'string' } },
    ] };
const formulaIntentType = { kind: 'object', name: 'System.Object', members: [
        { name: 'scope', type: { kind: 'string' } }, { name: 'expectedValueType', type: { kind: 'string' } },
        { name: 'insertionContext', type: { kind: 'object', name: 'System.Object', members: [
                    { name: 'targetType', type: { kind: 'string' } }, { name: 'targetPath', type: { kind: 'string' } }, { name: 'instruction', type: { kind: 'string' } },
                ] } }, { name: 'references', type: { kind: 'array', clrArray: true, element: { kind: 'object', name: 'System.Object', members: [] } } },
    ] };
const codeInitialType = { kind: 'object', name: 'System.Object', members: [
        { name: 'codeType', type: { kind: 'string' } }, { name: 'language', type: { kind: 'string' } },
        { name: 'code', type: { kind: 'string' } }, { name: 'documentVersion', type: { kind: 'int32' } },
    ] };
/** Complete original FormSetPropertiesTool.Handler, including every local helper. */
export class NativeFormSetPropertiesHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async SetAsync(properties, controlId = null, cancellationToken) {
        const changes = this.ParseChanges(properties), normalizedControlId = controlId === null || isBuilderWhitespace(controlId) ? null : trimBuilderWhitespace(controlId);
        if (controlId !== null && normalizedControlId === null)
            argument('controlId must be a non-empty control ID when provided.', 'controlId');
        const definitionElement = NativeFormContextSupport.ReadDefinition(this.Bindings, normalizedControlId === null ? 'setting Form properties' : `setting properties on Form control '${normalizedControlId}'`);
        const definition = Node.parse(definitionElement.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext)?.asObject()
            ?? invalidData('Form definition must contain a JSON object.');
        if (normalizedControlId !== null)
            return await this.SetControlPropertiesAsync(definition, normalizedControlId, changes, cancellationToken);
        const schema = await NativeFormPropertySchema.LoadAsync(this.Bindings.ResourceCatalog, this.Bindings.AgentType, this.Bindings.Logger, this.Bindings.JsonDomHashContext, cancellationToken);
        const paths = new Set(), agentChanges = [];
        for (let index = 0; index < changes.length; index++) {
            let change = changes[index];
            if (paths.has(change.Path))
                argument(`Duplicate form property path '${change.Path ?? ''}'.`);
            paths.add(change.Path);
            const property = NativeFormPropertySchema.GetPropertyDefinition(schema, change.Path), padding = change.Value;
            if (change.Path === '/formdef/attrs/container/padding' && padding?.valueKind === 'Array') {
                let invalid = padding.getArrayLength() < 2 || padding.enumerateArray().next().value.valueKind !== 'Null';
                if (!invalid) {
                    let slot = 0;
                    for (const item of padding.enumerateArray())
                        if (slot++ > 0 && item.valueKind !== 'Null' && item.valueKind !== 'Object') {
                            invalid = true;
                            break;
                        }
                }
                if (invalid)
                    return NativeToolExecutionResult.Reject('form_padding_invalid', 'Content padding uses device slots, for example [null,{"top":20,"right":20,"bottom":20,"left":20}]. Each slot must be null or an edge object, never a CSS shorthand array.');
            }
            if (property.get('allowDevice')?.getValue(nativeJsonDomTypes.boolean) === true && change.Value !== null
                && ['String', 'Number', 'True', 'False'].includes(change.Value.valueKind)) {
                const scalar = change.Value, previous = Pointer.Get(definition, change.Path, this.Bindings.CurrentCulture);
                let devices;
                if (previous instanceof Obj) {
                    const map = previous.deepClone().asObject();
                    map.set('1', Node.parse(scalar.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext));
                    devices = map;
                }
                else {
                    const array = previous instanceof Arr ? previous.deepClone().asArray() : new Arr(undefined, undefined, this.Bindings.JsonDomHashContext);
                    while (array.count < 2)
                        array.add(null);
                    array.setAt(1, Node.parse(scalar.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext));
                    devices = array;
                }
                change = { ...change, Value: this.Bindings.SerializeDefaultNodeToElement(devices) };
                changes[index] = change;
            }
            if (change.Value !== null && !change.IsDirectFormula) {
                const issues = validateNativeWorkflowFormPropertyIssues(Node.parse(change.Value.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext), property, change.Path, this.Bindings.PropertyValidation);
                if (issues.length > 0)
                    return NativeToolExecutionResult.Reject('form_property_invalid', issues.map(issue => `${issue.Path}: ${issue.Message}`).join('; '));
            }
            if (change.FormulaDirectSource !== null) {
                const agentType = NativeFormPropertySchema.GetAgentType({ ...change, Requirement: 'direct formula source' }, property);
                if (agentType !== 'WorkflowFormulaAgent')
                    argument(`Form property '${change.Path ?? ''}' is not a Formula property.`);
                try {
                    const resolution = await this.Bindings.DirectFormulaResolver.ResolveAsync(change.FormulaDirectSource, cancellationToken);
                    changes[index] = { ...change, Value: resolution.Expression, FormulaDirectSource: null, IsDirectFormula: true };
                    continue;
                }
                catch (error) {
                    if (!(error instanceof NativeDirectFormulaBuildError))
                        throw error;
                    return NativeToolExecutionResult.Reject(error.Code, error.message, error.Details);
                }
            }
            if (change.Requirement !== null)
                agentChanges.push({ ...change, AgentType: NativeFormPropertySchema.GetAgentType(change, property) });
        }
        if (agentChanges.length === 0) {
            const updated = NativeFormSetPropertiesHandler.ApplyStaticChanges(definition, changes, this.Bindings);
            await NativeFormContextSupport.SaveAsync(this.Bindings, updated, cancellationToken);
            return new NativeToolExecutionResult({ paths: changes.map(change => change.Path), controlId: null,
                formulasApplied: changes.filter(change => change.IsDirectFormula).length, directFormulasApplied: changes.filter(change => change.IsDirectFormula).length });
        }
        const requests = agentChanges.map(change => nativeChildAgentRequest({
            AgentType: change.AgentType, UserMessage: (change.AgentType === 'WorkflowFormulaAgent' ? this.BuildFormulaIntent(change) : this.BuildCodeIntent(change)).getRawText(),
            DisplayTitle: change.AgentType === 'WorkflowFormulaAgent' ? 'Configure form property formula' : 'Build form property custom code', TargetObjectKey: change.Path,
            AdditionalContextFrames: [createNativeContextFrame(change.AgentType === 'WorkflowFormulaAgent' ? 'formula' : 'custom-code', change.Path)],
            InitialDefinition: this.BuildInitialDefinition(change, definition),
        }));
        const sequence = await createNativeChildAgentSequence(this.Bindings.ChildFactory, requests, cancellationToken);
        const state = { Changes: changes.map(change => agentChanges.find(agent => agent.Path === change.Path) ?? change) };
        return NativeToolExecutionResult.WaitForChildAgents(sequence, state, this.Bindings.ToolResultSerializer);
    }
    async SetControlPropertiesAsync(definition, controlId, changes, cancellationToken) {
        const location = NativeFormControlMutationSupport.Find(definition, controlId);
        if (location === undefined)
            return NativeToolExecutionResult.Reject('control_not_found', `Form control '${controlId}' was not found.`, { controlId });
        const requirementChanges = changes.filter(change => change.Requirement !== null || change.FormulaDirectSource !== null);
        if (requirementChanges.length > 0)
            return NativeToolExecutionResult.Reject('control_property_requirement_unsupported', 'Control properties accept only value. Use the dedicated control formula or code Tool for Agent-backed control behavior.', { controlId, paths: requirementChanges.map(change => change.Path) });
        const control = nativeFormDomNode(location.control).asObject(), controlType = control.get('type')?.getValue(nativeJsonDomTypes.string)
            ?? invalidData(`Form control '${controlId}' must contain a non-empty type.`);
        const isTogglePanel = controlType === 'toggle-panel';
        if (isTogglePanel && nativeFormDomNode(location.parent)?.get('type')?.getValue(nativeJsonDomTypes.string) !== 'toggle')
            return NativeToolExecutionResult.Reject('toggle_panel_parent_invalid', 'A toggle-panel must belong to a toggle control.');
        const panelChanges = isTogglePanel ? changes.filter(change => change.Path !== '/attrs/active-default') : [...changes];
        const parentChanges = isTogglePanel ? changes.filter(change => change.Path === '/attrs/active-default') : [];
        const support = new NativeFormControlBuildSupport(this.Bindings), contract = isTogglePanel
            ? await support.LoadTogglePanelControlToolContractAsync(cancellationToken) : await support.LoadControlToolContractAsync(controlType, cancellationToken, true);
        const structuralPaths = [...new Set(changes.map(change => change.Path).filter(path => ['/id', '/type', '/children'].includes(path) || n(path).startsWith('/children/')))];
        if (structuralPaths.length > 0)
            return NativeToolExecutionResult.Reject('control_property_structural', 'Control identity and children must be changed with the dedicated structural Tools.', { controlId, paths: structuralPaths });
        const updatedDefinition = definition.deepClone().asObject(), found = NativeFormControlMutationSupport.Find(updatedDefinition, controlId);
        const updatedControl = nativeFormDomNode(found?.control)?.asObject() ?? invalidData(`Form control '${controlId}' was not found after cloning the Form definition.`);
        try {
            if (controlType === 'table')
                updatedControl.set('attrs', prepareNativeLegacyFormControlForEdit(updatedControl, this.Bindings.Legacy).get('attrs')?.deepClone() ?? null);
            if (panelChanges.length > 0)
                this.ApplyControlChanges(updatedControl, panelChanges, contract);
            const lookupAttrs = nativeLookupControlAttrs(updatedControl);
            if (lookupAttrs !== null) {
                const changed = new Set(), lists = this.Bindings.HostServices?.DataLists ?? null;
                for (const change of panelChanges) {
                    const parts = Pointer.Parse(n(change.Path));
                    if (parts[0] !== 'attrs')
                        continue;
                    if (parts.length === 1) {
                        for (const [key] of lookupAttrs)
                            changed.add(key);
                        break;
                    }
                    changed.add(parts[1]);
                }
                await resolveNativeLookupControlSourceFields(lists, lookupAttrs, changed, cancellationToken);
                const current = this.Bindings.AgentContext.Current;
                if (controlType === 'lookup-list' && ['addition-list', 'addition', 'listid'].some(key => changed.has(key))
                    && current instanceof NativeWorkflowFormAgentContext) {
                    const frame = [...(current.Requirements.ContextScope?.Frames ?? [])].reverse().find(item => item?.Kind === 'workflow');
                    const variables = frame ? this.Bindings.ContextOperations.GetWorkflowFrameData(frame)?.Variables ?? null : null;
                    const issues = await validateNativeLookupListBindings([updatedControl], variables, lists, cancellationToken);
                    if (issues.length > 0)
                        return NativeToolExecutionResult.Reject('control_property_invalid', issues.map(issue => issue.Message).join(' | '), { controlId, issues });
                }
            }
            if (parentChanges.length > 0) {
                const updatedLocation = NativeFormControlMutationSupport.Find(updatedDefinition, controlId) ?? invalidData(`Form control '${controlId}' was not found after cloning the Form definition.`);
                const updatedParent = nativeFormDomNode(updatedLocation.parent)?.asObject() ?? invalidData('A toggle-panel must belong to a toggle control.');
                const toggleContract = await support.LoadControlToolContractAsync('toggle', cancellationToken, true);
                this.ApplyControlChanges(updatedParent, parentChanges, toggleContract);
            }
        }
        catch (error) {
            if (!(error instanceof NativeLookupControlFieldError) && !this.Bindings.IsArgumentException(error) && !this.Bindings.IsInvalidDataException(error))
                throw error;
            return NativeToolExecutionResult.Reject('control_property_invalid', error.message, { controlId, controlType });
        }
        await NativeFormContextSupport.SaveAsync(this.Bindings, updatedDefinition, cancellationToken);
        return new NativeToolExecutionResult({ paths: changes.map(change => change.Path), controlId, formulasApplied: 0 });
    }
    ApplyControlChanges(control, changes, contract) {
        const entryType = { kind: 'object', name: 'System.Object', members: [
                { name: 'path', type: { kind: 'string' } }, { name: 'value', type: { kind: 'json-element' } },
            ] };
        const values = changes.map(change => {
            if (change.Value === null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Nullable object must have a value.');
            return { path: change.Path, value: change.Value };
        });
        const overrides = new NativeJsonElement(serializeNativeJson(values, { kind: 'array', element: entryType, collection: 'System.Collections.Generic.IEnumerable`1' }, 'default'));
        applyNativeControlToolOverrides(control, overrides, contract, false, false, this.Bindings.CurrentCulture, this.Bindings.ControlNormalization, this.Bindings.JsonDomHashContext);
    }
    static ApplyStaticChanges(definition, changes, bindings) {
        const updated = n(definition).deepClone().asObject();
        for (const change of source(changes))
            if (n(change).Value !== null)
                this.ApplyStaticChange(updated, change, bindings);
        return updated;
    }
    static ApplyStaticChange(definition, change, bindings) {
        const value = change.Value;
        if (value === null)
            throw new NativeChildRuntimeError('InvalidOperationException', `Static Form property '${change.Path ?? ''}' has no value.`);
        if (change.Path === '/title') {
            const title = value.getString();
            definition.set('title', Val.create(title, nativeJsonDomTypes.string, undefined, bindings.JsonDomHashContext));
            resolveNativeFormRoot(definition).set('title', Val.create(title, nativeJsonDomTypes.string, undefined, bindings.JsonDomHashContext));
        }
        else
            Pointer.SetElement(definition, change.Path, value, bindings.JsonDomHashContext);
    }
    BuildFormulaIntent(change) {
        const intent = defaultElement({ scope: 'form', expectedValueType: 'inferred-from-requirement',
            insertionContext: { targetType: 'workflowFormProperty', targetPath: change.Path, instruction: change.Requirement }, references: [] }, formulaIntentType);
        parseNativeWorkflowFormulaIntent(intent);
        return intent;
    }
    BuildCodeIntent(change) {
        return defaultElement({ codeType: 'component', requirement: change.Requirement, propertyPath: change.Path }, codeIntentType);
    }
    BuildInitialDefinition(change, definition) {
        const existing = Pointer.Get(definition, change.Path, this.Bindings.CurrentCulture);
        if (change.AgentType === 'FrontendCustomCodeAgent') {
            const text = existing instanceof Val ? existing.tryGetValue(nativeJsonDomTypes.string) : null;
            return new NativeJsonElement(serializeNativeJson({ codeType: 'component', language: 'typescriptreact', code: text?.success ? text.value ?? '' : '', documentVersion: 0 }, codeInitialType, 'context'), { maxDepth: 224 });
        }
        if (existing === null)
            return null;
        const formula = new NativeJsonElement(existing.toJsonString('context'), { maxDepth: 224 });
        return formula.valueKind === 'Array' && formula.getArrayLength() > 0 ? formula : null;
    }
    static SaveAsync = NativeFormContextSupport.SaveAsync;
    ParseChanges(properties) {
        if (properties.valueKind !== 'Array' || properties.getArrayLength() === 0)
            argument('properties must be a non-empty JSON array.', 'properties');
        const changes = [];
        for (const item of properties.enumerateArray()) {
            const path = item.valueKind === 'Object' ? item.tryGetProperty('path') : undefined;
            const pathText = path?.valueKind === 'String' ? path.getString() : null;
            if (pathText === null || isBuilderWhitespace(pathText))
                argument('Each form property must specify a non-empty path and either value or requirement.', 'properties');
            const value = item.tryGetProperty('value'), hasValue = value !== undefined;
            const requirement = item.tryGetProperty('requirement'), hasRequirement = requirement?.valueKind === 'String' && !isBuilderWhitespace(requirement.getString());
            const direct = item.tryGetProperty('formulaDirectSource'), hasDirect = direct?.valueKind === 'Object';
            if (Number(hasValue) + Number(hasRequirement) + Number(hasDirect) !== 1)
                argument('Each form property must specify exactly one of value, a non-empty requirement, or formulaDirectSource.', 'properties');
            changes.push({ Path: path.getString(), Value: hasValue ? value.clone() : null,
                Requirement: hasRequirement ? trimBuilderWhitespace(requirement.getString()) : null, AgentType: null,
                FormulaDirectSource: hasDirect ? direct.clone() : null, IsDirectFormula: false });
        }
        return changes;
    }
}
/** Complete original Continuation.ResumeAsync, retaining static application before child validation and saving before result construction. */
export class NativeFormSetPropertiesContinuation {
    Bindings;
    AgentContext;
    constructor(Bindings) {
        this.Bindings = Bindings;
        this.AgentContext = Bindings.AgentContext;
    }
    async ResumeAsync(context, cancellationToken) {
        const state = readNativeFormPropertyContinuationState(context.ContinuationState) ?? invalidData('Form property continuation state is invalid.');
        const agentChanges = source(state.Changes).filter(change => n(change).AgentType !== null);
        if (n(context.ChildResults).length !== agentChanges.length)
            return NativeToolExecutionResult.Reject('form_property_agent_result_invalid', `Form property update expected ${agentChanges.length} specialist Agent results but received ${n(context.ChildResults).length}.`);
        const definitionElement = NativeFormContextSupport.ReadDefinition({ AgentContext: this.AgentContext,
            StateFromObject: value => this.Bindings.StateFromObject(value) }, 'applying Agent-backed properties');
        const definition = Node.parse(definitionElement.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext)?.asObject() ?? invalidData('Form definition must contain a JSON object.');
        const updated = NativeFormSetPropertiesHandler.ApplyStaticChanges(definition, state.Changes, this.Bindings);
        for (let index = 0; index < agentChanges.length; index++) {
            const child = n(context.ChildResults[index]), change = n(agentChanges[index]);
            if (!child.IsSuccessful || child.Artifact === null)
                return NativeToolExecutionResult.Reject('form_property_agent_failed', child.ErrorMessage ?? 'The specialist Agent did not produce a completed property value.', { childRunId: n(child.Task).RunId, ErrorCode: child.ErrorCode });
            if (change.AgentType === 'WorkflowFormulaAgent') {
                if (n(child.Artifact).ArtifactType !== 'workflow-formula-expression')
                    return NativeToolExecutionResult.Reject('form_property_formula_artifact_invalid', 'Form property formula continuation expected a workflow-formula-expression Artifact.', { childRunId: n(child.Task).RunId, ArtifactType: n(child.Artifact).ArtifactType });
                const document = new NativeJsonDocument(n(child.Artifact).Content);
                try {
                    const expression = document.rootElement.clone();
                    if (expression.valueKind !== 'Array' || expression.getArrayLength() === 0)
                        return NativeToolExecutionResult.Reject('form_property_formula_artifact_invalid', 'WorkflowFormulaAgent returned an empty or invalid expression Artifact.', { childRunId: n(child.Task).RunId, path: change.Path });
                    Pointer.SetElement(updated, change.Path, expression, this.Bindings.JsonDomHashContext);
                }
                finally {
                    document.dispose();
                }
            }
            else if (change.AgentType === 'FrontendCustomCodeAgent') {
                if (n(child.Artifact).ArtifactType !== 'frontend-custom-code')
                    return NativeToolExecutionResult.Reject('form_property_code_artifact_invalid', 'Form property code continuation expected a frontend-custom-code Artifact.', { childRunId: n(child.Task).RunId, ArtifactType: n(child.Artifact).ArtifactType });
                const artifact = Node.parse(n(child.Artifact).Content, undefined, {}, this.Bindings.JsonDomHashContext)?.asObject() ?? invalidData('FrontendCustomCodeAgent artifact must be a JSON object.');
                const value = artifact.get('code'), text = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null;
                const code = text?.success && typeof text.value === 'string' && !isBuilderWhitespace(text.value) ? text.value : invalidData('FrontendCustomCodeAgent artifact must contain non-empty code.');
                Pointer.SetElement(updated, change.Path, new NativeJsonElement(serializeNativeJson(code, { kind: 'string' }, 'default')), this.Bindings.JsonDomHashContext);
            }
            else
                invalidData(`Unsupported Form property Agent '${change.AgentType ?? ''}'.`);
        }
        await this.AgentContext.SetDefinitionAsync(this.Bindings.SerializeDefaultNodeToElement(updated), cancellationToken);
        return new NativeToolExecutionResult({ paths: source(state.Changes).map(change => n(change).Path),
            formulasApplied: agentChanges.filter(change => n(change).AgentType === 'WorkflowFormulaAgent').length + source(state.Changes).filter(change => n(change).IsDirectFormula).length,
            directFormulasApplied: source(state.Changes).filter(change => n(change).IsDirectFormula).length, codeApplied: agentChanges.filter(change => n(change).AgentType === 'FrontendCustomCodeAgent').length });
    }
}
export const nativeFormSetPropertiesParameters = [
    { Name: 'properties', ClrType: 'System.Text.Json.JsonElement', Description: 'Schema-backed properties. Each item contains path plus exactly one of value or requirement. Paths are Form-relative when controlId is omitted and control-relative when controlId is provided.', Optional: false },
    { Name: 'controlId', ClrType: 'System.String', Description: 'Optional existing Form control ID. Omit to modify Form properties; provide it to modify the matched control.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeFormSetPropertiesTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'form_set_properties';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeFormSetPropertiesTool.ToolName; }
    get EventDisplayName() { return 'Set Form or Control Properties'; }
    get Description() { return nativeFormSetPropertiesDescription; }
    get InputSchemaJson() { return nativeFormSetPropertiesInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['controlId', 'properties']); }
    CreateHandler(context) { return this.bindings.BindHandler(new NativeFormSetPropertiesHandler(this.bindings.GetExecutionBindings(context)), nativeFormSetPropertiesParameters); }
    CreateContinuationHandler(context) {
        return this.bindings.MaterializeContinuation(new NativeFormSetPropertiesContinuation(this.bindings.GetExecutionBindings(context)));
    }
}
export const nativeFormSetPropertiesInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"properties\"],\n  \"properties\": {\n    \"controlId\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"description\": \"Optional existing Form control ID. Omit to modify Form-level properties; provide it to modify paths relative to the matched control.\"\n    },\n    \"properties\": {\n      \"type\": \"array\",\n      \"minItems\": 1,\n      \"items\": {\n        \"type\": \"object\",\n        \"additionalProperties\": false,\n        \"properties\": {\n          \"path\": { \"type\": \"string\", \"minLength\": 1 },\n          \"value\": {\n            \"description\": \"Fixed value for a schema-backed property. Do not provide value for a property marked isFormula or isCode; provide requirement instead.\"\n          },\n          \"requirement\": {\n            \"type\": \"string\",\n            \"minLength\": 1,\n            \"maxLength\": 20000,\n            \"description\": \"Natural-language requirement for a Schema property marked isFormula or isCode. The Tool delegates it to the corresponding specialist Agent.\"\n          },\n          \"formulaDirectSource\": {\n            \"type\": \"object\",\n            \"additionalProperties\": false,\n            \"required\": [\"kind\"],\n            \"description\": \"Use only for a Schema property marked isFormula when the entire value is one literal, Workflow variable, Workflow list variable, temporary variable, filter variable, or List field.\",\n            \"properties\": {\n              \"kind\": { \"type\": \"string\", \"enum\": [\"string\",\"number\",\"boolean\",\"empty\",\"workflowVariable\",\"workflowListVariable\",\"temporaryVariable\",\"filterVariable\",\"listField\"] },\n              \"value\": {},\n              \"id\": { \"type\": \"string\", \"minLength\": 1 },\n              \"fieldId\": { \"type\": \"string\", \"minLength\": 1 }\n            }\n          }\n        },\n        \"oneOf\": [\n          {\n            \"required\": [\"path\", \"value\"],\n            \"not\": { \"required\": [\"requirement\"] }\n          },\n          {\n            \"required\": [\"path\", \"requirement\"],\n            \"not\": { \"anyOf\": [{ \"required\": [\"value\"] }, { \"required\": [\"formulaDirectSource\"] }] }\n          },\n          {\n            \"required\": [\"path\", \"formulaDirectSource\"],\n            \"not\": { \"anyOf\": [{ \"required\": [\"value\"] }, { \"required\": [\"requirement\"] }] }\n          }\n        ]\n      }\n    }\n  },\n  \"allOf\": [\n    {\n      \"if\": { \"required\": [\"controlId\"] },\n      \"then\": {\n        \"properties\": {\n          \"properties\": {\n            \"items\": { \"not\": { \"anyOf\": [{ \"required\": [\"requirement\"] }, { \"required\": [\"formulaDirectSource\"] }] } }\n          }\n        }\n      }\n    }\n  ]\n}";
export const nativeFormSetPropertiesDescription = "Set schema-backed properties on the current Form or on a specific Form control. Omit controlId to modify Form properties; provide controlId to find that control by ID and modify its control-relative property paths. Form properties may use value, formulaDirectSource for one complete supported Formula source, or a formula/custom-code requirement; control properties accept only value and must use paths supported by the control type Schema. Use form_get_schema for Form paths and the control type Schema for control paths. Structural fields such as id, type, and children cannot be changed by this Tool.";
