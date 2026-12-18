import { inactiveReportSchedule } from '../core/index.js';
import { assertJson, canonicalJson, object, requireValue, text } from '../contracts/values.js';
import { inspectDataReportDraftBaseline, decodeDataReportCarrier } from '../adapters/index.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
// Complete the local graph validator's DTO only. An absent wire schedule must stay absent on unrelated edits.
function scheduleProjection(model) {
    const projected = inactiveReportSchedule();
    for (const key of ['Schedules', 'ScheduleTimes'])
        if (model[key] !== undefined)
            projected[key] = JSON.parse(model[key]);
    return projected;
}
/** Project only domain fields. The original carrier remains the source for unedited wire properties. */
export function projectDataReportBaselineDefinition(carrier) {
    const { Model: m, List: l } = carrier;
    const parse = (value, path) => JSON.parse(text(value, path));
    return {
        datareport: {
            ID: m.ID, Name: m.Name, Description: m.Description, Status: m.Status, Resource: m.ResourceDraft,
            Attr: parse(m.Attr, 'Model/Attr'), ...scheduleProjection(m),
        },
        listInfo: {
            ListID: l.ListID, Title: l.Title, Description: l.Description, Status: l.Status, Flags: l.Flags, Type: l.Type,
            IsVerRecord: l.IsVerRecord, HasComment: l.HasComment, IsItemPerm: l.IsItemPerm, LayoutView: parse(l.LayoutView, 'List/LayoutView'),
        },
        fields: carrier.Fields.map(f => ({
            Type: f.Type, DisplayName: f.DisplayName, FieldID: f.FieldID, FieldName: f.FieldName, FieldType: f.FieldType,
            FieldIndex: f.FieldIndex, InternalName: f.InternalName, IsFilter: f.IsFilter ?? false, IsSystem: f.IsSystem,
            IsUnique: f.IsUnique, Status: f.Status, Rules: parse(f.Rules, 'Fields/Rules'),
        })),
        views: carrier.Layouts.map(v => ({
            LayoutID: v.LayoutID, Type: v.Type, Title: v.Title, LayoutView: parse(v.LayoutView, 'Layouts/LayoutView'),
            Ext1: parse(v.Ext1, 'Layouts/Ext1'), IsDefault: v.IsDefault, IsItemPerm: v.IsItemPerm,
        })),
    };
}
/** Shared complete supported-parent binding. Legacy Update keeps its original layout-extension boundary. */
export function bindDataReportNativeBaseline(prior, baseline, schema, checkLayoutExtensions = false, optionalSchedule = false) {
    const d = decodeDataReportCarrier(baseline, schema);
    const model = { ...d.Model, Resource: d.Model.ResourceDraft };
    for (const key of ['Attr', 'Schedules', 'ScheduleTimes'])
        if (d.Model[key] !== undefined)
            model[key] = JSON.parse(text(d.Model[key], 'Model/' + key));
    if (optionalSchedule)
        Object.assign(model, scheduleProjection(d.Model));
    for (const [key, value] of Object.entries(prior.datareport))
        requireValue(Object.hasOwn(model, key) && same(model[key], value), 'DataReportNativeBaselineMismatch', 'Model/' + key);
    for (const [key, value] of Object.entries(prior.listInfo)) {
        const nativeValue = key === 'LayoutView' && typeof d.List[key] === 'string' ? JSON.parse(d.List[key]) : d.List[key];
        requireValue(nativeValue !== undefined && same(nativeValue, value), 'DataReportNativeBaselineMismatch', 'List/' + key);
    }
    requireValue(d.Fields.length === prior.fields.length, 'DataReportNativeChildMismatch', 'Fields');
    for (const original of prior.fields) {
        const matches = d.Fields.filter(f => f.FieldID === original.FieldID);
        requireValue(matches.length === 1, 'DataReportNativeChildMismatch', 'Fields/FieldID');
        const field = matches[0];
        for (const key of ['FieldName', 'FieldType', 'FieldIndex', 'InternalName', 'Type', 'DisplayName', 'Status', 'IsSystem', 'IsUnique'])
            requireValue(field[key] === original[key], 'DataReportNativeBaselineMismatch', 'Fields/' + original.FieldID + '/' + key);
        requireValue(same(JSON.parse(text(field.Rules, 'Fields/Rules')), original.Rules), 'DataReportNativeBaselineMismatch', 'Fields/Rules');
    }
    for (const original of prior.views) {
        const matches = d.Layouts.filter(v => v.LayoutID === original.LayoutID);
        requireValue(matches.length === 1, 'DataReportNativeChildMismatch', 'Layouts/ID');
        const layout = matches[0];
        for (const key of ['Type', 'Title', 'IsDefault', 'IsItemPerm'])
            requireValue(layout[key] === original[key], 'DataReportNativeBaselineMismatch', 'Layouts/' + original.LayoutID + '/' + key);
        requireValue(same(JSON.parse(text(layout.LayoutView, 'Layouts/LayoutView')), original.LayoutView), 'DataReportNativeBaselineMismatch', 'Layouts/LayoutView');
        if (checkLayoutExtensions)
            for (const key of ['Ext1', 'Ext2', 'Ext3'])
                if (original[key] !== undefined)
                    requireValue(same(JSON.parse(text(layout[key], key)), original[key]), 'DataReportNativeBaselineMismatch', 'Layouts/' + key);
    }
    return d;
}
export function projectDataReportParent(domain) {
    const { datareport: model, listInfo: list, fields, views } = domain.definition;
    return { Model: { ID: model.ID, Name: model.Name, Description: model.Description, Status: model.Status,
            ResourceDraft: model.Resource, Attr: canonicalJson(model.Attr), Schedules: canonicalJson(model.Schedules),
            ScheduleTimes: canonicalJson(model.ScheduleTimes), Settings: '{}', Ver: 1 },
        List: { ...list, LayoutView: canonicalJson(list.LayoutView) },
        Fields: fields.map(f => ({ ListID: list.ListID, FieldID: f.FieldID, FieldName: f.FieldName, FieldType: f.FieldType, FieldIndex: f.FieldIndex,
            InternalName: f.InternalName, DisplayName: f.DisplayName, Type: f.Type, Status: f.Status, IsSystem: f.IsSystem, IsUnique: f.IsUnique, Rules: canonicalJson(f.Rules) })),
        Layouts: views.map(v => ({ ListID: list.ListID, LayoutID: v.LayoutID, Type: v.Type, Title: v.Title, IsDefault: v.IsDefault, IsItemPerm: v.IsItemPerm,
            LayoutView: canonicalJson(v.LayoutView), Ext1: canonicalJson(v.Ext1) })) };
}
export function projectDataReportGraphUpdate(definition, prior, baseline, schema, scheduleEdited = false) {
    const detail = bindDataReportNativeBaseline(prior, baseline, schema, true, true);
    requireValue(detail.Layouts.length === prior.views.length, 'DataReportNativeChildMismatch', 'Layouts');
    const next = projectDataReportParent({ definition });
    for (const key of ['Name', 'Description'])
        detail.Model[key] = next.Model[key];
    detail.List.Title = next.List.Title;
    detail.List.Description = definition.listInfo.Description;
    detail.List.IsItemPerm = definition.listInfo.IsItemPerm;
    if (!same(JSON.parse(prior.datareport.Resource), JSON.parse(definition.datareport.Resource)))
        detail.Model.ResourceDraft = next.Model.ResourceDraft;
    for (const key of ['Schedules', 'ScheduleTimes']) {
        if (scheduleEdited && (baseline.Model[key] === undefined || !same(prior.datareport[key], definition.datareport[key])))
            detail.Model[key] = next.Model[key];
    }
    for (const view of next.Layouts) {
        const retained = detail.Layouts.find(layout => layout.LayoutID === view.LayoutID);
        if (!retained)
            detail.Layouts.push(view);
        else {
            retained.Title = view.Title;
            if (!same(JSON.parse(text(retained.LayoutView, 'LayoutView')), JSON.parse(text(view.LayoutView, 'LayoutView'))))
                retained.LayoutView = view.LayoutView;
        }
    }
    const remaining = new Map(next.Fields.map(field => [field.FieldID, field]));
    for (const field of detail.Fields) {
        const replacement = remaining.get(field.FieldID);
        requireValue(replacement, 'DataReportGraphBackingFieldChangeUnsupported', field.FieldID);
        field.DisplayName = replacement.DisplayName;
        if (!same(JSON.parse(field.Rules), JSON.parse(replacement.Rules)))
            field.Rules = replacement.Rules;
        remaining.delete(field.FieldID);
    }
    detail.Fields.push(...remaining.values());
    return detail;
}
/** Preserve observed backing-list publication metadata and the source-proven numeric control defaults. */
export function dataReportDraftBaselineDefinition(priorCandidate, baseline, schema) {
    const prior = priorCandidate.definition;
    const normalized = inspectDataReportDraftBaseline(baseline, schema), original = object(prior.listInfo.LayoutView, 'prior/List/LayoutView'), current = object(JSON.parse(text(normalized.List.LayoutView, 'List/LayoutView')), 'List/LayoutView');
    for (const [key, value] of Object.entries(original))
        requireValue(Object.hasOwn(current, key) && same(value, current[key]), 'DataReportNativeBaselineMismatch', 'List/LayoutView/' + key);
    for (const [key, value] of Object.entries(current))
        if (!Object.hasOwn(original, key))
            requireValue(key === 'IsPublish' && value === true, 'DataReportNativeBaselineExtensionUnconfirmed', 'List/LayoutView/' + key);
    const definition = structuredClone(prior);
    assertJson(current);
    definition.listInfo.LayoutView = current;
    for (const field of definition.fields) {
        const native = normalized.Fields.find((f) => f.FieldID === field.FieldID);
        requireValue(native, 'DataReportNativeChildMismatch', 'Fields');
        const rules = JSON.parse(text(native.Rules, 'Fields/Rules'));
        if (!same(rules, field.Rules)) {
            const row = priorCandidate.matrix.find((m) => m.targetFieldId === field.FieldID), source = priorCandidate.source.fields.find((f) => f.FieldID === row?.sourceFieldId);
            requireValue(field.FieldType === 'Decimal' &&
                same(field.Rules, {}) &&
                source?.FieldType === 'Decimal' &&
                same(rules, JSON.parse(source.Rules)) &&
                same(rules, { displayThousandths: '0', 'rounded-to': '0' }), 'DataReportNativeBaselineExtensionUnconfirmed', 'Fields/Rules');
            field.Rules = rules;
        }
    }
    bindDataReportNativeBaseline(definition, normalized, schema, true);
    return definition;
}
