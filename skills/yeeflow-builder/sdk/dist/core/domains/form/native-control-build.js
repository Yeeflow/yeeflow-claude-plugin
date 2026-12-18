import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeJsonDictionary, serializeNativeJson } from '../../native-json-serializer.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { canonicalFormControlType } from './legacy.js';
import { NativeFormJsonPointer } from './native-json-pointer.js';
import { nativeFormDomView, serializeNativeFormDefinition } from './native-node.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
export function validateNativeFormControlTypeName(type) {
    if (type === null || isBuilderWhitespace(type) || type.includes('/') || type.includes('\\') || type === '.' || type === '..')
        argument(`'${type ?? ''}' is not a valid control type.`);
}
export function isNativeFormAnalyticsControlType(type) {
    return ['pie-chart', 'line-chart', 'bar-chart', 'dashboard-chart', 'funnel-chart', 'colorblock-chart', 'summary', 'pivot-table'].includes(type);
}
export function resolveNativeFormControlAgentType(type) {
    if (isNativeFormAnalyticsControlType(type))
        invalidOperation('Workflow Forms do not support analytics/chart controls. Use a Dashboard or List Form instead.');
    return type === 'list' ? 'WorkflowSublistControlAgent' : type === 'gantt' ? 'WorkflowGanttControlAgent' : 'FormControlAgent';
}
export function nativeFormSchemaTypesContain(types, type) {
    for (const node of types)
        if (node?.getValue(nativeJsonDomTypes.string) === type)
            return true;
    return false;
}
function optionalElementString(value, name) {
    const property = value.tryGetProperty(name);
    if (property?.valueKind !== 'String')
        return null;
    const text = trimBuilderWhitespace(property.getString());
    return text.length > 0 ? text : null;
}
/** Original ParseControlRequest preserves raw property Elements and does not trim property paths. */
export function parseNativeFormControlRequest(definition) {
    const typeElement = definition.valueKind === 'Object' ? definition.tryGetProperty('type') : undefined;
    if (typeElement?.valueKind !== 'String' || isBuilderWhitespace(typeElement.getString()))
        argument('Each control must specify a non-empty type.');
    let properties = null;
    const propertyElements = definition.tryGetProperty('properties');
    if (propertyElements !== undefined) {
        if (propertyElements.valueKind !== 'Array')
            argument('Control properties must be an array.');
        properties = [];
        for (const property of propertyElements.enumerateArray()) {
            const path = property.valueKind === 'Object' ? property.tryGetProperty('path') : undefined;
            if (path?.valueKind !== 'String' || isBuilderWhitespace(path.getString()))
                argument('Each control property must specify a non-empty path and exactly one of value or requirement.');
            const value = property.tryGetProperty('value'), requirement = property.tryGetProperty('requirement'), direct = property.tryGetProperty('formulaDirectSource');
            const hasValue = value !== undefined, hasRequirement = requirement?.valueKind === 'String' && !isBuilderWhitespace(requirement.getString()), hasDirect = direct?.valueKind === 'Object';
            if (Number(hasValue) + Number(hasRequirement) + Number(hasDirect) !== 1)
                argument('Each control property must specify exactly one of value, a non-empty requirement, or formulaDirectSource.');
            properties.push({ Path: path.getString(), Value: hasValue ? value.clone() : null, Requirement: hasRequirement ? trimBuilderWhitespace(requirement.getString()) : null, FormulaDirectSource: hasDirect ? direct.clone() : null });
        }
    }
    const requirement = definition.tryGetProperty('requirement');
    const type = canonicalFormControlType(trimBuilderWhitespace(typeElement.getString()));
    validateNativeFormControlTypeName(type);
    return { Type: type, Properties: properties, Requirement: requirement?.valueKind === 'String' ? trimBuilderWhitespace(requirement.getString()) : null,
        Placeholder: optionalElementString(definition, 'placeholder'), NvLabel: optionalElementString(definition, 'nv_label') };
}
const propertyContractType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.FormControlPropertyContract', constructorParameters: true, members: [
        { name: 'ValueType', type: { kind: 'string' } }, { name: 'Required', type: { kind: 'boolean' } }, { name: 'AllowDevice', type: { kind: 'boolean' } },
        { name: 'IsFormula', type: { kind: 'boolean' } }, { name: 'IsCode', type: { kind: 'boolean' } }, { name: 'AcceptedValueTypes', type: { kind: 'array', element: { kind: 'string' } } },
    ] };
const encode = (segment) => segment.replace(/~/g, '~0').replace(/\//g, '~1');
const getBoolean = (property, name) => property.get(name)?.getValue(nativeJsonDomTypes.boolean) === true;
function addPropertyContracts(properties, path, definition) {
    if (!(definition instanceof NativeJsonDomObject))
        return;
    if (definition.get('valueType') !== null || getBoolean(definition, 'isKeyAttribute') || getBoolean(definition, 'requiredForBuild') || getBoolean(definition, 'isFormula') || getBoolean(definition, 'isCode')) {
        const valueType = definition.get('valueType'), value = valueType instanceof NativeJsonDomValue ? valueType.tryGetValue(nativeJsonDomTypes.string) : null;
        // Source evaluates every constructor argument before evaluating acceptedValueTypes.
        const required = getBoolean(definition, 'requiredForBuild'), allowDevice = getBoolean(definition, 'allowDevice'), isFormula = getBoolean(definition, 'isFormula'), isCode = getBoolean(definition, 'isCode');
        const accepted = definition.get('acceptedValueTypes')?.asArray();
        const acceptedValueTypes = accepted === undefined ? null : [...accepted].map(item => item === null ? nullReference() : item.getValue(nativeJsonDomTypes.string));
        properties.add(path, { ValueType: value?.success ? value.value : null, Required: required, AllowDevice: allowDevice, IsFormula: isFormula, IsCode: isCode, AcceptedValueTypes: acceptedValueTypes });
    }
    const nested = definition.get('properties');
    if (nested instanceof NativeJsonDomObject)
        for (const [name, node] of nested)
            addPropertyContracts(properties, `${path}/${encode(name)}`, node);
}
/** Complete original ParseContract/AddPropertyContracts with actual ordinal Dictionary.Add semantics. */
export function parseNativeFormControlBuildContract(type, content, path, hashContext) {
    const schema = NativeJsonDomNode.parse(content, undefined, {}, hashContext)?.asObject() ?? invalidData(`Control Schema '${path}' must contain a JSON object.`);
    const types = schema.get('control_types') ?? nullReference();
    if (!nativeFormSchemaTypesContain(types.asArray(), type))
        invalidData(`Control Schema '${path}' does not declare control type '${type}'.`);
    const configurations = schema.get('configurations')?.asObject() ?? invalidData(`Control Schema '${path}' must contain a configurations object.`);
    const properties = new NativeJsonDictionary(propertyContractType);
    for (const [name, node] of configurations) {
        if (name === 'attrs') {
            const nested = node?.get('properties')?.asObject();
            if (nested !== undefined)
                for (const [key, value] of nested)
                    addPropertyContracts(properties, `/attrs/${encode(key)}`, value);
        }
        else
            addPropertyContracts(properties, `/${encode(name)}`, node);
    }
    return { Type: type, Properties: properties };
}
export const isNativeFormAgentProperty = (rule) => rule.IsCode || rule.IsFormula;
function matchesValueType(value, valueType) {
    switch (valueType) {
        case 'string': return value.valueKind === 'String';
        case 'boolean': return value.valueKind === 'True' || value.valueKind === 'False';
        case 'number': return value.valueKind === 'Number';
        case 'array': return value.valueKind === 'Array';
        default: return true;
    }
}
function validateValueType(value, path, rule, controlType) {
    if (rule.AllowDevice) {
        if (value.valueKind !== 'Array')
            argument(`Control type '${controlType}' property '${path}' must be a device-specific array value.`);
        for (const device of value.enumerateArray())
            if (device.valueKind !== 'Null' && !matchesValueType(device, rule.ValueType))
                argument(`Control type '${controlType}' property '${path}' contains a device value that must be a ${rule.ValueType ?? ''} value.`);
        return;
    }
    if (!matchesValueType(value, rule.ValueType) && rule.AcceptedValueTypes?.some(type => matchesValueType(value, type)) !== true)
        argument(`Control type '${controlType}' property '${path}' must be a ${rule.ValueType ?? ''} value.`);
}
export function applyNativeFormControlOverrides(control, overrides, contract, hashContext, requireAllRequiredProperties = true) {
    const provided = new Set();
    for (const property of overrides) {
        if (['/id', '/type', '/children'].includes(property.Path) || property.Path.startsWith('/children/'))
            argument('Control identity and children must be changed with the dedicated structural Tools.');
        const rule = contract.Properties.get(property.Path) ?? { ValueType: null, Required: false, AllowDevice: false, IsFormula: false, IsCode: false, AcceptedValueTypes: null };
        if (isNativeFormAgentProperty(rule) && property.Requirement === null && property.FormulaDirectSource === null)
            argument(`Control property '${property.Path}' must use requirement or a supported direct Formula source so its specialist value can be generated.`);
        if (provided.has(property.Path))
            argument(`Control type '${contract.Type}' has duplicate property path '${property.Path}'.`);
        provided.add(property.Path);
        if (property.Requirement === null && property.FormulaDirectSource === null) {
            const value = property.Value ?? invalidOperation(`Control property '${property.Path}' has no fixed value.`);
            validateValueType(value, property.Path, rule, contract.Type);
            NativeFormJsonPointer.SetElement(control, property.Path, value, hashContext);
        }
    }
    if (!requireAllRequiredProperties)
        return;
    const missing = [...contract.Properties].filter(([path, rule]) => rule.Required && !provided.has(path)).map(([path]) => path);
    if (missing.length > 0)
        argument(`Control type '${contract.Type}' requires properties: ${missing.join(', ')}.`);
}
/** One shared original Context-options JsonNode publication boundary. */
export function publishNativeFormControlNode(node) {
    return new NativeJsonElement(serializeNativeFormDefinition(nativeFormDomView(node)), { maxDepth: 224 });
}
export function buildNativeFormCodeInitialDefinition(control, propertyPath, culture) {
    const existing = NativeFormJsonPointer.Get(control, propertyPath, culture), value = existing instanceof NativeJsonDomValue ? existing.tryGetValue(nativeJsonDomTypes.string) : null;
    return new NativeJsonElement(serializeNativeJson({ codeType: 'component', language: 'typescriptreact', code: value?.success ? value.value ?? '' : '', documentVersion: 0 }, {
        kind: 'object', name: 'System.Object', members: [
            { name: 'codeType', type: { kind: 'string' } }, { name: 'language', type: { kind: 'string' } }, { name: 'code', type: { kind: 'string' } }, { name: 'documentVersion', type: { kind: 'int32' } },
        ],
    }, 'context'), { maxDepth: 224 });
}
export function buildNativeFormFormulaInitialDefinition(control, propertyPath, culture) {
    const existing = NativeFormJsonPointer.Get(control, propertyPath, culture);
    if (existing === null)
        return null;
    const value = publishNativeFormControlNode(existing);
    return value.valueKind === 'Array' && value.getArrayLength() > 0 ? value : null;
}
/** Entire original ParseSpecialPropertyArtifact, including unwrapped default DOM parse/cast exceptions. */
export function parseNativeFormSpecialPropertyArtifact(artifact, placement, childRunId, hashContext) {
    const path = placement.PropertyPath ?? '';
    if (placement.AgentType === 'FrontendCustomCodeAgent') {
        if (artifact.ArtifactType !== 'frontend-custom-code')
            invalidData(`Custom Code Agent result for '${path}' has artifact type '${artifact.ArtifactType}'.`);
        const code = NativeJsonDomNode.parse(artifact.Content, undefined, {}, hashContext)?.asObject() ?? invalidData(`Custom Code Agent artifact for '${path}' must be a JSON object.`);
        const node = code.get('code'), value = node instanceof NativeJsonDomValue ? node.tryGetValue(nativeJsonDomTypes.string) : null;
        const text = value?.success && value.value !== null && !isBuilderWhitespace(value.value) ? value.value : invalidData(`Custom Code Agent artifact for '${path}' must contain non-empty code.`);
        return NativeJsonDomValue.create(text, nativeJsonDomTypes.string) ?? invalidData(`Custom Code Agent result '${childRunId}' is invalid.`);
    }
    if (placement.AgentType === 'WorkflowFormulaAgent') {
        if (artifact.ArtifactType !== 'workflow-formula-expression')
            invalidData(`Formula Agent result for '${path}' has artifact type '${artifact.ArtifactType}'.`);
        const expression = NativeJsonDomNode.parse(artifact.Content, undefined, {}, hashContext)?.asArray() ?? invalidData(`Formula Agent artifact for '${path}' must be an array.`);
        if (expression.count === 0)
            invalidData(`Formula Agent artifact for '${path}' must be non-empty.`);
        return expression;
    }
    return invalidData(`Unsupported property Agent '${placement.AgentType ?? ''}' for '${path}'.`);
}
