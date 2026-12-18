import { int64, object, requireValue } from '../contracts/values.js';
/** Reflection contract is strict; unknown native properties are rejected, never discarded. */
export function validateReflectionCarrierShape(value, raw, path, prefix = 'Report') {
    const s = object(raw, 'schema'), type = String(s.Type).toLowerCase();
    requireValue(value !== null && (type === 'object' ? typeof value === 'object' && !Array.isArray(value)
        : type === 'array' ? Array.isArray(value) : typeof value === type), prefix + 'CarrierType', path);
    if (s.Format === 'Int64')
        int64(value, path);
    if (s.Format === 'Int32')
        requireValue(Number.isInteger(value) && Number(value) >= -2147483648 && Number(value) <= 2147483647, prefix + 'CarrierType', path);
    if (Array.isArray(value))
        value.forEach((v, i) => validateReflectionCarrierShape(v, s.Items, path + '/' + i, prefix));
    else if (type === 'object') {
        const props = s.Properties ? object(s.Properties, 'Properties') : {};
        for (const key of s.Required ?? [])
            requireValue(Object.hasOwn(value, key), prefix + 'CarrierRequired', path + '/' + key);
        for (const [key, child] of Object.entries(object(value, path))) {
            const childSchema = props[key] ?? s.AdditionalProperties;
            requireValue(childSchema !== undefined, prefix + 'CarrierExtensionNotExpressible', path + '/' + key);
            validateReflectionCarrierShape(child, childSchema, path + '/' + key, prefix);
        }
    }
}
