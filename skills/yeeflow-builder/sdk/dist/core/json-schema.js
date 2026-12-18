import { Ajv } from 'ajv';
import { Ajv2019 } from 'ajv/dist/2019.js';
import { Ajv2020 } from 'ajv/dist/2020.js';
import formatsModule from 'ajv-formats';
import draft6 from 'ajv/dist/refs/json-schema-draft-06.json' with { type: 'json' };
import { assertJson, canonicalJson, ProtocolError } from '../contracts/values.js';
import { createSchemaDiagnostics } from './json-schema-diagnostics.js';
import { checkNativeSchema, nativeDialect, NativeSchemaBuildError } from './json-schema-native.js';
import { nativeRegex } from './json-schema-regex.js';
import { nativeAtomicEvaluator } from './json-schema-atomic.js';
import { readNativeValue, nativeValueText } from './json-schema-value.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
export class JsonSchemaValidationError extends ProtocolError {
    issues;
    constructor(issues) {
        super(issues[0].code, issues[0].path);
        this.issues = issues;
    }
}
const same = (a, b) => a !== undefined && b !== undefined
    && canonicalJson(a) === canonicalJson(b);
const escape = (key) => key.replace(/~/g, '~0').replace(/\//g, '~1');
function at(value, pointer) {
    for (const key of pointer.split('/').slice(1)) {
        if (value === null || value === undefined || typeof value !== 'object')
            return undefined;
        const name = key.replace(/~1/g, '/').replace(/~0/g, '~');
        value = Array.isArray(value) ? value[Number(name)] : Object.hasOwn(value, name) ? value[name] : undefined;
    }
    return value;
}
/** Exact decimal spelling transported by JSON, rather than a floating-point division tolerance. */
function decimal(value) {
    const [coefficient, exponent = '0'] = String(value).toLowerCase().split('e');
    return [BigInt(coefficient.replace('.', '')), Number(exponent) - (coefficient.split('.')[1]?.length ?? 0)];
}
function multipleOf(divisor, value) {
    if (!(divisor > 0))
        return false;
    const [n, np] = decimal(value), [d, dp] = decimal(divisor), power = np - dp;
    return power >= 0 ? n * 10n ** BigInt(power) % d === 0n : n % (d * 10n ** BigInt(-power)) === 0n;
}
const codes = {
    type: 'AppSchemaType', required: 'AppSchemaRequired', additionalProperties: 'AppSchemaUnknownChange',
    unevaluatedProperties: 'AppSchemaUnknownChange', const: 'AppSchemaConst', enum: 'AppSchemaEnum',
    minLength: 'AppSchemaLength', maxLength: 'AppSchemaLength', pattern: 'AppSchemaPattern',
    minimum: 'AppSchemaMinimum', maximum: 'AppSchemaMaximum', multipleOf: 'AppSchemaMultiple',
    minItems: 'AppSchemaItems', maxItems: 'AppSchemaItems', uniqueItems: 'AppSchemaDuplicate',
    minProperties: 'AppSchemaProperties', maxProperties: 'AppSchemaProperties',
    oneOf: 'AppSchemaBranch', anyOf: 'AppSchemaBranch', 'false schema': 'AppSchemaFalse',
};
const diagnosticConst = (value) => value === null || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value));
function issue(error, value) {
    const property = error.keyword === 'additionalProperties' ? error.params.additionalProperty
        : error.keyword === 'unevaluatedProperties' ? error.params.unevaluatedProperty
            : error.keyword === 'required' ? error.params.missingProperty : undefined;
    const actual = error.keyword === 'const' ? at(value, error.instancePath) : undefined;
    const expected = error.params.allowedValue;
    return { code: codes[error.keyword] ?? 'JsonSchema_' + error.keyword,
        path: error.instancePath + (typeof property === 'string' ? '/' + escape(property) : ''),
        schemaPath: error.schemaPath, keyword: error.keyword, message: error.message ?? '',
        ...(error.keyword === 'const' && diagnosticConst(expected) && diagnosticConst(actual) ? { expectedConst: expected, actualConst: actual } : {}) };
}
/** Complete standard dialect engines. Candidate values are neither coerced nor filled, removed or rewritten. */
function compileValidator(schema, options) {
    assertJson(schema, 'schema');
    const root = typeof schema === 'object' && schema !== null && !Array.isArray(schema) ? schema : {};
    const defaultDialect = options.defaultDialect ?? 'https://json-schema.org/draft/2020-12/schema';
    const dialect = String(root.$schema ?? defaultDialect).replace(/#$/, '');
    const assertFormats = options.assertFormats ?? dialect.includes('2020-12');
    const settings = { allErrors: true, strictSchema: true, strictTypes: false, strictTuples: false,
        strictRequired: false, strictNumbers: true, allowUnionTypes: true, validateFormats: assertFormats,
        useDefaults: false, coerceTypes: false, removeAdditional: false, logger: false, $data: false,
        code: { regExp: Object.assign((pattern) => nativeRegex(pattern), { code: 'nativeRegex' }) } };
    let engine;
    if (/^https?:\/\/json-schema.org\/draft\/2020-12\/schema$/.test(dialect))
        engine = new Ajv2020(settings);
    else if (/^https?:\/\/json-schema.org\/draft\/2019-09\/schema$/.test(dialect))
        engine = new Ajv2019(settings);
    else if (/^https?:\/\/json-schema.org\/draft-0[67]\/schema$/.test(dialect)) {
        engine = new Ajv(settings);
        if (dialect.includes('draft-06'))
            engine.addMetaSchema(draft6);
    }
    else
        throw new ProtocolError('UnsupportedJsonSchemaDialect', dialect);
    // JsonSchema.Net rejects extensions and keywords removed from the selected dialect.
    for (const keyword of ['nullable', '$async', ...(dialect.includes('2020-12') ? ['definitions', 'dependencies'] : [])])
        engine.removeKeyword(keyword);
    const addFormats = formatsModule;
    addFormats(engine);
    function prepare(input) {
        if (typeof input !== 'object' || input === null || Array.isArray(input))
            return input;
        const next = structuredClone(input);
        for (const keyword of ['nullable', '$async', '$vocabulary'])
            if (Object.hasOwn(next, keyword))
                throw new ProtocolError('UnsupportedAppSchemaKeyword', keyword);
        if (typeof next.format === 'string' && !Object.hasOwn(engine.formats, next.format))
            engine.addFormat(next.format, true);
        // Builder parses these arrays without validating the schema against its meta-schema.
        if (Array.isArray(next.required))
            next.required = [...new Set(next.required)];
        if (Array.isArray(next.type) && next.type.length === 0 || Array.isArray(next.enum) && next.enum.length === 0) {
            delete next.type;
            delete next.enum;
            next.allOf = [...(Array.isArray(next.allOf) ? next.allOf : []), false];
        }
        for (const keyword of ['$defs', 'definitions', 'properties', 'patternProperties', 'dependentSchemas']) {
            const map = next[keyword];
            if (map && typeof map === 'object' && !Array.isArray(map))
                for (const key of Object.keys(map))
                    map[key] = prepare(map[key]);
        }
        const dependencies = next.dependencies;
        if (dependencies && typeof dependencies === 'object' && !Array.isArray(dependencies))
            for (const key of Object.keys(dependencies))
                if (!Array.isArray(dependencies[key]))
                    dependencies[key] = prepare(dependencies[key]);
        for (const keyword of ['allOf', 'anyOf', 'oneOf', 'prefixItems'])
            if (Array.isArray(next[keyword]))
                next[keyword] = next[keyword].map(prepare);
        for (const keyword of ['items', 'additionalItems', 'additionalProperties', 'unevaluatedItems', 'unevaluatedProperties', 'contains', 'not', 'if', 'then', 'else', 'propertyNames', 'contentSchema']) {
            const value = next[keyword];
            if (value !== undefined)
                next[keyword] = Array.isArray(value) ? value.map(prepare) : prepare(value);
        }
        return next;
    }
    engine.removeKeyword('multipleOf');
    engine.addKeyword({ keyword: 'multipleOf', type: 'number', schemaType: 'number', validate: multipleOf,
        metaSchema: { type: 'number', exclusiveMinimum: 0 } });
    let validate;
    try {
        for (const [id, reference] of Object.entries(options.references ?? {})) {
            assertJson(reference, id);
            engine.addSchema(prepare(reference), id);
        }
        const prepared = prepare(schema);
        if (options.baseUri && typeof prepared === 'object' && prepared !== null && !Array.isArray(prepared) && prepared.$id === undefined)
            prepared.$id = options.baseUri;
        validate = engine.compile(prepared);
    }
    catch (error) {
        if (error instanceof ProtocolError)
            throw error;
        const message = error instanceof Error ? error.message : String(error);
        const unknown = /unknown keyword: "([^"]+)"/.exec(message);
        throw new ProtocolError(unknown ? 'UnsupportedAppSchemaKeyword' : /resolve reference|no schema with key/.test(message)
            ? 'UnsupportedAppSchemaRef' : 'InvalidJsonSchema', unknown?.[1] ?? message);
    }
    return validate;
}
const compiledSchemas = new Map();
const compiledSchemaLimit = 64;
/** Cache complete immutable compilation inputs; every caller retains its own evaluation wrapper. */
export function compileJsonSchema(schemaInput, optionsInput = {}) {
    assertJson(schemaInput, 'schema');
    const schema = structuredClone(schemaInput), options = structuredClone(optionsInput);
    const key = canonicalJson({ schema, references: options.references ?? {}, assertFormats: options.assertFormats ?? null,
        baseUri: options.baseUri ?? null, defaultDialect: options.defaultDialect ?? null });
    let validate = compiledSchemas.get(key);
    if (validate)
        compiledSchemas.delete(key);
    else
        validate = compileValidator(schema, options);
    compiledSchemas.set(key, validate);
    if (compiledSchemas.size > compiledSchemaLimit)
        compiledSchemas.delete(compiledSchemas.keys().next().value);
    const evaluateSchema = validate;
    // Historical App compilation must not acquire native build-time restrictions.
    let diagnostics;
    const nativeDiagnostics = () => diagnostics ??= compileNativeJsonSchema(schema, options);
    function evaluate(value, baseline) {
        assertJson(value);
        if (baseline !== undefined)
            assertJson(baseline);
        if (same(value, baseline))
            return { valid: true, issues: [] };
        evaluateSchema(value);
        const originalErrors = evaluateSchema.errors ?? [];
        let errors = originalErrors.filter(error => {
            if (baseline === undefined)
                return true;
            // Retain the existing App update policy for unchanged historical subtrees in a validation-only decision.
            const path = error.keyword === 'additionalProperties' || error.keyword === 'unevaluatedProperties' ? issue(error).path : error.instancePath;
            return !same(at(value, path), at(baseline, path));
        });
        if (baseline !== undefined) {
            // A retained historical property can repair one branch. Failed alternatives must then stop
            // contributing errors to that anyOf/oneOf, just as in the existing App update contract.
            const compositions = originalErrors.filter(error => error.keyword === 'anyOf' || error.keyword === 'oneOf')
                .sort((a, b) => b.schemaPath.length - a.schemaPath.length);
            for (const composition of compositions) {
                const hash = composition.schemaPath.indexOf('#');
                const document = hash === 0 ? schema : options.references?.[composition.schemaPath.slice(0, hash)];
                const branches = at(document, composition.schemaPath.slice(hash + 1));
                if (!Array.isArray(branches))
                    continue;
                const withinInstance = (error) => error.instancePath === composition.instancePath
                    || error.instancePath.startsWith(composition.instancePath + '/');
                const matches = branches.filter((_, index) => !errors.some(error => withinInstance(error)
                    && error.schemaPath.startsWith(composition.schemaPath + '/' + index + '/'))).length;
                if (composition.keyword === 'anyOf' ? matches > 0 : matches === 1)
                    errors = errors.filter(error => !withinInstance(error) || error.schemaPath !== composition.schemaPath
                        && !error.schemaPath.startsWith(composition.schemaPath + '/'));
            }
        }
        return { valid: errors.length === 0, issues: errors.map(error => issue(error, value)) };
    }
    return { evaluate,
        evaluateList(value) { assertJson(value); return nativeDiagnostics().evaluateList(value); },
        evaluateHierarchy(value) { assertJson(value); return nativeDiagnostics().evaluateHierarchy(value); },
        validate(value, baseline) {
            const result = evaluate(value, baseline);
            if (!result.valid)
                throw new JsonSchemaValidationError(result.issues);
        } };
}
/** Complete native diagnostic stages, independently of the historical App leaf-error update policy. */
export function compileNativeJsonSchema(schemaInput, optionsInput = {}) {
    assertJson(schemaInput, 'schema');
    const schema = structuredClone(schemaInput), options = structuredClone(optionsInput);
    const inherited = nativeDialect(options.defaultDialect);
    checkNativeSchema(schema, inherited);
    for (const reference of Object.values(options.references ?? {}))
        checkNativeSchema(reference, inherited);
    const diagnostics = createSchemaDiagnostics(schema, options, nativeAtomicEvaluator(options));
    return {
        evaluateList(value) { assertJson(value); return diagnostics.evaluateList(value); },
        evaluateHierarchy(value) { assertJson(value); return diagnostics.evaluateHierarchy(value); }
    };
}
/** Keeps original numeric tokens and ordered properties through the native diagnostic pipeline. */
export function compileNativeJsonSchemaRaw(schemaText, optionsInput = {}) {
    const schema = readNativeValue(schemaText), { references: texts, ...settings } = structuredClone(optionsInput);
    const references = Object.fromEntries(Object.entries(texts ?? {}).map(([key, text]) => [key, readNativeValue(text)]));
    const options = { ...settings, references }, inherited = nativeDialect(options.defaultDialect);
    checkNativeSchema(schema, inherited);
    for (const reference of Object.values(references))
        checkNativeSchema(reference, inherited);
    const diagnostics = createSchemaDiagnostics(schema, options, nativeAtomicEvaluator(options));
    function hierarchyJson(valueText) {
        const hierarchy = diagnostics.evaluateHierarchy(readNativeValue(valueText));
        try {
            return nativeValueText(hierarchy);
        }
        catch (error) {
            if (error instanceof NativeJsonValueError)
                throw new NativeSchemaBuildError('JsonSchemaSerialization', 'annotations', 'The object or value could not be serialized. Path: $.annotations.', 'JsonException');
            throw error;
        }
    }
    return {
        evaluateListText(valueText) { return diagnostics.evaluateList(readNativeValue(valueText)); },
        evaluateHierarchyText(valueText) { return diagnostics.evaluateHierarchy(readNativeValue(valueText)); },
        evaluateListJson(valueText) { return nativeValueText(diagnostics.evaluateList(readNativeValue(valueText))); },
        evaluateHierarchyJson: hierarchyJson
    };
}
