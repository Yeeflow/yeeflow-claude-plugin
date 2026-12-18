import { resolveNativeJsonSerializerPolicy } from './native-json-serializer.js';
import { nativeListObject as n } from './domains/list/native-definition-projection.js';
/** Complete original four-argument ExternalResource record and its nullable, WhenWritingNull Data initializer. */
export class NativeExternalResource {
    Kind;
    Ref;
    Id;
    Name;
    Data = null;
    constructor(Kind, Ref, Id, Name) {
        this.Kind = Kind;
        this.Ref = Ref;
        this.Id = Id;
        this.Name = Name;
    }
    static Create(kind, reference, id, name, data, type, serialization) {
        const resource = new NativeExternalResource(kind, reference, id, name);
        return Object.assign(resource, { Data: serialization.SerializeToElement(data, type, resolveNativeJsonSerializerPolicy('context')) });
    }
    GetData(type, serialization) {
        const data = this.Data;
        return data === null ? null : serialization.Deserialize(data, type, resolveNativeJsonSerializerPolicy('context'));
    }
}
/** Complete original ExternalResources record. Explicit CLR null collections/elements remain representable. */
export class NativeExternalResources {
    Resources;
    constructor(Resources = []) {
        this.Resources = Resources;
    }
    get IsEmpty() { return n(this.Resources).length === 0; }
    ToFrame(owner, frames) { return frames.Create(owner, this); }
}
/** Entire original ExternalResourcesFrame, including the last matching owner rather than an unscoped resource lookup. */
export class NativeExternalResourcesFrame {
    Bindings;
    static Kind = 'external-resources';
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Create(owner, resources) {
        return this.Bindings.Frames.Create(NativeExternalResourcesFrame.Kind, owner, resources, nativeExternalResourcesJsonType);
    }
    Read(frames, owner) {
        const frame = this.Bindings.LastOrDefault(frames, value => n(value).Kind === NativeExternalResourcesFrame.Kind && value.ObjectKey === owner);
        return frame === null ? null : this.Bindings.Frames.GetData(frame, nativeExternalResourcesJsonType);
    }
}
const context = 'Akmii.AIBuilder.Engine.Context.';
export const nativeExternalResourceJsonType = { kind: 'object', name: context + 'ExternalResource', constructorParameters: true,
    members: [
        { name: 'Kind', type: { kind: 'string' } }, { name: 'Ref', type: { kind: 'string' } },
        { name: 'Id', type: { kind: 'string' } }, { name: 'Name', type: { kind: 'string' } },
        { name: 'Data', type: { kind: 'json-element', nullable: true }, constructorParameter: false, ignore: 'null' },
    ] };
export const nativeExternalResourcesJsonType = { kind: 'object', name: context + 'ExternalResources', members: [
        { name: 'Resources', type: { kind: 'array', element: nativeExternalResourceJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: [] },
        { name: 'IsEmpty', type: { kind: 'boolean' }, readOnly: true, ignore: 'always' },
    ] };
