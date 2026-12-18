import { requireValue } from '../contracts/values.js';
const visibility = ['hidden', 'show'];
const presets = [...visibility, 'set_background', 'set_border_color', 'set_font_color'];
const displayActions = Object.freeze({
    H: visibility, HR: [...visibility, 'readonly', 'editable'], HSC: [...visibility, 'style_class'],
    HSDI: [...visibility, 'style_class', 'dynamic_icon'], C: presets, CR: [...presets, 'readonly', 'editable']
});
const ordinal = (left, right) => left < right ? -1 : left > right ? 1 : 0;
const child = (value, key) => {
    if (value == null)
        return undefined;
    requireValue(typeof value === 'object' && !Array.isArray(value), 'InvalidControlSchemaStructure', key);
    return value[key];
};
const attributeProperties = (schema) => child(child(child(schema, 'configurations'), 'attrs'), 'properties');
const displaySetting = (properties) => child(properties, 'control_display') ?? child(properties, 'control_display_lite');
function inlineDeclaration(schema) {
    const description = child(child(child(schema, 'configurations'), 'children'), 'description');
    if (typeof description !== 'string' || !description.trimStart().startsWith('{'))
        return undefined;
    const properties = child(child(JSON.parse(description), 'items'), 'properties');
    return { types: child(child(properties, 'type'), 'enum'), attrs: child(child(properties, 'attrs'), 'properties') };
}
export function readAllowedDynamicDisplayActions(properties, inline = false) {
    const setting = displaySetting(properties);
    if (child(setting, inline ? 'type' : 'valueType') !== 'array')
        return [];
    const profile = child(setting, 'displayRuleType');
    requireValue(profile == null || typeof profile === 'string', 'InvalidControlBehaviorMarker', 'displayRuleType');
    return typeof profile === 'string' && Object.hasOwn(displayActions, profile) ? [...displayActions[profile]] : [];
}
export function readControlSchemaBehavior(schema) {
    const controlTypes = child(schema, 'control_types');
    return Array.isArray(controlTypes) ? { controlTypes, allowedDynamicDisplayActions: readAllowedDynamicDisplayActions(attributeProperties(schema)) } : undefined;
}
export function readTargetControlBehavior(schema, type, ownerType) {
    const inline = type !== ownerType;
    const declaration = inline ? inlineDeclaration(schema) : undefined;
    if (inline && (!Array.isArray(declaration?.types) || !declaration.types.includes(type)))
        return undefined;
    const properties = inline ? declaration?.attrs : attributeProperties(schema);
    const validation = child(properties, 'control_validation');
    return { allowedDynamicDisplayActions: readAllowedDynamicDisplayActions(properties, inline),
        customValidation: child(validation, inline ? 'type' : 'valueType') === 'array' && child(validation, 'isControlValidation') === true };
}
function collectCapabilities(schemas, current) {
    const capabilities = new Map();
    const add = (type, properties, inline = false) => {
        const actions = current ? readAllowedDynamicDisplayActions(properties, inline) : [];
        const marker = current ? null : child(displaySetting(properties), 'displayRuleType');
        const validation = child(child(properties, 'control_validation'), 'isControlValidation');
        requireValue(marker == null || typeof marker === 'string', 'InvalidControlBehaviorMarker', type + '/displayRuleType');
        requireValue(validation == null || typeof validation === 'boolean', 'InvalidControlBehaviorMarker', type + '/isControlValidation');
        if (!actions.length && marker == null && validation !== true)
            return;
        const profile = current ? actions.map(action => '`' + action + '`').join(', ') || 'None' : marker ?? 'N';
        capabilities.set(type, { profile, validation: validation === true });
    };
    for (const { type, schema } of schemas) {
        requireValue(typeof type === 'string', 'InvalidControlType', 'type');
        requireValue(schema !== null && typeof schema === 'object' && !Array.isArray(schema), 'InvalidControlSchemaStructure', type);
        add(type, attributeProperties(schema));
        const declaration = inlineDeclaration(schema);
        if (Array.isArray(declaration?.types))
            for (const inlineType of declaration.types)
                if (typeof inlineType === 'string')
                    add(inlineType, declaration.attrs, true);
    }
    return capabilities;
}
/** The version 1.0 worker operation retains its original marker-format contract. */
export function generateControlBehaviorSummary(schemas, newline = '\n') {
    return renderControlBehaviorSummary(schemas, newline, false);
}
export function generateCurrentControlBehaviorSummary(schemas, newline = '\n') {
    return renderControlBehaviorSummary(schemas, newline, true);
}
function renderControlBehaviorSummary(schemas, newline, current) {
    requireValue(newline === '\n' || newline === '\r\n', 'InvalidNewline', 'newline');
    const capabilities = collectCapabilities(schemas, current);
    const groups = new Map();
    for (const [type, capability] of [...capabilities].sort(([a], [b]) => ordinal(a, b))) {
        const key = JSON.stringify([capability.profile, capability.validation]);
        const group = groups.get(key) ?? { capability, types: [] };
        group.types.push(type);
        groups.set(key, group);
    }
    let summary = '## Control capabilities derived from Schema markers\n\n' + (current
        ? 'This snapshot lists the exact actions allowed by the control Schemas and rule tool. Custom validation still requires a nonempty binding.\n\n'
            + '| Control types | Allowed dynamic display actions | Custom validation |\n| --- | --- | --- |\n'
        : 'This snapshot summary is generated from the control Schemas, not maintained separately. '
            + "Use it to resolve each target's displayRuleType and custom validation support during planning; "
            + 'the display type table above defines the exact allowed actions. Validation still requires a nonempty binding.\n\n'
            + '| displayRuleType | Custom validation | Control types |\n| --- | --- | --- |\n');
    for (const { capability, types } of [...groups.values()].sort((a, b) => ordinal(a.capability.profile, b.capability.profile) || Number(a.capability.validation) - Number(b.capability.validation))) {
        const labels = types.map(type => '`' + type + '`').join(', '), validation = capability.validation ? 'yes' : 'no';
        summary += `| ${(current ? [labels, capability.profile, validation] : [capability.profile, validation, labels]).join(' | ')} |${newline}`;
    }
    return summary;
}
