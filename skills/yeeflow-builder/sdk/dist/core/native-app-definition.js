const string = { kind: 'string' }, integer = { kind: 'int32' };
const longString = { kind: 'int64', longString: true }, element = { kind: 'json-element', nullable: true };
const record = (name, members) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.' + name, members });
export const nativeAppPermissionDefinitionJsonType = record('AppPermissionDefinition', [
    { name: 'Perm', type: integer }, { name: 'PermType', type: integer }, { name: 'PermObjID', type: longString },
]);
export const nativeAppThemeDefinitionJsonType = record('AppThemeDefinition', [
    { name: 'ID', type: string, required: true }, { name: 'Type', type: integer }, { name: 'Name', type: string, required: true },
    { name: 'Description', type: string }, { name: 'Config', type: element }, { name: 'Ext', type: element },
]);
export const nativeAppDefinitionJsonType = record('AppDefinition', [
    { name: 'ID', type: longString }, { name: 'Title', type: string, required: true },
    { name: 'Description', type: string }, { name: 'IconUrl', type: string }, { name: 'WorkspaceID', type: string }, { name: 'LayoutView', type: element },
    { name: 'Perms', type: { kind: 'array', element: nativeAppPermissionDefinitionJsonType }, defaultValue: [] },
    { name: 'Themes', type: { kind: 'array', element: nativeAppThemeDefinitionJsonType }, defaultValue: [] },
]);
export const nativeAppConnectionDefinitionJsonType = record('AppConnectionDefinition', [
    { name: 'ID', type: longString }, { name: 'Type', type: integer }, { name: 'Name', type: string, defaultValue: '' },
    { name: 'Description', type: string }, { name: 'Config', type: element }, { name: 'Status', type: integer }, { name: 'UserConnectionID', type: string },
]);
