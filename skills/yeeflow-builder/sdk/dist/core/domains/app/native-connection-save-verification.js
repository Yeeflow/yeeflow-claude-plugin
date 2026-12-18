import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeConnectionConfigSchema } from './native-connection-config-schema.js';
import { NativeConnectionConfigurationBuilderCore as Builder } from './native-connection-configuration.js';
import { nativeListObject as n, nativeListEnumerable as sequence } from '../list/native-definition-projection.js';
/** Entire Source pure verification members. Parsing and serialization use the shared physical DOM. */
export class NativeConnectionSaveVerificationCore {
    static HttpApiType = 10;
    static OAuth2ApiType = 11;
    static Equivalent(left, right, schema, type, baseline, acknowledged) {
        const existing = baseline?.Config ?? null, prior = existing?.valueKind === 'Object'
            ? n(Node.parse(existing.getRawText(), undefined, {}, schema.Json.HashContext)).asObject() : new Obj(undefined, undefined, schema.Json.HashContext);
        const returned = n(left).get('Config');
        if (returned instanceof Obj) {
            const requested = n(right).get('Config');
            if (requested instanceof Obj)
                for (const path of this.CredentialPaths(schema, type)) {
                    const value = Builder.Get(returned, path), expectedValue = Builder.Get(requested, path), changed = !Node.deepEquals(expectedValue, Builder.Get(prior, path));
                    if (Builder.IsMasked(value) && expectedValue !== null || Builder.IsMasked(expectedValue) && !changed && value !== null) {
                        if (changed && !acknowledged)
                            return false;
                        Builder.Remove(returned, path);
                        Builder.Remove(requested, path);
                    }
                }
        }
        return Node.deepEquals(left, right);
    }
    static RedactBaseline(definition, json) {
        const projection = n(Node.parse(definition.getRawText(), undefined, {}, json.HashContext)).asObject(), config = projection.get('Config');
        if (!(config instanceof Obj))
            return definition;
        for (const path of ['/ApiKey', '/APIKey/KeyValue', '/BasicAuth/UserName', '/BasicAuth/Password', '/BearerToken', '/ClientSecret', '/Username', '/Password', '/RefreshToken'])
            this.Mask(config, path);
        return json.SerializeToElement(projection);
    }
    static CredentialPaths(schema, type) {
        const path = this.UsernamePath(type), paths = n(schema).SensitivePaths;
        if (path === null)
            return paths;
        return (function* () { yield* sequence(paths); yield path; })();
    }
    static UsernamePath(type) { return type === this.HttpApiType ? '/BasicAuth/UserName' : type === this.OAuth2ApiType ? '/Username' : null; }
    static Mask(config, path) { const value = Builder.Get(config, path); if (value !== null)
        value.replaceWith(Node.convertFromValue('******', nativeJsonDomTypes.string)); }
}
