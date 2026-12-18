import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeListEnumerable } from './domains/list/native-definition-projection.js';
export const nativeApplicationScopeJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.Infrastructure.AIApplicationScope', constructorParameters: true, members: [
        { name: 'AppId', type: { kind: 'int32' } }, { name: 'ListSetId', type: { kind: 'string' } },
        { name: 'AppCategory', type: { kind: 'string' }, readOnly: true },
    ],
};
export const nativeSharedResourceJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AISharedResource', constructorParameters: true, members: [
        ...['Ref', 'Type', 'Id', 'Name'].map(name => ({ name, type: { kind: 'string' } })),
        { name: 'OperationId', type: { kind: 'string' }, defaultValue: null },
        { name: 'ProducerRunId', type: { kind: 'int64', nullable: true }, numberHandling: 3, defaultValue: null },
        { name: 'Scope', type: nativeApplicationScopeJsonType, defaultValue: null },
    ],
};
export const nativeSharedResourceDataJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AISharedResourceData', members: [
        { name: 'Version', type: { kind: 'int64' } },
        { name: 'Resources', type: { kind: 'array', element: nativeSharedResourceJsonType }, defaultValue: [] },
    ],
};
export function nativeApplicationScopeEquals(left, right) {
    return left === right || left !== null && right !== null && left.AppId === right.AppId && left.ListSetId === right.ListSetId;
}
const blank = (value) => value === null || isBuilderWhitespace(value);
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original AISharedResourceData.Parse/Serialize/Validate and both record defaults. */
export class NativeSharedResourceData {
    Json;
    Version;
    Resources;
    constructor(Json, values = {}) {
        this.Json = Json;
        this.Version = values.Version === undefined ? 0n : values.Version;
        this.Resources = values.Resources === undefined ? [] : values.Resources;
    }
    static Parse(json, primitives) {
        const data = json === null ? new NativeSharedResourceData(primitives)
            : primitives.DeserializeSharedResourceData(json) ?? invalid('Shared resource data cannot be null.');
        data.Validate();
        return data;
    }
    Serialize() { this.Validate(); return this.Json.SerializeSharedResourceData(this); }
    Validate() {
        if (this.Version < 0n || this.Resources === null)
            invalid('Invalid shared resource version or collection.');
        const references = new Set();
        const add = (reference) => { if (references.has(reference))
            return false; references.add(reference); return true; };
        const positive = (value) => value !== null && value > 0n;
        for (const resource of nativeListEnumerable(this.Resources)) {
            let scope;
            if (resource === null || blank(resource.Ref) || blank(resource.Type) || blank(resource.Id) || blank(resource.Name)
                || !add(resource.Ref) || blank(resource.OperationId) && !positive(resource.ProducerRunId)
                || resource.ProducerRunId !== null && resource.ProducerRunId <= 0n
                || (scope = resource.Scope) !== null && (scope.AppId < 0 || blank(scope.ListSetId)))
                invalid('Shared resources require unique references, identities and a durable source.');
        }
    }
}
