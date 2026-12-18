import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { hasDashboardSourceExtension } from '../../../contracts/dashboard-page.js';
const sourceExtensionJsonType = { kind: 'object', name: 'System.Object', members: [{ name: 'src', type: { kind: 'boolean' } }] };
const sourceExtension = new NativeJsonElement(serializeNativeJson({ src: true }, sourceExtensionJsonType, 'default'));
export function hasNativeDashboardSourceExtension(extension) {
    if (extension.valueKind === 'Object')
        return extension.tryGetProperty('src')?.valueKind === 'True';
    return extension.valueKind === 'String' && hasDashboardSourceExtension(extension.getString());
}
export class NativeDashboardDefinition {
    static DashboardType = 103;
    Title;
    LayoutId;
    LayoutView;
    Ext2;
    constructor(values = {}) {
        this.Title = values.Title === undefined ? null : values.Title;
        this.LayoutId = values.LayoutId === undefined ? null : values.LayoutId;
        this.LayoutView = values.LayoutView === undefined ? new NativeJsonElement() : values.LayoutView;
        this.Ext2 = values.Ext2 ?? sourceExtension;
    }
    get Type() { return NativeDashboardDefinition.DashboardType; }
}
export const nativeDashboardDefinitionJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.DashboardDefinition', members: [
        { name: 'Title', jsonName: 'Title', type: { kind: 'string' }, required: true },
        { name: 'Type', jsonName: 'Type', type: { kind: 'int32' }, readOnly: true, defaultValue: NativeDashboardDefinition.DashboardType },
        { name: 'LayoutId', jsonName: 'LayoutID', type: { kind: 'string' }, ignore: 'null' },
        { name: 'LayoutView', jsonName: 'LayoutView', type: { kind: 'json-element' }, required: true },
        { name: 'Ext2', jsonName: 'Ext2', type: { kind: 'json-element' }, ignore: 'default' },
    ] };
export function readNativeDashboardDefinition(json, options = 'context') {
    const data = deserializeNativeJson(json, nativeDashboardDefinitionJsonType, options);
    return data === null ? null : new NativeDashboardDefinition(data);
}
export function writeNativeDashboardDefinition(value, options = 'context') {
    return serializeNativeJson(value, nativeDashboardDefinitionJsonType, options);
}
