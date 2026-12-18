import { validateReflectionCarrierShape } from './native-carrier.js';
import { assertJson, canonicalJson, int64, object, requireValue, text } from '../contracts/values.js';
/** Representation only. Keep unchanged JSON strings exactly, including historical extensions. */
export function encodeFormReportJson(value, original) {
    assertJson(value);
    if (original !== undefined) {
        requireValue(canonicalJson(JSON.parse(original)) === canonicalJson(value), 'ReportJsonChanged', 'original');
        return original;
    }
    return canonicalJson(value);
}
export function decodeFormReportCarrier(value, schema) {
    assertJson(value);
    const d = object(structuredClone(value), 'detail');
    const list = object(d.List, 'List');
    // Reads may encode Int32 values as strings and optional reference properties as null.
    // Normalize only a validation copy; retain the complete original wire representation.
    const validationCopy = (value, rawSchema) => {
        const s = object(rawSchema, 'schema');
        if (s.Format === 'Int32' && typeof value === 'string' && /^-?(0|[1-9]\d*)$/.test(value))
            return Number(value);
        if (Array.isArray(value))
            return value.map(item => validationCopy(item, s.Items));
        if (value !== null && typeof value === 'object') {
            const props = s.Properties ? object(s.Properties, 'Properties') : {};
            const required = Array.isArray(s.Required) ? s.Required : [];
            return Object.fromEntries(Object.entries(value).filter(([key, child]) => {
                const property = props[key] ?? s.AdditionalProperties;
                if (child !== null || required.includes(key) || !property)
                    return true;
                return !['string', 'object', 'array'].includes(String(object(property, 'schema').Type).toLowerCase());
            })
                .map(([key, child]) => [key, props[key] || s.AdditionalProperties ? validationCopy(child, props[key] ?? s.AdditionalProperties) : child]));
        }
        return value;
    };
    validateReflectionCarrierShape(validationCopy(d, schema), schema, 'detail');
    const model = object(d.Model, 'Model');
    int64(model.ID, 'Model/ID');
    int64(list.ListID, 'List/ListID');
    text(model.DefKey, 'DefKey');
    text(model.Name, 'Name');
    requireValue(model.ID === list.ListID && Number(list.Type) === 32 && Array.isArray(d.Fields) && d.Fields.length > 0 && Array.isArray(d.Layouts), 'FormReportCarrierIdentityMismatch', 'Model/List/Fields/Layouts');
    for (const key of ['Attr', 'Settings'])
        object(JSON.parse(text(model[key], 'Model/' + key)), key);
    const settings = object(JSON.parse(model.Settings), 'Settings');
    requireValue(Array.isArray(settings.Fields) && settings.Fields.length > 0 && typeof settings.SubListID === 'string', 'ReportCarrierSettingsIncomplete', 'Settings');
    const ids = new Set([model.ID]);
    for (const [kind, entries] of [['Fields', d.Fields], ['Layouts', d.Layouts]]) {
        for (const item of entries) {
            const entry = object(item, kind), id = int64(entry[kind === 'Fields' ? 'FieldID' : 'LayoutID'], kind + '/ID');
            requireValue(entry.ListID === model.ID && !ids.has(id), 'ReportCarrierChildIdentityMismatch', kind);
            ids.add(id);
        }
    }
    return d;
}
/** Complete parent package; no ordinary List write fallback or omitted historical child arrays. */
export function encodeFormReportCarrier(value, schema) {
    return decodeFormReportCarrier(value, schema);
}
export function renameFormReportCarrier(baseline, name, schema) {
    const d = decodeFormReportCarrier(baseline, schema);
    text(name, 'Name');
    d.Model.Name = name;
    d.List.Title = name;
    return d;
}
