import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../../native-json-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
export class NativeConnectionValidationErrors {
    SchemaPath;
    MissingFields = new Set();
    InvalidFields = new Set();
    constructor(SchemaPath) {
        this.SchemaPath = SchemaPath;
    }
    get IsValid() { return this.MissingFields.size === 0 && this.InvalidFields.size === 0; }
}
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Complete pure members of Source ConnectionConfigSchema; its authorized IO lives in the Runtime owner. */
export class NativeConnectionConfigSchema {
    schema;
    Path;
    Resources;
    Json;
    constructor(schema, Path, Resources, Json) {
        this.schema = schema;
        this.Path = Path;
        this.Resources = Resources;
        this.Json = Json;
    }
    get Definition() { return n(this.schema).deepClone().asObject(); }
    static FromResources(type, resources, json) {
        const path = `schemas/app/connection/config/${json.FormatCurrentCultureInt32(type)}/schema.json`;
        const read = (resourcePath) => json.Query.SingleOrDefault(resources, item => n(item).RelativePath === resourcePath) ?? invalid(`Selected connection schema unavailable: ${resourcePath}`);
        let root = n(Node.parse(read(path).Content, undefined, {}, json.HashContext)).asObject();
        if (root.get('$ref') !== null)
            root = this.ResolveReference(root, n(Node.parse(read('schemas/app/connection/config/common.schema.json').Content, undefined, {}, json.HashContext)).asObject());
        return new NativeConnectionConfigSchema(root, path, resources, json);
    }
    static SharedDefinitionName(root) {
        const reference = n(n(root).get('$ref')).getValue(nativeJsonDomTypes.string);
        const prefix = '../common.schema.json#/$defs/';
        if (!n(reference).startsWith(prefix))
            invalid('Unsupported connection schema reference.');
        return reference.slice(prefix.length);
    }
    static ResolveReference(root, common) {
        const definitions = n(common).get('$defs');
        const value = definitions === null ? null : definitions.get(this.SharedDefinitionName(root));
        return value?.deepClone().asObject() ?? invalid('Missing shared connection schema.');
    }
    static ReadSupportedTypes(document, json) {
        const root = n(Node.parse(n(document).Content, undefined, {}, json.HashContext));
        return [...n(n(n(root.get('properties')).get('Type')).get('enum')).asArray()].map(value => n(value).getValue(nativeJsonDomTypes.int32));
    }
    ApplyDefaults(value, creating, changes) {
        const properties = n(n(this.schema).get('properties')).asObject();
        for (const [key, property] of properties) {
            if (n(value).containsKey(key))
                continue;
            const defaultValue = property?.get('default') ?? null;
            if (defaultValue === null)
                continue;
            const grantType = () => value.get('GrantType')?.toString() ?? null;
            const branchDefault = key === 'AuthorizationMode' ? grantType() === 'authorization_code' && (creating || n(changes).has('/GrantType'))
                : key === 'CodeChallengeMethod' ? grantType() === 'authorization_code' && value.get('WithPKCE')?.toString() === 'true'
                    && (creating || n(changes).has('/GrantType') || n(changes).has('/WithPKCE')) : creating;
            if (branchDefault)
                value.set(key, defaultValue.deepClone());
        }
    }
    get SensitivePaths() { return [...NativeConnectionConfigSchema.Sensitive(this.schema, '')]; }
    static *Sensitive(node, prefix) {
        if (n(node).get('writeOnly')?.getValue(nativeJsonDomTypes.boolean) === true)
            yield prefix;
        const properties = node.get('properties');
        if (!(properties instanceof Obj))
            return;
        for (const [key, property] of properties)
            yield* this.Sensitive(property, prefix + '/' + this.Escape(key));
    }
    Validate(value, original) {
        const errors = new NativeConnectionValidationErrors(this.Path);
        this.Check(this.schema, value, original, '', errors, original === null);
        return errors;
    }
    Check(rule, value, original, pointer, errors, full) {
        if (!full && Node.deepEquals(value, original))
            return;
        let properties = rule.get('properties');
        if (!(properties instanceof Obj))
            properties = null;
        if (properties === null && rule.get('additionalProperties') instanceof Obj)
            properties = new Obj(undefined, undefined, this.Json.HashContext);
        if (!(properties instanceof Obj) || !(value instanceof Obj)) {
            if (!compileNativeJsonSchemaRaw(rule.toJsonString()).evaluateHierarchyText(this.Json.SerializeToElement(value).getRawText()).valid)
                errors.InvalidFields.add('/Config' + pointer);
            return;
        }
        const current = value, required = rule.get('required');
        if (full && required instanceof Arr)
            for (const item of required) {
                const name = n(item).getValue(nativeJsonDomTypes.string);
                if (!current.containsKey(name))
                    errors.MissingFields.add('/Config' + pointer + '/' + NativeConnectionConfigSchema.Escape(name));
            }
        for (const [key, property] of current) {
            const old = original instanceof Obj ? original.get(key) : null;
            if (!full && original instanceof Obj && original.containsKey(key) && Node.deepEquals(property, old))
                continue;
            const field = properties.get(key);
            if (field instanceof Obj)
                this.Check(field, property, old, pointer + '/' + NativeConnectionConfigSchema.Escape(key), errors, full || !(original instanceof Obj) || !original.containsKey(key));
            else {
                const additional = rule.get('additionalProperties');
                if (additional instanceof Obj)
                    this.Check(additional, property, old, pointer + '/' + NativeConnectionConfigSchema.Escape(key), errors, true);
                else if (additional?.toString() === 'false')
                    errors.InvalidFields.add('/Config' + pointer + '/' + NativeConnectionConfigSchema.Escape(key));
            }
        }
        const branches = rule.get('allOf');
        if (branches instanceof Arr)
            for (const branch of branches) {
                if (!(branch instanceof Obj))
                    continue;
                const condition = n(branch.get('if'));
                if (!compileNativeJsonSchemaRaw(condition.toJsonString()).evaluateHierarchyText(this.Json.SerializeToElement(current).getRawText()).valid)
                    continue;
                let activated = full;
                if (!activated)
                    for (const [key] of n(condition.get('properties')).asObject())
                        if (!Node.deepEquals(current.get(key), original instanceof Obj ? original.get(key) : null)) {
                            activated = true;
                            break;
                        }
                if (!activated)
                    continue;
                const selected = new Obj(undefined, undefined, this.Json.HashContext), fields = new Obj(undefined, undefined, this.Json.HashContext);
                selected.set('type', Node.convertFromValue('object', nativeJsonDomTypes.string));
                selected.set('additionalProperties', Node.convertFromValue(true, nativeJsonDomTypes.boolean));
                selected.set('required', n(n(branch.get('then')).get('required')).deepClone());
                selected.set('properties', fields);
                for (const item of n(selected.get('required')).asArray()) {
                    const name = n(item).getValue(nativeJsonDomTypes.string);
                    fields.set(name, n(properties.get(name)).deepClone());
                }
                this.Check(selected, current, null, pointer, errors, true);
            }
        const annotation = rule.get('$comment');
        if (annotation !== null) {
            const parsed = Node.parse(annotation.getValue(nativeJsonDomTypes.string), undefined, {}, this.Json.HashContext), membership = parsed?.get('membership') ?? null;
            if (membership !== null) {
                const field = n(membership.get('value')).getValue(nativeJsonDomTypes.string), list = n(membership.get('array')).getValue(nativeJsonDomTypes.string);
                if (full || !Node.deepEquals(current.get(field), original instanceof Obj ? original.get(field) : null) || !Node.deepEquals(current.get(list), original instanceof Obj ? original.get(list) : null)) {
                    const choices = current.get(list);
                    let matches = false;
                    if (choices instanceof Arr)
                        for (const item of choices)
                            if (Node.deepEquals(item, current.get(field))) {
                                matches = true;
                                break;
                            }
                    if (!matches)
                        errors.InvalidFields.add('/Config' + pointer + '/' + field);
                }
            }
        }
    }
    static ChangedPaths(original, updated, prefix = '') {
        const paths = new Set(), keys = new Set();
        for (const [key] of n(original))
            keys.add(key);
        for (const [key] of n(updated))
            keys.add(key);
        for (const key of keys) {
            if (original.containsKey(key) === updated.containsKey(key) && Node.deepEquals(original.get(key), updated.get(key)))
                continue;
            const path = prefix + '/' + this.Escape(key), old = original.get(key), current = updated.get(key);
            if (old instanceof Obj && current instanceof Obj)
                for (const nested of this.ChangedPaths(old, current, path))
                    paths.add(nested);
            else
                paths.add(path);
        }
        return paths;
    }
    static Escape(value) { return n(value).replaceAll('~', '~0').replaceAll('/', '~1'); }
}
