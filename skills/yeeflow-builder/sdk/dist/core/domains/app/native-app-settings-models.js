import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDictionary } from '../../native-json-serializer.js';
import { nativePermissionJsonTypes } from '../../permission-json.js';
import { nativeAppMenuNodeJsonType } from './native-menus-models.js';
export const createNativeAppAppearanceDefinition = (values = {}) => ({
    GlobalColors: null,
    GlobalFonts: null,
    CustomColors: null,
    CustomFonts: null,
    Appearance: null,
    NavigatorMenu: null,
    ...values,
});
export const createNativeAppSystemColors = (values = {}) => ({
    Accent: null,
    Text: null,
    Background: null,
    ...values,
});
export const createNativeAppSystemFonts = (values = {}) => ({
    Text: null,
    Primary: null,
    Secondary: null,
    Accent: null,
    ...values,
});
export const createNativeAppCustomColor = (values = {}) => ({
    Id: '',
    Label: '',
    Value: '',
    ...values,
});
export const createNativeAppCustomFont = (values = {}) => ({
    Id: '',
    Label: '',
    Value: null,
    ...values,
});
export const createNativeAppAppearanceTypography = (values = {}) => ({
    Size: null,
    Sizeu: null,
    Lh: null,
    Lhu: null,
    Ls: null,
    Lsu: null,
    Fam: null,
    Wei: null,
    Tf: null,
    Sty: null,
    Dec: null,
    ...values,
});
export const createNativeAppHeaderAppearance = (values = {}) => ({
    Height: null,
    HideIcon: null,
    HideTitle: null,
    Ty: null,
    Color: null,
    Bgc: null,
    Border: null,
    ...values,
});
export const createNativeAppNavigationAppearance = (values = {}) => ({
    Position: null,
    Color: null,
    Bgc: null,
    Border: null,
    Hover: null,
    Active: null,
    ...values,
});
export const createNativeAppNavigationItemAppearance = (values = {}) => ({
    Color: null,
    BgColor: null,
    Border: null,
    ...values,
});
export const createNativeAppAppearanceRadius = (values = {}) => ({
    Radius: null,
    RadiusUnit: null,
    ...values,
});
export const createNativeAppAppearanceBorder = (values = {}) => ({
    ...createNativeAppAppearanceRadius(),
    Type: null,
    Width: null,
    Widthu: null,
    Color: null,
    ...values,
});
export const createNativeAppHeaderBorder = (values = {}) => ({
    ...createNativeAppAppearanceBorder(),
    BoxShadow: null,
    ...values,
});
export const createNativeAppAppearanceShadow = (values = {}) => ({
    Color: null,
    X: null,
    Y: null,
    Blur: null,
    Spread: null,
    Position: null,
    ...values,
});
export const createNativeAppLayoutDefinition = (values = {}) => ({
    CustomCss: null,
    Sort: null,
    SortVer: null,
    Closeautoadd: null,
    Attrs: new NativeJsonDictionary({ kind: 'json-element' }),
    OtherProperties: new NativeJsonDictionary({ kind: 'json-element' }),
    ...values,
});
export const createNativeAppStylesDefinition = (values = {}) => ({
    ControlDefaultId: null,
    Primary: createNativeAppGlobalColor(),
    Secondary: createNativeAppGlobalColor(),
    Neutral: createNativeAppGlobalColor(),
    Typography: createNativeAppGlobalTypography(),
    ...values,
});
export const createNativeAppGlobalColor = (values = {}) => ({
    Value: '',
    ValueStop: null,
    Hue: null,
    Lightmodel: "Luminance",
    ...values,
});
export const createNativeAppGlobalTypography = (values = {}) => ({
    Fontfamily: null,
    Basevalue: 0,
    Scale: '',
    Lineheight: 0,
    Fontweight: null,
    ...values,
});
export const createNativeAppInfoChanges = (values = {}) => ({
    Title: null,
    Description: null,
    IconUrl: null,
    ...values,
});
export const createNativeAppLayoutChanges = (values = {}) => ({
    Attrs: null,
    Sort: null,
    SortVer: null,
    Closeautoadd: null,
    CustomCss: null,
    DefaultLabels: null,
    ReorderMenus: null,
    RemoveEmptyMenuGroupIds: null,
    ...values,
});
export const createNativeAppStylesChanges = (values = {}) => ({
    Primary: null,
    Secondary: null,
    Neutral: null,
    Typography: null,
    ControlDefaultId: null,
    ...values,
});
export const createNativeAppGlobalColorChange = (values = {}) => ({
    Value: null,
    ValueStop: new NativeJsonElement(),
    Hue: null,
    Lightmodel: null,
    ...values,
});
export const createNativeAppGlobalTypographyChange = (values = {}) => ({
    Fontfamily: null,
    Basevalue: null,
    Scale: null,
    Lineheight: null,
    Fontweight: null,
    ...values,
});
export const createNativeAppPermissionsChanges = (values = {}) => ({
    Manage: null,
    Write: null,
    Read: null,
    ...values,
});
export class NativeAppAppearanceDefaultLabels {
    Color1;
    Color2;
    Font1;
    Font2;
    constructor(Color1, Color2, Font1, Font2) {
        this.Color1 = Color1;
        this.Color2 = Color2;
        this.Font1 = Font1;
        this.Font2 = Font2;
    }
}
export const nativeAppAppearanceDefinitionJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppAppearanceDefinition', members: [] };
export const nativeAppSystemColorsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppSystemColors', members: [] };
export const nativeAppSystemFontsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppSystemFonts', members: [] };
export const nativeAppCustomColorJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppCustomColor', members: [] };
export const nativeAppCustomFontJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppCustomFont', members: [] };
export const nativeAppAppearanceTypographyJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppAppearanceTypography', members: [] };
export const nativeAppHeaderAppearanceJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppHeaderAppearance', members: [] };
export const nativeAppNavigationAppearanceJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppNavigationAppearance', members: [] };
export const nativeAppNavigationItemAppearanceJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppNavigationItemAppearance', members: [] };
export const nativeAppAppearanceRadiusJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppAppearanceRadius', members: [] };
export const nativeAppAppearanceBorderJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppAppearanceBorder', members: [] };
export const nativeAppHeaderBorderJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppHeaderBorder', members: [] };
export const nativeAppAppearanceShadowJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppAppearanceShadow', members: [] };
export const nativeAppLayoutDefinitionJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppLayoutDefinition', members: [] };
export const nativeAppStylesDefinitionJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppStylesDefinition', members: [] };
export const nativeAppGlobalColorJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppGlobalColor', members: [] };
export const nativeAppGlobalTypographyJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppGlobalTypography', members: [] };
export const nativeAppInfoChangesJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppInfoChanges', members: [], disallow: true };
export const nativeAppLayoutChangesJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppLayoutChanges', members: [], disallow: true };
export const nativeAppStylesChangesJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppStylesChanges', members: [], disallow: true };
export const nativeAppGlobalColorChangeJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppGlobalColorChange', members: [], disallow: true };
export const nativeAppGlobalTypographyChangeJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppGlobalTypographyChange', members: [], disallow: true };
export const nativeAppPermissionsChangesJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppPermissionsChanges', members: [], disallow: true };
export const nativeAppAppearanceDefaultLabelsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppAppearanceDefaultLabels', members: [], disallow: true, constructorParameters: true };
Object.assign(nativeAppAppearanceDefinitionJsonType, { members: [
        { name: 'GlobalColors', type: nativeAppSystemColorsJsonType, jsonName: 'GlobalColors', ignore: 'null' },
        { name: 'GlobalFonts', type: nativeAppSystemFontsJsonType, jsonName: 'GlobalFonts', ignore: 'null' },
        { name: 'CustomColors', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeAppCustomColorJsonType }, jsonName: 'CustomColors', ignore: 'null' },
        { name: 'CustomFonts', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeAppCustomFontJsonType }, jsonName: 'CustomFonts', ignore: 'null' },
        { name: 'Appearance', type: nativeAppHeaderAppearanceJsonType, jsonName: 'appearance', ignore: 'null' },
        { name: 'NavigatorMenu', type: nativeAppNavigationAppearanceJsonType, jsonName: 'navigator-menu', ignore: 'null' },
    ] });
Object.assign(nativeAppSystemColorsJsonType, { members: [
        { name: 'Accent', type: { kind: 'string' }, jsonName: 'accent', ignore: 'null' },
        { name: 'Text', type: { kind: 'string' }, jsonName: 'text', ignore: 'null' },
        { name: 'Background', type: { kind: 'string' }, jsonName: 'background', ignore: 'null' },
    ] });
Object.assign(nativeAppSystemFontsJsonType, { members: [
        { name: 'Text', type: nativeAppAppearanceTypographyJsonType, jsonName: 'text', ignore: 'null' },
        { name: 'Primary', type: nativeAppAppearanceTypographyJsonType, jsonName: 'primary', ignore: 'null' },
        { name: 'Secondary', type: nativeAppAppearanceTypographyJsonType, jsonName: 'secondary', ignore: 'null' },
        { name: 'Accent', type: nativeAppAppearanceTypographyJsonType, jsonName: 'accent', ignore: 'null' },
    ] });
Object.assign(nativeAppCustomColorJsonType, { members: [
        { name: 'Id', type: { kind: 'string' }, jsonName: 'id', ignore: 'null', defaultValue: '' },
        { name: 'Label', type: { kind: 'string' }, jsonName: 'label', ignore: 'null', defaultValue: '' },
        { name: 'Value', type: { kind: 'string' }, jsonName: 'value', ignore: 'null', defaultValue: '' },
    ] });
Object.assign(nativeAppCustomFontJsonType, { members: [
        { name: 'Id', type: { kind: 'string' }, jsonName: 'id', ignore: 'null', defaultValue: '' },
        { name: 'Label', type: { kind: 'string' }, jsonName: 'label', ignore: 'null', defaultValue: '' },
        { name: 'Value', type: nativeAppAppearanceTypographyJsonType, jsonName: 'value', ignore: 'null' },
    ] });
Object.assign(nativeAppAppearanceTypographyJsonType, { members: [
        { name: 'Size', type: { kind: 'json-element', nullable: true }, jsonName: 'size', ignore: 'null' },
        { name: 'Sizeu', type: { kind: 'json-element', nullable: true }, jsonName: 'sizeu', ignore: 'null' },
        { name: 'Lh', type: { kind: 'json-element', nullable: true }, jsonName: 'lh', ignore: 'null' },
        { name: 'Lhu', type: { kind: 'json-element', nullable: true }, jsonName: 'lhu', ignore: 'null' },
        { name: 'Ls', type: { kind: 'json-element', nullable: true }, jsonName: 'ls', ignore: 'null' },
        { name: 'Lsu', type: { kind: 'json-element', nullable: true }, jsonName: 'lsu', ignore: 'null' },
        { name: 'Fam', type: { kind: 'string' }, jsonName: 'fam', ignore: 'null' },
        { name: 'Wei', type: { kind: 'string' }, jsonName: 'wei', ignore: 'null' },
        { name: 'Tf', type: { kind: 'string' }, jsonName: 'tf', ignore: 'null' },
        { name: 'Sty', type: { kind: 'string' }, jsonName: 'sty', ignore: 'null' },
        { name: 'Dec', type: { kind: 'string' }, jsonName: 'dec', ignore: 'null' },
    ] });
Object.assign(nativeAppHeaderAppearanceJsonType, { members: [
        { name: 'Height', type: { kind: 'double', nullable: true }, jsonName: 'height', ignore: 'null' },
        { name: 'HideIcon', type: { kind: 'boolean', nullable: true }, jsonName: 'hideIcon', ignore: 'null' },
        { name: 'HideTitle', type: { kind: 'boolean', nullable: true }, jsonName: 'hideTitle', ignore: 'null' },
        { name: 'Ty', type: { kind: 'json-element', nullable: true }, jsonName: 'ty', ignore: 'null' },
        { name: 'Color', type: { kind: 'string' }, jsonName: 'color', ignore: 'null' },
        { name: 'Bgc', type: { kind: 'string' }, jsonName: 'bgc', ignore: 'null' },
        { name: 'Border', type: nativeAppHeaderBorderJsonType, jsonName: 'border', ignore: 'null' },
    ] });
Object.assign(nativeAppNavigationAppearanceJsonType, { members: [
        { name: 'Position', type: { kind: 'string' }, jsonName: 'position', ignore: 'null' },
        { name: 'Color', type: { kind: 'string' }, jsonName: 'color', ignore: 'null' },
        { name: 'Bgc', type: { kind: 'string' }, jsonName: 'bgc', ignore: 'null' },
        { name: 'Border', type: nativeAppAppearanceBorderJsonType, jsonName: 'border', ignore: 'null' },
        { name: 'Hover', type: nativeAppNavigationItemAppearanceJsonType, jsonName: 'hover', ignore: 'null' },
        { name: 'Active', type: nativeAppNavigationItemAppearanceJsonType, jsonName: 'active', ignore: 'null' },
    ] });
Object.assign(nativeAppNavigationItemAppearanceJsonType, { members: [
        { name: 'Color', type: { kind: 'string' }, jsonName: 'color', ignore: 'null' },
        { name: 'BgColor', type: { kind: 'string' }, jsonName: 'bgColor', ignore: 'null' },
        { name: 'Border', type: nativeAppAppearanceRadiusJsonType, jsonName: 'border', ignore: 'null' },
    ] });
Object.assign(nativeAppAppearanceRadiusJsonType, { members: [
        { name: 'Radius', type: { kind: 'json-element', nullable: true }, jsonName: 'radius', ignore: 'null' },
        { name: 'RadiusUnit', type: { kind: 'json-element', nullable: true }, jsonName: 'radiusUnit', ignore: 'null' },
    ] });
Object.assign(nativeAppAppearanceBorderJsonType, { members: [
        ...nativeAppAppearanceRadiusJsonType.members,
        { name: 'Type', type: { kind: 'string' }, jsonName: 'type', ignore: 'null' },
        { name: 'Width', type: { kind: 'json-element', nullable: true }, jsonName: 'width', ignore: 'null' },
        { name: 'Widthu', type: { kind: 'json-element', nullable: true }, jsonName: 'widthu', ignore: 'null' },
        { name: 'Color', type: { kind: 'string' }, jsonName: 'color', ignore: 'null' },
    ] });
Object.assign(nativeAppHeaderBorderJsonType, { members: [
        ...nativeAppAppearanceBorderJsonType.members,
        { name: 'BoxShadow', type: nativeAppAppearanceShadowJsonType, jsonName: 'boxShadow' },
    ] });
Object.assign(nativeAppAppearanceShadowJsonType, { members: [
        { name: 'Color', type: { kind: 'string' }, jsonName: 'color', ignore: 'null' },
        { name: 'X', type: { kind: 'double', nullable: true }, jsonName: 'x', ignore: 'null' },
        { name: 'Y', type: { kind: 'double', nullable: true }, jsonName: 'y', ignore: 'null' },
        { name: 'Blur', type: { kind: 'double', nullable: true }, jsonName: 'blur', ignore: 'null' },
        { name: 'Spread', type: { kind: 'double', nullable: true }, jsonName: 'spread', ignore: 'null' },
        { name: 'Position', type: { kind: 'string' }, jsonName: 'position', ignore: 'null' },
    ] });
Object.assign(nativeAppLayoutDefinitionJsonType, { members: [
        { name: 'CustomCss', type: { kind: 'string' }, jsonName: 'customcss', ignore: 'null' },
        { name: 'Sort', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeAppMenuNodeJsonType }, jsonName: 'sort', ignore: 'null' },
        { name: 'SortVer', type: { kind: 'int32', nullable: true }, jsonName: 'sortVer', ignore: 'null' },
        { name: 'Closeautoadd', type: { kind: 'boolean', nullable: true }, jsonName: 'closeautoadd', ignore: 'null' },
        { name: 'Attrs', type: { kind: 'dictionary', collection: 'System.Collections.Generic.Dictionary`2', value: { kind: 'json-element' }, comparer: 'ordinal' }, jsonName: 'attrs', defaultValue: new NativeJsonDictionary({ kind: 'json-element' }) },
    ], extensionData: 'OtherProperties', extensionDataDefault: new NativeJsonDictionary({ kind: 'json-element' }) });
Object.assign(nativeAppStylesDefinitionJsonType, { members: [
        { name: 'ControlDefaultId', type: { kind: 'string' }, jsonName: 'controlDefaultId', ignore: 'null' },
        { name: 'Primary', type: nativeAppGlobalColorJsonType, jsonName: 'primary', defaultValue: createNativeAppGlobalColor() },
        { name: 'Secondary', type: nativeAppGlobalColorJsonType, jsonName: 'secondary', defaultValue: createNativeAppGlobalColor() },
        { name: 'Neutral', type: nativeAppGlobalColorJsonType, jsonName: 'neutral', defaultValue: createNativeAppGlobalColor() },
        { name: 'Typography', type: nativeAppGlobalTypographyJsonType, jsonName: 'typography', defaultValue: createNativeAppGlobalTypography() },
    ] });
Object.assign(nativeAppGlobalColorJsonType, { members: [
        { name: 'Value', type: { kind: 'string' }, jsonName: 'value', defaultValue: '' },
        { name: 'ValueStop', type: { kind: 'json-element', nullable: true }, jsonName: 'valueStop', ignore: 'null' },
        { name: 'Hue', type: { kind: 'double', nullable: true }, jsonName: 'hue', ignore: 'null' },
        { name: 'Lightmodel', type: { kind: 'string' }, jsonName: 'lightmodel', defaultValue: "Luminance" },
    ] });
Object.assign(nativeAppGlobalTypographyJsonType, { members: [
        { name: 'Fontfamily', type: { kind: 'string' }, jsonName: 'fontfamily', ignore: 'null' },
        { name: 'Basevalue', type: { kind: 'int32' }, jsonName: 'basevalue' },
        { name: 'Scale', type: { kind: 'string' }, jsonName: 'scale', defaultValue: '' },
        { name: 'Lineheight', type: { kind: 'double' }, jsonName: 'lineheight' },
        { name: 'Fontweight', type: { kind: 'string' }, jsonName: 'fontweight', ignore: 'null' },
    ] });
Object.assign(nativeAppInfoChangesJsonType, { members: [
        { name: 'Title', type: { kind: 'string' }, jsonName: 'Title', ignore: 'null' },
        { name: 'Description', type: { kind: 'string' }, jsonName: 'Description', ignore: 'null' },
        { name: 'IconUrl', type: { kind: 'string' }, jsonName: 'IconUrl', ignore: 'null' },
    ] });
Object.assign(nativeAppLayoutChangesJsonType, { members: [
        { name: 'Attrs', type: nativeAppAppearanceDefinitionJsonType, jsonName: 'attrs', ignore: 'null' },
        { name: 'Sort', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeAppMenuNodeJsonType }, jsonName: 'sort', ignore: 'null' },
        { name: 'SortVer', type: { kind: 'int32', nullable: true }, jsonName: 'sortVer', ignore: 'null' },
        { name: 'Closeautoadd', type: { kind: 'boolean', nullable: true }, jsonName: 'closeautoadd', ignore: 'null' },
        { name: 'CustomCss', type: { kind: 'string' }, jsonName: 'customcss', ignore: 'null' },
        { name: 'DefaultLabels', type: nativeAppAppearanceDefaultLabelsJsonType, jsonName: 'defaultLabels', ignore: 'null' },
        { name: 'ReorderMenus', type: { kind: 'boolean', nullable: true }, jsonName: 'reorderMenus', ignore: 'null' },
        { name: 'RemoveEmptyMenuGroupIds', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: { kind: 'string' } }, jsonName: 'removeEmptyMenuGroupIds', ignore: 'null' },
    ] });
Object.assign(nativeAppStylesChangesJsonType, { members: [
        { name: 'Primary', type: nativeAppGlobalColorChangeJsonType, jsonName: 'primary', ignore: 'null' },
        { name: 'Secondary', type: nativeAppGlobalColorChangeJsonType, jsonName: 'secondary', ignore: 'null' },
        { name: 'Neutral', type: nativeAppGlobalColorChangeJsonType, jsonName: 'neutral', ignore: 'null' },
        { name: 'Typography', type: nativeAppGlobalTypographyChangeJsonType, jsonName: 'typography', ignore: 'null' },
        { name: 'ControlDefaultId', type: { kind: 'string' }, jsonName: 'controlDefaultId', ignore: 'null' },
    ] });
Object.assign(nativeAppGlobalColorChangeJsonType, { members: [
        { name: 'Value', type: { kind: 'string' }, jsonName: 'value', ignore: 'null' },
        { name: 'ValueStop', type: { kind: 'json-element' }, jsonName: 'valueStop', ignore: 'default' },
        { name: 'Hue', type: { kind: 'double', nullable: true }, jsonName: 'hue', ignore: 'null' },
        { name: 'Lightmodel', type: { kind: 'string' }, jsonName: 'lightmodel', ignore: 'null' },
    ] });
Object.assign(nativeAppGlobalTypographyChangeJsonType, { members: [
        { name: 'Fontfamily', type: { kind: 'string' }, jsonName: 'fontfamily', ignore: 'null' },
        { name: 'Basevalue', type: { kind: 'int32', nullable: true }, jsonName: 'basevalue', ignore: 'null' },
        { name: 'Scale', type: { kind: 'string' }, jsonName: 'scale', ignore: 'null' },
        { name: 'Lineheight', type: { kind: 'double', nullable: true }, jsonName: 'lineheight', ignore: 'null' },
        { name: 'Fontweight', type: { kind: 'string' }, jsonName: 'fontweight', ignore: 'null' },
    ] });
Object.assign(nativeAppPermissionsChangesJsonType, { members: [
        { name: 'Manage', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativePermissionJsonTypes.AppPermissionIdentity }, jsonName: 'Manage', ignore: 'null' },
        { name: 'Write', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativePermissionJsonTypes.AppPermissionIdentity }, jsonName: 'Write', ignore: 'null' },
        { name: 'Read', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativePermissionJsonTypes.AppPermissionIdentity }, jsonName: 'Read', ignore: 'null' },
    ] });
Object.assign(nativeAppAppearanceDefaultLabelsJsonType, { members: [
        { name: 'Color1', type: { kind: 'string' }, jsonName: 'color1' },
        { name: 'Color2', type: { kind: 'string' }, jsonName: 'color2' },
        { name: 'Font1', type: { kind: 'string' }, jsonName: 'font1' },
        { name: 'Font2', type: { kind: 'string' }, jsonName: 'font2' },
    ] });
/** Complete HostServices/IAppResourceService.cs:133 positional record, the actual save IO receipt. */
export class NativeAppCreateResult {
    AppId;
    ListSetId;
    Name;
    constructor(AppId, ListSetId, Name) {
        this.AppId = AppId;
        this.ListSetId = ListSetId;
        this.Name = Name;
    }
}
export const nativeAppCreateResultJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.AppCreateResult', constructorParameters: true, members: [
        { name: 'AppId', type: { kind: 'int32' } }, { name: 'ListSetId', type: { kind: 'string' } }, { name: 'Name', type: { kind: 'string' } },
    ] };
