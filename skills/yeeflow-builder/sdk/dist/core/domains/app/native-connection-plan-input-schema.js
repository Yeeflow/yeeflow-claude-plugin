import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { NativeConnectionConfigSchema } from './native-connection-config-schema.js';
import { NativeConnectionSaveVerificationCore } from './native-connection-save-verification.js';
/** Complete original ConnectionPlanInitialization.cs record, retaining the fixed resource objects. */
export class NativeConnectionPlanSelection {
    Type;
    SchemaResources;
    IsDeletion;
    constructor(Type, SchemaResources, IsDeletion = false) {
        this.Type = Type;
        this.SchemaResources = SchemaResources;
        this.IsDeletion = IsDeletion;
    }
}
export function createNativeConnectionPlanSelectionJsonType(resourceType) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.App.Connection.ConnectionPlanSelection', constructorParameters: true, members: [
            { name: 'Type', type: { kind: 'int32' } }, { name: 'SchemaResources', type: { kind: 'array', element: resourceType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
            { name: 'IsDeletion', type: { kind: 'boolean' }, defaultValue: false },
        ] };
}
/** Complete Source ConnectionPlanInputSchema, including incremental projections and normalization. */
export class NativeConnectionPlanInputSchema {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Object(entries = []) { return new Obj(entries, undefined, this.Primitives.HashContext); }
    Strings(values) { const items = []; for (const value of values)
        items.push(Node.convertFromValue(value, Types.string)); return new Arr(items); }
    Build(selection, metadata) {
        const result = n(metadata).deepClone().asObject();
        result.set('type', Node.convertFromValue('object', Types.string));
        const properties = n(result.get('properties')).asObject();
        properties.set('Type', this.Object([['type', Node.convertFromValue('integer', Types.string)], ['enum', new Arr([Node.convertFromValue(n(selection).Type, Types.int32)])]]));
        const native = NativeConnectionConfigSchema.FromResources(selection.Type, selection.SchemaResources, this.Primitives);
        properties.set('Config', this.Nullable(this.ProjectConfig(native, selection.Type, true)));
        properties.set('ReplaceCredentials', this.Object([['type', Node.convertFromValue('boolean', Types.string)], ['description', Node.convertFromValue("Set true only when the user explicitly requests replacing an existing connection's credentials. Execution collects the values.", Types.string)]]));
        properties.set('CredentialQuestions', this.Nullable(this.CreateCredentialQuestionsSchema(true)));
        result.set('required', this.Strings((function* () { for (const [key] of properties)
            yield key; })()));
        result.set('description', Node.convertFromValue(`Fixed Connection Type ${this.Primitives.FormatCurrentCultureInt32(selection.Type)}. Supply ordinary Config settings only. Connection credentials are collected during execution.`, Types.string));
        return result;
    }
    CreateCredentialQuestionsSchema(requireAllFields = false) {
        const properties = this.Object();
        for (const field of ['apiKey', 'bearerToken', 'clientSecret', 'username', 'password'])
            properties.set(field, this.Nullable(this.Object([
                ['type', Node.convertFromValue('string', Types.string)], ['minLength', Node.convertFromValue(1, Types.int32)], ['maxLength', Node.convertFromValue(200, Types.int32)],
            ])));
        const schema = this.Object([['type', Node.convertFromValue('object', Types.string)], ['description', Node.convertFromValue("Write short prompts in the user's language for applicable fields. Keep API Key, Bearer Token, and Client Secret in English. Never include credential values.", Types.string)],
            ['properties', properties], ['additionalProperties', Node.convertFromValue(false, Types.boolean)]]);
        if (requireAllFields)
            schema.set('required', this.Strings((function* () { for (const [key] of properties)
                yield key; })()));
        return schema;
    }
    Nullable(schema) { return this.Object([['anyOf', new Arr([schema, this.Object([['type', Node.convertFromValue('null', Types.string)]])])]]); }
    ProjectConfigs(snapshot) {
        const definition = this.Primitives.SingleResource(n(snapshot).Resources, document => n(document).RelativePath === 'schemas/app/connection/schema.json');
        return this.Primitives.ToTypeDictionary(NativeConnectionConfigSchema.ReadSupportedTypes(definition, this.Primitives), type => type, type => this.ProjectConfig(NativeConnectionConfigSchema.FromResources(type, snapshot.Resources, this.Primitives), type));
    }
    ProjectConfig(native, type, requireAllFields = false) {
        return this.Project(n(native).Definition, this.Primitives.NewOrdinalSet(NativeConnectionSaveVerificationCore.CredentialPaths(native, type)), requireAllFields);
    }
    Project(source, credentialPaths, requireAllFields, path = '') {
        const result = this.Object();
        for (const keyword of ['type', 'description', 'enum', 'pattern', 'minLength', 'maxLength', 'minimum', 'maximum', 'minItems', 'maxItems']) {
            const value = n(source).get(keyword);
            if (value !== null)
                result.set(keyword, value.deepClone());
        }
        const constant = source.get('const');
        if (constant !== null)
            result.set('enum', new Arr([constant.deepClone()]));
        const alternatives = source.get('anyOf');
        if (alternatives instanceof Arr) {
            const projected = [];
            for (const item of alternatives)
                projected.push(this.Project(n(item).asObject(), credentialPaths, requireAllFields, path));
            result.set('anyOf', new Arr(projected));
        }
        const items = source.get('items');
        if (items instanceof Obj)
            result.set('items', this.Project(items, credentialPaths, requireAllFields, path));
        const entry = source.get('additionalProperties');
        if (entry instanceof Obj) {
            result.set('type', Node.convertFromValue('array', Types.string));
            result.set('description', Node.convertFromValue('Optional string map as key/value pairs; null leaves it unchanged. Keys must be unique. Engine restores the native object before validation and persistence.', Types.string));
            result.set('items', this.Object([['type', Node.convertFromValue('object', Types.string)], ['additionalProperties', Node.convertFromValue(false, Types.boolean)],
                ['properties', this.Object([['key', this.Object([['type', Node.convertFromValue('string', Types.string)], ['minLength', Node.convertFromValue(1, Types.int32)]])], ['value', this.Project(entry, credentialPaths, requireAllFields, path)]])],
                ['required', this.Strings(['key', 'value'])]]));
        }
        else {
            const properties = source.get('properties');
            if (properties instanceof Obj) {
                result.set('additionalProperties', Node.convertFromValue(false, Types.boolean));
                const visible = this.Object();
                for (const [key, value] of properties) {
                    const fieldPath = path + '/' + NativeConnectionConfigSchema.Escape(key);
                    if (!this.Primitives.ContainsOrdinal(credentialPaths, fieldPath))
                        visible.set(key, this.Nullable(this.Project(n(value).asObject(), credentialPaths, requireAllFields, fieldPath)));
                }
                result.set('properties', visible);
                if (requireAllFields)
                    result.set('required', this.Strings((function* () { for (const [key] of visible)
                        yield key; })()));
            }
        }
        return result;
    }
    Normalize(input) {
        const config = n(input).Config;
        if (config?.valueKind !== 'Object')
            return input;
        const native = n(Node.parse(config.getRawText(), undefined, {}, this.Primitives.HashContext)).asObject();
        this.RemoveNulls(native);
        for (const field of ['DefaultHeaders', 'CustomParams']) {
            const entries = native.get(field);
            if (!(entries instanceof Arr))
                continue;
            const values = this.Object(), keys = this.Primitives.NewStringSet(field === 'DefaultHeaders' ? 'OrdinalIgnoreCase' : 'Ordinal');
            for (const entry of entries) {
                if (!(entry instanceof Obj) || entry.count !== 2)
                    this.InvalidPairs(field);
                const key = entry.get('key');
                if (!(key instanceof Value))
                    this.InvalidPairs(field);
                const name = key.tryGetValue(Types.string);
                if (!name.success || isBuilderWhitespace(name.value ?? ''))
                    this.InvalidPairs(field);
                const value = entry.get('value');
                if (!(value instanceof Value))
                    this.InvalidPairs(field);
                const text = value.tryGetValue(Types.string);
                if (!text.success || !this.Primitives.AddString(keys, name.value))
                    this.InvalidPairs(field);
                values.set(name.value, Node.convertFromValue(text.value, Types.string));
            }
            native.set(field, values);
        }
        return { ...input, Config: this.Primitives.SerializeObjectDefault(native) };
    }
    InvalidPairs(field) { throw new NativeChildRuntimeError('ArgumentException', `Config.${field} requires unique string key/value pairs.`); }
    RemoveNulls(value) {
        for (const [key, node] of [...n(value)])
            if (node === null)
                value.remove(key);
            else if (node instanceof Obj && key !== 'DefaultHeaders' && key !== 'CustomParams')
                this.RemoveNulls(node);
    }
}
