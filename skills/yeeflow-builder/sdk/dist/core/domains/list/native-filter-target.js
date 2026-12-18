import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as types } from '../../native-json-dom.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { LAYOUT_CONTRACTS, layoutResources } from './layout-contract.js';
import { NativeFilterNullReferenceError } from './filter-source-error.js';
const argument = (message, parameter) => { throw new NativeJsonValueError('ArgumentException', message, undefined, parameter); };
const nonnull = (value) => { if (value === null)
    throw new NativeFilterNullReferenceError(); return value; };
const at = (node, keys) => {
    for (const key of keys)
        node = node?.get(key) ?? null;
    return node;
};
const string = (node) => node?.getValue('System.String') ?? null;
function pointerParts(pointer) {
    if (pointer == null || isBuilderWhitespace(pointer) || !pointer.startsWith('/'))
        argument(`'${pointer ?? ''}' is not a valid non-root JSON Pointer. (Parameter 'pointer')`, 'pointer');
    const parts = pointer.split('/').slice(1);
    if (parts.length === 0 || parts.some(value => value.length === 0))
        argument(`'${pointer}' is not a valid non-root JSON Pointer. (Parameter 'pointer')`, 'pointer');
    return parts.map(value => value.replaceAll('~1', '/').replaceAll('~0', '~'));
}
const escape = (value) => value.replaceAll('~', '~0').replaceAll('/', '~1');
export class NativeFilterTarget {
    Root;
    Parent;
    Property;
    Owner;
    Type;
    hashContext;
    constructor(Root, Parent, Property, Owner, Type, hashContext) {
        this.Root = Root;
        this.Parent = Parent;
        this.Property = Property;
        this.Owner = Owner;
        this.Type = Type;
        this.hashContext = hashContext;
    }
    get Current() { return new NativeJsonElement((this.Parent.get(this.Property) ?? new Arr(undefined, undefined, this.hashContext)).toJsonString()); }
    get IsLookupControlFilter() { return this.Property === 'listfilter' && (this.Type === 'lookup' || this.Type === 'lookup-list'); }
    set(value) {
        this.Parent.set(this.Property, Node.parse(value.getRawText(), undefined, {}, this.hashContext));
        if (this.Type === 'knowledge-source')
            this.Parent.set('FilterConfigured', Value.create(true, types.boolean, undefined, this.hashContext));
    }
    get ListId() {
        return string(this.Parent.get('ListID')) ?? string(at(this.Owner, ['attrs', 'data', 'list', 'ListID']))
            ?? string(at(this.Owner, ['attrs', 'listid'])) ?? string(at(this.Owner, ['attrs', 'querydata_list', 'ListID']))
            ?? string(at(this.Owner, ['attrs', 'list', 'ListID'])) ?? string(at(this.Owner, ['properties', 'listid']))
            ?? string(at(this.Owner, ['exts', 'attr', 'ListID'])) ?? string(at(this.Owner, ['exts', 'ListID'])) ?? string(at(this.Owner, ['Rules', 'listid']));
    }
}
export function parseNativeFilterTargetDocument(definition, hashContext) {
    return nonnull(Node.parse(definition.getRawText(), undefined, {}, hashContext));
}
export function routeNativeFilterTarget(path, definition, knowledge, hashContext, tryParseInt32) {
    if (knowledge !== undefined) {
        const state = knowledge;
        if (state.Draft === null || state.Completed)
            argument('Prepare knowledge source settings before filtering; completed knowledge is immutable.');
        const parts = pointerParts(path), index = parts.length === 3 ? tryParseInt32(parts[1]) : null;
        if (parts.length !== 3 || parts[0] !== 'sources' || parts[2] !== 'Conditions' || index === null || index < 0 || index >= state.SourceCount || parts[1] !== String(index))
            argument('Knowledge filter path must be /sources/{index}/Conditions from app_knowledge_prepare.');
        const root = nonnull(state.Draft), source = nonnull(nonnull(root.get('sources')).get(index)).asObject();
        return new NativeFilterTarget(root, source, 'Conditions', source, 'knowledge-source', hashContext);
    }
    const root = parseNativeFilterTargetDocument(nonnull(definition), hashContext), parts = pointerParts(path);
    if (/~(?![01])/.test(path))
        argument('Invalid JSON Pointer escape.');
    const candidates = [];
    let current = root;
    for (let index = 0; index < parts.length; index++) {
        if (current instanceof Obj)
            candidates.push(current);
        if (index === parts.length - 1)
            break;
        if (current instanceof Obj) {
            const previous = current.get(parts[index]);
            if (previous === null) {
                const created = new Obj(undefined, undefined, hashContext);
                current.set(parts[index], created);
                current = created;
            }
            else
                current = previous;
        }
        else if (current instanceof Arr) {
            const position = tryParseInt32(parts[index]);
            current = position !== null && position >= 0 && position < current.count ? current.getAt(position) : null;
        }
        else
            current = null;
        if (current === null)
            argument('The Filter parent path does not exist.');
    }
    if (!(current instanceof Obj))
        argument('A Filter must be an object property.');
    const parent = current, reversed = [...candidates].reverse(), owner = reversed.find(value => ['attrs', 'properties', 'exts', 'Rules'].some(key => value.get(key) instanceof Obj) || value.containsKey('LayoutView'))
        ?? reversed.find(value => value.get('type') instanceof Value || value.get('Type') instanceof Value || value.get('stencil') instanceof Obj || value.containsKey('LayoutView'))
        ?? (root instanceof Obj ? root : parent), typeNode = owner.get('type'), typeResult = typeNode instanceof Value ? typeNode.tryGetValue('System.String') : null, fieldTypeNode = owner.get('Type'), fieldType = fieldTypeNode instanceof Value ? fieldTypeNode.tryGetValue('System.String') : null, type = string(at(owner, ['stencil', 'id'])) ?? (typeResult?.success ? typeResult.value : null)
        ?? (fieldType?.success && fieldType.value === 'lookup' && owner.get('Rules') === parent ? 'lookup' : null) ?? (owner.containsKey('LayoutView') ? 'list-layout' : 'filter');
    return new NativeFilterTarget(root, parent, parts[parts.length - 1], owner, type, hashContext);
}
function ownerSchemaPath(owner, type, fieldType, stencil) {
    if (stencil === 'QueryData' || stencil === 'ContentList')
        return `schemas/workflow/node/${stencil}/schema.json`;
    if (type === 'querydata' || type === 'setdatalist')
        return `schemas/action/step/${type}/schema.json`;
    if (fieldType === 'lookup')
        return 'schemas/datalist/field/lookup/schema.json';
    if (owner.containsKey('LayoutView')) {
        const node = owner.get('Type'), value = node instanceof Value ? node.tryGetValue('System.Int32') : null;
        if (!value?.success || !Object.hasOwn(LAYOUT_CONTRACTS, String(value.value)))
            argument('Layout Type must be a supported integer before resolving a layout Schema path.');
        return layoutResources(value.value).schema;
    }
    return type !== null && /^[A-Za-z0-9-]*$/.test(type) ? `schemas/control/${type}/schema.json` : null;
}
function schemaScopes(path) {
    return path.startsWith('schemas/workflow/') ? ['workflow'] : path.startsWith('schemas/control/') ? ['control']
        : path.startsWith('schemas/action/step/') ? ['action/step'] : ['datalist'];
}
export function* enumerateNativeFilterSchemaOwners(node, path) {
    if (node instanceof Obj) {
        const typeNode = node.get('type'), fieldNode = node.get('Type'), type = typeNode instanceof Value ? typeNode.tryGetValue('System.String') : null, field = fieldNode instanceof Value ? fieldNode.tryGetValue('System.String') : null, schemaPath = ownerSchemaPath(node, type?.success ? type.value : null, field?.success ? field.value : null, string(at(node, ['stencil', 'id'])));
        if (schemaPath !== null)
            yield { owner: node, path, schemaPath, scopes: schemaScopes(schemaPath) };
        for (const [key, child] of node)
            yield* enumerateNativeFilterSchemaOwners(child, path + '/' + escape(key));
    }
    else if (node instanceof Arr)
        for (let index = 0; index < node.count; index++)
            yield* enumerateNativeFilterSchemaOwners(node.getAt(index), path + '/' + index);
}
export function collectNativeFilterSchemaPaths(owner, path, content, hashContext, paths) {
    const configurations = Node.parse(content, undefined, {}, hashContext)?.get('configurations');
    if (configurations instanceof Obj)
        discover(owner, configurations, path);
    function discover(value, properties, path) {
        for (const [key, raw] of properties) {
            if (!(raw instanceof Obj))
                continue;
            let declaration = raw;
            const childPath = path + '/' + escape(key);
            if (declaration.get('isDataFilter')?.getValue('System.Boolean') === true) {
                paths.add(childPath);
                continue;
            }
            const description = declaration.get('description'), text = description instanceof Value ? description.tryGetValue('System.String') : null;
            if (text?.success && trimBuilderWhitespace(text.value).startsWith('{'))
                declaration = nonnull(Node.parse(text.value, undefined, {}, hashContext)).asObject();
            const child = value.get(key), childProperties = declaration.get('properties');
            if (child instanceof Obj && childProperties instanceof Obj)
                discover(child, childProperties, childPath);
            else if (child instanceof Arr) {
                const itemProperties = at(declaration, ['items', 'properties']);
                if (itemProperties instanceof Obj)
                    for (let index = 0; index < child.count; index++) {
                        const item = child.getAt(index);
                        if (item instanceof Obj)
                            discover(item, itemProperties, childPath + '/' + index);
                    }
            }
        }
    }
}
