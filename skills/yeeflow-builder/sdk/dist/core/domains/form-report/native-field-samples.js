import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
const recordName = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.FormReport.FormReportGetFieldSamplesTool';
export const nativeFormReportFieldSampleMappingJsonType = { kind: 'object', name: `${recordName}+Mapping`, constructorParameters: true,
    members: [{ name: 'Type', type: { kind: 'string' } }, { name: 'LType', type: { kind: 'string' } }] };
export const nativeFormReportFieldSampleMappingsJsonType = { kind: 'array', element: nativeFormReportFieldSampleMappingJsonType, clrArray: true };
export const nativeFormReportFieldSampleEntryJsonType = { kind: 'object', name: `${recordName}+Entry`, constructorParameters: true,
    members: [...nativeFormReportFieldSampleMappingJsonType.members, { name: 'File', type: { kind: 'string' } }, { name: 'Description', type: { kind: 'string' } }] };
export const nativeFormReportFieldSampleIndexJsonType = { kind: 'object', name: `${recordName}+Index`, constructorParameters: true,
    members: [{ name: 'Mappings', type: { kind: 'array', element: nativeFormReportFieldSampleEntryJsonType } }] };
function hasEmptyPair(mapping) {
    return mapping === null || mapping.Type === null || isBuilderWhitespace(mapping.Type) || mapping.LType === null || isBuilderWhitespace(mapping.LType);
}
/** Original Mapping record / value tuple equality uses both ordinal strings, without delimiter collisions. */
function uniquePairs(mappings) {
    const seen = new Map();
    for (const mapping of mappings) {
        if (mapping === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        const values = seen.get(mapping.Type);
        if (values?.has(mapping.LType))
            return false;
        if (values === undefined)
            seen.set(mapping.Type, new Set([mapping.LType]));
        else
            values.add(mapping.LType);
    }
    return true;
}
export function validCompleteNativeFormReportFieldSampleMappings(mappings) {
    return mappings !== null && mappings.length <= 48 && !mappings.some(hasEmptyPair) && uniquePairs(mappings);
}
/** Original JsonSerializerDefaults.Web Index codec and all index validation, without a hand-built parser. */
export function readCompleteNativeFormReportFieldSampleIndex(content) {
    const index = deserializeNativeJson(content, nativeFormReportFieldSampleIndexJsonType, 'web');
    if (index === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'Invalid Form Report field sample index.');
    const mappings = index.Mappings;
    if (mappings === null || mappings.some(entry => hasEmptyPair(entry) || entry.File === null || isBuilderWhitespace(entry.File)
        || /[\\/:]/.test(entry.File) || !entry.File.endsWith('.json')) || !uniquePairs(mappings))
        throw new NativeChildRuntimeError('InvalidDataException', 'The Form Report sample index requires unique mappings and local JSON filenames.');
    return mappings;
}
