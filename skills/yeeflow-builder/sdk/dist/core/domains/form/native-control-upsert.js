import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { findNativeFormControlIn, findNativeFormRequiredControl, readNativeFormParentId } from './native-control-query.js';
import { nativeFormDomNode, nativeFormDomView, nativeFormTraverse, NativeFormTreeVisitAction } from './native-node.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
export const nativeFormUpsertContinuationStateJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Form.FormUpsertControlTool+ContinuationState', constructorParameters: true,
    members: [
        { name: 'Update', type: { kind: 'boolean' } }, { name: 'Type', type: { kind: 'string' } },
        { name: 'ControlId', type: { kind: 'string' } }, { name: 'ParentId', type: { kind: 'string' } },
        { name: 'Index', type: { kind: 'int32' } }, { name: 'DataContext', type: { kind: 'json-element', nullable: true } },
    ],
};
export function readNativeFormUpsertContinuationState(value) {
    return deserializeNativeJson(value.getRawText(), nativeFormUpsertContinuationStateJsonType, 'context')
        ?? invalidData('Control upsert continuation state is invalid.');
}
function argument(message, parameterName) {
    throw new NativeChildRuntimeError('ArgumentException', message + (parameterName === undefined ? '' : ` (Parameter '${parameterName}')`), null, parameterName ?? null);
}
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
export function normalizeNativeFormUpsertId(value) { return value === null || isBuilderWhitespace(value) ? null : trimBuilderWhitespace(value); }
export function isNativeEmptyFormControl(control) {
    for (const [name, value] of control) {
        if (['id', 'type', 'label', 'nv_label', 'exts'].includes(name))
            continue;
        if (name === 'attrs' && (value === null || value instanceof Obj && value.count === 0))
            continue;
        if (name === 'children' && (value === null || value instanceof Arr && value.count === 0))
            continue;
        return false;
    }
    return true;
}
/** Complete original Handler.ResolveCreatePlacement; anchor location supplies the actual physical parent. */
export function resolveNativeFormUpsertCreatePlacement(roots, form, parentId, beforeId, afterId) {
    const anchorId = beforeId ?? afterId;
    if (anchorId !== null) {
        const anchor = findNativeFormRequiredControl(roots, form, anchorId);
        return [readNativeFormParentId((nativeFormDomNode(anchor.parent ?? null) ?? null), form), anchor.index + (beforeId === null ? 1 : 0)];
    }
    if (parentId !== null) {
        const parent = parentId === readNativeFormParentId(form, form) ? form
            : nativeFormDomNode(findNativeFormControlIn(roots, parentId)?.control ?? null)
                ?? invalidOperation(`Control parent '${parentId}' was not found.`);
        return [parentId, parent.get('children')?.asArray().count ?? invalidData(`Control parent '${parentId}' has no children array.`)];
    }
    return invalidOperation('Control placement is missing.');
}
/** Complete original ApplyDataContext, ReadObject, ReadFlatDataSource and SourcesConflict. */
export function applyNativeFormUpsertDataContext(intent, dataContext, hashContext) {
    if (dataContext.valueKind !== 'Object')
        argument('dataContext must be an object.', 'dataContext');
    intent.set('dataContext', Node.parse(dataContext.getRawText(), undefined, {}, hashContext));
    const fields = dataContext.tryGetProperty('fields');
    if (fields !== undefined)
        intent.set('fields', Node.parse(fields.getRawText(), undefined, {}, hashContext));
    const nested = readObject(dataContext, 'dataSource', hashContext), flat = readFlatSource(dataContext, hashContext);
    if (nested !== null && flat !== null && sourcesConflict(nested, flat))
        argument('dataContext.dataSource conflicts with its flat AppID, ListSetID, or ListID values.', 'dataContext');
    if (nested !== null)
        intent.set('dataSource', nested.deepClone());
    else if (flat !== null)
        intent.set('dataSource', flat);
}
function readObject(owner, propertyName, hashContext) {
    const value = owner.tryGetProperty(propertyName);
    if (value === undefined)
        return null;
    if (value.valueKind !== 'Object')
        argument(`dataContext.${propertyName} must be an object.`, 'owner');
    return Node.parse(value.getRawText(), undefined, {}, hashContext).asObject();
}
function readFlatSource(context, hashContext) {
    const source = new Obj(undefined, undefined, hashContext);
    for (const name of ['AppID', 'ListSetID', 'ListID']) {
        const value = context.tryGetProperty(name);
        if (value !== undefined)
            source.set(name, Node.parse(value.getRawText(), undefined, {}, hashContext));
    }
    return source.count === 0 ? null : source;
}
function sourcesConflict(nested, flat) {
    for (const [name, value] of flat) {
        const nestedValue = nested.get(name);
        if (nestedValue !== null && !Node.deepEquals(nestedValue, value))
            return true;
    }
    return false;
}
export function readNativeFormDeclaredVariableIds(definition, propertyName) {
    const ids = new Set(), variables = definition.get(propertyName);
    if (variables instanceof Arr)
        for (const variable of variables)
            if (variable instanceof Obj) {
                const id = variable.get('id')?.getValue(nativeJsonDomTypes.string);
                if (typeof id === 'string' && !isBuilderWhitespace(id))
                    ids.add(id);
            }
    return ids;
}
/** Entire original NormalizeBindings recursion; all object properties participate. */
export function normalizeNativeFormControlBindings(node, filterIds, tempIds) {
    if (node instanceof Obj) {
        const value = node.get('binding'), binding = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null;
        if (binding?.success && typeof binding.value === 'string' && !binding.value.startsWith('__filter_') && !binding.value.startsWith('__temp_')) {
            if (filterIds.has(binding.value))
                node.set('binding', Val.create('__filter_' + binding.value, nativeJsonDomTypes.string));
            else if (tempIds.has(binding.value))
                node.set('binding', Val.create('__temp_' + binding.value, nativeJsonDomTypes.string));
        }
        for (const [, child] of node)
            if (child !== null)
                normalizeNativeFormControlBindings(child, filterIds, tempIds);
    }
    else if (node instanceof Arr)
        for (const child of node)
            if (child !== null)
                normalizeNativeFormControlBindings(child, filterIds, tempIds);
}
/** Full original FormControlReplacementSupport.ControlIds with string GetValue semantics. */
export function collectNativeFormControlIds(root) {
    const ids = new Set();
    nativeFormTraverse(nativeFormDomView(root), control => {
        const id = nativeFormDomNode(control.get('id'));
        if (id instanceof Val)
            ids.add(id.getValue(nativeJsonDomTypes.string));
        return { action: NativeFormTreeVisitAction.Continue };
    });
    return ids;
}
