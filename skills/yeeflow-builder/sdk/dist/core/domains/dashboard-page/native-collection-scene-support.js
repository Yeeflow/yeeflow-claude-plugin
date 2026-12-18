import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as ObjectNode, NativeJsonDomArray as ArrayNode, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const str = (value, hash) => Value.create(value, nativeJsonDomTypes.string, undefined, hash);
export function requiredNativeCollectionSceneText(value, property) {
    if (value.valueKind === 'String' && !isBuilderWhitespace(value.getString()))
        return trimBuilderWhitespace(value.getString());
    throw new NativeChildRuntimeError('ArgumentException', `${property} must be a non-empty string.`);
}
export function requiredNativeCollectionSceneElement(value, property) {
    const child = value.tryGetProperty(property);
    if (child?.valueKind === 'String' && !isBuilderWhitespace(child.getString()))
        return trimBuilderWhitespace(child.getString());
    throw new NativeChildRuntimeError('ArgumentException', `${property} must be a non-empty string.`);
}
export function requiredNativeCollectionSceneProperty(value, property) {
    const raw = n(value).get(property)?.getValue(nativeJsonDomTypes.string), text = raw === null || raw === undefined ? null : trimBuilderWhitespace(raw);
    return text !== null && text.length > 0 ? text : invalid(`Collection scene metadata requires '${property}'.`);
}
/** Full original recursive switch; only children are searched after a nonmatching object. */
export function findNativeCollectionSceneDropbar(node) {
    if (node instanceof ObjectNode) {
        if (node.get('type')?.getValue(nativeJsonDomTypes.string) === 'dropbar')
            return node;
        const children = node.get('children');
        if (children instanceof ArrayNode)
            for (const child of children) {
                const found = findNativeCollectionSceneDropbar(child);
                if (found !== null)
                    return found;
            }
    }
    else if (node instanceof ArrayNode)
        for (const child of node) {
            const found = findNativeCollectionSceneDropbar(child);
            if (found !== null)
                return found;
        }
    return null;
}
export function createNativeCollectionSceneOperationColumn(menu, primitives) {
    const h = primitives.Hash;
    return new ObjectNode([
        ['id', str(primitives.NewGuidString(), h)], ['mapkey', str(primitives.NewGuidString(), h)], ['type', str('list-column', h)],
        ['attrs', new ObjectNode([
                ['title', new ObjectNode([['value', str('Actions', h)], ['variable', null]], undefined, h)], ['iconType', str('1', h)],
                ['sortingEnabled', Value.create(false, nativeJsonDomTypes.boolean, undefined, h)], ['style', new ObjectNode(undefined, undefined, h)],
                ['cw', new ArrayNode([null, Value.create(72, nativeJsonDomTypes.int32, undefined, h)], undefined, h)], ['cwu', new ArrayNode([null, str('px', h)], undefined, h)],
            ], undefined, h)], ['children', new ArrayNode([menu], undefined, h)], ['nv_label', str('collection_default_operation_column', h)],
    ], undefined, h);
}
/** Original attachment/removal order, including moving existing children before clearing the source array. */
export function placeNativeCollectionSceneRowMenu(columns, firstGeneratedIndex, menu, primitives) {
    const firstColumn = n(columns).getAt(firstGeneratedIndex), existingCells = firstColumn instanceof ObjectNode ? firstColumn.get('children') : null;
    if (!(existingCells instanceof ArrayNode))
        return invalid('Collection scene generated first business column is invalid.');
    const h = primitives.Hash, content = new ArrayNode(undefined, undefined, h);
    for (const cell of [...existingCells])
        content.add(cell);
    existingCells.clear();
    content.add(menu);
    existingCells.add(new ObjectNode([
        ['id', str(primitives.NewGuidString(), h)], ['type', str('container', h)], ['label', str('Field and row actions', h)],
        ['attrs', new ObjectNode([['style', new ObjectNode([
                        ['direction', new ArrayNode([null, str('row', h)], undefined, h)], ['align_items', new ArrayNode([null, str('center', h)], undefined, h)],
                        ['justify_content', new ArrayNode([null, str('space-between', h)], undefined, h)], ['gap', new ArrayNode([null, str('--sp--s075', h)], undefined, h)],
                    ], undefined, h)]], undefined, h)], ['children', content], ['nv_label', str('collection_first_column_operations', h)],
    ], undefined, h));
}
export function matchesNativeCollectionSceneTemplateField(node, fields) {
    const raw = n(node).get('attrs'), attrs = raw instanceof ObjectNode ? raw : null, direct = attrs?.get('obj-f')?.getValue(nativeJsonDomTypes.string);
    if (typeof direct === 'string' && fields.has(direct))
        return true;
    if (node.get('type')?.getValue(nativeJsonDomTypes.string) === 'progress') {
        const array = attrs?.get('bar')?.get('per')?.get('variable')?.asArray(), first = array === undefined || array.count === 0 ? null : array.getAt(0), id = first?.get('id')?.getValue(nativeJsonDomTypes.string);
        if (typeof id === 'string' && fields.has(id))
            return true;
    }
    const array = attrs?.get('headc')?.get('title')?.get('variable')?.asArray(), first = array === undefined || array.count === 0 ? null : array.getAt(0), id = first?.get('id')?.getValue(nativeJsonDomTypes.string);
    return typeof id === 'string' && fields.has(id);
}
export function containsNativeCollectionSceneTemplateField(root, fields) {
    if (matchesNativeCollectionSceneTemplateField(root, fields))
        return true;
    const children = root.get('children');
    if (children instanceof ArrayNode)
        for (const child of children)
            if (child instanceof ObjectNode && containsNativeCollectionSceneTemplateField(child, fields))
                return true;
    return false;
}
export function findNativeCollectionSceneBusinessColumnContainer(root, templates) {
    const candidates = [];
    function walk(node) {
        const current = n(node), type = current.get('type')?.getValue(nativeJsonDomTypes.string);
        if (type === 'list-columns') {
            const children = current.get('children');
            if (children instanceof ArrayNode)
                for (const child of children)
                    if (child instanceof ObjectNode && child.get('type')?.getValue(nativeJsonDomTypes.string) === 'list-column' && containsNativeCollectionSceneTemplateField(child, templates)) {
                        candidates.push(current);
                        break;
                    }
        }
        const nested = current.get('children');
        if (nested instanceof ArrayNode)
            for (const child of nested)
                if (child instanceof ObjectNode)
                    walk(child);
    }
    walk(root);
    return candidates.length === 1 ? candidates[0] : invalid('Collection scene must contain exactly one list-columns container with declared business fields.');
}
export function hideNativeCollectionSceneTemplateFields(node, templates, hash) {
    if (matchesNativeCollectionSceneTemplateField(node, templates)) {
        const attrsValue = node.get('attrs'), attrs = attrsValue instanceof ObjectNode ? attrsValue : new ObjectNode(undefined, undefined, hash);
        node.set('attrs', attrs);
        const commonValue = attrs.get('common'), common = commonValue instanceof ObjectNode ? commonValue : new ObjectNode(undefined, undefined, hash);
        attrs.set('common', common);
        common.set('hide', new ArrayNode([null, null, null, Value.create(true, nativeJsonDomTypes.boolean, undefined, hash)], undefined, hash));
    }
    const children = node.get('children');
    if (children instanceof ArrayNode)
        for (const child of children)
            if (child instanceof ObjectNode)
                hideNativeCollectionSceneTemplateFields(child, templates, hash);
}
export function findNativeCollectionSceneCollection(root) {
    const found = [];
    function walk(node) { if (n(node).get('type')?.getValue(nativeJsonDomTypes.string) === 'collection')
        found.push(node); const children = node.get('children'); if (children instanceof ArrayNode)
        for (const child of children)
            if (child instanceof ObjectNode)
                walk(child); }
    walk(root);
    return found.length === 1 ? found[0] : invalid('Dashboard layout root must contain exactly one Collection control.');
}
export function findNativeCollectionSceneLabel(root, nvLabel) {
    const found = [];
    function walk(node) { if ((n(node).get('nv_label')?.getValue(nativeJsonDomTypes.string) ?? null) === nvLabel)
        found.push(node); const children = node.get('children'); if (children instanceof ArrayNode)
        for (const child of children)
            if (child instanceof ObjectNode)
                walk(child); }
    walk(root);
    return found.length === 1 ? found[0] : invalid(`Collection scene must contain exactly one '${nvLabel ?? ''}' node.`);
}
export function configureNativeCollectionSceneTitle(root, nvLabel, title, hash) {
    const heading = findNativeCollectionSceneLabel(root, nvLabel), a = heading.get('attrs'), attrs = a instanceof ObjectNode ? a : new ObjectNode(undefined, undefined, hash);
    heading.set('attrs', attrs);
    const b = attrs.get('headc'), headc = b instanceof ObjectNode ? b : new ObjectNode(undefined, undefined, hash);
    attrs.set('headc', headc);
    const c = headc.get('title'), value = c instanceof ObjectNode ? c : new ObjectNode(undefined, undefined, hash);
    headc.set('title', value);
    value.set('value', str(title, hash));
    value.set('variable', null);
}
