import { assertJson, deepFreeze, object, requireValue } from '../contracts/values.js';
import { validateReflectionCarrierShape } from './native-carrier.js';
/** Explicit Type32 omissions only. The untouched original values are retained for review/recovery. */
export function formReportDraftWireProjection(value, schema, operation) {
    assertJson(value);
    object(value, 'parent');
    const detail = structuredClone(value), omissions = [];
    for (const [kind, key] of [['Fields', 'IsFilter'], ['Layouts', 'Read']]) {
        requireValue(Array.isArray(detail[kind]), 'ReportDraftChildrenRequired', kind);
        detail[kind].forEach((child, index) => {
            object(child, kind);
            if (Object.hasOwn(child, key)) {
                omissions.push({ path: '/' + kind + '/' + index + '/' + key, original: structuredClone(child[key]) });
                delete child[key];
            }
        });
    }
    if (operation === 'Create')
        validateReflectionCarrierShape(detail, schema, 'detail');
    else
        checkHistoricalShape(detail, schema, 'detail');
    return deepFreeze({ detail, omissions });
}
/** Unedited native null/string-number values remain original; unknown property names still fail. */
function checkHistoricalShape(value, schema, path) {
    const s = object(schema, 'schema'), type = String(s.Type).toLowerCase();
    if (value === null)
        return;
    if (type === 'array') {
        requireValue(Array.isArray(value), 'ReportCarrierType', path);
        value.forEach((v, i) => checkHistoricalShape(v, s.Items, path + '/' + i));
    }
    else if (type === 'object') {
        const props = s.Properties ? object(s.Properties, 'properties') : {};
        for (const key of s.Required ?? [])
            requireValue(Object.hasOwn(object(value, path), key), 'ReportCarrierRequired', path + '/' + key);
        for (const [key, child] of Object.entries(object(value, path))) {
            const childSchema = props[key] ?? s.AdditionalProperties;
            requireValue(childSchema !== undefined, 'ReportCarrierExtensionNotExpressible', path + '/' + key);
            checkHistoricalShape(child, childSchema, path + '/' + key);
        }
    }
    else if (s.Format === 'Int32' && typeof value === 'string' && /^-?\d+$/.test(value)) {
        requireValue(Number.isInteger(Number(value)) && Number(value) >= -2147483648 && Number(value) <= 2147483647, 'ReportCarrierType', path);
    }
    else
        validateReflectionCarrierShape(value, schema, path);
}
