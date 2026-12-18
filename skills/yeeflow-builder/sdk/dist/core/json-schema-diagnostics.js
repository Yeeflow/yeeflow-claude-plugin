import uri from 'fast-uri';
import { ProtocolError } from '../contracts/values.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { nativeRecord as record, nativeEntries, nativeKeys, nativeValueText as token, nativeNumber, nativeIsInteger, nativeNumberText, nativeCounter, nativeDuplicates, cloneNativeValue, nativeIsString, nativeString, nativeHasOwn, nativeFirstProperty } from './json-schema-value.js';
import { nativeDialect, isNativeKeyword, NativeSchemaBuildError } from './json-schema-native.js';
import { nativeRegex } from './json-schema-regex.js';
import { nativeUriDisplay } from './json-schema-uri.js';
/** EvaluationResults.ToList preserves every evaluation in breadth-first order, including the root copy. */
export function getNativeSchemaListDetails(result) {
    const queue = [result], details = [];
    for (let index = 0; index < queue.length; index++) {
        const current = queue[index];
        queue.push(...current.details);
        details.push({ ...current, details: [] });
    }
    return details;
}
/** WorkflowVariableToolSchema.GetValidationIssues: ignore valid branches and emit only failed leaves. */
export function getNativeSchemaLeafIssues(result) {
    if (result.valid)
        return [];
    const invalidChildren = result.details.filter(detail => !detail.valid);
    return invalidChildren.length ? invalidChildren.flatMap(getNativeSchemaLeafIssues)
        : Object.entries(result.errors).map(([keyword, message]) => `${result.path} [${result.evaluationPath}] ${keyword}: ${message}`);
}
const pointer = (v) => String(v).replace(/~/g, '~0').replace(/\//g, '~1');
const append = (p, ...keys) => p + keys.map(key => '/' + pointer(key)).join('');
const unique = (values) => [...new Set(values)];
const typeOrder = ['object', 'array', 'boolean', 'string', 'number', 'integer', 'null'];
function serializedToken(value) {
    try {
        return token(value);
    }
    catch (error) {
        if (error instanceof NativeJsonValueError)
            throw new NativeSchemaBuildError('JsonSchemaSerialization', 'value', 'The object or value could not be serialized. Path: $.', 'JsonException');
        throw error;
    }
}
function valueType(value) {
    return value === null ? 'null' : Array.isArray(value) ? 'array' : nativeNumber(value)
        ? nativeIsInteger(value) ? 'integer' : 'number' : nativeIsString(value) ? 'string' : typeof value;
}
function assertionMessage(keyword, schema, value) {
    const limit = schema[keyword];
    switch (keyword) {
        case 'type': {
            const expected = unique((Array.isArray(limit) ? limit : [limit]).map(String));
            return `Value is ${token(valueType(value))} but should be ${token(typeOrder.filter(t => expected.includes(t)).join(', ') || '0')}`;
        }
        case 'const': return 'Expected ' + token(serializedToken(limit));
        case 'enum':
            // ReplaceToken serializes both arguments even when the localized message has no placeholder.
            serializedToken(value);
            serializedToken(limit);
            return 'Value should match one of the values specified by the enum';
        case 'required': return 'Required properties ' + token(unique(limit.map(String).filter(name => !nativeHasOwn(value, name)))) + ' are not present';
        case 'dependentRequired': {
            const missing = nativeEntries(limit).flatMap(([key, requirements]) => nativeHasOwn(value, key)
                ? requirements.filter(name => !nativeHasOwn(value, String(name))) : []);
            return 'Some required property dependencies are missing: ' + token(unique(missing.map(String)));
        }
        case 'minimum': return `${nativeNumberText(value)} should be at least ${nativeNumberText(limit)}`;
        case 'maximum': return `${nativeNumberText(value)} should be at most ${nativeNumberText(limit)}`;
        case 'exclusiveMinimum': return `${nativeNumberText(value)} should be greater than ${nativeNumberText(limit)}`;
        case 'exclusiveMaximum': return `${nativeNumberText(value)} should be less than ${nativeNumberText(limit)}`;
        case 'multipleOf': return `${nativeNumberText(value)} should be a multiple of ${nativeNumberText(limit)}`;
        case 'minLength': return `Value should be at least ${nativeCounter(limit)} characters`;
        case 'maxLength': return `Value should be at most ${nativeCounter(limit)} characters`;
        case 'minItems': return `Value should have at least ${nativeCounter(limit)} items`;
        case 'maxItems': return `Value should have at most ${nativeCounter(limit)} items`;
        case 'minProperties': return `Value should have at least ${nativeCounter(limit)} properties`;
        case 'maxProperties': return `Value should have at most ${nativeCounter(limit)} properties`;
        case 'pattern': return 'The string value is not a match for the indicated regular expression';
        case 'format': return 'Value does not match format ' + token(limit);
        case 'uniqueItems': {
            const duplicates = nativeDuplicates(value);
            return 'Found duplicates at the following index pairs: ' + token(duplicates);
        }
        default: throw new ProtocolError('MissingNativeSchemaDiagnostic', keyword);
    }
}
const mapKeywords = ['properties', 'patternProperties', '$defs', 'definitions', 'dependentSchemas'];
const arrayKeywords = ['allOf', 'anyOf', 'oneOf', 'prefixItems'];
const singleKeywords = ['additionalProperties', 'additionalItems', 'contains', 'not', 'if', 'then', 'else',
    'propertyNames', 'unevaluatedItems', 'unevaluatedProperties'];
const applicators = new Set([...mapKeywords, ...arrayKeywords, ...singleKeywords, 'items', 'dependencies', '$ref', '$dynamicRef', '$recursiveRef']);
const annotations = new Set(['contentEncoding', 'contentMediaType', 'contentSchema', 'default', 'deprecated', 'description',
    'examples', 'format', 'readOnly', 'title', 'writeOnly']);
/** A fixed anonymous origin keeps pure callers deterministic. Hosts may supply the original generated identity. */
export const anonymousSchemaBaseUri = 'https://json-everything.lib/shared';
export function createSchemaDiagnostics(schema, options, atomic) {
    const resources = new Map(), anchors = new Map(), dynamic = new Map();
    const recursive = new Map();
    function build(value, base, schemaPointer, inheritedDialect, relativePath = '', referencePointer = schemaPointer) {
        const dialect = record(value) && nativeIsString(value.$schema) ? nativeString(value.$schema) : inheritedDialect;
        const declaresId = record(value) && nativeIsString(value.$id);
        if (declaresId) {
            base = uri.resolve(base, String(value.$id));
            referencePointer = '';
        }
        // Native BuildNode resets its internal context at $id, then the parent assigns the node's
        // displayed location. Descendant locations retain the original RelativePath after that reset.
        const descendantPrefix = declaresId ? relativePath : schemaPointer;
        const node = { schema: value, base: base.split('#')[0], schemaPointer, referencePointer, dialect, children: [], keywordChildren: new Map() };
        if (referencePointer === '')
            resources.set(node.base, node);
        if (!record(value))
            return node;
        if (nativeIsString(value.$anchor))
            anchors.set(node.base + '#' + value.$anchor, node);
        if (nativeIsString(value.$dynamicAnchor)) {
            dynamic.set(node.base + '#' + value.$dynamicAnchor, node);
            if (dialect.includes('2020-12'))
                anchors.set(node.base + '#' + value.$dynamicAnchor, node);
        }
        if (value.$recursiveAnchor === true)
            recursive.set(node.base, node);
        function child(definition, childValue, ...keys) {
            const key = append('', ...keys);
            const localPath = keys.length > 1 ? append('', ...keys.slice(1)) : relativePath;
            const target = build(childValue, node.base, append(descendantPrefix, keys[0]) + localPath, dialect, localPath, append(referencePointer, ...keys));
            const group = node.keywordChildren.get(definition) ?? new Map();
            group.set(key, [...group.get(key) ?? [], target]);
            node.keywordChildren.set(definition, group);
            node.children.push(target);
        }
        for (const [key, definition] of nativeEntries(value)) {
            if (mapKeywords.includes(key) && record(definition))
                for (const [name, childValue] of nativeEntries(definition))
                    child(definition, childValue, key, name);
            else if (arrayKeywords.includes(key) && Array.isArray(definition) || key === 'items' && Array.isArray(definition))
                definition.forEach((v, i) => child(definition, v, key, i));
            else if (singleKeywords.includes(key) || key === 'items')
                child(definition, definition, key);
            else if (key === 'dependencies' && record(definition))
                for (const [name, v] of nativeEntries(definition))
                    if (!Array.isArray(v))
                        child(definition, v, key, name);
        }
        return node;
    }
    for (const [id, reference] of Object.entries(options.references ?? {})) {
        const node = build(reference, options.referenceBaseUris?.[id] ?? id, '', options.defaultDialect ?? 'v1');
        resources.set(id.split('#')[0], node);
    }
    const root = build(schema, typeof schema === 'boolean' ? 'https://json-schema.org/' + schema : options.baseUri ?? anonymousSchemaBaseUri, '', options.defaultDialect ?? 'v1');
    function resolve(node, reference) {
        const resolved = uri.resolve(node.base, reference), hash = resolved.indexOf('#');
        const base = hash < 0 ? resolved : resolved.slice(0, hash), fragment = hash < 0 ? '' : resolved.slice(hash + 1);
        if (fragment && !fragment.startsWith('/')) {
            const anchor = anchors.get(resolved);
            if (anchor)
                return anchor;
        }
        else {
            let target = resources.get(base);
            if (target && fragment) {
                const decoded = decodeURIComponent(fragment);
                const find = (n) => n.referencePointer === decoded ? n
                    : n.children.map(find).find(v => v !== undefined);
                target = find(target);
            }
            if (target)
                return target;
        }
        throw new NativeSchemaBuildError('UnsupportedAppSchemaRef', resolved, `Could not resolve '${nativeUriDisplay(resolved)}'`, 'RefResolutionException');
    }
    const checkedCycles = new Set();
    function detectCycles(node) {
        if (checkedCycles.has(node))
            return;
        checkedCycles.add(node);
        const found = new Set([node]);
        let current = node;
        while (record(current.schema) && nativeIsString(current.schema.$ref)) {
            const reference = nativeString(current.schema.$ref);
            let target;
            try {
                target = resolve(current, reference);
            }
            catch (error) {
                if (error instanceof NativeSchemaBuildError && error.exceptionType === 'RefResolutionException')
                    break;
                throw error;
            }
            if (found.has(target))
                throw new NativeSchemaBuildError('JsonSchemaEvaluationCycle', '$ref', `Cycle detected starting with a reference to '${reference}'`);
            found.add(target);
            current = target;
        }
        for (const child of node.children)
            detectCycles(child);
    }
    detectCycles(root);
    function evaluate(node, value, path, evaluationPath, scope, active) {
        const result = { valid: true, path, schemaPath: nativeUriDisplay(node.base + '#' + node.schemaPointer),
            evaluationPath, errors: {}, annotations: {}, details: [] };
        if (typeof node.schema === 'boolean') {
            result.valid = node.schema;
            if (!node.schema)
                result.errors[''] = 'All values fail against the false schema';
            return result;
        }
        const schema = node.schema, localScope = scope.at(-1) === node.base ? scope : [...scope, node.base];
        const dialect = nativeDialect(node.dialect === 'v1' ? undefined : node.dialect);
        const registration = node.base + '#' + node.schemaPointer + '|' + path;
        if (active.has(registration))
            throw new NativeSchemaBuildError('JsonSchemaEvaluationCycle', evaluationPath, `Cycle detected at evaluation path '${evaluationPath}' and instance location '${path}'`);
        const nextActive = new Set(active);
        nextActive.add(registration);
        let activeDefinition;
        const child = (key, v = value, p = path, e = evaluationPath + key, ordinal = 0) => {
            const target = node.keywordChildren.get(activeDefinition)?.get(key)?.[ordinal];
            if (!target)
                throw new ProtocolError('InvalidJsonSchema', node.base + '#' + append(node.schemaPointer, key));
            return evaluate(target, v, p, e, localScope, nextActive);
        };
        const fail = (key, message) => { result.valid = false; if (message !== undefined)
            result.errors[key] = message; };
        const summarized = (key, details, message, always = false) => {
            result.details.push(...details);
            if (details.some(d => !d.valid))
                fail(key, options.includeApplicatorErrors === false && !always ? undefined : message);
        };
        let ifValid;
        // Native dependency scheduling is stable: ordinary keywords, dependent keywords, unevaluated keywords.
        const priority = (key) => key === '$ref' && ['06', '07'].includes(dialect) ? -4
            : key === '$schema' ? -3 : key === '$vocabulary' ? -2 : key === '$id' ? -1
                : key === 'unevaluatedItems' || key === 'unevaluatedProperties' ? 2 : ['additionalProperties', 'then', 'else'].includes(key) ? 1 : 0;
        for (const [key, definition] of nativeEntries(schema).sort(([a], [b]) => priority(a) - priority(b))) {
            activeDefinition = definition;
            if (!isNativeKeyword(dialect, key)) {
                result.annotations[key] = cloneNativeValue(definition);
                continue;
            }
            if (!applicators.has(key)) {
                const atom = { [key]: definition };
                if (node.dialect !== 'v1')
                    atom.$schema = node.dialect;
                if (atomic(atom, value).some(error => error.keyword === key))
                    fail(key, assertionMessage(key, atom, value));
                if (annotations.has(key))
                    result.annotations[key] = cloneNativeValue(definition);
                continue;
            }
            if (key === '$ref' || key === '$dynamicRef' || key === '$recursiveRef') {
                let target;
                if (key === '$dynamicRef') {
                    const ref = uri.resolve(node.base, String(definition)), anchor = ref.slice(ref.indexOf('#') + 1);
                    target = dynamic.has(ref) ? localScope.map(base => dynamic.get(base + '#' + anchor)).find(v => v !== undefined)
                        : resolve(node, String(definition));
                }
                else if (key === '$recursiveRef' && recursive.has(node.base))
                    target = localScope.map(base => recursive.get(base)).find(v => v !== undefined);
                else
                    target = resolve(node, String(definition));
                const detail = evaluate(target, value, path, append(evaluationPath, key), localScope, nextActive);
                result.details.push(detail);
                if (!detail.valid)
                    fail(key);
                if (key === '$ref' && options.defaultDialect && ['06', '07'].includes(nativeDialect(options.defaultDialect)))
                    break;
            }
            else if (['allOf', 'anyOf', 'oneOf'].includes(key)) {
                const details = definition.map((_, i) => child(append('', key, i)));
                result.details.push(...details);
                const matches = details.filter(d => d.valid).length;
                if (key === 'allOf' && matches !== details.length)
                    fail(key, options.includeApplicatorErrors === false ? undefined
                        : 'Value does not match all of the specified schemas; failing schema indexes: ' + token(details.flatMap((d, i) => d.valid ? [] : [i])));
                if (key === 'anyOf' && matches === 0)
                    fail(key, options.includeApplicatorErrors === false ? undefined : 'Value does not match any of the specified schemas');
                if (key === 'oneOf' && matches !== 1)
                    fail(key, options.includeApplicatorErrors === false ? undefined : `Expected 1 matching subschema but found ${matches}`);
            }
            else if (key === 'not' || key === 'if') {
                const detail = child(append('', key));
                result.details.push(detail);
                if (key === 'not' && detail.valid)
                    fail(key, options.includeApplicatorErrors === false ? undefined : 'The subschema passed evaluation but was expected to fail');
                if (key === 'if')
                    ifValid = detail.valid;
            }
            else if (key === 'then' || key === 'else') {
                if (ifValid !== (key === 'then'))
                    continue;
                const detail = child(append('', key));
                result.details.push(detail);
                if (!detail.valid)
                    fail(key, options.includeApplicatorErrors === false ? undefined : key === 'then' ? 'The if condition passed, but the then schema did not'
                        : 'The if subschema failed, but the else subschema passed');
            }
            else if (key === 'properties' && record(value)) {
                const ordinals = new Map();
                const details = nativeKeys(definition).flatMap(name => {
                    const ordinal = ordinals.get(name) ?? 0;
                    ordinals.set(name, ordinal + 1);
                    const instance = nativeFirstProperty(value, name);
                    return instance !== undefined ? [child(append('', key, name), instance, append(path, name), evaluationPath + append('', key, name), ordinal)] : [];
                });
                result.annotations.properties = unique(nativeKeys(definition).filter(name => nativeFirstProperty(value, name) !== undefined));
                summarized(key, details, 'Some properties did not match the required schema: ' + token(unique(details.filter(d => !d.valid).map(d => d.path.slice(path.length + 1).replace(/~1/g, '/').replace(/~0/g, '~')))));
            }
            else if (key === 'patternProperties' && record(value)) {
                const details = [], names = [], failed = [];
                for (const pattern of nativeKeys(definition))
                    for (const [name, property] of nativeEntries(value)) {
                        if (!nativeRegex(pattern).test(name))
                            continue;
                        const detail = child(append('', key, pattern), property, append(path, name));
                        details.push(detail);
                        names.push(name);
                        if (!detail.valid)
                            failed.push(name);
                    }
                result.annotations.patternProperties = unique(names);
                summarized(key, details, 'Some properties did not match their pattern-based schemas: ' + token(unique(failed)));
            }
            else if (['additionalProperties', 'unevaluatedProperties', 'propertyNames'].includes(key) && record(value)) {
                const evaluated = new Set();
                if (key === 'additionalProperties') {
                    if (record(schema.properties))
                        nativeKeys(schema.properties).forEach(n => evaluated.add(n));
                    if (record(schema.patternProperties))
                        for (const n of nativeKeys(value))
                            if (nativeKeys(schema.patternProperties).some(p => nativeRegex(p).test(n)))
                                evaluated.add(n);
                }
                const all = key === 'unevaluatedProperties' && collectProperties(result, evaluated);
                const entries = all ? [] : nativeEntries(value).filter(([name]) => !evaluated.has(name)), names = entries.map(([name]) => name);
                const details = entries.map(([name, property]) => child(append('', key), key === 'propertyNames' ? name : property, append(path, name)));
                if (key !== 'propertyNames')
                    result.annotations[key] = true;
                const text = key === 'propertyNames' ? 'Some property names did not match the required schema: '
                    : key === 'additionalProperties' ? 'Some additional properties did not match the required schema: '
                        : 'Some unevaluated properties did not match the required schema: ';
                summarized(key, details, text + token(unique(names.filter((_, i) => !details[i].valid))), key === 'propertyNames');
            }
            else if (key === 'dependentSchemas' && record(value)) {
                const names = nativeKeys(value).filter(n => Object.hasOwn(definition, n));
                const details = names.map(n => child(append('', key, n)));
                summarized(key, details, 'Some properties failed their dependent schemas: ' + token(unique(names.filter((_, i) => !details[i].valid))), true);
            }
            else if (key === 'dependencies' && record(value)) {
                const missing = [];
                for (const [name, dependency] of nativeEntries(definition)) {
                    if (!nativeHasOwn(value, name))
                        continue;
                    if (Array.isArray(dependency))
                        missing.push(...dependency.filter(n => !nativeHasOwn(value, String(n))));
                    else {
                        const detail = child(append('', key, name));
                        result.details.push(detail);
                        if (!detail.valid)
                            fail(key);
                    }
                }
                if (missing.length)
                    fail(key, 'Some required property dependencies are missing: ' + token(unique(missing.map(String))));
            }
            else if (key === 'contains' && Array.isArray(value)) {
                const details = value.map((v, i) => child(append('', key), v, append(path, i)));
                result.details.push(...details);
                const matches = details.flatMap((d, i) => d.valid ? [i] : []), minimum = schema.minContains === undefined ? 1n : nativeCounter(schema.minContains), maximum = schema.maxContains === undefined ? 9223372036854775807n : nativeCounter(schema.maxContains);
                result.annotations.contains = matches;
                if (BigInt(matches.length) < minimum)
                    fail(key, `Value should contain at least ${minimum} matching items`);
                else if (BigInt(matches.length) > maximum)
                    fail(key, `Value should contain no more than ${maximum} matching items`);
            }
            else if (key === 'prefixItems' && Array.isArray(value)) {
                const details = definition.slice(0, value.length).map((_, i) => child(append('', key, i), value[i], append(path, i)));
                result.annotations.prefixItems = details.length - 1;
                summarized(key, details, 'Some prefix items do not match the required schema; failing indexes: ' + token(details.flatMap((d, i) => d.valid ? [] : [i])));
            }
            else if (key === 'items' && Array.isArray(value)) {
                const tuple = Array.isArray(definition), modern = node.dialect === 'v1' || /2020-12|\/v1/.test(node.dialect);
                const offset = modern && Array.isArray(schema.prefixItems) ? schema.prefixItems.length : 0;
                // Native Draft 6/7/2019 boolean items are represented by one subschema and zipped as a tuple.
                const count = tuple ? definition.length : !modern && typeof definition === 'boolean' ? 1 : value.length;
                const details = value.slice(offset, offset + count).map((v, i) => child(append('', key, ...(tuple ? [i] : [])), v, append(path, i), modern ? append(evaluationPath, key, key)
                    : tuple || typeof definition === 'boolean' ? append(evaluationPath, i, key, i) : append(evaluationPath, key)));
                result.annotations.items = tuple || !modern && typeof definition === 'boolean' ? details.length - 1 : true;
                summarized(key, details, 'Some items do not match the required schema; failing indexes: ' + token(details.flatMap((d, i) => d.valid ? [] : [offset + i])));
            }
            else if (key === 'additionalItems' && Array.isArray(value) && Array.isArray(schema.items)) {
                const offset = schema.items.length, details = value.slice(offset).map((v, i) => child(append('', key), v, append(path, offset + i), append(evaluationPath, key, key)));
                result.annotations.additionalItems = true;
                summarized(key, details, 'Some items do not match the required schema; failing indexes: ' + token(details.flatMap((d, i) => d.valid ? [] : [offset + i])));
            }
            else if (key === 'unevaluatedItems' && Array.isArray(value)) {
                const evaluated = new Set();
                collectItems(result, evaluated, value.length, /2019-09/.test(node.dialect));
                const indexes = value.map((_, i) => i).filter(i => !evaluated.has(i));
                const details = indexes.map((index, i) => child(append('', key), value[index], append(path, /2019-09/.test(node.dialect) ? i : index)));
                result.annotations.unevaluatedItems = true;
                summarized(key, details, 'Some unevaluated items did not match the required schema; failing indexes: ' + token(indexes.filter((_, i) => !details[i].valid)));
            }
        }
        if (!result.valid && !options.preserveDroppedAnnotations)
            result.annotations = {};
        for (const key of options.ignoredAnnotations ?? [])
            delete result.annotations[key];
        if (options.addAnnotationForUnknownKeywords) {
            const unknown = nativeKeys(schema).filter(key => !isNativeKeyword(dialect, key));
            if (unknown.length)
                result.annotations.$unknownKeywords = unknown;
        }
        return result;
    }
    function collectProperties(result, names) {
        if (result.annotations.additionalProperties !== undefined || result.annotations.unevaluatedProperties !== undefined)
            return true;
        for (const key of ['properties', 'patternProperties'])
            if (Array.isArray(result.annotations[key]))
                for (const name of result.annotations[key])
                    names.add(String(name));
        for (const d of result.details)
            if (d.valid && d.path === result.path && collectProperties(d, names))
                return true;
        return false;
    }
    function collectItems(result, indexes, length, old) {
        const annotations = result.annotations;
        if (annotations.unevaluatedItems !== undefined || old && annotations.additionalItems !== undefined
            || !old && annotations.items !== undefined || old && annotations.items === true) {
            for (let i = 0; i < length; i++)
                indexes.add(i);
        }
        const last = Number(annotations[old ? 'items' : 'prefixItems'] ?? -1);
        if (Number.isFinite(last))
            for (let i = 0; i <= last; i++)
                indexes.add(i);
        if (!old && Array.isArray(annotations.contains))
            for (const index of annotations.contains)
                indexes.add(Number(index));
        for (const d of result.details)
            if (d.valid && d.path === result.path)
                collectItems(d, indexes, length, old);
    }
    const evaluateHierarchy = (value) => evaluate(root, value, '', '', [], new Set());
    function evaluateList(value) {
        const result = evaluateHierarchy(value), queue = [result], diagnostics = [];
        for (let i = 0; i < queue.length; i++) {
            const current = queue[i];
            queue.push(...current.details);
            if (!current.valid && Object.keys(current.errors).length)
                diagnostics.push({ path: current.path, schemaPath: current.schemaPath, errors: current.errors });
        }
        return { valid: result.valid, diagnostics };
    }
    return { evaluateHierarchy, evaluateList };
}
