import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { NativeAppConfigurationSupport } from './native-configuration-support.js';
import { nativeServicePortalUpdateChanges } from './native-service-portal-update-changes.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const referencePath = (node) => {
    if (!(node instanceof NativeJsonDomValue))
        return { Success: false, Value: null };
    const result = node.tryGetValue(nativeJsonDomTypes.string);
    return { Success: result.success, Value: result.value };
};
/** Whole ServicePortalSettingsContract.cs: fixed snapshot schema resolution, recursive unchanged-array handling and validation. */
export class NativeServicePortalSettingsContract {
    Bindings;
    static SettingsPath = 'schemas/app/service-portal/settings.schema.json';
    static AppearancePath = 'schemas/app/appearance/schema.json';
    static AppearanceReference = '../appearance/schema.json#/$defs/';
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Object() { return new NativeJsonDomObject(undefined, undefined, this.Bindings.HashContext); }
    Array() { return new NativeJsonDomArray(undefined, undefined, this.Bindings.HashContext); }
    Build(snapshot, referenceRoot = '#') {
        const read = (path) => {
            const content = this.Bindings.Query.SingleOrDefault(n(snapshot).Resources, resource => n(resource).RelativePath === path)?.Content
                ?? invalid('Required Service Portal settings schema is unavailable: ' + path);
            return n(NativeJsonDomNode.parse(content, undefined, {}, this.Bindings.HashContext)).asObject();
        };
        const settings = read(NativeServicePortalSettingsContract.SettingsPath);
        if (referenceRoot !== '#')
            settings.remove('$schema');
        const sourceDefinitions = n(read(NativeServicePortalSettingsContract.AppearancePath).get('$defs')).asObject();
        const definitions = this.Object();
        settings.set('$defs', definitions);
        const resolve = (node) => {
            if (node instanceof NativeJsonDomObject) {
                const reference = referencePath(node.get('$ref'));
                if (reference.Success && (n(reference.Value).startsWith(NativeServicePortalSettingsContract.AppearanceReference) || n(reference.Value).startsWith('#/$defs/'))) {
                    const path = n(reference.Value), key = path.slice(path.startsWith(NativeServicePortalSettingsContract.AppearanceReference)
                        ? NativeServicePortalSettingsContract.AppearanceReference.length : '#/$defs/'.length);
                    node.set('$ref', NativeJsonDomValue.create((referenceRoot ?? '') + '/$defs/' + key, nativeJsonDomTypes.string));
                    if (!definitions.containsKey(key)) {
                        const definition = sourceDefinitions.get(key)?.deepClone() ?? invalid('Unknown shared appearance definition: ' + key);
                        definitions.set(key, definition);
                        resolve(definition);
                    }
                }
                for (const [, value] of Array.from(node))
                    resolve(value);
            }
            else if (node instanceof NativeJsonDomArray)
                for (const value of node)
                    resolve(value);
        };
        resolve(settings);
        return settings;
    }
    SkipUnchangedArrayValues(schema, input, baseline, root) {
        const reference = referencePath(n(schema).get('$ref'));
        if (reference.Success && n(reference.Value).startsWith('#/$defs/')) {
            const definition = n(n(n(root).get('$defs')).get(n(reference.Value).slice('#/$defs/'.length))).asObject();
            schema.remove('$ref');
            for (const [key, value] of definition)
                schema.set(key, value?.deepClone() ?? null);
        }
        for (const keyword of ['anyOf', 'oneOf', 'allOf']) {
            const alternatives = schema.get(keyword);
            if (alternatives instanceof NativeJsonDomArray)
                for (const alternative of alternatives)
                    if (alternative instanceof NativeJsonDomObject)
                        this.SkipUnchangedArrayValues(alternative, input, baseline, root);
        }
        if (input instanceof NativeJsonDomObject) {
            const properties = schema.get('properties');
            if (properties instanceof NativeJsonDomObject)
                for (const [key, value] of Array.from(input)) {
                    const child = properties.get(key);
                    if (child instanceof NativeJsonDomObject)
                        this.SkipUnchangedArrayValues(child, value, baseline instanceof NativeJsonDomObject ? baseline.get(key) : null, root);
                }
        }
        if (!(input instanceof NativeJsonDomArray) || !(baseline instanceof NativeJsonDomArray))
            return;
        if (schema.get('type')?.toString() !== 'array')
            return;
        const original = schema.get('prefixItems');
        let prefix = original instanceof NativeJsonDomArray ? original : this.Array();
        schema.set('prefixItems', prefix.parent === null ? prefix : prefix.deepClone());
        prefix = n(schema.get('prefixItems')).asArray();
        for (let index = 0; index < input.count; index++) {
            while (prefix.count <= index)
                prefix.add(schema.get('items')?.deepClone() ?? NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean));
            if (index >= baseline.count)
                continue;
            if (NativeJsonDomNode.deepEquals(input.getAt(index), baseline.getAt(index)))
                prefix.setAt(index, NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean));
            else {
                const updated = input.getAt(index), previous = baseline.getAt(index);
                if (updated instanceof NativeJsonDomObject && previous instanceof NativeJsonDomObject) {
                    input.setAt(index, nativeServicePortalUpdateChanges(updated, previous));
                    const child = prefix.getAt(index);
                    if (child instanceof NativeJsonDomObject)
                        this.SkipUnchangedArrayValues(child, input.getAt(index), previous, root);
                }
            }
        }
    }
    Validate(snapshot, patch, existing) {
        const input = nativeServicePortalUpdateChanges(patch, existing);
        if (input.count === 0)
            return;
        const menu = input.get('navigator-menu');
        if (menu instanceof NativeJsonDomObject && !menu.containsKey('position')) {
            const baseline = existing?.get('navigator-menu');
            if (baseline instanceof NativeJsonDomObject) {
                const position = baseline.get('position');
                if (position !== null && position.toString() === 'onheader')
                    menu.set('position', position.deepClone());
            }
        }
        const changedMenu = input.get('navigator-menu');
        if (changedMenu instanceof NativeJsonDomObject && changedMenu.get('position')?.toString() === 'onheader') {
            const oldMenu = existing?.get('navigator-menu');
            if (oldMenu instanceof NativeJsonDomObject && oldMenu.get('position')?.toString() !== 'onheader') {
                const oldBorder = oldMenu.get('border');
                if (oldBorder instanceof NativeJsonDomObject) {
                    const border = oldBorder.deepClone().asObject(), patchBorder = changedMenu.get('border');
                    if (patchBorder instanceof NativeJsonDomObject)
                        NativeAppConfigurationSupport.Merge(border, patchBorder);
                    changedMenu.set('border', border);
                }
            }
        }
        const schema = this.Build(snapshot);
        this.SkipUnchangedArrayValues(schema, input, existing, schema);
        const validator = compileNativeJsonSchemaRaw(schema.toJsonString());
        const validation = validator.evaluateListText(this.Bindings.Serialization.SerializeDefaultNodeToElement(input).getRawText());
        if (validation.valid)
            return;
        const seen = new Set(), errors = [];
        outer: for (const diagnostic of validation.diagnostics)
            for (const message of Object.values(diagnostic.errors)) {
                const text = diagnostic.path + ': ' + message;
                if (seen.has(text))
                    continue;
                seen.add(text);
                errors.push(text);
                if (errors.length === 8)
                    break outer;
            }
        throw new NativeChildRuntimeError('ArgumentException', 'Portal.Settings does not match its schema. ' + errors.join('; '));
    }
}
