import { nativeDialect, isNativeKeyword } from './json-schema-native.js';
import { installNativeFormats } from './json-schema-native-formats.js';
import { nativeRegex } from './json-schema-regex.js';
import { nativeStringLength } from './json-schema-grapheme.js';
import { nativeRecord, nativeNumber, nativeNumberCompare, nativeIsInteger, nativeDivides, nativeCounter, nativeEquivalent, nativeDuplicates, nativeEntries, nativeString, nativeIsString, nativeHasOwn, nativePropertyCount } from './json-schema-value.js';
/** Scalar native decisions feed the same complete applicator and diagnostic tree for typed and raw callers. */
export function nativeAtomicEvaluator(options) {
    const formats = new Map();
    installNativeFormats({ addFormat(name, format) { formats.set(name, format.validate); } }, options.defaultDialect);
    return (schema, value) => {
        const errors = [], dialect = nativeDialect(nativeIsString(schema.$schema) ? nativeString(schema.$schema) : options.defaultDialect);
        const actual = value === null ? 'null' : Array.isArray(value) ? 'array' : nativeNumber(value)
            ? nativeIsInteger(value) ? 'integer' : 'number' : nativeRecord(value) ? 'object' : nativeIsString(value) ? 'string' : typeof value;
        const formatsAsserted = options.assertFormats ?? dialect === 'v1';
        for (const [keyword, limit] of nativeEntries(schema)) {
            if (!isNativeKeyword(dialect, keyword))
                continue;
            let failed = false;
            switch (keyword) {
                case 'type':
                    failed = !(Array.isArray(limit) ? limit : [limit]).some(type => String(type) === actual || String(type) === 'number' && actual === 'integer');
                    break;
                case 'const':
                    failed = !nativeEquivalent(limit, value);
                    break;
                case 'enum':
                    failed = !limit.some(entry => nativeEquivalent(entry, value));
                    break;
                case 'minimum':
                    failed = nativeNumber(value) && nativeNumberCompare(value, limit) < 0;
                    break;
                case 'maximum':
                    failed = nativeNumber(value) && nativeNumberCompare(value, limit) > 0;
                    break;
                case 'exclusiveMinimum':
                    failed = nativeNumber(value) && nativeNumberCompare(value, limit) <= 0;
                    break;
                case 'exclusiveMaximum':
                    failed = nativeNumber(value) && nativeNumberCompare(value, limit) >= 0;
                    break;
                case 'multipleOf':
                    failed = nativeNumber(value) && !nativeDivides(value, limit);
                    break;
                case 'minItems':
                    failed = Array.isArray(value) && BigInt(value.length) < nativeCounter(limit);
                    break;
                case 'maxItems':
                    failed = Array.isArray(value) && BigInt(value.length) > nativeCounter(limit);
                    break;
                case 'minProperties':
                    failed = nativeRecord(value) && BigInt(nativePropertyCount(value)) < nativeCounter(limit);
                    break;
                case 'maxProperties':
                    failed = nativeRecord(value) && BigInt(nativePropertyCount(value)) > nativeCounter(limit);
                    break;
                case 'minLength':
                    failed = nativeIsString(value) && BigInt(nativeStringLength(nativeString(value))) < nativeCounter(limit);
                    break;
                case 'maxLength':
                    failed = nativeIsString(value) && BigInt(nativeStringLength(nativeString(value))) > nativeCounter(limit);
                    break;
                case 'required':
                    failed = nativeRecord(value) && limit.some(name => !nativeHasOwn(value, String(name)));
                    break;
                case 'dependentRequired':
                    failed = nativeRecord(value) && nativeEntries(limit)
                        .some(([name, requirements]) => nativeHasOwn(value, name) && requirements.some(key => !nativeHasOwn(value, String(key))));
                    break;
                case 'pattern':
                    failed = nativeIsString(value) && !nativeRegex(String(limit)).test(nativeString(value));
                    break;
                case 'format': {
                    const format = formats.get(String(limit));
                    failed = formatsAsserted && nativeIsString(value) && !(format?.(nativeString(value)) ?? true);
                    break;
                }
                case 'uniqueItems':
                    failed = limit === true && Array.isArray(value) && nativeDuplicates(value).length > 0;
                    break;
            }
            if (failed)
                errors.push({ keyword });
        }
        return errors;
    };
}
