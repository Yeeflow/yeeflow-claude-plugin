import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from './native-json-dom.js';
/** NativeObjectSchema.AllowAdditionalProperties mutates only the caller's Schema tree. */
export function allowNativeObjectSchemaAdditionalProperties(schema) {
    if (!(schema instanceof NativeJsonDomObject))
        return;
    schema.remove('displayRuleType');
    for (const keyword of ['additionalProperties', 'unevaluatedProperties'])
        if (schema.containsKey(keyword))
            schema.set(keyword, NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean));
    for (const keyword of ['properties', 'patternProperties', '$defs', 'definitions', 'dependentSchemas', 'dependencies']) {
        const map = schema.get(keyword);
        if (map instanceof NativeJsonDomObject)
            for (const child of map.values)
                allowNativeObjectSchemaAdditionalProperties(child);
    }
    for (const keyword of ['items', 'additionalItems', 'contains', 'not', 'if', 'then', 'else', 'propertyNames', 'contentSchema']) {
        const child = schema.get(keyword);
        if (child instanceof NativeJsonDomArray)
            for (const item of child)
                allowNativeObjectSchemaAdditionalProperties(item);
        else
            allowNativeObjectSchemaAdditionalProperties(child);
    }
    for (const keyword of ['allOf', 'anyOf', 'oneOf', 'prefixItems']) {
        const children = schema.get(keyword);
        if (children instanceof NativeJsonDomArray)
            for (const child of children)
                allowNativeObjectSchemaAdditionalProperties(child);
    }
}
