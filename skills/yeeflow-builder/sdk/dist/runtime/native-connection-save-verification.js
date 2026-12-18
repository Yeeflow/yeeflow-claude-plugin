import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, nativeJsonDomTypes, NativeConnectionSaveVerificationCore as Core, NativeConnectionConfigurationBuilderCore as Builder, nativeListObject as n } from '../core/index.js';
import { NativeConnectionConfigSchemaRuntime } from './native-connection-config-schema.js';
/** Complete Source async members. Execution and schema dependencies are actual whole owning classes. */
export class NativeConnectionSaveVerification {
    Schema;
    Execution;
    ConnectionType;
    constructor(Schema, Execution, ConnectionType) {
        this.Schema = Schema;
        this.Execution = Execution;
        this.ConnectionType = ConnectionType;
    }
    RedactBaseline(definition) { return Core.RedactBaseline(definition, this.Schema.Json); }
    async EquivalentAsync(context, node, actual, expected, acknowledged, ct) {
        const left = n(Node.parse(actual.getRawText(), undefined, {}, this.Schema.Json.HashContext)).asObject(), right = n(Node.parse(expected.getRawText(), undefined, {}, this.Schema.Json.HashContext)).asObject();
        if ((left.get('Type')?.toString() ?? null) !== (right.get('Type')?.toString() ?? null) || (left.get('ID')?.toString() ?? null) !== (right.get('ID')?.toString() ?? null))
            return false;
        const type = n(right.get('Type')).getValue(nativeJsonDomTypes.int32);
        const schema = await this.Schema.LoadAsync(context, type, ct, n(n(node).Contract).ConnectionSchemaResources);
        const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, node.RevisionId, ct) ?? invalid('Connection plan is unavailable.');
        const baseline = await this.Execution.BaselineAsync(context, tree, node, this.ConnectionType, ct);
        return Core.Equivalent(left, right, schema, type, baseline, acknowledged);
    }
    async RedactDefinitionAsync(context, node, definition, ct) {
        const receipt = n(Node.parse(definition.getRawText(), undefined, {}, this.Schema.Json.HashContext)).asObject(), config = receipt.get('Config');
        if (!(config instanceof Obj))
            return definition;
        const type = n(receipt.get('Type')).getValue(nativeJsonDomTypes.int32);
        const schema = await this.Schema.LoadAsync(context, type, ct, n(n(node).Contract).ConnectionSchemaResources);
        for (const path of Core.CredentialPaths(schema, type))
            Core.Mask(config, path);
        return this.Schema.Json.SerializeToElement(receipt);
    }
    async HostRequestAsync(context, definition, baseline, ct, schemaResources = null, current = null) {
        if (baseline === null || n(definition).Config?.valueKind !== 'Object')
            return definition;
        const config = definition.Config, schema = await this.Schema.LoadAsync(context, definition.Type, ct, schemaResources);
        const request = n(Node.parse(config.getRawText(), undefined, {}, this.Schema.Json.HashContext)).asObject(), existing = baseline.Config;
        const old = existing?.valueKind === 'Object' ? n(Node.parse(existing.getRawText(), undefined, {}, this.Schema.Json.HashContext)).asObject() : new Obj(undefined, undefined, this.Schema.Json.HashContext);
        for (const path of schema.SensitivePaths)
            if (Node.deepEquals(Builder.Get(request, path), Builder.Get(old, path)))
                Builder.Remove(request, path);
        const usernamePath = Core.UsernamePath(definition.Type);
        if (usernamePath !== null) {
            const username = Builder.Get(request, usernamePath);
            if (username !== null && Builder.IsMasked(username) && Node.deepEquals(username, Builder.Get(old, usernamePath))) {
                const live = current?.Config ?? null, liveConfig = live?.valueKind === 'Object' ? n(Node.parse(live.getRawText(), undefined, {}, this.Schema.Json.HashContext)).asObject() : new Obj(undefined, undefined, this.Schema.Json.HashContext);
                const value = Builder.Get(liveConfig, usernamePath);
                if (value === null || Builder.IsMasked(value))
                    invalid('The existing connection username is unavailable for saving.');
                username.replaceWith(value.deepClone());
            }
        }
        return { ...definition, Config: this.Schema.Json.SerializeToElement(request) };
    }
}
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
