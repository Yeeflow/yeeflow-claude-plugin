import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes, canonicalFormControlType, parseNativeFormControlRequest, parseNativeFormControlBuildContract, validateNativeFormControlTypeName, isNativeFormAnalyticsControlType, resolveNativeFormControlAgentType, nativeFormSchemaTypesContain, isNativeFormAgentProperty, applyNativeFormControlOverrides, applyNativeFormControlPresentationDefaults, applyNativeFormControlRunContextDefaults, publishNativeFormControlNode, buildNativeFormCodeInitialDefinition, buildNativeFormFormulaInitialDefinition, prepareNativeFormControlReplacement, readNativeFormRequiredString, projectNativeFormControlDetails, nativeWorkflowControlSchemaContextJsonType, nativeControlStyleParentContextJsonType, nativeControlStyleParentFrameKind, setNativeFormControlOneRow, nativeFormDomView, nativeFormDomNode, nativeFormTraverse, NativeFormTreeVisitAction, NativeFormJsonPointer, serializeNativeJson, buildNativeControlToolContract, buildNativeTogglePanelControlToolContract, nativeControlSortingProducerContextJsonType } from '../core/index.js';
import { NativeWorkflowFormAgentContext, NativeListFormAgentContext } from './native-form-context.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { parseNativeWorkflowFormulaIntent } from './native-formula-context.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
const string = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.string);
function parseObject(content, message, hash) {
    return NativeJsonDomNode.parse(content, undefined, {}, hash)?.asObject() ?? invalidData(message);
}
/** Complete original FormControlBuildSupport and every sample/schema/prepare member it invokes. */
export class NativeFormControlBuildSupport {
    Bindings;
    static ControlSchemaDirectory = 'schemas/control';
    static ControlSampleDirectory = 'samples/control';
    static KeyControlsPath = 'schemas/control/key-controls.json';
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Object() { return new NativeJsonDomObject(undefined, undefined, this.Bindings.JsonDomHashContext); }
    async GetRequiredAsync(path, cancellationToken) {
        return await this.Bindings.ResourceCatalog.GetAsync(path, ['control'], cancellationToken)
            ?? invalidOperation(`Required control resource '${path}' was not found.`);
    }
    /** Original ControlToolSupport.LoadDefaultSampleAsync differs from FormControlBuildSupport's direct sample reader. */
    async LoadDefaultControlSampleAsync(type, cancellationToken) {
        validateNativeFormControlTypeName(type);
        if (type === 'toggle-panel') {
            const toggle = await this.LoadDefaultControlSampleAsync('toggle', cancellationToken), children = toggle.get('children')?.asArray();
            let panel = null;
            if (children !== undefined)
                for (const child of children)
                    if (child instanceof NativeJsonDomObject && child.get('type')?.getValue(nativeJsonDomTypes.string) === 'toggle-panel') {
                        panel = child;
                        break;
                    }
            return panel === null ? invalidData('Toggle default sample must contain a toggle-panel template.') : panel.deepClone().asObject();
        }
        const document = await this.GetRequiredAsync(`samples/control/${type}/default.json`, cancellationToken);
        const sample = parseObject(document.Content, `Default sample '${document.RelativePath}' must be a JSON object.`, this.Bindings.JsonDomHashContext);
        if (sample.get('type')?.getValue(nativeJsonDomTypes.string) !== type)
            invalidData(`Default sample '${document.RelativePath}' does not match control type '${type}'.`);
        return sample;
    }
    async LoadDefaultSampleAsync(type, cancellationToken) {
        const path = `samples/control/${type}/default.json`, document = await this.GetRequiredAsync(path, cancellationToken);
        return parseObject(document.Content, `Default sample '${document.RelativePath}' must contain a JSON object.`, this.Bindings.JsonDomHashContext);
    }
    async LoadControlSampleAsync(type, sampleName, cancellationToken) {
        validateNativeFormControlTypeName(type);
        if (sampleName === null || isBuilderWhitespace(sampleName) || sampleName.includes('/') || sampleName.includes('\\'))
            throw new NativeChildRuntimeError('ArgumentException', "A sample name must be a file name without a path. (Parameter 'sampleName')", null, 'sampleName');
        const document = await this.GetRequiredAsync(`samples/control/${type}/${sampleName}.json`, cancellationToken);
        const sample = parseObject(document.Content, `Control sample '${document.RelativePath}' must be a JSON object.`, this.Bindings.JsonDomHashContext);
        if (sample.get('type')?.getValue(nativeJsonDomTypes.string) !== type)
            invalidData(`Control sample '${document.RelativePath}' does not match control type '${type}'.`);
        return sample;
    }
    /** Complete generic original ControlToolSupport configuration readers. */
    async TryLoadControlConfigurationsAsync(type, cancellationToken) {
        type = canonicalFormControlType(type);
        validateNativeFormControlTypeName(type);
        const document = await this.Bindings.ResourceCatalog.GetAsync(`schemas/control/${type}/schema.json`, ['control'], cancellationToken);
        if (document === null)
            return null;
        const schema = parseObject(document.Content, `Control Schema '${document.RelativePath}' must be a JSON object.`, this.Bindings.JsonDomHashContext);
        const types = schema.get('control_types')?.asArray() ?? invalidData(`Control Schema '${document.RelativePath}' must contain control_types.`);
        if (!nativeFormSchemaTypesContain(types, type))
            invalidData(`Control Schema '${document.RelativePath}' does not declare '${type}'.`);
        return schema.get('configurations')?.asObject() ?? invalidData(`Control Schema '${document.RelativePath}' must contain configurations.`);
    }
    async LoadControlConfigurationsAsync(type, cancellationToken) {
        return await this.TryLoadControlConfigurationsAsync(type, cancellationToken) ?? invalidOperation(`Required control resource 'schemas/control/${type}/schema.json' was not found.`);
    }
    async LoadTogglePanelSchemaAsync(cancellationToken) {
        const configurations = await this.LoadControlConfigurationsAsync('toggle', cancellationToken);
        const description = configurations.get('children')?.get('description')?.getValue(nativeJsonDomTypes.string)
            ?? invalidData('Toggle Schema must declare its inline toggle-panel definition.');
        const properties = NativeJsonDomNode.parse(description, undefined, {}, this.Bindings.JsonDomHashContext)?.get('items')?.get('properties')?.asObject()
            ?? invalidData('Toggle Schema must declare inline panel properties.');
        const result = this.Object();
        result.set('control_types', new NativeJsonDomArray([string('toggle-panel')]));
        result.set('configurations', properties.deepClone());
        return result;
    }
    /** Entire original ControlToolSupport.LoadContractAsync, using its full eight-member contract. */
    async LoadControlToolContractAsync(type, cancellationToken, includeAllProperties = false) {
        if (type === 'toggle-panel')
            return await this.LoadTogglePanelControlToolContractAsync(cancellationToken);
        const configurations = await this.LoadControlConfigurationsAsync(type, cancellationToken);
        return buildNativeControlToolContract(type, configurations, includeAllProperties);
    }
    /** Entire original LoadTogglePanelContractAsync, reusing the sole inline-panel schema loader. */
    async LoadTogglePanelControlToolContractAsync(cancellationToken) {
        return buildNativeTogglePanelControlToolContract(await this.LoadTogglePanelSchemaAsync(cancellationToken));
    }
    async PrepareInitialControlAsync(controlType, cancellationToken, replacementControlId = null) {
        let control;
        if (replacementControlId === null && ['table-v2', 'kanban', 'gantt'].includes(controlType)) {
            control = this.Object();
            control.set('id', string(NativeSampleJsonIdRegenerator.CreateId()));
            control.set('type', string(controlType));
            control.set('label', string(controlType === 'table-v2' ? 'Table' : controlType === 'kanban' ? 'Kanban' : 'Gantt'));
            const attrs = this.Object();
            if (controlType === 'kanban') {
                attrs.set('data', this.Object());
                attrs.set('actions', new NativeJsonDomArray());
            }
            if (controlType === 'gantt') {
                const data = this.Object(), gantt = this.Object();
                gantt.set('fields', this.Object());
                gantt.set('atts', this.Object());
                data.set('gantt', gantt);
                attrs.set('data', data);
            }
            control.set('attrs', attrs);
            if (controlType === 'table-v2')
                control.set('children', new NativeJsonDomArray());
            else if (controlType === 'kanban') {
                const node = (type) => { const item = this.Object(); item.set('id', string(NativeSampleJsonIdRegenerator.CreateId())); item.set('type', string(type)); item.set('attrs', this.Object()); item.set('children', new NativeJsonDomArray()); return item; };
                control.set('children', new NativeJsonDomArray([node('kanban-body'), node('kanban-footer')]));
            }
        }
        else {
            control = await this.LoadDefaultControlSampleAsync(controlType, cancellationToken);
            NativeSampleJsonIdRegenerator.RegenerateIds(control);
            if (control.get('binding')?.getValue(nativeJsonDomTypes.string)?.startsWith('__filter_') === true)
                control.set('binding', string(''));
            applyNativeFormControlRunContextDefaults(control, this.Bindings.RunContext);
            if (replacementControlId !== null) {
                control.set('id', string(replacementControlId));
                const extension = control.get('exts');
                if (extension instanceof NativeJsonDomObject)
                    extension.set('i', string(replacementControlId));
            }
        }
        if (controlType === 'list') {
            const currentAttrs = control.get('attrs'), attrs = currentAttrs instanceof NativeJsonDomObject ? currentAttrs : this.Object();
            for (const name of ['list-fields', 'list-variables', 'actions'])
                attrs.set(name, new NativeJsonDomArray());
            control.set('attrs', attrs);
            control.set('binding', string(''));
            control.set('children', new NativeJsonDomArray());
        }
        return publishNativeFormControlNode(control);
    }
    CreateControlAgentIntent(operation, controlType, requirement) {
        const intent = this.Object();
        intent.set('operation', string(operation));
        intent.set('controlType', string(controlType));
        intent.set('requirement', string(requirement));
        return intent;
    }
    WorkflowVariables() {
        const current = this.Bindings.AgentContext.Current;
        return current instanceof NativeWorkflowFormAgentContext ? this.Bindings.ContextOperations.GetRequiredWorkflowFrame(current.Requirements.ContextScope).Variables : null;
    }
    /** Original ControlQueryFormulaSupport.CreateSortingBindingsFrame, retaining its root children lookup. */
    CreateSortingBindingsFrame(form) {
        const ids = [], root = NativeJsonDomNode.parse(form.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext);
        nativeFormTraverse(nativeFormDomView(root?.get('children') ?? null), value => {
            const control = nativeFormDomNode(value).asObject();
            if (control.get('type')?.toString() === 'sorting-filters') {
                const binding = control.get('binding')?.toString();
                if (binding !== undefined && binding.startsWith('__filter_')) {
                    const list = control.get('attrs')?.get('sort_list');
                    if (list instanceof NativeJsonDomArray && list.count > 0)
                        ids.push(binding.slice(9));
                }
            }
            return { action: NativeFormTreeVisitAction.Continue };
        });
        return createNativeContextFrame('sorting-filter-bindings', null, { value: { VariableIds: ids }, type: nativeControlSortingProducerContextJsonType });
    }
    async PrepareControlAgentRequestAsync(controlType, intent, initialDefinition, cancellationToken, targetControlId = null, workflowVariables = null, styleParentType = null) {
        let frames = [];
        const analytics = isNativeFormAnalyticsControlType(controlType);
        if (!analytics) {
            validateNativeFormControlTypeName(controlType);
            let schema;
            if (controlType === 'toggle-panel')
                schema = await this.LoadTogglePanelSchemaAsync(cancellationToken);
            else {
                const document = await this.Bindings.ResourceCatalog.GetAsync(`schemas/control/${controlType}/schema.json`, ['control'], cancellationToken)
                    ?? invalidOperation(`Required control Schema for '${controlType}' was not found.`);
                schema = parseObject(document.Content, `Control Schema '${document.RelativePath}' must be a JSON object.`, this.Bindings.JsonDomHashContext);
            }
            const types = schema.get('control_types');
            if (!(types instanceof NativeJsonDomArray) || !nativeFormSchemaTypesContain(types, controlType))
                invalidData(`Control Schema does not declare control type '${controlType}'.`);
            if (intent.get('startsFromSample')?.getValue(nativeJsonDomTypes.boolean) === true) {
                const existing = intent.get('existingControl');
                if (existing instanceof NativeJsonDomObject) {
                    const existingType = existing.get('type')?.getValue(nativeJsonDomTypes.string);
                    if (typeof existingType === 'string' && existingType !== controlType)
                        initialDefinition = prepareNativeFormControlReplacement(existing, initialDefinition, schema, workflowVariables ?? this.WorkflowVariables(), this.Bindings.JsonDomHashContext);
                }
            }
            frames = [createNativeContextFrame('workflow.control.schema', controlType, { value: { ControlType: controlType, ControlSchema: this.Bindings.SerializeDefaultNodeToElement(schema) }, type: nativeWorkflowControlSchemaContextJsonType })];
            const id = initialDefinition.tryGetProperty('id');
            if (styleParentType !== null && id?.valueKind === 'String')
                frames.push(createNativeContextFrame(nativeControlStyleParentFrameKind, id.getString(), { value: { ParentType: styleParentType }, type: nativeControlStyleParentContextJsonType }));
        }
        if (this.Bindings.AgentContext.Current instanceof NativeWorkflowFormAgentContext || this.Bindings.AgentContext.Current instanceof NativeListFormAgentContext) {
            const state = this.Bindings.StateFromObject(this.Bindings.AgentContext.Current.StateObject);
            if (state !== null) {
                const form = state.Definition;
                if (form !== null)
                    frames = [...frames, this.CreateSortingBindingsFrame(form)];
            }
        }
        const initial = NativeJsonDomNode.parse(initialDefinition.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext) ?? nullReference();
        intent.set('controlSummary', projectNativeFormControlDetails(initial.asObject(), true));
        return nativeChildAgentRequest({ AgentType: analytics ? 'DashboardAnalyticsControlAgent' : 'FormControlAgent', UserMessage: intent.toJsonString('context'),
            DisplayTitle: `${targetControlId === null ? 'Create' : 'Update'} ${controlType} control`, TargetObjectKey: targetControlId, InitialDefinition: initialDefinition, AdditionalContextFrames: frames });
    }
    async LoadKeyControlTypesAsync(cancellationToken) {
        const document = await this.GetRequiredAsync(NativeFormControlBuildSupport.KeyControlsPath, cancellationToken);
        const values = NativeJsonDomNode.parse(document.Content, undefined, {}, this.Bindings.JsonDomHashContext)?.asArray() ?? invalidData(`Key control list '${NativeFormControlBuildSupport.KeyControlsPath}' must contain a JSON array.`);
        const types = new Set();
        for (const value of values) {
            const type = value?.getValue(nativeJsonDomTypes.string) ?? invalidData(`Key control list '${NativeFormControlBuildSupport.KeyControlsPath}' contains an invalid type.`);
            validateNativeFormControlTypeName(type);
            types.add(type);
        }
        return types;
    }
    async TryLoadContractAsync(type, cancellationToken) {
        validateNativeFormControlTypeName(type);
        const path = `schemas/control/${type}/schema.json`, document = await this.Bindings.ResourceCatalog.GetAsync(path, ['control'], cancellationToken);
        return document === null ? null : parseNativeFormControlBuildContract(type, document.Content, document.RelativePath, this.Bindings.JsonDomHashContext);
    }
    Placement(request, target, controlId, parentId, displayIndex, agentType, kind, path = null, oneRow = false) {
        return { Kind: kind, Target: target, ControlId: controlId, ParentControlId: parentId, DisplayIndex: displayIndex, Type: request.Type, PropertyPath: path, AgentType: agentType, OneRow: oneRow,
            Placeholder: kind === 'control' ? request.Placeholder : null, NvLabel: kind === 'control' ? request.NvLabel : null };
    }
    CreateSpecialPropertyRequest(request, property, rule, control, id, index, target, parentId) {
        const requirement = property.Requirement ?? invalidOperation(`Special property '${property.Path}' requires a requirement.`);
        if (rule.IsCode && rule.IsFormula)
            invalidData(`Control property '${property.Path}' cannot be marked both isCode and isFormula.`);
        if (rule.IsCode)
            return nativeChildAgentRequest({ AgentType: 'FrontendCustomCodeAgent', UserMessage: serializeNativeJson({ codeType: 'component', requirement, controlId: id, propertyPath: property.Path }, {
                    kind: 'object', name: 'System.Object', members: ['codeType', 'requirement', 'controlId', 'propertyPath'].map(name => ({ name, type: { kind: 'string' } })),
                }, 'context'), DisplayTitle: `Build ${request.Type} custom code`, TargetObjectKey: id, InitialDefinition: buildNativeFormCodeInitialDefinition(control, property.Path, this.Bindings.CurrentCulture),
                AdditionalContextFrames: [createNativeContextFrame('form.control', id), createNativeContextFrame('custom-code', property.Path)], ResumeData: this.Placement(request, target, id, parentId, index, 'FrontendCustomCodeAgent', 'property', property.Path) });
        if (!rule.IsFormula)
            invalidData(`Control property '${property.Path}' is not marked isCode or isFormula.`);
        const intent = new NativeJsonElement(serializeNativeJson({ scope: 'form', expectedValueType: 'array', insertionContext: { targetType: 'workflowControlProperty', controlId: id, targetPath: property.Path, instruction: requirement }, references: [] }, {
            kind: 'object', name: 'System.Object', members: [{ name: 'scope', type: { kind: 'string' } }, { name: 'expectedValueType', type: { kind: 'string' } },
                { name: 'insertionContext', type: { kind: 'object', name: 'System.Object', members: ['targetType', 'controlId', 'targetPath', 'instruction'].map(name => ({ name, type: { kind: 'string' } })) } },
                { name: 'references', type: { kind: 'array', clrArray: true, element: { kind: 'object', name: 'System.Object', members: [] } } }],
        }, 'default'));
        parseNativeWorkflowFormulaIntent(intent);
        return nativeChildAgentRequest({ AgentType: 'WorkflowFormulaAgent', UserMessage: intent.getRawText(), DisplayTitle: `Configure ${request.Type} calculated formula`, TargetObjectKey: id,
            InitialDefinition: buildNativeFormFormulaInitialDefinition(control, property.Path, this.Bindings.CurrentCulture), AdditionalContextFrames: [createNativeContextFrame('form.control', id), createNativeContextFrame('formula', property.Path)],
            ResumeData: this.Placement(request, target, id, parentId, index, 'WorkflowFormulaAgent', 'property', property.Path) });
    }
    async BuildAsync(definition, _keyTypes, displayIndex, target, parentControlId, oneRow, cancellationToken, parentControlType = null) {
        const request = parseNativeFormControlRequest(definition), contract = await this.TryLoadContractAsync(request.Type, cancellationToken), agentType = resolveNativeFormControlAgentType(request.Type);
        if (agentType === 'FormControlAgent' && request.Requirement === null && contract !== null && request.Properties !== null
            && request.Properties.every(property => contract.Properties.has(property.Path))
            && request.Properties.every(property => property.Requirement === null && property.FormulaDirectSource === null || isNativeFormAgentProperty(contract.Properties.get(property.Path)))) {
            const control = await this.LoadDefaultSampleAsync(request.Type, cancellationToken);
            NativeSampleJsonIdRegenerator.RegenerateIds(control);
            if (control.get('binding')?.getValue(nativeJsonDomTypes.string)?.startsWith('__filter_') === true)
                control.set('binding', string(''));
            if (oneRow)
                setNativeFormControlOneRow(control);
            applyNativeFormControlOverrides(control, request.Properties, contract, this.Bindings.JsonDomHashContext);
            applyNativeFormControlPresentationDefaults(control, request.Placeholder, request.NvLabel);
            applyNativeFormControlRunContextDefaults(control, this.Bindings.RunContext);
            const id = readNativeFormRequiredString(control, 'id', `Default sample for control type '${request.Type}'`), children = [];
            for (const property of request.Properties)
                if (property.Requirement !== null || property.FormulaDirectSource !== null) {
                    const rule = contract.Properties.get(property.Path);
                    if (property.FormulaDirectSource !== null) {
                        if (!rule.IsFormula || rule.IsCode)
                            argument(`Control property '${property.Path}' is not a Formula-only property.`);
                        try {
                            const resolution = await this.Bindings.DirectFormulaResolver.ResolveAsync(property.FormulaDirectSource, cancellationToken);
                            NativeFormJsonPointer.SetElement(control, property.Path, resolution.Expression, this.Bindings.JsonDomHashContext);
                        }
                        catch (error) {
                            if (!(error instanceof NativeDirectFormulaBuildError))
                                throw error;
                            const wrapped = new NativeChildRuntimeError('ArgumentException', `${error.message} (Parameter '${property.Path}')`, null, property.Path);
                            Object.defineProperties(wrapped, { cause: { value: error }, InnerException: { value: error } });
                            throw wrapped;
                        }
                        continue;
                    }
                    children.push(this.CreateSpecialPropertyRequest(request, property, rule, control, id, displayIndex, target, parentControlId));
                }
            return { DirectControl: control, DirectControlId: id, ChildRequests: children };
        }
        if (request.Requirement === null || isBuilderWhitespace(request.Requirement))
            argument(`Control type '${request.Type}' must include requirement when it uses a dedicated control Agent or requests properties outside its control Schema.`);
        const intent = this.CreateControlAgentIntent('create', request.Type, request.Requirement);
        intent.set('parentControlId', string(parentControlId));
        if (request.Type === 'kanban' || request.Type === 'gantt')
            for (const key of ['dataSource', 'fields']) {
                const value = definition.tryGetProperty(key);
                if (value !== undefined)
                    intent.set(key, NativeJsonDomNode.parse(value.getRawText(), undefined, {}, this.Bindings.JsonDomHashContext));
            }
        let initial = await this.PrepareInitialControlAsync(request.Type, cancellationToken);
        if (oneRow || (request.Properties !== null && request.Properties.length > 0)) {
            const control = parseObject(initial.getRawText(), `Initial definition for control type '${request.Type}' must contain an object.`, this.Bindings.JsonDomHashContext);
            if (oneRow)
                setNativeFormControlOneRow(control);
            if (request.Properties !== null && request.Properties.length > 0)
                applyNativeFormControlOverrides(control, request.Properties, contract ?? invalidOperation(`Control type '${request.Type}' requires a Schema before applying properties.`), this.Bindings.JsonDomHashContext, false);
            initial = publishNativeFormControlNode(control);
        }
        let child;
        if (agentType === 'FormControlAgent')
            child = await this.PrepareControlAgentRequestAsync(request.Type, intent, initial, cancellationToken, null, null, parentControlType);
        else {
            const document = await this.Bindings.ResourceCatalog.GetAsync(`schemas/control/${request.Type}/schema.json`, ['control'], cancellationToken) ?? invalidOperation(`Required control Schema for '${request.Type}' was not found.`);
            const schema = parseObject(document.Content, `Control Schema '${document.RelativePath}' must be a JSON object.`, this.Bindings.JsonDomHashContext), types = schema.get('control_types');
            if (!(types instanceof NativeJsonDomArray) || !nativeFormSchemaTypesContain(types, request.Type))
                invalidData(`Control Schema '${document.RelativePath}' does not declare control type '${request.Type}'.`);
            intent.set('controlSchema', schema);
            child = nativeChildAgentRequest({ AgentType: agentType, UserMessage: intent.toJsonString('context'), DisplayTitle: `Create ${request.Type} control`, InitialDefinition: initial });
        }
        return { DirectControl: null, DirectControlId: null, ChildRequests: [{ ...child, ResumeData: this.Placement(request, target, parentControlId, parentControlId, displayIndex, agentType, 'control', null, oneRow) }] };
    }
}
