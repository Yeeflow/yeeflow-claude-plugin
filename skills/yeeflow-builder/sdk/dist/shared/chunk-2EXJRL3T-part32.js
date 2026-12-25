import "./chunk-2EXJRL3T-part31.js";
import { NativeJsonValueError, ordinalIgnoreCaseKey, nativeJsonRethrowableExceptionSource, scanNativeJson, validateNativeJsonText, NativeJsonParseError, nativeJsonPosition, serializeNativeJsonString, nativeJsonRawStringsEqual, assertJson, parseProviderJson, isBuilderWhitespace, trimBuilderWhitespace, text, requireValue, ProtocolError, object, deepFreeze, exact, int64, canonicalJson, sha256, WORKFLOW_BUILDER_PHASES, isFieldWriteAcknowledgement, parseNativeJson } from "./chunk-2EXJRL3T-part27.js";
import { NativeJsonDecimalValue, NativeJsonElement, NativeJsonDateTimeOffsetValue, requireFixedResources, requireFixedResource, validateResourceContents, assertResourceReleaseIdentity, contentDigest, normalizedScopes, scopeAllows } from "./chunk-2EXJRL3T-part28.js";
import { resolveNativeJsonSerializerPolicy, serializeNativeJson, NativeJsonSerializerError, compareNativeJsonDecimal, tryGetNativeJsonElementDecimal, tryGetNativeJsonElementDateTimeOffset, deserializeNativeJson, hasNativeFormText, trimNativeFormText, FormMutationError, requireFormMutation, canonicalFormControlType, validateCompactWorkflowForm, validateWorkflowVariables, evaluateWorkflowNodeFinalStages, prepareWorkflowTerminalGraph } from "./chunk-2EXJRL3T-part31.js";
import { nativeJsonNodeDeepEquals, cloneNativeJsonNode, nativeNodeObject, writeNativeJsonNode, normalizeNewFormDefinition, validateFormControlStructure, checkAppExecutionTarget } from "./chunk-2EXJRL3T-part30.js";
import { compileJsonSchema, compileNativeJsonSchema } from "./chunk-2EXJRL3T-part29.js";


// dist/core/native-json-dom-collections.js
var NativeJsonDomDependencyError = class extends Error {
  api;
  constructor(api) {
    super("Original Source implementation is required for ".concat(api, "."));
    this.api = api;
  }
};
var NativeJsonDomCollection = class {
  items;
  sourceCount;
  constructor(items, sourceCount) {
    this.items = items;
    this.sourceCount = sourceCount;
  }
  get count() {
    const count2 = this.sourceCount();
    domInt32(count2);
    return count2;
  }
  [Symbol.iterator]() {
    return this.items[Symbol.iterator]();
  }
};
function domFailure(type2, message, parameterName) {
  throw new NativeJsonValueError(type2, message, void 0, parameterName);
}
function domNull(value, parameter) {
  if (value === null || value === void 0)
    domFailure("ArgumentNullException", "Value cannot be null. (Parameter '".concat(parameter, "')"), parameter);
}
function domInt32(value) {
  if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647)
    throw new TypeError("A code-side CLR Int32 value is required.");
}
function versionFailure(ordered = false) {
  return domFailure("InvalidOperationException", ordered ? "Collection was modified after the enumerator was instantiated." : "Collection was modified; enumeration operation may not execute.");
}
function orderedIndex(index2, count2, insert = false) {
  domInt32(index2);
  if (index2 < 0 || (insert ? index2 > count2 : index2 >= count2))
    domFailure("ArgumentOutOfRangeException", "Specified argument was out of the range of valid values. (Parameter 'index')", "index");
}
function listIndex(index2, count2, insert = false) {
  domInt32(index2);
  if (index2 < 0 || (insert ? index2 > count2 : index2 >= count2))
    domFailure("ArgumentOutOfRangeException", (insert ? "Index must be within the bounds of the List." : "Index was out of range. Must be non-negative and less than the size of the collection.") + " (Parameter 'index')", "index");
}
function domNonNegative(value, parameter) {
  domInt32(value);
  if (value < 0)
    domFailure("ArgumentOutOfRangeException", "Non-negative number required. (Parameter '".concat(parameter, "')"), parameter);
}
function domNodeNonNegative(value, parameter) {
  domInt32(value);
  if (value < 0)
    domFailure("ArgumentOutOfRangeException", "{0} ('{1}') must be a non-negative value. (Parameter '".concat(parameter, "')"), parameter);
}
function domOrderedNonNegative(value, parameter) {
  domInt32(value);
  if (value < 0)
    domFailure("ArgumentOutOfRangeException", "".concat(parameter, " ('").concat(value, "') must be a non-negative value. (Parameter '").concat(parameter, "')\nActual value was ").concat(value, "."), parameter);
}
function domIterator(enumerator) {
  return { next: function() {
    return enumerator.moveNext() ? { done: false, value: enumerator.current } : { done: true, value: void 0 };
  }, [Symbol.iterator]() {
    return this;
  } };
}
var primes = [3, 7, 11, 17, 23, 29, 37, 47, 59, 71, 89, 107, 131, 163, 197, 239, 293, 353, 431, 521, 631, 761, 919, 1103, 1327, 1597, 1931, 2333, 2801, 3371, 4049, 4861, 5839, 7013, 8419, 10103, 12143, 14591, 17519, 21023, 25229, 30293, 36353, 43627, 52361, 62851, 75431, 90523, 108631, 130363, 156437, 187751, 225307, 270371, 324449, 389357, 467237, 560689, 672827, 807403, 968897, 1162687, 1395263, 1674319, 2009191, 2411033, 2893249, 3471899, 4166287, 4999559, 5999471, 7199369];
function prime(minimum) {
  for (const value of primes)
    if (value >= minimum)
      return value;
  for (let candidate2 = minimum | 1; candidate2 < 2147483647; candidate2 += 2) {
    let isPrime = true;
    for (let divisor = 3, limit = Math.floor(Math.sqrt(candidate2)); divisor <= limit; divisor += 2)
      if (candidate2 % divisor === 0) {
        isPrime = false;
        break;
      }
    if (isPrime && (candidate2 - 1) % 101 !== 0)
      return candidate2;
  }
  return minimum;
}
function nativeJsonDomStringHash(text36, seed) {
  if (typeof seed !== "bigint" || seed < 0n || seed > 0xffffffffffffffffn)
    throw new TypeError("The actual SourceHost CLR UInt64 Marvin.DefaultSeed is required.");
  let p0 = Number(seed & 0xffffffffn), p1 = Number(seed >> 32n & 0xffffffffn);
  const rotate2 = function(value, shift) {
    return (value << shift | value >>> 32 - shift) >>> 0;
  };
  const block = function() {
    p1 = (p1 ^ p0) >>> 0;
    p0 = rotate2(p0, 20);
    p0 = p0 + p1 >>> 0;
    p1 = rotate2(p1, 9);
    p1 = (p1 ^ p0) >>> 0;
    p0 = rotate2(p0, 27);
    p0 = p0 + p1 >>> 0;
    p1 = rotate2(p1, 19);
  };
  let at6 = 0;
  for (; at6 + 1 < text36.length; at6 += 2) {
    p0 = p0 + (text36.charCodeAt(at6) | text36.charCodeAt(at6 + 1) << 16) >>> 0;
    block();
  }
  p0 = p0 + (at6 < text36.length ? 8388608 | text36.charCodeAt(at6) : 128) >>> 0;
  block();
  block();
  return p0 ^ p1;
}
var NativeJsonDomOrdinalIgnoreCaseContext = class {
  #uppercase;
  #equals;
  constructor(uppercase, equals) {
    if (typeof uppercase !== "function" || typeof equals !== "function")
      throw new TypeError("Actual SourceHost CLR ordinal callbacks are required.");
    this.#uppercase = uppercase;
    this.#equals = equals;
  }
  uppercase(text36) {
    return this.#uppercase(text36);
  }
  equals(left, right) {
    return this.#equals(left, right);
  }
};
function ascii2(text36) {
  for (let at6 = 0; at6 < text36.length; at6++)
    if (text36.charCodeAt(at6) > 127)
      return false;
  return true;
}
var NativeJsonDomHashContext = class {
  ordinalIgnoreCase;
  #seed;
  constructor(seed, ordinalIgnoreCase) {
    this.ordinalIgnoreCase = ordinalIgnoreCase;
    if (typeof seed !== "bigint" || seed < 0n || seed > 0xffffffffffffffffn)
      throw new TypeError("The actual SourceHost CLR UInt64 Marvin.DefaultSeed is required.");
    this.#seed = seed;
    if (ordinalIgnoreCase !== void 0 && !(ordinalIgnoreCase instanceof NativeJsonDomOrdinalIgnoreCaseContext))
      throw new TypeError("An actual SourceHost nominal CLR ordinal context is required.");
  }
  uppercase(text36) {
    if (ascii2(text36))
      return ordinalIgnoreCaseKey(text36);
    if (this.ordinalIgnoreCase === void 0)
      throw new NativeJsonDomDependencyError("SourceHost Globalization.Ordinal.ToUpperOrdinal Unicode context");
    const result2 = this.ordinalIgnoreCase.uppercase(text36);
    if (typeof result2 !== "string" || result2.length !== text36.length)
      throw new TypeError("Actual CLR ordinal uppercase must preserve UTF16 length.");
    return result2;
  }
  hash(text36, caseInsensitive) {
    return nativeJsonDomStringHash(caseInsensitive ? this.uppercase(text36) : text36, this.#seed);
  }
  keysEqual(left, right, caseInsensitive) {
    if (!caseInsensitive)
      return left === right;
    if (ascii2(left) && ascii2(right))
      return ordinalIgnoreCaseKey(left) === ordinalIgnoreCaseKey(right);
    if (this.ordinalIgnoreCase === void 0)
      throw new NativeJsonDomDependencyError("SourceHost StringComparer.OrdinalIgnoreCase Unicode context");
    const equal8 = this.ordinalIgnoreCase.equals(left, right);
    if (typeof equal8 !== "boolean")
      throw new TypeError("An actual CLR OrdinalIgnoreCase Boolean result is required.");
    return equal8;
  }
};
var NativeJsonDomOrderedDictionary = class {
  defaultValue;
  hashContext;
  caseInsensitive;
  #entries = [];
  #buckets = [];
  #count = 0;
  #version = 0;
  #keysEqual;
  constructor(defaultValue2, hashContext, caseInsensitive = false, capacity = 0) {
    this.defaultValue = defaultValue2;
    this.hashContext = hashContext;
    this.caseInsensitive = caseInsensitive;
    if (!(hashContext instanceof NativeJsonDomHashContext))
      throw new TypeError("The actual SourceHost NativeJsonDomHashContext is required; no fallback seed is used.");
    domOrderedNonNegative(capacity, "capacity");
    this.#keysEqual = function(left, right) {
      return hashContext.keysEqual(left, right, caseInsensitive);
    };
    if (capacity > 0)
      this.#resize(prime(capacity));
  }
  get count() {
    return this.#count;
  }
  get capacity() {
    return this.#entries.length;
  }
  #keyCheck(key2) {
    domNull(key2, "key");
    if (typeof key2 !== "string")
      throw new TypeError("A code-side CLR String key is required.");
  }
  #find(key2) {
    this.#keyCheck(key2);
    const hash = this.hashContext.hash(key2, this.caseInsensitive) >>> 0;
    if (!this.#buckets.length)
      return { index: -1, hash };
    let index2 = this.#buckets[hash % this.#buckets.length] - 1, collisions = 0;
    while (index2 >= 0 && index2 < this.#entries.length) {
      const entry = this.#entries[index2];
      if (entry.hash === hash && this.#keysEqual(entry.key, key2))
        return { index: index2, hash };
      index2 = entry.next;
      if (++collisions > this.#entries.length)
        domFailure("InvalidOperationException", "Operations that change non-concurrent collections must have exclusive access. A concurrent update was performed on this collection and corrupted its state. The collection's state is no longer correct.");
    }
    return { index: -1, hash };
  }
  indexOf(key2) {
    return this.#find(key2).index;
  }
  tryGetValue(key2) {
    const index2 = this.indexOf(key2);
    return { found: index2 >= 0, value: index2 < 0 ? this.defaultValue : this.#entries[index2].value, index: index2 };
  }
  getAt(index2) {
    orderedIndex(index2, this.#count);
    const entry = this.#entries[index2];
    return [entry.key, entry.value];
  }
  #push(entry, index2) {
    const bucket = entry.hash % this.#buckets.length;
    entry.next = this.#buckets[bucket] - 1;
    this.#buckets[bucket] = index2 + 1;
  }
  #resize(capacity) {
    const entries2 = new Array(capacity), buckets = new Array(capacity).fill(0);
    for (let index2 = 0; index2 < this.#count; index2++)
      entries2[index2] = { ...this.#entries[index2] };
    this.#buckets = buckets;
    for (let index2 = 0; index2 < this.#count; index2++)
      this.#push(entries2[index2], index2);
    this.#entries = entries2;
  }
  #repair(index2, shift, remove2 = false) {
    const entry = this.#entries[index2], bucket = entry.hash % this.#buckets.length;
    if (this.#buckets[bucket] === index2 + 1) {
      this.#buckets[bucket] = remove2 ? entry.next + 1 : this.#buckets[bucket] + shift;
      return;
    }
    let previous = this.#buckets[bucket] - 1, collisions = 0;
    while (true) {
      const item3 = this.#entries[previous];
      if (item3.next === index2) {
        item3.next = remove2 ? entry.next : item3.next + shift;
        return;
      }
      previous = item3.next;
      if (++collisions > this.#entries.length)
        domFailure("InvalidOperationException", "Operations that change non-concurrent collections must have exclusive access.");
    }
  }
  #insert(index2, key2, value, behavior) {
    const found = this.#find(key2);
    if (found.index >= 0) {
      if (behavior === "throw")
        domFailure("ArgumentException", "An item with the same key has already been added. Key: ".concat(key2, " (Parameter 'key')"), "key");
      return { added: false, index: found.index };
    }
    if (index2 < 0)
      index2 = this.#count;
    if (!this.#buckets.length)
      this.#resize(prime(0));
    if (this.#count === this.capacity)
      this.#resize(this.capacity * 2 > 2147483587 && this.capacity < 2147483587 ? 2147483587 : prime(this.capacity * 2));
    for (let at6 = this.#count - 1; at6 >= index2; at6--) {
      this.#entries[at6 + 1] = { ...this.#entries[at6] };
      this.#repair(at6, 1);
    }
    const entry = { key: key2, value, hash: found.hash, next: -1 };
    this.#entries[index2] = entry;
    this.#push(entry, index2);
    this.#count++;
    this.#version++;
    return { added: true, index: index2 };
  }
  add(key2, value) {
    this.#insert(-1, key2, value, "throw");
  }
  tryAdd(key2, value) {
    return this.#insert(-1, key2, value, "skip");
  }
  insert(index2, key2, value) {
    orderedIndex(index2, this.#count, true);
    this.#insert(index2, key2, value, "throw");
  }
  setAt(index2, value) {
    orderedIndex(index2, this.#count);
    this.#entries[index2].value = value;
  }
  setPairAt(index2, key2, value) {
    orderedIndex(index2, this.#count);
    this.#keyCheck(key2);
    const entry = this.#entries[index2];
    if (this.#keysEqual(entry.key, key2)) {
      entry.value = value;
      return;
    }
    const found = this.#find(key2);
    if (found.index >= 0)
      domFailure("ArgumentException", "An item with the same key has already been added. Key: ".concat(key2, " (Parameter 'key')"), "key");
    this.#repair(index2, 0, true);
    entry.hash = found.hash;
    entry.key = key2;
    entry.value = value;
    this.#push(entry, index2);
    this.#version++;
  }
  removeAt(index2) {
    orderedIndex(index2, this.#count);
    this.#repair(index2, 0, true);
    for (let at6 = index2 + 1; at6 < this.#count; at6++) {
      this.#entries[at6 - 1] = { ...this.#entries[at6] };
      this.#repair(at6, -1);
    }
    this.#entries[--this.#count] = void 0;
    this.#version++;
  }
  remove(key2) {
    const item3 = this.tryGetValue(key2);
    if (item3.found)
      this.removeAt(item3.index);
    return { removed: item3.found, value: item3.value };
  }
  clear() {
    if (this.#count) {
      this.#buckets.fill(0);
      this.#entries.fill(void 0, 0, this.#count);
      this.#count = 0;
      this.#version++;
    }
  }
  copyTo(array11, index2) {
    domNull(array11, "array");
    domOrderedNonNegative(index2, "arrayIndex");
    if (array11.length - index2 < this.#count)
      domFailure("ArgumentException", "Destination array is not long enough to copy all the items in the collection. Check array index and length.");
    for (let at6 = 0; at6 < this.#count; at6++)
      array11[index2++] = this.getAt(at6);
  }
  getEnumerator() {
    const dictionary2 = this, version = this.#version;
    let index2 = 0, current = [null, this.defaultValue];
    const check = function() {
      if (version !== dictionary2.#version)
        versionFailure(true);
    };
    return {
      moveNext() {
        check();
        if (index2 < dictionary2.#count) {
          current = dictionary2.getAt(index2++);
          return true;
        }
        current = [null, dictionary2.defaultValue];
        return false;
      },
      get current() {
        return current;
      },
      get checkedCurrent() {
        return current;
      },
      reset() {
        check();
        index2 = 0;
        current = [null, dictionary2.defaultValue];
      },
      dispose() {
      }
    };
  }
  entries() {
    return domIterator(this.getEnumerator());
  }
};
var NativeJsonDomList = class {
  defaultValue;
  #items = [];
  #size = 0;
  #version = 0;
  constructor(defaultValue2, items, capacity = 0) {
    this.defaultValue = defaultValue2;
    domNonNegative(capacity, "capacity");
    if (items !== void 0) {
      this.#items = [...items];
      this.#size = items.length;
    } else
      this.#items = new Array(capacity).fill(defaultValue2);
  }
  get count() {
    return this.#size;
  }
  #grow(minimum) {
    let capacity = this.#items.length ? this.#items.length * 2 : 4;
    if (capacity > 2147483591)
      capacity = 2147483591;
    if (capacity < minimum)
      capacity = minimum;
    while (this.#items.length < capacity)
      this.#items.push(this.defaultValue);
  }
  get(index2) {
    listIndex(index2, this.#size);
    return this.#items[index2];
  }
  set(index2, value) {
    listIndex(index2, this.#size);
    this.#items[index2] = value;
    this.#version++;
  }
  add(value) {
    this.#version++;
    if (this.#size === this.#items.length)
      this.#grow(this.#size + 1);
    this.#items[this.#size++] = value;
  }
  insert(index2, value) {
    listIndex(index2, this.#size, true);
    if (this.#size === this.#items.length)
      this.#grow(this.#size + 1);
    for (let at6 = this.#size; at6 > index2; at6--)
      this.#items[at6] = this.#items[at6 - 1];
    this.#items[index2] = value;
    this.#size++;
    this.#version++;
  }
  indexOf(value) {
    for (let at6 = 0; at6 < this.#size; at6++)
      if (this.#items[at6] === value)
        return at6;
    return -1;
  }
  remove(value) {
    const index2 = this.indexOf(value);
    if (index2 < 0)
      return false;
    this.removeAt(index2);
    return true;
  }
  removeAt(index2) {
    listIndex(index2, this.#size);
    this.#size--;
    for (let at6 = index2; at6 < this.#size; at6++)
      this.#items[at6] = this.#items[at6 + 1];
    this.#items[this.#size] = this.defaultValue;
    this.#version++;
  }
  removeAll(match) {
    domNull(match, "match");
    let free = 0;
    while (free < this.#size && !match(this.#items[free]))
      free++;
    if (free >= this.#size)
      return 0;
    let current = free + 1;
    while (current < this.#size) {
      while (current < this.#size && match(this.#items[current]))
        current++;
      if (current < this.#size)
        this.#items[free++] = this.#items[current++];
    }
    for (let at6 = free; at6 < this.#size; at6++)
      this.#items[at6] = this.defaultValue;
    const removed = this.#size - free;
    this.#size = free;
    this.#version++;
    return removed;
  }
  removeRange(index2, count2) {
    domNonNegative(index2, "index");
    domNonNegative(count2, "count");
    if (this.#size - index2 < count2)
      domFailure("ArgumentException", "Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.");
    if (!count2)
      return;
    this.#size -= count2;
    for (let at6 = index2; at6 < this.#size; at6++)
      this.#items[at6] = this.#items[at6 + count2];
    this.#version++;
    for (let at6 = this.#size; at6 < this.#size + count2; at6++)
      this.#items[at6] = this.defaultValue;
  }
  clear() {
    this.#version++;
    this.#items.fill(this.defaultValue, 0, this.#size);
    this.#size = 0;
  }
  copyTo(array11, index2) {
    domNull(array11, "destinationArray");
    domInt32(index2);
    if (index2 < 0)
      domFailure("ArgumentOutOfRangeException", "destinationIndex ('".concat(index2, "') must be greater than or equal to '0'. (Parameter 'destinationIndex')\nActual value was ").concat(index2, "."), "destinationIndex");
    if (index2 + this.#size > array11.length)
      domFailure("ArgumentException", "Destination array was not long enough. Check the destination index, length, and the array's lower bounds. (Parameter 'destinationArray')", "destinationArray");
    for (let at6 = 0; at6 < this.#size; at6++)
      array11[index2++] = this.#items[at6];
  }
  toArray() {
    return this.#items.slice(0, this.#size);
  }
  getEnumerator() {
    const list5 = this, version = this.#version;
    let index2 = 0, current = this.defaultValue;
    const check = function() {
      if (version !== list5.#version)
        versionFailure();
    };
    return {
      moveNext() {
        check();
        if (index2 < list5.#size) {
          current = list5.#items[index2++];
          return true;
        }
        index2 = list5.#size + 1;
        current = list5.defaultValue;
        return false;
      },
      get current() {
        return current;
      },
      get checkedCurrent() {
        if (index2 === 0 || index2 === list5.#size + 1)
          domFailure("InvalidOperationException", "Enumeration has either not started or has already finished.");
        return current;
      },
      reset() {
        check();
        index2 = 0;
        current = list5.defaultValue;
      },
      dispose() {
      }
    };
  }
  values() {
    return domIterator(this.getEnumerator());
  }
};

// dist/core/native-json-dom.js
function dependency(api) {
  throw new NativeJsonDomDependencyError(api);
}
function wrong(type2) {
  return domFailure("InvalidOperationException", "The node must be of type '".concat(type2, "'."));
}
function nodeOptions(options) {
  if (options === void 0)
    return void 0;
  if (!options || Reflect.ownKeys(options).some(function(name) {
    return name !== "propertyNameCaseInsensitive";
  }) || typeof options.propertyNameCaseInsensitive !== "boolean")
    throw new TypeError("Original JsonNodeOptions metadata is required.");
  return Object.freeze({ ...options });
}
function nodeInput(node2) {
  if (node2 !== null && !(node2 instanceof NativeJsonDomNode))
    throw new TypeError("A NativeJsonDomNode or CLR null is required.");
}
function propertyName(name) {
  domNull(name, "propertyName");
  if (typeof name !== "string")
    throw new TypeError("A code-side CLR String propertyName is required.");
}
var pathSpecialCharacters2 = /* @__PURE__ */ new Set([8, 9, 10, 12, 13, 32, 34, 39, 40, 41, 46, 47, 91, 92, 93, 133, 8232, 8233]);
function pathProperty(name) {
  for (let at6 = 0; at6 < name.length; at6++)
    if (pathSpecialCharacters2.has(name.charCodeAt(at6)))
      return "['".concat(name, "']");
  return "." + name;
}
var primitiveKinds = Object.freeze({
  "System.String": "String",
  "System.Char": "String",
  "System.Boolean": "Undefined",
  "System.SByte": "Number",
  "System.Byte": "Number",
  "System.Int16": "Number",
  "System.UInt16": "Number",
  "System.Int32": "Number",
  "System.UInt32": "Number",
  "System.Int64": "Number",
  "System.UInt64": "Number",
  "System.Single": "Number",
  "System.Double": "Number",
  "System.Decimal": "Number",
  "System.DateTime": "String",
  "System.DateTimeOffset": "String",
  "System.TimeSpan": "String",
  "System.DateOnly": "String",
  "System.TimeOnly": "String",
  "System.Guid": "String",
  "System.Uri": "String",
  "System.Version": "String",
  "System.Half": "Number",
  "System.UInt128": "Number",
  "System.Int128": "Number"
});
var primitiveSerializerKinds = Object.freeze({
  "System.String": "string",
  "System.Char": "string",
  "System.Boolean": "boolean",
  "System.Int32": "int32",
  "System.Int64": "int64",
  "System.Double": "double",
  "System.Decimal": "decimal",
  "System.DateTimeOffset": "date-time-offset"
});
var nativeJsonDomTypes = Object.freeze({
  string: Object.freeze({ clrType: "System.String", jsonType: { kind: "string" } }),
  boolean: Object.freeze({ clrType: "System.Boolean", jsonType: { kind: "boolean" } }),
  int32: Object.freeze({ clrType: "System.Int32", jsonType: { kind: "int32" } }),
  int64: Object.freeze({ clrType: "System.Int64", jsonType: { kind: "int64" } }),
  double: Object.freeze({ clrType: "System.Double", jsonType: { kind: "double" } }),
  decimal: Object.freeze({ clrType: "System.Decimal", jsonType: { kind: "decimal" } }),
  element: Object.freeze({ clrType: "System.Text.Json.JsonElement", jsonType: { kind: "json-element" } }),
  dateTimeOffset: Object.freeze({ clrType: "System.DateTimeOffset", jsonType: { kind: "date-time-offset" } })
});
function clr(request) {
  return typeof request === "string" ? request : request.clrType;
}
function requestDescriptor(request) {
  if (typeof request !== "string")
    return request.jsonType;
  return Object.values(nativeJsonDomTypes).find(function(info) {
    return info.clrType === request;
  })?.jsonType;
}
function valueDefault(request) {
  if (typeof request !== "string" && request.nullableUnderlyingClrType !== void 0)
    return null;
  if (typeof request !== "string" && request.defaultValue !== void 0)
    return request.defaultValue;
  const type2 = clr(request);
  if (type2 === "System.Boolean")
    return false;
  if (type2 === "System.Char")
    return "\0";
  if (type2 === "System.Int64" || type2 === "System.UInt64")
    return 0n;
  if (type2 === "System.Decimal")
    return new NativeJsonDecimalValue(0n);
  if (primitiveKinds[type2] === "Number") {
    if (!["System.Int32", "System.Int16", "System.UInt16", "System.SByte", "System.Byte", "System.UInt32", "System.Double", "System.Single"].includes(type2))
      dependency("CLR default(".concat(type2, ") unique value representation"));
    return 0;
  }
  if (type2 === "System.Text.Json.JsonElement")
    return new NativeJsonElement();
  if (type2 === "System.DateTimeOffset")
    return new NativeJsonDateTimeOffsetValue(0n);
  if (primitiveKinds[type2] === "String" && !["System.String", "System.Uri", "System.Version"].includes(type2))
    dependency("CLR default(".concat(type2, ") actual nominal value"));
  if (typeof request !== "string" && request.isValueType)
    dependency("CLR default(".concat(type2, ") actual nominal value"));
  if (!["System.String", "System.Object", "System.Uri", "System.Version"].includes(type2) && (typeof request === "string" || request.isValueType === void 0))
    dependency("CLR default(".concat(type2, ") actual value/reference type metadata"));
  return null;
}
function writeContext(options) {
  if (Reflect.ownKeys(options).some(function(key2) {
    return !["encoder", "maxDepth", "indented", "serializerOptions"].includes(String(key2));
  }))
    dependency("JsonWriterOptions option");
  const policy = options.serializerOptions === void 0 ? void 0 : resolveNativeJsonSerializerPolicy(options.serializerOptions);
  const maxDepth = options.maxDepth ?? policy?.maxDepth ?? 1e3;
  if (!Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 2147483647)
    throw new TypeError("A code-side CLR non-negative Int32 MaxDepth is required.");
  return { encoder: options.encoder ?? policy?.encoder ?? "basic-latin", maxDepth: maxDepth || 1e3, indented: options.indented ?? false, serializerOptions: options.serializerOptions };
}
function startContainer(context3, depth) {
  if (depth >= context3.maxDepth)
    throw new NativeJsonValueError("InvalidOperationException", "CurrentDepth (".concat(depth, ") is equal to or larger than the maximum allowed depth of ").concat(context3.maxDepth, ". Cannot write the next JSON object or array."), nativeJsonRethrowableExceptionSource);
}
function indentJson(text36, depth, maxDepth) {
  const tokens = [];
  scanNativeJson(text36, function(token) {
    return tokens.push(token);
  }, { maxDepth });
  const stack = [];
  let result2 = "";
  const prefix4 = function() {
    const parent = stack.at(-1);
    if (parent && !parent.object) {
      if (parent.count++)
        result2 += ",";
      result2 += "\n" + "  ".repeat(depth + stack.length);
    }
  };
  for (const token of tokens) {
    if (token.type === "PropertyName") {
      const parent = stack.at(-1);
      if (parent.count++)
        result2 += ",";
      result2 += "\n" + "  ".repeat(depth + stack.length) + text36.slice(token.start, token.stringEnd) + ": ";
    } else if (token.type === "StartObject" || token.type === "StartArray") {
      prefix4();
      result2 += token.type === "StartObject" ? "{" : "[";
      stack.push({ object: token.type === "StartObject", count: 0 });
    } else if (token.type === "EndObject" || token.type === "EndArray") {
      const parent = stack.pop();
      if (parent.count)
        result2 += "\n" + "  ".repeat(depth + stack.length);
      result2 += token.type === "EndObject" ? "}" : "]";
    } else {
      prefix4();
      result2 += text36.slice(token.start, token.end);
    }
  }
  return result2;
}
function writeElement(element14, context3, depth) {
  const text36 = element14.write(context3.encoder, { maxDepth: context3.maxDepth, initialDepth: depth });
  return context3.indented ? indentJson(text36, depth, context3.maxDepth) : text36;
}
function writeChild(node2, context3, depth) {
  return node2 === null ? "null" : node2.writeCore(context3, depth);
}
var NativeJsonDomNode = class _NativeJsonDomNode {
  #parent = null;
  #options;
  #hashContext;
  constructor(options, hashContext) {
    this.#options = nodeOptions(options);
    this.#hashContext = hashContext;
    if (hashContext !== void 0 && !(hashContext instanceof NativeJsonDomHashContext))
      throw new TypeError("An actual SourceHost NativeJsonDomHashContext is required.");
  }
  get parent() {
    return this.#parent;
  }
  get options() {
    if (this.#options === void 0 && this.#parent !== null)
      this.#options = this.#parent.options;
    return this.#options;
  }
  get hashContext() {
    return this.#hashContext ?? this.#parent?.hashContext;
  }
  get root() {
    let node2 = this;
    while (node2.parent !== null)
      node2 = node2.parent;
    return node2;
  }
  get underlyingElement() {
    return void 0;
  }
  asObject() {
    return this instanceof NativeJsonDomObject ? this : wrong("JsonObject");
  }
  asArray() {
    return this instanceof NativeJsonDomArray ? this : wrong("JsonArray");
  }
  asValue() {
    return this instanceof NativeJsonDomValue ? this : wrong("JsonValue");
  }
  getValue(_request) {
    return wrong("JsonValue");
  }
  get(key2) {
    return typeof key2 === "string" ? this.asObject().get(key2) : this instanceof NativeJsonDomArray ? this.getAt(key2) : this instanceof NativeJsonDomObject ? this.getAt(key2)[1] : wrong("JsonArray, JsonObject");
  }
  set(key2, node2) {
    if (typeof key2 === "string")
      this.asObject().set(key2, node2);
    else if (this instanceof NativeJsonDomArray)
      this.setAt(key2, node2);
    else if (this instanceof NativeJsonDomObject)
      this.setAt(key2, node2);
    else
      wrong("JsonArray, JsonObject");
  }
  /** Internal original Parent setter used by materialization/detach, not a new public adoption rule. */
  setParentCore(parent) {
    this.#parent = parent;
  }
  assignParentCore(parent) {
    if (this.parent !== null)
      domFailure("InvalidOperationException", "The node already has a parent.");
    for (let ancestor = parent; ancestor !== null; ancestor = ancestor.parent)
      if (ancestor === this)
        domFailure("InvalidOperationException", "A node cycle was detected.");
    this.#parent = parent;
  }
  getPath() {
    return this.parent === null ? "$" : this.parent.pathForChildCore(this);
  }
  pathForChildCore(_child) {
    return this.getPath();
  }
  getPropertyName() {
    if (!(this.parent instanceof NativeJsonDomObject))
      domFailure("InvalidOperationException", "The node must have a parent node of type 'JsonObject'.");
    return this.parent.propertyNameCore(this);
  }
  getElementIndex() {
    if (!(this.parent instanceof NativeJsonDomArray))
      domFailure("InvalidOperationException", "The node must have a parent node of type 'JsonArray'.");
    return this.parent.indexOf(this);
  }
  replaceWith(node2) {
    if (this.parent instanceof NativeJsonDomObject)
      this.parent.set(this.getPropertyName(), node2);
    else if (this.parent instanceof NativeJsonDomArray)
      this.parent.setAt(this.getElementIndex(), node2);
  }
  replaceWithValue(value, typeInfo) {
    if (this.parent === null)
      return;
    this.replaceWith(_NativeJsonDomNode.convertFromValue(value, typeInfo));
  }
  toJsonString(options) {
    return this.write(options === void 0 ? {} : { serializerOptions: options });
  }
  toString() {
    return this.write({ indented: true });
  }
  write(options = {}) {
    return this.writeCore(writeContext(options), 0);
  }
  static deepEquals(left, right) {
    return left === null ? right === null : right === null ? false : left.deepEqualsCore(right);
  }
  static fromElement(element14, options, hashContext) {
    switch (element14.valueKind) {
      case "Null":
        return null;
      case "Object":
        return NativeJsonDomObject.fromElement(element14, options, hashContext);
      case "Array":
        return NativeJsonDomArray.fromElement(element14, options, hashContext);
      default:
        return new NativeJsonDomElementValue(element14, options, hashContext);
    }
  }
  static parse(json6, options, documentOptions = {}, hashContext) {
    domNull(json6, "json");
    if (Reflect.ownKeys(documentOptions).some(function(key2) {
      return key2 !== "maxDepth";
    }))
      dependency("JsonDocumentOptions comments/trailing commas/duplicate policy");
    return this.fromElement(new NativeJsonElement(json6, documentOptions), options, hashContext);
  }
  static convertFromValue(value, typeInfo, options, hashContext) {
    if (value === null)
      return null;
    if (value instanceof _NativeJsonDomNode)
      return value;
    if (value instanceof NativeJsonElement)
      return this.fromElement(value, options, hashContext);
    if (!typeInfo)
      dependency("JsonNode.ConvertFromValue<T> actual JsonTypeInfo<T>");
    return NativeJsonDomValue.create(value, typeInfo, options, hashContext);
  }
  static serializeToNode(value, typeInfo, hashContext) {
    domNull(typeInfo, "jsonTypeInfo");
    if (typeInfo.converterIsInternal === false)
      dependency("JsonSerializer.SerializeToNode original custom CLR converter");
    const policy = resolveNativeJsonSerializerPolicy(typeInfo.serializerOptions ?? "default");
    const raw3 = new NativeJsonElement(serializeNativeJson(value, typeInfo.jsonType, policy), { maxDepth: policy.maxDepth });
    const options = { propertyNameCaseInsensitive: policy.propertyNameCaseInsensitive };
    return this.fromElement(raw3, options, hashContext);
  }
  /** JsonNodeConverter.Read uses copied primitive payloads; WriteNode/Parse uses Element values. */
  static deserialize(json6, options, hashContext) {
    const policy = resolveNativeJsonSerializerPolicy(options ?? "default");
    const nodeOptions2 = { propertyNameCaseInsensitive: policy.propertyNameCaseInsensitive };
    validateNativeJsonText(json6);
    let firstToken, result2 = null;
    try {
      scanNativeJson(json6, function(token) {
        if (firstToken !== void 0)
          return;
        firstToken = token;
        if (token.type === "String" || token.type === "Number" || token.type === "True" || token.type === "False") {
          result2 = new NativeJsonDomJsonPrimitiveValue(new NativeJsonElement(json6.slice(token.start, token.end)), nodeOptions2, hashContext);
        }
      }, { maxDepth: policy.maxDepth });
    } catch (failure) {
      let converted;
      if (failure instanceof NativeJsonParseError) {
        converted = new NativeJsonSerializerError("JsonException", failure.message.replace(" LineNumber:", " Path: $ | LineNumber:"), "$", failure.lineNumber, failure.bytePositionInLine);
      } else if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource && (failure.exceptionType === "InvalidOperationException" || failure.exceptionType === "FormatException")) {
        const position = nativeJsonPosition(json6, firstToken.end);
        converted = new NativeJsonSerializerError("JsonException", "The JSON value could not be converted to System.Text.Json.Nodes.JsonNode. Path: $ | LineNumber: ".concat(position.lineNumber, " | BytePositionInLine: ").concat(position.bytePositionInLine, "."), "$", position.lineNumber, position.bytePositionInLine);
      } else
        throw failure;
      Object.defineProperty(converted, "innerException", { value: failure, enumerable: false });
      throw converted;
    }
    return firstToken?.type === "StartObject" || firstToken?.type === "StartArray" ? this.fromElement(new NativeJsonElement(json6, { maxDepth: policy.maxDepth }), nodeOptions2, hashContext) : result2;
  }
};
var NativeJsonDomObject = class _NativeJsonDomObject extends NativeJsonDomNode {
  #element;
  #dictionary;
  #keys;
  #values;
  constructor(properties2, options, hashContext) {
    super(options, hashContext);
    if (properties2 !== void 0) {
      const dictionary2 = this.newDictionaryCore(properties2 instanceof NativeJsonDomCollection ? properties2.count : 0);
      for (const [name, node2] of properties2) {
        nodeInput(node2);
        dictionary2.add(name, node2);
        node2?.assignParentCore(this);
      }
      this.#dictionary = dictionary2;
    }
  }
  static fromElement(element14, options, hashContext) {
    if (element14.valueKind === "Null")
      return null;
    if (element14.valueKind !== "Object")
      domFailure("InvalidOperationException", "The element must be of type 'Object'");
    const node2 = new _NativeJsonDomObject(void 0, options, hashContext);
    node2.#element = element14;
    return node2;
  }
  newDictionaryCore(capacity = 0) {
    const options = this.options, context3 = this.hashContext;
    if (context3 === void 0)
      dependency("JsonObject original SourceHost StringComparer hash context");
    return new NativeJsonDomOrderedDictionary(null, context3, options?.propertyNameCaseInsensitive ?? false, capacity);
  }
  get dictionary() {
    if (this.#dictionary !== void 0)
      return this.#dictionary;
    const dictionary2 = this.newDictionaryCore();
    if (this.#element !== void 0)
      for (const property2 of this.#element.enumerateObject()) {
        const node2 = NativeJsonDomNode.fromElement(property2.value, this.options, this.hashContext);
        node2?.setParentCore(this);
        dictionary2.add(property2.name, node2);
      }
    this.#dictionary = dictionary2;
    this.#element = void 0;
    return dictionary2;
  }
  get underlyingElement() {
    return this.#element;
  }
  get count() {
    return this.dictionary.count;
  }
  getValueKind() {
    return "Object";
  }
  get(name) {
    if (typeof name === "number")
      return this.getAt(name)[1];
    propertyName(name);
    return this.dictionary.tryGetValue(name).value;
  }
  tryGetPropertyValue(name) {
    propertyName(name);
    return this.dictionary.tryGetValue(name);
  }
  containsKey(name) {
    propertyName(name);
    return this.dictionary.indexOf(name) >= 0;
  }
  indexOf(name) {
    propertyName(name);
    return this.dictionary.indexOf(name);
  }
  getAt(index2) {
    return this.dictionary.getAt(index2);
  }
  set(name, node2) {
    if (typeof name === "number") {
      this.setAt(name, node2);
      return;
    }
    propertyName(name);
    nodeInput(node2);
    const dictionary2 = this.dictionary, added = dictionary2.tryAdd(name, node2);
    if (!added.added) {
      const existing = dictionary2.getAt(added.index)[1];
      if (node2 === existing)
        return;
      existing?.setParentCore(null);
      dictionary2.setAt(added.index, node2);
    }
    node2?.assignParentCore(this);
  }
  add(name, node2) {
    propertyName(name);
    nodeInput(node2);
    this.dictionary.add(name, node2);
    node2?.assignParentCore(this);
  }
  tryAdd(name, node2) {
    propertyName(name);
    nodeInput(node2);
    const result2 = this.dictionary.tryAdd(name, node2);
    if (result2.added)
      node2?.assignParentCore(this);
    return result2;
  }
  setAt(index2, node2) {
    nodeInput(node2);
    const dictionary2 = this.dictionary, existing = dictionary2.getAt(index2)[1];
    dictionary2.setAt(index2, node2);
    existing?.setParentCore(null);
    node2?.assignParentCore(this);
  }
  setPairAt(index2, name, node2) {
    propertyName(name);
    nodeInput(node2);
    const dictionary2 = this.dictionary, existing = dictionary2.getAt(index2)[1];
    dictionary2.setPairAt(index2, name, node2);
    existing?.setParentCore(null);
    node2?.assignParentCore(this);
  }
  insert(index2, name, node2) {
    propertyName(name);
    nodeInput(node2);
    this.dictionary.insert(index2, name, node2);
    node2?.assignParentCore(this);
  }
  remove(name) {
    propertyName(name);
    const removed = this.dictionary.remove(name);
    if (removed.removed)
      removed.value?.setParentCore(null);
    return removed.removed;
  }
  removePair(name, _node) {
    return this.remove(name);
  }
  removeAt(index2) {
    const dictionary2 = this.dictionary, node2 = dictionary2.getAt(index2)[1];
    dictionary2.removeAt(index2);
    node2?.setParentCore(null);
  }
  clear() {
    if (this.#dictionary === void 0) {
      this.#element = void 0;
      return;
    }
    for (const [, node2] of this.#dictionary.entries())
      node2?.setParentCore(null);
    this.#dictionary.clear();
  }
  containsPair(name, node2) {
    const dictionary2 = this.dictionary;
    domNull(name, "item");
    const found = dictionary2.tryGetValue(name);
    return found.found && found.value === node2;
  }
  indexOfPair(name, node2) {
    const found = this.dictionary.tryGetValue(name);
    return found.found && found.value === node2 ? found.index : -1;
  }
  copyTo(array11, index2) {
    this.dictionary.copyTo(array11, index2);
  }
  getEnumerator() {
    return this.dictionary.getEnumerator();
  }
  entries() {
    return this.dictionary.entries();
  }
  get keys() {
    const dictionary2 = this.dictionary;
    return this.#keys ??= new NativeJsonDomReadOnlyCollection(dictionary2, function(pair) {
      return pair[0];
    }, function(name) {
      return dictionary2.indexOf(name);
    });
  }
  get values() {
    return this.#values ??= new NativeJsonDomReadOnlyCollection(this.dictionary, function(pair) {
      return pair[1];
    });
  }
  [Symbol.iterator]() {
    return this.entries();
  }
  propertyNameCore(node2) {
    for (const [name, value] of this.dictionary.entries())
      if (value === node2)
        return name;
    return "";
  }
  pathForChildCore(child2) {
    for (const [name, value] of this.dictionary.entries())
      if (value === child2)
        return this.getPath() + pathProperty(name);
    return domFailure("InvalidOperationException", "Nullable object must have a value.");
  }
  deepClone() {
    if (this.#dictionary === void 0)
      return this.#element === void 0 ? new _NativeJsonDomObject(void 0, this.options, this.hashContext) : _NativeJsonDomObject.fromElement(this.#element.clone(), this.options, this.hashContext);
    const clone = new _NativeJsonDomObject(void 0, this.options, this.hashContext);
    clone.#dictionary = clone.newDictionaryCore(this.#dictionary.count);
    for (const [name, node2] of this.#dictionary.entries())
      clone.add(name, node2?.deepClone() ?? null);
    return clone;
  }
  deepEqualsCore(other) {
    if (other instanceof NativeJsonDomArray)
      return false;
    if (other instanceof NativeJsonDomValue)
      return other.deepEqualsCore(this);
    if (!(other instanceof _NativeJsonDomObject))
      return false;
    const current = this.dictionary, compared = other.dictionary;
    if (current.count !== compared.count)
      return false;
    for (const [name, node2] of current.entries()) {
      const found = compared.tryGetValue(name);
      if (!found.found || !NativeJsonDomNode.deepEquals(node2, found.value))
        return false;
    }
    return true;
  }
  writeCore(context3, depth) {
    if (this.#dictionary === void 0 && this.#element !== void 0)
      return writeElement(this.#element, context3, depth);
    startContainer(context3, depth);
    const entries2 = this.dictionary.entries(), parts2 = [];
    for (const [name, node2] of entries2)
      parts2.push(serializeNativeJsonString(name, context3.encoder) + (context3.indented ? ": " : ":") + writeChild(node2, context3, depth + 1));
    return containerText("{", "}", parts2, context3, depth);
  }
};
var NativeJsonDomReadOnlyCollection = class {
  dictionary;
  select;
  find;
  constructor(dictionary2, select, find2) {
    this.dictionary = dictionary2;
    this.select = select;
    this.find = find2;
  }
  get count() {
    return this.dictionary.count;
  }
  get isReadOnly() {
    return true;
  }
  getAt(index2) {
    return this.select(this.dictionary.getAt(index2));
  }
  indexOf(value) {
    if (this.find)
      return this.find(value);
    for (let at6 = 0; at6 < this.count; at6++)
      if (this.getAt(at6) === value)
        return at6;
    return -1;
  }
  contains(value) {
    return this.indexOf(value) >= 0;
  }
  copyTo(array11, index2) {
    domNull(array11, "array");
    domOrderedNonNegative(index2, "arrayIndex");
    if (array11.length - index2 < this.count)
      domFailure("ArgumentException", "Destination array is not long enough to copy all the items in the collection. Check array index and length. (Parameter 'array')", "array");
    for (let at6 = 0; at6 < this.count; at6++)
      array11[index2++] = this.getAt(at6);
  }
  getEnumerator() {
    const original = this.dictionary.getEnumerator(), select = this.select;
    return { moveNext: function() {
      return original.moveNext();
    }, get current() {
      return select(original.current);
    }, get checkedCurrent() {
      return select(original.checkedCurrent);
    }, reset: function() {
      return original.reset();
    }, dispose: function() {
      return original.dispose();
    } };
  }
  [Symbol.iterator]() {
    if (this.count === 0)
      return { next: function() {
        return { done: true, value: void 0 };
      }, [Symbol.iterator]() {
        return this;
      } };
    return domIterator(this.getEnumerator());
  }
  readOnly() {
    throw new NativeJsonSerializerError("NotSupportedException", "Specified method is not supported.", null, null, null);
  }
  add(_value) {
    this.readOnly();
  }
  clear() {
    this.readOnly();
  }
  remove(_value) {
    return this.readOnly();
  }
  insert(_index, _value) {
    this.readOnly();
  }
  removeAt(_index) {
    this.readOnly();
  }
  setAt(_index, _value) {
    this.readOnly();
  }
};
var NativeJsonDomArray = class _NativeJsonDomArray extends NativeJsonDomNode {
  #element;
  #list;
  constructor(items, options, hashContext) {
    super(options, hashContext);
    if (items !== void 0) {
      domNull(items, "collection");
      const list5 = new NativeJsonDomList(null, items);
      for (const node2 of list5.toArray()) {
        nodeInput(node2);
        node2?.assignParentCore(this);
      }
      this.#list = list5;
    }
  }
  static fromElement(element14, options, hashContext) {
    if (element14.valueKind === "Null")
      return null;
    if (element14.valueKind !== "Array")
      domFailure("InvalidOperationException", "The element must be of type 'Array'");
    const node2 = new _NativeJsonDomArray(void 0, options, hashContext);
    node2.#element = element14;
    return node2;
  }
  get list() {
    if (this.#list !== void 0)
      return this.#list;
    const list5 = new NativeJsonDomList(null, void 0, this.#element?.getArrayLength() ?? 0);
    if (this.#element !== void 0)
      for (const element14 of this.#element.enumerateArray()) {
        const node2 = NativeJsonDomNode.fromElement(element14, this.options, this.hashContext);
        node2?.assignParentCore(this);
        list5.add(node2);
      }
    this.#list = list5;
    this.#element = void 0;
    return list5;
  }
  get underlyingElement() {
    return this.#element;
  }
  get count() {
    return this.list.count;
  }
  getValueKind() {
    return "Array";
  }
  getAt(index2) {
    return this.list.get(index2);
  }
  setAt(index2, node2) {
    nodeInput(node2);
    node2?.assignParentCore(this);
    const list5 = this.list;
    list5.get(index2)?.setParentCore(null);
    list5.set(index2, node2);
  }
  add(node2) {
    nodeInput(node2);
    node2?.assignParentCore(this);
    this.list.add(node2);
  }
  addValue(value, typeInfo) {
    this.add(NativeJsonDomNode.convertFromValue(value, typeInfo, this.options, this.hashContext));
  }
  insert(index2, node2) {
    nodeInput(node2);
    node2?.assignParentCore(this);
    this.list.insert(index2, node2);
  }
  contains(node2) {
    return this.list.indexOf(node2) >= 0;
  }
  indexOf(node2) {
    return this.list.indexOf(node2);
  }
  remove(node2) {
    const removed = this.list.remove(node2);
    if (removed)
      node2?.setParentCore(null);
    return removed;
  }
  removeAt(index2) {
    const list5 = this.list, node2 = list5.get(index2);
    list5.removeAt(index2);
    node2?.setParentCore(null);
  }
  removeAll(match) {
    domNull(match, "match");
    return this.list.removeAll(function(node2) {
      if (!match(node2))
        return false;
      node2?.setParentCore(null);
      return true;
    });
  }
  removeRange(index2, count2) {
    domNodeNonNegative(index2, "index");
    domNodeNonNegative(count2, "count");
    const list5 = this.list;
    if (list5.count - index2 < count2)
      domFailure("ArgumentException", "Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.");
    if (count2 > 0) {
      for (let at6 = 0; at6 < count2; at6++)
        list5.get(index2 + at6)?.setParentCore(null);
      list5.removeRange(index2, count2);
    }
  }
  clear() {
    if (this.#list === void 0) {
      this.#element = void 0;
      return;
    }
    for (let at6 = 0; at6 < this.#list.count; at6++)
      this.#list.get(at6)?.setParentCore(null);
    this.#list.clear();
  }
  copyTo(array11, index2) {
    this.list.copyTo(array11, index2);
  }
  toArray() {
    return this.list.toArray();
  }
  getEnumerator() {
    return this.list.getEnumerator();
  }
  [Symbol.iterator]() {
    return this.list.values();
  }
  *getValues(request) {
    for (const node2 of this.list.values()) {
      if (node2 === null) {
        if (!["System.String", "System.Object"].includes(clr(request)) && !(typeof request !== "string" && request.nullableUnderlyingClrType !== void 0))
          dependency("GetValues<T> CLR null unboxing");
        yield null;
      } else
        yield node2.getValue(request);
    }
  }
  pathForChildCore(child2) {
    return this.getPath() + "[".concat(this.list.indexOf(child2) >>> 0, "]");
  }
  deepClone() {
    if (this.#list === void 0)
      return this.#element === void 0 ? new _NativeJsonDomArray(void 0, this.options, this.hashContext) : _NativeJsonDomArray.fromElement(this.#element.clone(), this.options, this.hashContext);
    const clone = new _NativeJsonDomArray(void 0, this.options, this.hashContext);
    clone.#list = new NativeJsonDomList(null, void 0, this.#list.count);
    for (let at6 = 0; at6 < this.#list.count; at6++)
      clone.add(this.#list.get(at6)?.deepClone() ?? null);
    return clone;
  }
  deepEqualsCore(other) {
    if (other instanceof NativeJsonDomObject)
      return false;
    if (other instanceof NativeJsonDomValue)
      return other.deepEqualsCore(this);
    if (!(other instanceof _NativeJsonDomArray))
      return false;
    const current = this.list, compared = other.list;
    if (current.count !== compared.count)
      return false;
    for (let at6 = 0; at6 < current.count; at6++)
      if (!NativeJsonDomNode.deepEquals(current.get(at6), compared.get(at6)))
        return false;
    return true;
  }
  writeCore(context3, depth) {
    if (this.#list === void 0 && this.#element !== void 0)
      return writeElement(this.#element, context3, depth);
    startContainer(context3, depth);
    const parts2 = [];
    for (const node2 of this.list.values())
      parts2.push(writeChild(node2, context3, depth + 1));
    return containerText("[", "]", parts2, context3, depth);
  }
};
function containerText(start, end, parts2, context3, depth) {
  if (!parts2.length)
    return start + end;
  return context3.indented ? start + "\n" + "  ".repeat(depth + 1) + parts2.join(",\n" + "  ".repeat(depth + 1)) + "\n" + "  ".repeat(depth) + end : start + parts2.join(",") + end;
}
var NativeJsonDomValue = class extends NativeJsonDomNode {
  deepEqualsCore(other) {
    if (this.getValueKind() !== other.getValueKind())
      return false;
    return elementEquals(toComparisonElement(this), toComparisonElement(other));
  }
  static create(value, typeInfo, options, hashContext) {
    if (value === null)
      return null;
    if (value instanceof NativeJsonDomNode)
      domFailure("ArgumentException", "A JsonNode cannot be used as a value. (Parameter 'value')", "value");
    if (value instanceof NativeJsonElement && typeInfo?.converterIsInternal !== false) {
      if (value.valueKind === "Null")
        return null;
      if (value.valueKind === "Object" || value.valueKind === "Array")
        domFailure("InvalidOperationException", "The element cannot be an object or array.");
      return new NativeJsonDomElementValue(value, options, hashContext);
    }
    if (!typeInfo)
      dependency("JsonValue.Create<T> actual JsonTypeInfo<T>");
    const policy = resolveNativeJsonSerializerPolicy(typeInfo.serializerOptions ?? "default");
    return primitiveKinds[typeInfo.nullableUnderlyingClrType ?? typeInfo.clrType] !== void 0 && typeInfo.converterIsInternal !== false && !(policy.numberHandling & 2) ? new NativeJsonDomPrimitiveValue(value, typeInfo, options, hashContext) : new NativeJsonDomCustomizedValue(value, typeInfo, options, hashContext);
  }
  static createWithTypeInfo(value, typeInfo, options, hashContext) {
    domNull(typeInfo, "jsonTypeInfo");
    return this.create(value, typeInfo, options, hashContext);
  }
};
var NativeJsonDomElementValue = class _NativeJsonDomElementValue extends NativeJsonDomValue {
  value;
  constructor(value, options, hashContext) {
    super(options, hashContext);
    this.value = value;
  }
  get underlyingElement() {
    return this.value;
  }
  getValueKind() {
    return this.value.valueKind;
  }
  deepClone() {
    return new _NativeJsonDomElementValue(this.value.clone(), this.options, this.hashContext);
  }
  toString() {
    return this.value.valueKind === "String" ? this.value.getString() : super.toString();
  }
  tryGetValue(request) {
    const type2 = typeof request === "string" ? request : request.nullableUnderlyingClrType ?? request.clrType;
    if (type2 === "System.Object" || type2 === "System.ValueType" || type2 === "System.Text.Json.JsonElement")
      return { success: true, value: this.value };
    return tryElementValue(this.value, request);
  }
  getValue(request) {
    const result2 = this.tryGetValue(request);
    if (!result2.success)
      domFailure("InvalidOperationException", "An element of type '".concat(this.value.valueKind, "' cannot be converted to a '").concat(clr(request), "'."));
    return result2.value;
  }
  deepEqualsCore(other) {
    if (other.underlyingElement !== void 0)
      return elementEquals(this.value, other.underlyingElement);
    if (other instanceof NativeJsonDomValue)
      return other.deepEqualsCore(this);
    return super.deepEqualsCore(other);
  }
  writeCore(context3, depth) {
    return writeElement(this.value, context3, depth);
  }
};
var NativeJsonDomTypedValue = class extends NativeJsonDomValue {
  value;
  typeInfo;
  constructor(value, typeInfo, options, hashContext) {
    super(options, hashContext);
    this.value = value;
    this.typeInfo = typeInfo;
    domNull(typeInfo, "jsonTypeInfo");
  }
  tryGetValue(request) {
    const target6 = typeof request === "string" ? request : request.nullableUnderlyingClrType ?? request.clrType;
    const runtime = this.typeInfo.runtimeClrType ?? this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType;
    if (target6 === "System.Object" || runtime === target6 || this.typeInfo.assignableTo?.includes(target6))
      return { success: true, value: this.value };
    if (this.typeInfo.assignableTo === void 0 && !["System.String", "System.Boolean", "System.Char", "System.Int32", "System.Int64", "System.Double", "System.Decimal", "System.DateTimeOffset", "System.Text.Json.JsonElement"].includes(target6))
      dependency("CLR Is(".concat(target6, ") actual runtime base/interface metadata"));
    return { success: false, value: valueDefault(request) };
  }
  getValue(request) {
    const result2 = this.tryGetValue(request);
    if (!result2.success)
      domFailure("InvalidOperationException", "A value of type '".concat(this.typeInfo.clrType, "' cannot be converted to a '").concat(clr(request), "'."));
    return result2.value;
  }
  serializeValueCore(context3) {
    if (this.typeInfo.converterIsInternal === false)
      dependency("JsonValue customized original CLR converter");
    const actualType = this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType;
    if (primitiveKinds[actualType] !== void 0 && primitiveSerializerKinds[actualType] !== this.typeInfo.jsonType.kind)
      dependency("JsonValue<".concat(actualType, "> original unique CLR converter"));
    const policy = resolveNativeJsonSerializerPolicy(context3.serializerOptions ?? this.typeInfo.serializerOptions ?? "default");
    return serializeNativeJson(this.value, this.typeInfo.jsonType, { ...policy, encoder: context3.encoder });
  }
  writeCore(context3, depth) {
    const text36 = this.serializeValueCore(context3);
    return writeElement(new NativeJsonElement(text36, { maxDepth: Math.max(64, context3.maxDepth) }), context3, depth);
  }
};
var NativeJsonDomPrimitiveValue = class _NativeJsonDomPrimitiveValue extends NativeJsonDomTypedValue {
  #kind;
  constructor(value, typeInfo, options, hashContext) {
    super(value, typeInfo, options, hashContext);
    const actualType = typeInfo.nullableUnderlyingClrType ?? typeInfo.clrType;
    const kind3 = primitiveKinds[actualType];
    if (kind3 === void 0)
      dependency("JsonValuePrimitive<T> supported CLR type");
    this.#kind = actualType === "System.Boolean" ? value ? "True" : "False" : kind3;
  }
  getValueKind() {
    return this.#kind;
  }
  deepClone() {
    return new _NativeJsonDomPrimitiveValue(this.value, this.typeInfo, this.options, this.hashContext);
  }
  toString() {
    return this.typeInfo.clrType === "System.String" ? this.value : super.toString();
  }
  writeCore(context3, depth) {
    const effective = { ...context3, serializerOptions: context3.serializerOptions ?? "default" };
    if ((this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType) === "System.DateTimeOffset") {
      return this.serializeValueCore(effective);
    }
    return super.writeCore(effective, depth);
  }
  deepEqualsCore(other) {
    if (other instanceof NativeJsonDomValue) {
      const converted = other.tryGetValue(this.typeInfo);
      if (converted.success) {
        if (this.value instanceof NativeJsonDecimalValue && converted.value instanceof NativeJsonDecimalValue)
          return compareNativeJsonDecimal(this.value, converted.value) === 0;
        if (this.value instanceof NativeJsonDateTimeOffsetValue && converted.value instanceof NativeJsonDateTimeOffsetValue)
          return this.value.utcTicks === converted.value.utcTicks;
        return this.value === converted.value || typeof this.value === "number" && typeof converted.value === "number" && Number.isNaN(this.value) && Number.isNaN(converted.value);
      }
    }
    return super.deepEqualsCore(other);
  }
};
var NativeJsonDomCustomizedValue = class extends NativeJsonDomTypedValue {
  #kind;
  writeCore(context3, depth) {
    if (depth !== 0)
      dependency("JsonTypeInfo.Serialize original writer CurrentDepth/serializer context");
    return super.writeCore(context3, depth);
  }
  getValueKind() {
    if (this.#kind === void 0)
      this.#kind = readFirstKind(this.write());
    return this.#kind;
  }
  deepClone() {
    return NativeJsonDomNode.serializeToNode(this.value, this.typeInfo, this.hashContext);
  }
};
var NativeJsonDomJsonPrimitiveValue = class _NativeJsonDomJsonPrimitiveValue extends NativeJsonDomValue {
  #element;
  constructor(element14, options, hashContext) {
    super(options, hashContext);
    if (!["String", "Number", "True", "False"].includes(element14.valueKind))
      dependency("JsonValueOfJsonPrimitive primitive token");
    this.#element = element14.valueKind === "String" ? new NativeJsonElement(serializeNativeJsonString(element14.getString(), "unsafe-relaxed")) : element14.clone();
  }
  getValueKind() {
    return this.#element.valueKind;
  }
  deepClone() {
    return new _NativeJsonDomJsonPrimitiveValue(this.#element, this.options, this.hashContext);
  }
  toString() {
    return this.#element.valueKind === "String" ? this.#element.getString() : super.toString();
  }
  tryGetValue(request) {
    if (clr(request) === "System.Text.Json.JsonElement")
      return { success: true, value: this.#element.clone() };
    if (clr(request) === "System.Object")
      return { success: false, value: null };
    return tryElementValue(this.#element, request);
  }
  getValue(request) {
    const result2 = this.tryGetValue(request);
    if (!result2.success)
      domFailure("InvalidOperationException", "An element of type '".concat(this.#element.valueKind, "' cannot be converted to a '").concat(clr(request), "'."));
    return result2.value;
  }
  writeCore(context3, depth) {
    return writeElement(this.#element, context3, depth);
  }
};
function tryElementValue(element14, request) {
  const kind3 = element14.valueKind, type2 = typeof request === "string" ? request : request.nullableUnderlyingClrType ?? request.clrType;
  if (type2 === "System.String" && kind3 === "String")
    return { success: true, value: element14.getString() };
  if (type2 === "System.Char" && kind3 === "String") {
    const value = element14.getString();
    return value.length === 1 ? { success: true, value } : { success: false, value: valueDefault(request) };
  }
  if (type2 === "System.Boolean" && (kind3 === "True" || kind3 === "False"))
    return { success: true, value: kind3 === "True" };
  const numeric = ["System.Int32", "System.Int64", "System.Double", "System.Decimal", "System.Int16", "System.UInt16", "System.SByte", "System.Byte", "System.UInt32", "System.UInt64", "System.Single"];
  const stringTypes = ["System.DateTime", "System.DateTimeOffset", "System.Guid"];
  if (!(kind3 === "Number" && numeric.includes(type2) || kind3 === "String" && stringTypes.includes(type2)))
    return { success: false, value: valueDefault(request) };
  const descriptor = requestDescriptor(request);
  if (primitiveSerializerKinds[type2] === void 0 || descriptor?.kind !== primitiveSerializerKinds[type2])
    dependency("JsonElement.TryGetValue<".concat(type2, "> original unique CLR converter/type metadata"));
  if (type2 === "System.Decimal")
    return tryGetNativeJsonElementDecimal(element14);
  if (type2 === "System.DateTimeOffset")
    return tryGetNativeJsonElementDateTimeOffset(element14, descriptor?.kind === "date-time-offset" ? descriptor.resolveLocalOffset : void 0);
  if (descriptor === void 0)
    dependency("JsonElement.TryGetValue<".concat(type2, "> unique primitive converter"));
  try {
    return { success: true, value: deserializeNativeJson(element14.getRawText(), descriptor) };
  } catch (failure) {
    if (!(failure instanceof NativeJsonSerializerError) || failure.exceptionType !== "JsonException")
      throw failure;
    return { success: false, value: valueDefault(type2) };
  }
}
function readFirstKind(json6) {
  const complete = Symbol("first JSON token");
  let kind3;
  try {
    scanNativeJson(json6, function(token) {
      kind3 = token.type === "StartObject" ? "Object" : token.type === "StartArray" ? "Array" : token.type === "String" || token.type === "Number" || token.type === "True" || token.type === "False" || token.type === "Null" ? token.type : void 0;
      if (kind3 === void 0)
        dependency("JsonReaderHelper.ToValueKind unexpected token");
      throw complete;
    });
  } catch (error2) {
    if (error2 !== complete)
      throw error2;
  }
  return kind3 ?? dependency("JsonReaderHelper.ToValueKind missing token");
}
function toComparisonElement(node2) {
  return node2.underlyingElement ?? new NativeJsonElement(node2.write(), { maxDepth: 64 });
}
function rawName(property2) {
  return property2.getRawName();
}
function elementEquals(left, right) {
  left.getRawText();
  right.getRawText();
  const kind3 = left.valueKind;
  if (kind3 !== right.valueKind)
    return false;
  if (kind3 !== "Object" && kind3 !== "Array")
    return nativeJsonNodeDeepEquals(left, right);
  if (kind3 === "Array") {
    if (left.getArrayLength() !== right.getArrayLength())
      return false;
    const compared2 = right.enumerateArray();
    for (const node2 of left.enumerateArray())
      if (!elementEquals(node2, compared2.next().value))
        return false;
    return true;
  }
  const current = [...left.enumerateObject()], compared = [...right.enumerateObject()];
  if (current.length !== compared.length)
    return false;
  for (let at6 = 0; at6 < current.length; at6++) {
    if (nativeJsonRawStringsEqual(rawName(current[at6]), rawName(compared[at6]))) {
      if (!elementEquals(current[at6].value, compared[at6].value))
        return false;
      continue;
    }
    const queues = /* @__PURE__ */ new Map();
    for (let index2 = at6; index2 < compared.length; index2++) {
      const property2 = compared[index2], name = property2.name;
      let queue = queues.get(name);
      if (!queue) {
        queue = { values: [], index: 0 };
        queues.set(name, queue);
      }
      queue.values.push(property2.value);
    }
    for (let index2 = at6; index2 < current.length; index2++) {
      const property2 = current[index2], queue = queues.get(property2.name);
      if (!queue || queue.index >= queue.values.length || !elementEquals(property2.value, queue.values[queue.index++]))
        return false;
    }
    return true;
  }
  return true;
}

// dist/core/domains/form/native-dom-view.js
var views = /* @__PURE__ */ new WeakMap();
var nodes = /* @__PURE__ */ new WeakMap();
function nativeFormDomNode(view3) {
  return view3 !== null && typeof view3 === "object" ? nodes.get(view3) : void 0;
}
function nativeFormImportDom(value, context3) {
  if (value === null)
    return null;
  const existing = nativeFormDomNode(value);
  if (existing)
    return existing;
  if (value instanceof NativeJsonElement)
    return NativeJsonDomNode.fromElement(value, void 0, context3);
  if (value instanceof Map) {
    const node2 = new NativeJsonDomObject(void 0, void 0, context3);
    for (const [key2, child2] of value)
      node2.add(key2, nativeFormImportDom(child2, context3));
    return node2;
  }
  if (Array.isArray(value))
    return new NativeJsonDomArray(value.map(function(child2) {
      return nativeFormImportDom(child2, context3);
    }), void 0, context3);
  throw new TypeError("A native Form JSON node is required.");
}
var ObjectView = class extends Map {
  #node;
  constructor(node2) {
    super();
    this.#node = node2;
  }
  get size() {
    return this.#node.count;
  }
  get(key2) {
    const result2 = this.#node.tryGetPropertyValue(key2);
    return result2.found ? nativeFormDomView(result2.value) : void 0;
  }
  set(key2, value) {
    this.#node.set(key2, nativeFormImportDom(value, this.#node.hashContext));
    return this;
  }
  has(key2) {
    return this.#node.containsKey(key2);
  }
  delete(key2) {
    return this.#node.remove(key2);
  }
  clear() {
    this.#node.clear();
  }
  *entries() {
    for (const [key2, value] of this.#node)
      yield [key2, nativeFormDomView(value)];
  }
  *keys() {
    yield* this.#node.keys;
  }
  *values() {
    for (const value of this.#node.values)
      yield nativeFormDomView(value);
  }
  [Symbol.iterator]() {
    return this.entries();
  }
  forEach(callback, thisArg) {
    for (const [key2, value] of this)
      callback.call(thisArg, value, key2, this);
  }
};
var arrayIndex = function(key2) {
  return typeof key2 === "string" && /^(0|[1-9][0-9]*)$/.test(key2) && Number(key2) < 4294967295 ? Number(key2) : void 0;
};
var integer2 = function(value) {
  return Number.isNaN(value) || value === 0 ? 0 : Math.trunc(value);
};
function arrayView(node2) {
  const target6 = [];
  const values3 = function* () {
    for (const child2 of node2)
      yield nativeFormDomView(child2);
  };
  const splice = function(start, deleteCount, ...items) {
    const length2 = node2.count, offset = integer2(Number(start));
    const index2 = offset < 0 ? Math.max(length2 + offset, 0) : Math.min(offset, length2);
    const count2 = arguments.length < 2 ? length2 - index2 : Math.min(Math.max(integer2(Number(deleteCount)), 0), length2 - index2);
    const removed = node2.toArray().slice(index2, index2 + count2).map(nativeFormDomView);
    node2.removeRange(index2, count2);
    for (let at6 = 0; at6 < items.length; at6++)
      node2.insert(index2 + at6, nativeFormImportDom(items[at6], node2.hashContext));
    return removed;
  };
  return new Proxy(target6, {
    get(array11, key2, receiver) {
      const index2 = arrayIndex(key2);
      if (index2 !== void 0)
        return index2 < node2.count ? nativeFormDomView(node2.getAt(index2)) : void 0;
      if (key2 === "length")
        return node2.count;
      if (key2 === Symbol.iterator || key2 === "values")
        return values3;
      if (key2 === "splice")
        return splice;
      if (key2 === "push")
        return function(...items) {
          for (const item3 of items)
            node2.add(nativeFormImportDom(item3, node2.hashContext));
          return node2.count;
        };
      if (key2 === "unshift")
        return function(...items) {
          splice(0, 0, ...items);
          return node2.count;
        };
      if (key2 === "pop")
        return function() {
          return node2.count ? splice(node2.count - 1, 1)[0] : void 0;
        };
      if (key2 === "shift")
        return function() {
          return node2.count ? splice(0, 1)[0] : void 0;
        };
      return Reflect.get(array11, key2, receiver);
    },
    has(array11, key2) {
      const index2 = arrayIndex(key2);
      return index2 === void 0 ? Reflect.has(array11, key2) : index2 < node2.count;
    },
    set(array11, key2, value, receiver) {
      const index2 = arrayIndex(key2);
      if (index2 !== void 0) {
        const child2 = nativeFormImportDom(value, node2.hashContext);
        if (index2 === node2.count)
          node2.add(child2);
        else
          node2.setAt(index2, child2);
        return true;
      }
      if (key2 === "length") {
        if (!Number.isInteger(value) || value < 0 || value > 4294967295)
          throw new RangeError("Invalid array length");
        if (value > node2.count)
          throw new TypeError("JsonArray does not support sparse extension.");
        node2.removeRange(value, node2.count - value);
        return true;
      }
      return Reflect.set(array11, key2, value, receiver);
    },
    ownKeys() {
      return [...Array.from({ length: node2.count }, function(_, index2) {
        return String(index2);
      }), "length"];
    },
    getOwnPropertyDescriptor(array11, key2) {
      const index2 = arrayIndex(key2);
      return index2 !== void 0 && index2 < node2.count ? { configurable: true, enumerable: true, writable: true, value: nativeFormDomView(node2.getAt(index2)) } : key2 === "length" ? { ...Reflect.getOwnPropertyDescriptor(array11, key2), value: node2.count } : Reflect.getOwnPropertyDescriptor(array11, key2);
    }
  });
}
function nativeFormDomView(node2) {
  if (node2 === null)
    return null;
  const previous = views.get(node2);
  if (previous)
    return previous;
  let view3;
  if (node2 instanceof NativeJsonDomObject)
    view3 = new ObjectView(node2);
  else if (node2 instanceof NativeJsonDomArray)
    view3 = arrayView(node2);
  else {
    view3 = new Proxy(new NativeJsonElement(), { get(_target, key2) {
      if (key2 === "valueKind")
        return node2.getValueKind();
      const element14 = node2.underlyingElement ?? new NativeJsonElement(node2.write());
      const value = Reflect.get(element14, key2, element14);
      return typeof value === "function" ? value.bind(element14) : value;
    } });
  }
  views.set(node2, view3);
  nodes.set(view3, node2);
  return view3;
}
function nativeFormParse(json6, context3, maxDepth = 64) {
  if (context3 === void 0)
    throw new TypeError("The host NativeJsonDomHashContext is required.");
  return nativeFormDomView(NativeJsonDomNode.parse(json6, void 0, { maxDepth }, context3));
}
function cloneNativeFormNode(value) {
  const node2 = nativeFormDomNode(value);
  return node2 ? nativeFormDomView(node2.deepClone()) : cloneNativeJsonNode(value);
}

// dist/core/domains/form/native-node.js
var isNativeFormNull = function(node2) {
  return node2 == null || !nativeFormDomNode(node2) && node2 instanceof NativeJsonElement && node2.valueKind === "Null";
};
function nativeFormObject(node2) {
  const physical = nativeFormDomNode(node2);
  if (physical)
    return physical instanceof NativeJsonDomObject ? node2 : void 0;
  return node2 === void 0 ? void 0 : nativeNodeObject(node2);
}
function nativeFormArray(node2) {
  const physical = nativeFormDomNode(node2);
  if (physical)
    return physical instanceof NativeJsonDomArray ? node2 : void 0;
  return Array.isArray(node2) ? node2 : node2 instanceof NativeJsonElement && node2.valueKind === "Array" ? [...node2.enumerateArray()] : void 0;
}
function nativeFormObjectProperty(parent, key2, create = false) {
  const node2 = parent.get(key2);
  if (create && isNativeFormNull(node2)) {
    parent.set(key2, /* @__PURE__ */ new Map());
    return nativeFormObject(parent.get(key2));
  }
  const result2 = nativeFormObject(node2);
  if (result2 && result2 !== node2)
    parent.set(key2, result2);
  return result2;
}
function nativeFormArrayProperty(parent, key2) {
  const node2 = parent.get(key2), result2 = nativeFormArray(node2);
  if (result2 && result2 !== node2)
    parent.set(key2, result2);
  return result2;
}
function nativeFormTryString(node2) {
  const physical = nativeFormDomNode(node2);
  if (physical) {
    if (!(physical instanceof NativeJsonDomValue))
      return null;
    const result2 = physical.tryGetValue(nativeJsonDomTypes.string);
    return result2.success ? result2.value : null;
  }
  return node2 instanceof NativeJsonElement && node2.valueKind === "String" ? node2.getString() : null;
}
function nativeFormNodeGetString(node2) {
  if (isNativeFormNull(node2))
    return null;
  const physical = nativeFormDomNode(node2);
  if (physical)
    return physical.getValue(nativeJsonDomTypes.string);
  if (!(node2 instanceof NativeJsonElement) || node2.valueKind === "Object" || node2.valueKind === "Array")
    throw new NativeJsonValueError("InvalidOperationException", "The node must be of type 'JsonValue'.");
  if (node2.valueKind === "String")
    return node2.getString();
  throw new NativeJsonValueError("InvalidOperationException", "An element of type '".concat(node2.valueKind, "' cannot be converted to a 'System.String'."));
}
function nativeFormLiteral(value) {
  return nativeFormDomView(NativeJsonDomValue.create(value, typeof value === "string" ? nativeJsonDomTypes.string : typeof value === "boolean" ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.int32));
}
var NativeFormTreeVisitAction;
(function(NativeFormTreeVisitAction2) {
  NativeFormTreeVisitAction2[NativeFormTreeVisitAction2["Continue"] = 0] = "Continue";
  NativeFormTreeVisitAction2[NativeFormTreeVisitAction2["SkipChildren"] = 1] = "SkipChildren";
  NativeFormTreeVisitAction2[NativeFormTreeVisitAction2["Stop"] = 2] = "Stop";
})(NativeFormTreeVisitAction || (NativeFormTreeVisitAction = {}));
function nativeFormTraverse(root, visitor, childrenResolver) {
  if (visitor == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'visitor')", void 0, "visitor");
  const resolve2 = childrenResolver ?? function(control) {
    return nativeFormArrayProperty(control, "children") ?? [];
  };
  function visit(node2) {
    const control = nativeFormObject(node2);
    if (control) {
      const result2 = visitor(control);
      if (result2.action === NativeFormTreeVisitAction.Stop)
        return result2.result ?? control;
      if (result2.action === NativeFormTreeVisitAction.SkipChildren)
        return void 0;
      for (const child2 of resolve2(control) ?? []) {
        const found = visit(child2);
        if (found)
          return found;
      }
    } else {
      const children3 = nativeFormArray(node2);
      if (children3)
        for (const child2 of children3) {
          const found = visit(child2);
          if (found)
            return found;
        }
    }
    return void 0;
  }
  return visit(root);
}
var objectSibling = function(node2) {
  return nativeFormDomNode(node2) ? nativeFormObject(node2) : node2 instanceof Map || node2 instanceof NativeJsonElement && node2.valueKind === "Object" ? node2 : void 0;
};
function nativeFormFindLocation(root, predicate, rootParent, childrenResolver) {
  if (predicate == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'predicate')", void 0, "predicate");
  const resolve2 = childrenResolver ?? function(control) {
    return nativeFormArrayProperty(control, "children") ?? [];
  };
  function visit(node2, parent, siblings, index2, snapshot) {
    const control = nativeFormObject(node2);
    if (control) {
      if (control !== node2) {
        if (siblings && index2 >= 0)
          siblings[index2] = control;
        if (snapshot && index2 >= 0)
          snapshot[index2] = control;
      }
      if (predicate(control))
        return {
          control,
          parent,
          siblings,
          index: index2,
          previous: snapshot && index2 > 0 ? objectSibling(snapshot[index2 - 1]) : void 0,
          next: snapshot && index2 >= 0 && index2 + 1 < snapshot.length ? objectSibling(snapshot[index2 + 1]) : void 0
        };
      const children3 = resolve2(control) ?? [], childNodes = [...children3], childSiblings = Array.isArray(children3) ? children3 : void 0;
      for (let childIndex = 0; childIndex < childNodes.length; childIndex++) {
        const found = visit(childNodes[childIndex], control, childSiblings, childIndex, childNodes);
        if (found)
          return found;
      }
    } else {
      const children3 = nativeFormArray(node2);
      if (children3)
        for (let childIndex = 0; childIndex < children3.length; childIndex++) {
          const found = visit(children3[childIndex], parent, children3, childIndex, [...children3]);
          if (found)
            return found;
        }
    }
    return void 0;
  }
  return visit(root, rootParent ?? void 0, void 0, -1);
}
function nativeFormFindById(root, controlId, rootParent, childrenResolver) {
  if (controlId === null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'controlId')", void 0, "controlId");
  if (!hasNativeFormText(controlId))
    throw new NativeJsonValueError("ArgumentException", "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'controlId')", void 0, "controlId");
  const id10 = trimNativeFormText(controlId);
  return nativeFormFindLocation(root, function(control) {
    return nativeFormTryString(control.get("id")) === id10;
  }, rootParent, childrenResolver);
}
function writeNativeFormNode(definition) {
  return nativeFormDomNode(definition)?.write({ serializerOptions: "context" }) ?? writeNativeJsonNode(definition, "storage", 224);
}
function serializeNativeFormDefinition(definition) {
  try {
    return writeNativeFormNode(definition);
  } catch (error2) {
    if (error2 instanceof NativeJsonValueError && error2.exceptionType === "InvalidOperationException" && error2.source === nativeJsonRethrowableExceptionSource)
      throw new NativeJsonSerializerError("JsonException", "The object or value could not be serialized. Path: $.", "$", null, null);
    throw error2;
  }
}

// dist/core/domains/form/control-replacement.js
var record11 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var requiredTypes = {
  input: "text",
  textarea: "text",
  richtext: "text",
  checkbox: "text",
  radio: "text",
  hyperlink: "text",
  tag: "text",
  input_number: "number",
  currency: "number",
  percent: "number",
  rate: "number",
  switch: "boolean",
  datepicker: "date",
  daterange: "date",
  time: "date",
  calculated: "any",
  "location-picker": "location",
  signer: "signature",
  "file-upload": "file",
  "icon-upload": "img",
  "identity-picker": "user",
  "organization-picker": "groupselect",
  "cost-center-picker": "costcenter",
  metadata: "metadata",
  "mutiple-metadata": "mutiple-metadata",
  list: "list",
  lookup: "lookup",
  "lookup-list": "lookup",
  "search-filter": "filter",
  "select-filter": "filter",
  "check-filter": "filter",
  "radio-filter": "filter",
  "range-filter": "filter",
  "check-range": "filter",
  "date-filter": "filter",
  "relative-period": "filter",
  "hierarchy-filter": "filter",
  "sorting-filters": "filter"
};
function nativeObject(value) {
  if (!record11(value))
    throw new FormMutationError(value == null ? "Object reference not set to an instance of an object." : "The node must be of type 'JsonObject'.");
  return value;
}
function controlType(control) {
  if (control.type == null)
    throw new FormMutationError("Object reference not set to an instance of an object.");
  return nativeFormNodeGetString(new NativeJsonElement(JSON.stringify(control.type)));
}
function bindingError(variables6, owner, property2, requiredType) {
  if (!variables6 || requiredType === void 0)
    return;
  const value = owner[property2], binding3 = typeof value === "string" ? value : null;
  if (!hasNativeFormText(binding3))
    return { code: "control_binding_required", message: "'".concat(property2, "' requires a compatible '").concat(requiredType, "' variable.") };
  if (requiredType === "filter") {
    const id10 = binding3.startsWith("__filter_") ? binding3.slice(9) : binding3;
    if (!variables6.filter.some(function(variable5) {
      return variable5.id === id10;
    }))
      return { code: "control_binding_invalid", message: "Filter variable '".concat(binding3, "' is unavailable.") };
  } else if (binding3.startsWith("__temp_")) {
    if (!variables6.tempVars.some(function(variable5) {
      return variable5.id === binding3.slice(7);
    }))
      return { code: "control_binding_invalid", message: "Temporary variable '".concat(binding3, "' is unavailable.") };
  } else {
    const variable5 = variables6.basic.find(function(variable6) {
      return variable6.id === binding3;
    });
    if (!variable5)
      return { code: "control_binding_invalid", message: "Binding '".concat(binding3, "' requires a trusted '").concat(requiredType, "' variable.") };
    if (requiredType !== "any" && variable5.type !== requiredType)
      return {
        code: "control_binding_type_mismatch",
        message: "Variable '".concat(binding3, "' has type '").concat(variable5.type, "'; the replacement requires '").concat(requiredType, "'. Supply another compatible variable.")
      };
  }
}
function workflowControlBindingError(variables6, type2, binding3) {
  return bindingError(variables6, { binding: binding3 }, "binding", requiredTypes[type2]);
}
function prepareFormControlReplacement(existing, initial, schema3, variables6) {
  assertJson(existing);
  assertJson(initial);
  assertJson(schema3);
  const replacement = structuredClone(initial), type2 = controlType(replacement);
  const properties2 = record11(schema3.configurations) ? schema3.configurations : {};
  delete replacement.binding;
  if (type2 === "daterange")
    delete nativeObject(replacement.attrs)["binding-date-range"];
  const binding3 = existing.binding;
  if (Object.hasOwn(properties2, "binding") && binding3 != null && !record11(binding3) && !Array.isArray(binding3)) {
    replacement.binding = binding3;
    if (bindingError(variables6, replacement, "binding", requiredTypes[type2]))
      delete replacement.binding;
  }
  for (const property2 of ["label", "nv_label", "displayLabel", "readonly"])
    if ((property2 === "nv_label" || Object.hasOwn(properties2, property2)) && existing[property2] != null)
      replacement[property2] = structuredClone(existing[property2]);
  if (existing.parentCol != null)
    replacement.parentCol = structuredClone(existing.parentCol);
  const common = existing.attrs == null ? void 0 : nativeObject(existing.attrs).common;
  if (common != null)
    nativeObject(replacement.attrs).common = structuredClone(common);
  return replacement;
}

// dist/core/domains/form/property-resource.js
function readFormPropertyResource(content) {
  const orders = /* @__PURE__ */ new WeakMap();
  function materialize(node2) {
    if (node2 instanceof Map) {
      const value = Object.fromEntries([...node2].map(function([key2, child2]) {
        return [key2, materialize(child2)];
      }));
      orders.set(value, [...node2.keys()]);
      return value;
    }
    if (Array.isArray(node2))
      return node2.map(materialize);
    return node2 && typeof node2 === "object" ? Number(node2.number) : node2;
  }
  return { value: materialize(parseProviderJson(content)), keys: function(value) {
    return orders.get(value) ?? Object.keys(value);
  } };
}

// dist/core/domains/list/field-control.js
var record12 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var optionalString = function(value) {
  return typeof value === "string" ? value : void 0;
};
function rules(value) {
  if (record12(value))
    return structuredClone(value);
  if (typeof value === "string" && !isBuilderWhitespace(value)) {
    try {
      const parsed = readFormPropertyResource(value).value;
      if (parsed === null)
        return {};
      requireFormMutation(record12(parsed), "The node must be of type 'JsonObject'.");
      return parsed;
    } catch (exception) {
      if (!(exception instanceof NativeJsonParseError))
        throw exception;
    }
  }
  return {};
}
function fieldName(value) {
  if (typeof value === "string" && !isBuilderWhitespace(value))
    return trimBuilderWhitespace(value);
  if (record12(value))
    return optionalString(value.FieldName) ?? optionalString(value.fieldName);
  return void 0;
}
function dataListFieldControl(field3, id10, uuid2) {
  text(id10, "control/id");
  const attrs = rules(field3.Rules);
  requireValue(attrs.readonly == null || typeof attrs.readonly === "boolean", "InvalidFieldReadonly", "Rules.readonly");
  if (field3.Type === "autonumber")
    delete attrs.required;
  const control = {
    id: id10,
    binding: field3.FieldName,
    type: field3.Type,
    label: field3.DisplayName,
    readonly: attrs.readonly === true,
    attrs,
    fieldID: field3.FieldID,
    isFilter: field3.IsFilter,
    isUnique: field3.IsUnique,
    isSystem: field3.IsSystem,
    status: field3.Status,
    nv_label: "field_".concat(field3.FieldName)
  };
  if (!record12(attrs.common))
    attrs.common = {};
  const common = attrs.common;
  common.margin ??= [null, { top: 0, right: 0, bottom: 0, left: 0 }];
  if (["textarea", "richtext", "list", "collection", "comments", "kanban", "gantt", "table-v2"].includes(field3.Type))
    common.grid = { position: [null, { type: "2", cStart: 1, cEnd: -1 }] };
  if (field3.DefaultValue != null)
    control.value = structuredClone(field3.DefaultValue);
  if (field3.Type === "list" && !Array.isArray(attrs["list-fields"]) && Array.isArray(attrs["list-variables"])) {
    const fields2 = [];
    for (const variable5 of attrs["list-variables"]) {
      if (!record12(variable5))
        continue;
      const sourceType = optionalString(variable5.type), binding3 = optionalString(variable5.field) ?? optionalString(variable5.id);
      if (sourceType === void 0 || isBuilderWhitespace(sourceType) || binding3 === void 0 || isBuilderWhitespace(binding3))
        continue;
      requireValue(variable5.editable == null || typeof variable5.editable === "boolean", "InvalidListVariableEditable", "editable");
      const type2 = { text: "input", number: "input_number", boolean: "switch", date: "datepicker", file: "file-upload", metadata: "metadata", user: "identity-picker", costcenter: "cost-center-picker", groupselect: "organization-picker", location: "location-picker", lookup: "lookup", img: "icon-upload", "mutiple-metadata": "mutiple-metadata" }[sourceType] ?? "input";
      const editor = { list_field: true, list_field_binding: field3.FieldName, list_control_id: id10 };
      let value = variable5.value;
      if (typeof value === "string") {
        try {
          value = JSON.parse(value);
        } catch (exception) {
          if (!(exception instanceof SyntaxError))
            throw exception;
          value = null;
        }
      }
      if (["metadata", "mutiple-metadata"].includes(sourceType) && record12(value)) {
        for (const key2 of ["source", "categoryId"])
          if (value[key2] != null)
            editor[key2] = structuredClone(value[key2]);
      }
      if (sourceType === "lookup") {
        if (record12(value)) {
          if (value.AppID != null)
            editor.appid = structuredClone(value.AppID);
          if (value.ListID != null)
            editor.listid = structuredClone(value.ListID);
        }
        editor.listfield = fieldName(variable5.displayFieldName) ?? (record12(value) ? fieldName(value.displayFieldName) ?? fieldName(value.listfield) ?? fieldName(value.listField) ?? fieldName(value.displayField) : void 0) ?? "Title";
      }
      fields2.push({
        idx: optionalString(variable5.idx) ?? uuid2(),
        id: binding3,
        name: optionalString(variable5.name) ?? binding3,
        type: sourceType,
        editable: typeof variable5.editable === "boolean" ? variable5.editable : true,
        control: { id: uuid2(), type: type2, binding: binding3, label: optionalString(variable5.name) ?? binding3, attrs: editor }
      });
    }
    if (fields2.length)
      attrs["list-fields"] = fields2;
  }
  return control;
}
function dataListWorkflowFieldControl(field3, id10) {
  text(id10, "control/id");
  return {
    id: id10,
    type: field3.Type,
    label: field3.DisplayName,
    attrs: rules(field3.Rules),
    isListControl: true,
    identifier: field3.FieldName,
    InternalName: field3.InternalName,
    fieldID: field3.FieldID,
    binding: "____customListFields_".concat(field3.InternalName)
  };
}
function resolveDataListFormField(fields2, reference) {
  const normalized2 = trimBuilderWhitespace(reference);
  requireFormMutation(normalized2.length > 0, "Each list field reference must be non-empty.");
  const matches6 = fields2.filter(function(field3) {
    return [field3.DisplayName, field3.InternalName, field3.FieldName, field3.FieldID].includes(normalized2);
  });
  if (matches6.length !== 1)
    throw new FormMutationError(matches6.length ? "Data List field reference '".concat(reference, "' is ambiguous; use InternalName or FieldName.") : "Data List field '".concat(reference, "' was not found in the trusted datalist Context Frame."));
  return matches6[0];
}

// dist/core/domains/workflow/form.js
var record13 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var filterProducers = /* @__PURE__ */ new Set(["search-filter", "select-filter", "check-filter", "radio-filter", "range-filter", "check-range", "date-filter", "hierarchy-filter", "relative-period", "sorting-filters"]);
var issue2 = function(code, path, message, value, suggestedFix = null) {
  return { code, path, message, fragment: structuredClone(value), schemaPath: null, suggestedFix };
};
function validateWorkflowFormBindings(form3, variables6, fields2) {
  const listIssues = [], filterIssues = [];
  function visit(value, path) {
    if (Array.isArray(value)) {
      value.forEach(function(child2, index2) {
        return visit(child2, "".concat(path, "[").concat(index2, "]"));
      });
      return;
    }
    if (!record13(value))
      return;
    const binding3 = typeof value.binding === "string" ? value.binding : null, type2 = typeof value.type === "string" ? value.type : null;
    if (fields2) {
      const variable5 = binding3 !== null && variables6 && [...variables6.basic, ...variables6.listref, ...variables6.filter, ...variables6.tempVars].some(function(entry) {
        return entry.id === binding3;
      });
      const field3 = fields2.find(function(entry) {
        return binding3 !== null && (binding3 === entry.FieldID || binding3 === "____customListFields_".concat(entry.InternalName)) || !variable5 && value.nv_label === "field_".concat(entry.FieldName);
      });
      if (field3 || binding3?.startsWith("____customListFields_") || value.isListControl === true) {
        const expected = field3 ? dataListWorkflowFieldControl(field3, "validation-only") : void 0;
        if (!expected || ["isListControl", "identifier", "InternalName", "fieldID", "binding"].some(function(key2) {
          return value[key2] !== expected[key2];
        })) {
          const target6 = field3 ? "field '".concat(field3.InternalName, "' (fieldName='").concat(field3.FieldName, "', fieldID='").concat(field3.FieldID, "')") : "a trusted Data List field";
          const fix = "Remove this invalid generic control with form_delete_control, then use addListField with fields referencing ".concat(target6, ". For a read-only field pass properties:[{path:'/readonly',value:true}]; preserve requested label overrides. Do not bind a generic control to a FieldID.");
          listIssues.push(issue2("LIST_FIELD_BINDING_INVALID", path, fix, value, fix));
        }
      }
    }
    if (filterProducers.has(type2 ?? "") || binding3?.startsWith("__filter_")) {
      const id10 = binding3?.startsWith("__filter_") ? binding3.slice(9) : null;
      if (!id10?.trim() || variables6?.filter.filter(function(entry) {
        return entry.id === id10;
      }).length !== 1)
        filterIssues.push(issue2("FILTER_VARIABLE_BINDING_INVALID", path + ".binding", "Control '".concat(type2 ?? "", "' must bind to one registered Workflow filter variable. WorkflowAgent must register the logical ID in variables.filter with workflow_upsert_variable, then bind '__filter_<id>'; never retain a Sample binding or use a basic variable."), value));
    }
    if (value.formdef !== void 0)
      visit(value.formdef, path + ".formdef");
    if (value.children !== void 0)
      visit(value.children, path + ".children");
  }
  visit(form3, "$");
  return [...listIssues, ...filterIssues];
}
function validateEditedVariableBindings(forms, before, after) {
  requireValue(Array.isArray(before?.basic), "InvalidWorkflowVariables", "baseline.variables.basic");
  const oldTypes = new Map(before.basic.map(function(variable5) {
    return [variable5.id, variable5.type];
  }));
  const newTypes = new Map(after.basic.map(function(variable5) {
    return [variable5.id, variable5.type];
  }));
  const check = function(type2, binding3) {
    if (typeof binding3 !== "string" || oldTypes.get(binding3) === newTypes.get(binding3))
      return;
    const issue3 = workflowControlBindingError(after, canonicalFormControlType(type2), binding3);
    if (issue3)
      throw new ProtocolError(issue3.code, issue3.message);
  };
  const checkSublist = function(control) {
    const columns = control.attrs?.["list-fields"];
    if (!Array.isArray(columns))
      return;
    const resolve2 = function(registry) {
      const variable5 = registry.basic.find(function(item3) {
        return item3.id === control.binding;
      });
      return registry.listref.find(function(list5) {
        return list5.id === variable5?.value;
      })?.fields ?? [];
    };
    const prior = resolve2(before), current = resolve2(after);
    for (const column of columns) {
      if (!record13(column) || !record13(column.control) || typeof column.control.type !== "string")
        continue;
      const id10 = column.id;
      if (typeof id10 !== "string")
        continue;
      const oldType = prior.find(function(field3) {
        return field3.id === id10;
      })?.type, newType = current.find(function(field3) {
        return field3.id === id10;
      })?.type;
      if (oldType === newType)
        continue;
      requireValue(newType, "WorkflowFormVariableNotFound", id10);
      const issue3 = workflowControlBindingError({ ...after, basic: current }, canonicalFormControlType(column.control.type), id10);
      if (issue3)
        throw new ProtocolError(issue3.code, issue3.message);
    }
  };
  const visit = function(controls3) {
    for (const control of controls3) {
      check(control.type, control.binding);
      if (control.type === "list")
        checkSublist(control);
      if (control.type === "daterange")
        check("datepicker", control.attrs?.["binding-date-range"]);
      if (Array.isArray(control.children))
        visit(control.children);
    }
  };
  for (const page2 of forms)
    visit(page2.formdef.children);
}
function validateWorkflowFormDefinition(form3, sources2, variables6, fields2) {
  assertJson(form3);
  const bindings = validateWorkflowFormBindings(form3, variables6, fields2);
  if (bindings.length)
    return { valid: false, issues: bindings, definition: structuredClone(form3) };
  const definition = normalizeNewFormDefinition(form3, true);
  const validation2 = validateCompactWorkflowForm(definition, sources2, false);
  return { ...validation2, definition };
}
var WorkflowFormValidationError = class extends ProtocolError {
  formId;
  issues;
  constructor(formId, issues) {
    super("form_validation_failed", issues.map(function(issue3) {
      return "".concat(issue3.path, " [").concat(issue3.code, "] ").concat(issue3.message);
    }).join("; "));
    this.formId = formId;
    this.issues = issues;
  }
};
function validateFormControlResources(forms, resources3, code) {
  const available = new Set(resources3.filter(function(resource8) {
    return resource8.kind === "Schema";
  }).map(function(resource8) {
    return resource8.relativePath.toLowerCase();
  }));
  const visit = function(controls3, path) {
    controls3.forEach(function(control, index2) {
      const type2 = text(control.type, "".concat(path, "/").concat(index2, "/type")), schemaPath = "schemas/control/".concat(canonicalFormControlType(type2), "/schema.json");
      requireValue(available.has(schemaPath.toLowerCase()), code, schemaPath);
      if (Array.isArray(control.children))
        visit(control.children, "".concat(path, "/").concat(index2, "/children"));
    });
  };
  forms.forEach(function(form3, index2) {
    const children3 = object(form3.formdef, "pageurls/".concat(index2, "/formdef")).children;
    requireValue(Array.isArray(children3), "InvalidWorkflowFormDefinition", "pageurls/".concat(index2, "/formdef/children"));
    visit(children3, "pageurls/".concat(index2, "/formdef/children"));
  });
}
function validateWorkflowForms(forms, variables6, _preserveExtensions = false, sources2, workflowType = 2, fields2) {
  assertJson(forms);
  requireValue(Array.isArray(forms), "InvalidWorkflowForms", "pageurls");
  if (workflowType === 2) {
    requireValue(forms.length > 0, "MissingWorkflowForm", "pageurls");
    requireValue(forms.filter(function(form3) {
      return form3.type === 1;
    }).length === 1, "InvalidWorkflowRequestForm", "pageurls");
  }
  requireValue(sources2, "MissingWorkflowFormResources", "resources");
  const seen = /* @__PURE__ */ new Set();
  if (workflowType !== 2)
    validateFormControlResources(forms, sources2.resources, workflowType === 3 ? "MissingScheduledWorkflowControlSchema" : "MissingListWorkflowControlSchema");
  for (const form3 of forms) {
    const id10 = text(form3.id, "form/id");
    requireValue(!seen.has(id10), "DuplicateWorkflowForm", id10);
    seen.add(id10);
    text(form3.title, "form/title");
    requireValue((workflowType === 2 ? [1, 2, 5] : [2, 5]).includes(form3.type), "InvalidWorkflowFormType", id10);
    const definition = object(form3.formdef, "formdef");
    requireValue(Array.isArray(definition.children), "InvalidWorkflowFormDefinition", id10);
    const structure = validateFormControlStructure(definition.children, "$.formdef.children");
    requireValue(!structure.length, "InvalidWorkflowControlStructure", structure.join("; "));
    const result2 = validateWorkflowFormDefinition(form3, sources2, variables6, fields2);
    if (!result2.valid)
      throw new WorkflowFormValidationError(id10, result2.issues);
  }
}

// dist/core/domains/scheduled-workflow/settings.js
var SCHEDULED_SETTINGS_RESOURCES = [
  ["schemas/workflow/scheduled-settings/schema.json", "Schema"],
  ["timezone/timezone.json", "Timezone"]
];
function contract(resources3) {
  const fixed2 = requireFixedResources(resources3, SCHEDULED_SETTINGS_RESOURCES);
  const schema3 = object(JSON.parse(fixed2.get(SCHEDULED_SETTINGS_RESOURCES[0][0]).content), "scheduled-settings-schema");
  const zones = JSON.parse(fixed2.get(SCHEDULED_SETTINGS_RESOURCES[1][0]).content);
  requireValue(Array.isArray(zones), "ScheduledTimezonesUnavailable", "timezone");
  return { schema: schema3, zones: zones.filter(function(z) {
    return z !== null && typeof z === "object" && ["name", "fe", "be"].every(function(k) {
      return typeof z[k] === "string";
    });
  }) };
}
function resolve(value, zones) {
  const candidate2 = ordinalIgnoreCaseKey(trimBuilderWhitespace(value)), offset = function(name) {
    return name.startsWith("(") && name.indexOf(")") > 1 ? name.slice(1, name.indexOf(")")) : void 0;
  };
  const matches6 = zones.filter(function(zone) {
    return [zone.name, zone.fe, zone.be, offset(zone.name)].some(function(alias2) {
      return alias2 !== void 0 && ordinalIgnoreCaseKey(alias2) === candidate2;
    });
  });
  const backend = [...new Set(matches6.filter(function(zone) {
    return trimBuilderWhitespace(zone.be);
  }).map(function(zone) {
    return ordinalIgnoreCaseKey(zone.be);
  }))];
  if (backend.length === 1)
    return { zone: matches6.find(function(zone) {
      return ordinalIgnoreCaseKey(zone.be) === backend[0];
    }) };
  return { error: backend.length > 1 ? "TimeZone '".concat(value, "' is ambiguous. Use the timezone resource's full display name or frontend value (for example 'Asia/Shanghai') instead of a UTC offset alone.") : "TimeZone '".concat(value, "' was not found in the timezone resource. Use a resource display name, frontend value, or backend value.") };
}
function date2(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const [year, month, day] = value.split("-").map(Number);
  const leap2 = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return year > 0 && month >= 1 && month <= 12 && day > 0 && day <= [31, leap2 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}
function configureScheduledWorkflowSettings(input2, resources3, runTimeZone, workflowType = 3) {
  assertJson(input2);
  const reject2 = function(message, code = "scheduled_workflow_settings_invalid") {
    return { configured: false, code, message };
  };
  if (workflowType !== 3)
    return reject2("Scheduled Settings can only be configured for WorkflowType 3.", "scheduled_workflow_required");
  const { schema: schema3, zones } = contract(resources3), settings3 = structuredClone(object(input2, "settings"));
  const defaultZone = runTimeZone && trimBuilderWhitespace(runTimeZone) ? resolve(runTimeZone, zones) : void 0;
  if (settings3.TimeZone === void 0 || settings3.TimeZone === null)
    settings3.TimeZone = defaultZone && "zone" in defaultZone ? defaultZone.zone.be : "UTC";
  else if (typeof settings3.TimeZone === "string") {
    const selected = resolve(settings3.TimeZone, zones);
    if ("error" in selected)
      return reject2(selected.error, "scheduled_workflow_timezone_invalid");
    settings3.TimeZone = selected.zone.be;
  }
  if (typeof settings3.Frequency === "string" && ["1", "2"].includes(settings3.Frequency) && (!Array.isArray(settings3.Values) || !settings3.Values.length))
    return reject2("Weekly and Monthly schedules require non-empty Values from the approved plan. Weekly: 0=Sunday through 6=Saturday; Monthly: 1-31, or 0 for the last day. StartDate does not determine the selected recurrence days.");
  delete schema3.$schema;
  delete schema3.$id;
  const zoneSchema = object(object(schema3.properties, "properties").TimeZone, "TimeZone");
  zoneSchema.enum = [...new Set(zones.flatMap(function(zone) {
    return [zone.name, zone.fe, zone.be, zone.name.startsWith("(") ? zone.name.slice(1, zone.name.indexOf(")")) : ""];
  }).filter(Boolean))];
  schema3.required = schema3.required.filter(function(name) {
    return name !== "TimeZone";
  });
  if (!compileJsonSchema(schema3).evaluate(settings3).valid)
    return reject2("Settings do not match the scheduled workflow contract.");
  if (typeof settings3.Interval !== "number" || settings3.Interval > 2147483647)
    return reject2("Settings do not match the scheduled workflow contract.");
  if (!date2(settings3.StartDate) || !date2(settings3.EndDate) || settings3.EndDate <= settings3.StartDate)
    return reject2("EndDate must be a real yyyy-MM-dd date later than StartDate.");
  if (settings3.IsWorkday && settings3.Frequency !== "0")
    return reject2("IsWorkday is supported only for Daily Frequency (0).");
  if (settings3.Values !== void 0 && settings3.Values !== null && settings3.Frequency === "0")
    return reject2("Values is supported only for Weekly or Monthly Frequency.");
  return { configured: true, settings: settings3 };
}

// dist/core/domains/scheduled-workflow/scheduled-workflow.js
var SCHEDULED_WORKFLOW_NAME = "T21 UAT Scheduled Workflow";
var SCHEDULED_WORKFLOW_UPDATE_NAME = "T21 UAT Scheduled Workflow Updated";
var SCHEDULED_WORKFLOW_DESCRIPTION = "UAT offline definition only. Do not enable, publish or start.";
var scheduledDraftContractHash = "e85c53e38997316164803adcd904664b8604fb7c86f4a0fca85544a62a0e65d1";
var samplePaths = {
  StartNoneEvent: "samples/workflow/node/StartNoneEvent/default.json",
  EndNoneEvent: "samples/workflow/node/EndNoneEvent/without-email.json",
  SequenceFlow: "samples/workflow/node/SequenceFlow/default.json"
};
var SCHEDULED_WORKFLOW_RESOURCE_PATHS = [
  "schemas/workflow/variables/schema.json",
  "schemas/workflow/scheduled-settings/schema.json",
  "schemas/workflow/form/schema.json",
  "timezone/timezone.json",
  ...Object.entries(samplePaths).flatMap(function([type2, path]) {
    return ["schemas/workflow/node/".concat(type2, "/schema.json"), path];
  })
];
var SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS = deepFreeze(SCHEDULED_WORKFLOW_RESOURCE_PATHS.map(function(path) {
  return [path, path.startsWith("schemas/") ? "Schema" : path.startsWith("timezone/") ? "Timezone" : "Sample"];
}));
function validateScheduledWorkflowResources(resources3) {
  return requireFixedResources(resources3, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS);
}
var SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS = SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS;
function validateScheduledWorkflowConstructionResources(resources3) {
  requireFixedResources(resources3, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS);
  return [...resources3];
}
function resource2(sources2, path) {
  return JSON.parse(sources2.resources.find(function(resource8) {
    return resource8.relativePath === path;
  }).content);
}
function authority2(sources2) {
  validateScheduledWorkflowResources(sources2.resources);
}
function validateSettings(settings3, sources2) {
  const normalized2 = normalizeSettings(settings3, sources2);
  requireValue(settings3.TimeZone === normalized2.TimeZone, "ScheduledTimeZoneMustBeBackend", "Settings/TimeZone");
}
function normalizeSettings(settings3, sources2) {
  assertJson(settings3);
  const result2 = configureScheduledWorkflowSettings(settings3, sources2.resources);
  requireValue(result2.configured, result2.configured ? "" : result2.code, result2.configured ? "Settings" : result2.message);
  return result2.settings;
}
function checkScheduledWorkflowTarget(value) {
  assertJson(value);
  exact(value, ["applicationId", "workflowId", "key", "workflowType"], [], "target");
  int64(value.applicationId);
  int64(value.workflowId);
  requireValue(value.workflowId !== value.applicationId && value.workflowType === 3 && /^[a-zA-Z0-9_-]{1,200}$/.test(value.key), "ScheduledWorkflowOutsideScope", "target");
}
function validateScheduledWorkflow(definition, binding3, sources2) {
  assertJson(definition);
  checkScheduledWorkflowTarget(binding3);
  authority2(sources2);
  exact(definition, ["id", "key", "Name", "Description", "workflowType", "Settings", "definitionJson"], [], "workflow");
  requireValue(definition.id === binding3.workflowId && definition.key === binding3.key && definition.workflowType === 3 && typeof definition.Name === "string" && definition.Name.trim().length > 0 && typeof definition.Description === "string", "ScheduledWorkflowIdentityMismatch", "workflow");
  validateSettings(definition.Settings, sources2);
  const body = object(definition.definitionJson, "definitionJson");
  requireValue(body.workflowType === 3 && body.graphver === 2 && Array.isArray(body.pageurls) && Array.isArray(body.childshapes), "ScheduledWorkflowTypeOrFormInvalid", "definitionJson");
  validateWorkflowVariables(definition.definitionJson.variables, false, sources2.resources);
  const forms = body.pageurls;
  validateWorkflowForms(forms, definition.definitionJson.variables, true, sources2, 3);
  const result2 = evaluateWorkflowNodeFinalStages(definition.definitionJson.childshapes, sources2.resources, { workflowType: 3, variables: definition.definitionJson.variables, pages: forms.map(function(form3) {
    return { id: form3.id, type: form3.type };
  }) });
  requireValue(result2.valid, "WorkflowNodeValidationFailed", result2.errors.join("; "));
}
function prepareScheduledWorkflow(input2) {
  assertJson(input2);
  exact(input2, ["target", "settings", "resources"], ["nodeIds", "name", "description", "definitionJson"], "input");
  requireValue(input2.definitionJson === void 0 ? input2.nodeIds !== void 0 : input2.nodeIds === void 0, "AmbiguousScheduledConstruction", "input");
  checkScheduledWorkflowTarget(input2.target);
  authority2(input2);
  const variables6 = { basic: [], listref: [], filter: [], tempVars: [] };
  const templates = Object.fromEntries(Object.entries(samplePaths).map(function([type2, path]) {
    return [type2, resource2(input2, path)];
  }));
  const definition = {
    id: input2.target.workflowId,
    key: input2.target.key,
    Name: input2.name ?? SCHEDULED_WORKFLOW_NAME,
    Description: input2.description ?? SCHEDULED_WORKFLOW_DESCRIPTION,
    workflowType: 3,
    Settings: normalizeSettings(input2.settings, input2),
    definitionJson: input2.definitionJson === void 0 ? { variables: variables6, pageurls: [], childshapes: prepareWorkflowTerminalGraph(input2.nodeIds, templates), workflowType: 3, graphver: 2 } : structuredClone(input2.definitionJson)
  };
  validateScheduledWorkflow(definition, input2.target, input2);
  assertJson(definition);
  const { resources: _resources, ...createInput } = input2;
  return deepFreeze({
    kind: "ScheduledWorkflowCandidate",
    operation: "Create",
    target: structuredClone(input2.target),
    definition,
    ...input2.name === void 0 && input2.description === void 0 && input2.definitionJson === void 0 ? {} : { createInput: structuredClone(createInput) },
    diff: [{ path: "/ScheduledWorkflow", after: definition }],
    resources: structuredClone(input2.resources)
  });
}
function prepareScheduledWorkflowUpdate(binding3, baseline, sources2) {
  assertJson(baseline);
  checkScheduledWorkflowTarget(binding3);
  authority2(sources2);
  const prior = object(baseline, "baseline"), body = object(prior.definitionJson, "definitionJson");
  requireValue(prior.id === binding3.workflowId && prior.key === binding3.key && prior.workflowType === 3 && body.workflowType === 3, "ScheduledWorkflowIdentityMismatch", "baseline");
  requireValue(prior.Name === SCHEDULED_WORKFLOW_NAME && typeof prior.Description === "string", "ScheduledUpdateOutsideScope", "Name/Description");
  object(prior.Settings, "Settings");
  object(body.variables, "variables");
  requireValue(Array.isArray(body.pageurls) && Array.isArray(body.childshapes) && body.childshapes.length > 0, "ScheduledBaselineIncomplete", "definitionJson");
  const retained = structuredClone(baseline);
  const definition = { ...structuredClone(retained), Name: SCHEDULED_WORKFLOW_UPDATE_NAME };
  return deepFreeze({
    kind: "ScheduledWorkflowCandidate",
    operation: "Update",
    target: structuredClone(binding3),
    definition,
    baseline: retained,
    diff: [{ path: "/Name", before: retained.Name, after: definition.Name }],
    resources: structuredClone(sources2.resources)
  });
}
var SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS = SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS;
var validateScheduledWorkflowDraftResources = validateScheduledWorkflowConstructionResources;

// dist/contracts/workflow-validation-error.js
var WorkflowGraphValidationError = class extends ProtocolError {
  details;
  summary;
  constructor(code, details, summary) {
    super(code, "/childshapes");
    this.details = details;
    this.summary = summary;
    this.message = ["".concat(code, ": ").concat(summary), ...details.map(function(issue3) {
      return issue3.hint;
    })].join("\n");
  }
};

// dist/core/domains/workflow/full-definition.js
var same9 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var workflowNodeResultPath = "agents/workflow-agent/node-agent/schemas/result.schema.json";
function createWorkflowDefinitionValidationContext(body, sources2) {
  requireValue(Array.isArray(body.pageurls), "WorkflowFinalizedContextRequired", "definitionJson/pageurls");
  return {
    kind: "WorkflowFinalizedValidationContext",
    mode: "Finalized",
    resultSchema: requireFixedResource(sources2.resources, workflowNodeResultPath, "Schema"),
    workflow: { workflowType: 2, variables: body.variables, pages: body.pageurls.map(function(page2) {
      return { id: page2.id, type: page2.type };
    }) },
    state: {
      aliasesById: {},
      requiredNodeTypes: [],
      formulaFailures: {},
      expressionFailures: {},
      pendingFormulaArtifacts: [],
      pendingExpressionArtifacts: [],
      pendingExpressionTargets: {},
      requiredExpressionTargets: []
    }
  };
}
var strings = function(value, path) {
  requireValue(Array.isArray(value), "WorkflowFinalizedContextInvalid", path);
  for (const item3 of value)
    text(item3, path);
};
var specificDelay = function(node2) {
  if (node2.stencil.id !== "Delay" || node2.properties.type !== "until")
    return false;
  const until = node2.properties.until;
  if (!until || typeof until !== "object" || Array.isArray(until) || until.subType !== "specific")
    return false;
  const specific = until.specific;
  return !!specific && typeof specific === "object" && !Array.isArray(specific) && typeof specific.date === "string" && !isBuilderWhitespace(specific.date) && typeof specific.time === "string" && !isBuilderWhitespace(specific.time);
};
function validateFinalizedApprovalDefinitionStages(body, sources2, context3) {
  assertJson(body);
  assertJson(context3);
  exact(context3, ["kind", "mode", "workflow", "state", "resultSchema"], [], "finalizedContext");
  requireValue(context3.kind === "WorkflowFinalizedValidationContext" && context3.mode === "Finalized", "WorkflowFinalizedContextInvalid", "mode");
  exact(context3.workflow, ["workflowType", "variables", "pages"], [], "workflowFrame");
  requireValue(body.workflowType === 2 && body.graphver === 2 && context3.workflow.workflowType === 2, "InvalidWorkflowType", "definitionJson");
  requireValue(same9(context3.workflow.variables, body.variables) && same9(context3.workflow.pages, body.pageurls.map(function(page2) {
    return { id: page2.id, type: page2.type };
  })), "WorkflowParentFrameMismatch", "variables/pages");
  const state = exact(context3.state, [
    "aliasesById",
    "requiredNodeTypes",
    "formulaFailures",
    "expressionFailures",
    "pendingFormulaArtifacts",
    "pendingExpressionArtifacts",
    "pendingExpressionTargets",
    "requiredExpressionTargets"
  ], [], "nodeState");
  for (const key2 of ["requiredNodeTypes", "pendingFormulaArtifacts", "pendingExpressionArtifacts", "requiredExpressionTargets"])
    strings(state[key2], key2);
  for (const key2 of ["aliasesById", "pendingExpressionTargets"]) {
    const value = object(state[key2], key2);
    for (const entry of Object.values(value))
      text(entry, key2);
  }
  for (const key2 of ["formulaFailures", "expressionFailures"]) {
    const failures = object(state[key2], key2);
    for (const failure of Object.values(failures)) {
      const value = exact(failure, ["code", "message", "childRunId"], [], "delegationFailure");
      for (const field3 of ["code", "message", "childRunId"])
        requireValue(typeof value[field3] === "string", "WorkflowFinalizedContextInvalid", field3);
    }
  }
  validateResourceContents([context3.resultSchema]);
  requireValue(context3.resultSchema.kind === "Schema" && context3.resultSchema.relativePath === workflowNodeResultPath, "WorkflowResultSchemaBindingMismatch", "resultSchema");
  const graph = { nodes: body.childshapes };
  assertJson(graph);
  const shape2 = compileNativeJsonSchema(JSON.parse(context3.resultSchema.content)).evaluateHierarchy(graph);
  if (!shape2.valid) {
    let issues = function(result3) {
      if (result3.valid)
        return [];
      const path = result3.path.replace(/^\/nodes(?=\/|$)/, "/childshapes");
      return [
        ...Object.entries(result3.errors).map(function([keyword, hint]) {
          return { path, keyword, hint };
        }),
        ...result3.details.flatMap(issues)
      ];
    };
    const details = issues(shape2).map(function(issue3) {
      const index2 = /^\/childshapes\/(\d+)/.exec(issue3.path);
      const nodeIndex = index2 ? Number(index2[1]) : null;
      const node2 = nodeIndex === null ? void 0 : body.childshapes[nodeIndex];
      return { ...issue3, nodeIndex, nodeId: node2?.id ?? null, nodeType: node2?.stencil?.id ?? null };
    });
    throw new WorkflowGraphValidationError("WorkflowNodeResultSchemaInvalid", details, "The graph does not match the Builder node result schema.");
  }
  validateWorkflowVariables(body.variables, true, sources2.resources);
  validateWorkflowForms(body.pageurls, body.variables, true, sources2);
  const nodeIssues = /* @__PURE__ */ new Map();
  const result2 = evaluateWorkflowNodeFinalStages(body.childshapes, sources2.resources, context3.workflow, context3.state, function(issue3, index2) {
    return nodeIssues.set(index2, issue3);
  });
  if (!result2.valid)
    throw new WorkflowGraphValidationError("WorkflowNodeValidationFailed", result2.errors.map(function(hint, index2) {
      return nodeIssues.get(index2) ?? { path: "/childshapes", hint };
    }), "The graph failed Builder node validation.");
}
function validateFinalizedApprovalDefinition(body, sources2, context3, services) {
  validateFinalizedApprovalDefinitionStages(body, sources2, context3);
  requireValue(services && typeof services.validateNodeArtifacts === "function", "WorkflowDependencyIncomplete", "NodeArtifacts.FormulaExpressionAndNestedProperties");
  const artifactErrors = services.validateNodeArtifacts(body, context3, sources2);
  requireValue(Array.isArray(artifactErrors) && artifactErrors.every(function(error2) {
    return typeof error2 === "string";
  }), "WorkflowArtifactValidationInvalid", "diagnostics");
  requireValue(artifactErrors.length === 0, "WorkflowNodeValidationFailed", artifactErrors.join("; "));
  for (const node2 of body.childshapes.filter(specificDelay)) {
    requireValue(services && typeof services.validateDelaySpecificTarget === "function", "WorkflowDependencyIncomplete", "Delay.DateTimeTryParse");
    const errors = services.validateDelaySpecificTarget(node2);
    requireValue(Array.isArray(errors) && errors.length === 0, "WorkflowNodeValidationFailed", errors.join("; "));
  }
}

// dist/core/domains/workflow/metadata.js
function getAlreadyFinalizedWorkflowMetadataError(metadata2) {
  return metadata2.key == null || isBuilderWhitespace(metadata2.key) || metadata2.name == null || isBuilderWhitespace(metadata2.name) ? { code: "workflow_definition_invalid", message: "WorkflowAgent returned a definition with missing or invalid workflow metadata." } : null;
}

// dist/core/domains/workflow/sequential-layout.js
var cardsPerRow = 5;
var columnStep = 350;
var cardWidth = 210;
var specialNodes = /* @__PURE__ */ new Set(["InclusiveGateway", "Connector", "EndRejectEvent", "Loop", "LoopBody", "LoopBreak", "SignalEvent"]);
function labelGap(flow) {
  const { documentation, name } = flow.properties ?? {};
  const label = typeof documentation === "string" && trimBuilderWhitespace(documentation) || (typeof name === "string" ? trimBuilderWhitespace(name) : "");
  let width = 0;
  for (let index2 = 0; index2 < label.length; index2++)
    width += label.charCodeAt(index2) <= 127 ? 6 : 12;
  return label ? Math.min(266, width + 24) : 0;
}
function columnOf(index2) {
  const offset = index2 % cardsPerRow;
  return Math.floor(index2 / cardsPerRow) % 2 === 0 ? offset : cardsPerRow - 1 - offset;
}
function withSequentialApprovalLayoutIfMissing(body) {
  if (!Array.isArray(body.childshapes) || body.childshapes.some(function(element14) {
    return !element14?.stencil?.id;
  }))
    return body;
  const nodes2 = body.childshapes.filter(function(element14) {
    return element14.stencil.id !== "SequenceFlow";
  });
  if (!nodes2.length || nodes2.some(function(node2) {
    return Object.hasOwn(node2, "position");
  }))
    return body;
  const flows = body.childshapes.filter(function(element14) {
    return element14.stencil.id === "SequenceFlow";
  });
  const starts = nodes2.filter(function(node2) {
    return node2.stencil.id === "StartNoneEvent";
  });
  const byId = new Map(nodes2.map(function(node2) {
    return [node2.id, node2];
  }));
  const outgoing = /* @__PURE__ */ new Map();
  const code = "WorkflowAutomaticLayoutUnsupported";
  requireValue(starts.length === 1 && flows.length === nodes2.length - 1 && byId.size === nodes2.length && nodes2.every(function(node2) {
    return typeof node2.id === "string" && !!node2.id && !specialNodes.has(node2.stencil.id) && !Object.hasOwn(node2, "size") && !Object.hasOwn(node2, "bounds") && !Object.hasOwn(node2, "children");
  }), code, "childshapes: provide positions for graphs other than a single chain of standard cards");
  for (const flow of flows) {
    const source2 = flow.source?.id, target6 = flow.target?.id;
    requireValue(typeof source2 === "string" && byId.has(source2) && typeof target6 === "string" && byId.has(target6) && !outgoing.has(source2) && !flow.vertices?.length, code, "childshapes/".concat(flow.id, ": invalid endpoints, branching, or explicit routing"));
    outgoing.set(source2, flow);
  }
  const ordered = [], visited = /* @__PURE__ */ new Set();
  let current = starts[0];
  while (current) {
    requireValue(!visited.has(current.id), code, "childshapes/".concat(current.id, ": cyclic path"));
    ordered.push(current);
    visited.add(current.id);
    const next = outgoing.get(current.id)?.target?.id;
    current = next === void 0 ? void 0 : byId.get(next);
  }
  requireValue(ordered.length === nodes2.length && ordered.at(-1)?.stencil.id === "EndNoneEvent", code, "childshapes: path must reach every card and terminate at a normal end");
  const gaps = Array.from({ length: cardsPerRow - 1 }, function() {
    return columnStep - cardWidth;
  });
  for (const [index2, node2] of ordered.entries()) {
    const flow = outgoing.get(node2.id);
    if (!flow || (index2 + 1) % cardsPerRow === 0)
      continue;
    const boundary = Math.min(columnOf(index2), columnOf(index2 + 1));
    gaps[boundary] = Math.max(gaps[boundary], labelGap(flow));
  }
  const columns = [100];
  for (const gap of gaps)
    columns.push(columns.at(-1) + cardWidth + gap);
  const positions = new Map(ordered.map(function(node2, index2) {
    return [node2.id, {
      x: columns[columnOf(index2)],
      y: 400 + Math.floor(index2 / cardsPerRow) * 215
    }];
  }));
  return { ...body, childshapes: body.childshapes.map(function(element14) {
    const position = element14.stencil.id === "SequenceFlow" ? void 0 : positions.get(element14.id);
    return position ? { ...element14, position } : element14;
  }) };
}

// dist/core/domains/workflow/workflow.js
var WORKFLOW_CREATE_NAME = "T20 UAT Approval Workflow";
var WORKFLOW_UPDATE_NAME = "T20 UAT Approval Workflow Updated";
var json3 = function(value) {
  assertJson(value);
  return value;
};
var equal4 = function(a, b) {
  return canonicalJson(json3(a)) === canonicalJson(json3(b));
};
var samplePaths2 = {
  StartNoneEvent: "samples/workflow/node/StartNoneEvent/default.json",
  MultiAssignmentTask: "samples/workflow/node/MultiAssignmentTask/default.json",
  EndNoneEvent: "samples/workflow/node/EndNoneEvent/without-email.json",
  SequenceFlow: "samples/workflow/node/SequenceFlow/default.json"
};
var WORKFLOW_RESOURCE_PATHS = [
  ...Object.values(samplePaths2),
  "samples/workflow/node/MultiAssignmentTask/direct-assignment-approval.json",
  "samples/workflow/node/SequenceFlow/conditional.json",
  "samples/workflow/form/default.json",
  "samples/control/input/default.json",
  "schemas/workflow/variables/schema.json",
  "schemas/workflow/form/schema.json",
  "schemas/control/input/schema.json",
  ...Object.keys(samplePaths2).map(function(type2) {
    return "schemas/workflow/node/".concat(type2, "/schema.json");
  })
];
function checkApprovalWorkflowTarget(value) {
  exact(value, ["applicationId", "workflowId", "key", "workflowType"], [], "target");
  int64(value.applicationId);
  int64(value.workflowId);
  requireValue(value.workflowId !== value.applicationId && value.workflowType === 2 && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(value.key), "WorkflowOutsideScope", "target");
}
function principal(value) {
  exact(value, ["id", "name", "source", "sourceHash"], [], "principal");
  int64(value.id);
  text(value.name, "principal/name");
  sha256(value.sourceHash);
  requireValue(value.source === "McpCurrentUser", "UntrustedWorkflowPrincipal", "principal");
}
function validateApprovalWorkflow(definition, binding3, actor, sources2, _preserveExtensions = false, expectedName, services) {
  assertJson(definition);
  checkApprovalWorkflowTarget(binding3);
  principal(actor);
  validateResourceContents(sources2.resources);
  requireValue(definition.id === binding3.workflowId && definition.key === binding3.key && definition.workflowType === 2 && (expectedName === void 0 || definition.Name === expectedName) && (typeof definition.Description === "string" || definition.Description === null), "WorkflowIdentityMismatch", "workflow");
  const body = definition.definitionJson;
  const error2 = getAlreadyFinalizedWorkflowMetadataError({ key: definition.key, name: typeof definition.Name === "string" ? definition.Name : null });
  requireValue(!error2, error2?.code ?? "workflow_definition_invalid", error2?.message ?? "Name");
  requireValue(body.workflowType === 2 && body.graphver === 2 && !Object.hasOwn(definition, "Settings"), "InvalidWorkflowType", "definitionJson");
  if (sources2.finalizedContext)
    validateFinalizedApprovalDefinition(body, sources2, sources2.finalizedContext, services);
  else
    validateFinalizedApprovalDefinitionStages(body, sources2, createWorkflowDefinitionValidationContext(body, sources2));
}
function prepareApprovalWorkflowDefinition(input2) {
  const prepared = constructApprovalWorkflow(input2);
  validateApprovalWorkflow(prepared.definition, input2.target, input2.principal, prepared);
  return prepared;
}
function prepareApprovalWorkflow(input2, services) {
  requireValue(input2.finalizedContext, "WorkflowFinalizedContextRequired", "finalizedContext");
  const prepared = constructApprovalWorkflow(input2, true);
  validateApprovalWorkflow(prepared.definition, input2.target, input2.principal, input2, false, prepared.definition.Name, services);
  return prepared;
}
function rebuildPreservedFinalizedWorkflow(input2) {
  requireValue(input2.finalizedContext, "WorkflowFinalizedContextRequired", "finalizedContext");
  const prepared = constructApprovalWorkflow(input2, true);
  validateFinalizedApprovalDefinitionStages(prepared.definition.definitionJson, prepared, input2.finalizedContext);
  return prepared;
}
function constructApprovalWorkflow(input2, finalized = false) {
  exact(input2, ["target", "principal", "resources", "definitionJson", "name", ...finalized ? ["finalizedContext"] : []], ["description"], "input");
  requireValue(input2.definitionJson, "WorkflowDefinitionRequired", "definitionJson");
  checkApprovalWorkflowTarget(input2.target);
  principal(input2.principal);
  requireValue(typeof input2.name === "string" && (input2.description === void 0 || input2.description === null || typeof input2.description === "string"), "workflow_definition_invalid", "name/description");
  const error2 = getAlreadyFinalizedWorkflowMetadataError({ key: input2.target.key, name: input2.name });
  requireValue(!error2, error2?.code ?? "workflow_definition_invalid", error2?.message ?? "name");
  const name = input2.name, description = input2.description === void 0 ? "" : input2.description;
  const source2 = structuredClone(input2.definitionJson);
  const body = finalized ? source2 : withSequentialApprovalLayoutIfMissing(source2);
  const definition = {
    id: input2.target.workflowId,
    key: input2.target.key,
    Name: name,
    Description: description,
    workflowType: 2,
    definitionJson: body
  };
  return deepFreeze({
    kind: "WorkflowCandidate",
    operation: "Create",
    target: structuredClone(input2.target),
    definition,
    createName: name,
    createDefinition: finalized ? structuredClone(source2) : source2,
    createDescription: description,
    ...finalized ? { constructionMode: "CompleteFinalized", finalizedContext: structuredClone(input2.finalizedContext) } : {},
    diff: [{ path: "/Workflow", after: json3(definition) }],
    resources: structuredClone(input2.resources)
  });
}
function prepareApprovalWorkflowUpdate(binding3, baseline, actor, sources2, name = WORKFLOW_UPDATE_NAME) {
  requireValue(name === WORKFLOW_UPDATE_NAME && baseline.Name === WORKFLOW_CREATE_NAME, "WorkflowUpdateOutsideScope", "/Name");
  validateApprovalWorkflow(baseline, binding3, actor, sources2);
  const definition = { ...structuredClone(baseline), Name: name };
  const { Name: priorName, ...prior } = baseline, { Name: nextName, ...next } = definition;
  requireValue(equal4(prior, next), "WorkflowUpdateOutsideScope", "baseline");
  return deepFreeze({
    kind: "WorkflowCandidate",
    operation: "Update",
    target: structuredClone(binding3),
    definition,
    baseline: structuredClone(baseline),
    diff: [{ path: "/Name", before: priorName, after: nextName }],
    resources: structuredClone(sources2.resources)
  });
}

// dist/core/domains/workflow/execution.js
var same10 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function checkWorkflowExecutionTarget(target6, operation) {
  object(target6, "target");
  if (target6.workflowType === 3) {
    exact(target6, ["kind", "workspaceId", "appId", "applicationId", "workflowId", "key", "workflowType"], [], "target");
    const { kind: kind3, workspaceId, appId, ...logical2 } = target6;
    checkScheduledWorkflowTarget(logical2);
    text(workspaceId, "workspaceId");
    requireValue(kind3 === "Workflow" && ["Create", "Update"].includes(operation) && Number.isInteger(appId) && appId >= 1 && appId <= 999, "ScheduledTargetMismatch", "target");
    return;
  }
  exact(target6, ["kind", "workspaceId", "appId", "applicationId", "workflowId", "key", "workflowType"], [], "target");
  requireValue(["Create", "Update"].includes(operation) && target6.kind === "Workflow" && target6.workflowType === 2, "WorkflowOperationOutsideScope", "target");
  text(target6.workspaceId, "workspaceId");
  const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...logical } = target6;
  checkApprovalWorkflowTarget(logical);
  requireValue(Number.isInteger(target6.appId) && target6.appId > 0 && target6.appId <= 999, "WorkflowTargetMismatch", "target");
}
function checkedApprovalExecutionInput(input2) {
  assertJson(input2);
  exact(input2, [
    "objectKind",
    "operation",
    "target",
    "parentApp",
    "definition",
    "preparation",
    "publication",
    "resourceRelease",
    "nativeFactsHash",
    "allowedScopes",
    "resources",
    "changedPaths",
    "references"
  ], ["nativeSaveContractHash", "builderBindings", "nodeContextSnapshot"], "workflowInput");
  if (input2.nativeSaveContractHash !== void 0)
    sha256(input2.nativeSaveContractHash);
  requireValue(input2.objectKind === "Workflow", "WorkflowOperationOutsideScope", "objectKind");
  checkWorkflowExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  requireValue(input2.parentApp.category === "Info" && input2.parentApp.applicationId === input2.target.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId, "WorkflowParentMismatch", "parentApp");
  assertResourceReleaseIdentity(input2.resourceRelease);
  validateCompleteApprovalExecutionResources(input2);
  const editing = input2.preparation.kind === "ApprovalDraftEdit";
  if (editing)
    requireValue(input2.operation === "Update" && input2.nativeSaveContractHash !== void 0 && input2.definition.operation === "DraftEdit", "WorkflowDraftEditBindingRequired", "preparation");
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && (editing ? input2.changedPaths.length > 0 && same10(input2.changedPaths, ["/childshapes", "/pageurls", "/variables/basic", "/variables/listref", "/variables/filter", "/variables/tempVars"].filter(function(path) {
    return input2.changedPaths.includes(path);
  })) : same10(input2.changedPaths, input2.operation === "Create" ? ["/definition"] : ["/Name"])), "WorkflowCandidateMismatch", "paths/references");
  requireValue(Array.isArray(input2.allowedScopes) && new Set(input2.allowedScopes).size === input2.allowedScopes.length && input2.allowedScopes.every(function(s) {
    return typeof s === "string" && s.trim().length > 0;
  }), "WorkflowScopeMismatch", "allowedScopes");
  return deepFreeze(structuredClone(input2));
}
function validateCompleteApprovalExecutionResources(input2) {
  validateResourceContents(input2.resources);
  const bindings = input2.builderBindings;
  requireValue(Array.isArray(bindings) && bindings.length === 3, "WorkflowBuilderSnapshotRequired", "builderBindings");
  if (input2.operation === "Create" || input2.preparation.kind === "ApprovalDraftEdit") {
    const snapshot = input2.nodeContextSnapshot;
    requireValue(snapshot, "WorkflowNodeContextCapabilityRequired", "nodeContextSnapshot");
    exact(snapshot, ["kind", "formatVersion", "material", "snapshotHash"], [], "nodeContextSnapshot");
    requireValue((snapshot.kind === "WorkflowNodeContextSnapshot" || snapshot.kind === "StandaloneWorkflowNodeSnapshot") && snapshot.formatVersion === "1.0" && same10(snapshot.material.resourceRelease, input2.resourceRelease) && same10(snapshot.material.nodeAgentBinding, bindings.find(function(binding3) {
      return binding3.agentType === "WorkflowNodeAgent";
    })), "WorkflowNodeContextResourceMismatch", "nodeContextSnapshot");
    const { snapshotHash, ...body } = snapshot;
    assertJson(body);
    requireValue(sha256(snapshotHash) === contentDigest(canonicalJson(body)), "WorkflowNodeContextInvalid", "snapshotHash");
  } else
    requireValue(input2.nodeContextSnapshot === void 0, "WorkflowNodeContextOutsideCompleteCreate", "nodeContextSnapshot");
  for (const { agentType, sourcePath } of WORKFLOW_BUILDER_PHASES) {
    const matches6 = bindings.filter(function(binding4) {
      return binding4.agentType === agentType;
    });
    requireValue(matches6.length === 1, "WorkflowAgentBindingMismatch", agentType);
    const binding3 = matches6[0];
    exact(binding3, ["agentType", "sourcePath", "sourceHash", "snapshotId", "allowedScopes"], [], "builderBinding");
    requireValue(binding3.sourcePath === sourcePath, "WorkflowAgentBindingMismatch", agentType);
    sha256(binding3.sourceHash);
    sha256(binding3.snapshotId);
    normalizedScopes(binding3.allowedScopes);
  }
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const phase of WORKFLOW_BUILDER_PHASES)
    for (const path of phase.paths) {
      const resources3 = input2.resources.filter(function(resource8) {
        return resource8.relativePath === path || resource8.relativePath.startsWith(path + "/");
      });
      requireValue(resources3.length > 0, "MissingRequiredResource", path);
      const binding3 = bindings.find(function(binding4) {
        return binding4.agentType === phase.agentType;
      });
      const agentScopes = normalizedScopes(binding3.allowedScopes);
      for (const resource8 of resources3) {
        requireValue(scopeAllows(resource8.relativePath, scopes), "ResourceScopeDenied", resource8.relativePath);
        requireValue(scopeAllows(resource8.relativePath, agentScopes), "WorkflowAgentResourceScopeDenied", resource8.relativePath);
      }
    }
}
function isScheduledWorkflowExecutionInput(input2) {
  object(input2, "input");
  object(input2.target, "target");
  return input2.target.workflowType === 3;
}
function checkedScheduledExecutionInput(input2) {
  assertResourceReleaseIdentity(input2.resourceRelease);
  assertJson(input2);
  exact(input2, ["objectKind", "operation", "target", "parentApp", "definition", "preparation", "publication", "resourceRelease", "nativeFactsHash", "allowedScopes", "resources", "changedPaths", "references"], ["scheduledDraftContractHash", "allocation", "confirmedCreate", "baselineRead"], "scheduledInput");
  checkWorkflowExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  object(input2.publication, "publication");
  object(input2.publication.parameters, "parameters");
  object(input2.definition, "definition");
  object(input2.preparation, "preparation");
  requireValue(input2.objectKind === "Workflow" && input2.parentApp.category === "Info" && input2.parentApp.applicationId === input2.target.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId, "ScheduledParentMismatch", "parentApp");
  if ("scheduledDraftContractHash" in input2) {
    requireValue(input2.scheduledDraftContractHash === scheduledDraftContractHash, "ScheduledDraftContractMismatch", "draftContract");
    validateScheduledWorkflowDraftResources(input2.resources);
    const created = input2.preparation.kind === "ScheduledCreate";
    const editing = input2.preparation.kind === "ScheduledDraftEdit";
    const existing = editing && "changes" in input2.preparation;
    exact(input2.preparation, editing ? ["kind", existing ? "changes" : "settings"] : ["kind", "source", ...created ? ["reads"] : []], [], "preparation");
    requireValue((created || editing || input2.preparation.kind === "ScheduledCarrierRename") && input2.operation === (created ? "Create" : "Update") && input2.definition.kind === "NativeScheduledDraftCandidate" && input2.definition.operation === (created ? "Create" : editing ? "DraftEdit" : "Rename") && input2.definition.nativeSubmit === true && input2.definition.saveSemantics === "CompletedScheduledDraftSaveAndPreservedRequest" && input2.definition.draftContractHash === input2.scheduledDraftContractHash, "ScheduledDraftPreparationMismatch", "definition");
    requireValue(created ? !!input2.allocation && !input2.confirmedCreate && input2.baselineRead === void 0 : !input2.allocation && (existing ? !input2.confirmedCreate : !!input2.confirmedCreate) && input2.baselineRead !== void 0, "ScheduledDraftIdentitySourceRequired", "identity");
    requireValue(input2.references.length === 0 && (existing ? input2.changedPaths.length > 0 : same10(input2.changedPaths, created ? ["/definition"] : editing ? ["/Settings"] : ["/Name"])) && input2.allowedScopes.length > 0 && input2.allowedScopes.every(function(s) {
      return typeof s === "string" && s.trim().length > 0;
    }) && new Set(input2.allowedScopes).size === input2.allowedScopes.length, "ScheduledCandidateMismatch", "paths/scopes");
    return deepFreeze(structuredClone(input2));
  }
  requireValue(!("allocation" in input2) && !("confirmedCreate" in input2) && !("baselineRead" in input2), "ScheduledDraftIdentityOutsideContract", "identity");
  if (input2.preparation.kind !== "ScheduledRename") {
    const created = input2.preparation.kind === "ScheduledCreate";
    exact(input2.preparation, ["kind", "source", ...created ? ["reads"] : []], [], "preparation");
    requireValue((created || input2.preparation.kind === "ScheduledCarrierRename") && input2.operation === (created ? "Create" : "Update") && input2.definition.kind === "NativeScheduledConstructionCandidate" && input2.definition.operation === (created ? "Create" : "Rename"), "ScheduledPreparationMismatch", "kind/operation");
    validateScheduledWorkflowConstructionResources(input2.resources);
    requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same10(input2.changedPaths, created ? ["/definition"] : ["/Name"]) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every(function(s) {
      return typeof s === "string" && s.trim().length > 0;
    }), "ScheduledCandidateMismatch", "references/paths/scopes");
    return deepFreeze(structuredClone(input2));
  }
  requireValue(input2.operation === "Update", "ScheduledPreparationMismatch", "operation");
  validateScheduledWorkflowResources(input2.resources);
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same10(input2.changedPaths, ["/Name"]) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every(function(s) {
    return typeof s === "string" && s.trim().length > 0;
  }), "ScheduledCandidateMismatch", "references/paths/scopes");
  exact(input2.preparation, ["kind", "baseline", "name"], [], "preparation");
  requireValue(input2.preparation.kind === "ScheduledRename" && input2.definition.kind === "NativeScheduledRenameCandidate", "ScheduledPreparationMismatch", "kind");
  return deepFreeze(structuredClone(input2));
}
function checkedWorkflowExecutionInput(input2) {
  return isScheduledWorkflowExecutionInput(input2) ? checkedScheduledExecutionInput(input2) : checkedApprovalExecutionInput(input2);
}

// dist/core/domains/form-report/execution.js
var same11 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function checkFormReportExecutionTarget(target6, operation) {
  requireValue(operation === "Update", "ReportExecutionTargetMismatch", "operation");
  checkRealSourceFormReportExecutionTarget(target6, operation);
}
function checkRealSourceFormReportExecutionTarget(target6, operation) {
  exact(target6, ["kind", "workspaceId", "appId", "applicationId", "listSetId", "reportId"], [], "target");
  text(target6.workspaceId, "workspaceId");
  for (const id10 of [target6.applicationId, target6.listSetId, target6.reportId])
    int64(id10);
  requireValue(target6.kind === "FormReport" && ["Create", "Update"].includes(operation) && Number.isInteger(target6.appId) && target6.appId >= 1 && target6.appId <= 999, "ReportExecutionTargetMismatch", "target");
}
function checkedFormReportExecutionInput(input2) {
  assertJson(input2);
  exact(input2, [
    "objectKind",
    "operation",
    "target",
    "parentApp",
    "definition",
    "preparation",
    "publication",
    "resourceRelease",
    "nativeFactsHash",
    "allowedScopes",
    "resources",
    "changedPaths",
    "references"
  ], input2.definition?.kind === "NativeFormReportDraftCandidate" ? ["formReportDraftContractHash"] : [], "input");
  if (["NativeRealSourceFormReportCandidate", "NativeFormReportDraftCandidate"].includes(input2.definition.kind))
    checkRealSourceFormReportExecutionTarget(input2.target, input2.operation);
  else
    checkFormReportExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  object(input2.publication, "publication");
  object(input2.publication.parameters, "parameters");
  object(input2.definition, "definition");
  object(input2.preparation, "preparation");
  const { kind: _kind, workspaceId: _workspace, appId: _appId, ...target6 } = input2.target;
  const draft2 = input2.definition.kind === "NativeFormReportDraftCandidate", real = input2.definition.kind === "NativeRealSourceFormReportCandidate";
  const paths2 = draft2 ? input2.operation === "Create" ? ["/FormReport"] : input2.preparation.kind === "FormReportStatusRepair" ? ["/List/Status"] : ["/Model/Name", "/List/Title"] : input2.definition.kind === "NativeRealSourceFormReportCandidate" ? input2.definition.domain.diff.map(function(d) {
    return d.path;
  }) : input2.preparation.diff.map(function(d) {
    return d.path;
  });
  if (draft2) {
    const d = input2;
    requireValue(d.operation === d.definition.operation && (d.operation === "Create" ? d.preparation.kind === "FormReportDraftCreate" : ["FormReportDraftRename", "FormReportStatusRepair"].includes(d.preparation.kind)), "ReportDraftExecutionMismatch", "preparation");
  } else if (real) {
    const r = input2;
    requireValue(r.operation === r.definition.operation && r.preparation.kind === (r.operation === "Create" ? "RealSourceCreate" : "RealSourceUpdate"), "ReportRealExecutionMismatch", "operation/preparation");
  } else {
    const offline = input2;
    requireValue(offline.operation === "Update" && offline.preparation.operation === "Update" && offline.definition.kind === "NativeFormReportUpdateCandidate" && same11(offline.preparation.target, target6) && same11(offline.resources, offline.preparation.resources), "ReportExecutionBindingMismatch", "offline");
  }
  requireValue(input2.objectKind === "FormReport" && same11(input2.definition.target, target6) && input2.parentApp.category === "Info" && input2.parentApp.applicationId === target6.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId, "ReportExecutionBindingMismatch", "input");
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same11(input2.changedPaths, paths2) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every(function(s) {
    return typeof s === "string" && s.trim().length > 0;
  }), "ReportExecutionScopeMismatch", "references/paths/scopes");
  return deepFreeze(structuredClone(input2));
}

// dist/contracts/list-workflow-layout.js
var listWorkflowInitialLayout = deepFreeze({
  StartNoneEvent: { x: 200, y: 200 },
  EndNoneEvent: { x: 465, y: 200 },
  graphposition: { x: 200, y: 200, width: 475, height: 60 },
  eventDiameter: 60
});

// dist/core/domains/list/confirmed-fields.js
function validateConfirmedFields(values3, listId) {
  int64(listId);
  requireValue(Array.isArray(values3), "ConfirmedFieldsUnavailable", "fields");
  const ids = /* @__PURE__ */ new Set(), names3 = /* @__PURE__ */ new Set(), internal = /* @__PURE__ */ new Set();
  for (const value of values3) {
    const f = value.field;
    int64(f.FieldID);
    text(value.actionRef, "actionRef");
    text(value.runId, "runId");
    requireValue(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value.actionRef), "UnconfirmedField", "actionRef");
    text(f.InternalName, "InternalName");
    text(f.DisplayName, "DisplayName");
    requireValue(isFieldWriteAcknowledgement(value.proof) && value.definitionProof === "HardValidatedFixedRequest" && value.isFilterMapping === "unavailable" && f.ListID === listId && f.IsSystem === false && typeof f.Type === "string" && f.Type.trim().length > 0 && typeof f.FieldType === "string" && f.FieldType.trim().length > 0 && Number.isInteger(f.FieldIndex) && f.FieldIndex > 0 && f.FieldName === f.FieldType + f.FieldIndex && !ids.has(f.FieldID) && !names3.has(f.FieldName) && !internal.has(f.InternalName), "UnconfirmedField", "fields");
    ids.add(f.FieldID);
    names3.add(f.FieldName);
    internal.add(f.InternalName);
  }
  return [...values3];
}

// dist/core/domains/list/workflow-associations.js
var fail2 = function(message) {
  throw new ProtocolError("ListAssociationRejected", message);
};
var present2 = function(value) {
  return typeof value === "string" && value.trim().length > 0;
};
var required = function(value, path) {
  if (!present2(value))
    fail2("".concat(path, " is required."));
};
function numericId(id10) {
  if (typeof id10 !== "string" || !/^-?\d+$/.test(id10))
    return;
  const value = BigInt(id10);
  return value >= -9223372036854775808n && value <= 9223372036854775807n ? value : void 0;
}
function validateListFlowMappings(mappings, workflows) {
  const byKey = /* @__PURE__ */ new Map(), workflowIds = /* @__PURE__ */ new Set();
  for (const workflow4 of workflows) {
    required(workflow4.key, "workflows[].Key");
    const key2 = ordinalIgnoreCaseKey(workflow4.key);
    if (byKey.has(key2))
      fail2("workflows contains duplicate Key '".concat(workflow4.key, "'."));
    byKey.set(key2, workflow4);
    if (present2(workflow4.id)) {
      if (workflowIds.has(workflow4.id))
        fail2("workflows must contain unique id values.");
      workflowIds.add(workflow4.id);
    }
  }
  const ids = /* @__PURE__ */ new Set(), keys = /* @__PURE__ */ new Set();
  mappings.forEach(function(mapping2, index2) {
    const path = "listFlowMappings[".concat(index2, "]");
    if (!mapping2)
      fail2("".concat(path, " is required."));
    const value = mapping2, id10 = numericId(value.ID);
    if (id10 === void 0 || id10 <= 0n || ids.has(id10))
      fail2("".concat(path, ".ID must be a unique positive value."));
    ids.add(id10);
    required(value.Title, "".concat(path, ".Title"));
    required(value.DefKey, "".concat(path, ".DefKey"));
    const key2 = ordinalIgnoreCaseKey(value.DefKey);
    if (keys.has(key2))
      fail2("".concat(path, ".DefKey must be unique."));
    keys.add(key2);
    const workflow4 = byKey.get(key2);
    if (!workflow4)
      fail2("".concat(path, ".DefKey must reference a workflow Key in workflows."));
    required(workflow4.Name, "workflows[".concat(value.DefKey, "].Name"));
    if (workflow4.definitionJson == null)
      fail2("workflows[".concat(value.DefKey, "].definitionJson is required."));
    if (workflow4.definitionJson.workflowType !== 1)
      fail2("workflows[".concat(value.DefKey, "].workflowType must be 1 for a Data List workflow."));
    let setting3;
    if (value.Setting === null)
      fail2("Value cannot be null. (Parameter 'json')");
    try {
      setting3 = parseNativeJson(value.Setting === void 0 ? "" : value.Setting);
    } catch (error2) {
      if (error2 instanceof NativeJsonParseError)
        fail2("".concat(path, ".Setting must be valid JSON: ").concat(error2.message));
      throw error2;
    }
    if (setting3 === null || typeof setting3 !== "object" || Array.isArray(setting3) || !Object.hasOwn(setting3, "properties"))
      fail2("".concat(path, ".Setting must be a JSON object string."));
  });
}
function validateListNotifications(notifications, mappings = []) {
  const mappingIds = /* @__PURE__ */ new Set(), ids = /* @__PURE__ */ new Set();
  for (const mapping2 of mappings) {
    const id10 = numericId(mapping2.ID);
    if (mappingIds.has(id10))
      fail2("An item with the same key has already been added. Key: ".concat(id10));
    mappingIds.add(id10);
  }
  notifications.forEach(function(notification3, index2) {
    const path = "notifications[".concat(index2, "]");
    if (!notification3)
      fail2("".concat(path, " is required."));
    const value = notification3, id10 = numericId(value.ID), category4 = numericId(value.CategoryID);
    if (id10 === void 0 || id10 <= 0n || ids.has(id10))
      fail2("".concat(path, ".ID must be unique and positive."));
    ids.add(id10);
    required(value.Title, "".concat(path, ".Title"));
    const hasCategory = value.CategoryID != null && category4 !== 0n, workflow4 = category4 !== void 0 && category4 > 1n;
    if (hasCategory && !workflow4)
      fail2("".concat(path, ".CategoryID must be omitted (or legacy 0) for a normal reminder or greater than 1 for a workflow trigger notification. ID=").concat(id10, ", Title='").concat(value.Title, "', CategoryID=").concat(value.CategoryID, "."));
    if (value.SendType === 16 && !workflow4)
      fail2("".concat(path, ".CategoryID must reference a ListFlowMapping for SendType 16. ID=").concat(id10, ", Title='").concat(value.Title, "', CategoryID=").concat(value.CategoryID ?? "null", "."));
    if (workflow4) {
      if (!mappingIds.has(category4))
        fail2("".concat(path, ".CategoryID must reference an existing ListFlowMapping ID."));
      if (value.SendType !== 16)
        fail2("".concat(path, ".SendType must be 16 for a workflow trigger notification."));
      if (![1, 3, 4].includes(value.Type))
        fail2("".concat(path, ".Type must be 1, 3, or 4 for a workflow trigger notification."));
    } else if (![1, 2, 4, 8].includes(value.SendType))
      fail2("".concat(path, ".SendType must be 1, 2, 4, or 8."));
    if (value.Type < 1 || value.Type > 5)
      fail2("".concat(path, ".Type must be from 1 to 5."));
    const sender = /^\d+$/.test(value.From) ? numericId(value.From) : void 0;
    if (!workflow4 && !["", "0"].includes(value.From) && (sender === void 0 || sender <= 0n))
      fail2("".concat(path, ".From must be empty, '0', or a positive mail-setting ID."));
    if (![0, 1].includes(value.Status))
      fail2("".concat(path, ".Status must be 0 or 1."));
  });
}
function validateCompletedListWorkflowAssociations(mappings, workflows, notifications) {
  const byKey = /* @__PURE__ */ new Set();
  for (const mapping2 of mappings) {
    const key2 = ordinalIgnoreCaseKey(mapping2.DefKey);
    if (byKey.has(key2))
      fail2("Workflow key '".concat(mapping2.DefKey, "' must be referenced by only one ListFlowMapping."));
    byKey.add(key2);
  }
  for (const workflow4 of workflows)
    if (!byKey.has(ordinalIgnoreCaseKey(workflow4.key)))
      fail2("Workflow '".concat(workflow4.key, "' must be referenced by exactly one ListFlowMapping."));
  for (const mapping2 of mappings)
    if (notifications.some(function(notification3) {
      return numericId(notification3.CategoryID) === numericId(mapping2.ID) && ![0, 1].includes(notification3.Status);
    }))
      fail2("Workflow-trigger notifications for '".concat(mapping2.DefKey, "' must have Status 0 or 1."));
  for (const workflow4 of workflows)
    if (!present2(workflow4.id))
      fail2("Workflow '".concat(workflow4.key, "' must have a persisted ID."));
}

// dist/core/domains/list/notification-trigger.js
var samples = ["item-added", "scheduled", "date-field", "item-changed", "comment-added"];
function notificationSamplePath(type2) {
  requireValue(Number.isInteger(type2) && type2 >= 1 && type2 <= samples.length, "UnsupportedNotificationTrigger", "triggerType");
  return "samples/datalist/notification/" + samples[type2 - 1] + ".json";
}
function notificationDateFields(fields2) {
  return fields2.flatMap(function(field3) {
    return typeof field3.InternalName === "string" && field3.InternalName.trim() && (field3.Type === "datepicker" || field3.Type === "calculated-column") ? [field3.InternalName] : [];
  });
}
var validTime = function(time2) {
  return typeof time2 === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time2);
};
var inRange = function(value, min, max) {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
};
function validBoundary(value, period, end) {
  if (typeof value !== "string")
    return false;
  if (period === "Monthly")
    return /^\d{4}-(?:0[1-9]|1[012])$/.test(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const year = Number(value.slice(0, 4)), month = Number(value.slice(5, 7)), day = Number(value.slice(8));
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthLengths = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return month >= 1 && month <= 12 && day >= 1 && day <= monthLengths[month - 1] && (period !== "Yearly" || value.endsWith(end ? "-12-31" : "-01-01"));
}
function validateScheduledSettings(settings3) {
  const { Period, StartTime, EndTime, Time } = settings3;
  requireValue(typeof Period === "string" && ["Daily", "Weekly", "Monthly", "Yearly"].includes(Period), "InvalidNotificationPeriod", "Rules.Rules.Period");
  const dayKeys = Period === "Weekly" ? ["WeekDay"] : Period === "Monthly" ? ["MonthDay"] : Period === "Yearly" ? ["YearMonth", "MonthDay"] : [];
  exact(settings3, ["Period", "StartTime", "EndTime", ...dayKeys], ["Time"], "Rules.Rules");
  requireValue(validBoundary(StartTime, Period, false) && validBoundary(EndTime, Period, true) && String(StartTime) <= String(EndTime) && (Time === void 0 || Time === "" || validTime(Time)) && (Period !== "Weekly" || inRange(settings3.WeekDay, 0, 6)) && (!dayKeys.includes("MonthDay") || inRange(settings3.MonthDay, 0, 31)) && (Period !== "Yearly" || inRange(settings3.YearMonth, 1, 12)), "InvalidNotificationSchedule", "Rules.Rules");
}
function validateDateSettings(settings3, dateFields) {
  exact(settings3, ["Type", "Duedate", "Day"], ["IsCheck", "Time", "Period"], "Rules.Rules");
  requireValue(dateFields.filter(function(name) {
    return name === settings3.Duedate;
  }).length === 1 && (settings3.Type === "before" || settings3.Type === "after") && inRange(settings3.Day, 0, Number.MAX_SAFE_INTEGER) && (settings3.Period === void 0 || settings3.Period === "Daily") && (settings3.IsCheck === void 0 || typeof settings3.IsCheck === "boolean") && (settings3.Time === void 0 || settings3.Time === "" || settings3.IsCheck === true && validTime(settings3.Time)), "InvalidNotificationDateRule", "Rules.Rules");
}

// dist/core/domains/workflow/expression-html.js
function workflowExpressionHtmlEncode(value) {
  let encoded = "";
  for (const character of value) {
    const code = character.codePointAt(0);
    encoded += character === '"' ? "&quot;" : character === "&" ? "&amp;" : character === "<" ? "&lt;" : character === ">" ? "&gt;" : character === "'" ? "&#39;" : code >= 160 && code <= 255 || code > 65535 ? "&#".concat(code, ";") : character;
  }
  return encoded;
}
function string(value, path) {
  requireValue(value === null || typeof value === "string", "ExpressionReferenceStringRequired", path);
  return value;
}
var jsonString = function(value) {
  return serializeNativeJsonString(value, "unsafe-relaxed");
};
function workflowStorageJsonString(value) {
  return serializeNativeJsonString(value, "storage");
}
function encodedJson(value) {
  if (typeof value === "string")
    return jsonString(value);
  if (value === null)
    return "null";
  const fields2 = object(value, "referenceJson");
  return "{" + Object.entries(fields2).map(function([name, field3]) {
    return jsonString(name) + ":" + encodedJson(field3);
  }).join(",") + "}";
}
function referenceJson(value) {
  const reference = object(value, "reference"), node2 = { type: string(reference.type, "reference/type") };
  if (Object.hasOwn(reference, "param")) {
    const param = object(reference.param, "reference/param"), result2 = {};
    if (Object.hasOwn(param, "id"))
      result2.id = param.id !== null && typeof param.id === "object" && !Array.isArray(param.id) ? "$" + referenceJson(param.id) : string(param.id, "reference/param/id");
    for (const name of ["categoryId", "defid"])
      if (Object.hasOwn(param, name))
        result2[name] = string(param[name], "reference/param/" + name);
    node2.param = result2;
  }
  if (Object.hasOwn(reference, "prop"))
    node2.prop = string(reference.prop, "reference/prop");
  return encodedJson(node2);
}
function serializeWorkflowExpressionReference(value) {
  assertJson(value);
  const reference = object(value, "reference"), label = string(reference.label, "reference/label");
  const data2 = Object.hasOwn(reference, "type") ? "$" + referenceJson(value) : string(reference.value, "reference/value");
  return '<input type="button" data="'.concat(workflowExpressionHtmlEncode(data2 ?? ""), '" expr="__" tabindex="-1" value="').concat(workflowExpressionHtmlEncode(label ?? ""), '">');
}
function workflowExpressionReferenceKey(value) {
  assertJson(value);
  const reference = object(value, "reference");
  return referenceJson(value) + "" + (string(reference.label, "reference/label") ?? "");
}

// dist/core/domains/list/notification-conditions.js
var record14 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var optional = function(value, name) {
  return typeof value[name] === "string" ? trimBuilderWhitespace(value[name]) : void 0;
};
var operators2 = {
  general: ["isNull", "isNotNull"],
  string: ["s.=", "s.!=", "startWith", "endWith", "contains", "notContains"],
  number: ["n.=", "n.!=", "n.>", "n.>=", "n.<", "n.<="],
  boolean: ["b.=", "b.!=", "b.isTrue", "b.isFalse"],
  datetime: ["dt.=", "dt.!=", "dt.>", "dt.>=", "dt.<", "dt.<="]
};
function inferNotificationConditionGroup(op) {
  return ["isNull", "isNotNull"].includes(op) ? "general" : op.startsWith("s.") || operators2.string.includes(op) ? "string" : op.startsWith("n.") ? "number" : op.startsWith("b.") ? "boolean" : op.startsWith("dt.") ? "datetime" : "";
}
function normalizeOperator(group2, op) {
  const prefix4 = { string: "s.", number: "n.", boolean: "b.", datetime: "dt." }[group2];
  if (!prefix4)
    return op;
  if (["=", "==", "equal", "equals"].includes(op))
    return prefix4 + "=";
  if (["!=", "<>", "notEqual", "NotEqual", "not_equal", "ne"].includes(op))
    return prefix4 + "!=";
  return ["number", "datetime"].includes(group2) && [">", ">=", "<", "<="].includes(op) ? prefix4 + op : op;
}
var ConditionError = class extends Error {
  code;
  constructor(message, code = "invalid_condition") {
    super(message);
    this.code = code;
  }
};
function operand(condition, name, context3, path) {
  const fieldName4 = name + "Field";
  if (Object.hasOwn(condition, name) && Object.hasOwn(condition, fieldName4))
    throw new ConditionError("".concat(path, ".").concat(name, " and ").concat(path, ".").concat(fieldName4, " cannot both be set."));
  if (Object.hasOwn(condition, fieldName4)) {
    const reference = condition[fieldName4];
    if (typeof reference !== "string" || !trimBuilderWhitespace(reference))
      throw new ConditionError("".concat(path, ".").concat(fieldName4, " must be a non-empty field reference."));
    const fieldReference = trimBuilderWhitespace(reference);
    const fields2 = context3.fields.filter(record14).filter(function(field4) {
      return ["DisplayName", "InternalName", "FieldName", "FieldID"].some(function(key2) {
        return field4[key2] === fieldReference;
      });
    });
    if (fields2.length !== 1)
      throw new ConditionError(fields2.length ? "Data List field reference '".concat(reference, "' is ambiguous; use InternalName or FieldName.") : "Data List field '".concat(reference, "' was not found in the trusted datalist Context Frame."), "field_reference_invalid");
    const field3 = fields2[0];
    if (context3.frames.some(function(frame2) {
      return frame2.kind === "datalist.form";
    }))
      return String(field3.FieldName);
    let workflow4;
    for (const frame2 of context3.frames)
      if (frame2.kind === "workflow")
        workflow4 = frame2;
    if (record14(workflow4?.data) && workflow4.data.WorkflowType === 1 && context3.frames.some(function(frame2) {
      return frame2.kind === "workflow.form";
    }))
      return "____customListFields_" + field3.InternalName;
    return serializeWorkflowExpressionReference({ type: "listitem", prop: field3.InternalName, label: "List field:" + field3.DisplayName });
  }
  if (!Object.hasOwn(condition, name))
    return void 0;
  const literal2 = condition[name];
  if (typeof literal2 !== "string" || literal2.length === 0)
    throw new ConditionError("".concat(path, ".").concat(name, " must be a non-empty static text value."));
  if (/<input/i.test(literal2))
    throw new ConditionError("".concat(path, ".").concat(name, " accepts static text only; delegate expression HTML instead."));
  return literal2;
}
function createListNotificationConditions(input2, context3, generatedKeys) {
  assertJson(input2);
  assertJson(context3);
  assertJson(generatedKeys);
  requireValue(Array.isArray(input2), "NotificationConditionsRequired", "conditions");
  let keyIndex = 0;
  function create(conditions, path) {
    return conditions.map(function(condition, index2) {
      const current = "".concat(path, "[").concat(index2, "]");
      if (!record14(condition))
        throw new ConditionError("".concat(current, " must be an object."));
      const pre = optional(condition, "pre") ?? "and";
      if (!["and", "or"].includes(pre))
        throw new ConditionError("".concat(current, ".pre must be 'and' or 'or'."));
      const requestedOp = optional(condition, "op");
      if (!requestedOp)
        throw new ConditionError("".concat(current, ".op is required."));
      const left = operand(condition, "left", context3, current), right = operand(condition, "right", context3, current);
      const configuredGroup = optional(condition, "group") ?? optional(condition, "type");
      const group2 = configuredGroup ? configuredGroup : inferNotificationConditionGroup(requestedOp), op = normalizeOperator(group2, requestedOp);
      if (!(["isNull", "isNotNull"].includes(op) && Object.hasOwn(operators2, group2) || operators2[group2]?.includes(op)))
        throw new ConditionError("".concat(current, ".op '").concat(op, "' is not valid for type '").concat(group2, "'."));
      let children3;
      if (Object.hasOwn(condition, "conditions")) {
        if (!Array.isArray(condition.conditions))
          throw new ConditionError("".concat(current, ".conditions must be an array."));
        if (condition.conditions.length > 0)
          children3 = create(condition.conditions, current + ".conditions");
      }
      const unary = ["isNull", "isNotNull", "b.isTrue", "b.isFalse"].includes(op);
      if (children3 && left !== void 0)
        throw new ConditionError("".concat(current, ".left cannot be set when conditions contains child conditions."));
      if (unary && right !== void 0)
        throw new ConditionError("".concat(current, ".right must be omitted for unary operator '").concat(op, "'."));
      const key2 = generatedKeys[keyIndex++];
      requireValue(typeof key2 === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key2), "NotificationConditionKeyMissing", current + ".key");
      return { key: key2, pre, left: children3 ? null : left ?? "", op, right: unary ? null : right ?? "", ...children3 ? { conditions: children3 } : {} };
    });
  }
  try {
    return { accepted: true, rows: create(input2, "conditions") };
  } catch (error2) {
    if (error2 instanceof ConditionError)
      return { accepted: false, code: error2.code, message: error2.message };
    throw error2;
  }
}
function conditionFieldGroup(field3) {
  if (field3.Type === "datepicker" || field3.FieldType === "Datetime")
    return "datetime";
  if (field3.Type === "switch" || field3.FieldType === "Bit")
    return "boolean";
  if (field3.Type === "input_number" || ["Decimal", "Int", "Float"].includes(field3.FieldType))
    return "number";
  return "string";
}
function compileNotificationConditions(conditions, fields2) {
  const keys = [], seen = /* @__PURE__ */ new Set();
  const resolve2 = function(id10, group2) {
    const matches6 = fields2.filter(function(field4) {
      return field4.FieldID === id10;
    });
    requireValue(matches6.length === 1, "BundleConditionFieldUnresolved", "fieldId");
    const field3 = matches6[0];
    requireValue(group2 === "general" || conditionFieldGroup(field3) === group2, "BundleConditionTypeMismatch", "operator");
    return field3.FieldID;
  };
  function convert(items) {
    requireValue(Array.isArray(items), "InvalidNotificationConditions", "conditions");
    return items.map(function(item3) {
      exact(item3, ["key", "operator"], ["pre", "fieldId", "rightFieldId", "value", "conditions"], "condition");
      const key2 = text(item3.key, "condition.key").toLowerCase(), op = text(item3.operator, "condition.operator");
      requireValue(!seen.has(key2) && key2 !== "00000000-0000-0000-0000-000000000000", "InvalidConditionIdentity", "key");
      seen.add(key2);
      const group2 = inferNotificationConditionGroup(op);
      const input3 = { op, pre: item3.pre === void 0 ? "and" : item3.pre };
      requireValue(input3.pre === "and" || input3.pre === "or", "InvalidNotificationConditions", "pre");
      if (item3.conditions !== void 0) {
        requireValue(Array.isArray(item3.conditions) && item3.conditions.length > 0 && item3.fieldId === void 0, "InvalidNotificationConditions", "conditions");
        input3.conditions = convert(item3.conditions);
      } else
        input3.leftField = resolve2(item3.fieldId, group2);
      if (item3.rightFieldId !== void 0)
        input3.rightField = resolve2(item3.rightFieldId, group2);
      if (item3.value !== void 0) {
        input3.right = text(item3.value, "condition.value");
        if (group2 === "number")
          requireValue(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(item3.value) && Number.isFinite(Number(item3.value)), "BundleConditionTypeMismatch", "value");
      }
      requireValue(item3.conditions !== void 0 || input3.right !== void 0 || input3.rightField !== void 0 || ["isNull", "isNotNull", "b.isTrue", "b.isFalse"].includes(op), "InvalidNotificationConditions", "right");
      keys.push(item3.key);
      return input3;
    });
  }
  const input2 = convert(conditions);
  const result2 = createListNotificationConditions(input2, { fields: fields2, frames: [] }, keys);
  requireValue(result2.accepted, "InvalidNotificationConditions", result2.accepted ? "" : result2.message);
  return result2.rows;
}
function decodeNotificationConditions(rows5, fields2) {
  const tokens = new Map(fields2.map(function(field3) {
    return [serializeWorkflowExpressionReference({
      type: "listitem",
      prop: field3.InternalName,
      label: "List field:" + field3.DisplayName
    }), field3.FieldID];
  }));
  function read2(values3) {
    requireValue(Array.isArray(values3), "InvalidNotificationConditions", "conditions");
    return values3.map(function(value) {
      const row = exact(value, ["key", "pre", "left", "op", "right"], ["conditions"], "condition");
      const result2 = { key: text(row.key, "key"), operator: text(row.op, "op"), pre: row.pre };
      if (row.conditions !== void 0)
        result2.conditions = read2(row.conditions);
      else {
        const id10 = tokens.get(text(row.left, "left"));
        requireValue(id10, "BundleConditionFieldUnresolved", "left");
        result2.fieldId = id10;
      }
      if (row.right !== null && row.right !== "") {
        const right = text(row.right, "right"), id10 = tokens.get(right);
        if (id10)
          result2.rightFieldId = id10;
        else
          result2.value = right;
      }
      return result2;
    });
  }
  return read2(rows5);
}

// dist/core/domains/list/notification-definition.js
var integer3 = function(value) {
  if (typeof value !== "string" || !/^-?\d+$/.test(value))
    return void 0;
  const id10 = BigInt(value);
  return id10 >= -9223372036854775808n && id10 <= 9223372036854775807n ? id10 : void 0;
};
function evaluateListNotificationMetadata(notifications, mappings = []) {
  assertJson(notifications);
  assertJson(mappings);
  const mappingIds = new Set(mappings.map(function(mapping2) {
    return integer3(mapping2.ID);
  })), ids = /* @__PURE__ */ new Set();
  const reject2 = function(message) {
    return { valid: false, errors: [message] };
  };
  for (let i = 0; i < notifications.length; i++) {
    const item3 = notifications[i], path = "notifications[".concat(i, "]");
    if (!item3)
      return reject2("".concat(path, " is required."));
    const id10 = integer3(item3.ID);
    if (id10 === void 0 || id10 <= 0n || ids.has(id10))
      return reject2("".concat(path, ".ID must be unique and positive."));
    ids.add(id10);
    if (typeof item3.Title !== "string" || isBuilderWhitespace(item3.Title))
      return reject2("".concat(path, ".Title is required."));
    const category4 = item3.CategoryID == null ? void 0 : integer3(item3.CategoryID), bound = category4 !== void 0 && category4 !== 0n, workflow4 = category4 !== void 0 && category4 > 1n;
    if (item3.CategoryID != null && category4 === void 0)
      return reject2("".concat(path, ".CategoryID must be an Int64 value."));
    if (bound && !workflow4)
      return reject2("".concat(path, ".CategoryID must be omitted (or legacy 0) for a normal reminder or greater than 1 for a workflow trigger notification. ID=").concat(item3.ID, ", Title='").concat(item3.Title, "', CategoryID=").concat(item3.CategoryID, "."));
    if (item3.SendType === 16 && !workflow4)
      return reject2("".concat(path, ".CategoryID must reference a ListFlowMapping for SendType 16. ID=").concat(item3.ID, ", Title='").concat(item3.Title, "', CategoryID=").concat(item3.CategoryID ?? "null", "."));
    if (workflow4) {
      if (!mappingIds.has(category4))
        return reject2("".concat(path, ".CategoryID must reference an existing ListFlowMapping ID."));
      if (item3.SendType !== 16)
        return reject2("".concat(path, ".SendType must be 16 for a workflow trigger notification."));
      if (![1, 3, 4].includes(item3.Type))
        return reject2("".concat(path, ".Type must be 1, 3, or 4 for a workflow trigger notification."));
    } else if (![1, 2, 4, 8].includes(item3.SendType))
      return reject2("".concat(path, ".SendType must be 1, 2, 4, or 8."));
    if (item3.Type < 1 || item3.Type > 5)
      return reject2("".concat(path, ".Type must be from 1 to 5."));
    const sender = integer3(item3.From);
    if (!workflow4 && !["", "0"].includes(item3.From) && (!/^[0-9]+$/.test(item3.From) || sender === void 0 || sender <= 0n))
      return reject2("".concat(path, ".From must be empty, '0', or a positive mail-setting ID."));
    if (![0, 1].includes(item3.Status))
      return reject2("".concat(path, ".Status must be 0 or 1."));
  }
  return { valid: true, errors: [] };
}
var record15 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
function normalizeListNotificationCreationRules(value, workflowTrigger, type2) {
  assertJson(value);
  const reject2 = function(message, code = "notification_rules_invalid") {
    return { normalized: false, code, message };
  };
  if (!record15(value))
    return reject2("rules must be a JSON object.");
  const root = structuredClone(value), settings3 = root.Rules;
  if (!record15(settings3))
    return reject2("rules.Rules must be a JSON object.");
  for (const name of ["Conditions", "RunAsUser"])
    if (Object.hasOwn(settings3, name)) {
      if (root[name] === void 0 || root[name] === null)
        root[name] = settings3[name];
      delete settings3[name];
    }
  if (workflowTrigger && (root.RunAsUser === void 0 || root.RunAsUser === null))
    root.RunAsUser = type2 === 4 ? "ModifiedBy" : "CreatedBy";
  const conditions = root.Conditions === void 0 || root.Conditions === null ? {} : root.Conditions;
  if (!record15(conditions))
    return reject2("rules.Conditions must be a JSON object.");
  if (conditions.Type === 2 || Array.isArray(conditions.Data) && conditions.Data.length > 0)
    return reject2("Rules.Conditions.Data must be created with add_condition after list_add_notification; start with Conditions.Type 1 and empty Data.", "notification_conditions_must_use_add_condition");
  conditions.Type = 1;
  conditions.Data = "";
  root.Conditions = conditions;
  return { normalized: true, rules: root };
}
export { validateConfirmedFields, notificationDateFields, validateDateSettings, compileNotificationConditions, normalizeListNotificationCreationRules, decodeNotificationConditions, validateListFlowMappings, validateListNotifications, validateCompletedListWorkflowAssociations, validateWorkflowForms, WorkflowGraphValidationError, listWorkflowInitialLayout, checkedFormReportExecutionInput, checkedWorkflowExecutionInput, NativeJsonDomArray, NativeJsonDomObject, NativeJsonDomNode, NativeJsonDomValue, nativeJsonDomTypes, workflowStorageJsonString, resolveDataListFormField, dataListWorkflowFieldControl, dataListFieldControl, evaluateListNotificationMetadata, validateScheduledSettings, notificationSamplePath, nativeFormObject, nativeFormArrayProperty, isNativeFormNull, nativeFormNodeGetString, cloneNativeFormNode, nativeFormParse, nativeFormLiteral, nativeFormArray, nativeFormDomNode, nativeFormObjectProperty, nativeFormTryString, nativeFormDomView, nativeFormImportDom, serializeNativeFormDefinition, readFormPropertyResource, prepareFormControlReplacement, validateWorkflowFormDefinition, WorkflowFormValidationError, withSequentialApprovalLayoutIfMissing, validateFinalizedApprovalDefinitionStages, createWorkflowDefinitionValidationContext, workflowExpressionReferenceKey, workflowExpressionHtmlEncode, serializeWorkflowExpressionReference, nativeFormFindById, NativeJsonDomHashContext, NativeFormTreeVisitAction, nativeFormTraverse, validateEditedVariableBindings, configureScheduledWorkflowSettings, SCHEDULED_WORKFLOW_NAME, scheduledDraftContractHash, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, validateScheduledWorkflowResources, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, validateScheduledWorkflowConstructionResources, checkScheduledWorkflowTarget, validateScheduledWorkflow, prepareScheduledWorkflow, prepareScheduledWorkflowUpdate, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, validateScheduledWorkflowDraftResources, validateFinalizedApprovalDefinition, WORKFLOW_RESOURCE_PATHS, validateApprovalWorkflow, prepareApprovalWorkflowDefinition, prepareApprovalWorkflow, rebuildPreservedFinalizedWorkflow, prepareApprovalWorkflowUpdate, checkWorkflowExecutionTarget, isScheduledWorkflowExecutionInput, checkFormReportExecutionTarget, checkRealSourceFormReportExecutionTarget };
