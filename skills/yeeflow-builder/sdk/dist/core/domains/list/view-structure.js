import { canonicalJson, ProtocolError } from '../../../contracts/values.js';
import { compileJsonSchema } from '../../json-schema.js';
const compiledFilterSchemas = new WeakMap();
export function compiledViewFilterValidation(value) { return compiledFilterSchemas.get(value); }
/** Evaluate the complete fixed product schema without changing the filter payload. */
export function compileViewFilterSchema(schema) {
    // Builder Evaluate() treats format as annotation; UUID identity is checked by the domain.
    const compiled = compileJsonSchema(schema, { assertFormats: false });
    const validator = { validate(value) {
            const result = compiled.evaluate(value);
            if (result.valid)
                return;
            const issue = result.issues.find(i => i.keyword === 'enum')
                ?? result.issues.find(i => i.keyword === 'required') ?? result.issues[0];
            const code = issue.keyword === 'enum' ? 'FilterSchemaEnum' : issue.keyword === 'required' ? 'FilterSchemaRequired'
                : issue.keyword === 'type' ? 'FilterSchemaType' : 'FilterSchemaInvalid';
            throw new ProtocolError(code, '/filter' + issue.path);
        } };
    compiledFilterSchemas.set(validator, validator.validate);
    return validator;
}
export function diffViewPaths(prior, next, path = '') {
    if (canonicalJson(prior) === canonicalJson(next))
        return [];
    if (prior === null || next === null || typeof prior !== 'object' || typeof next !== 'object' || Array.isArray(prior) !== Array.isArray(next))
        return [path];
    const a = prior, b = next;
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(key => {
        const child = path + '/' + key.replace(/~/g, '~0').replace(/\//g, '~1');
        return !Object.hasOwn(a, key) || !Object.hasOwn(b, key) ? [child] : diffViewPaths(a[key], b[key], child);
    });
}
