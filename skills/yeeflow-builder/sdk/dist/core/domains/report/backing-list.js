import { int64 } from '../../../contracts/values.js';
import { nextFieldIndex } from '../../field-index.js';
import { dataReportControlType } from '../data-report/graph.js';
import { formReportBackingRules } from '../form-report/settings.js';
import { DataReportValidationError } from '../data-report/errors.js';
export function createReportListInfo(reportId, name, description, reportType, allowViewDetails = true, existing) {
    return existing ? { ...structuredClone(existing), Title: name.trim(), Description: description.trim(), IsVerRecord: false, HasComment: false, IsItemPerm: true }
        : { ListID: reportId, Title: name.trim(), Description: description.trim(), Status: 1, Flags: 1, Type: reportType,
            LayoutView: { isViewDetail: allowViewDetails, isExport: true }, IsVerRecord: false, HasComment: false, IsItemPerm: true };
}
export function createReportTitle(nextId, internalName, displayName, rules) {
    return { Type: 'input', DisplayName: displayName, FieldID: int64(nextId()), FieldName: 'Title', FieldType: 'Text', FieldIndex: 0,
        InternalName: internalName, IsFilter: false, IsSystem: true, IsUnique: false, Status: 1, Rules: structuredClone(rules ?? {}) };
}
/** Native identities and all old omitted columns remain reserved during allocation. */
export function createReportBackingFields(nextId, title, outputs, existingFields) {
    const created = [structuredClone(title)];
    for (const output of outputs) {
        if (output.internalName === title.InternalName) {
            created[0] = { ...created[0], Type: output.type, DisplayName: output.displayName, Rules: structuredClone(output.rules ?? {}) };
            continue;
        }
        const existing = existingFields?.find(f => f.InternalName === output.internalName);
        if (existing) {
            created.push({ ...structuredClone(existing), Type: output.type, DisplayName: output.displayName, FieldType: output.fieldType,
                IsFilter: false, IsSystem: false, IsUnique: false, Status: 1, Rules: structuredClone(output.rules ?? {}) });
            continue;
        }
        const allocated = [...created, ...(existingFields ?? [])].filter((field, i, all) => all.findIndex(f => f.FieldID === field.FieldID) === i);
        created.push(allocateReportBackingField(nextId, output, allocated));
    }
    return created;
}
export function allocateReportBackingField(nextId, output, allocated) {
    const index = nextFieldIndex(allocated, output.fieldType);
    return { Type: output.type, DisplayName: output.displayName, FieldID: int64(nextId()), FieldName: output.fieldType + index,
        FieldType: output.fieldType, FieldIndex: index, InternalName: output.internalName, IsFilter: false, IsSystem: false,
        IsUnique: false, Status: 1, Rules: structuredClone(output.rules ?? {}) };
}
export function reportStorageType(type, dataReport = true) {
    return ['input_number', 'currency', 'percent'].includes(type) ? 'Decimal'
        : ['datepicker', 'time', ...(dataReport ? ['datetime'] : [])].includes(type) ? 'Datetime'
            : ['switch', ...(dataReport ? ['boolean'] : [])].includes(type) ? 'Bit' : type === 'metadata' ? 'Bigint' : 'Text';
}
export function createCompleteFormReportFields(nextId, settings, existingFields) {
    const requestTitle = settings.Fields.find(f => f.Key === 'RequestTitle'), existingTitle = existingFields?.find(f => f.FieldName === 'Title');
    const title = existingTitle ? { ...structuredClone(existingTitle), DisplayName: requestTitle?.Label ?? existingTitle.DisplayName,
        Rules: requestTitle ? formReportBackingRules(requestTitle) : existingTitle.Rules }
        : createReportTitle(nextId, 'RequestTitle', requestTitle?.Label ?? 'Request title', requestTitle ? formReportBackingRules(requestTitle) : {});
    return createReportBackingFields(nextId, title, settings.Fields.filter(f => f.Key !== 'RequestTitle').map(f => ({
        internalName: f.Key, displayName: f.Label, type: f.L_Type, fieldType: reportStorageType(f.L_Type, false), rules: formReportBackingRules(f, f.L_Type)
    })), existingFields);
}
function dataReportRules(controlType, rules) {
    if (!rules || typeof rules !== 'object' || Array.isArray(rules))
        return {};
    const normalized = structuredClone(rules);
    if (controlType === 'datepicker' && Object.hasOwn(normalized, 'showTime')) {
        normalized.showtime = normalized.showTime;
        delete normalized.showTime;
    }
    return normalized;
}
export function createCompleteDataReportFields(nextId, outputFields, existingFields) {
    const existingTitle = existingFields?.find(f => f.FieldName === 'Title');
    const titleOutput = existingTitle ? outputFields.find(f => f.id === existingTitle.InternalName) : outputFields.find(f => dataReportControlType(f) === 'input');
    const title = existingTitle ?? createReportTitle(nextId, titleOutput?.id ?? 'RequestTitle', titleOutput?.name ?? 'Request title', titleOutput ? dataReportRules('input', titleOutput.rules) : {});
    const created = createReportBackingFields(nextId, title, outputFields.map(output => ({ internalName: output.id, displayName: output.name,
        type: dataReportControlType(output), fieldType: reportStorageType(dataReportControlType(output)), rules: dataReportRules(dataReportControlType(output), output.rules) })), existingFields);
    return titleOutput ? outputFields.map(output => created.find(f => f.InternalName === output.id)) : created;
}
/** Combined with the Catalog field Schema validator before any candidate can reach a save boundary. */
export function validateCompleteDataReportBackingFields(fields, output, isCreate) {
    const fail = (message) => { throw new DataReportValidationError(message); };
    const titles = fields.filter(f => f.FieldName === 'Title');
    if (titles.length > 1)
        fail('Sequence contains more than one matching element');
    const title = titles[0];
    if (!title)
        return fail('Data Report backing fields must include Title.');
    const expected = [...output.map(f => f.id), ...(title.InternalName === 'RequestTitle' ? ['RequestTitle'] : [])].sort(), actual = fields.map(f => f.InternalName).sort();
    if (expected.length !== actual.length || expected.some((id, i) => id !== actual[i]))
        fail('Data Report output fields do not match the backing List fields.');
    if (!title.IsSystem || title.Type !== 'input' || title.FieldType !== 'Text')
        fail('Data Report Title must be a system single-line text field.');
    if (isCreate && title.InternalName !== (output.find(f => dataReportControlType(f) === 'input')?.id ?? 'RequestTitle'))
        fail('Data Report Title must bind to the first single-line output, or remain separate when none exists.');
    const allocated = [{ FieldType: 'Text', FieldIndex: 0, IsSystem: true, FieldName: 'Title' }];
    for (const column of output) {
        const field = fields.find(f => f.InternalName === column.id), storage = reportStorageType(dataReportControlType(column));
        if (field.Type !== dataReportControlType(column) || field.FieldType !== storage || field.DisplayName !== column.name)
            fail(`Data Report backing field '${column.id}' has a different name or type from its graph output.`);
        if (!isCreate || field.FieldName === 'Title')
            continue;
        const index = nextFieldIndex(allocated, storage), name = storage + index;
        if (field.FieldName !== name || field.FieldIndex !== index || field.IsSystem)
            fail(`Data Report backing field '${column.id}' must bind to '${name}' in graph output order.`);
        allocated.push({ FieldType: storage, FieldIndex: index, IsSystem: false, FieldName: name });
    }
}
