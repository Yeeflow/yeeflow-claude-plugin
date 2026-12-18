import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeJsonDomNode as Node, NativeConnectionConfigSchema, nativeListObject as n, nativeListEnumerable as sequence } from '../core/index.js';
/** Complete original authorized ConnectionConfigSchema async members; frozen resources retain original precedence. */
export class NativeConnectionConfigSchemaRuntime {
    Json;
    constructor(Json) {
        this.Json = Json;
    }
    async LoadAsync(context, type, ct, frozenResources = null) {
        if (!await this.IsSupportedAsync(context, type, ct))
            throw new NativeChildRuntimeError('ArgumentException', 'Select a supported connection Type.');
        const path = `schemas/app/connection/config/${this.Json.FormatCurrentCultureInt32(type)}/schema.json`, loaded = [];
        const read = async (resourcePath) => {
            let document;
            if (frozenResources === null)
                document = await this.ReadAsync(context, resourcePath, ct);
            else {
                this.EnsureAllowed(context, resourcePath);
                document = this.Json.Query.SingleOrDefault(frozenResources, item => n(item).RelativePath === resourcePath) ?? invalid(`Frozen connection schema unavailable: ${resourcePath}`);
            }
            loaded.push(document);
            return document;
        };
        let root = n(Node.parse((await read(path)).Content, undefined, {}, this.Json.HashContext)).asObject();
        if (root.get('$ref') !== null) {
            NativeConnectionConfigSchema.SharedDefinitionName(root);
            const common = await read('schemas/app/connection/config/common.schema.json');
            root = NativeConnectionConfigSchema.ResolveReference(root, n(Node.parse(common.Content, undefined, {}, this.Json.HashContext)).asObject());
        }
        return new NativeConnectionConfigSchema(root, path, loaded, this.Json);
    }
    async IsSupportedAsync(context, type, ct) {
        const document = await this.ReadAsync(context, 'schemas/app/connection/schema.json', ct);
        return NativeConnectionConfigSchema.ReadSupportedTypes(document, this.Json).includes(type);
    }
    async ReadAsync(context, path, ct) {
        this.EnsureAllowed(context, path);
        const resourceCatalog = n(context).ResourceCatalog;
        return this.Json.Query.SingleOrDefault(n(context.ResourceSnapshot).Resources, item => n(item).RelativePath === path) ?? await n(resourceCatalog).GetAsync(path, context.AllowedResourceScopes, ct) ?? invalid(`Connection schema unavailable: ${path}`);
    }
    EnsureAllowed(context, path) {
        const resourceScope = ordinalIgnoreCaseKey(n(path).slice('schemas/'.length));
        let allowed = false;
        for (const scope of sequence(n(context).AllowedResourceScopes)) {
            const trimmed = ordinalIgnoreCaseKey(n(scope).replace(/^\/+|\/+$/g, ''));
            if (resourceScope.startsWith(trimmed + '/') || resourceScope === trimmed) {
                allowed = true;
                break;
            }
        }
        if (!allowed)
            throw new NativeChildRuntimeError('ArgumentException', 'Connection schema is outside the authorized resource scopes.');
    }
}
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
