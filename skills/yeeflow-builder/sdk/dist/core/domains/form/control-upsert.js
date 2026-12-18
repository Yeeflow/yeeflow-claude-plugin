import { normalizeFormBindings } from './bindings.js';
import { nativeControlStyleParentFrameKind } from './native-control-context-json.js';
import { assertJson, canonicalJson } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { parseNativeJson, materializeProviderJson } from '../../../contracts/provider-json.js';
import { FormMutationError, requireFormMutation } from './mutation-primitives.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
import { nativeFormNodeString as nodeString } from './node-values.js';
import { canonicalFormControlType, prepareLegacyFormControlForEdit } from './legacy.js';
import { initializeFormControl } from './control-state.js';
import { projectFormControlDetails, projectFormControlSummary } from './control-query.js';
import { prepareFormControlReplacement, validateFormControlReplacement } from './control-replacement.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const analytics = (type) => type !== null && ['pie-chart', 'line-chart', 'bar-chart', 'dashboard-chart', 'funnel-chart', 'colorblock-chart', 'summary', 'pivot-table'].includes(type);
const normalize = (value) => hasNativeFormText(value) ? trimNativeFormText(value) : null;
function objectNode(value) {
    if (!record(value))
        throw new FormMutationError("The node must be of type 'JsonObject'.");
    return value;
}
function find(roots, id, parent = null) {
    for (const [index, raw] of roots.entries())
        if (record(raw)) {
            if (raw.id === id)
                return { control: raw, parent, children: roots, index };
            if (Array.isArray(raw.children)) {
                const nested = find(raw.children, id, raw);
                if (nested)
                    return nested;
            }
        }
}
function required(roots, form, id) {
    const location = find(roots, id, form);
    requireFormMutation(location, `Form control '${id}' was not found.`);
    return location;
}
const parentId = (parent, form) => hasNativeFormText(parent?.id) ? parent.id : hasNativeFormText(form.id) ? form.id : 'formdef';
function read(value) {
    assertJson(value);
    requireFormMutation(value !== null, 'Form definition must be initialized before mutating controls.');
    const definition = structuredClone(objectNode(value));
    const form = record(definition.formDef) ? definition.formDef : record(definition.formdef) ? definition.formdef
        : Array.isArray(definition.children) ? definition : undefined;
    requireFormMutation(form, 'Form definition must contain a formDef/formdef object or a root children array.');
    if (form.children != null && !Array.isArray(form.children))
        throw new FormMutationError("The node must be of type 'JsonArray'.");
    requireFormMutation(Array.isArray(form.children), 'Form definition must contain a children array.');
    return { definition, form, roots: form.children };
}
/** A host metadata capability reports this when it cannot perform the original query. */
export class FormControlMetadataUnsupportedError extends Error {
}
function schema(type, resources) {
    requireFormMutation(hasNativeFormText(type) && !/[\\/]/.test(type) && type !== '.' && type !== '..', `'${type}' is not a valid control type.`);
    const path = 'schemas/control/' + (type === 'toggle-panel' ? 'toggle' : type) + '/schema.json';
    requireFormMutation(resources.some(resource => resource.relativePath === path), `Required control Schema for '${type}' was not found.`);
    let document = objectNode(JSON.parse(requireFixedResource(resources, path, 'Schema').content));
    if (type === 'toggle-panel') {
        const configurations = objectNode(document.configurations), declaration = objectNode(configurations.children);
        requireFormMutation(typeof declaration.description === 'string', 'Toggle Schema must declare its inline toggle-panel definition.');
        const properties = objectNode(objectNode(JSON.parse(declaration.description)).items).properties;
        requireFormMutation(record(properties), 'Toggle Schema must declare inline panel properties.');
        document = { control_types: ['toggle-panel'], configurations: structuredClone(properties) };
    }
    requireFormMutation(Array.isArray(document.control_types) && document.control_types.includes(type), `Control Schema does not declare control type '${type}'.`);
    return document;
}
function applyDataContext(intent, value) {
    requireFormMutation(record(value), "dataContext must be an object. (Parameter 'dataContext')");
    intent.dataContext = structuredClone(value);
    if (Object.hasOwn(value, 'fields'))
        intent.fields = structuredClone(value.fields);
    let nested;
    if (Object.hasOwn(value, 'dataSource')) {
        requireFormMutation(record(value.dataSource), "dataContext.dataSource must be an object. (Parameter 'owner')");
        nested = value.dataSource;
    }
    const flat = {};
    for (const key of ['AppID', 'ListSetID', 'ListID'])
        if (Object.hasOwn(value, key))
            flat[key] = structuredClone(value[key]);
    requireFormMutation(!nested || !Object.entries(flat).some(([key, field]) => nested[key] != null && canonicalJson(nested[key]) !== canonicalJson(field)), "dataContext.dataSource conflicts with its flat AppID, ListSetID, or ListID values. (Parameter 'dataContext')");
    if (nested)
        intent.dataSource = structuredClone(nested);
    else if (Object.keys(flat).length)
        intent.dataSource = flat;
}
const nodeText = (value) => value == null ? null : typeof value === 'string' ? value : JSON.stringify(value);
async function kanbanContext(intent, existing, context) {
    const attrs = existing.attrs == null ? undefined : objectNode(existing.attrs), data = attrs?.data == null ? undefined : objectNode(attrs.data);
    if (intent.dataSource == null)
        intent.dataSource = structuredClone(data?.list ?? null);
    if (Array.isArray(intent.fields) && intent.fields.length && intent.fields.every(field => record(field)
        && hasNativeFormText(nodeText(field.id ?? field.FieldName)) && hasNativeFormText(nodeText(field.label ?? field.DisplayName)) && hasNativeFormText(nodeText(field.type ?? field.Type))))
        return;
    const listId = record(intent.dataSource) ? nodeText(intent.dataSource.ListID) : null;
    if (!hasNativeFormText(listId) || !context.resolveListMetadata)
        throw new FormMutationError('Kanban requires a trusted data source and complete field metadata.', 'control_data_context_required');
    let metadata;
    try {
        metadata = await context.resolveListMetadata(listId);
    }
    catch (error) {
        if (!(error instanceof FormControlMetadataUnsupportedError))
            throw error;
        throw new FormMutationError('The host cannot resolve Kanban field metadata; supply complete dataContext.fields.', 'control_data_context_required');
    }
    if (!metadata)
        throw new FormMutationError(`List '${listId}' was not found.`, 'list_definition_not_found');
    intent.fields = metadata.fields.map(field => ({ id: field.FieldName, label: field.DisplayName, type: field.Type }));
}
function sortingFrame(definition) {
    const ids = [];
    const visit = (value) => {
        if (Array.isArray(value))
            value.forEach(visit);
        else if (record(value)) {
            const attrs = record(value.attrs) ? value.attrs : undefined, binding = nodeText(value.binding);
            if (nodeText(value.type) === 'sorting-filters' && binding?.startsWith('__filter_') && Array.isArray(attrs?.sort_list) && attrs.sort_list.length)
                ids.push(binding.slice(9));
            if (Array.isArray(value.children))
                visit(value.children);
        }
    };
    if (definition.children != null)
        visit(definition.children);
    return { VariableIds: ids };
}
/** Complete original upsert request/placement/initialization stage; generated content belongs to the child specialist. */
export async function prepareFormControlUpsert(value, input, resources, ids, context) {
    input = structuredClone(input);
    resources = structuredClone(resources);
    const resolveListMetadata = context.resolveListMetadata, copiedContext = { ...context };
    delete copiedContext.resolveListMetadata;
    context = structuredClone(copiedContext);
    if (resolveListMetadata)
        context.resolveListMetadata = resolveListMetadata;
    requireFormMutation(hasNativeFormText(input.controlType), "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'controlType')");
    requireFormMutation(hasNativeFormText(input.requirement), "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'requirement')");
    const type = canonicalFormControlType(trimNativeFormText(input.controlType)), requirement = trimNativeFormText(input.requirement), controlId = normalize(input.controlId), requestedParent = normalize(input.parentControlId), before = normalize(input.beforeControlId), after = normalize(input.afterControlId), update = controlId !== null;
    requireFormMutation(!update || requestedParent === null && before === null && after === null, 'Placement parameters are valid only for create.');
    requireFormMutation(update || before === null || after === null, 'beforeControlId and afterControlId are mutually exclusive.');
    requireFormMutation(update || requestedParent !== null || before !== null || after !== null, 'Create requires parentControlId, beforeControlId, or afterControlId.');
    if (analytics(type) && context.kind === 'workflow')
        throw new FormMutationError('Workflow Forms do not support analytics controls.', 'workflow_form_analytics_unsupported');
    const { definition, form, roots } = read(value), intent = { operation: update ? 'update' : 'create', controlType: type, requirement };
    if (input.dataContext !== undefined && input.dataContext !== null)
        applyDataContext(intent, input.dataContext);
    let destinationId, index, initial, existing, styleParentType;
    if (update) {
        const location = required(roots, form, controlId);
        existing = location.control;
        if (type === 'toggle-panel' && nodeString(location.parent?.type) !== 'toggle')
            throw new FormMutationError('A toggle-panel must belong to a toggle control.', 'toggle_panel_parent_invalid');
        destinationId = parentId(location.parent, form);
        index = location.index;
        styleParentType = nodeString(location.parent?.type);
        intent.targetControlId = controlId;
        intent.existingControl = structuredClone(existing);
        const oldType = nodeString(existing.type), replaces = hasNativeFormText(oldType) && canonicalFormControlType(oldType) !== type;
        const empty = Object.entries(existing).every(([property, value]) => ['id', 'type', 'label', 'nv_label', 'exts'].includes(property)
            || property === 'attrs' && (value === null || record(value) && !Object.keys(value).length)
            || property === 'children' && (value === null || Array.isArray(value) && !value.length));
        if (replaces || empty) {
            intent.startsFromSample = true;
            initial = initializeFormControl(type, resources, ids, context.runContext, controlId);
        }
        else
            initial = prepareLegacyFormControlForEdit(existing);
        if (empty && !replaces)
            for (const [property, value] of Object.entries(existing))
                if (!['type', 'attrs', 'children'].includes(property))
                    initial[property] = structuredClone(value);
    }
    else {
        const anchor = before ?? after;
        if (anchor !== null) {
            const location = required(roots, form, anchor);
            destinationId = parentId(location.parent, form);
            index = location.index + (before === null ? 1 : 0);
            styleParentType = nodeString(location.parent?.type);
        }
        else {
            destinationId = requestedParent;
            const destination = destinationId === parentId(form, form) ? form : find(roots, destinationId)?.control;
            requireFormMutation(destination, `Control parent '${destinationId}' was not found.`);
            requireFormMutation(Array.isArray(destination.children), `Control parent '${destinationId}' has no children array.`);
            index = destination.children.length;
            styleParentType = destination === form ? null : nodeString(destination.type);
        }
        if (type === 'toggle-panel' && (destinationId === nodeString(form.id) || nodeString(required(roots, form, destinationId).control.type) !== 'toggle'))
            throw new FormMutationError('A toggle-panel must belong to a toggle control.', 'toggle_panel_parent_invalid');
        intent.parentControlId = destinationId;
        initial = initializeFormControl(type, resources, ids, context.runContext);
    }
    if (type === 'kanban' && nodeString(existing?.type) === 'kanban')
        await kanbanContext(intent, existing, context);
    const request = prepareFormControlChildRequest(type, intent, initial, definition, resources, context, controlId, styleParentType);
    return { definition, requests: [request],
        state: { Update: update, Type: type, ControlId: controlId, ParentId: destinationId, Index: index, DataContext: structuredClone(input.dataContext ?? null) } };
}
/** Original bounded specialist request shared by upsert and section/control construction. */
export function prepareFormControlChildRequest(type, intent, initial, definition, resources, context, controlId = null, styleParentType = null) {
    const frames = [];
    if (!analytics(type)) {
        const contract = schema(type, resources), existing = intent.existingControl;
        if (intent.startsFromSample === true && record(existing) && typeof existing.type === 'string' && existing.type !== type)
            initial = prepareFormControlReplacement(existing, initial, contract, context.workflowVariables);
        frames.push({ kind: 'workflow.control.schema', objectKey: type, data: { ControlType: type, ControlSchema: contract } });
        const id = nodeString(initial.id);
        if (styleParentType !== null && id !== null)
            frames.push({ kind: nativeControlStyleParentFrameKind, objectKey: id, data: { ParentType: styleParentType } });
    }
    if (context.kind !== 'dashboard')
        frames.push({ kind: 'sorting-filter-bindings', objectKey: null, data: sortingFrame(definition) });
    intent.controlSummary = projectFormControlDetails(initial, true);
    requireFormMutation(!analytics(type) || context.kind !== 'public', 'DashboardAnalyticsControlAgent can only be delegated by a Dashboard or ListForm Agent.');
    return { agentType: analytics(type) ? 'DashboardAnalyticsControlAgent' : 'FormControlAgent', userMessage: intent,
        displayTitle: `${controlId === null ? 'Create' : 'Update'} ${type} control`, targetObjectKey: controlId, initialDefinition: initial, additionalContextFrames: frames };
}
function compatibleCollection(control) {
    if (nodeString(control.type) === 'collection')
        return true;
    if (nodeString(control.type) !== 'container')
        return false;
    let count = 0;
    const visit = (value) => { if (Array.isArray(value))
        value.forEach(visit);
    else if (record(value)) {
        if (value.type === 'collection')
            count++;
        Object.values(value).forEach(visit);
    } };
    visit(control);
    return count === 1;
}
function filterBinding(control, dataContext) {
    if (!record(dataContext) || !Array.isArray(dataContext.fields) || dataContext.fields.length !== 1 || !record(dataContext.fields[0]))
        return null;
    const field = dataContext.fields[0];
    const name = Object.hasOwn(field, 'FieldName') ? field.FieldName : field.fieldName;
    if (name !== undefined && name !== null && typeof name !== 'string') {
        const kind = Array.isArray(name) ? 'Array' : record(name) ? 'Object' : typeof name === 'boolean' ? name ? 'True' : 'False' : 'Number';
        throw new FormMutationError(`The requested operation requires an element of type 'String', but the target element has type '${kind}'.`);
    }
    if (!hasNativeFormText(name))
        return null;
    const binding = nodeString(control.binding), type = nodeString(control.type);
    if (!binding?.startsWith('__filter_') || binding.length <= 9 || !['search-filter', 'select-filter', 'check-filter', 'radio-filter',
        'range-filter', 'check-range', 'date-filter', 'relative-period', 'hierarchy-filter'].includes(type ?? ''))
        return null;
    const sourceText = (key) => typeof dataContext[key] === 'string' ? trimNativeFormText(dataContext[key])
        : typeof dataContext[key] === 'number' ? JSON.stringify(dataContext[key]) : null;
    const appId = sourceText('AppID'), listId = sourceText('ListID'), listSetId = sourceText('ListSetID');
    return { filterVariableId: binding.slice(9), fieldName: trimNativeFormText(name), operator: 'equals',
        source: appId !== null && listId !== null && listSetId !== null ? { appId, listId, listSetId } : null };
}
/** Original continuation applies one complete child to the latest trusted state at the retained parent/index. */
export function resumeFormControlUpsert(value, state, children, resources, context) {
    requireFormMutation(children.length === 1, 'Control upsert expected exactly one child result.');
    const child = children[0];
    if (!child.isSuccessful || !child.artifact)
        throw new FormMutationError(child.errorMessage ?? 'Control Agent did not complete the upsert.', 'control_agent_failed', { childRunId: child.runId, ErrorCode: child.errorCode ?? null });
    const nativeControl = parseNativeJson(child.artifact.content);
    // JsonObject creates its own property dictionary when id/type are first read; nested objects remain lazy.
    if (nativeControl !== null && typeof nativeControl === 'object' && !Array.isArray(nativeControl) && 'properties' in nativeControl)
        materializeProviderJson({ properties: nativeControl.properties.map(([key]) => [key, null]) });
    const parsed = JSON.parse(child.artifact.content);
    requireFormMutation(parsed !== null, 'Control Agent artifact must be a JSON object.');
    const control = objectNode(parsed), id = control.id, type = control.type;
    requireFormMutation(hasNativeFormText(id), 'Control artifact must contain a non-empty id.');
    requireFormMutation(hasNativeFormText(type), 'Control artifact must contain a non-empty type.');
    if (type !== state.Type && !(state.Type === 'collection' && compatibleCollection(control)))
        throw new FormMutationError('Control Agent changed the requested controlType.', 'control_type_changed');
    requireFormMutation(record(control.attrs), 'Control Agent artifact must contain attrs.');
    if (state.Update && id !== state.ControlId)
        throw new FormMutationError('Control Agent changed the control ID.', 'control_id_changed');
    const { definition, form, roots } = read(value), destination = state.ParentId === parentId(form, form) ? form : find(roots, state.ParentId)?.control;
    requireFormMutation(destination, `Control parent '${state.ParentId}' was not found.`);
    requireFormMutation(Array.isArray(destination.children), `Control parent '${state.ParentId}' has no children array.`);
    if (state.Update) {
        const current = destination.children[state.Index];
        requireFormMutation(state.Index >= 0 && record(current) && nodeString(current.id) === state.ControlId, 'The control moved before its delegated update completed.');
        const oldType = nodeString(current.type);
        if (hasNativeFormText(oldType) && canonicalFormControlType(oldType) !== type) {
            const rejection = validateFormControlReplacement(definition, current, control, resources, context.workflowVariables);
            if (rejection)
                throw new FormMutationError(rejection.message, rejection.code, rejection.details);
            if (analytics(oldType) && !analytics(type) && Array.isArray(definition.exts))
                definition.exts = definition.exts.filter(extension => !record(extension) || nodeString(extension.i) !== id);
        }
        if (oldType === 'table' && type === 'table-v2')
            control.type = 'table';
        destination.children[state.Index] = control;
    }
    else {
        requireFormMutation(!find(roots, trimNativeFormText(id)), `Control ID '${id}' already exists.`);
        requireFormMutation(state.Index >= 0 && state.Index <= destination.children.length, "Index must be within the bounds of the List. (Parameter 'index')");
        destination.children.splice(state.Index, 0, control);
    }
    // Native binding traversal materializes every nested object before the cloned definition can be saved.
    materializeProviderJson(nativeControl);
    normalizeFormBindings(definition, context);
    if (child.agentType === 'DashboardAnalyticsControlAgent') {
        requireFormMutation(control.exts != null, 'Analytics control artifact must contain its extension envelope.');
        objectNode(control.exts);
        const extensions = Array.isArray(definition.exts) ? definition.exts : [], matches = extensions.map((extension, index) => record(extension) && nodeString(extension.i) === id ? index : -1).filter(index => index >= 0), first = matches[0];
        const retained = extensions.filter((_, index) => !matches.includes(index));
        retained.splice(first === undefined || first > retained.length ? retained.length : first, 0, structuredClone(control.exts));
        definition.exts = retained;
    }
    const summary = projectFormControlSummary(control, true);
    const publication = context.kind === 'dashboard' ? filterBinding(control, state.DataContext) : null;
    const publishedFilterBindings = context.kind === 'dashboard' ? { ...structuredClone(context.publishedFilterBindings ?? {}),
        ...(publication ? { [publication.filterVariableId]: publication } : {}) } : undefined;
    return { definition, ...(publishedFilterBindings ? { publishedFilterBindings } : {}), content: { operation: state.Update ? 'update' : 'create', id, type, delegated: true,
            completionSummary: child.artifact.summary ?? null, summary } };
}
