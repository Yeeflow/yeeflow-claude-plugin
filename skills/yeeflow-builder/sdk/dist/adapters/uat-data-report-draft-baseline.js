import { assertJson, object, requireValue } from "../contracts/values.js";
import { decodeDataReportCarrier } from "./uat-data-report.js";
/** Validation projection for an independently read Type64 baseline. Wire strings and nulls are retained in full. */
function projection(value, raw, path) {
    const schema = object(raw, "schema"), type = String(schema.Type).toLowerCase();
    if (type === "object") {
        const data = object(value, path), props = object(schema.Properties ?? {}, "Properties"), required = schema.Required ?? [], out = {};
        for (const key of required)
            requireValue(Object.hasOwn(data, key), "DataReportCarrierRequired", path + "/" + key);
        for (const [key, child] of Object.entries(data)) {
            const next = props[key] ?? schema.AdditionalProperties;
            requireValue(next !== undefined, "DataReportCarrierExtensionNotExpressible", path + "/" + key);
            if (child === null) {
                requireValue(!required.includes(key), "DataReportCarrierRequired", path + "/" + key);
                continue;
            }
            out[key] = projection(child, next, path + "/" + key);
        }
        return out;
    }
    if (type === "array") {
        requireValue(Array.isArray(value), "DataReportCarrierType", path);
        return value.map((v, i) => projection(v, schema.Items, path + "/" + i));
    }
    if (type === "number" &&
        schema.Format === "Int32" &&
        typeof value === "string") {
        requireValue(/^-?(0|[1-9]\d*)$/.test(value), "DataReportCarrierType", path);
        const number = Number(value);
        requireValue(Number.isInteger(number) && number >= -2147483648 && number <= 2147483647, "DataReportCarrierType", path);
        return number;
    }
    return value;
}
export function inspectDataReportDraftBaseline(value, schema) {
    assertJson(value);
    return decodeDataReportCarrier(projection(value, schema, "detail"), schema);
}
