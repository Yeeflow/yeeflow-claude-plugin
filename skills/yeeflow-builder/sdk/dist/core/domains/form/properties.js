import { assertJson, object } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { validateCompactFormProperty } from './compact.js';
import { applyControlPropertyOverrides, controlPropertyContract } from './control-properties.js';
import { prepareLegacyFormControlForEdit } from './legacy.js';
import { findFormControl, formPointerGet, formPointerSet, FormMutationError, requireFormMutation } from './mutations.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
const record = (value) => value != null && typeof value === 'object' && !Array.isArray(value);
const encode = (key) => key.replace(/~/g, '~0').replace(/\//g, '~1');
const schemaPaths = {
    workflow: 'schemas/workflow/form/schema.json', list: 'schemas/datalist/form/schema.json',
    public: 'schemas/datalist/publicform/form/schema.json', dashboard: 'schemas/dashboard/form/schema.json',
};
function schema(kind, resources) {
    const path = schemaPaths[kind];
    return object(JSON.parse(requireFixedResource(resources, path, 'Schema').content), path);
}
function roots(schema) {
    const value = schema.configurations ?? schema.properties;
    requireFormMutation(record(value), 'Form schema must contain configurations or properties.');
    return value;
}
function pointerParts(pointer) {
    requireFormMutation(hasNativeFormText(pointer) && pointer.startsWith('/') && !pointer.split('/').slice(1).some(key => !key), `'${pointer}' is not a valid non-root JSON Pointer. (Parameter 'pointer')`);
    return pointer.slice(1).split('/').map(key => key.replace(/~1/g, '/').replace(/~0/g, '~'));
}
function resolve(schema, pointer) {
    let current = roots(schema);
    for (const segment of pointerParts(pointer)) {
        const value = current[segment] ?? (record(current.properties) ? current.properties[segment] : undefined);
        requireFormMutation(value != null, `Unknown form property path '${pointer}'. (Parameter 'pointer')`);
        requireFormMutation(record(value), "The node must be of type 'JsonObject'.");
        current = value;
    }
    return current;
}
function guide(path, definition, depth) {
    if (record(definition.properties)) {
        const entry = { path, kind: 'group', childPaths: Object.keys(definition.properties).map(key => `${path}/${encode(key)}`) };
        if (depth > 0)
            entry.children = Object.entries(definition.properties).filter((entry) => record(entry[1]))
                .map(([key, value]) => guide(`${path}/${encode(key)}`, value, depth - 1));
        return entry;
    }
    const entry = { path, kind: 'property' };
    if (hasNativeFormText(definition.valueType))
        entry.type = definition.valueType;
    for (const key of ['isFormula', 'isCode', 'allowDevice'])
        if (definition[key] === true)
            entry[key] = true;
    for (const key of ['isControlValidation', 'isControlEvent', 'eventType', 'displayRuleType', 'isDataFilter', 'schemaRef', 'isFormulaVars',
        'validateDeviceSlots', 'responsiveValueSchema', 'validationSchema', 'acceptedValueTypes', 'items', 'validateItems']) {
        if (definition[key] != null)
            entry[key] = structuredClone(definition[key]);
    }
    if (hasNativeFormText(definition.description))
        entry.description = definition.description;
    if (definition.enum != null)
        entry.allowedValues = structuredClone(definition.enum);
    return entry;
}
/** Catalog-bound compact Schema guidance; retains the native nesting depth and markers. */
export function getFormPropertySchema(kind, resources, paths, depth = 2) {
    requireFormMutation(Number.isInteger(depth) && depth >= 1 && depth <= 3, "depth must be between 1 and 3. (Parameter 'depth')");
    const source = schema(kind, resources);
    if (!paths?.length)
        return Object.entries(roots(source)).filter((entry) => record(entry[1]))
            .map(([key, value]) => guide('/' + encode(key), value, depth));
    return paths.flatMap(path => {
        const definition = resolve(source, path);
        return record(definition.properties)
            ? Object.entries(definition.properties).filter((entry) => record(entry[1]))
                .map(([key, value]) => guide(`${path}/${encode(key)}`, value, Math.max(0, depth - 1)))
            : [guide(path, definition, depth)];
    });
}
export function getFormProperties(value, kind, resources, paths) {
    requireFormMutation(paths.length >= 1 && paths.length <= 20, "paths must contain between 1 and 20 items. (Parameter 'paths')");
    const source = schema(kind, resources), seen = new Set();
    return paths.map(path => {
        requireFormMutation(hasNativeFormText(path), "Form property paths must be non-empty. (Parameter 'paths')");
        requireFormMutation(!seen.has(path), `Duplicate form property path '${path}'. (Parameter 'paths')`);
        seen.add(path);
        const property = resolve(source, path);
        requireFormMutation(!record(property.properties), `Form property path '${path}' is a group. Use a leaf path returned by form_get_schema. (Parameter 'paths')`);
        const current = formPointerGet(value, path);
        return { path, exists: current != null, value: current == null ? null : structuredClone(current) };
    });
}
function parseChanges(value) {
    requireFormMutation(Array.isArray(value) && value.length > 0, "properties must be a non-empty JSON array. (Parameter 'properties')");
    return value.map(item => {
        requireFormMutation(record(item) && hasNativeFormText(item.path), "Each form property must specify a non-empty path and either value or requirement. (Parameter 'properties')");
        const hasValue = Object.hasOwn(item, 'value'), hasRequirement = hasNativeFormText(item.requirement);
        const hasDirect = record(item.formulaDirectSource);
        requireFormMutation(Number(hasValue) + Number(hasRequirement) + Number(hasDirect) === 1, "Each form property must specify exactly one of value, a non-empty requirement, or formulaDirectSource. (Parameter 'properties')");
        return { path: item.path, ...(hasValue ? { value: structuredClone(item.value) } : {}),
            ...(hasRequirement ? { requirement: trimNativeFormText(item.requirement) } : {}),
            ...(hasDirect ? { formulaDirectSource: structuredClone(item.formulaDirectSource) } : {}) };
    });
}
function propertyAgent(change, property) {
    requireFormMutation((property.isFormula === true) !== (property.isCode === true), `Form property '${change.path}' must declare exactly one of isFormula or isCode.`);
    requireFormMutation(hasNativeFormText(change.requirement), `Form property '${change.path}' requires a non-empty Agent requirement.`);
    return property.isCode === true ? 'FrontendCustomCodeAgent' : 'WorkflowFormulaAgent';
}
function root(definition) {
    const value = record(definition.formDef) ? definition.formDef : record(definition.formdef) ? definition.formdef
        : Array.isArray(definition.children) ? definition : undefined;
    requireFormMutation(value, 'Form definition must contain a formDef/formdef object or a root children array.');
    return value;
}
function applyStatic(value, changes) {
    const definition = structuredClone(value);
    for (const change of changes)
        if (Object.hasOwn(change, 'value')) {
            if (change.path === '/title') {
                const type = Array.isArray(change.value) ? 'Array' : typeof change.value === 'number' ? 'Number'
                    : typeof change.value === 'boolean' ? change.value ? 'True' : 'False' : 'Object';
                requireFormMutation(change.value === null || typeof change.value === 'string', `The requested operation requires an element of type 'String', but the target element has type '${type}'.`);
                definition.title = change.value;
                root(definition).title = change.value;
            }
            else
                formPointerSet(definition, change.path, change.value);
        }
    return definition;
}
function setControl(definition, controlId, changes, resources) {
    const form = root(definition);
    if (form.children != null && !Array.isArray(form.children))
        throw new Error("The node must be of type 'JsonArray'.");
    requireFormMutation(Array.isArray(form.children), 'Form definition must contain a children array.');
    const location = findFormControl(form.children, controlId, form);
    if (!location)
        throw new FormMutationError(`Form control '${controlId}' was not found.`, 'control_not_found', { controlId });
    const requirements = changes.filter(change => change.requirement != null || change.formulaDirectSource != null);
    if (requirements.length)
        throw new FormMutationError('Control properties accept only value. Use the dedicated control formula or code Tool for Agent-backed control behavior.', 'control_property_requirement_unsupported', { controlId, paths: requirements.map(change => change.path) });
    const type = location.control.type;
    requireFormMutation(typeof type === 'string', `Form control '${controlId}' must contain a non-empty type.`);
    const panel = type === 'toggle-panel';
    if (panel && location.parent?.type !== 'toggle')
        throw new FormMutationError('A toggle-panel must belong to a toggle control.', 'toggle_panel_parent_invalid');
    const contract = controlPropertyContract(type, resources, true);
    const structural = [...new Set(changes.map(change => change.path).filter(path => ['/id', '/type', '/children'].includes(path) || path.startsWith('/children/')))];
    if (structural.length)
        throw new FormMutationError('Control identity and children must be changed with the dedicated structural Tools.', 'control_property_structural', { controlId, paths: structural });
    const updated = structuredClone(definition), updatedRoot = root(updated);
    const target = findFormControl(Array.isArray(updatedRoot.children) ? updatedRoot.children : [], controlId, updatedRoot);
    try {
        if (type === 'table')
            target.control.attrs = prepareLegacyFormControlForEdit(target.control).attrs ?? null;
        const panelChanges = changes.filter(change => !panel || change.path !== '/attrs/active-default');
        if (panelChanges.length) {
            const result = applyControlPropertyOverrides(target.control, panelChanges.map(change => ({ path: change.path, value: change.value })), contract, false, false);
            target.siblings[target.index] = result;
        }
        const parentChanges = panel ? changes.filter(change => change.path === '/attrs/active-default') : [];
        if (parentChanges.length) {
            const parent = target.parent;
            const result = applyControlPropertyOverrides(parent, parentChanges.map(change => ({ path: change.path, value: change.value })), controlPropertyContract('toggle', resources, true), false, false);
            for (const key of Object.keys(parent))
                delete parent[key];
            Object.assign(parent, result);
        }
    }
    catch (error) {
        if (error instanceof FormMutationError)
            throw new FormMutationError(error.message, 'control_property_invalid', { controlId, controlType: type });
        throw error;
    }
    return { definition: updated, content: { paths: changes.map(change => change.path), controlId, formulasApplied: 0 } };
}
/** Native property handler stage. Pending specialist requests never persist static changes. */
export function setFormProperties(value, properties, kind, resources, controlId, resolveDirect) {
    assertJson(value);
    assertJson(properties);
    const changes = parseChanges(properties), definition = structuredClone(object(value, 'form'));
    const id = hasNativeFormText(controlId) ? trimNativeFormText(controlId) : undefined;
    requireFormMutation(controlId == null || !!id, "controlId must be a non-empty control ID when provided. (Parameter 'controlId')");
    if (id)
        return setControl(definition, id, changes, resources);
    const source = schema(kind, resources), seen = new Set();
    for (const change of changes) {
        requireFormMutation(!seen.has(change.path), `Duplicate form property path '${change.path}'.`);
        seen.add(change.path);
        const property = resolve(source, change.path);
        if (change.path === '/formdef/attrs/container/padding' && Array.isArray(change.value)
            && (change.value.length < 2 || change.value[0] !== null || change.value.slice(1).some(slot => slot !== null && !record(slot))))
            throw new FormMutationError('Content padding uses device slots, for example [null,{"top":20,"right":20,"bottom":20,"left":20}]. Each slot must be null or an edge object, never a CSS shorthand array.', 'form_padding_invalid');
        if (property.allowDevice === true && change.value != null && ['string', 'number', 'boolean'].includes(typeof change.value)) {
            const previous = formPointerGet(definition, change.path);
            if (record(previous))
                change.value = { ...structuredClone(previous), '1': change.value };
            else {
                const devices = Array.isArray(previous) ? structuredClone(previous) : [];
                while (devices.length < 2)
                    devices.push(null);
                devices[1] = change.value;
                change.value = devices;
            }
        }
        if (Object.hasOwn(change, 'value') && !change.isDirectFormula) {
            const validation = validateCompactFormProperty(change.value, property, change.path);
            if (!validation.valid)
                throw new FormMutationError(validation.issues.map(issue => `${issue.path}: ${issue.message}`).join('; '), 'form_property_invalid');
        }
        if (change.formulaDirectSource) {
            const agent = propertyAgent({ ...change, requirement: 'direct formula source' }, property);
            requireFormMutation(agent === 'WorkflowFormulaAgent', `Form property '${change.path}' is not a Formula property.`);
            requireFormMutation(resolveDirect, 'A trusted Formula direct-source resolver is required.');
            change.value = structuredClone(resolveDirect(change.formulaDirectSource));
            delete change.formulaDirectSource;
            change.isDirectFormula = true;
        }
        else if (change.requirement != null)
            change.agentType = propertyAgent(change, property);
    }
    const agentChanges = changes.filter((change) => change.agentType != null);
    const directCount = changes.filter(change => change.isDirectFormula).length;
    if (!agentChanges.length)
        return { definition: applyStatic(definition, changes),
            content: { paths: changes.map(change => change.path), controlId: null, formulasApplied: directCount, directFormulasApplied: directCount } };
    const requests = agentChanges.map(change => {
        const formula = change.agentType === 'WorkflowFormulaAgent', existing = formPointerGet(definition, change.path);
        return { agentType: change.agentType, userMessage: formula
                ? { scope: 'form', expectedValueType: 'inferred-from-requirement', insertionContext: { targetType: 'workflowFormProperty', targetPath: change.path, instruction: change.requirement }, references: [] }
                : { codeType: 'component', requirement: change.requirement, propertyPath: change.path },
            displayTitle: formula ? 'Configure form property formula' : 'Build form property custom code', targetObjectKey: change.path,
            additionalContextFrames: [{ kind: formula ? 'formula' : 'custom-code', key: change.path }],
            initialDefinition: formula ? Array.isArray(existing) && existing.length ? structuredClone(existing) : null
                : { codeType: 'component', language: 'typescriptreact', code: typeof existing === 'string' ? existing : '', documentVersion: 0 } };
    });
    return { definition, requests, changes };
}
/** Native continuation against the latest trusted definition. Every artifact is checked before committing the clone. */
export function resumeFormProperties(value, changes, children) {
    const agents = changes.filter(change => change.agentType != null);
    if (children.length !== agents.length)
        throw new FormMutationError(`Form property update expected ${agents.length} specialist Agent results but received ${children.length}.`, 'form_property_agent_result_invalid');
    const definition = applyStatic(object(value, 'form'), changes);
    agents.forEach((change, index) => {
        const child = children[index];
        if (!child.isSuccessful || !child.artifact)
            throw new FormMutationError(child.errorMessage ?? 'The specialist Agent did not produce a completed property value.', 'form_property_agent_failed', { childRunId: child.runId, ErrorCode: child.errorCode ?? null });
        const formula = change.agentType === 'WorkflowFormulaAgent';
        if (!formula)
            requireFormMutation(change.agentType === 'FrontendCustomCodeAgent', `Unsupported Form property Agent '${change.agentType}'.`);
        const expected = formula ? 'workflow-formula-expression' : 'frontend-custom-code';
        if (child.artifact.artifactType !== expected)
            throw new FormMutationError(formula
                ? 'Form property formula continuation expected a workflow-formula-expression Artifact.' : 'Form property code continuation expected a frontend-custom-code Artifact.', formula ? 'form_property_formula_artifact_invalid' : 'form_property_code_artifact_invalid', { childRunId: child.runId, ArtifactType: child.artifact.artifactType });
        const artifact = JSON.parse(child.artifact.content);
        if (formula) {
            if (!Array.isArray(artifact) || !artifact.length)
                throw new FormMutationError('WorkflowFormulaAgent returned an empty or invalid expression Artifact.', 'form_property_formula_artifact_invalid', { childRunId: child.runId, path: change.path });
            formPointerSet(definition, change.path, artifact);
        }
        else {
            requireFormMutation(record(artifact), 'FrontendCustomCodeAgent artifact must be a JSON object.');
            requireFormMutation(hasNativeFormText(artifact.code), 'FrontendCustomCodeAgent artifact must contain non-empty code.');
            formPointerSet(definition, change.path, artifact.code);
        }
    });
    const directCount = changes.filter(change => change.isDirectFormula).length;
    return { definition, content: { paths: changes.map(change => change.path), formulasApplied: agents.filter(change => change.agentType === 'WorkflowFormulaAgent').length + directCount,
            directFormulasApplied: directCount, codeApplied: agents.filter(change => change.agentType === 'FrontendCustomCodeAgent').length } };
}
