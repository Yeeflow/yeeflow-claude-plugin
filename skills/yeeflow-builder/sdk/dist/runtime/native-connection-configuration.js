import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeConnectionConfigSchema, NativeConnectionValidationErrors, NativeConnectionAssembly, NativeConnectionConfigurationBuilderCore as Core, NativeConnectionSaveVerificationCore as Verification, nativeListObject as n } from '../core/index.js';
import { NativeConnectionConfigSchemaRuntime } from './native-connection-config-schema.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
/** Entire original BuildAsync/IsActiveCredential/Reject with actual schema class and sole pointer helpers. */
export class NativeConnectionConfigurationBuilder {
    Schema;
    OrderStrings;
    static UnconnectedStatus = 0;
    constructor(Schema, OrderStrings) {
        this.Schema = Schema;
        this.OrderStrings = OrderStrings;
    }
    async BuildAsync(context, input, existing, ct, schemaResources = null, deferCredentials = false) {
        const type = n(input).Type ?? existing?.Type ?? -1;
        if (!await this.Schema.IsSupportedAsync(context, type, ct)) {
            const invalid = new NativeConnectionValidationErrors('schemas/app/connection/schema.json');
            (input.Type === null && existing === null ? invalid.MissingFields : invalid.InvalidFields).add('/Type');
            if (existing === null && input.Name === null)
                invalid.MissingFields.add('/Name');
            return new NativeConnectionAssembly(null, invalid);
        }
        const schema = await this.Schema.LoadAsync(context, type, ct, schemaResources), errors = new NativeConnectionValidationErrors(schema.Path);
        if (existing !== null && existing.Type !== type)
            errors.InvalidFields.add('/Type');
        const name = input.Name ?? existing?.Name ?? null;
        if (existing === null || input.Name !== null && input.Name !== existing.Name) {
            if (name === null)
                errors.MissingFields.add('/Name');
            else if (isBuilderWhitespace(name) || name.length > 200)
                errors.InvalidFields.add('/Name');
        }
        const descriptionChanged = existing === null || input.Description !== null && input.Description !== existing.Description;
        const description = descriptionChanged ? type === 6 ? input.Description : '' : n(existing).Description;
        if (type === 6 && descriptionChanged) {
            if (description === null)
                errors.MissingFields.add('/Description');
            else if (isBuilderWhitespace(description))
                errors.InvalidFields.add('/Description');
        }
        const unchangedConfig = existing !== null && input.Config !== null && existing.Config !== null
            && Node.deepEquals(Node.parse(input.Config.getRawText(), undefined, {}, this.Schema.Json.HashContext), Node.parse(existing.Config.getRawText(), undefined, {}, this.Schema.Json.HashContext));
        if (input.Config !== null && input.Config.valueKind !== 'Object' && !unchangedConfig)
            errors.InvalidFields.add('/Config');
        if (!errors.IsValid)
            return new NativeConnectionAssembly(null, errors);
        const baseline = existing?.Config ?? null, original = baseline?.valueKind === 'Object' ? n(Node.parse(baseline.getRawText(), undefined, {}, this.Schema.Json.HashContext)).asObject() : new Obj(undefined, undefined, this.Schema.Json.HashContext);
        const config = input.Config, changes = config?.valueKind === 'Object' ? n(Node.parse(config.getRawText(), undefined, {}, this.Schema.Json.HashContext)).asObject() : new Obj(undefined, undefined, this.Schema.Json.HashContext);
        for (const path of schema.SensitivePaths) {
            const value = Core.Get(changes, path);
            if (value === null)
                continue;
            if (Core.IsMasked(value)) {
                if (Core.Get(original, path) !== null)
                    Core.Remove(changes, path);
                else
                    errors.InvalidFields.add('/Config' + path);
            }
        }
        if (!errors.IsValid)
            return new NativeConnectionAssembly(null, errors);
        const merged = original.deepClone().asObject();
        Core.Merge(merged, changes);
        if (deferCredentials && type === Verification.HttpApiType && merged.get('AuthenticationMethod')?.toString() === 'BasicAuth' && !merged.containsKey('BasicAuth'))
            merged.set('BasicAuth', new Obj(undefined, undefined, this.Schema.Json.HashContext));
        const modified = NativeConnectionConfigSchema.ChangedPaths(original, merged), configChanged = modified.size > 0;
        if (existing !== null && !configChanged && !(deferCredentials && input.ReplaceCredentials))
            return new NativeConnectionAssembly({ ...existing, Name: name, Description: description }, errors, schema.Resources);
        if (existing === null || configChanged) {
            schema.ApplyDefaults(merged, existing === null, modified);
            const validation = schema.Validate(merged, existing === null ? null : original);
            for (const missing of validation.MissingFields)
                errors.MissingFields.add(missing);
            for (const invalid of validation.InvalidFields)
                errors.InvalidFields.add(invalid);
        }
        const missingCredentials = [];
        if (deferCredentials)
            for (const path of Verification.CredentialPaths(schema, type))
                if (errors.MissingFields.delete('/Config' + path) || input.ReplaceCredentials && existing !== null && this.IsActiveCredential(type, merged, path))
                    missingCredentials.push(path);
        if (!errors.IsValid)
            return new NativeConnectionAssembly(null, errors);
        const definition = existing === null
            ? { ID: 0n, Name: name, Type: type, Description: description, Status: NativeConnectionConfigurationBuilder.UnconnectedStatus, Config: this.Schema.Json.SerializeToElement(merged), UserConnectionID: null }
            : { ...existing, Name: name, Description: description, Config: configChanged ? this.Schema.Json.SerializeToElement(merged) : existing.Config };
        return new NativeConnectionAssembly(definition, errors, schema.Resources, missingCredentials);
    }
    IsActiveCredential(type, config, path) {
        if (type === Verification.HttpApiType) {
            switch (n(config).get('AuthenticationMethod')?.toString()) {
                case 'BasicAuth': return n(path).startsWith('/BasicAuth/');
                case 'APIKey': return path === '/APIKey/KeyValue';
                case 'BearerToken': return path === '/BearerToken';
                default: return false;
            }
        }
        return type === Verification.OAuth2ApiType ? path === '/ClientSecret' || n(config).get('GrantType')?.toString() === 'password' && (path === '/Username' || path === '/Password') : true;
    }
    Reject(errors) {
        return NativeToolExecutionResult.Reject('connection_configuration_incomplete', 'Complete the listed connection fields before continuing; ask for the missing configuration through the existing input flow and keep credentials out of displayed plans and diagnostics.', { schemaPath: n(errors).SchemaPath, missingFields: [...this.OrderStrings(errors.MissingFields)], invalidFields: [...this.OrderStrings(errors.InvalidFields)] });
    }
}
