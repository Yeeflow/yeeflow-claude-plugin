import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject } from '../../native-json-dom.js';
import { readNativeWorkflowControlSchemaContext } from './native-control-context-json.js';
import { projectNativeFormControlDetails } from './native-init-support.js';
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
function frames(scope) {
    if (scope === null)
        nullReference();
    if (scope.Frames === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return scope.Frames;
}
function kind(frame) { return frame === null ? nullReference() : frame.Kind; }
// Original helpers intentionally invoke TryGetProperty on their supplied Element without an Object guard.
function getString(source, name) {
    const value = source.tryGetProperty(name);
    return value?.valueKind === 'String' ? value.getString() : null;
}
function getProperty(source, name) { return source.tryGetProperty(name)?.clone() ?? null; }
function getObjectProperty(source, ...path) {
    let current = source;
    for (const name of path) {
        const value = current.valueKind === 'Object' ? current.tryGetProperty(name) : undefined;
        if (value?.valueKind !== 'Object')
            return null;
        current = value;
    }
    return current;
}
function getChildren(source) {
    const value = source.tryGetProperty('children');
    return value?.valueKind === 'Array' ? { [Symbol.iterator]: () => value.enumerateArray()[Symbol.iterator]() } : [];
}
/** Complete original ParseDelegatedIntent; malformed Instructions JSON falls back to the original Element. */
export function parseNativeWorkflowControlModelIntent(intent) {
    if (intent.valueKind !== 'Object' || intent.tryGetProperty('controlType') !== undefined)
        return intent;
    const instructions = intent.tryGetProperty('Instructions');
    if (instructions?.valueKind !== 'String')
        return intent;
    try {
        const parsed = new NativeJsonElement(instructions.getString());
        return parsed.valueKind === 'Object' ? parsed.clone() : intent;
    }
    catch (error) {
        if (error instanceof NativeJsonParseError)
            return intent;
        throw error;
    }
}
function enrichCurrentControlFrame(scope, definition, bindings) {
    if (definition === null || definition.valueKind !== 'Object')
        return scope;
    const id = getString(definition, 'id'), type = getString(definition, 'type'), label = getString(definition, 'label');
    if (id === null || type === null || label === null)
        return scope;
    const values = [...frames(scope)];
    let index = -1;
    for (let at = values.length - 1; at >= 0; at--) {
        const name = kind(values[at]);
        if (name === null)
            nullReference();
        if (name.startsWith('workflow.form.control')) {
            index = at;
            break;
        }
    }
    if (index < 0)
        return scope;
    values[index] = bindings.CreateFrame(values[index].Kind, id, { value: { id, type, label }, type: {
            kind: 'object', name: 'System.Object', members: ['id', 'type', 'label'].map(name => ({ name, type: { kind: 'string' } })),
        } });
    return { ...scope, Frames: values };
}
function resolveControlSchema(intent, scope) {
    const controlType = getString(intent, 'controlType');
    let selected = null;
    for (const frame of frames(scope)) {
        if (kind(frame) !== 'workflow.control.schema')
            continue;
        const schema = frame.Data === null ? null : readNativeWorkflowControlSchemaContext(frame.Data.getRawText());
        // A null schema can be the last match when controlType is null, cancelling an earlier match.
        if ((schema?.ControlType ?? null) === controlType)
            selected = schema;
    }
    return selected !== null ? selected.ControlSchema.clone() : intent.valueKind === 'Object' ? getProperty(intent, 'controlSchema') : null;
}
function summarizeIntent(intent, schemaAvailable, includeRequirement) {
    intent = parseNativeWorkflowControlModelIntent(intent);
    if (intent.valueKind !== 'Object')
        return {};
    return { key: getString(intent, 'key'), title: getString(intent, 'title'), requirement: includeRequirement ? getString(intent, 'requirement') : null,
        operation: getString(intent, 'operation') ?? 'create', controlType: getString(intent, 'controlType'), controlSchemaAvailable: schemaAvailable,
        parentControlId: getString(intent, 'parentControlId'), requestedChanges: getProperty(intent, 'requestedChanges'),
        dataSource: getProperty(intent, 'dataSource'), fields: getProperty(intent, 'fields'), targetControlId: getString(intent, 'targetControlId'),
        existingControlAvailable: intent.tryGetProperty('existingControl') !== undefined, standaloneDebug: intent.tryGetProperty('standaloneDebug')?.valueKind === 'True' };
}
function collectFieldBindings(node, fields) {
    const attributes = getObjectProperty(node, 'attrs'), field = attributes === null ? null : getString(attributes, 'obj-f');
    if (field !== null && !fields.includes(field))
        fields.push(field);
    for (const child of getChildren(node))
        collectFieldBindings(child, fields);
}
function getFieldBindings(node) { const fields = []; collectFieldBindings(node, fields); return fields; }
function collectCollectionsWithPaths(node, path, collections) {
    if (node.valueKind !== 'Object')
        return;
    if (getString(node, 'type') === 'collection')
        collections.push({ Value: node, Path: path });
    let index = 0;
    for (const child of getChildren(node))
        collectCollectionsWithPaths(child, `${path}/children/${index++}`, collections);
}
function summarizeCollection(root, primaryCollectionId) {
    const collections = [];
    collectCollectionsWithPaths(root, '', collections);
    const matches = getString(root, 'type') === 'collection' ? [collections[0]]
        : primaryCollectionId !== null && !isBuilderWhitespace(primaryCollectionId)
            ? collections.filter(item => getString(item.Value, 'id') === primaryCollectionId) : collections;
    if (matches.length !== 1)
        return null;
    const found = matches[0], value = found.Value, data = getObjectProperty(value, 'attrs', 'data');
    const source = data === null ? null : getObjectProperty(data, 'list');
    let listColumns = null;
    for (const child of getChildren(value))
        if (getString(child, 'type') === 'list-columns') {
            listColumns = child;
            break;
        }
    const id = getString(value, 'id'), path = found.Path, label = getString(value, 'label'), clonedSource = source?.clone() ?? null;
    const sort = data === null ? null : getProperty(data, 'sort'), pageSize = data === null ? null : getProperty(data, 'ps');
    const limit = data === null ? null : getProperty(data, 'limit');
    // Obtain the Source IEnumerable now; Where/Select body remains deferred until serialization enumerates it.
    const columnSource = listColumns === null ? [] : getChildren(listColumns);
    function* columns() {
        for (const column of columnSource) {
            if (getString(column, 'type') !== 'list-column')
                continue;
            const columnId = getString(column, 'id'), titleValue = getObjectProperty(column, 'attrs', 'title');
            const title = titleValue === null ? null : getString(titleValue, 'value');
            const sorting = getObjectProperty(column, 'attrs'), sortingEnabled = sorting === null ? null : getProperty(sorting, 'sortingEnabled');
            const sortingAttributes = getObjectProperty(column, 'attrs'), sortingField = sortingAttributes === null ? null : getString(sortingAttributes, 'sortingField');
            yield { columnId, title, sortingEnabled, sortingField, fields: getFieldBindings(column) };
        }
    }
    return { id, path, label, source: clonedSource, sort, pageSize, limit, columns: listColumns === null ? [] : { [Symbol.iterator]: columns } };
}
function summarizeDefinition(definition, primaryCollectionId) {
    if (definition.valueKind !== 'Object')
        return { initialized: true };
    const children = definition.tryGetProperty('children'), childCount = children?.valueKind === 'Array' ? children.getArrayLength() : 0;
    return { initialized: true, id: getString(definition, 'id'), type: getString(definition, 'type'), label: getString(definition, 'label'), childCount,
        collection: summarizeCollection(definition, primaryCollectionId) };
}
export function buildNativeWorkflowControlModelContext(first, second, third, fourth, fifth) {
    if (first === null)
        nullReference();
    if (!(first instanceof NativeJsonElement))
        return buildNativeWorkflowControlModelContext(first.ControlIntent, first.ContextScope, second, third, fourth);
    const intent = first, scope = second, plan = third, state = fourth, bindings = fifth;
    let pendingFormulas = null;
    if (bindings.ControlStateType.is(state))
        pendingFormulas = state.PendingFormulaArtifacts;
    else
        for (const port of [bindings.Analytics, bindings.Table, bindings.Kanban, bindings.Gantt, bindings.Collection, bindings.Sublist]) {
            if (port.StateType.is(state)) {
                pendingFormulas = port.GetPendingFormulaArtifacts(state);
                break;
            }
        }
    const pendingExpressions = bindings.ControlStateType.is(state) ? state.PendingExpressionArtifacts : null;
    if (state === null)
        nullReference();
    const effectiveScope = enrichCurrentControlFrame(scope, state.Definition, bindings), parsedIntent = parseNativeWorkflowControlModelIntent(intent);
    const controlSchema = resolveControlSchema(parsedIntent, scope);
    let controlSummary = null;
    if (bindings.ControlStateType.is(state) && state.Definition !== null) {
        const node = NativeJsonDomNode.parse(state.Definition.getRawText(), undefined, {}, bindings.JsonDomHashContext);
        if (node === null)
            nullReference();
        controlSummary = projectNativeFormControlDetails(node.asObject(), true);
    }
    if (controlSummary !== null && parsedIntent.valueKind === 'Object') {
        const input = parsedIntent.tryGetProperty('controlSummary');
        if (input !== undefined && NativeJsonDomNode.deepEquals(controlSummary, NativeJsonDomNode.parse(input.getRawText(), undefined, {}, bindings.JsonDomHashContext)))
            controlSummary = null;
    }
    const startsFromSample = getString(parsedIntent, 'operation') !== 'update'
        || parsedIntent.valueKind === 'Object' && parsedIntent.tryGetProperty('startsFromSample')?.valueKind === 'True';
    const model = {
        contextScope: { ...effectiveScope, Frames: frames(effectiveScope).filter(frame => kind(frame) !== 'workflow.control.schema') },
        control: summarizeIntent(intent, controlSchema !== null, !bindings.ControlStateType.is(state)), controlSchema, plan: plan?.clone() ?? null,
        initialControl: !bindings.ControlStateType.is(state) && startsFromSample && state.Definition !== null ? state.Definition.clone() : null,
        controlSummary, state: state.Definition === null ? null : summarizeDefinition(state.Definition, bindings.Collection.StateType.is(state) ? bindings.Collection.GetSelectedSample(state)?.PrimaryCollectionNodeId ?? null : null),
        pendingChildArtifacts: pendingFormulas === null ? null : { formulas: pendingFormulas, expressions: pendingExpressions },
    };
    return 'Required Agent inputs (immutable trusted data):\n' + bindings.SerializeContextModel(model)
        + '\n\nUse control_read for a required non-root branch instead of requesting the full control subtree.';
}
