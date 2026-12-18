import { assertJson, deepFreeze, object, requireValue } from '../../../contracts/values.js';
import { validateResourceContents } from '../../../contracts/fixed-resources.js';
import { compileNativeJsonSchema } from '../../json-schema.js';
import { nativeObjectSchema } from '../../native-object-schema.js';
const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const WORKFLOW_NODE_TYPES = [
    'AcrobatSign', 'AddWatermark', 'AI', 'AzureOpenAI', 'CandidateTask', 'Connector', 'ContentList', 'ConvertToPdf',
    'Delay', 'DocumentRecognition', 'DocuSign', 'EndNoneEvent', 'EndRejectEvent', 'GenerateDocument', 'HttpRequest',
    'InclusiveGateway', 'InvokeCode', 'Loop', 'LoopBody', 'LoopBreak', 'MailTask', 'MultiAssignmentTask', 'PandaDoc',
    'QueryData', 'ResponseTo', 'SequenceFlow', 'SetVariableTask', 'SignalEvent', 'StartNoneEvent', 'StartWorkflowTask',
];
const standard = new Set(('$schema $id $ref $defs title description type enum const default examples properties patternProperties '
    + 'additionalProperties required dependentRequired dependentSchemas propertyNames items prefixItems contains minContains maxContains '
    + 'minItems maxItems uniqueItems allOf anyOf oneOf not if then else minimum maximum exclusiveMinimum exclusiveMaximum multipleOf '
    + 'minLength maxLength pattern format minProperties maxProperties contentEncoding contentMediaType contentSchema readOnly writeOnly '
    + 'deprecated unevaluatedItems unevaluatedProperties').split(' '));
function children(node, visit) {
    if (record(node.properties))
        Object.values(node.properties).forEach(visit);
    if (node.items !== undefined)
        visit(node.items);
    for (const key of ['prefixItems', 'allOf', 'anyOf', 'oneOf'])
        if (Array.isArray(node[key]))
            node[key].forEach(visit);
    for (const key of ['not', 'if', 'then', 'else', 'contains'])
        if (node[key] !== undefined)
            visit(node[key]);
}
function typedCode(code, type) {
    if (type === 'number' && code.trim() !== '' && Number.isFinite(Number(code)))
        return Number(code);
    if (type === 'boolean' && /^(true|false)$/i.test(code))
        return code.toLowerCase() === 'true';
    return code;
}
/** WorkflowNodeGraphJson.NormalizeCustomValidationSchema, on a fresh contract copy. */
function normalize(node) {
    if (!record(node))
        return;
    if (record(node.properties))
        for (const [name, property] of Object.entries(node.properties)) {
            if (!record(property) || !record(property.valueTypeBy))
                continue;
            const discriminator = property.valueTypeBy.property;
            if (typeof discriminator !== 'string' || !record(node.properties[discriminator]))
                continue;
            if (!Array.isArray(node.allOf))
                node.allOf = [];
            for (const [code, type] of Object.entries(property.valueTypeBy))
                if (code !== 'property' && typeof type === 'string' && type.trim()) {
                    node.allOf.push({ if: { properties: { [discriminator]: { const: typedCode(code, node.properties[discriminator].valueType) } }, required: [discriminator] },
                        then: { properties: { [name]: { type: type === 'enum' ? 'string' : type } } } });
                }
        }
    const type = node.valueType;
    if (!record(node.valueTypeBy) && type === 'any')
        delete node.type;
    else if (!record(node.valueTypeBy) && typeof type === 'string' && type)
        node.type = type === 'enum' ? 'string' : type;
    if (record(node.enum))
        node.enum = Object.keys(node.enum).map(code => typedCode(code, type));
    for (const key of ['allowDevice', 'valueType', 'valueTypeBy', 'isGuid'])
        delete node[key];
    children(node, normalize);
}
export function workflowMarkedPaths(node, path, marker) {
    if (!record(node))
        return [];
    const result = node[marker] === true ? [path] : [];
    if (record(node.properties))
        for (const [name, child] of Object.entries(node.properties))
            result.push(...workflowMarkedPaths(child, `${path}.${name}`, marker));
    if (node.items !== undefined)
        result.push(...workflowMarkedPaths(node.items, `${path}[]`, marker));
    if (Array.isArray(node.oneOf))
        for (const alternative of node.oneOf)
            result.push(...workflowMarkedPaths(alternative, path, marker));
    if (typeof node.description === 'string' && node.description.trimStart().startsWith('{')) {
        try {
            result.push(...workflowMarkedPaths(JSON.parse(node.description), path, marker));
        }
        catch (error) {
            if (!(error instanceof SyntaxError))
                throw error;
        }
    }
    return [...new Set(result)];
}
export function workflowPathValues(value, path) {
    const result = [];
    function visit(current, segments, prefix) {
        if (!segments.length) {
            result.push({ path: prefix, value: current });
            return;
        }
        if (!record(current))
            return;
        const match = /^([A-Za-z_][A-Za-z0-9_-]*)(\[\])?$/.exec(segments[0]);
        if (!match)
            return;
        const item = current[match[1]], location = prefix ? `${prefix}.${match[1]}` : match[1];
        if (item === undefined)
            return;
        if (match[2]) {
            if (Array.isArray(item))
                item.forEach((child, i) => visit(child, segments.slice(1), `${location}[${i}]`));
        }
        else if (segments.length === 1)
            result.push({ path: location, value: item });
        else
            visit(item, segments.slice(1), location);
    }
    visit(value, path.split('.').map(s => s.trim()).filter(Boolean), '');
    return result;
}
export function loadWorkflowNodeContract(type, resources) {
    validateResourceContents(resources);
    return readContract(type, resources);
}
function readContract(type, resources) {
    const path = `schemas/workflow/node/${type}/schema.json`, matches = resources.filter(r => r.relativePath.toLowerCase() === path.toLowerCase());
    requireValue(matches.length === 1 && matches[0].kind === 'Schema', 'MissingWorkflowResource', path);
    const schema = object(JSON.parse(matches[0].content), path);
    requireValue(Array.isArray(schema.control_types) && schema.control_types.includes(type), 'WorkflowTemplateTypeMismatch', type);
    const configuration = object(object(schema.configurations, 'configurations').properties, 'properties'), definitions = object(configuration.properties, 'properties');
    const required = Array.isArray(configuration.required) ? [...new Set(configuration.required.filter((v) => typeof v === 'string' && !!v.trim()).map(v => v.trim()))] : [];
    const properties = {};
    for (const [rawName, definition] of Object.entries(definitions)) {
        const name = rawName.trim();
        if (!record(definition) || Object.hasOwn(properties, name))
            continue;
        const valueType = typeof definition.valueType === 'string' ? definition.valueType : record(definition.properties) ? 'object' : 'any';
        const enumValues = record(definition.enum) ? Object.keys(definition.enum) : [];
        let validation = structuredClone(definition);
        if (type === 'AI' && ['inputVariables', 'outputVariables', 'context'].includes(name) && typeof definition.description === 'string'
            && definition.description.trimStart().startsWith('{')) {
            try {
                const embedded = JSON.parse(definition.description);
                if (record(embedded))
                    validation = embedded;
            }
            catch (error) {
                if (!(error instanceof SyntaxError))
                    throw error;
            }
        }
        if (record(validation)) {
            if (valueType === 'any')
                delete validation.type;
            else
                validation.type = valueType === 'enum' ? 'string' : valueType;
            if (enumValues.length)
                validation.enum = enumValues;
            normalize(validation);
        }
        properties[name] = { valueType, enumValues, schema: validation,
            formulaPaths: workflowMarkedPaths(definition, name, 'isFormula'), flowExpressionPaths: workflowMarkedPaths(definition, name, 'isFlowExpr'),
            emailExpressionPaths: workflowMarkedPaths(definition, name, 'isEmailExpr'), guidPaths: workflowMarkedPaths(definition, name, 'isGuid') };
    }
    requireValue(required.every(name => Object.hasOwn(properties, name)), 'InvalidWorkflowNodeContract', path);
    return { type, required, properties };
}
function executionSchema(value, placeholders, draft) {
    const schema = nativeObjectSchema(value);
    function visit(node) {
        if (!record(node))
            return;
        if (placeholders && node.isFormula === true && node.type === 'array')
            node.minItems = 0;
        for (const key of Object.keys(node))
            if (!standard.has(key) || draft && ['required', 'minLength', 'minItems', 'minProperties'].includes(key))
                delete node[key];
        children(node, visit);
    }
    visit(schema);
    return schema;
}
/** One immutable verified resource snapshot per validation call; no cross-Run or process-wide document cache. */
export class WorkflowNodeContracts {
    resources;
    contracts = new Map();
    constructor(resources) {
        validateResourceContents(resources);
        this.resources = deepFreeze(structuredClone(resources));
    }
    get(type) {
        let contract = this.contracts.get(type);
        if (!contract) {
            contract = deepFreeze(readContract(type, this.resources));
            this.contracts.set(type, contract);
        }
        return contract;
    }
    evaluate(type, values, options = {}) {
        return evaluatePropertyContract(type, values, this.get(type), options);
    }
}
/** Finalized property stage, identical to Builder's nested Schema/required/formula-shape checks.
 * Formula/Expression artifact validation and context references are separate mandatory stages. */
export function evaluateWorkflowNodePropertySchemas(type, values, resources, options = {}) {
    return new WorkflowNodeContracts(resources).evaluate(type, values, options);
}
function evaluatePropertyContract(type, values, contract, options) {
    assertJson(values);
    const properties = object(values, 'properties');
    const errors = [];
    const add = (message, propertyPointer = '') => {
        errors.push(message);
        options.onIssue?.(message, propertyPointer);
    };
    const pointer = (property) => '/' + property.replaceAll('~', '~0').replaceAll('/', '~1');
    if (!options.draft)
        for (const name of contract.required)
            if (!Object.hasOwn(properties, name))
                add(`Workflow node '${type}' requires property '${name}'.`, pointer(name));
    if (type === 'AI' && Object.hasOwn(properties, 'outputVariables') && Object.hasOwn(properties, 'type') && properties.type !== 'agent')
        add("Workflow node 'AI' property 'outputVariables' is valid only when property 'type' is 'agent'.");
    if (type === 'AzureOpenAI') {
        if (properties.type === 'img') {
            if (!record(properties.image))
                add("Workflow node 'AzureOpenAI' image mode requires property 'image'.");
            if (properties.showImage !== true)
                add("Workflow node 'AzureOpenAI' image mode requires property 'showImage' to be true.");
            if (properties.showFile !== false)
                add("Workflow node 'AzureOpenAI' image mode requires property 'showFile' to be false.");
        }
        else if (properties.type === 'chat' && properties.showImage === true)
            add("Workflow node 'AzureOpenAI' chat mode requires property 'showImage' to be false.");
    }
    for (const [name, value] of Object.entries(properties)) {
        const property = contract.properties[name];
        if (!property)
            continue;
        const result = compileNativeJsonSchema(executionSchema(property.schema, options.allowFormulaPlaceholders === true, options.draft === true)).evaluateList(value);
        if (!result.valid)
            add(`Workflow node '${type}' property '${name}' is invalid: ${[...new Set(result.diagnostics.flatMap(detail => Object.values(detail.errors)))].join('; ') || 'value does not match its nested Schema.'}`, pointer(name));
    }
    if (type === 'Loop') {
        const source = properties.loopValue, configured = record(source) && (typeof source.value === 'string' ? !!source.value.trim() : Array.isArray(source.value) ? !!source.value.length : source.value !== null && source.value !== undefined);
        if (!options.draft || configured) {
            if (properties.loopType === 'list' && !(record(source) && source.prefix === '__variables_' && !Object.hasOwn(source, 'type') && typeof source.value === 'string' && !!source.value.trim()))
                add("Workflow node 'Loop' with loopType 'list' requires loopValue.prefix '__variables_' and a non-empty Workflow list-variable ID string in loopValue.value; loopValue.type and Formula expressions are not supported.");
            else if (['number', 'values'].includes(String(properties.loopType)) && !(record(source) && !Object.hasOwn(source, 'prefix') && source.type === 2 && Array.isArray(source.value)))
                add(`Workflow node 'Loop' with loopType '${properties.loopType}' requires loopValue.type 2 and a Yeeflow Calculation expression array in loopValue.value.`);
        }
    }
    const paths = [...new Set(Object.values(contract.properties).flatMap(p => p.formulaPaths))];
    for (const path of paths.filter(p => p === 'variablesetting[].value'))
        if (workflowPathValues(values, path).some(v => !Array.isArray(v.value)))
            add(`Workflow node '${type}' formula path '${path}' must be a Formula token array. Use [] as the temporary placeholder; do not wrap it in {type:2,value:[...]}.`);
    const emptyFormulaPaths = [...new Set(paths.flatMap(p => workflowPathValues(values, p)).filter(v => Array.isArray(v.value) && !v.value.length).map(v => v.path))].sort();
    return { valid: errors.length === 0, errors, emptyFormulaPaths };
}
