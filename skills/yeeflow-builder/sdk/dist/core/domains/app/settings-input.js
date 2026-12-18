import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema, compileNativeJsonSchema } from '../../json-schema.js';
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const APP_SETTINGS_INPUT_REQUIREMENTS = ['settings-batch/shared-changes.schema.json', ...['app-info', 'styles', 'layout', 'menus', 'appearance'].map(p => p + '/schema.json')].map(p => 'schemas/app/' + p);
export const APPROVED_APP_SETTINGS_INPUT_REQUIREMENTS = Object.freeze(APP_SETTINGS_INPUT_REQUIREMENTS.filter(path => path !== 'schemas/app/menus/schema.json'));
function visit(node, mutate) {
    if (object(node)) {
        mutate(node);
        for (const child of Object.values(node))
            visit(child, mutate);
    }
    else if (Array.isArray(node))
        for (const child of node)
            visit(child, mutate);
}
function rebase(node, prefix) {
    visit(node, schema => {
        delete schema.$schema;
        if (typeof schema.$ref === 'string' && schema.$ref.startsWith('#'))
            schema.$ref = prefix + schema.$ref.slice(1);
    });
}
const properties = (v) => v.properties;
function menuInput(schema) {
    visit(schema, node => {
        if (object(node.properties) && object(node.properties.AppID))
            node.properties.AppID = { oneOf: [structuredClone(node.properties.AppID), { type: 'string', pattern: '^[0-9]+$' }] };
        if (Array.isArray(node.required))
            node.required = node.required.filter(k => !['ID', 'Title', 'Path', 'Key'].includes(String(k)));
    });
    visit(schema, node => { if (Array.isArray(node.required))
        node.required = node.required.filter(k => ['Type', 'ListID'].includes(String(k))); });
    schema.minProperties = 1;
    return schema;
}
/** Complete generated AppSettingsInputSchema, including shared resources, layout, menus and styles. */
export function buildCompleteAppSettingsInputSchema(resources, includeLegacyMenus = true) {
    const document = (section) => JSON.parse(requireFixedResource(resources, `schemas/app/${section}`, 'Schema').content);
    const schema = document('settings-batch/shared-changes.schema.json'), definitions = schema.$defs;
    const addBranch = (section) => schema.oneOf.push({ properties: { section: { const: section }, data: { $ref: '#/$defs/' + section } } });
    for (const section of ['app-info', 'styles']) {
        const input = document(section + '/schema.json');
        delete input.$schema;
        delete input.required;
        input.minProperties = 1;
        if (section === 'styles')
            visit(input, node => { if (node.type === 'object') {
                delete node.required;
                node.minProperties = 1;
            } });
        if (section === 'app-info') {
            delete properties(input).WorkspaceID;
            input.description = "Changes to an existing application's basic information. Submit only changed properties; omitted properties retain their current values.";
        }
        rebase(input, '#/$defs/' + section);
        definitions[section] = input;
        addBranch(section);
    }
    const layout = document('layout/schema.json');
    layout.additionalProperties = false;
    const menuProperties = ['sort', 'sortVer', 'closeautoadd'];
    if (includeLegacyMenus) {
        const menus = menuInput(document('menus/schema.json'));
        rebase(menus, '#/$defs/menuInput');
        definitions.menuInput = menus;
        for (const property of menuProperties)
            properties(layout)[property] = structuredClone(properties(menus)[property]);
    }
    else
        for (const property of menuProperties)
            delete properties(layout)[property];
    const appearance = document('appearance/schema.json'), appearanceDefs = appearance.$defs;
    for (const kind of ['color', 'font']) {
        const item = appearanceDefs[kind], id = properties(item).id;
        id.description = 'Only an existing ID returned by get_app_settings. Omit for creation; code generates IDs and missing platform default records.';
        item.required = [];
        item.anyOf = [{ required: ['id'], minProperties: 2 }, { not: { required: ['id'] }, required: kind === 'color' ? ['label', 'value'] : ['label'] }];
    }
    const navigationBorder = properties(appearanceDefs.border).type;
    navigationBorder.enum.push('default', 'none', 'solid', 'double', 'dotted', 'dashed', 'groove');
    navigationBorder.description = 'Use the requested border name, such as dashed or double. Existing native codes are accepted.';
    appearance.minProperties = 1;
    rebase(appearance, '#/$defs/appearanceInput');
    definitions.appearanceInput = appearance;
    Object.assign(properties(layout), { attrs: { $ref: '#/$defs/appearanceInput' }, defaultLabels: { $ref: '#/$defs/defaultLabels' } });
    if (includeLegacyMenus)
        Object.assign(properties(layout), { reorderMenus: { type: 'boolean' },
            removeEmptyMenuGroupIds: { type: 'array', minItems: 1, uniqueItems: true, items: { type: 'string', minLength: 1 }, description: 'Exact saved IDs of explicitly requested empty navigation menu groups to remove.' } });
    const layoutChanges = includeLegacyMenus ? ['attrs', ...menuProperties, 'customcss', 'removeEmptyMenuGroupIds'] : ['attrs', 'customcss'];
    layout.anyOf = layoutChanges.map(property => ({ required: [property] }));
    layout.if = { required: ['attrs'] };
    layout.then = { required: ['defaultLabels'] };
    definitions.layout = layout;
    addBranch('layout');
    return schema;
}
function records(value) {
    return Array.isArray(value) ? value.length + value.reduce((n, v) => n + records(v), 0)
        : object(value) ? Object.values(value).reduce((n, v) => n + records(v), 0) : 0;
}
/** System.Text.Json's default encoder counts escaped non-ASCII and HTML-sensitive characters. */
function encodedStringLength(value) {
    let bytes = 2;
    for (let index = 0; index < value.length; index++) {
        const code = value.charCodeAt(index);
        bytes += [8, 9, 10, 12, 13, 92].includes(code) ? 2 : code < 32 || code >= 127 || [34, 38, 39, 43, 60, 62, 96].includes(code) ? 6 : 1;
    }
    return bytes;
}
export function appSettingsInputByteCount(section, data) {
    const count = (value) => typeof value === 'string' ? encodedStringLength(value)
        : Array.isArray(value) ? 2 + Math.max(0, value.length - 1) + value.reduce((n, v) => n + count(v), 0)
            : object(value) ? 2 + Math.max(0, Object.keys(value).length - 1) + Object.entries(value).reduce((n, [key, v]) => n + encodedStringLength(key) + 1 + count(v), 0)
                : JSON.stringify(value).length;
    return count({ section, data });
}
function inputLimitFailure(section, data) {
    if (appSettingsInputByteCount(section, data) > 256 * 1024)
        return 'Settings input must not exceed 262144 UTF-8 bytes.';
    return records(data) > 200 ? 'A settings batch must not contain more than 200 submitted records.' : null;
}
export function validateCompleteAppSettingsInput(section, data, resources) {
    const message = inputLimitFailure(section, data);
    if (message != null)
        return { valid: false, message };
    return compileJsonSchema(buildCompleteAppSettingsInputSchema(resources)).evaluate({ section, data });
}
/** Actual AppSettingsInputSchema.Validate diagnostics and decision; retains the existing legacy result API above. */
export function completeAppSettingsInputFailure(section, data, resources, includeLegacyMenus = true) {
    const limited = inputLimitFailure(section, data);
    if (limited != null)
        return limited;
    const result = compileNativeJsonSchema(buildCompleteAppSettingsInputSchema(resources, includeLegacyMenus)).evaluateList({ section, data });
    if (result.valid)
        return null;
    const issues = [...new Set(result.diagnostics.flatMap(detail => Object.values(detail.errors).map(message => `${detail.path}: ${message}`)))].slice(0, 8);
    return 'Settings input does not match its section schema. ' + issues.join('; ');
}
