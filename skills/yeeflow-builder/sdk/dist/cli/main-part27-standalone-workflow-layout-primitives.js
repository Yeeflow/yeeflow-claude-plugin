import "./main-part26-native-workflow-node-layout.js";
import { nativeListEnumerable, requireValue, NativeJsonDomObject, NativeWorkflowWrappedLevelSlot, NativeWorkflowAlignedRouteOrientation } from "./main-part0.js";


// dist/runtime/standalone-workflow-layout-primitives.js
var items = function(source3) {
  return [...nativeListEnumerable(source3)];
};
var identity = function(value) {
  return value;
};
function compare(left, right) {
  if (left === right || Number.isNaN(left) && Number.isNaN(right))
    return 0;
  if (left === null || Number.isNaN(left))
    return -1;
  if (right === null || Number.isNaN(right))
    return 1;
  return left < right ? -1 : 1;
}
var Ordered = class {
  source;
  rules;
  NativeOrderedEnumerable = true;
  constructor(source3, rules) {
    this.source = source3;
    this.rules = rules;
  }
  *[Symbol.iterator]() {
    var _this = this;
    const keyed = items(this.source).map(function(value) {
      return { value, keys: _this.rules.map(function(rule2) {
        return rule2.key(value);
      }) };
    });
    keyed.sort(function(left, right) {
      for (const [index, rule2] of _this.rules.entries()) {
        const order = compare(left.keys[index], right.keys[index]);
        if (order)
          return rule2.descending ? -order : order;
      }
      return 0;
    });
    for (const entry of keyed)
      yield entry.value;
  }
};
function dictionary2(fallback, entries = [], keyOf = identity) {
  const values = /* @__PURE__ */ new Map();
  const result = {
    get Count() {
      return values.size;
    },
    get Keys() {
      return [...values.values()].map(function([key]) {
        return key;
      });
    },
    get Values() {
      return [...values.values()].map(function([, value]) {
        return value;
      });
    },
    [Symbol.iterator]: function() {
      return values.values();
    },
    Get(key) {
      const entry = values.get(keyOf(key));
      requireValue(entry, "WorkflowLayoutKeyMissing", "layout dictionary");
      return entry[1];
    },
    Set: function(key, value) {
      values.set(keyOf(key), [key, value]);
    },
    Add(key, value) {
      requireValue(!result.ContainsKey(key), "WorkflowLayoutDuplicateKey", "layout dictionary");
      result.Set(key, value);
    },
    ContainsKey: function(key) {
      return values.has(keyOf(key));
    },
    Remove: function(key) {
      return values.delete(keyOf(key));
    },
    TryGetValue(key) {
      const entry = values.get(keyOf(key));
      return { found: entry !== void 0, value: entry ? entry[1] : fallback };
    },
    GetValueOrDefault(key, defaultValue2 = fallback) {
      const entry = values.get(keyOf(key));
      return entry ? entry[1] : defaultValue2;
    }
  };
  for (const [key, value] of entries)
    result.Add(key, value);
  return result;
}
function set(source3, keyOf = identity) {
  const values = new Map([...source3 ?? []].map(function(value) {
    return [keyOf(value), value];
  }));
  return {
    get Count() {
      return values.size;
    },
    [Symbol.iterator]: function() {
      return values.values();
    },
    Contains: function(value) {
      return values.has(keyOf(value));
    },
    Add(value) {
      const key = keyOf(value);
      if (values.has(key))
        return false;
      values.set(key, value);
      return true;
    },
    Remove: function(value) {
      return values.delete(keyOf(value));
    },
    UnionWith(source4) {
      for (const value of nativeListEnumerable(source4))
        this.Add(value);
    }
  };
}
function type(name, is) {
  return {
    name,
    is: function(value) {
      return is(value);
    },
    serialize: function(value) {
      return JSON.stringify(value);
    },
    deserialize: function(json25) {
      const value = JSON.parse(json25);
      return is(value) ? value : null;
    }
  };
}
var numberType = type("Double", function(value) {
  return typeof value === "number";
});
var types = {
  Int32: type("Int32", Number.isInteger),
  Double: numberType,
  Boolean: type("Boolean", function(value) {
    return typeof value === "boolean";
  }),
  Node: type("JsonObject", function(value) {
    return value instanceof NativeJsonDomObject;
  }),
  NodeArray: type("JsonObject[]", Array.isArray),
  NodeList: type("List<JsonObject>", Array.isArray),
  StringArray: type("String[]", Array.isArray),
  StringList: type("List<String>", Array.isArray),
  WrappedLevelSlot: type("WrappedLevelSlot", function(value) {
    return value instanceof NativeWorkflowWrappedLevelSlot;
  })
};
function defaultValue(descriptor) {
  const value = descriptor.name === "Double" || descriptor.name === "Int32" ? 0 : descriptor.name === "Boolean" ? false : null;
  return value;
}
function toDictionary(source3, key, value, descriptor) {
  return dictionary2(defaultValue(descriptor), items(source3).map(function(item) {
    return [key(item), value(item)];
  }));
}
function groupBy(source3, key) {
  const groups = /* @__PURE__ */ new Map();
  for (const value of nativeListEnumerable(source3)) {
    const groupId = key(value), group = groups.get(groupId);
    if (group)
      group.push(value);
    else
      groups.set(groupId, Object.assign([value], { Key: groupId }));
  }
  return [...groups.values()];
}
var distinct = function(source3) {
  return new Set(nativeListEnumerable(source3));
};
var defaultIfEmpty = function(source3, fallback = 0) {
  const values = items(source3);
  return values.length ? values : [fallback];
};
var sum = function(source3, select) {
  return items(source3).reduce(function(total, value) {
    return total + select(value);
  }, 0);
};
var except = function(source3, excluded) {
  const seen = distinct(excluded);
  return [...distinct(source3)].filter(function(value) {
    return !seen.has(value);
  });
};
function extremum(source3, select, combine) {
  return items(source3).map(select).reduce(function(left, right) {
    return combine(left, right);
  });
}
function standaloneWorkflowLayoutPrimitives(hashContext) {
  return {
    HashContext: hashContext,
    Types: types,
    StringType: type("String", function(value) {
      return typeof value === "string";
    }),
    ToOrdinalDictionary: toDictionary,
    ToInt32Dictionary: toDictionary,
    CreateOrdinalDictionary: function(descriptor, entries) {
      return dictionary2(defaultValue(descriptor), entries ?? []);
    },
    CreateInt32Dictionary: function(descriptor, entries) {
      return dictionary2(defaultValue(descriptor), entries ?? []);
    },
    CreateNodeDictionary: function(descriptor) {
      return dictionary2(defaultValue(descriptor));
    },
    CreateStringPairDictionary: function(descriptor) {
      return dictionary2(defaultValue(descriptor), [], JSON.stringify);
    },
    CloneInt32OrdinalDictionary: function(values) {
      return dictionary2(0, values);
    },
    CloneElementReferencesOrdinal: function(values) {
      return dictionary2(null, [...values ?? []].map(function([key, value]) {
        requireValue(value, "WorkflowLayoutReferenceMissing", key);
        return [key, value];
      }));
    },
    AsContextElementReferences: function(values) {
      return new Map([...values].map(function([key, value]) {
        return [key, value];
      }));
    },
    AsOrdinalStringReadonlyMap: function(values) {
      return new Map([...values].map(function([key, value]) {
        return [key, value];
      }));
    },
    CreateWorkflowNodeElementReference: function(Id, ResourceId, StencilId, ContainerId) {
      return { Id, ResourceId, StencilId, ContainerId };
    },
    CreateOrdinalStringSet: set,
    CreateObjectSet: set,
    CreateInt32Set: set,
    CreateDoublePairSet: function() {
      return set(void 0, JSON.stringify);
    },
    CreateStringQueue(source3) {
      const values = [...source3 ?? []];
      let head = 0;
      return {
        get Count() {
          return values.length - head;
        },
        Enqueue: function(value) {
          values.push(value);
        },
        Dequeue() {
          requireValue(head < values.length, "WorkflowLayoutQueueEmpty", "layout queue");
          return values[head++];
        },
        TryDequeue: function() {
          return head < values.length ? { found: true, value: values[head++] } : { found: false, value: null };
        }
      };
    },
    OrderBy: function(source3, key, _, descending) {
      return new Ordered(source3, [{ key, descending }]);
    },
    ThenBy(source3, key, _, descending) {
      requireValue(source3 instanceof Ordered, "WorkflowLayoutOrderMissing", "layout ordering");
      return new Ordered(source3.source, [...source3.rules, { key, descending }]);
    },
    GroupByInt32: groupBy,
    GroupByString: groupBy,
    First(source3, predicate = function() {
      return true;
    }) {
      for (const value of nativeListEnumerable(source3))
        if (predicate(value))
          return value;
      throw new Error("Workflow layout expected an element.");
    },
    FirstOrDefault(source3, fallback, predicate = function() {
      return true;
    }) {
      for (const value of nativeListEnumerable(source3))
        if (predicate(value))
          return value;
      return fallback;
    },
    Count: function(source3, predicate) {
      return items(source3).filter(predicate).length;
    },
    CountAll: function(source3) {
      return items(source3).length;
    },
    DistinctByOrdinalString: function(source3, key) {
      return groupBy(source3, key).map(function(group) {
        return group[0];
      });
    },
    DistinctOrdinalString: function(source3) {
      return [...distinct(source3)].map(function(value) {
        return value;
      });
    },
    DistinctInt32: distinct,
    DistinctDouble: distinct,
    ContainsNode: function(source3, value) {
      return items(source3).includes(value);
    },
    ContainsOrdinalString: function(source3, value) {
      return items(source3).includes(value);
    },
    DefaultIfEmptyInt32: defaultIfEmpty,
    DefaultIfEmptyInt32Value: defaultIfEmpty,
    DefaultIfEmptyDouble: defaultIfEmpty,
    ExceptNodes: except,
    ExceptGatewayRegions: except,
    MaxInt32: function(source3, select) {
      return extremum(source3, select, Math.max);
    },
    MaxDouble: function(source3, select) {
      return extremum(source3, select, Math.max);
    },
    MinDouble: function(source3, select) {
      return extremum(source3, select, Math.min);
    },
    MinInt32: function(source3, select) {
      return extremum(source3, select, Math.min);
    },
    MinOrdinalString: function(values) {
      return items(values).filter(function(value) {
        return value !== null;
      }).sort(compare)[0] ?? null;
    },
    SumDouble: sum,
    SumInt32: sum,
    AverageDouble(source3, select) {
      const values = items(source3);
      return sum(values, select) / values.length;
    },
    AddInt32Unchecked: function(left, right) {
      return left + right | 0;
    },
    SubtractInt32Unchecked: function(left, right) {
      return left - right | 0;
    },
    MultiplyInt32Unchecked: Math.imul,
    DivideInt32: function(left, right) {
      return Math.trunc(left / right);
    },
    RoundDoubleToInt32: function(value) {
      return value - Math.floor(value) === 0.5 ? Math.round(value / 2) * 2 : Math.round(value);
    },
    CompareDouble: compare,
    SignDouble: Math.sign,
    FormatInt32CurrentCulture: String,
    GetAlignedRouteOrientations: function() {
      return [NativeWorkflowAlignedRouteOrientation.Horizontal, NativeWorkflowAlignedRouteOrientation.Vertical];
    },
    Int64ToDouble: Number,
    DecimalToDouble: function(value) {
      return Number(value.coefficient) * 10 ** -value.scale * (value.negative ? -1 : 1);
    },
    Skip: function(values, count) {
      return items(values).slice(Math.max(count, 0));
    },
    Take: function(values, count) {
      return items(values).slice(0, Math.max(count, 0));
    },
    SkipLast: function(values, count) {
      return count > 0 ? items(values).slice(0, -count) : items(values);
    },
    LastOrDefaultString: function(values) {
      return items(values).at(-1) ?? null;
    },
    ArrayFindIndexDouble: function(values, predicate) {
      return values.findIndex(predicate);
    },
    ArrayGet: function(values, index) {
      return values[index];
    },
    ReadOnlyListGet: function(values, index) {
      return values[index];
    },
    ReadOnlyListCount: function(values) {
      return values.length;
    },
    SelectIndexed: function(values, select) {
      return items(values).map(select);
    },
    SequenceEqualInt32(left, right) {
      const first = items(left), second = items(right);
      return first.length === second.length && first.every(function(value, index) {
        return value === second[index];
      });
    },
    SingleNode(values) {
      const nodes = items(values);
      requireValue(nodes.length === 1, "WorkflowLayoutNodeCount", "layout nodes");
      return nodes[0];
    },
    Range: function(start, count) {
      return Array.from({ length: count }, function(_, index) {
        return start + index;
      });
    },
    Zip(first, second, select) {
      const right = items(second);
      return items(first).slice(0, right.length).map(function(value, index) {
        return select(value, right[index]);
      });
    }
  };
}
export { standaloneWorkflowLayoutPrimitives };
