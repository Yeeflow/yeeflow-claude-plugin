import { requireValue } from '../contracts/values.js';
import { NativeJsonDomObject, NativeWorkflowAlignedRouteOrientation, NativeWorkflowWrappedLevelSlot, nativeListEnumerable } from '../core/index.js';
const items = (source) => [...nativeListEnumerable(source)];
const identity = (value) => value;
function compare(left, right) {
    if (left === right || (Number.isNaN(left) && Number.isNaN(right)))
        return 0;
    if (left === null || Number.isNaN(left))
        return -1;
    if (right === null || Number.isNaN(right))
        return 1;
    return left < right ? -1 : 1;
}
class Ordered {
    source;
    rules;
    NativeOrderedEnumerable = true;
    constructor(source, rules) {
        this.source = source;
        this.rules = rules;
    }
    *[Symbol.iterator]() {
        const keyed = items(this.source).map(value => ({ value, keys: this.rules.map(rule => rule.key(value)) }));
        keyed.sort((left, right) => {
            for (const [index, rule] of this.rules.entries()) {
                const order = compare(left.keys[index], right.keys[index]);
                if (order)
                    return rule.descending ? -order : order;
            }
            return 0;
        });
        for (const entry of keyed)
            yield entry.value;
    }
}
function dictionary(fallback, entries = [], keyOf = identity) {
    const values = new Map();
    const result = {
        get Count() { return values.size; },
        get Keys() { return [...values.values()].map(([key]) => key); },
        get Values() { return [...values.values()].map(([, value]) => value); },
        [Symbol.iterator]: () => values.values(),
        Get(key) {
            const entry = values.get(keyOf(key));
            requireValue(entry, 'WorkflowLayoutKeyMissing', 'layout dictionary');
            return entry[1];
        },
        Set: (key, value) => { values.set(keyOf(key), [key, value]); },
        Add(key, value) {
            requireValue(!result.ContainsKey(key), 'WorkflowLayoutDuplicateKey', 'layout dictionary');
            result.Set(key, value);
        },
        ContainsKey: key => values.has(keyOf(key)),
        Remove: key => values.delete(keyOf(key)),
        TryGetValue(key) {
            const entry = values.get(keyOf(key));
            return { found: entry !== undefined, value: entry ? entry[1] : fallback };
        },
        GetValueOrDefault(key, defaultValue = fallback) {
            const entry = values.get(keyOf(key));
            return entry ? entry[1] : defaultValue;
        },
    };
    for (const [key, value] of entries)
        result.Add(key, value);
    return result;
}
function set(source, keyOf = identity) {
    const values = new Map([...source ?? []].map(value => [keyOf(value), value]));
    return {
        get Count() { return values.size; },
        [Symbol.iterator]: () => values.values(),
        Contains: value => values.has(keyOf(value)),
        Add(value) {
            const key = keyOf(value);
            if (values.has(key))
                return false;
            values.set(key, value);
            return true;
        },
        Remove: value => values.delete(keyOf(value)),
        UnionWith(source) { for (const value of nativeListEnumerable(source))
            this.Add(value); },
    };
}
function type(name, is) {
    return { name, is: (value) => is(value), serialize: value => JSON.stringify(value),
        deserialize: json => { const value = JSON.parse(json); return is(value) ? value : null; } };
}
const numberType = type('Double', value => typeof value === 'number');
const types = {
    Int32: type('Int32', Number.isInteger), Double: numberType, Boolean: type('Boolean', value => typeof value === 'boolean'),
    Node: type('JsonObject', value => value instanceof NativeJsonDomObject),
    NodeArray: type('JsonObject[]', Array.isArray), NodeList: type('List<JsonObject>', Array.isArray),
    StringArray: type('String[]', Array.isArray), StringList: type('List<String>', Array.isArray),
    WrappedLevelSlot: type('WrappedLevelSlot', value => value instanceof NativeWorkflowWrappedLevelSlot),
};
function defaultValue(descriptor) {
    const value = descriptor.name === 'Double' || descriptor.name === 'Int32' ? 0 : descriptor.name === 'Boolean' ? false : null;
    return value;
}
function toDictionary(source, key, value, descriptor) {
    return dictionary(defaultValue(descriptor), items(source).map(item => [key(item), value(item)]));
}
function groupBy(source, key) {
    const groups = new Map();
    for (const value of nativeListEnumerable(source)) {
        const Key = key(value), group = groups.get(Key);
        if (group)
            group.push(value);
        else
            groups.set(Key, Object.assign([value], { Key }));
    }
    return [...groups.values()];
}
const distinct = (source) => new Set(nativeListEnumerable(source));
const defaultIfEmpty = (source, fallback = 0) => {
    const values = items(source);
    return values.length ? values : [fallback];
};
const sum = (source, select) => items(source).reduce((total, value) => total + select(value), 0);
const except = (source, excluded) => {
    const seen = distinct(excluded);
    return [...distinct(source)].filter(value => !seen.has(value));
};
function extremum(source, select, combine) {
    return items(source).map(select).reduce((left, right) => combine(left, right));
}
export function standaloneWorkflowLayoutPrimitives(hashContext) {
    return {
        HashContext: hashContext, Types: types, StringType: type('String', value => typeof value === 'string'),
        ToOrdinalDictionary: toDictionary, ToInt32Dictionary: toDictionary,
        CreateOrdinalDictionary: (descriptor, entries) => dictionary(defaultValue(descriptor), entries ?? []),
        CreateInt32Dictionary: (descriptor, entries) => dictionary(defaultValue(descriptor), entries ?? []),
        CreateNodeDictionary: descriptor => dictionary(defaultValue(descriptor)),
        CreateStringPairDictionary: descriptor => dictionary(defaultValue(descriptor), [], JSON.stringify),
        CloneInt32OrdinalDictionary: values => dictionary(0, values),
        CloneElementReferencesOrdinal: values => dictionary(null, [...values ?? []].map(([key, value]) => {
            requireValue(value, 'WorkflowLayoutReferenceMissing', key);
            return [key, value];
        })),
        AsContextElementReferences: values => new Map([...values].map(([key, value]) => [key, value])),
        AsOrdinalStringReadonlyMap: values => new Map([...values].map(([key, value]) => [key, value])),
        CreateWorkflowNodeElementReference: (Id, ResourceId, StencilId, ContainerId) => ({ Id, ResourceId, StencilId, ContainerId }),
        CreateOrdinalStringSet: set, CreateObjectSet: set, CreateInt32Set: set,
        CreateDoublePairSet: () => set(undefined, JSON.stringify),
        CreateStringQueue(source) {
            const values = [...source ?? []];
            let head = 0;
            return { get Count() { return values.length - head; }, Enqueue: value => { values.push(value); },
                Dequeue() {
                    requireValue(head < values.length, 'WorkflowLayoutQueueEmpty', 'layout queue');
                    return values[head++];
                },
                TryDequeue: () => head < values.length ? { found: true, value: values[head++] } : { found: false, value: null } };
        },
        OrderBy: (source, key, _, descending) => new Ordered(source, [{ key, descending }]),
        ThenBy(source, key, _, descending) {
            requireValue(source instanceof Ordered, 'WorkflowLayoutOrderMissing', 'layout ordering');
            return new Ordered(source.source, [...source.rules, { key, descending }]);
        },
        GroupByInt32: groupBy, GroupByString: groupBy,
        First(source, predicate = () => true) {
            for (const value of nativeListEnumerable(source))
                if (predicate(value))
                    return value;
            throw new Error('Workflow layout expected an element.');
        },
        FirstOrDefault(source, fallback, predicate = () => true) {
            for (const value of nativeListEnumerable(source))
                if (predicate(value))
                    return value;
            return fallback;
        },
        Count: (source, predicate) => items(source).filter(predicate).length,
        CountAll: source => items(source).length,
        DistinctByOrdinalString: (source, key) => groupBy(source, key).map(group => group[0]),
        DistinctOrdinalString: source => [...distinct(source)].map(value => value),
        DistinctInt32: distinct, DistinctDouble: distinct,
        ContainsNode: (source, value) => items(source).includes(value),
        ContainsOrdinalString: (source, value) => items(source).includes(value),
        DefaultIfEmptyInt32: defaultIfEmpty, DefaultIfEmptyInt32Value: defaultIfEmpty, DefaultIfEmptyDouble: defaultIfEmpty,
        ExceptNodes: except, ExceptGatewayRegions: except,
        MaxInt32: (source, select) => extremum(source, select, Math.max),
        MaxDouble: (source, select) => extremum(source, select, Math.max),
        MinDouble: (source, select) => extremum(source, select, Math.min),
        MinInt32: (source, select) => extremum(source, select, Math.min),
        MinOrdinalString: values => items(values).filter(value => value !== null).sort(compare)[0] ?? null,
        SumDouble: sum, SumInt32: sum, AverageDouble(source, select) {
            const values = items(source);
            return sum(values, select) / values.length;
        },
        AddInt32Unchecked: (left, right) => (left + right) | 0, SubtractInt32Unchecked: (left, right) => (left - right) | 0,
        MultiplyInt32Unchecked: Math.imul, DivideInt32: (left, right) => Math.trunc(left / right),
        RoundDoubleToInt32: value => value - Math.floor(value) === 0.5 ? Math.round(value / 2) * 2 : Math.round(value),
        CompareDouble: compare, SignDouble: Math.sign, FormatInt32CurrentCulture: String,
        GetAlignedRouteOrientations: () => [NativeWorkflowAlignedRouteOrientation.Horizontal, NativeWorkflowAlignedRouteOrientation.Vertical],
        Int64ToDouble: Number, DecimalToDouble: value => Number(value.coefficient) * 10 ** -value.scale * (value.negative ? -1 : 1),
        Skip: (values, count) => items(values).slice(Math.max(count, 0)),
        Take: (values, count) => items(values).slice(0, Math.max(count, 0)),
        SkipLast: (values, count) => count > 0 ? items(values).slice(0, -count) : items(values),
        LastOrDefaultString: values => items(values).at(-1) ?? null,
        ArrayFindIndexDouble: (values, predicate) => values.findIndex(predicate),
        ArrayGet: (values, index) => values[index],
        ReadOnlyListGet: (values, index) => values[index],
        ReadOnlyListCount: values => values.length,
        SelectIndexed: (values, select) => items(values).map(select),
        SequenceEqualInt32(left, right) {
            const first = items(left), second = items(right);
            return first.length === second.length && first.every((value, index) => value === second[index]);
        },
        SingleNode(values) {
            const nodes = items(values);
            requireValue(nodes.length === 1, 'WorkflowLayoutNodeCount', 'layout nodes');
            return nodes[0];
        },
        Range: (start, count) => Array.from({ length: count }, (_, index) => start + index),
        Zip(first, second, select) {
            const right = items(second);
            return items(first).slice(0, right.length).map((value, index) => select(value, right[index]));
        },
    };
}
