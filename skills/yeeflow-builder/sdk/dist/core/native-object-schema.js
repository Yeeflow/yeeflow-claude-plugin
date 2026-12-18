import { assertJson } from '../contracts/values.js';
/** Builder NativeObjectSchema policy on a validation copy; candidate values are preserved. */
export function nativeObjectSchema(schema) {
    assertJson(schema, 'schema');
    const copy = structuredClone(schema);
    function visit(node) {
        if (node === null || typeof node !== 'object' || Array.isArray(node))
            return;
        delete node.displayRuleType;
        for (const keyword of ['additionalProperties', 'unevaluatedProperties'])
            if (Object.hasOwn(node, keyword))
                node[keyword] = true;
        for (const keyword of ['properties', 'patternProperties', '$defs', 'definitions', 'dependentSchemas', 'dependencies']) {
            const map = node[keyword];
            if (map !== null && typeof map === 'object' && !Array.isArray(map))
                Object.values(map).forEach(visit);
        }
        for (const keyword of ['items', 'additionalItems', 'contains', 'not', 'if', 'then', 'else', 'propertyNames', 'contentSchema']) {
            const child = node[keyword];
            if (Array.isArray(child))
                child.forEach(visit);
            else
                visit(child);
        }
        for (const keyword of ['allOf', 'anyOf', 'oneOf', 'prefixItems'])
            if (Array.isArray(node[keyword]))
                node[keyword].forEach(visit);
    }
    visit(copy);
    return copy;
}
