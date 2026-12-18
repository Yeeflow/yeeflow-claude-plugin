// Licensed to the .NET Foundation under one or more agreements.
// The .NET Foundation licenses this file to you under the MIT license.
// Source: OrderedDictionary<TKey,TValue>, runtime v10.0.13 (STJ net8 polyfill),
// List<T> and Marvin, runtime v8.0.30. Source map: native-json-dom-source-map.md.
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
/** A missing actual CLR dependency never becomes a successful approximate BCL result. */
export class NativeJsonDomDependencyError extends Error {
    api;
    constructor(api) {
        super(`Original Source implementation is required for ${api}.`);
        this.api = api;
    }
}
/** Explicit code-side ICollection<T> identity and live Count; never recognized by JSON shape. */
export class NativeJsonDomCollection {
    items;
    sourceCount;
    constructor(items, sourceCount) {
        this.items = items;
        this.sourceCount = sourceCount;
    }
    get count() { const count = this.sourceCount(); domInt32(count); return count; }
    [Symbol.iterator]() { return this.items[Symbol.iterator](); }
}
export function domFailure(type, message, parameterName) {
    throw new NativeJsonValueError(type, message, undefined, parameterName);
}
export function domNull(value, parameter) {
    if (value === null || value === undefined)
        domFailure('ArgumentNullException', `Value cannot be null. (Parameter '${parameter}')`, parameter);
}
export function domInt32(value) {
    if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647)
        throw new TypeError('A code-side CLR Int32 value is required.');
}
function versionFailure(ordered = false) { return domFailure('InvalidOperationException', ordered ? 'Collection was modified after the enumerator was instantiated.' : 'Collection was modified; enumeration operation may not execute.'); }
function orderedIndex(index, count, insert = false) {
    domInt32(index);
    if (index < 0 || (insert ? index > count : index >= count))
        domFailure('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'index')", 'index');
}
function listIndex(index, count, insert = false) {
    domInt32(index);
    if (index < 0 || (insert ? index > count : index >= count))
        domFailure('ArgumentOutOfRangeException', (insert ? 'Index must be within the bounds of the List.' : 'Index was out of range. Must be non-negative and less than the size of the collection.') + " (Parameter 'index')", 'index');
}
export function domNonNegative(value, parameter) {
    domInt32(value);
    if (value < 0)
        domFailure('ArgumentOutOfRangeException', `Non-negative number required. (Parameter '${parameter}')`, parameter);
}
/** STJ ThrowHelper passes this resource unformatted; it is different from CoreLib List<T>. */
export function domNodeNonNegative(value, parameter) {
    domInt32(value);
    if (value < 0)
        domFailure('ArgumentOutOfRangeException', `{0} ('{1}') must be a non-negative value. (Parameter '${parameter}')`, parameter);
}
/** CoreLib ArgumentOutOfRangeException.ThrowIfNegative, used by the net8 OrderedDictionary. */
export function domOrderedNonNegative(value, parameter) {
    domInt32(value);
    if (value < 0)
        domFailure('ArgumentOutOfRangeException', `${parameter} ('${value}') must be a non-negative value. (Parameter '${parameter}')\nActual value was ${value}.`, parameter);
}
export function domIterator(enumerator) {
    return { next: () => enumerator.moveNext() ? { done: false, value: enumerator.current } : { done: true, value: undefined }, [Symbol.iterator]() { return this; } };
}
const primes = [3, 7, 11, 17, 23, 29, 37, 47, 59, 71, 89, 107, 131, 163, 197, 239, 293, 353, 431, 521, 631, 761, 919, 1103, 1327, 1597, 1931, 2333, 2801, 3371, 4049, 4861, 5839, 7013, 8419, 10103, 12143, 14591, 17519, 21023, 25229, 30293, 36353, 43627, 52361, 62851, 75431, 90523, 108631, 130363, 156437, 187751, 225307, 270371, 324449, 389357, 467237, 560689, 672827, 807403, 968897, 1162687, 1395263, 1674319, 2009191, 2411033, 2893249, 3471899, 4166287, 4999559, 5999471, 7199369];
function prime(minimum) {
    for (const value of primes)
        if (value >= minimum)
            return value;
    for (let candidate = minimum | 1; candidate < 2147483647; candidate += 2) {
        let isPrime = true;
        for (let divisor = 3, limit = Math.floor(Math.sqrt(candidate)); divisor <= limit; divisor += 2)
            if (candidate % divisor === 0) {
                isPrime = false;
                break;
            }
        if (isPrime && (candidate - 1) % 101 !== 0)
            return candidate;
    }
    return minimum;
}
/** Same Marvin rounds and little-endian UTF16 bytes as String.GetHashCode. Seed is code-side data. */
export function nativeJsonDomStringHash(text, seed) {
    if (typeof seed !== 'bigint' || seed < 0n || seed > 0xffffffffffffffffn)
        throw new TypeError('The actual SourceHost CLR UInt64 Marvin.DefaultSeed is required.');
    let p0 = Number(seed & 0xffffffffn), p1 = Number(seed >> 32n & 0xffffffffn);
    const rotate = (value, shift) => (value << shift | value >>> (32 - shift)) >>> 0;
    const block = () => {
        p1 = (p1 ^ p0) >>> 0;
        p0 = rotate(p0, 20);
        p0 = (p0 + p1) >>> 0;
        p1 = rotate(p1, 9);
        p1 = (p1 ^ p0) >>> 0;
        p0 = rotate(p0, 27);
        p0 = (p0 + p1) >>> 0;
        p1 = rotate(p1, 19);
    };
    let at = 0;
    for (; at + 1 < text.length; at += 2) {
        p0 = (p0 + (text.charCodeAt(at) | text.charCodeAt(at + 1) << 16)) >>> 0;
        block();
    }
    p0 = (p0 + (at < text.length ? 0x800000 | text.charCodeAt(at) : 0x80)) >>> 0;
    block();
    block();
    return p0 ^ p1;
}
/** Nominal, code-side original CLR casing/comparison dependency; no JSON field can supply it. */
export class NativeJsonDomOrdinalIgnoreCaseContext {
    #uppercase;
    #equals;
    constructor(uppercase, equals) {
        if (typeof uppercase !== 'function' || typeof equals !== 'function')
            throw new TypeError('Actual SourceHost CLR ordinal callbacks are required.');
        this.#uppercase = uppercase;
        this.#equals = equals;
    }
    uppercase(text) { return this.#uppercase(text); }
    equals(left, right) { return this.#equals(left, right); }
}
function ascii(text) { for (let at = 0; at < text.length; at++)
    if (text.charCodeAt(at) > 127)
        return false; return true; }
/** Trusted code-side context, created from the original process seed; never inferred from JSON. */
export class NativeJsonDomHashContext {
    ordinalIgnoreCase;
    #seed;
    constructor(seed, ordinalIgnoreCase) {
        this.ordinalIgnoreCase = ordinalIgnoreCase;
        if (typeof seed !== 'bigint' || seed < 0n || seed > 0xffffffffffffffffn)
            throw new TypeError('The actual SourceHost CLR UInt64 Marvin.DefaultSeed is required.');
        this.#seed = seed;
        if (ordinalIgnoreCase !== undefined && !(ordinalIgnoreCase instanceof NativeJsonDomOrdinalIgnoreCaseContext))
            throw new TypeError('An actual SourceHost nominal CLR ordinal context is required.');
    }
    uppercase(text) {
        if (ascii(text))
            return ordinalIgnoreCaseKey(text);
        if (this.ordinalIgnoreCase === undefined)
            throw new NativeJsonDomDependencyError('SourceHost Globalization.Ordinal.ToUpperOrdinal Unicode context');
        const result = this.ordinalIgnoreCase.uppercase(text);
        if (typeof result !== 'string' || result.length !== text.length)
            throw new TypeError('Actual CLR ordinal uppercase must preserve UTF16 length.');
        return result;
    }
    hash(text, caseInsensitive) { return nativeJsonDomStringHash(caseInsensitive ? this.uppercase(text) : text, this.#seed); }
    keysEqual(left, right, caseInsensitive) {
        if (!caseInsensitive)
            return left === right;
        if (ascii(left) && ascii(right))
            return ordinalIgnoreCaseKey(left) === ordinalIgnoreCaseKey(right);
        if (this.ordinalIgnoreCase === undefined)
            throw new NativeJsonDomDependencyError('SourceHost StringComparer.OrdinalIgnoreCase Unicode context');
        const equal = this.ordinalIgnoreCase.equals(left, right);
        if (typeof equal !== 'boolean')
            throw new TypeError('An actual CLR OrdinalIgnoreCase Boolean result is required.');
        return equal;
    }
}
/** Ordered entries, bucket chains, shift repair and versions from the STJ net8 polyfill. */
export class NativeJsonDomOrderedDictionary {
    defaultValue;
    hashContext;
    caseInsensitive;
    #entries = [];
    #buckets = [];
    #count = 0;
    #version = 0;
    #keysEqual;
    constructor(defaultValue, hashContext, caseInsensitive = false, capacity = 0) {
        this.defaultValue = defaultValue;
        this.hashContext = hashContext;
        this.caseInsensitive = caseInsensitive;
        if (!(hashContext instanceof NativeJsonDomHashContext))
            throw new TypeError('The actual SourceHost NativeJsonDomHashContext is required; no fallback seed is used.');
        domOrderedNonNegative(capacity, 'capacity');
        this.#keysEqual = (left, right) => hashContext.keysEqual(left, right, caseInsensitive);
        if (capacity > 0)
            this.#resize(prime(capacity));
    }
    get count() { return this.#count; }
    get capacity() { return this.#entries.length; }
    #keyCheck(key) { domNull(key, 'key'); if (typeof key !== 'string')
        throw new TypeError('A code-side CLR String key is required.'); }
    #find(key) {
        this.#keyCheck(key);
        // Public String/Marvin hash is Int32. OrderedDictionary alone stores its UInt32 cast.
        const hash = this.hashContext.hash(key, this.caseInsensitive) >>> 0;
        if (!this.#buckets.length)
            return { index: -1, hash };
        let index = this.#buckets[hash % this.#buckets.length] - 1, collisions = 0;
        while (index >= 0 && index < this.#entries.length) {
            const entry = this.#entries[index];
            if (entry.hash === hash && this.#keysEqual(entry.key, key))
                return { index, hash };
            index = entry.next;
            if (++collisions > this.#entries.length)
                domFailure('InvalidOperationException', 'Operations that change non-concurrent collections must have exclusive access. A concurrent update was performed on this collection and corrupted its state. The collection\'s state is no longer correct.');
        }
        return { index: -1, hash };
    }
    indexOf(key) { return this.#find(key).index; }
    tryGetValue(key) {
        const index = this.indexOf(key);
        return { found: index >= 0, value: index < 0 ? this.defaultValue : this.#entries[index].value, index };
    }
    getAt(index) { orderedIndex(index, this.#count); const entry = this.#entries[index]; return [entry.key, entry.value]; }
    #push(entry, index) {
        const bucket = entry.hash % this.#buckets.length;
        entry.next = this.#buckets[bucket] - 1;
        this.#buckets[bucket] = index + 1;
    }
    #resize(capacity) {
        const entries = new Array(capacity), buckets = new Array(capacity).fill(0);
        for (let index = 0; index < this.#count; index++)
            entries[index] = { ...this.#entries[index] };
        this.#buckets = buckets;
        for (let index = 0; index < this.#count; index++)
            this.#push(entries[index], index);
        this.#entries = entries;
    }
    #repair(index, shift, remove = false) {
        const entry = this.#entries[index], bucket = entry.hash % this.#buckets.length;
        if (this.#buckets[bucket] === index + 1) {
            this.#buckets[bucket] = remove ? entry.next + 1 : this.#buckets[bucket] + shift;
            return;
        }
        let previous = this.#buckets[bucket] - 1, collisions = 0;
        while (true) {
            const item = this.#entries[previous];
            if (item.next === index) {
                item.next = remove ? entry.next : item.next + shift;
                return;
            }
            previous = item.next;
            if (++collisions > this.#entries.length)
                domFailure('InvalidOperationException', 'Operations that change non-concurrent collections must have exclusive access.');
        }
    }
    #insert(index, key, value, behavior) {
        const found = this.#find(key);
        if (found.index >= 0) {
            if (behavior === 'throw')
                domFailure('ArgumentException', `An item with the same key has already been added. Key: ${key} (Parameter 'key')`, 'key');
            return { added: false, index: found.index };
        }
        if (index < 0)
            index = this.#count;
        if (!this.#buckets.length)
            this.#resize(prime(0));
        if (this.#count === this.capacity)
            this.#resize(this.capacity * 2 > 2147483587 && this.capacity < 2147483587 ? 2147483587 : prime(this.capacity * 2));
        for (let at = this.#count - 1; at >= index; at--) {
            this.#entries[at + 1] = { ...this.#entries[at] };
            this.#repair(at, 1);
        }
        const entry = { key, value, hash: found.hash, next: -1 };
        this.#entries[index] = entry;
        this.#push(entry, index);
        this.#count++;
        this.#version++;
        return { added: true, index };
    }
    add(key, value) { this.#insert(-1, key, value, 'throw'); }
    tryAdd(key, value) { return this.#insert(-1, key, value, 'skip'); }
    insert(index, key, value) { orderedIndex(index, this.#count, true); this.#insert(index, key, value, 'throw'); }
    setAt(index, value) { orderedIndex(index, this.#count); this.#entries[index].value = value; }
    setPairAt(index, key, value) {
        orderedIndex(index, this.#count);
        this.#keyCheck(key);
        const entry = this.#entries[index];
        if (this.#keysEqual(entry.key, key)) {
            entry.value = value;
            return;
        }
        const found = this.#find(key);
        if (found.index >= 0)
            domFailure('ArgumentException', `An item with the same key has already been added. Key: ${key} (Parameter 'key')`, 'key');
        this.#repair(index, 0, true);
        entry.hash = found.hash;
        entry.key = key;
        entry.value = value;
        this.#push(entry, index);
        this.#version++;
    }
    removeAt(index) {
        orderedIndex(index, this.#count);
        this.#repair(index, 0, true);
        for (let at = index + 1; at < this.#count; at++) {
            this.#entries[at - 1] = { ...this.#entries[at] };
            this.#repair(at, -1);
        }
        this.#entries[--this.#count] = undefined;
        this.#version++;
    }
    remove(key) { const item = this.tryGetValue(key); if (item.found)
        this.removeAt(item.index); return { removed: item.found, value: item.value }; }
    clear() { if (this.#count) {
        this.#buckets.fill(0);
        this.#entries.fill(undefined, 0, this.#count);
        this.#count = 0;
        this.#version++;
    } }
    copyTo(array, index) {
        domNull(array, 'array');
        domOrderedNonNegative(index, 'arrayIndex');
        if (array.length - index < this.#count)
            domFailure('ArgumentException', 'Destination array is not long enough to copy all the items in the collection. Check array index and length.');
        for (let at = 0; at < this.#count; at++)
            array[index++] = this.getAt(at);
    }
    getEnumerator() {
        const dictionary = this, version = this.#version;
        let index = 0, current = [null, this.defaultValue];
        const check = () => { if (version !== dictionary.#version)
            versionFailure(true); };
        return { moveNext() { check(); if (index < dictionary.#count) {
                current = dictionary.getAt(index++);
                return true;
            } current = [null, dictionary.defaultValue]; return false; },
            get current() { return current; }, get checkedCurrent() { return current; }, reset() { check(); index = 0; current = [null, dictionary.defaultValue]; }, dispose() { } };
    }
    entries() { return domIterator(this.getEnumerator()); }
}
/** List<T> physical capacity/size, mutation order, RemoveAll compaction and enumerator lifecycle. */
export class NativeJsonDomList {
    defaultValue;
    #items = [];
    #size = 0;
    #version = 0;
    constructor(defaultValue, items, capacity = 0) {
        this.defaultValue = defaultValue;
        domNonNegative(capacity, 'capacity');
        if (items !== undefined) {
            this.#items = [...items];
            this.#size = items.length;
        }
        else
            this.#items = new Array(capacity).fill(defaultValue);
    }
    get count() { return this.#size; }
    #grow(minimum) {
        let capacity = this.#items.length ? this.#items.length * 2 : 4;
        if (capacity > 2147483591)
            capacity = 2147483591;
        if (capacity < minimum)
            capacity = minimum;
        while (this.#items.length < capacity)
            this.#items.push(this.defaultValue);
    }
    get(index) { listIndex(index, this.#size); return this.#items[index]; }
    set(index, value) { listIndex(index, this.#size); this.#items[index] = value; this.#version++; }
    add(value) { this.#version++; if (this.#size === this.#items.length)
        this.#grow(this.#size + 1); this.#items[this.#size++] = value; }
    insert(index, value) {
        listIndex(index, this.#size, true);
        if (this.#size === this.#items.length)
            this.#grow(this.#size + 1);
        for (let at = this.#size; at > index; at--)
            this.#items[at] = this.#items[at - 1];
        this.#items[index] = value;
        this.#size++;
        this.#version++;
    }
    indexOf(value) { for (let at = 0; at < this.#size; at++)
        if (this.#items[at] === value)
            return at; return -1; }
    remove(value) { const index = this.indexOf(value); if (index < 0)
        return false; this.removeAt(index); return true; }
    removeAt(index) {
        listIndex(index, this.#size);
        this.#size--;
        for (let at = index; at < this.#size; at++)
            this.#items[at] = this.#items[at + 1];
        this.#items[this.#size] = this.defaultValue;
        this.#version++;
    }
    removeAll(match) {
        domNull(match, 'match');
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
        for (let at = free; at < this.#size; at++)
            this.#items[at] = this.defaultValue;
        const removed = this.#size - free;
        this.#size = free;
        this.#version++;
        return removed;
    }
    removeRange(index, count) {
        domNonNegative(index, 'index');
        domNonNegative(count, 'count');
        if (this.#size - index < count)
            domFailure('ArgumentException', 'Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.');
        if (!count)
            return;
        this.#size -= count;
        for (let at = index; at < this.#size; at++)
            this.#items[at] = this.#items[at + count];
        this.#version++;
        for (let at = this.#size; at < this.#size + count; at++)
            this.#items[at] = this.defaultValue;
    }
    clear() { this.#version++; this.#items.fill(this.defaultValue, 0, this.#size); this.#size = 0; }
    copyTo(array, index) {
        // List<T>.CopyTo delegates to CoreLib Array.Copy(_items,0,array,index,_size).
        // This signature models the strongly typed zero-based T[] branch only.
        domNull(array, 'destinationArray');
        domInt32(index);
        if (index < 0)
            domFailure('ArgumentOutOfRangeException', `destinationIndex ('${index}') must be greater than or equal to '0'. (Parameter 'destinationIndex')\nActual value was ${index}.`, 'destinationIndex');
        if (index + this.#size > array.length)
            domFailure('ArgumentException', "Destination array was not long enough. Check the destination index, length, and the array's lower bounds. (Parameter 'destinationArray')", 'destinationArray');
        for (let at = 0; at < this.#size; at++)
            array[index++] = this.#items[at];
    }
    toArray() { return this.#items.slice(0, this.#size); }
    getEnumerator() {
        const list = this, version = this.#version;
        let index = 0, current = this.defaultValue;
        const check = () => { if (version !== list.#version)
            versionFailure(); };
        return { moveNext() { check(); if (index < list.#size) {
                current = list.#items[index++];
                return true;
            } index = list.#size + 1; current = list.defaultValue; return false; },
            get current() { return current; }, get checkedCurrent() { if (index === 0 || index === list.#size + 1)
                domFailure('InvalidOperationException', 'Enumeration has either not started or has already finished.'); return current; },
            reset() { check(); index = 0; current = list.defaultValue; }, dispose() { } };
    }
    values() { return domIterator(this.getEnumerator()); }
}
