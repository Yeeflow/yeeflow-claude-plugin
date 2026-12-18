import { NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject, writeNativeJsonNode } from '../../native-json-node.js';
import { NativeJsonSerializerError } from '../../native-json-serializer.js';
import { NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeFormDomNode, nativeFormDomView, cloneNativeFormNode } from './native-dom-view.js';
export { nativeFormDomNode, nativeFormDomView, nativeFormImportDom, nativeFormParse, cloneNativeFormNode } from './native-dom-view.js';
import { NativeJsonValueError, nativeJsonRethrowableExceptionSource } from '../../../contracts/provider-json.js';
import { FormMutationError, requireFormMutation } from './mutation-primitives.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
export const isNativeFormNull = (node) => node == null
    || !nativeFormDomNode(node) && node instanceof NativeJsonElement && node.valueKind === 'Null';
export function nativeFormObject(node) {
    const physical = nativeFormDomNode(node);
    if (physical)
        return physical instanceof NativeJsonDomObject ? node : undefined;
    return node === undefined ? undefined : nativeNodeObject(node);
}
export function nativeFormArray(node) {
    const physical = nativeFormDomNode(node);
    if (physical)
        return physical instanceof NativeJsonDomArray ? node : undefined;
    return Array.isArray(node) ? node : node instanceof NativeJsonElement && node.valueKind === 'Array' ? [...node.enumerateArray()] : undefined;
}
/** JsonNode object/array values materialize only when the original operation reads them. */
export function nativeFormObjectProperty(parent, key, create = false) {
    const node = parent.get(key);
    if (create && isNativeFormNull(node)) {
        parent.set(key, new Map());
        return nativeFormObject(parent.get(key));
    }
    const result = nativeFormObject(node);
    if (result && result !== node)
        parent.set(key, result);
    return result;
}
export function nativeFormArrayProperty(parent, key) {
    const node = parent.get(key), result = nativeFormArray(node);
    if (result && result !== node)
        parent.set(key, result);
    return result;
}
/** JsonValue.TryGetValue<string> returns false for non-string values. */
export function nativeFormTryString(node) {
    const physical = nativeFormDomNode(node);
    if (physical) {
        if (!(physical instanceof NativeJsonDomValue))
            return null;
        const result = physical.tryGetValue(nativeJsonDomTypes.string);
        return result.success ? result.value : null;
    }
    return node instanceof NativeJsonElement && node.valueKind === 'String' ? node.getString() : null;
}
/** JsonNode.GetValue<string> differs from JsonElement.GetString for non-string values. */
export function nativeFormNodeGetString(node) {
    if (isNativeFormNull(node))
        return null;
    const physical = nativeFormDomNode(node);
    if (physical)
        return physical.getValue(nativeJsonDomTypes.string);
    if (!(node instanceof NativeJsonElement) || node.valueKind === 'Object' || node.valueKind === 'Array')
        throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonValue'.");
    if (node.valueKind === 'String')
        return node.getString();
    throw new NativeJsonValueError('InvalidOperationException', `An element of type '${node.valueKind}' cannot be converted to a 'System.String'.`);
}
export function nativeFormLiteral(value) {
    return nativeFormDomView(NativeJsonDomValue.create(value, typeof value === 'string' ? nativeJsonDomTypes.string : typeof value === 'boolean' ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.int32));
}
export var NativeFormTreeVisitAction;
(function (NativeFormTreeVisitAction) {
    NativeFormTreeVisitAction[NativeFormTreeVisitAction["Continue"] = 0] = "Continue";
    NativeFormTreeVisitAction[NativeFormTreeVisitAction["SkipChildren"] = 1] = "SkipChildren";
    NativeFormTreeVisitAction[NativeFormTreeVisitAction["Stop"] = 2] = "Stop";
})(NativeFormTreeVisitAction || (NativeFormTreeVisitAction = {}));
/** Original Traverse uses live enumeration; Find intentionally uses its own snapshots. */
export function nativeFormTraverse(root, visitor, childrenResolver) {
    if (visitor == null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'visitor')", undefined, 'visitor');
    const resolve = childrenResolver ?? (control => nativeFormArrayProperty(control, 'children') ?? []);
    function visit(node) {
        const control = nativeFormObject(node);
        if (control) {
            const result = visitor(control);
            if (result.action === NativeFormTreeVisitAction.Stop)
                return result.result ?? control;
            if (result.action === NativeFormTreeVisitAction.SkipChildren)
                return undefined;
            for (const child of resolve(control) ?? []) {
                const found = visit(child);
                if (found)
                    return found;
            }
        }
        else {
            const children = nativeFormArray(node);
            if (children)
                for (const child of children) {
                    const found = visit(child);
                    if (found)
                        return found;
                }
        }
        return undefined;
    }
    return visit(root);
}
const objectSibling = (node) => nativeFormDomNode(node)
    ? nativeFormObject(node) : node instanceof Map || node instanceof NativeJsonElement && node.valueKind === 'Object' ? node : undefined;
/** Original FormControlTreeWalker.Find with first-match depth-first locations and lazy adjacent objects. */
export function nativeFormFindLocation(root, predicate, rootParent, childrenResolver) {
    if (predicate == null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'predicate')", undefined, 'predicate');
    const resolve = childrenResolver ?? (control => nativeFormArrayProperty(control, 'children') ?? []);
    function visit(node, parent, siblings, index, snapshot) {
        const control = nativeFormObject(node);
        if (control) {
            // The legacy Element/Map ABI owns copies. DOM views are already the
            // actual node and must never be written back through a stale index.
            if (control !== node) {
                if (siblings && index >= 0)
                    siblings[index] = control;
                if (snapshot && index >= 0)
                    snapshot[index] = control;
            }
            if (predicate(control))
                return { control, parent, siblings, index,
                    previous: snapshot && index > 0 ? objectSibling(snapshot[index - 1]) : undefined,
                    next: snapshot && index >= 0 && index + 1 < snapshot.length ? objectSibling(snapshot[index + 1]) : undefined };
            const children = resolve(control) ?? [], childNodes = [...children], childSiblings = Array.isArray(children) ? children : undefined;
            for (let childIndex = 0; childIndex < childNodes.length; childIndex++) {
                const found = visit(childNodes[childIndex], control, childSiblings, childIndex, childNodes);
                if (found)
                    return found;
            }
        }
        else {
            const children = nativeFormArray(node);
            if (children)
                for (let childIndex = 0; childIndex < children.length; childIndex++) {
                    const found = visit(children[childIndex], parent, children, childIndex, [...children]);
                    if (found)
                        return found;
                }
        }
        return undefined;
    }
    return visit(root, rootParent ?? undefined, undefined, -1);
}
export function nativeFormFindById(root, controlId, rootParent, childrenResolver) {
    if (controlId === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'controlId')", undefined, 'controlId');
    if (!hasNativeFormText(controlId))
        throw new NativeJsonValueError('ArgumentException', "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'controlId')", undefined, 'controlId');
    const id = trimNativeFormText(controlId);
    return nativeFormFindLocation(root, control => nativeFormTryString(control.get('id')) === id, rootParent, childrenResolver);
}
export function nativeFormFind(root, predicate) {
    return nativeFormFindLocation(root, predicate)?.control;
}
export function nativeFormPointerSet(control, pointer, replacement) {
    requireFormMutation(hasNativeFormText(pointer) && pointer.startsWith('/') && !pointer.split('/').slice(1).some(key => !key), `'${pointer}' is not a valid non-root JSON Pointer. (Parameter 'pointer')`);
    const parts = pointer.slice(1).split('/').map(key => key.replace(/~1/g, '/').replace(/~0/g, '~'));
    let current = control;
    for (const key of parts.slice(0, -1)) {
        const child = nativeFormObjectProperty(current, key, true);
        if (!child)
            throw new FormMutationError("The node must be of type 'JsonObject'.");
        current = child;
    }
    current.set(parts.at(-1), cloneNativeFormNode(replacement));
}
export function writeNativeFormNode(definition) {
    return nativeFormDomNode(definition)?.write({ serializerOptions: 'context' }) ?? writeNativeJsonNode(definition, 'storage', 224);
}
/** Original JsonSerializer.SerializeToElement(JsonNode, AIAgentContextJson.Options) publication boundary. */
export function serializeNativeFormDefinition(definition) {
    try {
        return writeNativeFormNode(definition);
    }
    catch (error) {
        if (error instanceof NativeJsonValueError && error.exceptionType === 'InvalidOperationException' && error.source === nativeJsonRethrowableExceptionSource)
            throw new NativeJsonSerializerError('JsonException', 'The object or value could not be serialized. Path: $.', '$', null, null);
        throw error;
    }
}
