import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { anyNativeListSequence as any } from '../list/native-definition-projection.js';
export const NativeAppComponentKind = { ApprovalForm: 1n, ScheduleForm: 2n, Dashboard: 3n, DataList: 4n, Document: 5n,
    DataReport: 6n, FormNewReport: 7n, Knowledge: 8n, AIAgent: 9n, Copilot: 10n, CustomService: 11n };
export const NativeAppResourceKind = { Theme: 1n, Component: 2n, Group: 3n, Credential: 4n, Tag: 5n, Metadata: 6n, Connection: 7n };
const enumeration = (name, values) => ({ kind: 'clr-enum', name: 'Akmii.AIBuilder.Engine.HostServices.' + name,
    enumName: name, underlying: 'int32', flags: false, fields: Object.entries(values).map(([name, value]) => ({ name, value })),
    converter: { allowStrings: false, allowNumbers: true, namingPolicy: 'none' } });
export const nativeAppComponentKindJsonType = enumeration('AppComponentKind', NativeAppComponentKind);
export const nativeAppResourceKindJsonType = enumeration('AppResourceKind', NativeAppResourceKind);
/** Entire original AppDeletionRequests.cs, including both validation bodies and both enum declarations. */
export class NativeAppComponentDeleteRequest {
    Component;
    ID;
    constructor(Component, ID) {
        this.Component = Component;
        this.ID = ID;
    }
    static Validate(components, primitives) {
        if (components === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'components')", null, 'components');
        if (components.length === 0 || any(components, value => value === null || !primitives.EnumIsDefined(value.Component, nativeAppComponentKindJsonType) || value.ID <= 0n)
            || primitives.DistinctComponentCount(components) !== components.length)
            throw new NativeChildRuntimeError('ArgumentException', "Components require unique valid component type and positive ID pairs. (Parameter 'components')", null, 'components');
    }
}
export class NativeAppResourceDeleteRequest {
    Resource;
    IDs;
    constructor(Resource, IDs) {
        this.Resource = Resource;
        this.IDs = IDs;
    }
    Validate(primitives) {
        if (!primitives.EnumIsDefined(this.Resource, nativeAppResourceKindJsonType) || this.IDs === null || this.IDs.length === 0
            || any(this.IDs, id => id === null || isBuilderWhitespace(id)) || primitives.DistinctOrdinalStringCount(this.IDs) !== this.IDs.length)
            throw new NativeChildRuntimeError('ArgumentException', 'Resources require a valid type and unique nonempty IDs.');
        if (this.Resource !== NativeAppResourceKind.Theme && this.Resource !== NativeAppResourceKind.Component
            && any(this.IDs, id => {
                const parsed = primitives.TryParseInt64InvariantNone(id);
                return !parsed.Success || parsed.Value <= 0n || id !== primitives.FormatInt64Invariant(parsed.Value);
            }))
            throw new NativeChildRuntimeError('ArgumentException', 'This resource type requires positive canonical numeric IDs.');
    }
}
export const nativeAppComponentDeleteRequestJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.AppComponentDeleteRequest', constructorParameters: true,
    members: [{ name: 'Component', type: nativeAppComponentKindJsonType }, { name: 'ID', type: { kind: 'int64' } }] };
export const nativeAppResourceDeleteRequestJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.AppResourceDeleteRequest', constructorParameters: true,
    members: [{ name: 'Resource', type: nativeAppResourceKindJsonType }, { name: 'IDs', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] };
