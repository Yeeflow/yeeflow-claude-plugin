import { NativeChildAgentStartMode, nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeFormJsonPointer, NativeJsonDomNode, NativeJsonDomValue, evaluateEmbeddedSchema, nativeFormDomNode, nativeFormDomView, nativeFormFindById, nativeJsonDomTypes, nativeControlStyleParentContextJsonType, nativeControlStyleParentFrameKind } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeFormContextSupport, NativeFormControlMutationSupport } from './native-form-context-support.js';
import { getRequiredApplicationScopeFromToolContext, NativeApplicationScopeValidationError } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { nativeContextFrameData } from './native-context-scope.js';
import { NativeWorkflowControlAgentContext } from './native-control-context.js';
const artifactType = 'workflow-control-style-changes';
export async function readNativeApplicationStyleOptions(bindings, includeFonts, includeColors, signal) {
    const empty = { fonts: [], colors: [] };
    const host = bindings.HostServices?.AppResources;
    if (host == null || bindings.RunContext == null)
        return empty;
    let scope;
    try {
        scope = getRequiredApplicationScopeFromToolContext(bindings);
    }
    catch (error) {
        if (error instanceof NativeApplicationScopeValidationError)
            return empty;
        throw error;
    }
    let app;
    try {
        app = await host.GetAppAsync(signal);
    }
    catch (error) {
        if (error instanceof NativeChildRuntimeError && error.exceptionType === 'NotSupportedException')
            return empty;
        throw error;
    }
    if (app == null)
        return empty;
    if (app.ID.toString() !== scope.ListSetId)
        throw new Error('The style application query returned another scope.');
    const layout = app.LayoutView == null ? null : JSON.parse(app.LayoutView.getRawText());
    return applicationStyleOptions(layout, includeFonts, includeColors);
}
export function applicationStyleOptions(layout, includeFonts, includeColors) {
    const attrs = isObject(layout) && isObject(layout.attrs) ? layout.attrs : {};
    function read(section, color) {
        const entries = attrs[section];
        if (entries == null)
            return [];
        if (!Array.isArray(entries))
            throw new Error(`${section} must be an array.`);
        const options = [];
        for (const entry of entries) {
            if (entry == null)
                continue;
            if (!isObject(entry) || (entry.label != null && typeof entry.label !== 'string'))
                throw new Error(`Invalid ${section} label.`);
            if (typeof entry.label !== 'string' || entry.label.trim().length === 0)
                continue;
            const normalized = entry.label.replace(/\s+/g, '_');
            const key = color ? entry.id === 'extra-color-1' || entry.id === 'extra-color-2'
                ? `var(--c--${entry.id})` : `var(--cus-c--${normalized})` : `cus-f--${normalized}`;
            options.push({ key, label: entry.label });
        }
        const counts = new Map();
        for (const option of options)
            counts.set(option.key, (counts.get(option.key) ?? 0) + 1);
        return options.filter(option => counts.get(option.key) === 1);
    }
    return { fonts: includeFonts ? read('CustomFonts', false) : [], colors: includeColors ? read('CustomColors', true) : [] };
}
export async function readNativeCustomTypographyOptions(bindings, signal) {
    return (await readNativeApplicationStyleOptions(bindings, true, false, signal)).fonts;
}
export function mergeNativeColorOptions(defaults, custom) {
    return [...new Map([...defaults, ...custom].map(option => [option.key, option])).values()];
}
function colorPaths(schema, path = '') {
    const paths = new Set(schema.$comment === 'global-color' ? [path] : []);
    if (isObject(schema.properties))
        for (const [name, child] of Object.entries(schema.properties))
            if (isObject(child))
                for (const member of colorPaths(child, `${path}/${name.replaceAll('~', '~0').replaceAll('/', '~1')}`))
                    paths.add(member);
    for (const keyword of ['oneOf', 'anyOf', 'allOf'])
        if (Array.isArray(schema[keyword]))
            for (const child of schema[keyword])
                if (isObject(child))
                    for (const member of colorPaths(child, path))
                        paths.add(member);
    return [...paths];
}
function prepareColorChanges(fields, changes, control, options) {
    const appliedColors = {};
    const custom = new Set();
    let allowed;
    for (const { path, value } of changes) {
        const members = fields.get(path)?.colorPaths;
        if (!members?.length)
            continue;
        const previous = readPointer(control, path);
        for (const member of members) {
            const color = member === '' ? value : readPointer(value, member);
            const oldColor = member === '' ? previous : readPointer(previous ?? null, member);
            if (typeof color !== 'string' || color === oldColor)
                continue;
            appliedColors[path + member] = color;
            const isCustom = color.startsWith('var(--cus-c--');
            if (!isCustom && !color.startsWith('var(--c--'))
                continue;
            allowed ??= new Set(options.map(option => option.key));
            if (!allowed.has(color))
                throw new Error('Unknown global color reference. Use an available color option.');
            if (isCustom)
                custom.add(color);
        }
    }
    return { appliedColors, colorReferences: [...custom] };
}
export function bindNativeCustomTypographyOptions(fields, options) {
    return fields.map(field => field.path === field.typographyPath ? { ...field, typographyOptions: options,
        schema: { ...field.schema, enum: [...field.schema.enum, ...options.map(option => option.key)] } } : field);
}
function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function readPointer(root, path) {
    let current = root;
    for (const part of NativeFormJsonPointer.Parse(path)) {
        if (!isObject(current) || !Object.hasOwn(current, part))
            return undefined;
        current = current[part];
    }
    return current;
}
export async function readNativeControlStyleCatalog(catalog, scopes, type, target, mode, state, signal, parentType) {
    async function load(path) {
        const document = await catalog.GetAsync(path, scopes, signal);
        if (document === null)
            throw new Error(`Style resource '${path}' is unavailable.`);
        return document.Content;
    }
    async function loadSchema(path) {
        if (!path.startsWith('schemas/control/shared/') || path.includes('..') || path.includes('\\'))
            throw new Error(`Invalid shared control schema reference '${path}'.`);
        return JSON.parse(await load(path));
    }
    const directory = JSON.parse(await load('schemas/control/styles/catalog.json'));
    let fontFamilySchema;
    if (directory.version !== 1)
        throw new Error('Unsupported control style catalog version.');
    const seen = new Set(), fields = [];
    const unavailable = [];
    const ids = Object.hasOwn(directory.index, type) ? directory.index[type] : [];
    for (const id of ids) {
        for (const rule of directory.groups[id].configurations) {
            const location = { path: rule.path, target: rule.target, mode: rule.mode ?? null, state: rule.state ?? null };
            if (seen.has(rule.path))
                throw new Error(`Duplicate style path '${rule.path}' for '${type}'.`);
            seen.add(rule.path);
            if ((target != null && target !== location.target) || (mode != null && location.mode != null && mode !== location.mode)
                || (state != null && state !== location.state))
                continue;
            if (rule.review != null || !matchesParent(rule.condition, parentType)) {
                unavailable.push({ ...location, availability: 'unsupported', reason: rule.review ?? rule.condition ?? null });
                continue;
            }
            let schema = rule.enum === undefined ? { type: rule.valueType } : { type: 'string', enum: Object.keys(rule.enum) };
            const schemaRef = rule.schemaRefByControl?.[type] ?? rule.schemaRef;
            if (schemaRef !== undefined) {
                schema = await loadSchema(schemaRef);
            }
            if (schemaRef === 'schemas/control/shared/typography.json') {
                const definitions = schema.$defs;
                const referenceSchema = definitions?.globalTypography;
                if (referenceSchema)
                    fields.push({ ...location, description: referenceSchema.description, device: true,
                        schema: structuredClone(referenceSchema), condition: rule.condition ?? null, typographyPath: rule.path });
                const properties = schema.properties;
                for (const [name, member] of Object.entries(properties ?? {})) {
                    if (!member)
                        throw new Error(`Missing nested style field '${rule.path}/${name}'.`);
                    const child = name === 'fam' && directory.fontFamilySchemaRef !== undefined
                        ? fontFamilySchema ??= await loadSchema(directory.fontFamilySchemaRef) : member;
                    const alternatives = child.oneOf;
                    const device = alternatives?.some(candidate => candidate.type === 'array') ?? false;
                    fields.push(withSpacingVariables({ ...location, path: `${rule.path}/${name}`, description: child.description,
                        device, schema: deviceSchema(child, device), condition: rule.condition ?? null, typographyPath: rule.path }, directory.systemSpacingVariables));
                }
            }
            else {
                const spacingVariables = rule.useSystemSpacingVariables ? directory.systemSpacingVariables
                    : rule.spacingVariables ?? directory.systemSpacingVariables;
                if (rule.useSystemSpacingVariables && spacingVariables === undefined)
                    throw new Error('Missing system spacing variables in the control style catalog.');
                const fieldSchema = deviceSchema(schema, rule.allowDevice === true);
                const colors = rule.isColor ? [''] : colorPaths(fieldSchema);
                fields.push(withSpacingVariables({ ...location, description: rule.description,
                    device: rule.allowDevice === true, schema: fieldSchema, colorPaths: colors.length > 0 ? colors : null,
                    condition: rule.condition ?? null, requiredStringMembers: null,
                    ...(rule.enum === undefined ? {} : { enumLabels: rule.enum }) }, spacingVariables));
            }
        }
    }
    let colorOptions = [];
    if (fields.some(field => (field.colorPaths?.length ?? 0) > 0) && directory.globalColorOptionsRef !== undefined) {
        const schema = await loadSchema(directory.globalColorOptionsRef);
        colorOptions = schema.oneOf.map(option => ({ key: option.const, label: option.title }));
    }
    return { fields, unavailable, colorOptions };
}
export function fieldsForLayout(control, fields) {
    if (control.type !== 'list')
        return fields;
    const attrs = isObject(control.attrs) ? control.attrs : {};
    const pattern = attrs['list-pattern'], layout = attrs['list-display-preference'];
    const dynamic = pattern === 'dynamic' || (!pattern && layout === 'dynamic');
    const table = layout !== 'card', card = layout !== 'list';
    const summary = Array.isArray(attrs['list-fields-summary']) && attrs['list-fields-summary'].length > 0;
    return fields.filter(({ target, path }) => {
        switch (target) {
            case 'body': return dynamic && table;
            case 'items': return dynamic && card;
            case 'footer': return dynamic;
            case 'card': return !dynamic && card;
            case 'add':
            case 'delete':
            case 'fallback': return !dynamic;
            case 'header': return table && (dynamic || !path.endsWith('/iconColor') && !path.endsWith('/sortingColor'));
            case 'table':
                if (!table)
                    return false;
                switch (path.split('/')[3]) {
                    case 'tw':
                    case 'twu':
                    case 'ta':
                    case 'cwt': return true;
                    case 'border':
                    case 'row': return !dynamic;
                    case 'summary':
                    case 'title':
                    case 'value': return !dynamic && summary;
                    default: return dynamic;
                }
            default: return true;
        }
    });
}
function matchesParent(condition, parentType) {
    return condition == null || (condition === 'parent-grid' && parentType === 'flex_grid')
        || (condition === 'parent-container' && parentType === 'container');
}
function deviceSchema(schema, device) {
    const alternatives = schema.oneOf;
    if (!device || !alternatives?.some(candidate => candidate.type === 'array'))
        return schema;
    const scalar = alternatives.filter(candidate => candidate.type !== 'array');
    if (scalar.length !== 1)
        throw new Error('The device style has no unique single-device schema.');
    return scalar[0];
}
function withSpacingVariables(field, variables) {
    if (!variables?.length)
        return field;
    const keys = variables.map(variable => variable.key);
    return allowVariables(field.schema) ? { ...field, spacingVariables: variables } : field;
    function allowVariables(child) {
        const types = Array.isArray(child.type) ? child.type : [child.type];
        if (types.includes('number') || types.includes('integer')) {
            if (!types.includes('string')) {
                const numeric = { ...child };
                for (const key of Object.keys(child))
                    delete child[key];
                child.anyOf = [numeric, { enum: keys }];
            }
            return true;
        }
        const properties = isObject(child.properties) ? Object.values(child.properties) : [];
        const alternatives = [child.oneOf, child.anyOf].flatMap(value => Array.isArray(value) ? value : []);
        let supportsVariables = false;
        for (const member of [...properties, child.items, ...alternatives]) {
            if (isObject(member) && allowVariables(member))
                supportsVariables = true;
        }
        return supportsVariables;
    }
}
function merge(previous, next, path, schema) {
    if (!Array.isArray(next) && schema !== undefined) {
        const singleDeviceSchema = deviceSchema(schema, true);
        if (singleDeviceSchema !== schema)
            return mergeSlot(previous, 1, next, path, singleDeviceSchema);
    }
    if (!isObject(next))
        return structuredClone(next);
    if (previous != null && !isObject(previous))
        throw new Error(`Cannot merge the existing style object at '${path}'.`);
    const result = Object.assign(Object.create(null), structuredClone(previous ?? {}));
    const properties = schema?.properties;
    for (const [key, value] of Object.entries(next))
        result[key] = value === null ? null : merge(result[key], value, `${path}/${key}`, properties?.[key]);
    return result;
}
function readDeviceSlots(current, path) {
    let slots;
    if (Array.isArray(current)) {
        if (current.length < 2 || current.length > 4 || current[0] !== null)
            throw new Error(`Cannot merge the existing device values at '${path}'.`);
        slots = structuredClone(current);
    }
    else if (isObject(current) && Object.keys(current).length > 0 && Object.keys(current).every(key => ['1', '2', '3'].includes(key))) {
        slots = [null, current['1'] ?? null, current['2'] ?? null, current['3'] ?? null].map(value => structuredClone(value));
    }
    else {
        slots = [null, structuredClone(current ?? null), null, null];
    }
    while (slots.length < 4)
        slots.push(null);
    return slots;
}
function mergeSlot(current, slot, value, path, schema) {
    const slots = readDeviceSlots(current, path);
    slots[slot] = merge(slots[slot], value, path, schema);
    return slots;
}
const typographyDeviceFields = new Set(['size', 'sizeu', 'lh', 'lhu', 'ls', 'lsu']);
function mergeTypographySlot(current, slot, value, path) {
    const slots = mergeSlot(current, slot, value, path);
    if (path.startsWith('/attrs/heads/ty/'))
        while (slots.length > 2 && slots.at(-1) === null)
            slots.pop();
    return slots;
}
function readTypography(previous, editedFields, path) {
    function readLocal(value) {
        if (value == null)
            return {};
        if (isObject(value))
            return structuredClone(value);
        throw new Error('The typography is not a local object.');
    }
    if (typeof previous === 'string')
        return {};
    if (isObject(previous) && Object.keys(previous).length > 0 && Object.keys(previous).every(key => ['1', '2', '3'].includes(key)))
        return readTypography(readDeviceSlots(previous, path), editedFields, path);
    if (!Array.isArray(previous))
        return readLocal(previous);
    const slots = readDeviceSlots(previous, path);
    if (slots.some(value => typeof value === 'string'))
        return {};
    const desktop = readLocal(slots[1]);
    const local = structuredClone(desktop);
    for (const slot of [2, 3]) {
        if (slots[slot] == null)
            continue;
        const device = readLocal(slots[slot]);
        for (const field of new Set([...Object.keys(desktop), ...Object.keys(device)])) {
            if (!typographyDeviceFields.has(field)) {
                if (!editedFields.has(field) && JSON.stringify(desktop[field]) !== JSON.stringify(device[field]))
                    throw new Error(`Cannot convert legacy typography with different device values for '${field}'.`);
                continue;
            }
            const values = readDeviceSlots(device[field], `${path}/${field}`);
            const value = values[slot] ?? values[1];
            if (value != null)
                local[field] = mergeTypographySlot(local[field], slot, value, `${path}/${field}`);
            else if (desktop[field] != null)
                throw new Error(`Cannot preserve a legacy typography device default for '${field}'.`);
        }
    }
    return local;
}
function mergeTypography(previous, edits, path) {
    const editedFields = new Set(edits.map(edit => edit.field));
    const local = readTypography(previous, editedFields, path);
    // Resolve desktop first for size and unit dependencies on inheriting devices.
    for (const slot of [1, 2, 3]) {
        const device = edits.filter(edit => edit.slot === slot);
        if (device.length === 0)
            continue;
        for (const { field, value } of device.sort((first, second) => first.field.localeCompare(second.field))) {
            local[field] = typographyDeviceFields.has(field) ? mergeTypographySlot(local[field], slot, value, `${path}/${field}`) : structuredClone(value);
        }
        if (device.some(edit => edit.field === 'size' || edit.field === 'sizeu')) {
            const sizes = readDeviceSlots(local.size, `${path}/size`);
            const units = readDeviceSlots(local.sizeu, `${path}/sizeu`);
            const size = sizes[slot] ?? sizes[1], usesCalc = (units[slot] ?? units[1]) === 'calc';
            const requiredUnit = typeof size === 'number' && usesCalc ? 'px'
                : typeof size === 'string' && !usesCalc && size.includes('(') ? 'calc' : null;
            if (requiredUnit !== null) {
                if (device.some(edit => edit.field === 'sizeu'))
                    throw new Error('The font size is incompatible with its CSS unit.');
                local.sizeu = mergeTypographySlot(local.sizeu, slot, requiredUnit, `${path}/sizeu`);
            }
        }
    }
    return local;
}
export function normalizeNativeControlStyleProposal(fields, changes) {
    if (!Array.isArray(changes) || changes.length === 0 || changes.length > 30)
        throw new Error('Provide between 1 and 30 style changes.');
    const rules = new Map(fields.map(field => [field.path, field]));
    const entries = [];
    for (const change of changes) {
        if (!isObject(change) || Object.keys(change).some(key => !['path', 'value', 'device'].includes(key))
            || typeof change.path !== 'string' || change.value == null)
            throw new Error('The proposal contains an unsupported style path or value.');
        if (change.device != null && typeof change.device !== 'string')
            throw new Error(`Invalid device at '${change.path}'.`);
        const device = typeof change.device === 'string' ? change.device : null;
        const direct = rules.get(change.path);
        if (direct !== undefined) {
            entries.push({ change: { path: change.path, value: structuredClone(change.value), device }, source: change.path, field: direct, device, alias: false });
            continue;
        }
        const source = change.path;
        const parents = fields.filter(field => field.colorPaths?.some(member => member.length > 0 && field.path + member === source)
            && colorPaths(field.schema).some(member => member.length > 0 && field.path + member === source));
        if (parents.length !== 1) {
            const suggestions = fields.filter(field => source.startsWith(field.path + '/')).map(field => field.path);
            throw new Error(`Unsupported style path '${source}': expected one declared color member. Authorized parent fields: ${suggestions.join(', ')}.`);
        }
        const parent = parents[0];
        if (device !== null || parent.device || typeof change.value !== 'string')
            throw new Error(`Invalid color member '${source}': use a string with no device override. Authorized parent: '${parent.path}'.`);
        let patch = {};
        const value = patch;
        const segments = NativeFormJsonPointer.Parse(source.slice(parent.path.length));
        for (const segment of segments.slice(0, -1)) {
            const child = {};
            Object.defineProperty(patch, segment, { value: child, enumerable: true, configurable: true, writable: true });
            patch = child;
        }
        Object.defineProperty(patch, segments.at(-1), { value: change.value, enumerable: true, configurable: true, writable: true });
        entries.push({ change: { path: parent.path, value }, source, field: parent, device: null, alias: true });
    }
    const groups = new Map();
    const keyOf = (entry) => JSON.stringify([entry.field.path, entry.device ?? 'desktop']);
    for (const entry of entries) {
        const key = keyOf(entry), group = groups.get(key) ?? [];
        group.push(entry);
        groups.set(key, group);
    }
    function combine(first, next, path, source) {
        if (!isObject(first) || !isObject(next)) {
            if (evaluateEquality(first, next))
                return first;
            throw new Error(`Conflicting style values at '${path}' from '${source}'.`);
        }
        for (const [name, value] of Object.entries(next)) {
            const merged = Object.hasOwn(first, name) ? combine(first[name], value, `${path}/${name}`, source) : structuredClone(value);
            Object.defineProperty(first, name, { value: merged, enumerable: true, configurable: true, writable: true });
        }
        return first;
    }
    function evaluateEquality(first, next) {
        if (Array.isArray(first) && Array.isArray(next))
            return first.length === next.length && first.every((value, index) => evaluateEquality(value, next[index]));
        return first === next;
    }
    function constants(patch, schema) {
        if (!isObject(schema.properties))
            return;
        for (const name of Array.isArray(schema.required) ? schema.required : []) {
            if (typeof name !== 'string')
                continue;
            const member = schema.properties[name];
            if (!Object.hasOwn(patch, name) && isObject(member) && Object.hasOwn(member, 'const'))
                Object.defineProperty(patch, name, { value: structuredClone(member.const), enumerable: true, configurable: true, writable: true });
        }
        for (const [name, value] of Object.entries(patch)) {
            const member = schema.properties[name];
            if (isObject(value) && isObject(member))
                constants(value, member);
        }
    }
    const emitted = new Set(), result = [];
    for (const entry of entries) {
        const key = keyOf(entry), group = groups.get(key);
        if (!group.some(candidate => candidate.alias)) {
            result.push(entry.change);
            continue;
        }
        if (emitted.has(key))
            continue;
        emitted.add(key);
        if (group.some(candidate => candidate.device !== null))
            throw new Error(`Invalid device selection at '${entry.field.path}': colors are shared across devices.`);
        if (group.filter(candidate => !candidate.alias).length > 1)
            throw new Error(`Duplicate style parent '${entry.field.path}'.`);
        let merged = structuredClone(group[0].change.value);
        for (const candidate of group.slice(1))
            merged = combine(merged, candidate.change.value, entry.field.path, candidate.source);
        if (isObject(merged))
            constants(merged, entry.field.schema);
        result.push({ path: entry.field.path, value: merged });
    }
    return result;
}
export function prepareNativeControlStyleChanges(control, fields, changes, parentType, colorOptions = []) {
    return prepareStyleProposal(control, fields, changes, parentType, colorOptions).changes;
}
function prepareStyleProposal(control, fields, rawChanges, parentType, colorOptions = []) {
    fields = fieldsForLayout(control, fields);
    const changes = normalizeNativeControlStyleProposal(fields, rawChanges);
    const rules = new Map(fields.map(field => [field.path, field]));
    const seen = new Set(), proposed = new Map();
    const headingTypography = '/attrs/heads/ty';
    const typographyEdits = new Map();
    const referencePaths = new Set();
    const fontReferences = new Set();
    for (const change of changes) {
        const rule = rules.get(change.path);
        if (!matchesParent(rule.condition, parentType))
            throw new Error(`Style '${rule.path}' requires '${rule.condition}'.`);
        const slot = change.device == null ? (rule.device ? 1 : 0) : change.device === 'desktop' ? 1 :
            change.device === 'tablet' ? 2 : change.device === 'mobile' ? 3 : -1;
        const key = `${rule.path}:${slot}`;
        if (slot < 0 || (change.device != null && !rule.device) || seen.has(key))
            throw new Error(`Invalid or duplicate device selection at '${rule.path}'.`);
        seen.add(key);
        if ((rule.device && Array.isArray(change.value)) || evaluateEmbeddedSchema(JSON.stringify(rule.schema), change.value).length > 0)
            throw new Error(`Invalid style value at '${rule.path}'.`);
        const typographyPath = rule.typographyPath ?? (rule.path.startsWith(headingTypography + '/') ? headingTypography : null);
        if (typographyPath !== null) {
            if (typographyPath === rule.path) {
                if (typographyEdits.has(rule.path))
                    throw new Error('Choose global or local typography for one region in a batch.');
                referencePaths.add(rule.path);
                const previous = proposed.get(rule.path) ?? readPointer(control, rule.path);
                const slots = isObject(previous) && !['1', '2', '3'].some(key => Object.hasOwn(previous, key))
                    ? [null, null, null, null]
                    : readDeviceSlots(previous, rule.path);
                if (typeof change.value === 'string' && change.value.startsWith('cus-f--') && slots[slot] !== change.value)
                    fontReferences.add(change.value);
                slots[slot] = structuredClone(change.value);
                while (slots.length > 2 && slots.at(-1) === null)
                    slots.pop();
                proposed.set(rule.path, slots);
                continue;
            }
            if (referencePaths.has(typographyPath))
                throw new Error('Choose global or local typography for one region in a batch.');
            const edits = typographyEdits.get(typographyPath) ?? [];
            edits.push({ field: rule.path.slice(typographyPath.length + 1), slot: Math.max(1, slot), value: change.value });
            typographyEdits.set(typographyPath, edits);
            continue;
        }
        let current = proposed.get(rule.path) ?? readPointer(control, rule.path);
        // Older dropbar proposals wrapped the shared radius in a desktop-only slot.
        if (rule.path === '/attrs/content/bdr' && Array.isArray(current)) {
            const radiusSlots = readDeviceSlots(current, rule.path);
            if (radiusSlots[2] === null && radiusSlots[3] === null)
                current = radiusSlots[1];
        }
        const merged = slot === 0 ? merge(current, change.value, rule.path, rule.schema)
            : mergeSlot(current, slot, change.value, rule.path, rule.schema);
        if ((rule.path === '/attrs/common/background/normal' || rule.path === '/attrs/common/background/hover')
            && isObject(merged) && merged.type == null && isObject(change.value)) {
            const classic = isObject(change.value.classic) && Object.keys(change.value.classic).length > 0;
            const gradient = isObject(change.value.gradient) && Object.keys(change.value.gradient).length > 0;
            if (classic !== gradient)
                merged.type = classic ? 'classic' : 'gradient';
        }
        proposed.set(rule.path, merged);
    }
    for (const [path, edits] of typographyEdits)
        proposed.set(path, mergeTypography(readPointer(control, path), edits, path));
    const result = [];
    for (const [path, value] of proposed) {
        if (JSON.stringify(readPointer(control, path)) === JSON.stringify(value))
            continue;
        for (const name of rules.get(path)?.requiredStringMembers ?? []) {
            const member = isObject(value) ? value[name] : null;
            if (typeof member !== 'string' || !member.trim())
                throw new Error(`Style '${path}' requires '${name}'.`);
        }
        result.push({ path, value });
    }
    return { changes: result, fontReferences: [...fontReferences], ...prepareColorChanges(rules, result, control, colorOptions) };
}
export function describeStyleFields(control, fields) {
    const readonly = control.readonly === true || readPointer(control, '/attrs/readonly') === true;
    return fields.map(field => ({
        ...field, currentValue: readPointer(control, field.path) ?? null,
        availability: field.state === 'focus' || (field.mode === 'readonly' && !readonly) ||
            (field.mode === 'editable' && readonly) ? 'configurable-inactive' : 'effective',
    }));
}
function readUpdateRequirement(intent, controlId, type) {
    if (intent.valueKind !== 'Object')
        return;
    const read = (name) => {
        const value = intent.tryGetProperty(name);
        return value?.valueKind === 'String' ? value.getString() : undefined;
    };
    if (read('operation') !== 'update' || read('targetControlId') !== controlId || read('controlType') !== type)
        return;
    const requirement = read('requirement');
    return requirement?.trim() ? requirement : undefined;
}
function readTarget(bindings, controlId) {
    const definition = NativeFormContextSupport.ReadDefinition(bindings, 'editing control styles');
    const root = NativeJsonDomNode.parse(definition.getRawText(), undefined, {}, bindings.JsonDomHashContext)?.asObject();
    if (root == null)
        throw new Error('Form definition must contain a JSON object.');
    const found = bindings.AgentContext.Current.AgentType === 'FormControlAgent'
        ? nativeFormFindById(nativeFormDomView(root), controlId) : NativeFormControlMutationSupport.Find(root, controlId);
    if (found === undefined)
        return null;
    const node = nativeFormDomNode(found.control).asObject();
    const control = JSON.parse(node.toJsonString());
    const parent = nativeFormDomNode(found.parent)?.get('type');
    let parentType = parent instanceof NativeJsonDomValue ? parent.tryGetValue(nativeJsonDomTypes.string).value : null;
    const current = bindings.AgentContext.Current;
    if (node === root && current instanceof NativeWorkflowControlAgentContext) {
        const frame = [...current.Requirements.ContextScope.Frames].reverse().find(frame => frame.Kind === nativeControlStyleParentFrameKind && frame.ObjectKey === controlId);
        const scope = frame === undefined ? null : nativeContextFrameData(frame, nativeControlStyleParentContextJsonType);
        parentType = scope?.ParentType ?? null;
    }
    return { root, node, control, type: typeof control.type === 'string' ? control.type : '',
        parentType: typeof parentType === 'string' ? parentType : null };
}
export class NativeFormControlStylesHandler {
    bindings;
    AgentContext;
    constructor(bindings) {
        this.bindings = bindings;
        this.AgentContext = bindings.AgentContext;
    }
    async RunAsync(controlId, requirement, target, mode, state, cancellationToken) {
        if (!controlId?.trim() || (requirement != null && !requirement.trim()))
            return NativeToolExecutionResult.Reject('control_style_invalid', 'Provide a control ID and omit requirement for inspection.');
        const found = readTarget(this.bindings, controlId);
        if (found === null)
            return NativeToolExecutionResult.Reject('control_not_found', `Form control '${controlId}' was not found.`);
        const { control, type, parentType } = found;
        if (requirement != null && type === 'line' && target === 'line-type') {
            const propertyTool = this.AgentContext.Current.AgentType !== 'FormControlAgent'
                ? 'Use form_set_properties with the same controlId.'
                : found.node === found.root
                    ? 'Use control_set_properties without controlId.'
                    : 'Return the control ID and requested property change to the parent for form_set_properties.';
            return NativeToolExecutionResult.Reject('control_style_invalid_filter', `/attrs/line-type is a divider control property. ${propertyTool}`);
        }
        if (requirement != null && mode != null && mode !== 'editable' && mode !== 'readonly')
            return NativeToolExecutionResult.Reject('control_style_invalid_filter', "Mode must be a single value: 'editable' or 'readonly'. Omit it when editing across regions.");
        let catalog;
        try {
            catalog = await readNativeControlStyleCatalog(this.bindings.ResourceCatalog, ['control'], type, target, mode, state, cancellationToken, parentType);
            catalog.fields = fieldsForLayout(control, catalog.fields);
            if (requirement != null && catalog.fields.length === 0 && (target != null || mode != null || state != null))
                return NativeToolExecutionResult.Reject('control_style_invalid_filter', 'No configurable style fields match the filters. Inspect the control using only its ID, '
                    + 'then use one exact catalog value per filter or omit filters for catalog fields. '
                    + "If the setting has no catalog field, use the control type's Schema to find its property.");
            const fonts = catalog.fields.some(field => field.path === field.typographyPath);
            const colors = catalog.fields.some(field => (field.colorPaths?.length ?? 0) > 0);
            if (fonts || colors) {
                const options = await readNativeApplicationStyleOptions(this.bindings, fonts, colors, cancellationToken);
                catalog.fields = bindNativeCustomTypographyOptions(catalog.fields, options.fonts);
                catalog.colorOptions = mergeNativeColorOptions(catalog.colorOptions, options.colors);
            }
        }
        catch (error) {
            if (cancellationToken?.aborted)
                throw error;
            this.bindings.Logger?.LogWarning('Could not resolve control styles for {ControlType}.', type);
            return NativeToolExecutionResult.Reject('control_style_catalog_invalid', 'The configured control style catalog is unavailable or invalid.');
        }
        const result = { controlId, controlType: type, parentType, fields: describeStyleFields(control, catalog.fields), colorOptions: catalog.colorOptions };
        if (requirement == null)
            return new NativeToolExecutionResult({ ...result, unavailable: catalog.unavailable });
        const current = this.AgentContext.Current;
        const original = found.node === found.root && current instanceof NativeWorkflowControlAgentContext
            ? readUpdateRequirement(current.Requirements.ControlIntent, controlId, type) : undefined;
        const styleScope = original && original !== requirement ? requirement : undefined;
        const sequence = await createNativeChildAgentSequence(this.bindings.ChildFactory, [nativeChildAgentRequest({
                AgentType: 'ControlStyleAgent', TargetObjectKey: controlId, DisplayTitle: 'Choose control styles',
                UserMessage: JSON.stringify({ ...result, requirement: original ?? requirement, styleScope }),
                StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan,
            })], cancellationToken);
        const scope = { controlId, controlType: type, fields: catalog.fields, colorOptions: catalog.colorOptions };
        return NativeToolExecutionResult.WaitForChildAgents(sequence, scope, {
            SerializeStorageToElement: value => new NativeJsonElement(JSON.stringify(value)),
        });
    }
    async ResumeAsync(context, cancellationToken) {
        const scope = JSON.parse(context.ContinuationState.getRawText());
        const child = context.ChildResults.length === 1 ? context.ChildResults[0] : null;
        if (child?.IsSuccessful !== true || child.Task.AgentType !== 'ControlStyleAgent'
            || child.Artifact?.ArtifactType !== artifactType || child.Artifact.SchemaVersion !== '1.0'
            || child.Artifact.RunId !== child.Task.RunId)
            return NativeToolExecutionResult.Reject('control_style_agent_failed', 'The Style Agent did not return a validated style proposal. No styles were applied by this call; '
                + 'this failure does not establish that the requested styles are unsupported.'
                + (child?.ErrorMessage ? ` Reason: ${child.ErrorMessage}` : ''));
        const found = readTarget(this.bindings, scope.controlId);
        if (found?.type !== scope.controlType)
            return NativeToolExecutionResult.Reject('control_style_target_changed', 'The style target changed before the proposal could be applied.');
        let prepared;
        try {
            const proposal = JSON.parse(child.Artifact.Content);
            if (!isObject(proposal) || proposal.controlId !== scope.controlId)
                return NativeToolExecutionResult.Reject('control_style_target_changed', 'The Style Agent returned a different control ID.');
            if (Object.hasOwn(proposal, 'changes') === Object.hasOwn(proposal, 'clarification'))
                throw new Error('The style proposal must contain exactly one of changes or clarification; never both.');
            if (typeof proposal.clarification === 'string' && proposal.changes == null)
                return NativeToolExecutionResult.Reject('control_style_clarification', proposal.clarification);
            prepared = prepareStyleProposal(found.control, scope.fields, proposal.changes, found.parentType, scope.colorOptions);
            const { fontReferences: requested, colorReferences } = prepared;
            if (requested.length > 0 || colorReferences.length > 0) {
                const current = await readNativeApplicationStyleOptions(this.bindings, requested.length > 0, colorReferences.length > 0, cancellationToken);
                const fonts = new Set(current.fonts.map(option => option.key)), colors = new Set(current.colors.map(option => option.key));
                if (requested.some(value => !fonts.has(value)))
                    throw new Error('The requested custom typography no longer exists or its normalized label is ambiguous. Query the current application fonts again.');
                if (colorReferences.some(value => !colors.has(value)))
                    throw new Error('The requested custom color no longer exists or its normalized label is ambiguous. Query the current application colors again.');
            }
        }
        catch (error) {
            if (cancellationToken?.aborted)
                throw error;
            return NativeToolExecutionResult.Reject('control_style_invalid', error.message);
        }
        const { changes, appliedColors } = prepared;
        const receipt = { controlId: scope.controlId, paths: changes.map(change => change.path), appliedColors, completionSummary: child.CompletionSummary ?? null };
        if (changes.length === 0)
            return new NativeToolExecutionResult(receipt);
        try {
            for (const { path, value } of changes)
                NativeFormJsonPointer.SetElement(found.node, path, new NativeJsonElement(JSON.stringify(value)), this.bindings.JsonDomHashContext);
        }
        catch (error) {
            return NativeToolExecutionResult.Reject('control_style_invalid', error.message);
        }
        await NativeFormContextSupport.SaveAsync(this.bindings, found.root, cancellationToken);
        return new NativeToolExecutionResult(receipt);
    }
}
const parameters = [
    { Name: 'controlId', ClrType: 'System.String', Description: 'The control ID from the current state.', Optional: false },
    ...['requirement', 'target', 'mode', 'state'].map(Name => ({
        Name, ClrType: 'System.String', Description: Name === 'requirement' ? 'Optional style requirement. Omit to inspect coverage only.' : null,
        Optional: true, DefaultValue: null,
    })),
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeFormControlStylesTool extends NativeAIBuilderTool {
    platform;
    static ToolName = 'form_control_styles';
    constructor(platform) {
        super(createNativeBuilderToolPlatform(platform.Base, platform.Factory));
        this.platform = platform;
    }
    get Name() { return NativeFormControlStylesTool.ToolName; }
    get EventDisplayName() { return 'Inspect or Edit Control Styles'; }
    get Description() {
        return "Inspect an initialized control's style coverage, or apply a style requirement to that control in the current state. "
            + 'For edits, omit filters unless the request needs one exact scope from the inspected catalog. '
            + "Each filter takes one value. Heading text uses target 'heads'.";
    }
    CreateEventDescription(call) {
        return this.DescribeEvent(call, ['controlId', 'target']);
    }
    CreateHandler(context) {
        return this.platform.BindHandler(new NativeFormControlStylesHandler(this.platform.GetExecutionBindings(context)), parameters);
    }
    CreateContinuationHandler(context) {
        return this.platform.MaterializeContinuation(new NativeFormControlStylesHandler(this.platform.GetExecutionBindings(context)));
    }
}
