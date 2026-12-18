import readShapes from '../contracts/app-native-read-shapes.generated.js';
import { appResourceWriteItems } from '../contracts/app.js';
import { assertJson, canonicalJson, exact, int64, object, requireValue } from '../contracts/values.js';
import pins from '../contracts/native-app.generated.js';
const json = (value) => { assertJson(value); return value; };
const same = (a, b) => a === b || a !== undefined && b !== undefined && canonicalJson(json(a)) === canonicalJson(json(b));
/** Reflection arrays do not express arbitrary extra fields. Refuse them rather than stripping a full baseline. */
function carrier(value, rawSchema, path, category) {
    const schema = object(rawSchema, 'schema'), type = String(schema.Type);
    const memberPath = path.replace(/^(?:items|baseline)\/\d+\//, '').replace(/\/\d+(?=\/|$)/g, '/*');
    const nullable = readShapes.nullableTextPaths[category];
    if (value === null && type === 'string' && schema.Format === 'String' && nullable?.includes(memberPath))
        return;
    const nullableJson = readShapes.nullableJsonPaths[category];
    if (value === null && type === 'string' && schema.Format === 'String' && nullableJson?.includes(memberPath))
        return;
    requireValue(type === 'any' || (type === 'array' ? Array.isArray(value) : type === 'object' ? value !== null && typeof value === 'object' && !Array.isArray(value) : typeof value === type), 'AppWireType', path);
    if (schema.Format === 'Int64')
        int64(value, path);
    if (schema.Format === 'Int32')
        requireValue(Number.isInteger(value) && Number(value) >= -2147483648 && Number(value) <= 2147483647, 'AppWireInt32', path);
    if (Array.isArray(value))
        value.forEach((v, i) => carrier(v, schema.Items, path + '/' + i, category));
    else if (type === 'object') {
        const properties = object(schema.Properties, 'properties');
        for (const [key, v] of Object.entries(object(value, path))) {
            requireValue(Object.hasOwn(properties, key), 'AppWireUnknownMember', path + '/' + key);
            carrier(json(v), properties[key], path + '/' + key, category);
        }
    }
}
export function decodeAppBaseline(wireValue, identity, responseHash) {
    const wire = structuredClone(object(wireValue, 'Data'));
    requireValue(wire.ID === identity.applicationId && wire.WorkspaceID === identity.workspaceId && typeof wire.Title === 'string', 'AppBaselineOwnerMismatch', 'Data');
    const definition = { ...wire };
    if (typeof wire.LayoutView === 'string')
        definition.LayoutView = json(object(JSON.parse(wire.LayoutView), 'LayoutView'));
    else
        requireValue(wire.LayoutView === undefined || wire.LayoutView === null, 'AppLayoutEncodingMismatch', 'LayoutView');
    return { identity: structuredClone(identity), definition, wire, responseHash, complete: true, source: 'IndependentMcpRead' };
}
/** Re-encode only a changed JSON string. Untouched strings and all other fields remain byte-for-byte. */
export function encodeApp(prepared, baseline) {
    requireValue(!Array.isArray(prepared.definition) && ['Info', 'Appearance', 'Menus', 'Css'].includes(prepared.category), 'WrongAppCodecCategory', 'category');
    const definition = prepared.definition;
    requireValue(prepared.operation === 'Create' ? !baseline && !prepared.identity && !Object.hasOwn(definition, 'ID')
        : !!baseline && !!prepared.identity && same(prepared.identity, baseline.identity) && same(prepared.baseline, baseline.definition)
            && definition.ID === prepared.identity.applicationId, 'AppCodecIdentityMismatch', 'baseline');
    const wire = { ...structuredClone(baseline?.wire ?? {}), ...structuredClone(definition) };
    if (Object.hasOwn(definition, 'LayoutView'))
        wire.LayoutView = baseline && same(definition.LayoutView, baseline.definition.LayoutView)
            ? baseline.wire.LayoutView : definition.LayoutView === null ? null : JSON.stringify(definition.LayoutView);
    exact(wire, ['Title', 'WorkspaceID'], ['ID', 'Description', 'IconUrl', 'LayoutView', 'Perms', 'Themes'], 'application');
    requireValue(wire.WorkspaceID === prepared.workspaceId && typeof wire.Title === 'string' && wire.Title.trim().length > 0, 'AppCodecWorkspaceMismatch', 'WorkspaceID');
    for (const key of ['Description', 'IconUrl', 'LayoutView'])
        requireValue(wire[key] === undefined || wire[key] === null || typeof wire[key] === 'string', 'AppWireType', key);
    if (Object.hasOwn(wire, 'ID'))
        int64(wire.ID);
    if (wire.Perms !== undefined && wire.Perms !== null) {
        requireValue(Array.isArray(wire.Perms), 'AppWireType', 'Perms');
        for (const raw of wire.Perms) {
            const perm = exact(raw, ['Perm', 'PermType', 'PermObjID'], [], 'Perms');
            int64(perm.PermObjID);
            requireValue(typeof perm.Perm === 'number' && [1, 2, 4].includes(perm.Perm)
                && typeof perm.PermType === 'number' && [1, 2, 3].includes(perm.PermType), 'AppWirePermissionLevel', 'Perms');
        }
    }
    if (wire.Themes !== undefined && wire.Themes !== null) {
        requireValue(Array.isArray(wire.Themes), 'AppWireType', 'Themes');
        for (const raw of wire.Themes) {
            const theme = exact(raw, [], ['ID', 'Type', 'Name', 'Description', 'Config', 'Ext'], 'Themes');
            for (const key of ['ID', 'Name', 'Description', 'Config', 'Ext'])
                requireValue(theme[key] === undefined || theme[key] === null || typeof theme[key] === 'string', 'AppWireType', 'Themes/' + key);
            requireValue(theme.Type === undefined || theme.Type === 0 || theme.Type === 1, 'AppWireThemeType', 'Themes/Type');
        }
    }
    // The payload can preserve the read permissions/themes; no candidate can authorize their modification.
    if (baseline)
        for (const key of ['Perms', 'Themes'])
            requireValue(same(wire[key] ?? null, baseline.wire[key] ?? null), 'AppUnapprovedPermissionOrThemeChange', key);
    else
        requireValue(!Object.hasOwn(wire, 'Perms') && !Object.hasOwn(wire, 'Themes') && !Object.hasOwn(wire, 'LayoutView'), 'AppCreateShellOnly', 'application');
    return json({ workspaceId: prepared.workspaceId, application: wire });
}
function strings(record, properties, baseline, domain) {
    for (const key of ['Config', 'Ext'])
        if (Object.hasOwn(record, key) && properties[key] && object(properties[key], key).Type === 'string')
            record[key] = baseline && domain && same(record[key], domain[key])
                ? baseline[key] : typeof record[key] === 'string' || record[key] === null ? record[key] : JSON.stringify(record[key]);
}
/** Decode only reflected Int32 scalars. IDs, opaque strings and dynamic JSON keep their original representation. */
function nativeReadScalars(value, rawSchema, path) {
    const schema = object(rawSchema, 'schema');
    if (schema.Format === 'Int32') {
        let numeric = value;
        if (typeof value === 'string') {
            requireValue(/^(?:0|[1-9][0-9]*|-[1-9][0-9]*)$/.test(value) && value.length <= 11, 'AppNativeInt32Read', path);
            numeric = Number(value);
        }
        requireValue(typeof numeric === 'number' && Number.isInteger(numeric) && numeric >= -2147483648 && numeric <= 2147483647, 'AppNativeInt32Read', path);
        return numeric;
    }
    if (schema.Type === 'array' && Array.isArray(value))
        return value.map((v, index) => nativeReadScalars(v, schema.Items, path + '/' + index));
    if (schema.Type === 'object' && value !== null && typeof value === 'object' && !Array.isArray(value)) {
        const properties = object(schema.Properties, 'properties'), result = structuredClone(value);
        for (const [key, v] of Object.entries(result))
            if (properties[key])
                result[key] = nativeReadScalars(v, properties[key], path + '/' + key);
        return result;
    }
    return structuredClone(value);
}
export function decodeAppResourceBaseline(category, value) {
    requireValue(['Theme', 'Group', 'Metadata', 'Tag'].includes(category) && Array.isArray(value), 'IncompleteAppResourceBaseline', 'Data');
    const wire = structuredClone(value).map(v => { assertJson(v); return object(v, 'item'); });
    const definition = nativeReadScalars(json(wire), pins.staticContracts[category].Schema, 'baseline');
    if (category === 'Theme')
        for (const item of definition.filter(v => v.Type === 0))
            for (const key of ['Config', 'Ext']) {
                requireValue(typeof item[key] === 'string', 'AppThemeEncodingMismatch', key);
                item[key] = json(object(JSON.parse(item[key]), key));
            }
    return { category, wire, definition: definition };
}
export function encodeAppResources(prepared, baseline, mode = 'FullBatch') {
    requireValue(prepared.operation === 'Update' && prepared.identity && Array.isArray(prepared.definition) && prepared.category === baseline.category
        && same(prepared.baseline, baseline.definition), 'AppResourceCodecMismatch', 'baseline');
    requireValue(same(decodeAppResourceBaseline(baseline.category, baseline.wire).definition, baseline.definition), 'AppResourceBaselineDefinitionMismatch', 'baseline');
    requireValue(mode === 'FullBatch' || mode === 'ChangedOnly', 'AppResourceWriteMode', 'mode');
    if (mode === 'FullBatch')
        carrier(nativeReadScalars(json(baseline.wire), pins.staticContracts[baseline.category].Schema, 'baseline'), pins.staticContracts[baseline.category].Schema, 'baseline', baseline.category);
    const category = baseline.category, idKey = category === 'Metadata' ? 'CategoryID' : 'ID', items = structuredClone(mode === 'ChangedOnly' ? appResourceWriteItems(prepared) : prepared.definition);
    for (const record of items) {
        const index = baseline.wire.findIndex(v => v[idKey] === record[idKey]);
        const properties = object(pins.staticContracts[category].Schema.Items.Properties, 'properties');
        strings(record, properties, baseline.wire[index], baseline.definition[index]);
        const nested = category === 'Metadata' ? 'Metadatas' : category === 'Tag' ? 'Tags' : undefined;
        if (nested) {
            const childProperties = object(object(object(properties[nested], nested).Items, 'items').Properties, 'properties');
            for (const raw of record[nested])
                strings(object(raw, 'item'), childProperties);
        }
    }
    carrier(json(items), pins.staticContracts[category].Schema, 'items', category);
    return json({ applicationId: prepared.identity.applicationId, resourceType: category, items, deleteMissing: false });
}
