// Complete DesignerGraphAdapter.cs; all graph/reference normalization and restoration business remains in this leaf.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, mapNativeListSequence } from '../list/native-definition-projection.js';
const identityAliases = ['id', 'resourceid', 'resourceId'];
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
const objects = (values) => mapNativeListSequence(values, value => value instanceof Obj ? value : argument('Every graph shape/reference must be an object.'));
export function readNativeDesignerGraphIdentity(value) {
    let id = null;
    for (const alias of identityAliases) {
        if (!n(value).containsKey(alias))
            continue;
        const identity = value.get(alias), read = identity instanceof Value ? identity.tryGetValue(nativeJsonDomTypes.string) : null;
        if (!read?.success || isBuilderWhitespace(read.value ?? ''))
            argument('Graph identity aliases must be nonempty strings.');
        const actual = read.value;
        if (id !== null && id !== actual)
            argument('Graph identity aliases disagree.');
        id = actual;
    }
    return id ?? argument('Graph shape/reference has no identity.');
}
const aliases = (value) => identityAliases.filter(alias => n(value).containsKey(alias));
const assign = (value, key, text) => value.set(key, Value.create(text, nativeJsonDomTypes.string, undefined, value.hashContext));
function normalizeReference(reference) { const id = readNativeDesignerGraphIdentity(reference); assign(reference, 'id', id); assign(reference, 'resourceid', id); }
function normalize(node) {
    const id = readNativeDesignerGraphIdentity(node);
    assign(node, 'id', id);
    assign(node, 'resourceid', id);
    const origin = node.get('position') === null ? node.get('bounds')?.get('upperLeft') : null;
    if (origin instanceof Obj)
        node.set('position', new Obj([['x', origin.get('x')?.deepClone() ?? null], ['y', origin.get('y')?.deepClone() ?? null]], undefined, node.hashContext));
    for (const property of ['incoming', 'outgoing']) {
        const references = node.get(property);
        if (references instanceof Arr)
            for (const reference of objects(references))
                normalizeReference(reference);
    }
    for (const property of ['source', 'target']) {
        const reference = node.get(property);
        if (reference instanceof Obj)
            normalizeReference(reference);
    }
    const children = node.get('childshapes');
    if (children instanceof Arr) {
        const existing = node.get('children');
        if (existing instanceof Arr && !Node.deepEquals(existing, children))
            argument('Graph shape contains conflicting children and childshapes arrays.');
        node.set('children', children.deepClone());
        node.remove('childshapes');
    }
    const nested = node.get('children');
    if (nested instanceof Arr)
        for (const child of objects(nested))
            normalize(child);
}
export function nativeDesignerShapesToAgentGraph(shapes, serialization) {
    if (shapes.valueKind !== 'Array')
        argument('A complete childshapes array is required.');
    const nodes = serialization.DeserializeAIJsonArray(shapes);
    for (const node of objects(nodes))
        normalize(node);
    return serialization.SerializeAIJsonGraphToElement({ nodes: nodes });
}
function* flatten(nodes) {
    for (const node of objects(nodes)) {
        yield node;
        const children = node.get('childshapes') ?? node.get('children');
        if (children instanceof Arr)
            yield* flatten(children);
    }
}
function restoreIdentity(value, names) { const id = readNativeDesignerGraphIdentity(value); for (const alias of identityAliases)
    value.remove(alias); for (const alias of names)
    assign(value, alias, id); }
const number = (value) => n(value).getValue(nativeJsonDomTypes.double);
function restore(node, originals, defaultAliases) {
    const id = readNativeDesignerGraphIdentity(node), original = originals.get(id), names = original === undefined ? defaultAliases : aliases(original);
    restoreIdentity(node, names);
    const oldPosition = original?.get('position');
    if (oldPosition instanceof Obj) {
        const updatedPosition = node.get('position');
        if (updatedPosition instanceof Obj)
            for (const [field, value] of oldPosition)
                if (!updatedPosition.containsKey(field))
                    updatedPosition.set(field, value?.deepClone() ?? null);
    }
    const previous = original?.get('bounds');
    if (previous instanceof Obj) {
        const position = node.get('position');
        if (position instanceof Obj) {
            const x = number(position.get('x')), y = number(position.get('y')), sourcePosition = original.get('position'), baseline = sourcePosition instanceof Obj ? sourcePosition : n(previous.get('upperLeft')).asObject(), oldX = number(baseline.get('x')), oldY = number(baseline.get('y'));
            if (x !== oldX || y !== oldY) {
                const bounds = previous.deepClone().asObject();
                for (const [corner, coordinate, value, old] of [['upperLeft', 'x', x, oldX], ['upperLeft', 'y', y, oldY], ['lowerRight', 'x', x, oldX], ['lowerRight', 'y', y, oldY]])
                    n(bounds.get(corner)).set(coordinate, Value.create(number(n(previous.get(corner)).get(coordinate)) + value - old, nativeJsonDomTypes.double, undefined, node.hashContext));
                node.set('bounds', bounds);
            }
            if (!original.containsKey('position'))
                node.remove('position');
        }
    }
    for (const property of ['incoming', 'outgoing']) {
        const references = node.get(property);
        if (!(references instanceof Arr))
            continue;
        const old = original?.get(property), previousReferences = old instanceof Arr ? old : null;
        for (const reference of objects(references)) {
            let previousReference = null;
            if (previousReferences !== null)
                for (const item of objects(previousReferences))
                    if (readNativeDesignerGraphIdentity(item) === readNativeDesignerGraphIdentity(reference)) {
                        previousReference = item;
                        break;
                    }
            let referenceAliases = names;
            if (previousReference !== null)
                referenceAliases = aliases(previousReference);
            else if (previousReferences !== null && previousReferences.count > 0) {
                let found = false;
                for (const first of objects(previousReferences)) {
                    referenceAliases = aliases(first);
                    found = true;
                    break;
                }
                if (!found)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no elements');
            }
            restoreIdentity(reference, referenceAliases);
        }
    }
    for (const property of ['source', 'target']) {
        const reference = node.get(property);
        if (reference instanceof Obj) {
            const previousReference = original?.get(property);
            restoreIdentity(reference, previousReference instanceof Obj ? aliases(previousReference) : names);
        }
    }
    const children = node.get('children');
    if (children instanceof Arr) {
        for (const child of objects(children))
            restore(child, originals, defaultAliases);
        if (original?.containsKey('childshapes') === true) {
            node.set('childshapes', children.deepClone());
            if (!original.containsKey('children'))
                node.remove('children');
        }
    }
}
export function nativeDesignerGraphToClientShapes(graph, originals, serialization) {
    const nodes = serialization.DeserializeAIJsonArray(graph.getProperty('nodes')), old = serialization.DeserializeAIJsonArray(originals), indexed = serialization.ToObjectDictionaryOrdinal(flatten(old), readNativeDesignerGraphIdentity);
    let defaultAliases = ['id', 'resourceid'];
    for (const node of objects(old)) {
        const candidate = aliases(node);
        if (candidate.length > 0) {
            defaultAliases = candidate;
            break;
        }
    }
    for (const node of objects(nodes))
        restore(node, indexed, defaultAliases);
    return serialization.SerializeAIJsonArrayToElement(nodes);
}
