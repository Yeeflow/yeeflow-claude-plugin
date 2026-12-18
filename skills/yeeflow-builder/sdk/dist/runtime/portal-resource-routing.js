import { NativeJsonElement } from '../contracts/native-json-element.js';
import { exact, int64, object, requireValue } from '../contracts/values.js';
import { NativeServicePortalDefinitionValidator, nativeJsonNodeDeepEquals } from '../core/index.js';
const json = (value) => new NativeJsonElement(JSON.stringify(value));
function properties(value) {
    requireValue(value.valueKind === 'Object', 'PortalResourceContentUnconfirmed', 'Resources');
    const fields = [...value.enumerateObject()];
    requireValue(new Set(fields.map(field => field.name)).size === fields.length, 'PortalResourceContentAmbiguous', 'Resources');
    return fields;
}
// Keep raw JSON for untouched extensions, including 64-bit numbers.
function replaceFields(value, replacements) {
    const fields = properties(value).filter(field => !replacements.has(field.name))
        .map(field => field.getRawName() + ':' + field.value.getRawText());
    for (const [name, raw] of replacements)
        fields.push(JSON.stringify(name) + ':' + raw);
    return '{' + fields.join(',') + '}';
}
function changeResource(before, after, Category, Type, Title, key, change) {
    const find = (rows) => {
        const matches = rows.filter(row => row.Category === Category && row.Type === Type);
        requireValue(matches.length <= 1, 'PortalSectionIdentityUnconfirmed', Type);
        requireValue(!matches.length || matches[0].Content !== null, 'PortalResourceContentUnconfirmed', Type);
        return matches[0];
    };
    const approved = find(before), latest = find(after);
    const content = new NativeJsonElement(latest?.Content ?? '{}');
    const prior = new NativeJsonElement(approved?.Content ?? '{}');
    properties(prior);
    properties(content);
    const original = prior.tryGetProperty(key), current = content.tryGetProperty(key);
    requireValue(!!approved === !!latest && (original && current ? nativeJsonNodeDeepEquals(original, current) : original === current), 'PortalSectionBaselineConflict', Type);
    const next = change(current);
    requireValue(!current || !nativeJsonNodeDeepEquals(current, new NativeJsonElement(next)), 'PortalSectionNoChange', Type);
    return { ...(latest ?? { Category, Type, Title, Ext: null, Version: 1 }),
        Content: replaceFields(content, new Map([[key, next]])) };
}
export function routeMenus(before, after, sources, menus) {
    const remaining = new Map(sources.map(source => {
        properties(source);
        return [source.tryGetProperty('id')?.getString(), source];
    }));
    const existing = new Map();
    function index(items) {
        requireValue(items.valueKind === 'Array', 'InvalidPortalMenus', 'menus');
        for (const item of items.enumerateArray()) {
            properties(item);
            const id = item.tryGetProperty('id')?.getString();
            requireValue(id && !existing.has(id), 'PortalResourceContentAmbiguous', 'menus');
            existing.set(id, item);
            const children = item.tryGetProperty('childs');
            if (children)
                index(children);
        }
    }
    function visit(entries) {
        requireValue(Array.isArray(entries), 'InvalidPortalMenus', 'menus');
        return entries.map(entry => {
            object(entry, 'menu');
            const old = existing.get(entry.id);
            requireValue(!old || old.tryGetProperty('type')?.getRawText() === JSON.stringify(entry.type), 'PortalMenuResourceMismatch', 'type');
            const retained = {};
            for (const key of ['isHidden', 'displayname', 'icon']) {
                const field = old?.tryGetProperty(key);
                if (field)
                    retained[key] = JSON.parse(field.getRawText());
            }
            if (entry.type === 'classes') {
                exact(entry, ['id', 'type', 'title', 'childs'], ['icon'], 'classes');
                return { ...retained, ...entry, childs: visit(entry.childs) };
            }
            if (entry.type === 'link') {
                exact(entry, ['id', 'type', 'displayname', 'url'], ['icon'], 'link');
                requireValue(typeof entry.url === 'string' && /^https?:\/\//i.test(entry.url) && URL.canParse(entry.url), 'InvalidPortalMenuUrl', 'url');
                return { ...retained, ...entry };
            }
            exact(entry, ['id', 'type'], ['title', 'displayname', 'icon', 'isHidden'], 'menu');
            const source = remaining.get(entry.id);
            requireValue(source && typeof entry.type === 'number' && Number(source.tryGetProperty('type')?.getRawText()) === entry.type, 'PortalMenuResourceMismatch', 'menus');
            remaining.delete(entry.id);
            const title = source.tryGetProperty('title')?.getString() ?? '';
            requireValue(entry.title === undefined || entry.title === title, 'PortalMenuResourceMismatch', 'title');
            return { title, isHidden: source.tryGetProperty('isHidden')?.valueKind === 'True', ...retained, ...entry };
        });
    }
    return changeResource(before, after, 'portal', 'menus', 'portal menus', 'menus', current => {
        if (current)
            index(current);
        const tree = visit(menus);
        requireValue(!remaining.size, 'PortalMenuResourceMissing', 'menus');
        NativeServicePortalDefinitionValidator.ValidateMenus(json(tree), { TryGetInt32(element) {
                const Value = Number(element.getRawText());
                return { Success: Number.isInteger(Value), Value };
            } });
        return JSON.stringify(tree);
    });
}
export function routeForms(before, after, listId, forms, metadata) {
    const appId = metadata.AppId;
    requireValue(typeof appId === 'number' && Number.isInteger(appId) && appId > 0 && appId <= 2147483647, 'AppPortalListScopeMismatch', 'AppId');
    requireValue(Array.isArray(forms) && forms.length > 0, 'InvalidPortalForms', 'forms');
    return changeResource(before, after, appId + '_' + int64(listId), 'listforms', '', 'forms', current => {
        requireValue(!current || current.valueKind === 'Array', 'InvalidPortalForms', 'forms');
        const entries = new Map(), changed = new Set();
        for (const item of current?.enumerateArray() ?? []) {
            properties(item);
            const action = item.tryGetProperty('type')?.getString();
            requireValue(action && !entries.has(action), 'InvalidPortalFormAction', 'forms');
            entries.set(action, item.getRawText());
        }
        for (const patch of forms) {
            exact(patch, ['type'], ['id', 'opentype'], 'forms');
            const { type, id, opentype } = patch;
            requireValue(['add', 'edit', 'view'].includes(type) && !changed.has(type) && (id !== undefined || opentype !== undefined), 'InvalidPortalFormAction', 'forms');
            changed.add(type);
            const original = new NativeJsonElement(entries.get(type) ?? JSON.stringify({ type, id: 'default', opentype: { open: 'current', size: -1 } }));
            const fields = new Map();
            if (id !== undefined) {
                if (id !== 'default') {
                    const items = object(metadata.ObjectIndex, 'ObjectIndex').Items;
                    requireValue(typeof id === 'string' && id.trim() && Array.isArray(items)
                        && items.filter(item => item?.Kind === 'Form' && item.ObjectID === id).length === 1, 'PortalFormNotInList', 'id');
                }
                fields.set('id', JSON.stringify(id));
            }
            if (opentype !== undefined) {
                exact(opentype, [], ['open', 'size'], 'opentype');
                requireValue(Object.keys(opentype).length && (opentype.open === undefined || ['modal', 'slide', 'new'].includes(opentype.open))
                    && (opentype.size === undefined || [-1, 0, 1, 2, 3].includes(opentype.size)), 'InvalidPortalFormOpenType', 'opentype');
                const old = original.tryGetProperty('opentype');
                const options = old?.valueKind === 'Object' ? old : json({ open: old?.getString() ?? 'current', size: -1 });
                fields.set('opentype', replaceFields(options, new Map(Object.entries(opentype).map(([k, v]) => [k, JSON.stringify(v)]))));
            }
            entries.set(type, replaceFields(original, fields));
        }
        // The portal dereferences all three open modes, even for a view-only list.
        for (const type of ['add', 'edit', 'view']) {
            const item = new NativeJsonElement(entries.get(type) ?? JSON.stringify({ type, id: 'default' }));
            const options = item.tryGetProperty('opentype');
            if (options?.valueKind === 'String') {
                const mode = { open: options.getString() || 'current', size: -1 };
                entries.set(type, replaceFields(item, new Map([['opentype', JSON.stringify(mode)]])));
                continue;
            }
            const mode = !options || options.valueKind === 'Null' ? json({}) : options;
            const open = mode.tryGetProperty('open');
            if (!open || open.valueKind === 'Null' || open.getString() === '') {
                const defaults = new Map([['open', '"current"']]);
                if (!mode.tryGetProperty('size'))
                    defaults.set('size', '-1');
                entries.set(type, replaceFields(item, new Map([['opentype', replaceFields(mode, defaults)]])));
            }
        }
        return '[' + [...entries.values()].join(',') + ']';
    });
}
