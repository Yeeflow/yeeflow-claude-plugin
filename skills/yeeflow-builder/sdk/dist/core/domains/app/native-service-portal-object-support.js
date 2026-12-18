import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
import { NativeJsonDomNode, NativeJsonDomObject } from '../../native-json-dom.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select } from '../list/native-definition-projection.js';
import { NativeServicePortalResourceConstants as R } from './native-service-portal-resource-constants.js';
import { nativeBuilderImageMaxSizeBytes } from '../../native-image-attachment.js';
const contextOptions = resolveNativeJsonSerializerPolicy('context');
/** Exact original CloneOptions copy; only DefaultIgnoreCondition changes to Never. */
export const nativeServicePortalObjectCloneOptions = { ...contextOptions, defaultIgnoreCondition: 'never' };
export class NativeServicePortalObjectSupport {
    Json;
    constructor(Json) {
        this.Json = Json;
    }
    Equal(left, right, type) {
        return NativeJsonDomNode.deepEquals(this.Json.SerializeToNode(left, type, contextOptions), this.Json.SerializeToNode(right, type, contextOptions));
    }
    Clone(value, type) {
        const element = this.Json.SerializeToElement(value, type, nativeServicePortalObjectCloneOptions);
        return this.Json.Deserialize(element, type, nativeServicePortalObjectCloneOptions);
    }
    SameUserView(actual, expected, elementType) {
        return actual?.Type === 0 && expected?.Type === 0 && actual.LayoutId === expected.LayoutId && this.Equal(actual.LayoutView, expected.LayoutView, elementType);
    }
    VerifyReceipt(receipt, listId, objectId) {
        if (receipt === null || receipt.ListId !== listId || receipt.ObjectId !== objectId)
            throw new NativeChildRuntimeError('InvalidDataException', 'The host acknowledged another PortalUser object; verify the intended target before confirming this write.');
    }
    EditableResources(resources, isForms) {
        const values = Array.from(where(resources, row => n(row).Category === R.PortalSource.Category
            && (row.Type === R.PortalSource.Type || row.Type === R.Menus.Type) || isForms(n(row))));
        const keys = values.map(value => ({ Value: n(value), Category: n(value).Category }));
        const types = keys.map(value => ({ ...value, Type: value.Value.Type }));
        types.sort((a, b) => ordinal(a.Category, b.Category) || ordinal(a.Type, b.Type));
        return types.map(value => value.Value);
    }
}
function ordinal(a, b) { return a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1; }
/** Complete original closed-reference DTOs used by the actual Portal object endpoints. */
export class NativeServicePortalChanges {
    Upserts;
    Deletes;
    constructor(Upserts = null, Deletes = null) {
        this.Upserts = Upserts;
        this.Deletes = Deletes;
    }
}
export class NativeServicePortalInfo {
    Domain = '';
    Name = '';
    Description = null;
    Type = 0;
    IconUrl = null;
    LogoUrl = null;
    Settings = new NativeJsonElement();
    Flag = 0;
    Status = 0;
    DefaultGroupId = 0n;
    constructor(values = {}) { Object.assign(this, values); }
}
export function createNativeServicePortalChangesJsonType(upsertType, keyType) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.ServicePortalChanges`2', constructorParameters: true,
        members: [{ name: 'Upserts', type: { kind: 'array', element: upsertType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
            { name: 'Deletes', type: { kind: 'array', element: keyType, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] };
}
export function createNativeServicePortalInfoJsonType(longStringConverter) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.ServicePortalInfo', members: [
            { name: 'Domain', type: { kind: 'string' }, defaultValue: '' }, { name: 'Name', type: { kind: 'string' }, defaultValue: '' },
            { name: 'Description', type: { kind: 'string' } }, { name: 'Type', type: { kind: 'int32' } }, { name: 'IconUrl', type: { kind: 'string' } },
            { name: 'LogoUrl', type: { kind: 'string' } }, { name: 'Settings', type: { kind: 'json-element' } }, { name: 'Flag', type: { kind: 'int32' } },
            { name: 'Status', type: { kind: 'int32' } }, { name: 'DefaultGroupId', type: longStringConverter },
        ] };
}
export function createNativePortalDataListObjectJsonTypes(fieldType, infoType, writeMode) {
    const ns = 'Akmii.AIBuilder.Engine.HostServices.', string = { kind: 'string' };
    const FieldChanges = { kind: 'object', name: ns + 'DataListFieldChanges', constructorParameters: true, members: [
            { name: 'Upserts', type: { kind: 'array', element: fieldType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
            { name: 'Deletes', type: { kind: 'array', element: string, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
        ] };
    const WriteDefinition = { kind: 'object', name: ns + 'DataListWriteDefinition', constructorParameters: true,
        members: [{ name: 'ListInfo', type: infoType }, { name: 'Fields', type: FieldChanges }] };
    const ObjectReceipt = { kind: 'object', name: ns + 'DataListObjectReceipt', constructorParameters: true,
        members: [{ name: 'ListId', type: string }, { name: 'ObjectId', type: string }] };
    const ObjectWrite = (definitionType) => ({ kind: 'object', name: ns + 'DataListObjectWrite`1', constructorParameters: true,
        members: [{ name: 'Mode', type: writeMode }, { name: 'Definition', type: definitionType },
            { name: 'DeleteIds', type: { kind: 'array', element: string, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] });
    return { FieldChanges, WriteDefinition, ObjectReceipt, ObjectWrite };
}
/** Entire ServicePortalGroupConstants.cs. */
export class NativeServicePortalGroupConstants {
    static AllUsersId = 999999n;
    static AllUsersName = 'All Users';
    static AllUsersCode = 'portal_all_users';
    static IsDefaultGroup(groupId) { return groupId === 0n || groupId === this.AllUsersId; }
    static NormalizeDefaultGroupId(groupId) { return groupId === 0n ? this.AllUsersId : groupId; }
}
/** Entire ServicePortalInfoProjection.cs; Context-options Node.Deserialize remains the actual typed CLR primitive. */
export class NativeServicePortalInfoProjection {
    HashContext;
    Json;
    InfoType;
    ParseInfo;
    constructor(HashContext, Json, InfoType, ParseInfo) {
        this.HashContext = HashContext;
        this.Json = Json;
        this.InfoType = InfoType;
        this.ParseInfo = ParseInfo;
    }
    FromPortal(portal) {
        const value = n(portal), values = { Name: value.Name, Domain: value.Domain, Type: value.Type,
            IconUrl: value.IconUrl, LogoUrl: value.LogoUrl, Settings: value.Settings, Flag: value.Flag, Status: value.Status, DefaultGroupId: value.DefaultGroupId,
        };
        const properties = n(value.AdditionalProperties), description = properties.get('Description');
        return this.Normalize(new NativeServicePortalInfo({ ...values,
            Description: description !== undefined && n(description).valueKind === 'String' ? description.getString() : null }));
    }
    Normalize(info) { return new NativeServicePortalInfo({ ...n(info), DefaultGroupId: NativeServicePortalGroupConstants.NormalizeDefaultGroupId(info.DefaultGroupId) }); }
    ReadPendingIntent(pending) {
        const value = n(NativeJsonDomNode.parse(pending.getRawText(), undefined, {}, this.HashContext)).asObject(), description = value.get('Description');
        if (description !== null && description.getValueKind() !== 'String')
            value.remove('Description');
        return this.Normalize(this.ParseInfo(value, this.InfoType, contextOptions) ?? invalid('The pending Portal basic-info intent is invalid.'));
    }
}
export class NativeServicePortalBasicConflictException extends NativeChildRuntimeError {
    constructor(message) { super('ServicePortalBasicConflictException', message); }
}
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Whole ServicePortalImagePolicy class, preserving its independent identity and all original members. */
export class NativeServicePortalImagePolicy {
    Primitives;
    static LogoTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    static IconTypes = [...NativeServicePortalImagePolicy.LogoTypes, 'image/x-icon'];
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Rules(field) {
        if (field === 'LogoUrl')
            return [150, NativeServicePortalImagePolicy.LogoTypes];
        if (field === 'IconUrl')
            return [48, NativeServicePortalImagePolicy.IconTypes];
        throw new NativeChildRuntimeError('ArgumentException', "Unknown Portal branding field. (Parameter 'field')", null, 'field');
    }
    Describe(field) {
        const [pixels, types] = this.Rules(field);
        return `Original inspected HTTPS image URL. Accepts ${types.join(',')}; width/height each 1–${this.Primitives.FormatCurrentCultureInt32(pixels)} px; at most ${this.Primitives.FormatCurrentCultureInt32(nativeBuilderImageMaxSizeBytes)} bytes (10 MiB). Empty clears; omission preserves.`;
    }
    Validate(fieldOrPortal, urlOrBaseline, previousOrImages, images = null) {
        if (typeof fieldOrPortal === 'string')
            this.ValidateField(fieldOrPortal, urlOrBaseline, previousOrImages, images);
        else {
            const portal = fieldOrPortal, baseline = urlOrBaseline, uploaded = previousOrImages;
            this.Validate('IconUrl', n(portal).IconUrl, n(baseline).IconUrl, uploaded);
            this.Validate('LogoUrl', portal.LogoUrl, baseline.LogoUrl, uploaded);
        }
    }
    ValidateField(field, url, previous, images) {
        if (url === null || url.length === 0 || url === previous)
            return;
        const uri = this.Primitives.TryCreateAbsoluteUri(url);
        if (!uri.Success || this.Primitives.UriScheme(n(uri.Value)) !== 'https')
            invalid(`Portal.${field} requires an absolute HTTPS upload URL.`);
        const matches = this.Primitives.DistinctImages(where(images, image => n(image).Url === url));
        if (matches.length !== 1)
            invalid(`Portal.${field} requires exactly one original image inspection for this URL.`);
        const image = n(matches[0]);
        if (!image.HasInspectionHash)
            invalid(`Portal.${field} requires automatic original-file inspection.`);
        const [pixels, types] = this.Rules(field);
        if (!types.includes(image.MediaType))
            invalid(`Portal.${field} supports ${types.join(',')}.`);
        const size = image.SizeBytes;
        if (size === null || size <= 0n || size > BigInt(nativeBuilderImageMaxSizeBytes))
            invalid(`Portal.${field} image size is ${image.SizeBytes === null ? 'unknown' : this.Primitives.FormatCurrentCultureInt64(image.SizeBytes)} bytes; allowed range is 1–${this.Primitives.FormatCurrentCultureInt32(nativeBuilderImageMaxSizeBytes)} bytes (10 MiB).`);
        const width = image.Width;
        if (width === null || width <= 0 || image.Height === null || image.Height <= 0 || image.Width > pixels || image.Height > pixels)
            invalid(`Portal.${field} image dimensions are ${image.Width === null ? 'unknown' : this.Primitives.FormatCurrentCultureInt32(image.Width)} x ${image.Height === null ? 'unknown' : this.Primitives.FormatCurrentCultureInt32(image.Height)}; width/height must each be 1–${this.Primitives.FormatCurrentCultureInt32(pixels)} pixels (maximum ${this.Primitives.FormatCurrentCultureInt32(pixels)} x ${this.Primitives.FormatCurrentCultureInt32(pixels)}).`);
    }
}
/** Entire original ServicePortalPermissionCreation.ForComparison/Extension. */
export class NativeServicePortalPermissionCreation {
    Access;
    HashContext;
    Primitives;
    constructor(Access, HashContext, Primitives) {
        this.Access = Access;
        this.HashContext = HashContext;
        this.Primitives = Primitives;
    }
    ForComparison(actual, expected, before) {
        const result = this.Access.PermissionRows(actual), existing = new Set(select(where(before, row => n(row).ID > 0n), row => this.Access.PermissionKey(n(row))));
        const byTarget = this.Primitives.ToPermissionDictionary(result, row => this.Access.PermissionKey(row));
        for (const request of n(expected)) {
            const key = this.Access.PermissionKey(n(request));
            if (request.ID === 0n || existing.has(key) || !byTarget.has(key))
                continue;
            const row = byTarget.get(key);
            if (row.ID === 0n)
                continue;
            if (request.ID !== row.ID)
                invalid('Portal permission readback returned a different record ID.');
            if (row.Perm !== request.Perm || !NativeJsonDomNode.deepEquals(this.Extension(row.Ext), this.Extension(request.Ext)))
                invalid('First-grant readback differs from the approved permission value or views.');
            result[this.Primitives.IndexOfPermission(result, row)] = request;
        }
        return this.Access.PermissionRows(result);
    }
    Extension(value) {
        return this.Access.PermissionExtension(value === null ? null : NativeJsonDomNode.parse(value.getRawText(), undefined, {}, this.HashContext));
    }
}
