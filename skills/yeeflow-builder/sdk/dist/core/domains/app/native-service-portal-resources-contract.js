import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, anyNativeListSequence } from '../list/native-definition-projection.js';
import { NativeServicePortalDefinitionValidator } from './native-service-portal-definition-validator.js';
import { NativeServicePortalResourceConstants as R } from './native-service-portal-resource-constants.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function* objects(values) {
    for (const value of values)
        if (value instanceof NativeJsonDomObject)
            yield value;
}
function* concat(first, second) { yield* first; yield* second; }
const readString = (value) => value?.getValue(nativeJsonDomTypes.string);
/** Complete original ServicePortalResourcesContract, including all twelve private/direct members and local functions. */
export class NativeServicePortalResourcesContract {
    HashContext;
    Primitives;
    constructor(HashContext, Primitives) {
        this.HashContext = HashContext;
        this.Primitives = Primitives;
    }
    Array() { return new NativeJsonDomArray(undefined, undefined, this.HashContext); }
    Object(members = []) {
        return new NativeJsonDomObject(members, undefined, this.HashContext);
    }
    String(value) { return NativeJsonDomValue.create(value, nativeJsonDomTypes.string); }
    Integer(value) { return NativeJsonDomValue.create(value, nativeJsonDomTypes.int32); }
    Boolean(value) { return NativeJsonDomValue.create(value, nativeJsonDomTypes.boolean); }
    Apply(portal, supplied, context, useContextDefaults) {
        if (useContextDefaults)
            supplied = this.BuildResourceSelection(supplied, context);
        if (!(supplied instanceof NativeJsonDomObject))
            argument('Portal.Resource must be an object.');
        const resources = n(portal).get('Resources');
        if (!(resources instanceof NativeJsonDomArray))
            argument('The existing portal Resources must be an array.');
        const find = (type) => {
            const matching = [];
            for (const row of objects(resources))
                if (readString(row.get('Category')) === R.PortalSource.Category && readString(row.get('Type')) === type)
                    matching.push(row);
            if (matching.length > 1)
                argument(`The existing portal contains ambiguous '${type}' resources.`);
            return matching[0] ?? null;
        };
        let selected = find(R.PortalSource.Type), menu = find(R.Menus.Type);
        const selectedValue = selected?.get('Content'), menuValue = menu?.get('Content');
        let sourceContent = selectedValue instanceof NativeJsonDomObject ? selectedValue : null, menuContent = menuValue instanceof NativeJsonDomObject ? menuValue : null;
        const merged = this.Object([
            ['lists', sourceContent?.get('lists')?.deepClone() ?? this.Array()],
            ['dashboards', sourceContent?.get('dashboards')?.deepClone() ?? this.Array()],
            ['menus', menuContent?.get('menus')?.deepClone() ?? this.Array()],
        ]);
        for (const [key, value] of supplied) {
            if (!['lists', 'dashboards', 'menus'].includes(key) || !(value instanceof NativeJsonDomArray))
                argument('Portal.Resource supports only lists, dashboards and menus arrays.');
            merged.set(key, value.deepClone());
        }
        for (const property of ['lists', 'dashboards'])
            if (supplied.containsKey(property)) {
                const baseline = (function* () {
                    for (const key of ['lists', 'dashboards']) {
                        const values = sourceContent?.get(key);
                        if (values instanceof NativeJsonDomArray)
                            yield* objects(values);
                    }
                })();
                this.PreserveMetadata(objects(n(merged.get(property)).asArray()), baseline);
                const original = sourceContent?.get(property), ids = new Set();
                if (original instanceof NativeJsonDomArray)
                    for (const item of objects(original))
                        ids.add(n(item.get('id')).getValue(nativeJsonDomTypes.string));
                merged.set(property, this.NormalizeItems(merged.get(property), 'Portal.Resource.' + property, ids));
            }
        if (supplied.containsKey('menus')) {
            const original = menuContent?.get('menus'), before = original instanceof NativeJsonDomArray ? original : this.Array();
            this.PreserveMetadata(this.AllMenuItems(n(merged.get('menus')).asArray()), this.AllMenuItems(before));
            const second = menuContent?.get('menus'), ids = new Set();
            for (const item of this.AllMenuItems(second instanceof NativeJsonDomArray ? second : this.Array()))
                ids.add(n(item.get('id')).getValue(nativeJsonDomTypes.string));
            merged.set('menus', this.NormalizeMenus(merged.get('menus'), ids));
        }
        for (const property of ['lists', 'dashboards']) {
            if (!supplied.containsKey(property))
                continue;
            if (selected === null) {
                selected = this.Object([['Category', this.String(R.PortalSource.Category)], ['Type', this.String(R.PortalSource.Type)], ['Title', this.String('portal source')],
                    ['Content', this.Object([['lists', this.Array()], ['dashboards', this.Array()]])], ['Version', this.Integer(1)]]);
                resources.add(selected);
            }
            const content = selected.get('Content');
            if (!(content instanceof NativeJsonDomObject))
                argument('The existing portal resource Content must be an object.');
            sourceContent = content;
            sourceContent.set(property, n(merged.get(property)).deepClone());
        }
        if (supplied.containsKey('menus')) {
            if (menu === null) {
                menu = this.Object([['Category', this.String(R.PortalSource.Category)], ['Type', this.String(R.Menus.Type)], ['Title', this.String('portal menus')], ['Content', this.Object()], ['Version', this.Integer(1)]]);
                resources.add(menu);
            }
            const content = menu.get('Content');
            if (!(content instanceof NativeJsonDomObject))
                argument('The existing portal menus Content must be an object.');
            menuContent = content;
            menuContent.set('menus', n(merged.get('menus')).deepClone());
        }
    }
    *AllMenuItems(items) {
        for (const item of objects(items)) {
            yield item;
            const children = item.get('childs');
            if (children instanceof NativeJsonDomArray)
                yield* this.AllMenuItems(children);
        }
    }
    PreserveMetadata(items, baseline) {
        const existing = this.Primitives.ToDictionaryOrdinal(baseline, item => n(item.get('id')).getValue(nativeJsonDomTypes.string));
        for (const item of items) {
            const id = item.get('id');
            if (!(id instanceof NativeJsonDomValue))
                continue;
            const key = id.tryGetValue(nativeJsonDomTypes.string);
            if (!key.success)
                continue;
            const found = existing.TryGetValue(key.value);
            if (!found.found)
                continue;
            const original = n(found.value);
            if (item.containsKey('type') && !NativeJsonDomNode.deepEquals(item.get('type'), original.get('type')))
                argument('An existing menu or resource type cannot be changed. Remove it and add a new item instead.');
            for (const [property, value] of original)
                if (!item.containsKey(property) && property !== 'childs')
                    item.set(property, value?.deepClone() ?? null);
        }
    }
    BuildResourceSelection(supplied, context) {
        if (supplied !== null && !(supplied instanceof NativeJsonDomObject))
            argument('Portal.Resource must be an object.');
        const selection = supplied?.asObject() ?? this.Object();
        if (anyNativeListSequence(selection, pair => !['lists', 'dashboards', 'menus'].includes(pair[0])))
            argument('Portal.Resource supports only lists, dashboards and menus arrays.');
        let lists;
        if (!selection.containsKey('lists')) {
            const found = this.Primitives.TryGetContext(context, 'lists');
            lists = found.Success ? this.NormalizeContextResources(found.Value, 'ListID', [1, 16], 'lists') : this.NormalizeItems(selection.get('lists'), 'Portal.Resource.lists');
        }
        else
            lists = this.NormalizeItems(selection.get('lists'), 'Portal.Resource.lists');
        let dashboards;
        if (!selection.containsKey('dashboards')) {
            const found = this.TryGetContextDashboards(context);
            dashboards = found.Success ? this.NormalizeContextResources(found.Value, 'LayoutID', [103], 'dashboard') : this.NormalizeItems(selection.get('dashboards'), 'Portal.Resource.dashboards');
        }
        else
            dashboards = this.NormalizeItems(selection.get('dashboards'), 'Portal.Resource.dashboards');
        if (anyNativeListSequence(objects(lists), item => ![1, 16].includes(n(item.get('type')).getValue(nativeJsonDomTypes.int32)))
            || anyNativeListSequence(objects(dashboards), item => n(item.get('type')).getValue(nativeJsonDomTypes.int32) !== 103))
            argument('Portal list resources require type 1 or 16; dashboard resources require type 103.');
        const available = new Map();
        for (const item of objects(concat(lists, dashboards))) {
            const id = n(item.get('id')).getValue(nativeJsonDomTypes.string), type = n(item.get('type')).getValue(nativeJsonDomTypes.int32);
            const values = available.get(id);
            if (values?.has(type))
                argument(`Resource '${id ?? ''}' with type ${type} appears more than once in Portal.Resource.lists and Portal.Resource.dashboards.`);
            if (values === undefined)
                available.set(id, new Set([type]));
            else
                values.add(type);
        }
        let menus;
        if (selection.get('menus') === null) {
            menus = this.Array();
            for (const item of concat(lists, dashboards))
                menus.add(item?.deepClone() ?? null);
        }
        else {
            menus = this.NormalizeMenus(selection.get('menus'));
            NativeServicePortalDefinitionValidator.ValidateMenus(this.Primitives.SerializeDefaultNodeToElement(menus), this.Primitives);
        }
        for (const menu of this.ResourceMenuItems(menus)) {
            const id = readString(menu.get('id'));
            if (id == null)
                argument('Resource menu items require a source id.');
            const type = n(menu.get('type')).getValue(nativeJsonDomTypes.int32);
            if (!available.get(id)?.has(type))
                argument(`Menu item '${id}' must refer to a configured list or dashboard resource.`);
        }
        return this.Object([['lists', lists], ['dashboards', dashboards], ['menus', menus]]);
    }
    NormalizeMenus(value, existingIds = null) {
        if (!(value instanceof NativeJsonDomArray))
            argument('Portal.Resource.menus must be an array.');
        const result = value.deepClone().asArray();
        const normalize = (items) => {
            for (const menu of items) {
                if (!(menu instanceof NativeJsonDomObject))
                    argument('Each menu item must be an object.');
                const type = menu.get('type'), read = type instanceof NativeJsonDomValue ? type.tryGetValue(nativeJsonDomTypes.string) : null;
                const structural = read?.success === true && (read.value === 'link' || read.value === 'classes');
                if (structural) {
                    if (!menu.containsKey('id'))
                        menu.set('id', this.String(this.Primitives.CreateSampleId()));
                    if (read.value === 'classes') {
                        const children = menu.get('childs');
                        if (!(children instanceof NativeJsonDomArray))
                            argument('Menu group childs must be an array.');
                        normalize(children);
                    }
                }
                else if (existingIds?.has(readString(menu.get('id')) ?? '') !== true)
                    menu.tryAdd('isHidden', this.Boolean(false));
            }
        };
        normalize(result);
        return result;
    }
    *ResourceMenuItems(menus) {
        for (const menu of objects(menus)) {
            const type = menu.get('type');
            if (type instanceof NativeJsonDomValue && type.tryGetValue(nativeJsonDomTypes.int32).success)
                yield menu;
            else {
                const children = menu.get('childs');
                if (children instanceof NativeJsonDomArray)
                    yield* this.ResourceMenuItems(children);
            }
        }
    }
    TryGetContextDashboards(context) {
        const first = this.Primitives.TryGetContext(context, 'dashboard');
        return first.Success ? first : this.Primitives.TryGetContext(context, 'dashboards');
    }
    NormalizeContextResources(resources, idProperty, allowedTypes, contextName) {
        if (resources.valueKind !== 'Array')
            argument(`Run Context.${contextName} must be an array.`);
        const result = this.Array();
        for (const resource of resources.enumerateArray()) {
            if (resource.valueKind !== 'Object')
                argument(`Each Run Context.${contextName} item must be an object.`);
            const typeElement = resource.tryGetProperty('Type');
            if (typeElement === undefined)
                argument(`Each Run Context.${contextName} item must have an integer Type.`);
            const type = this.Primitives.TryGetInt32(typeElement);
            if (!type.Success)
                argument(`Each Run Context.${contextName} item must have an integer Type.`);
            if (!allowedTypes.includes(type.Value))
                continue;
            const id = this.ReadContextIdentifier(resource, idProperty) ?? this.ReadContextIdentifier(resource, 'id');
            if (id === null || isBuilderWhitespace(id))
                argument(`Eligible Run Context.${contextName} items must have a ${idProperty}.`);
            const title = resource.tryGetProperty('Title') ?? new NativeJsonElement();
            if (title.valueKind !== 'Undefined' && title.valueKind !== 'Null' && title.valueKind !== 'String')
                argument(`Eligible Run Context.${contextName} items must have a string or null Title.`);
            result.add(this.Object([['id', this.String(id)], ['type', this.Integer(type.Value)], ['title', this.String(title.valueKind === 'String' ? title.getString() : null)], ['isHidden', this.Boolean(false)]]));
        }
        return result;
    }
    ReadContextIdentifier(resource, property) {
        const value = resource.tryGetProperty(property);
        if (value === undefined)
            return null;
        return value.valueKind === 'String' ? value.getString() : value.valueKind === 'Number' ? value.getRawText() : null;
    }
    NormalizeItems(value, path, existingIds = null) {
        if (value === null)
            return this.Array();
        if (!(value instanceof NativeJsonDomArray))
            argument(`${path} must be an array.`);
        const result = this.Array();
        for (let index = 0; index < value.count; index++) {
            const resource = value.getAt(index);
            if (!(resource instanceof NativeJsonDomObject))
                argument(`Each item in ${path} must be an object.`);
            const clone = resource.deepClone().asObject(), idValue = clone.get('id');
            if (!(idValue instanceof NativeJsonDomValue))
                argument(`${path}[${index}].id must be a non-empty string.`);
            const read = idValue.tryGetValue(nativeJsonDomTypes.string), id = read.value;
            if (!read.success || id === null || isBuilderWhitespace(id))
                argument(`${path}[${index}].id must be a non-empty string.`);
            if (existingIds?.has(id) === true) {
                result.add(clone);
                continue;
            }
            const type = clone.get('type');
            if (!(type instanceof NativeJsonDomValue) || !type.tryGetValue(nativeJsonDomTypes.int32).success)
                argument(`${path}[${index}].type must be an integer.`);
            const title = clone.get('title');
            if (title !== null && (!(title instanceof NativeJsonDomValue) || !title.tryGetValue(nativeJsonDomTypes.string).success))
                argument(`${path}[${index}].title must be a string or null.`);
            const hidden = clone.get('isHidden');
            if (hidden !== null && (!(hidden instanceof NativeJsonDomValue) || !hidden.tryGetValue(nativeJsonDomTypes.boolean).success))
                argument(`${path}[${index}].isHidden must be a boolean.`);
            if (existingIds?.has(id) !== true)
                clone.tryAdd('isHidden', this.Boolean(false));
            result.add(clone);
        }
        return result;
    }
}
