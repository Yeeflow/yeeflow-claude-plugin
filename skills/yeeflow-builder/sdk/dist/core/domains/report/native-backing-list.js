import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { getNextNativeDataListFieldIndex, createNativeDataListFieldName } from '../list/native-field-identity.js';
import { normalizeNativeDataListFieldRules } from '../../data-list-metadata-json.js';
const presentation = { kind: 'object', name: 'ReportBackingListBuilder.LayoutView', members: [
        { name: 'isViewDetail', type: { kind: 'boolean' } }, { name: 'isExport', type: { kind: 'boolean' } },
    ] };
export function createCompleteNativeReportAttr(allowViewDetails, allowExport) {
    return serializeNativeJson({ isViewDetail: allowViewDetails, isExport: allowExport }, presentation, 'default');
}
export class NativeReportNullReferenceError extends Error {
    exceptionType = 'NullReferenceException';
    constructor() { super('Object reference not set to an instance of an object.'); }
}
function trim(value) {
    if (value === null)
        throw new NativeReportNullReferenceError();
    return trimBuilderWhitespace(value);
}
/** Complete CreateListInfo, preserving reference members in the original record-with update. */
export function createCompleteNativeReportListInfo(reportId, name, description, reportType, allowViewDetails = true, existing = null) {
    if (existing !== null)
        return { ...existing, Title: trim(name), Description: trim(description), IsVerRecord: false, HasComment: false, IsItemPerm: true };
    return { AdditionalProperties: new Map(), IsBreakInherit: null, ListId: reportId, Title: trim(name), Description: trim(description),
        Status: 1, Flags: 1, Type: reportType, LayoutView: new NativeJsonElement(createCompleteNativeReportAttr(allowViewDetails, true)),
        IsVerRecord: false, HasComment: false, IsItemPerm: true };
}
export function createCompleteNativeReportTitle(nextId, internalName, displayName, rules) {
    return { AdditionalProperties: new Map(), Type: 'input', DisplayName: displayName, FieldId: nextId(), FieldName: 'Title', FieldType: 'Text', FieldIndex: 0,
        InternalName: internalName, IsFilter: false, IsSystem: true, IsUnique: false, Status: 1, Rules: normalizeNativeDataListFieldRules(rules), DefaultValue: null };
}
/** Complete CreateFields. outputFields remains lazy, so Rules failures and ID allocation occur at the original points.
 * The allocator/name functions bind the shared DataListFieldIdentity implementations with the original FieldIdentity values.
 */
export function createCompleteNativeReportBackingFields(nextId, title, outputFields, existingFields, getNextFieldIndex = getNextNativeDataListFieldIndex, createFieldName = createNativeDataListFieldName) {
    const created = [title];
    for (const output of outputFields) {
        if (output.InternalName === title.InternalName) {
            created[0] = { ...created[0], Type: output.Type, DisplayName: output.DisplayName, Rules: normalizeNativeDataListFieldRules(output.Rules) };
            continue;
        }
        const existing = existingFields?.find(field => {
            if (field === null)
                throw new NativeReportNullReferenceError();
            return field.InternalName === output.InternalName;
        });
        if (existing) {
            created.push({ ...existing, Type: output.Type, DisplayName: output.DisplayName, FieldType: output.FieldType,
                IsFilter: false, IsSystem: false, IsUnique: false, Status: 1, Rules: normalizeNativeDataListFieldRules(output.Rules) });
            continue;
        }
        function* identities() {
            const seen = new Set();
            for (const field of [...created, ...(existingFields ?? [])]) {
                if (field === null)
                    throw new NativeReportNullReferenceError();
                if (seen.has(field.FieldId))
                    continue;
                seen.add(field.FieldId);
                yield { FieldType: field.FieldType, FieldIndex: field.FieldIndex, IsSystem: field.IsSystem, FieldName: field.FieldName };
            }
        }
        const fieldIndex = getNextFieldIndex(identities(), output.FieldType);
        created.push({ AdditionalProperties: new Map(), Type: output.Type, DisplayName: output.DisplayName, FieldId: nextId(),
            FieldName: createFieldName(output.FieldType, fieldIndex), FieldType: output.FieldType, FieldIndex: fieldIndex,
            InternalName: output.InternalName, IsFilter: false, IsSystem: false, IsUnique: false, Status: 1, Rules: normalizeNativeDataListFieldRules(output.Rules), DefaultValue: null });
    }
    return created;
}
