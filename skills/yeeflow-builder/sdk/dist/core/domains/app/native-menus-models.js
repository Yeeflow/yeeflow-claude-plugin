import { NativeJsonElement } from '../../../contracts/native-json-element.js';
/** Complete original AppMenusDefinition.cs three records; defaults and references are retained. */
export class NativeAppMenusDefinition {
    Sort;
    SortVer;
    Closeautoadd;
    constructor(values = {}) {
        this.Sort = values.Sort === undefined ? [] : values.Sort;
        this.SortVer = values.SortVer === undefined ? 1 : values.SortVer;
        this.Closeautoadd = values.Closeautoadd === undefined ? false : values.Closeautoadd;
    }
}
export class NativeAppMenuNode {
    Type;
    ListID;
    ID;
    Title;
    DisplayName;
    Icon;
    ListSetID;
    Url;
    Key;
    Path;
    AppID;
    IsHidden;
    List;
    constructor(values = {}) {
        this.Type = values.Type === undefined ? new NativeJsonElement() : values.Type;
        this.ListID = values.ListID === undefined ? null : values.ListID;
        this.ID = values.ID === undefined ? null : values.ID;
        this.Title = values.Title === undefined ? null : values.Title;
        this.DisplayName = values.DisplayName === undefined ? null : values.DisplayName;
        this.Icon = values.Icon === undefined ? null : values.Icon;
        this.ListSetID = values.ListSetID === undefined ? null : values.ListSetID;
        this.Url = values.Url === undefined ? null : values.Url;
        this.Key = values.Key === undefined ? null : values.Key;
        this.Path = values.Path === undefined ? null : values.Path;
        this.AppID = values.AppID === undefined ? null : values.AppID;
        this.IsHidden = values.IsHidden === undefined ? null : values.IsHidden;
        this.List = values.List === undefined ? null : values.List;
    }
}
export class NativeAppMenuResource {
    ListID;
    Title;
    Type;
    constructor(values = {}) {
        this.ListID = values.ListID === undefined ? '' : values.ListID;
        this.Title = values.Title === undefined ? '' : values.Title;
        this.Type = values.Type === undefined ? 0 : values.Type;
    }
}
const source = 'Akmii.AIBuilder.Engine.Context.', string = { kind: 'string' };
const nullableString = (name, jsonName = name) => ({ name, jsonName, type: string, ignore: 'null' });
export const nativeAppMenuNodeJsonType = { kind: 'object', name: source + 'AppMenuNode', members: [] };
nativeAppMenuNodeJsonType.members = [
    { name: 'Type', jsonName: 'Type', type: { kind: 'json-element' } }, nullableString('ListID'), nullableString('ID'), nullableString('Title'),
    nullableString('DisplayName'), nullableString('Icon'), nullableString('ListSetID'), nullableString('Url', 'url'), nullableString('Key'), nullableString('Path'),
    { name: 'AppID', jsonName: 'AppID', type: { kind: 'int32', nullable: true }, ignore: 'null', numberHandling: 1 },
    { name: 'IsHidden', jsonName: 'IsHidden', type: { kind: 'boolean', nullable: true }, ignore: 'null' },
    { name: 'List', jsonName: 'list', type: { kind: 'array', element: nativeAppMenuNodeJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, ignore: 'null' },
];
export const nativeAppMenusDefinitionJsonType = { kind: 'object', name: source + 'AppMenusDefinition', members: [
        { name: 'Sort', jsonName: 'sort', type: { kind: 'array', element: nativeAppMenuNodeJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: [] },
        { name: 'SortVer', jsonName: 'sortVer', type: { kind: 'int32' }, defaultValue: 1 }, { name: 'Closeautoadd', jsonName: 'closeautoadd', type: { kind: 'boolean' } },
    ] };
export const nativeAppMenuResourceJsonType = { kind: 'object', name: source + 'AppMenuResource', members: [
        { name: 'ListID', jsonName: 'ListID', type: string, defaultValue: '' }, { name: 'Title', jsonName: 'Title', type: string, defaultValue: '' },
        { name: 'Type', jsonName: 'Type', type: { kind: 'int32' } },
    ] };
