import { NativeJsonElement } from './native-json-element.js';
import { NativeJsonDictionary, NativeJsonSerializerError } from './native-json-serializer.js';
import { nativeDataListInfoDefinitionJsonType } from './domains/list/native-info-definition.js';
import { nativeDataListFieldDefinitionJsonType } from './domains/list/native-field-definition.js';
import { nativeDataListLayoutDefinitionJsonType } from './domains/list/native-layout-definition.js';
const element = { kind: 'json-element' }, nullableElement = { kind: 'json-element', nullable: true };
const string = { kind: 'string' }, integer = { kind: 'int32' }, boolean = { kind: 'boolean' };
const longString = { kind: 'int64', longString: true };
const array = (element) => ({ kind: 'array', collection: 'System.Collections.Generic.List`1', element });
const extensions = () => new NativeJsonDictionary(element);
const type = (name, members) => ({
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.' + name, constructorParameters: false,
    extensionData: 'AdditionalProperties', extensionDataDefault: extensions(), members,
});
/** Whole mutable Source package, including the original portal-user Data List package. */
export class NativeAppBuilderPortalInfo {
    AdditionalProperties = extensions();
    Portal = null;
    PortalUser = null;
}
export class NativeListBasePackageInfo {
    AdditionalProperties = extensions();
    List = null;
    Fields = [];
    Layouts = [];
    Forms = [];
}
export class NativeAppPortalInfo {
    AdditionalProperties = extensions();
    ID = null;
    Type = 0;
    Name = '';
    IconUrl = '';
    LogoUrl = '';
    Settings = new NativeJsonElement();
    Flag = 0;
    Status = 0;
    DefaultGroupId = 0n;
    Domain = '';
    Groups = [];
    Resources = [];
    Perms = [];
    LoginAuths = [];
}
export class NativeAppPortalResourceInfo {
    AdditionalProperties = extensions();
    Category = '';
    Type = '';
    Title = '';
    Content = new NativeJsonElement();
    Ext = null;
    Version = 0;
}
export const NativeExternalUserType = { Email: 0n, Google: 1n, Facebook: 2n, EmailCode: 5n, Microsoft: 6n, OIDC: 7n, SAML: 8n };
export const NativeServicePortalPermissionBits = {
    Empty: 0n, Read: 1n, Write: 2n, Manage: 4n, Create: 8n, Edit: 16n, Remove: 32n, Export: 64n, Import: 128n,
    PortalAll: 1n | 8n | 16n | 32n | 128n | 64n,
};
function enumeration(name, flags, fields) {
    return { kind: 'clr-enum', name: 'Akmii.AIBuilder.Engine.Context.' + name, enumName: name, underlying: 'int32', flags,
        fields: Object.entries(fields).map(([name, value]) => ({ name, value })), converter: { allowStrings: false, allowNumbers: true, namingPolicy: 'none' } };
}
export const nativeExternalUserTypeJsonType = enumeration('ExternalUserType', false, NativeExternalUserType);
export const nativeServicePortalPermissionBitsJsonType = enumeration('ServicePortalPermissionBits', true, NativeServicePortalPermissionBits);
export class NativeAppPortalLoginAuthInfo {
    AdditionalProperties = extensions();
    ID = 0n;
    Type = NativeExternalUserType.Email;
    Name = '';
    DisplayName = '';
    Description = '';
    Status = 0;
    IsVisible = false;
    SortOrder = 0;
    Config = null;
}
export class NativeListGroupInfo {
    AdditionalProperties = extensions();
    ID = 0n;
    Name = '';
    Code = '';
    Description = null;
}
export class NativeAppPortalPermInfo {
    ID = 0n;
    ItemType = 0;
    ItemID = '';
    PermType = 0;
    PermObjID = '';
    Perm = 0;
    Ext = null;
    AdditionalProperties = extensions();
}
/** Original sealed derived class has no additional declared fields. */
export class NativeServicePortalDefinition extends NativeAppBuilderPortalInfo {
}
export const nativeListBasePackageInfoJsonType = type('ListBasePackageInfo', [
    { name: 'List', type: nativeDataListInfoDefinitionJsonType, ignore: 'never' },
    { name: 'Fields', type: array(nativeDataListFieldDefinitionJsonType), defaultValue: [] },
    { name: 'Layouts', type: array(nativeDataListLayoutDefinitionJsonType), defaultValue: [] },
    { name: 'Forms', type: array(nativeDataListLayoutDefinitionJsonType), defaultValue: [] },
]);
export const nativeAppPortalResourceInfoJsonType = type('AppPortalResourceInfo', [
    { name: 'Category', type: string, defaultValue: '' }, { name: 'Type', type: string, defaultValue: '' },
    { name: 'Title', type: string, defaultValue: '' }, { name: 'Content', type: element },
    { name: 'Ext', type: string, ignore: 'null' }, { name: 'Version', type: integer },
]);
export const nativeAppPortalLoginAuthInfoJsonType = type('AppPortalLoginAuthInfo', [
    { name: 'ID', type: longString }, { name: 'Type', type: nativeExternalUserTypeJsonType },
    { name: 'Name', type: string, defaultValue: '' }, { name: 'DisplayName', type: string, defaultValue: '' },
    { name: 'Description', type: string, defaultValue: '' }, { name: 'Status', type: integer },
    { name: 'IsVisible', type: boolean }, { name: 'SortOrder', type: integer }, { name: 'Config', type: nullableElement, ignore: 'null' },
]);
export const nativeListGroupInfoJsonType = type('ListGroupInfo', [
    { name: 'ID', type: longString }, { name: 'Name', type: string, defaultValue: '' },
    { name: 'Code', type: string, defaultValue: '' }, { name: 'Description', type: string, ignore: 'null' },
]);
export const nativeAppPortalPermInfoJsonType = type('AppPortalPermInfo', [
    { name: 'ID', type: longString, ignore: 'default' }, { name: 'ItemType', type: integer },
    { name: 'ItemID', type: string, defaultValue: '' }, { name: 'PermType', type: integer },
    { name: 'PermObjID', type: string, defaultValue: '' }, { name: 'Perm', type: integer }, { name: 'Ext', type: nullableElement },
]);
export const nativeAppPortalInfoJsonType = type('AppPortalInfo', [
    { name: 'ID', type: string, ignore: 'null' }, { name: 'Type', type: integer },
    { name: 'Name', type: string, defaultValue: '' }, { name: 'IconUrl', type: string, defaultValue: '' },
    { name: 'LogoUrl', type: string, defaultValue: '' }, { name: 'Settings', type: element },
    { name: 'Flag', type: integer }, { name: 'Status', type: integer }, { name: 'DefaultGroupId', type: longString },
    { name: 'Domain', type: string, defaultValue: '' },
    { name: 'Groups', type: array(nativeListGroupInfoJsonType), defaultValue: [] },
    { name: 'Resources', type: array(nativeAppPortalResourceInfoJsonType), defaultValue: [] },
    { name: 'Perms', type: array(nativeAppPortalPermInfoJsonType), defaultValue: [] },
    { name: 'LoginAuths', type: array(nativeAppPortalLoginAuthInfoJsonType), defaultValue: [] },
]);
/** Declared base type used by the converter; derived converter dispatch is a separate actual CLR binding. */
export const nativeAppBuilderPortalInfoJsonType = type('AppBuilderPortalInfo', [
    { name: 'Portal', jsonName: 'Portal', type: nativeAppPortalInfoJsonType },
    { name: 'PortalUser', jsonName: 'PortalUser', type: nativeListBasePackageInfoJsonType },
]);
export const nativeServicePortalJsonTypes = {
    AppBuilderPortalInfo: nativeAppBuilderPortalInfoJsonType, ListBasePackageInfo: nativeListBasePackageInfoJsonType,
    AppPortalInfo: nativeAppPortalInfoJsonType, AppPortalResourceInfo: nativeAppPortalResourceInfoJsonType,
    AppPortalLoginAuthInfo: nativeAppPortalLoginAuthInfoJsonType, ListGroupInfo: nativeListGroupInfoJsonType,
    AppPortalPermInfo: nativeAppPortalPermInfoJsonType, ExternalUserType: nativeExternalUserTypeJsonType,
    ServicePortalPermissionBits: nativeServicePortalPermissionBitsJsonType,
};
/** Every original DescriptionAttribute; schema reflection consumes these from the sole owning metadata. */
export const nativeServicePortalDescriptions = {
    AppBuilderPortalInfo: { Portal: 'Service portal definition and settings.', PortalUser: 'Portal user list definition, fields, and layouts.' },
    ListBasePackageInfo: { List: 'List definition and settings.', Fields: 'Field definitions belonging to the list.',
        Layouts: 'Layout definitions belonging to the list.', Forms: 'Record forms; add/edit/view bindings are stored in List.LayoutView.' },
    AppPortalInfo: { Type: 'Portal type: 1 = Public, 2 = Private' },
    AppPortalLoginAuthInfo: { ID: 'ID generated using the Snowflake algorithm.' },
};
/** All three original converter methods, including the explicit PreserveNulls override. */
export class NativeServicePortalDefinitionConverter {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    PreserveNulls(options) {
        const copy = this.Primitives.CloneSerializerOptions(options);
        this.Primitives.SetDefaultIgnoreConditionNever(copy);
        return copy;
    }
    Read(reader, _typeToConvert, options) {
        const packageInfo = this.Primitives.DeserializeAppBuilderPortalInfo(reader, this.PreserveNulls(options));
        if (packageInfo === null)
            throw new NativeJsonSerializerError('JsonException', 'Service Portal package is required.', null, null, null);
        const definition = new NativeServicePortalDefinition();
        definition.Portal = packageInfo.Portal;
        definition.PortalUser = packageInfo.PortalUser;
        definition.AdditionalProperties = packageInfo.AdditionalProperties;
        return definition;
    }
    Write(writer, value, options) {
        this.Primitives.SerializeAppBuilderPortalInfo(writer, value, this.PreserveNulls(options));
    }
}
