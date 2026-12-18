import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes as Types } from '../../native-json-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { getNativeSchemaListDetails } from '../../json-schema-diagnostics.js';
import { nativeListObject as n, nativeListEnumerable as sequence, mapNativeListSequence as select, filterNativeListSequence as where } from '../list/native-definition-projection.js';
import { NativeAppMenusDefinition, NativeAppMenuNode } from './native-menus-models.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
const validation = (message) => { throw new NativeChildRuntimeError('AIBuilderValidationException', message, 'AI_INVALID_REQUEST'); };
/** Entire original AppMenusAssembly. InputConfiguration/Relax retain their single frozen owning implementation. */
export class NativeAppMenusAssembly {
    Input;
    Primitives;
    constructor(Input, Primitives) {
        this.Input = Input;
        this.Primitives = Primitives;
    }
    InputConfiguration(resultSchema, editing) { return this.Input.InputConfiguration(resultSchema, editing); }
    Assemble(configuration, existing, resources, scope, schema, preserveOrder = false) {
        const input = compileNativeJsonSchemaRaw(this.InputConfiguration(schema, existing !== null).toJsonString()).evaluateHierarchyText(configuration.getRawText());
        if (!input.valid) {
            const details = [];
            outer: for (const detail of getNativeSchemaListDetails(input))
                if (!detail.valid && Object.keys(detail.errors).length > 0)
                    for (const message of Object.values(detail.errors)) {
                        details.push(`${detail.path}: ${message}`);
                        if (details.length === 8)
                            break outer;
                    }
            validation('Configuration does not match input Schema. ' + details.join('; '));
        }
        const p = this.Primitives, patch = n(Node.parse(configuration.getRawText(), undefined, {}, p.HashContext)).asObject();
        const order = patch.get('sort'), requested = p.ToOrdinalSet(select(this.Flatten(order instanceof Arr ? order : new Arr()), value => this.Identity(value)));
        const legacyDuplicates = existing === null ? p.NewOrdinalSet() : p.ToOrdinalSet(select(where(p.GroupByOrdinal(where(this.Flatten(n(n(p.SerializeToNode(existing, p.MenusType, 'context')).get('sort')).asArray()), value => this.IsResource(value)), value => this.Identity(value)), group => p.Count(group.Values) > 1), group => group.Key));
        for (const identity of legacyDuplicates)
            if (p.StringSetContains(requested, identity))
                argument('The request targets a resource with multiple saved navigation entries.');
        const node = existing === null ? patch : this.MergeMenus(existing, patch, !preserveOrder), seen = p.NewOrdinalSet();
        for (const item of n(node.get('sort')).asArray())
            this.Normalize(n(item).asObject(), resources, scope, seen, legacyDuplicates);
        this.MoveHiddenItemsToEnd(n(node.get('sort')).asArray());
        const output = p.SerializeObjectDefault(node);
        if (!compileNativeJsonSchemaRaw(schema).evaluateHierarchyText(output.getRawText()).valid)
            validation('Configuration does not match result Schema.');
        const definition = p.Deserialize(output, p.MenusType, 'context');
        return preserveOrder && existing !== null ? new NativeAppMenusDefinition({ ...n(definition), Sort: this.PreserveOrder(existing.Sort, definition.Sort) }) : definition;
    }
    PreserveOrder(baseline, updated) {
        const p = this.Primitives, key = (node) => n(node).ListID ?? node.ID;
        const byId = p.ToOrdinalDictionary(p.GroupByOrdinal(p.SelectIndexed(sequence(updated), (node, index) => ({ node, index })), entry => key(entry.node)), group => group.Key, group => p.NewQueue(select(group.Values, entry => entry.index)));
        const consumed = p.NewIntSet(), ordered = [];
        for (const original of n(baseline)) {
            const matches = p.DictionaryTryGet(byId, key(original));
            if (!matches.found)
                continue;
            const taken = n(matches.value).TryDequeue();
            if (!taken.found)
                continue;
            const index = taken.value;
            p.IntSetAdd(consumed, index);
            let current = n(updated)[index];
            if (n(original).List !== null && n(current).List !== null)
                current = new NativeAppMenuNode({ ...current, List: this.PreserveOrder(original.List, current.List) });
            ordered.push(current);
        }
        for (const node of p.WhereIndexed(sequence(updated), (_node, index) => !p.IntSetContains(consumed, index)))
            ordered.push(node);
        return [...p.OrderByBoolean(ordered, node => n(node).IsHidden === true)];
    }
    MergeMenus(existing, patch, reorder) {
        const p = this.Primitives, result = n(p.SerializeToNode(existing, p.MenusType, 'context')).asObject(), order = n(patch).get('sort');
        for (const [key, value] of patch)
            if (key !== 'sort')
                result.set(key, value?.deepClone() ?? null);
        if (order instanceof Arr) {
            const baseline = n(result.get('sort')).asArray();
            const resources = p.ToOrdinalDictionary(p.GroupByOrdinal(where(this.Flatten(baseline), item => this.IsResource(item)), item => this.Identity(item)), group => group.Key, group => p.First(group.Values));
            const requested = p.ToOrdinalSet(select(where(this.Flatten(order), item => this.IsResource(item)), item => this.Identity(item)));
            result.set('sort', this.MergeLevel(baseline, order, resources, requested, reorder));
        }
        return result;
    }
    *Flatten(entries) {
        for (const value of sequence(entries))
            if (value instanceof Obj) {
                yield value;
                const children = value.get('list');
                if (children instanceof Arr)
                    yield* this.Flatten(children);
            }
    }
    IsResource(item) { return n(item).get('Type')?.getValueKind() === 'Number'; }
    MergeLevel(existing, changes, resources, requestedResources, reorder) {
        const p = this.Primitives, requested = p.NewQueue(), seen = p.NewOrdinalSet();
        for (const change of sequence(changes)) {
            if (!(change instanceof Obj))
                continue;
            const identity = this.Identity(change);
            if (identity !== null && !p.StringSetAdd(seen, identity))
                argument('Duplicate menu identity: ' + identity);
            let previous = p.SingleOrDefault(where(sequence(existing), (value) => value instanceof Obj), value => identity !== null && this.Identity(value) === identity);
            if (previous === null && identity !== null && this.IsResource(change))
                previous = p.DictionaryTryGet(resources, identity).value;
            const merged = previous?.deepClone().asObject() ?? new Obj(undefined, undefined, p.HashContext);
            if (previous !== null && !Node.deepEquals(previous.get('Type'), change.get('Type')))
                argument('An existing menu must retain its Type.');
            for (const [key, value] of change)
                if (key !== 'list')
                    merged.set(key, value?.deepClone() ?? null);
            const changedChildren = change.get('list');
            if (changedChildren instanceof Arr || previous?.get('list') instanceof Arr) {
                const before = previous?.get('list'), after = change.get('list');
                merged.set('list', this.MergeLevel(before instanceof Arr ? before : new Arr(), after instanceof Arr ? after : new Arr(), resources, requestedResources, reorder));
            }
            requested.Enqueue(merged);
        }
        const result = new Arr(), anchors = p.ToOrdinalSet(where(select(where(sequence(existing), (value) => value instanceof Obj), item => this.Identity(item)), value => value !== null && p.StringSetContains(seen, value)));
        let remainingAnchors = p.StringSetCount(anchors);
        const appendRemaining = () => { while (true) {
            const entry = requested.TryDequeue();
            if (!entry.found)
                break;
            result.add(entry.value);
        } };
        if (!reorder)
            appendRemaining();
        for (const item of sequence(existing)) {
            if (!(item instanceof Obj))
                continue;
            const identity = this.Identity(item);
            if (identity !== null && p.StringSetContains(anchors, identity)) {
                if (reorder) {
                    let next, key;
                    do {
                        next = requested.Dequeue();
                        result.add(next);
                        key = this.Identity(next);
                    } while (key === null || !p.StringSetContains(anchors, key));
                    if (--remainingAnchors === 0)
                        appendRemaining();
                }
                continue;
            }
            if (this.IsResource(item) && p.StringSetContains(requestedResources, identity))
                continue;
            const retained = item.deepClone().asObject(), children = item.get('list');
            if (children instanceof Arr)
                retained.set('list', this.MergeLevel(children, new Arr(), resources, requestedResources, reorder));
            result.add(retained);
        }
        appendRemaining();
        return result;
    }
    Identity(item) { return n(item).get('ListID')?.getValue(Types.string) ?? item.get('ID')?.getValue(Types.string) ?? null; }
    MoveHiddenItemsToEnd(items) {
        for (const value of sequence(items))
            if (value instanceof Obj) {
                const children = value.get('list');
                if (children instanceof Arr)
                    this.MoveHiddenItemsToEnd(children);
            }
        const ordered = [...this.Primitives.OrderByBoolean(sequence(items), item => item?.get('IsHidden')?.getValue(Types.boolean) === true)];
        items.clear();
        for (const item of ordered)
            items.add(item);
    }
    Normalize(node, resources, scope, seen, legacyDuplicates) {
        const p = this.Primitives, type = p.DeserializeNodeElementDefault(n(node).get('Type'));
        if (type.valueKind === 'Number') {
            const id = n(node.get('ListID')).getValue(Types.string);
            const resource = (resources === null ? null : p.Query.SingleOrDefault(resources, value => n(value).ListID === id))
                ?? argument('Menu resources are not ready or ListID is not authorized: ' + (id ?? ''));
            if (resource.Type !== p.GetElementInt32(type))
                argument('Resource Type does not match trusted context.');
            if (!p.StringSetContains(legacyDuplicates, id) || isBuilderWhitespace(node.get('Title')?.getValue(Types.string) ?? ''))
                node.set('Title', Node.convertFromValue(resource.Title, Types.string));
            if (node.get('DisplayName') === null)
                node.set('DisplayName', Node.convertFromValue(resource.Title, Types.string));
        }
        else if (type.getString() === 'process') {
            const path = n(node.get('ListID')).getValue(Types.string);
            const fixed = path === '/p/todo' ? ['Process_Waiting_Task', '待办任务'] : path === '/p/claim' ? ['Process_Receive_Task', '待领取任务']
                : path === '/p/completed' ? ['Process_Finish_Task', '已完成任务'] : path === '/p/requests' ? ['Process_My_Request', '我的申请'] : argument('Unsupported process path.');
            node.set('Path', Node.convertFromValue(path, Types.string));
            node.set('Key', Node.convertFromValue(fixed[0], Types.string));
            node.set('Title', Node.convertFromValue(fixed[1], Types.string));
        }
        else {
            if (node.get('ID') === null)
                node.set('ID', Node.convertFromValue(p.NewGuidToString(), Types.string));
            if (type.getString() === 'classes')
                for (const child of n(node.get('list')).asArray())
                    this.Normalize(n(child).asObject(), resources, scope, seen, legacyDuplicates);
        }
        const identity = node.get('ListID')?.getValue(Types.string) ?? n(node.get('ID')).getValue(Types.string);
        if (!p.StringSetAdd(seen, identity) && !(this.IsResource(node) && p.StringSetContains(legacyDuplicates, identity)))
            argument('Duplicate menu identity: ' + (identity ?? ''));
        if (type.valueKind === 'Number' || type.getString() !== 'link') {
            node.set('AppID', Node.convertFromValue(n(scope).AppId, Types.int32));
            node.set('ListSetID', Node.convertFromValue(scope.ListSetId, Types.string));
        }
    }
}
