import { assertJson, canonicalJson, int64, object, requireValue, text } from '../contracts/values.js';
import { validateReflectionCarrierShape } from './native-carrier.js';
/** Preserve original string bytes when its parsed value did not change. No compression guessing. */
export function encodeDataReportJson(value, original) {
    assertJson(value);
    if (original === undefined)
        return canonicalJson(value);
    requireValue(canonicalJson(JSON.parse(original)) === canonicalJson(value), 'DataReportJsonChanged', 'original');
    return original;
}
/** Structural native carrier validation; does not prove pipeline semantics, safety defaults or identity receipt. */
export function decodeDataReportCarrier(value, schema) {
    assertJson(value);
    validateReflectionCarrierShape(value, schema, 'detail', 'DataReport');
    const d = object(value, 'detail'), m = object(d.Model, 'Model'), l = object(d.List, 'List');
    int64(m.ID, 'Model/ID');
    int64(l.ListID, 'List/ListID');
    text(m.Name, 'Model/Name');
    requireValue(m.ID === l.ListID && l.Type === 64 && m.Name === l.Title && Array.isArray(d.Fields) && d.Fields.length > 0 && Array.isArray(d.Layouts), 'DataReportCarrierIdentityMismatch', 'Model/List');
    const graph = object(JSON.parse(text(m.ResourceDraft, 'Model/ResourceDraft')), 'ResourceDraft');
    requireValue(Array.isArray(graph.childshapes) && typeof graph.lineType === 'string', 'DataReportCarrierGraphInvalid', 'ResourceDraft');
    for (const k of ['Attr', 'Settings', 'Schedules'])
        if (m[k] !== undefined)
            object(JSON.parse(text(m[k], 'Model/' + k)), k);
    if (m.ScheduleTimes !== undefined)
        requireValue(Array.isArray(JSON.parse(text(m.ScheduleTimes, 'ScheduleTimes'))), 'DataReportCarrierScheduleInvalid', 'ScheduleTimes');
    const ids = new Set([m.ID]);
    for (const [kind, entries] of [['Fields', d.Fields], ['Layouts', d.Layouts]]) {
        for (const raw of entries) {
            const item = object(raw, kind), id = int64(item[kind === 'Fields' ? 'FieldID' : 'LayoutID'], kind + '/id');
            requireValue(item.ListID === m.ID && !ids.has(id), 'DataReportCarrierChildMismatch', kind);
            ids.add(id);
        }
    }
    return structuredClone(value);
}
export const encodeDataReportCarrier = (value, schema) => decodeDataReportCarrier(value, schema);
/** Update at the actual parent DataReport grain; no List child save fallback. */
export function renameDataReportCarrier(baseline, name, schema) {
    const d = decodeDataReportCarrier(baseline, schema);
    text(name, 'Name');
    d.Model.Name = name;
    d.List.Title = name;
    return d;
}
