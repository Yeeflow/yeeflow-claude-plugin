import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { formIdAllocator } from './identities.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
import { readFormPropertyResource } from './property-resource.js';
import { nativeFormObject, nativeFormObjectProperty, nativeFormArray, nativeFormArrayProperty, nativeFormLiteral, nativeFormTryString, nativeFormNodeGetString, isNativeFormNull, serializeNativeFormDefinition, nativeFormParse, nativeFormImportDom, nativeFormDomView, nativeFormDomNode, cloneNativeFormNode } from './native-node.js';
class FormControlInitializationDataError extends Error {
    exceptionType = 'InvalidDataException';
    nativeMessage = this.message;
}
function requireNative(condition, type, message) {
    if (!condition)
        throw new NativeJsonValueError(type, message);
}
function requireData(condition, message) {
    if (!condition)
        throw new FormControlInitializationDataError(message);
}
function object(node) {
    const value = nativeFormObject(node);
    requireNative(value, 'InvalidOperationException', "The node must be of type 'JsonObject'.");
    return value;
}
function defaultSample(type, resources, context) {
    requireNative(hasNativeFormText(type) && !/[\\/]/.test(type) && type !== '.' && type !== '..', 'ArgumentException', `'${type ?? ''}' is not a valid control type.`);
    if (type === 'toggle-panel') {
        const toggle = defaultSample('toggle', resources, context), children = nativeFormArrayProperty(toggle, 'children');
        requireNative(children || isNativeFormNull(toggle.get('children')), 'InvalidOperationException', "The node must be of type 'JsonArray'.");
        for (const child of children ?? []) {
            const panel = nativeFormObject(child);
            if (panel && nativeFormNodeGetString(panel.get('type')) === type)
                return object(cloneNativeFormNode(panel));
        }
        requireData(false, 'Toggle default sample must contain a toggle-panel template.');
    }
    const path = `samples/control/${type}/default.json`;
    requireNative(resources.some(resource => resource.relativePath === path), 'InvalidOperationException', `Required control resource '${path}' was not found.`);
    const json = requireFixedResource(resources, path, 'Sample').content;
    const raw = context === undefined ? new NativeJsonElement(json) : nativeFormParse(json, context);
    requireData(!isNativeFormNull(raw), `Default sample '${path}' must be a JSON object.`);
    const sample = object(raw);
    requireData(nativeFormNodeGetString(sample.get('type')) === type, `Default sample '${path}' does not match control type '${type}'.`);
    return sample;
}
/** Original SampleJsonIdRegenerator visits every node, excluding Formula IDs from replacement. */
function regenerate(node, nextId) {
    const value = nativeFormObject(node);
    if (value) {
        if (value.has('id') && !value.has('exprType'))
            value.set('id', nativeFormLiteral(nextId()));
        for (const [key, child] of [...value]) {
            const regenerated = regenerate(child, nextId);
            if (regenerated !== child)
                value.set(key, regenerated);
        }
        return value;
    }
    const children = nativeFormArray(node);
    if (!children)
        return node;
    if (!nativeFormDomNode(children))
        return children.map(child => regenerate(child, nextId));
    for (const child of children)
        regenerate(child, nextId);
    return children;
}
function contextDefaults(control, runContext) {
    if (nativeFormNodeGetString(control.get('type')) !== 'currency')
        return;
    const attrs = nativeFormObjectProperty(control, 'attrs');
    if (!attrs)
        return;
    if (hasNativeFormText(nativeFormTryString(attrs.get('currencyCode'))))
        return;
    const currency = runContext.get('currency');
    if (currency?.valueKind === 'String' && hasNativeFormText(currency.getString()))
        attrs.set('currencyCode', nativeFormLiteral(trimNativeFormText(currency.getString())));
}
/** Complete original initialization and SerializeToElement boundary over lossless JsonNode values. */
export function initializeNativeFormControl(controlType, resources, ids, runContext = new Map(), replacementControlId) {
    return initializeNativeFormControlWithIdAllocator(controlType, resources, formIdAllocator(ids), runContext, replacementControlId);
}
/** Canonical DOM entry; comparer metadata comes from the actual host. */
export function initializeNativeFormControlWithDomContext(controlType, resources, ids, context, runContext = new Map(), replacementControlId) {
    return initializeNativeFormControlWithIdAllocatorAndDomContext(controlType, resources, formIdAllocator(ids), context, runContext, replacementControlId);
}
export function initializeNativeFormControlWithIdAllocatorAndDomContext(controlType, resources, nextId, context, runContext = new Map(), replacementControlId) {
    if (context === undefined)
        throw new TypeError('The host NativeJsonDomHashContext is required.');
    return initializeControl(controlType, resources, nextId, runContext, replacementControlId, context);
}
/** Compound tools share the original allocation stream; callers do not allocate replacement IDs again. */
export function initializeNativeFormControlWithIdAllocator(controlType, resources, nextId, runContext = new Map(), replacementControlId) {
    return initializeControl(controlType, resources, nextId, runContext, replacementControlId);
}
function initializeControl(controlType, resources, nextId, runContext, replacementControlId, context) {
    const literal = nativeFormLiteral;
    const fields = (items) => {
        const value = new Map(items);
        return context === undefined ? value : object(nativeFormDomView(nativeFormImportDom(value, context)));
    };
    let control;
    if (replacementControlId == null && controlType === 'table-v2') {
        control = fields([['id', literal(nextId())], ['type', literal(controlType)], ['label', literal('Table')], ['attrs', fields([])], ['children', []]]);
    }
    else if (replacementControlId == null && controlType === 'kanban') {
        const region = (type) => fields([['id', literal(nextId())], ['type', literal(type)], ['attrs', fields([])], ['children', []]]);
        control = fields([['id', literal(nextId())], ['type', literal(controlType)], ['label', literal('Kanban')],
            ['attrs', fields([['data', fields([])], ['actions', []]])], ['children', [region('kanban-body'), region('kanban-footer')]]]);
    }
    else if (replacementControlId == null && controlType === 'gantt') {
        control = fields([['id', literal(nextId())], ['type', literal(controlType)], ['label', literal('Gantt')],
            ['attrs', fields([['data', fields([['gantt', fields([['fields', fields([])], ['atts', fields([])]])]])]])]]);
    }
    else {
        control = object(regenerate(defaultSample(controlType, resources, context), nextId));
        if (nativeFormNodeGetString(control.get('binding'))?.startsWith('__filter_'))
            control.set('binding', literal(''));
        contextDefaults(control, runContext);
        if (replacementControlId != null) {
            control.set('id', literal(replacementControlId));
            const extension = nativeFormObjectProperty(control, 'exts');
            if (extension)
                extension.set('i', literal(replacementControlId));
        }
    }
    if (controlType === 'list') {
        const attrs = nativeFormObjectProperty(control, 'attrs') ?? fields([]);
        attrs.set('list-fields', []);
        attrs.set('list-variables', []);
        attrs.set('actions', []);
        control.set('attrs', attrs);
        control.set('binding', literal(''));
        control.set('children', []);
    }
    return new NativeJsonElement(serializeNativeFormDefinition(control), { maxDepth: 224 });
}
/** Typed SDK compatibility entry; all original business rules execute in the same native initializer. */
export function initializeFormControl(controlType, resources, ids, runContext = {}, replacementControlId) {
    return initializeFormControlWithIdAllocator(controlType, resources, formIdAllocator(ids), runContext, replacementControlId);
}
export function initializeFormControlWithIdAllocator(controlType, resources, nextId, runContext = {}, replacementControlId) {
    const context = new Map(Object.entries(runContext).map(([key, value]) => [key, new NativeJsonElement(JSON.stringify(value))]));
    const initialized = initializeNativeFormControlWithIdAllocator(controlType, resources, nextId, context, replacementControlId);
    return readFormPropertyResource(initialized.getRawText()).value;
}
