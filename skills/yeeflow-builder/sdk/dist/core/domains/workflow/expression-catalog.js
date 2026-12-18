import { deepFreeze, object, requireValue } from '../../../contracts/values.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
export const WORKFLOW_EXPRESSION_RESOURCES = [
    ['schemas/workflow/expression/schema.json', 'Schema'], ['schemas/workflow/expression/email.schema.json', 'Schema'],
    ['samples/workflow/expression/index.json', 'Sample'], ['samples/workflow/expression/default.json', 'Sample'],
    ['samples/workflow/expression/email-rich-text.json', 'Sample']
];
export const CURRENT_TASK_EXPRESSION_LABELS = deepFreeze({ AssigneeID: 'Current Task Context:Assignee', DueDate: 'Current Task Context:Due Date',
    TaskID: 'Current Task Context:ID', Name: 'Current Task Context:Name', TaskURL: 'Current Task Context:URL' });
function supports(value, property, expected) {
    return !Array.isArray(value[property]) || expected !== undefined && value[property].includes(expected);
}
function compact(value, property) {
    if (Array.isArray(value))
        return value.map(item => compact(item, property));
    if (!record(value))
        return value;
    if (Object.hasOwn(value, '$rootRef'))
        return '{{rootReference}}';
    if (Object.keys(value).length === 1 && Object.hasOwn(value, '$ref'))
        return '{{' + (['id', 'defid', 'categoryId'].includes(property) ? property : 'value') + '}}';
    return Object.fromEntries(Object.entries(value).filter(([name]) => !['$ref', 'properties', 'scope', 'nodeTypes'].includes(name))
        .map(([name, child]) => [name, compact(child, name)]));
}
function collect(container, parent, scope, owner, destination) {
    if (!supports(container, 'nodeTypes', owner))
        return;
    for (const [name, value] of Object.entries(container)) {
        if (!record(value) || !supports(value, 'scope', scope) || !supports(value, 'nodeTypes', owner))
            continue;
        const path = parent ? parent + '.' + name : name;
        if (Object.hasOwn(value, 'label') && (Object.hasOwn(value, 'type') || Object.hasOwn(value, 'value'))) {
            const template = compact(value, ''), entry = { path, template };
            if (typeof template.type === 'string' && ['application', 'variable', 'user', 'org', 'loc', 'listitem', 'task'].includes(template.type)) {
                const nested = structuredClone(template);
                delete nested.label;
                entry.nestedReferenceTemplate = nested;
            }
            if (typeof value.$ref === 'string')
                entry.derivedPropertySchema = value.$ref.split('/').filter(Boolean).at(-1);
            destination.push(entry);
            if (record(value.properties))
                collect(value.properties, path, scope, owner, destination);
        }
        else
            collect(value, path, scope, owner, destination);
    }
}
/** Compact the fixed native Expression resource catalog; no model-generated template or scope is authoritative. */
export function buildWorkflowExpressionCatalog(resources, scope = 'workflow', ownerNodeType) {
    const fixed = requireFixedResources(resources, [WORKFLOW_EXPRESSION_RESOURCES[0]]), schema = object(JSON.parse(fixed.get(WORKFLOW_EXPRESSION_RESOURCES[0][0]).content), 'expressionSchema');
    const definitions = object(schema.$defs, '$defs'), reference = object(definitions.referenceSegment, 'referenceSegment');
    const properties = object(reference.properties, 'properties'), type = object(properties.type, 'type');
    requireValue(Array.isArray(type.enum), 'ExpressionCatalogInvalid', 'referenceTypes');
    const templates = object(schema.referenceTemplates, 'referenceTemplates');
    const sources = [], userDerivedProperties = [], derivedPropertySchemas = {};
    collect(object(schema.variableSources, 'variableSources'), '', scope, ownerNodeType, sources);
    const user = object(templates.UserSchema, 'UserSchema');
    if (supports(user, 'scope', scope))
        collect(object(user.properties, 'properties'), '', scope, ownerNodeType, userDerivedProperties);
    for (const name of ['UserSchema', 'OrganizationSchema', 'LocationSchema', 'MetadataSchema', 'CostCenterSchema']) {
        const derived = object(templates[name], name);
        if (!supports(derived, 'scope', scope))
            continue;
        const entries = [];
        collect(object(derived.properties, 'properties'), '', scope, ownerNodeType, entries);
        derivedPropertySchemas[name] = entries;
    }
    const rules = {
        array: 'Return one non-empty array. Each item is exactly one segment.', text: { required: ['type', 'value'], fixedType: 'text' },
        reference: { allowedTypes: type.enum, required: ['type', 'label'], idParamTypes: ['variable', 'user', 'org', 'loc', 'costcenter', 'usergroup', 'position'],
            activityTypes: ['event', 'loop', 'datalist'], activityRequired: ['param.defid', 'prop'], namedTaskRequired: ['param.defid', 'prop'],
            currentTask: { ownerNodeTypes: ['MultiAssignmentTask', 'CandidateTask'], required: ['type', 'prop', 'label'], omitted: ['param', 'param.defid'],
                properties: CURRENT_TASK_EXPRESSION_LABELS, assigneeDerivedPropertySchema: 'UserSchema' },
            metadataRequired: ['param.id', 'param.categoryId'], nestedIdTypes: ['application', 'variable', 'user', 'org', 'loc', 'listitem', 'task'],
            listFieldDerivedSchemas: { 'identity-picker': 'UserSchema', 'location-picker': 'LocationSchema', metadata: 'MetadataSchema', 'organization-picker': 'OrganizationSchema', 'cost-center-picker': 'CostCenterSchema' } },
        placeholders: { rootReference: 'Insert the selected source or property nestedReferenceTemplate. Nested references omit label and all catalog metadata; never emit the placeholder string.',
            other: 'Replace every {{...}} value with exact Context or task data; never emit placeholders.' }
    };
    return deepFreeze({ scope, rules, sources, userDerivedProperties, derivedPropertySchemas });
}
export function buildWorkflowExpressionSampleIndex(resources, scope = 'workflow') {
    const fixed = requireFixedResources(resources, [WORKFLOW_EXPRESSION_RESOURCES[2]]), index = object(JSON.parse(fixed.get(WORKFLOW_EXPRESSION_RESOURCES[2][0]).content), 'sampleIndex');
    requireValue(Array.isArray(index.samples), 'ExpressionSampleIndexInvalid', 'samples');
    const readString = (sample, name) => {
        const value = sample[name];
        requireValue(Object.hasOwn(sample, name) && (value === null || typeof value === 'string'), 'ExpressionSampleIndexInvalid', name);
        return value;
    };
    const readStrings = (sample, name) => {
        requireValue(Array.isArray(sample[name]), 'ExpressionSampleIndexInvalid', name);
        return sample[name].map(value => readString({ value }, 'value')).filter((value) => value !== null);
    };
    const samples = index.samples.map(value => object(value, 'sample'))
        .filter(sample => Array.isArray(sample.scope) ? sample.scope.includes(scope) : ['workflow', 'list.workflow'].includes(scope))
        .map(sample => ({ id: readString(sample, 'id'), shape: readString(sample, 'shape'), output: readString(sample, 'output'),
        requires: readStrings(sample, 'requires'), description: readString(sample, 'description'), tags: readStrings(sample, 'tags') }));
    return deepFreeze({ samples });
}
