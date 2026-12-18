import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { requireFormMutation } from './mutation-primitives.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
import { nativeFormNodeString as string } from './node-values.js';
import { readFormPropertyResource } from './property-resource.js';
import { formIdAllocator, regenerateFormSampleIds } from './identities.js';
import { canonicalFormControlType } from './legacy.js';
import { initializeFormControlWithIdAllocator } from './control-state.js';
import { formPointerGet, formPointerSet } from './mutations.js';
import { prepareFormControlChildRequest } from './control-upsert.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeDirectFormulaBuildError } from '../../../contracts/native-direct-formula.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const unsupportedWorkflowFormControlTypes = new Set(['pie-chart', 'line-chart', 'bar-chart', 'dashboard-chart', 'funnel-chart', 'colorblock-chart', 'summary', 'pivot-table']);
export const isUnsupportedWorkflowFormControlType = (type) => unsupportedWorkflowFormControlTypes.has(type);
const object = (value) => { requireFormMutation(record(value), "The node must be of type 'JsonObject'."); return value; };
const optional = (value) => hasNativeFormText(value) ? trimNativeFormText(value) : null;
function validType(type) { requireFormMutation(hasNativeFormText(type) && !/[\\/]/.test(type) && !['.', '..'].includes(type), `'${type}' is not a valid control type.`); }
function parse(value) {
    requireFormMutation(record(value) && hasNativeFormText(value.type), 'Each control must specify a non-empty type.');
    let properties = null;
    if (Object.hasOwn(value, 'properties')) {
        requireFormMutation(Array.isArray(value.properties), 'Control properties must be an array.');
        properties = value.properties.map(property => {
            requireFormMutation(record(property) && hasNativeFormText(property.path), 'Each control property must specify a non-empty path and exactly one of value or requirement.');
            const fixed = Object.hasOwn(property, 'value'), requirement = optional(property.requirement), direct = record(property.formulaDirectSource) ? property.formulaDirectSource : null;
            requireFormMutation(Number(fixed) + Number(requirement !== null) + Number(direct !== null) === 1, 'Each control property must specify exactly one of value, a non-empty requirement, or formulaDirectSource.');
            return { path: property.path, ...(fixed ? { value: structuredClone(property.value) } : {}), requirement, formulaDirectSource: structuredClone(direct) };
        });
    }
    const type = canonicalFormControlType(trimNativeFormText(value.type));
    validType(type);
    return { type, properties, requirement: typeof value.requirement === 'string' ? trimNativeFormText(value.requirement) : null,
        placeholder: optional(value.placeholder), nvLabel: optional(value.nv_label) };
}
function contract(type, resources) {
    const path = `schemas/control/${type}/schema.json`;
    const resource = resources.find(resource => resource.relativePath === path);
    if (!resource)
        return null;
    const schema = object(readFormPropertyResource(resource.content).value);
    requireFormMutation(Array.isArray(schema.control_types), "The node must be of type 'JsonArray'.");
    requireFormMutation(schema.control_types.some(value => string(value) === type), `Control Schema '${path}' does not declare control type '${type}'.`);
    requireFormMutation(schema.configurations != null, `Control Schema '${path}' must contain a configurations object.`);
    const configurations = object(schema.configurations), rules = new Map();
    const encode = (name) => name.replace(/~/g, '~0').replace(/\//g, '~1');
    function add(path, value) {
        if (!record(value))
            return;
        if (value.valueType != null || value.isKeyAttribute === true || value.requiredForBuild === true || value.isFormula === true || value.isCode === true) {
            requireFormMutation(!rules.has(path), `An item with the same key has already been added. Key: ${path}`);
            requireFormMutation(value.acceptedValueTypes == null || Array.isArray(value.acceptedValueTypes), "The node must be of type 'JsonArray'.");
            rules.set(path, { valueType: typeof value.valueType === 'string' ? value.valueType : null, required: value.requiredForBuild === true,
                allowDevice: value.allowDevice === true, isFormula: value.isFormula === true, isCode: value.isCode === true,
                acceptedValueTypes: Array.isArray(value.acceptedValueTypes) ? value.acceptedValueTypes.map(item => string(item)) : null });
        }
        if (record(value.properties))
            for (const [name, child] of Object.entries(value.properties))
                add(path + '/' + encode(name), child);
    }
    for (const [name, value] of Object.entries(configurations)) {
        if (name === 'attrs') {
            if (value != null) {
                const attrs = object(value);
                if (attrs.properties != null)
                    for (const [key, child] of Object.entries(object(attrs.properties)))
                        add('/attrs/' + encode(key), child);
            }
        }
        else
            add('/' + encode(name), value);
    }
    return rules;
}
function matches(value, type) {
    return type === 'string' ? typeof value === 'string' : type === 'boolean' ? typeof value === 'boolean'
        : type === 'number' ? typeof value === 'number' : type === 'array' ? Array.isArray(value) : true;
}
function overrides(control, request, rules, required = true) {
    const paths = new Set();
    for (const property of request.properties ?? []) {
        const path = property.path;
        requireFormMutation(!['/id', '/type', '/children'].includes(path) && !path.startsWith('/children/'), 'Control identity and children must be changed with the dedicated structural Tools.');
        const rule = rules.get(path) ?? { valueType: null, required: false, allowDevice: false, isFormula: false, isCode: false, acceptedValueTypes: null };
        requireFormMutation(!(rule.isCode || rule.isFormula) || property.requirement !== null || property.formulaDirectSource !== null, `Control property '${path}' must use requirement or a supported direct Formula source so its specialist value can be generated.`);
        requireFormMutation(!paths.has(path), `Control type '${request.type}' has duplicate property path '${path}'.`);
        paths.add(path);
        if (property.requirement !== null || property.formulaDirectSource !== null)
            continue;
        const value = property.value;
        if (rule.allowDevice) {
            requireFormMutation(Array.isArray(value), `Control type '${request.type}' property '${path}' must be a device-specific array value.`);
            requireFormMutation(value.every(slot => slot === null || matches(slot, rule.valueType)), `Control type '${request.type}' property '${path}' contains a device value that must be a ${rule.valueType ?? ''} value.`);
        }
        else
            requireFormMutation(matches(value, rule.valueType) || rule.acceptedValueTypes?.some(type => matches(value, type)), `Control type '${request.type}' property '${path}' must be a ${rule.valueType ?? ''} value.`);
        formPointerSet(control, path, value);
    }
    if (required) {
        const missing = [...rules].filter(([path, rule]) => rule.required && !paths.has(path)).map(([path]) => path);
        requireFormMutation(!missing.length, `Control type '${request.type}' requires properties: ${missing.join(', ')}.`);
    }
}
/** Original section/control construction defaults; property-edit presentation rules are separate. */
export function applyFormControlPresentation(control, placeholder = null, nvLabel = null) {
    const attrs = record(control.attrs) ? control.attrs : {};
    control.attrs = attrs;
    const common = record(attrs.common) ? attrs.common : {};
    attrs.common = common;
    common.margin ??= [null, { top: 0, right: 0, bottom: 0, left: 0 }];
    if (placeholder !== null)
        attrs.placeholder = placeholder;
    if (nvLabel !== null)
        control.nv_label = nvLabel;
}
export function setFormControlOneRow(control) {
    const attrs = record(control.attrs) ? control.attrs : {};
    control.attrs = attrs;
    const common = record(attrs.common) ? attrs.common : {};
    attrs.common = common;
    const grid = record(common.grid) ? common.grid : {};
    common.grid = grid;
    const position = Array.isArray(grid.position) ? grid.position : [];
    grid.position = position;
    while (position.length < 2)
        position.push(null);
    position[1] = { type: '2', cStart: 1, cEnd: -1 };
}
/** Original SetColumnSpan preserves all existing placement slots and grid properties. */
export function setFormControlColumnSpan(control, columnSpan) {
    requireFormMutation(Number.isInteger(columnSpan) && columnSpan >= -2147483648 && columnSpan <= 2147483647, 'A code-side Int32 columnSpan is required.');
    if (columnSpan <= 0)
        throw new NativeJsonValueError('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'columnSpan')", undefined, 'columnSpan');
    const attrs = record(control.attrs) ? control.attrs : {};
    control.attrs = attrs;
    const common = record(attrs.common) ? attrs.common : {};
    attrs.common = common;
    const grid = record(common.grid) ? common.grid : {};
    common.grid = grid;
    const existing = Array.isArray(grid.position) ? grid.position : undefined;
    const position = existing ?? [null, {}, null, {}];
    while (position.length < 4)
        position.push(null);
    if (!existing)
        grid.position = position;
    const pc = record(position[1]) ? position[1] : {};
    position[1] = pc;
    const mobile = record(position[3]) ? position[3] : {};
    position[3] = mobile;
    pc.cSpan = columnSpan;
    mobile.cSpan = 1;
}
function defaults(control, context) {
    const attrs = record(control.attrs) ? control.attrs : undefined, currency = context.workflowContext.runContext?.currency;
    if (control.type === 'currency' && attrs && !hasNativeFormText(string(attrs.currencyCode)) && typeof currency === 'string' && hasNativeFormText(currency))
        attrs.currencyCode = trimNativeFormText(currency);
}
function placement(request, displayIndex, target, parentId, agentType, kind, controlId, propertyPath = null, oneRow = false) {
    return { Kind: kind, Target: { ...structuredClone(target), Description: 'parent control' }, ControlId: controlId, ParentControlId: parentId, DisplayIndex: displayIndex,
        Type: request.type, PropertyPath: propertyPath, AgentType: agentType, OneRow: oneRow,
        Placeholder: kind === 'control' ? request.placeholder : null, NvLabel: kind === 'control' ? request.nvLabel : null };
}
/** Complete original direct-or-delegated control build, consuming fixed resources and host-allocated IDs. */
export async function buildFormControl(value, displayIndex, target, parentId, oneRow, resources, ids, context) {
    return buildFormControlWithIdAllocator(value, displayIndex, target, parentId, oneRow, resources, formIdAllocator(ids), context);
}
/** Compound form tools keep the native allocation order across samples, grids and controls. */
export async function buildFormControlWithIdAllocator(value, displayIndex, target, parentId, oneRow, resources, nextId, context, parentType = null) {
    const request = parse(value), rules = contract(request.type, resources);
    requireFormMutation(!isUnsupportedWorkflowFormControlType(request.type), 'Workflow Forms do not support analytics/chart controls. Use a Dashboard or List Form instead.');
    if (record(value) && Object.hasOwn(value, 'sublist')) {
        requireFormMutation(request.type === 'list' && context.buildStandardSublist
            && request.properties === null && request.requirement === null, 'A standard Sublist configuration must be supplied on a list control without delegated requirements or property overrides.');
        const control = context.buildStandardSublist(value.sublist);
        if (oneRow)
            setFormControlOneRow(control);
        applyFormControlPresentation(control, request.placeholder, request.nvLabel);
        return { directControl: control, directControlId: string(control.id), requests: [] };
    }
    if (record(value) && Object.hasOwn(value, 'componentSource')) {
        const path = '/attrs/codein-script';
        requireFormMutation(request.type === 'codein' && rules?.get(path)?.isCode && context.compileComponent
            && typeof value.componentSource === 'string' && request.properties === null && request.requirement === null, 'A codein componentSource requires the published component compiler and the code property schema.');
        const control = initializeFormControlWithIdAllocator(request.type, resources, nextId, context.workflowContext.runContext);
        formPointerSet(control, path, await context.compileComponent(value.componentSource));
        if (oneRow)
            setFormControlOneRow(control);
        applyFormControlPresentation(control, request.placeholder, request.nvLabel);
        return { directControl: control, directControlId: string(control.id), requests: [] };
    }
    const agentType = request.type === 'list' ? 'WorkflowSublistControlAgent' : request.type === 'gantt' ? 'WorkflowGanttControlAgent' : 'FormControlAgent';
    if (agentType === 'FormControlAgent' && request.requirement === null && rules && request.properties !== null
        && request.properties.every(property => rules.has(property.path))
        && request.properties.every(property => property.requirement === null && property.formulaDirectSource === null || rules.get(property.path).isCode || rules.get(property.path).isFormula)) {
        const path = `samples/control/${request.type}/default.json`;
        requireFormMutation(resources.some(resource => resource.relativePath === path), `Required control resource '${path}' was not found.`);
        const control = structuredClone(object(readFormPropertyResource(requireFixedResource(resources, path, 'Sample').content).value));
        regenerateFormSampleIds(control, nextId);
        if (string(control.binding)?.startsWith('__filter_'))
            control.binding = '';
        if (oneRow)
            setFormControlOneRow(control);
        overrides(control, request, rules);
        applyFormControlPresentation(control, request.placeholder, request.nvLabel);
        defaults(control, context);
        requireFormMutation(hasNativeFormText(control.id), `Default sample for control type '${request.type}' must contain a non-empty id.`);
        const requests = [];
        for (const property of request.properties.filter(property => property.requirement !== null || property.formulaDirectSource !== null)) {
            const rule = rules.get(property.path);
            if (property.formulaDirectSource) {
                requireFormMutation(rule.isFormula && !rule.isCode, `Control property '${property.path}' is not a Formula-only property.`);
                requireFormMutation(context.resolveDirectFormula, 'A trusted Formula direct-source resolver is required.');
                try {
                    formPointerSet(control, property.path, await context.resolveDirectFormula(property.formulaDirectSource));
                }
                catch (error) {
                    if (!(error instanceof NativeDirectFormulaBuildError))
                        throw error;
                    const converted = new NativeJsonValueError('ArgumentException', `${error.message} (Parameter '${property.path}')`, undefined, property.path);
                    Object.defineProperty(converted, 'innerException', { value: error, enumerable: false });
                    throw converted;
                }
                continue;
            }
            requireFormMutation(!(rule.isCode && rule.isFormula), `Control property '${property.path}' cannot be marked both isCode and isFormula.`);
            const code = rule.isCode, agent = code ? 'FrontendCustomCodeAgent' : 'WorkflowFormulaAgent', existing = formPointerGet(control, property.path);
            const initialDefinition = code ? { codeType: 'component', language: 'typescriptreact', code: typeof existing === 'string' ? existing : '', documentVersion: 0 }
                : Array.isArray(existing) && existing.length ? structuredClone(existing) : null;
            requests.push({ agentType: agent, userMessage: code ? { codeType: 'component', requirement: property.requirement, controlId: control.id, propertyPath: property.path }
                    : { scope: 'form', expectedValueType: 'array', insertionContext: { targetType: 'workflowControlProperty', controlId: control.id, targetPath: property.path, instruction: property.requirement }, references: [] },
                displayTitle: code ? `Build ${request.type} custom code` : `Configure ${request.type} calculated formula`, targetObjectKey: control.id,
                initialDefinition, additionalContextFrames: [{ kind: 'form.control', objectKey: control.id, data: null }, { kind: code ? 'custom-code' : 'formula', objectKey: property.path, data: null }],
                resumeData: placement(request, displayIndex, target, parentId, agent, 'property', control.id, property.path) });
        }
        return { directControl: control, directControlId: control.id, requests };
    }
    requireFormMutation(hasNativeFormText(request.requirement), `Control type '${request.type}' must include requirement when it uses a dedicated control Agent or requests properties outside its control Schema.`);
    const intent = { operation: 'create', controlType: request.type, requirement: request.requirement, parentControlId: parentId };
    if (['kanban', 'gantt'].includes(request.type))
        for (const key of ['dataSource', 'fields'])
            if (record(value) && Object.hasOwn(value, key))
                intent[key] = structuredClone(value[key]);
    const initial = initializeFormControlWithIdAllocator(request.type, resources, nextId, context.workflowContext.runContext);
    if (oneRow)
        setFormControlOneRow(initial);
    if (request.properties?.length) {
        requireFormMutation(rules, `Control type '${request.type}' requires a Schema before applying properties.`);
        overrides(initial, request, rules, false);
    }
    let child;
    if (agentType === 'FormControlAgent')
        child = prepareFormControlChildRequest(request.type, intent, initial, context.definition, resources, context.workflowContext, null, parentType);
    else {
        const path = `schemas/control/${request.type}/schema.json`;
        const schema = object(readFormPropertyResource(requireFixedResource(resources, path, 'Schema').content).value);
        requireFormMutation(Array.isArray(schema.control_types) && schema.control_types.some(value => string(value) === request.type), `Control Schema '${path}' does not declare control type '${request.type}'.`);
        intent.controlSchema = schema;
        child = { agentType, userMessage: intent, displayTitle: `Create ${request.type} control`, targetObjectKey: null, initialDefinition: initial, additionalContextFrames: [] };
    }
    return { directControl: null, directControlId: null, requests: [{ ...child, resumeData: placement(request, displayIndex, target, parentId, agentType, 'control', parentId, null, oneRow) }] };
}
