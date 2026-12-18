export const createNativeAppGroupDefinition = (values = {}) => ({ ID: 0n, Code: null, Name: '', Description: null, ...values });
export const createNativeAppMetadataCategoryDefinition = (values = {}) => ({ CategoryID: 0n, Name: '', Code: null, Description: null, Ext: null, Status: 0, Metadatas: [], ...values });
export const createNativeAppMetadataItemDefinition = (values = {}) => ({ ID: 0n, ParentID: 0n, Name: '', Description: null, Code: null, Ext: null, Status: 0, Order: 0, ...values });
export const createNativeAppTagCategoryDefinition = (values = {}) => ({ ID: 0n, Name: '', Description: null, Ext: null, Status: 0, Tags: [], ...values });
export const createNativeAppTagDefinition = (values = {}) => ({ TagID: 0n, TagName: '', Ext: null, Status: 0, TargetTagIDs: [], ...values });
const text = { kind: 'string' }, long = { kind: 'int64', longString: true }, integer = { kind: 'int32' }, element = { kind: 'json-element', nullable: true };
const record = (name, members) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.' + name, members });
export const nativeAppGroupDefinitionJsonType = record('AppGroupDefinition', [
    { name: 'ID', type: long }, { name: 'Code', type: text }, { name: 'Name', type: text, defaultValue: '' }, { name: 'Description', type: text },
]);
export const nativeAppMetadataItemDefinitionJsonType = record('AppMetadataItemDefinition', [
    { name: 'ID', type: long }, { name: 'ParentID', type: long }, { name: 'Name', type: text, defaultValue: '' },
    { name: 'Description', type: text }, { name: 'Code', type: text }, { name: 'Ext', type: text }, { name: 'Status', type: integer }, { name: 'Order', type: integer },
]);
export const nativeAppMetadataCategoryDefinitionJsonType = record('AppMetadataCategoryDefinition', [
    { name: 'CategoryID', type: long }, { name: 'Name', type: text, defaultValue: '' }, { name: 'Code', type: text }, { name: 'Description', type: text },
    { name: 'Ext', type: text }, { name: 'Status', type: integer }, { name: 'Metadatas', type: { kind: 'array', element: nativeAppMetadataItemDefinitionJsonType }, defaultValue: [] },
]);
export const nativeAppTagDefinitionJsonType = record('AppTagDefinition', [
    { name: 'TagID', type: long }, { name: 'TagName', type: text, defaultValue: '' }, { name: 'Ext', type: element }, { name: 'Status', type: integer },
    { name: 'TargetTagIDs', type: { kind: 'array', element: { kind: 'int64' } }, defaultValue: [], numberHandling: 3 },
]);
export const nativeAppTagCategoryDefinitionJsonType = record('AppTagCategoryDefinition', [
    { name: 'ID', type: long }, { name: 'Name', type: text, defaultValue: '' }, { name: 'Description', type: text }, { name: 'Ext', type: element },
    { name: 'Status', type: integer }, { name: 'Tags', type: { kind: 'array', element: nativeAppTagDefinitionJsonType }, defaultValue: [] },
]);
