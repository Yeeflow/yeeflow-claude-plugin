import { NativeSchemaBuildError } from './json-schema-errors.js';
import { nativeRegex } from './json-schema-regex.js';
import { nativeRecord as record, nativeNumber, nativeNumberText, nativeCounter, nativeEntries, nativeIsString, nativeString, nativeProperty } from './json-schema-value.js';
export { NativeSchemaBuildError } from './json-schema-errors.js';
/*!
MIT License

Copyright (c) .NET Foundation and Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const keywords = {
    "06": [
        "$id",
        "format",
        "additionalItems",
        "additionalProperties",
        "allOf",
        "anyOf",
        "$comment",
        "const",
        "default",
        "definitions",
        "dependencies",
        "description",
        "enum",
        "examples",
        "exclusiveMaximum",
        "exclusiveMinimum",
        "items",
        "maximum",
        "maxItems",
        "maxLength",
        "maxProperties",
        "minimum",
        "minItems",
        "minLength",
        "minProperties",
        "multipleOf",
        "not",
        "oneOf",
        "pattern",
        "patternProperties",
        "properties",
        "propertyNames",
        "$ref",
        "required",
        "$schema",
        "title",
        "type",
        "uniqueItems"
    ],
    "07": [
        "$id",
        "format",
        "additionalItems",
        "additionalProperties",
        "allOf",
        "anyOf",
        "$comment",
        "const",
        "contentEncoding",
        "contentMediaType",
        "default",
        "definitions",
        "dependencies",
        "description",
        "else",
        "enum",
        "examples",
        "exclusiveMaximum",
        "exclusiveMinimum",
        "if",
        "items",
        "maximum",
        "maxItems",
        "maxLength",
        "maxProperties",
        "minimum",
        "minItems",
        "minLength",
        "minProperties",
        "multipleOf",
        "not",
        "oneOf",
        "pattern",
        "patternProperties",
        "properties",
        "propertyNames",
        "readOnly",
        "$ref",
        "required",
        "$schema",
        "then",
        "title",
        "type",
        "uniqueItems",
        "writeOnly"
    ],
    "201909": [
        "format",
        "additionalItems",
        "additionalProperties",
        "allOf",
        "anyOf",
        "$comment",
        "const",
        "contains",
        "contentEncoding",
        "contentMediaType",
        "contentSchema",
        "default",
        "$defs",
        "dependentRequired",
        "dependentSchemas",
        "deprecated",
        "description",
        "else",
        "enum",
        "examples",
        "exclusiveMaximum",
        "exclusiveMinimum",
        "$id",
        "if",
        "items",
        "maxContains",
        "maximum",
        "maxItems",
        "maxLength",
        "maxProperties",
        "minContains",
        "minimum",
        "minItems",
        "minLength",
        "minProperties",
        "multipleOf",
        "not",
        "oneOf",
        "pattern",
        "patternProperties",
        "properties",
        "propertyNames",
        "readOnly",
        "$recursiveAnchor",
        "$recursiveRef",
        "$ref",
        "required",
        "$schema",
        "then",
        "title",
        "type",
        "unevaluatedItems",
        "unevaluatedProperties",
        "uniqueItems",
        "$vocabulary",
        "writeOnly"
    ],
    "202012": [
        "format",
        "additionalProperties",
        "allOf",
        "$anchor",
        "anyOf",
        "$comment",
        "const",
        "contains",
        "contentEncoding",
        "contentMediaType",
        "contentSchema",
        "default",
        "$defs",
        "dependentRequired",
        "dependentSchemas",
        "deprecated",
        "description",
        "$dynamicAnchor",
        "$dynamicRef",
        "else",
        "enum",
        "examples",
        "exclusiveMaximum",
        "exclusiveMinimum",
        "$id",
        "if",
        "items",
        "maxContains",
        "maximum",
        "maxItems",
        "maxLength",
        "maxProperties",
        "minContains",
        "minimum",
        "minItems",
        "minLength",
        "minProperties",
        "multipleOf",
        "not",
        "oneOf",
        "pattern",
        "patternProperties",
        "prefixItems",
        "properties",
        "propertyNames",
        "readOnly",
        "$ref",
        "required",
        "$schema",
        "then",
        "title",
        "type",
        "unevaluatedItems",
        "unevaluatedProperties",
        "uniqueItems",
        "$vocabulary",
        "writeOnly"
    ],
    "v1": [
        "additionalProperties",
        "allOf",
        "$anchor",
        "anyOf",
        "$comment",
        "const",
        "contains",
        "contentEncoding",
        "contentMediaType",
        "contentSchema",
        "default",
        "$defs",
        "dependentRequired",
        "dependentSchemas",
        "deprecated",
        "description",
        "$dynamicAnchor",
        "$dynamicRef",
        "else",
        "enum",
        "examples",
        "exclusiveMaximum",
        "exclusiveMinimum",
        "format",
        "$id",
        "if",
        "items",
        "maxContains",
        "maximum",
        "maxItems",
        "maxLength",
        "maxProperties",
        "minContains",
        "minimum",
        "minItems",
        "minLength",
        "minProperties",
        "multipleOf",
        "not",
        "oneOf",
        "pattern",
        "patternProperties",
        "prefixItems",
        "properties",
        "propertyNames",
        "readOnly",
        "$ref",
        "required",
        "$schema",
        "then",
        "title",
        "type",
        "unevaluatedItems",
        "unevaluatedProperties",
        "uniqueItems",
        "writeOnly"
    ]
};
export function nativeDialect(id) {
    if (id === undefined || /^https:\/\/json-schema.org\/v1(?:\/2026)?#?$/.test(id))
        return 'v1';
    if (/^http:\/\/json-schema.org\/draft-06\/schema#?$/.test(id))
        return '06';
    if (/^http:\/\/json-schema.org\/draft-07\/schema#?$/.test(id))
        return '07';
    if (/^https:\/\/json-schema.org\/draft\/2019-09\/schema#?$/.test(id))
        return '201909';
    if (/^https:\/\/json-schema.org\/draft\/2020-12\/schema#?$/.test(id))
        return '202012';
    throw new NativeSchemaBuildError('UnsupportedJsonSchemaDialect', id, `Cannot find dialect with ID '${id}'. If the meta-schema is based on Draft 2019-09 or Draft 2020-12 and carries a $vocabulary keyword, simply add the meta-schema to the schema registry. Otherwise, explicitly register the dialect.`);
}
export const isNativeKeyword = (dialect, keyword) => keywords[dialect].includes(keyword);
const schemaValue = (v) => typeof v === 'boolean' || record(v);
const kind = (v) => v === null ? 'Null' : Array.isArray(v) ? 'Array' : nativeNumber(v) ? 'Number' : nativeIsString(v) ? 'String' : typeof v === 'object' ? 'Object'
    : v ? 'True' : 'False';
const stringKeywords = new Set(['$comment', 'contentEncoding', 'contentMediaType', 'description', 'format', 'pattern', 'title', '$anchor', '$dynamicAnchor', '$ref', '$dynamicRef', '$recursiveRef']);
const booleanKeywords = new Set(['deprecated', 'readOnly', 'writeOnly', 'uniqueItems', '$recursiveAnchor']);
const numericKeywords = new Set(['minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'multipleOf']);
const nonnegativeKeywords = new Set(['minContains', 'maxContains', 'minItems', 'maxItems', 'minLength', 'maxLength', 'minProperties', 'maxProperties']);
const maps = new Set(['$defs', 'definitions', 'properties', 'patternProperties', 'dependentSchemas']);
const alternatives = new Set(['allOf', 'anyOf', 'oneOf', 'prefixItems']);
const schemas = new Set(['additionalProperties', 'additionalItems', 'contains', 'contentSchema', 'items', 'propertyNames', 'unevaluatedItems', 'unevaluatedProperties']);
const conditionals = new Set(['if', 'then', 'else', 'not']);
const typeNames = new Set(['object', 'array', 'string', 'number', 'integer', 'boolean', 'null']);
export function checkNativeSchema(input, inherited = 'v1') {
    if (typeof input === 'boolean')
        return;
    if (!record(input))
        throw new NativeSchemaBuildError('InvalidJsonSchema', 'schema', `Schemas may only booleans or objects.  Received ${kind(input)}`, 'ArgumentException');
    const declaredDialect = nativeProperty(input, '$schema');
    if (declaredDialect !== undefined && (!nativeIsString(declaredDialect) || !/^[a-z][a-z0-9+.-]*:/i.test(nativeString(declaredDialect))))
        throw new NativeSchemaBuildError('InvalidJsonSchema', '$schema', '$schema value MUST be an absolute IRI');
    const dialect = declaredDialect === undefined ? inherited : nativeDialect(String(declaredDialect));
    const priority = (key) => !isNativeKeyword(dialect, key) ? -Infinity : key === '$schema' ? -3 : key === '$vocabulary' ? -2 : key === '$id' ? -1
        : key.startsWith('unevaluated') ? 2 : ['additionalProperties', 'then', 'else'].includes(key) ? 1 : 0;
    for (const [key, value] of nativeEntries(input).sort(([a], [b]) => priority(a) - priority(b))) {
        const fail = (message) => { throw new NativeSchemaBuildError('InvalidJsonSchema', key, message); };
        if (!isNativeKeyword(dialect, key)) {
            if (dialect === 'v1')
                throw new NativeSchemaBuildError('UnsupportedAppSchemaKeyword', key, `Unknown keywords (${key}) are disallowed for this dialect.`);
            continue;
        }
        if (stringKeywords.has(key)) {
            if (!nativeIsString(value))
                fail(`'${key}' value must be a string, found ${kind(value)}`);
            if (key === 'pattern')
                nativeRegex(nativeString(value));
            if (key === '$anchor' || key === '$dynamicAnchor' || key === '$dynamicRef') {
                const anchor = String(value), pattern = key === '$dynamicRef' ? '^#[A-Za-z_][-A-Za-z0-9._]*$'
                    : key === '$anchor' && dialect === '201909' ? '^[A-Za-z][-A-Za-z0-9.:_]*$' : '^[A-Za-z_][-A-Za-z0-9._]*$';
                if (!nativeRegex(pattern).test(anchor))
                    fail(`'${key}' value${key === '$dynamicAnchor' ? ` '${anchor}'` : ''} must match '${pattern}'`);
            }
        }
        else if (booleanKeywords.has(key)) {
            if (typeof value !== 'boolean')
                fail(`'${key}' value must be a boolean, found ${kind(value)}`);
        }
        else if (numericKeywords.has(key)) {
            if (!nativeNumber(value))
                fail(`'${key}' value must be a number, found ${kind(value)}`);
        }
        else if (nonnegativeKeywords.has(key)) {
            if (!nativeNumber(value))
                fail(`'${key}' value must be a ${key === 'maxContains' || key === 'maxItems' ? 'integer' : 'number'}, found ${kind(value)}`);
            const numeric = Number(nativeNumberText(value));
            if (numeric !== Math.trunc(numeric))
                fail(`'${key}' value must be a integer, found Number`);
            if (nativeCounter(value) < 0n)
                fail(`'${key}' value must be non-negative, found ${nativeCounter(value)}`);
        }
        else if (key === 'enum' || key === 'examples' || key === 'required') {
            if (!Array.isArray(value))
                fail(`'${key}' value must be an array, found ${kind(value)}${key === 'required' ? '.' : ''}`);
            if (key === 'required' && value.some(v => !nativeIsString(v)))
                fail(`'required' value must be an array of strings.`);
            if (key === 'required')
                for (const name of value)
                    nativeString(name);
        }
        else if (key === 'type') {
            if (!nativeIsString(value) && !Array.isArray(value))
                fail(`'type' must be either a string or an array of strings`);
            for (const type of Array.isArray(value) ? value : [value]) {
                if (!nativeIsString(type))
                    fail(`A 'type' array may only contain strings`);
                nativeString(type);
                if (!typeNames.has(String(type)))
                    fail(`'${type}' is not a valid JSON Schema value type`);
            }
        }
        else if (key === '$id') {
            if (!nativeIsString(value))
                fail(`'$id' requires a string in the format of a URI`);
            if (!['06', '07'].includes(dialect) && String(value).includes('#') && !String(value).endsWith('#'))
                fail(`'$id' must not contain a non-empty fragment`);
        }
        else if (maps.has(key)) {
            if (!record(value))
                fail(`'${key}' value must be an object, found ${kind(value)}`);
            for (const [, child] of nativeEntries(value)) {
                if (!schemaValue(child))
                    fail('Values must be valid schemas');
                checkNativeSchema(child, dialect);
            }
            if (key === 'patternProperties')
                for (const pattern of Object.keys(value))
                    nativeRegex(pattern);
        }
        else if (alternatives.has(key)) {
            if (!Array.isArray(value))
                fail(`'${key}' value must be an array, found ${kind(value)}${key === 'prefixItems' ? '' : '.'}`);
            if (key !== 'prefixItems' && value.length === 0)
                fail(`'${key}' requires at least one subschema.`);
            for (const child of value) {
                if (!schemaValue(child))
                    fail(key === 'prefixItems' ? 'Values must be valid schemas' : `'${key}' values must be valid schemas.`);
                checkNativeSchema(child, dialect);
            }
        }
        else if (conditionals.has(key) || schemas.has(key)) {
            if (key === 'items' && ['06', '07', '201909'].includes(dialect) && Array.isArray(value)) {
                for (const child of value) {
                    if (!schemaValue(child))
                        fail('Values must be valid schemas');
                    checkNativeSchema(child, dialect);
                }
            }
            else {
                if (!schemaValue(value))
                    fail(conditionals.has(key) ? `'${key}' values must be valid schemas.`
                        : `'${key}' value must be ${key === 'items' && ['06', '07', '201909'].includes(dialect) ? 'an object' : 'a valid schema'}, found ${kind(value)}`);
                if (key !== 'contentSchema')
                    checkNativeSchema(value, dialect);
            }
        }
        else if (key === 'dependencies' || key === 'dependentRequired') {
            if (!record(value))
                fail(`'${key}' value must be an object, found ${kind(value)}`);
            for (const child of Object.values(value)) {
                if (Array.isArray(child) && child.every(v => nativeIsString(v))) {
                    for (const name of child)
                        String(name);
                    continue;
                }
                if (key === 'dependencies' && schemaValue(child)) {
                    checkNativeSchema(child, dialect);
                    continue;
                }
                fail(key === 'dependencies' ? 'Values must be an arrays of strings or a valid schemas' : 'Values must be arrays of strings');
            }
        }
        else if (key === '$vocabulary') {
            if (!record(value))
                fail(`'$vocabulary' value must be an object, found ${kind(value)}`);
            if (Object.values(value).some(v => typeof v !== 'boolean'))
                fail('Vocabulary requirements must be booleans');
        }
    }
}
