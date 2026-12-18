import { assertJson, deepFreeze, requireValue } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema, JsonSchemaValidationError } from '../../json-schema.js';
export const PORTAL_SETTINGS_RESOURCE_PATHS = ['schemas/app/service-portal/settings.schema.json', 'schemas/app/appearance/schema.json'];
export class PortalBasicConflictError extends Error {
}
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const same = (a, b) => a === b || a == null && b == null || Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => same(v, b[i]))
    || object(a) && object(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(key => Object.hasOwn(b, key) && same(a[key], b[key]));
export function portalSettingsChanges(next, before) {
    const result = {};
    for (const [key, value] of Object.entries(next))
        if (!before || !Object.hasOwn(before, key) || !same(value, before[key]))
            result[key] = object(value) ? portalSettingsChanges(value, object(before?.[key]) ? before[key] : undefined) : structuredClone(value);
    return result;
}
export function buildCompletePortalSettingsSchema(resources, referenceRoot = '#') {
    const read = (path) => {
        const value = JSON.parse(requireFixedResource(resources, path, 'Schema').content);
        if (!object(value))
            throw new Error('Required Service Portal settings schema must be an object: ' + path);
        return value;
    };
    const settings = read(PORTAL_SETTINGS_RESOURCE_PATHS[0]);
    if (referenceRoot !== '#')
        delete settings.$schema;
    const appearance = read(PORTAL_SETTINGS_RESOURCE_PATHS[1]);
    if (!object(appearance.$defs))
        throw new Error('The shared appearance schema must define $defs.');
    const definitions = {};
    settings.$defs = definitions;
    const resolve = (node) => {
        if (object(node)) {
            const path = node.$ref, prefix = '../appearance/schema.json#/$defs/';
            if (typeof path === 'string' && (path.startsWith(prefix) || path.startsWith('#/$defs/'))) {
                const key = path.slice(path.startsWith(prefix) ? prefix.length : '#/$defs/'.length);
                node.$ref = referenceRoot + '/$defs/' + key;
                if (!Object.hasOwn(definitions, key)) {
                    const definition = appearance.$defs[key];
                    if (definition === undefined || definition === null)
                        throw new Error('Unknown shared appearance definition: ' + key);
                    definitions[key] = structuredClone(definition);
                    resolve(definitions[key]);
                }
            }
            for (const child of Object.values(node))
                resolve(child);
        }
        else if (Array.isArray(node))
            for (const child of node)
                resolve(child);
    };
    resolve(settings);
    return settings;
}
function merge(target, patch) {
    for (const [key, value] of Object.entries(patch)) {
        const previous = target[key];
        if (object(value) && object(previous))
            merge(previous, value);
        else
            target[key] = structuredClone(value);
    }
}
function skipUnchangedArrays(schema, input, baseline, root) {
    const reference = schema.$ref;
    if (typeof reference === 'string' && reference.startsWith('#/$defs/')) {
        const definition = root.$defs[reference.slice('#/$defs/'.length)];
        if (!object(definition))
            throw new Error('The Portal settings array reference must resolve to an object.');
        delete schema.$ref;
        Object.assign(schema, structuredClone(definition));
    }
    for (const keyword of ['anyOf', 'oneOf', 'allOf'])
        if (Array.isArray(schema[keyword]))
            for (const alternative of schema[keyword])
                if (object(alternative))
                    skipUnchangedArrays(alternative, input, baseline, root);
    if (object(input) && object(schema.properties))
        for (const [key, value] of Object.entries(input)) {
            const child = schema.properties[key];
            if (object(child))
                skipUnchangedArrays(child, value, object(baseline) ? baseline[key] : undefined, root);
        }
    if (!Array.isArray(input) || !Array.isArray(baseline) || schema.type !== 'array')
        return;
    const prefix = Array.isArray(schema.prefixItems) ? schema.prefixItems : [];
    schema.prefixItems = prefix;
    for (let index = 0; index < input.length; index++) {
        while (prefix.length <= index)
            prefix.push(schema.items === undefined ? true : structuredClone(schema.items));
        if (index >= baseline.length)
            continue;
        if (same(input[index], baseline[index]))
            prefix[index] = true;
        else {
            const item = input[index], old = baseline[index];
            if (!object(item) || !object(old))
                continue;
            input[index] = portalSettingsChanges(item, old);
            const child = prefix[index];
            if (object(child))
                skipUnchangedArrays(child, input[index], old, root);
        }
    }
}
/** Uses the complete fixed appearance contract and validates changed values while retaining historical arrays. */
export function validateCompletePortalSettings(patch, resources, existing) {
    const input = portalSettingsChanges(patch, existing);
    if (Object.keys(input).length === 0)
        return { valid: true, issues: [] };
    const oldMenu = existing?.['navigator-menu'];
    if (object(input['navigator-menu']) && !Object.hasOwn(input['navigator-menu'], 'position') && object(oldMenu) && oldMenu.position === 'onheader')
        input['navigator-menu'].position = oldMenu.position;
    const menu = input['navigator-menu'];
    if (object(menu) && menu.position === 'onheader' && object(oldMenu) && oldMenu.position !== 'onheader' && object(oldMenu.border)) {
        const border = structuredClone(oldMenu.border);
        if (object(menu.border))
            merge(border, menu.border);
        menu.border = border;
    }
    const schema = buildCompletePortalSettingsSchema(resources);
    skipUnchangedArrays(schema, input, existing, schema);
    return compileJsonSchema(schema).evaluate(input);
}
/** Object patches merge recursively; device arrays replace the supplied device array, preserving its indices. */
export function mergeCompletePortalSettings(existing, patch) {
    const result = structuredClone(existing);
    merge(result, patch);
    return result;
}
/** A field may still be saved when its latest value equals either the approved baseline or the desired value. */
export function verifyPortalBasicPatch(approvedBaseline, latest, patch) {
    const verify = (before, current, desired, path) => {
        for (const [name, value] of Object.entries(desired)) {
            const original = before?.[name], actual = current?.[name];
            if (same(actual, original) || same(actual, value))
                continue;
            const field = path + '.' + name;
            if (object(value) && (object(original) || original == null) && (object(actual) || actual == null))
                verify(object(original) ? original : undefined, object(actual) ? actual : undefined, value, field);
            else
                throw new PortalBasicConflictError(field + ' changed after approval. Review the current value in a new plan.');
        }
    };
    verify(approvedBaseline, latest, patch, 'Portal');
}
export function preparePortalSettings(approved, latest, patch, resources) {
    assertJson({ approved, latest, patch });
    requireValue(object(approved.Settings) && object(latest.Settings) && object(patch), 'PortalSettingsObjectRequired', 'Settings');
    verifyPortalBasicPatch(approved, latest, { Settings: patch });
    const validation = validateCompletePortalSettings(patch, resources, latest.Settings);
    if (!validation.valid)
        throw new JsonSchemaValidationError(validation.issues);
    return deepFreeze({ ...structuredClone(latest), Settings: mergeCompletePortalSettings(latest.Settings, patch) });
}
