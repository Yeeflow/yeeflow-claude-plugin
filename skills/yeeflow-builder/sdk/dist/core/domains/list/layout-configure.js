import { assertJson, canonicalJson, object as jsonObject, ProtocolError } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { LAYOUT_CONTRACTS, layoutResources, layoutSettingError, validateAllLayouts } from './layout-contract.js';
import { applyViewQueryChanges, queryChangesProperty } from './view-query-changes.js';
const object = (value, path) => jsonObject(value, path);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const present = (v) => typeof v === 'string' && v.trim().length > 0;
const fail = (message) => { throw new ProtocolError('LayoutConfigureRejected', message); };
function single(values, message) {
    if (values.length > 1)
        throw new ProtocolError('InvalidOperationException', 'Sequence contains more than one matching element');
    if (!values.length)
        fail(message);
    return values[0];
}
function requiredSingle(values) {
    if (!values.length)
        throw new ProtocolError('InvalidOperationException', 'Sequence contains no matching element');
    return single(values, 'Sequence contains no matching element');
}
export function resolveLayoutFieldName(name, fields) {
    const native = fields.filter(f => f.FieldName === name);
    if (native.length)
        return single(native, 'Sequence contains more than one matching element');
    return single(fields.filter(f => f.InternalName === name), `Field reference '${name}' does not match a FieldName or InternalName in the current Data List.`);
}
export function resolveLayoutField(value, fields) {
    if (typeof value === 'string')
        return resolveLayoutFieldName(value, fields);
    if (!isObj(value))
        fail('A layout field reference must be a FieldName string or field descriptor object.');
    const d = value, name = d.FieldName, id = d.FieldID, label = d.DisplayName;
    const f = single(fields.filter(f => present(name) ? f.FieldName === name : present(id) ? f.FieldID === id : present(label) ? f.DisplayName === label : false), 'Field descriptor must identify an existing field by FieldName, FieldID, or DisplayName.');
    if (present(name) && name !== f.FieldName || present(id) && id !== f.FieldID || present(label) && label !== f.DisplayName)
        fail('Field descriptor properties must refer to the same existing field.');
    return f;
}
export function selectDefaultViewFields(listType, fields, library = [], requested) {
    return selectDefaultViewFieldsFromBusiness(listType, fields, selectDefaultViewBusinessFields(fields, library), requested);
}
export function selectDefaultViewBusinessFields(fields, library) {
    return fields.filter(f => !f.IsSystem && !library.some(b => b.FieldName === f.FieldName && b.InternalName === f.InternalName));
}
export function selectDefaultViewFieldsFromBusiness(listType, fields, businessFields, requested) {
    if (requested !== undefined) {
        if (!requested.length || requested.some(n => !present(n)) || new Set(requested).size !== requested.length)
            fail('defaultViewFields must contain non-empty, unique InternalName values.');
        return requested.map(n => single(fields.filter(f => f.InternalName === n), `defaultViewFields references unknown InternalName '${n}'.`));
    }
    const candidates = businessFields.filter(f => !f.IsSystem && !['richtext', 'list'].includes(f.Type));
    if (!candidates.length)
        return (listType === 16 ? ['Title', 'Text4', 'Bigint2', 'ModifiedBy', 'Modified'] : ['Title']).map(n => single(fields.filter(f => f.FieldName === n), `Default view requires field '${n}'.`));
    if (candidates.length > (listType === 16 ? 8 : 10))
        fail('Too many default view candidates. Supply the exact ordered columns from the approved plan; do not silently truncate or choose again.');
    return listType === 16 ? [requiredSingle(fields.filter(f => f.InternalName === 'Title')), requiredSingle(fields.filter(f => f.InternalName === 'FileInfo')), ...candidates] : candidates;
}
export function defaultViewColumns(fields) {
    const hasTitle = fields.some(f => f.FieldName === 'Title');
    return fields.map((f, i) => ({ DisplayName: f.DisplayName, FieldName: f.FieldName, FieldID: f.FieldID, Show: true, Order: i + 1, Type: f.Type,
        Mobile: f.Type === 'icon-upload' && !fields.slice(0, i).some(f => f.Type === 'icon-upload') ? 1 : f.FieldName === 'Title' ? 2
            : !hasTitle && f.Type !== 'icon-upload' && !fields.slice(0, i).some(f => f.Type !== 'icon-upload') ? 2 : 0 }));
}
function removeDisplayStyle(value) {
    if (isObj(value)) {
        delete value.displayStyle;
        Object.values(value).forEach(removeDisplayStyle);
    }
    else if (Array.isArray(value))
        value.forEach(removeDisplayStyle);
}
const slug = (source) => source.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function uniqueLayoutUrl(source, title, type, views, current) {
    const base = slug(source) || slug(title ?? '') || `view-${LAYOUT_CONTRACTS[type].sample}`;
    const used = new Set(views.filter(v => v.LayoutID !== current && typeof v.Url === 'string').map(v => v.Url.trim().toLowerCase()));
    if (!used.has(base))
        return base;
    for (let suffix = 2;; suffix++)
        if (!used.has(`${base}-${suffix}`))
            return `${base}-${suffix}`;
}
function normalizeRead(permission, value, category, explicit) {
    const read = value ?? [];
    if (!Array.isArray(read))
        fail('read must be an array of view-permission principals.');
    if (!permission && read.length)
        fail('read must be empty when isItemPerm is false.');
    return read.map(raw => {
        if (!isObj(raw))
            fail('read entries must be objects.');
        const p = raw;
        if (Object.hasOwn(p, 'ID') && Object.hasOwn(p, 'Id'))
            fail('read entries cannot contain both ID and Id.');
        const id = p.ID ?? p.Id;
        if (!present(id))
            fail('read entries must contain a non-empty ID.');
        if (!Object.hasOwn(p, 'Type'))
            fail('read entries must contain Type 1 (user), 2 (organization), or 3 (user group).');
        const types = { user: 1, organization: 2, organisation: 2, group: 3, usergroup: 3, 'user-group': 3 };
        const type = typeof p.Type === 'string' ? types[p.Type.trim().toLowerCase()] : p.Type;
        if (typeof type !== 'number' || ![1, 2, 3].includes(type))
            fail('read.Type must be 1 (user), 2 (organization), or 3 (user group).');
        if (Object.hasOwn(p, 'currentApplicationGroup') && typeof p.currentApplicationGroup !== 'boolean')
            fail('read.currentApplicationGroup must be a boolean when supplied.');
        const out = { ID: id, Type: type };
        if (Object.hasOwn(p, 'Name'))
            out.Name = structuredClone(p.Name);
        if (p.currentApplicationGroup === true) {
            if (type !== 3)
                fail('read.currentApplicationGroup is valid only for a Type 3 user group.');
            if (Object.hasOwn(p, 'Attr'))
                fail('Do not provide read.Attr when currentApplicationGroup is true; Attr.Category is derived from trusted context.');
            if (!present(category))
                fail('A current-application user group requires trusted AppCategory in Run Context.');
            out.Attr = { Category: category };
        }
        else if (Object.hasOwn(p, 'Attr')) {
            if (explicit)
                fail('Do not provide read.Attr directly; use currentApplicationGroup:true for a current-application Type 3 user group.');
            if (type !== 3)
                fail('read.Attr is valid only for a Type 3 user group.');
            if (!isObj(p.Attr) || !present(p.Attr.Category))
                fail('read.Attr.Category must be a non-empty string for a current-application user group.');
            out.Attr = { Category: p.Attr.Category };
        }
        return out;
    });
}
const cleared = {
    0: ['layout', 'sort', 'query', 'filter'], 999: ['layout', 'sort', 'query', 'filter'], 104: ['layout', 'sort', 'query', 'filter'],
    100: ['Columns', 'ColorClass', 'ColorClassSetting', 'ExternalSetting', 'query', 'Filter'], 102: ['Columns', 'ColorClass', 'ColorClassSetting', 'query', 'Filter'],
    998: ['TitleField', 'ImageField', 'SummaryField', 'OtherField', 'Sort', 'query', 'Filter'], 105: ['TaskNameField', 'StartDateField', 'EndDateField', 'GroupByField', 'Sort', 'query', 'Filter']
};
function creationDefaults(type, view, ext) {
    const title = () => { const c = isObj(view.Columns) ? view.Columns : {}; c.Title ??= 'Title'; view.Columns = c; };
    if (type === 100) {
        view.Scope ??= 8;
        title();
        view.DefaultColor ??= { background: '#1536F6', color: '#ffffff' };
        view.Hidden ??= false;
        view.ExternalSetting ??= [];
    }
    if (type === 102) {
        view.Scope ??= 1;
        title();
        view.DefaultColor ??= '#2197f5';
    }
    if (type === 104)
        ext.IncludeUncategorized ??= true;
    if (type === 105)
        view.Scope ??= 'month';
    if (type === 998) {
        view.Columns ??= 2;
        view.Records ??= 10;
        view.ImageSetting ??= { Position: 'top', Ratio: 0.5, width: 50 };
        view.SummaryLength ??= 50;
        view.OtherFieldSplit ??= '~~';
    }
    if (type === 105 || type === 998) {
        view.Sort ??= [];
        view.Filter ??= [];
        view.query ??= [];
    }
}
function normalizeColors(type, view) {
    if (type !== 100)
        return;
    const color = (v) => { if (isObj(v) && v.background != null)
        v.color ??= '#ffffff'; };
    color(view.DefaultColor);
    if (Array.isArray(view.ExternalSetting))
        for (const s of view.ExternalSetting)
            if (isObj(s)) {
                s.View ??= 1;
                s.DefaultColor ??= { background: '#1536F6', color: '#ffffff' };
                color(s.DefaultColor);
            }
    if (Array.isArray(view.ColorClassSetting))
        for (const m of view.ColorClassSetting)
            if (isObj(m))
                color(m.Color);
}
function normalizeReferences(type, view, ext, fields, previous, create, settings) {
    const name = (parent, key) => { if (parent[key] != null)
        parent[key] = resolveLayoutField(parent[key], fields).FieldName; };
    for (const key of ['sort', 'Sort'])
        if ((create || Object.hasOwn(settings, key)) && Array.isArray(view[key])) {
            const sorts = view[key];
            for (const r of sorts)
                if (isObj(r))
                    name(r, 'SortName');
            if (sorts.length > 2)
                fail(`LayoutView.${key} supports at most two entries: primary sort first and secondary sort second.`);
            sorts.forEach((r, i) => {
                if (!isObj(r) || !present(r.SortName))
                    fail(`LayoutView.${key} entries require SortName.`);
                if (typeof r.SortByDesc !== 'boolean')
                    fail(`LayoutView.${key}[${i}].SortByDesc must be a boolean (true or false), not a string.`);
            });
        }
    if ((create || Object.hasOwn(settings, 'layout')) && Array.isArray(view.layout)) {
        const before = Array.isArray(previous?.layout) ? previous.layout.filter(isObj) : [];
        view.layout = view.layout.map((item, i) => {
            const audit = before.find(c => (typeof item === 'string' ? item === c.FieldName : isObj(item) && (item.FieldName === c.FieldName || item.FieldID !== undefined && item.FieldID === c.FieldID))
                && !fields.some(f => f.FieldName === c.FieldName) && (!isObj(item) || Object.entries(item).every(([k, v]) => c[k] !== undefined && canonicalJson(c[k]) === canonicalJson(v))));
            if (audit) {
                const copy = structuredClone(audit);
                if (before.indexOf(audit) !== i)
                    copy.Order = i + 1;
                return copy;
            }
            const f = resolveLayoutField(item, fields), oldIndex = before.findIndex(c => c.FieldName === f.FieldName);
            if (oldIndex >= 0) {
                const copy = structuredClone(before[oldIndex]);
                if (oldIndex !== i)
                    copy.Order = i + 1;
                if (isObj(item))
                    for (const [k, v] of Object.entries(item))
                        if (k !== 'Type')
                            copy[k] = structuredClone(v);
                copy.Type = f.Type;
                return copy;
            }
            const s = isObj(item) ? item : {};
            const copy = { FieldName: f.FieldName, FieldID: f.FieldID, Type: f.Type, DisplayName: f.DisplayName, Show: s.Show ?? true, Order: s.Order ?? i + 1, Mobile: s.Mobile ?? 0, Rules: structuredClone(f.Rules ?? {}) };
            if (s.News != null)
                copy.News = structuredClone(s.News);
            return copy;
        });
    }
    if (!Object.hasOwn(settings, queryChangesProperty) && (create || Object.hasOwn(settings, 'query')) && Array.isArray(view.query))
        view.query = view.query.map(item => queryDescriptor(resolveLayoutField(item, fields)));
    const keys = type === 998 ? ['TitleField', 'ImageField', 'SummaryField'] : type === 105 ? ['TaskNameField', 'StartDateField', 'EndDateField', 'GroupByField'] : type === 100 || type === 102 ? ['ColorClass'] : [];
    for (const key of keys)
        if (create || Object.hasOwn(settings, key))
            name(view, key);
    if ((type === 100 || type === 102) && (create || Object.hasOwn(settings, 'Columns')) && isObj(view.Columns))
        for (const key of type === 100 ? ['StartTime', 'EndTime', 'Title', 'Description'] : ['DateTime', 'SubTitle', 'Title', 'Description'])
            name(view.Columns, key);
    for (const key of ['TitleField', 'CoverField', 'CategoryField'])
        if ((create || isObj(settings.Ext1) && Object.hasOwn(settings.Ext1, key)) && ext[key] != null) {
            const f = resolveLayoutField(ext[key], fields);
            ext[key] = { DisplayName: f.DisplayName, FieldName: f.FieldName, FieldID: f.FieldID };
        }
}
function validateFieldContracts(type, view, fields) {
    const resolve = (value) => resolveLayoutFieldName(String(value), fields);
    const typed = (v, expected, path) => { const f = resolve(v); if (f.Type !== expected)
        fail(`${path} must reference a ${expected} field.`); return f; };
    const display = (v, path) => { const f = resolve(v); if (['richtext', 'file-upload', 'icon-upload', 'signer'].includes(f.Type))
        fail(`${path} cannot reference a ${f.Type} field.`); };
    if (type === 100 || type === 102) {
        if (present(view.ColorClass))
            display(view.ColorClass, 'ColorClass');
        if (Array.isArray(view.ColorClassSetting)) {
            if (!present(view.ColorClass))
                fail('LayoutView.ColorClass is required when ColorClassSetting is provided.');
            for (const raw of view.ColorClassSetting) {
                if (!isObj(raw))
                    fail('LayoutView.ColorClassSetting entries must be objects.');
                const m = raw;
                for (const k of ['ID', 'Name', 'Code'])
                    if (!present(m[k]))
                        fail(`LayoutView.ColorClassSetting.${k} must be a non-empty string.`);
                if (m.ID !== m.Name || m.ID !== m.Code)
                    fail('LayoutView.ColorClassSetting ID, Name, and Code must be identical.');
                if (type === 102 && !present(m.Color))
                    fail('LayoutView.ColorClassSetting.Color must be a non-empty string.');
                if (type === 100 && (!isObj(m.Color) || !present(m.Color.background) || !present(m.Color.color)))
                    fail('LayoutView.ColorClassSetting.Color must contain non-empty background and color strings for Calendar Type 100.');
            }
        }
        const c = object(view.Columns, 'Columns');
        if (type === 100) {
            typed(c.StartTime, 'datepicker', 'Calendar Columns.StartTime');
            typed(c.EndTime, 'datepicker', 'Calendar Columns.EndTime');
        }
        else
            typed(c.DateTime, 'datepicker', 'Timeline Columns.DateTime');
        for (const k of type === 100 ? ['Title', 'Description'] : ['Title', 'SubTitle', 'Description'])
            if (typeof c[k] === 'string')
                display(c[k], `${type === 100 ? 'Calendar' : 'Timeline'} Columns.${k}`);
    }
    if (type === 998) {
        typed(view.TitleField, 'input', 'News TitleField');
        if (typeof view.ImageField === 'string')
            typed(view.ImageField, 'icon-upload', 'News ImageField');
        if (typeof view.SummaryField === 'string')
            typed(view.SummaryField, 'input', 'News SummaryField');
    }
    if (type === 105) {
        typed(view.TaskNameField, 'input', 'Gantt TaskNameField');
        for (const k of ['StartDateField', 'EndDateField'])
            if (typed(view[k], 'datepicker', `Gantt ${k}`).IsSystem)
                fail(`Gantt ${k} cannot reference a system field.`);
        if (typeof view.GroupByField === 'string' && !['radio', 'select'].includes(resolve(view.GroupByField).Type))
            fail('Gantt GroupByField must reference a radio or select field.');
    }
}
export function findLayoutFormulaTargets(view, ext) {
    const results = [];
    const walk = (v, root, pointer) => {
        if (pointer.endsWith('/ViewFormulas') && present(v))
            results.push({ root, pointer, requirement: v.trim() });
        else if (pointer.endsWith('/ViewFormulas') && isObj(v) && isObj(v.formulaDirectSource))
            results.push({ root, pointer, directSource: structuredClone(v.formulaDirectSource) });
        else if (isObj(v) || Array.isArray(v))
            for (const [k, child] of Object.entries(v))
                walk(child, root, `${pointer}/${k}`);
    };
    walk(view, 'LayoutView', '');
    walk(ext, 'Ext1', '');
    return results;
}
export function replaceLayoutFormula(definition, target, formula) {
    if (!formula.length)
        fail('Formula Agent returned an empty expression token array.');
    const result = structuredClone(definition), parts = target.pointer.split('/').filter(Boolean);
    if (!parts.length)
        fail('Layout formula pointer is invalid.');
    let node = result[target.root];
    for (const key of parts.slice(0, -1)) {
        const child = Array.isArray(node) ? node[Number(key)] : node[key];
        if (!isObj(child) && !Array.isArray(child))
            fail('Layout formula target no longer exists.');
        node = child;
    }
    const key = parts.at(-1);
    if (Array.isArray(node))
        node[Number(key)] = structuredClone(formula);
    else {
        node[key] = structuredClone(formula);
        if (key === 'right')
            node.showCus = false;
    }
    return result;
}
/** Full pure construction. Formula requests must be resolved by the expression domain before saving. */
function queryDescriptor(field) {
    return { FieldName: field.FieldName, ID: field.FieldID, Type: field.Type, Name: field.DisplayName };
}
export function configureLayout(request, context) {
    assertJson(request);
    assertJson(context);
    if (!isObj(request.settings))
        fail('settings must be an object.');
    const create = request.operation === 'create', old = context.existing;
    if (!create && (!old || !present(old.LayoutID)))
        fail('update requires an existing target layout.');
    if (!create && present(request.layoutId) && request.layoutId.trim() !== old.LayoutID)
        fail("layoutId must match the trusted target layout when supplied. (Parameter 'layoutId')");
    if (create && present(request.layoutId))
        fail('layoutId is system-generated when creating a layout.');
    const type = create ? request.type : old.Type;
    if (type === undefined)
        fail('type is required when creating a layout.');
    const actual = type, contract = LAYOUT_CONTRACTS[actual];
    if (!create && request.type !== undefined && request.type !== actual)
        fail('Layout Type is immutable; create a new layout to change view type.');
    if (!contract)
        fail(`Unsupported layout Type '${actual}'.`);
    const c = contract;
    const first = create && context.viewIndex.length === 0;
    if (first && request.isDefault === false)
        fail('The first created view must be the default view.');
    const changesQuery = Object.hasOwn(request.settings, queryChangesProperty);
    if (changesQuery && Object.hasOwn(request.settings, 'query'))
        fail('Use either queryChanges or query.');
    for (const k of Object.keys(request.settings)) {
        if (k === 'rowColor')
            fail('Configure LayoutView.rowColor with list_layout_configure_row_color after the layout has been created or updated; do not supply it in settings.');
        if (k.toLowerCase() === 'filter')
            fail('Configure LayoutView.filter with data_filter_configure after the layout has been created or updated; do not supply it in settings.');
        if (k !== 'Ext1' && k !== queryChangesProperty && !c.view.includes(k))
            fail(`'${k}' is not valid for layout Type '${actual}'.`);
    }
    if (actual === 100 && Array.isArray(request.settings.ExternalSetting))
        for (const v of request.settings.ExternalSetting)
            if (isObj(v) && Object.keys(v).some(k => k.toLowerCase() === 'filter'))
                fail('Configure LayoutView.ExternalSetting[].Filter with data_filter_configure after the layout has been created or updated; do not supply it in settings.');
    const paths = layoutResources(actual), sample = create ? object(JSON.parse(requireFixedResource(context.resources, paths.sample, 'Sample').content), 'sample') : undefined;
    const view = structuredClone(object(create ? sample.LayoutView : old.LayoutView, 'LayoutView')), ext = structuredClone(object(create ? sample.Ext1 : old.Ext1 ?? {}, 'Ext1'));
    if (create) {
        cleared[actual].forEach(k => delete view[k]);
        ['Url', 'TitleField', 'CoverField', 'CategoryField'].forEach(k => delete ext[k]);
        Object.keys(ext).filter(k => !c.ext.includes(k)).forEach(k => delete ext[k]);
        removeDisplayStyle(view);
    }
    let requestedUrl = false;
    for (const [k, v] of Object.entries(request.settings)) {
        if (k === queryChangesProperty)
            continue;
        if (k === 'Ext1') {
            if (!isObj(v))
                fail('settings.Ext1 must be an object.');
            for (const [key, val] of Object.entries(v)) {
                if (!c.ext.includes(key))
                    fail(`Ext1.${key} is not valid for layout Type '${actual}'.`);
                ext[key] = structuredClone(val);
                requestedUrl ||= key === 'Url';
            }
        }
        else {
            view[k] = structuredClone(v);
            removeDisplayStyle(view[k]);
        }
    }
    if (changesQuery) {
        const existing = Object.hasOwn(view, 'query')
            ? Array.isArray(view.query) ? view.query : fail('The existing query must be an array.') : undefined;
        view.query = applyViewQueryChanges(request.settings[queryChangesProperty], existing, context.listType, context.fields, name => single(context.fields.filter(field => field.FieldName === name), `Field reference '${name}' does not match a FieldName or InternalName in the current Data List.`), queryDescriptor, entry => isObj(entry) ? entry.FieldName : undefined, entry => structuredClone(entry), fail);
    }
    if (create)
        creationDefaults(actual, view, ext);
    if (create || requestedUrl)
        ext.Url = uniqueLayoutUrl(typeof ext.Url === 'string' ? ext.Url : request.title ?? '', request.title, actual, context.viewIndex, create ? undefined : old.LayoutID);
    if (create && actual === 0 && !Object.hasOwn(request.settings, 'layout')) {
        const library = context.listType === 16 ? JSON.parse(requireFixedResource(context.resources, 'samples/datalist/listinfo/library-list-system-fields.json', 'Sample').content) : [];
        view.layout = defaultViewColumns(selectDefaultViewFields(context.listType, context.fields, library));
    }
    const metadataOnly = !create && Object.entries(request.settings).every(([k, v]) => k === 'Ext1' && isObj(v) && Object.keys(v).every(k => k === 'Url'));
    if (!metadataOnly) {
        normalizeReferences(actual, view, ext, context.fields, create ? undefined : object(old.LayoutView, 'LayoutView'), create, request.settings);
        if (create || ['DefaultColor', 'ColorClassSetting', 'ExternalSetting'].some(k => Object.hasOwn(request.settings, k)))
            normalizeColors(actual, view);
    }
    const permission = request.isItemPerm ?? old?.IsItemPerm ?? false;
    const unchanged = !create && (request.isItemPerm === undefined || request.isItemPerm === old.IsItemPerm) && (request.read === undefined || canonicalJson(request.read) === canonicalJson(old.Read ?? []));
    const read = unchanged ? old.Read : normalizeRead(permission, request.read ?? old?.Read, context.appCategory, request.read !== undefined);
    for (const k of c.requiredView)
        if (view[k] == null)
            fail(`LayoutView.${k} is required for Type ${actual}.`);
    for (const k of c.requiredExt)
        if (ext[k] == null)
            fail(`Ext1.${k} is required for Type ${actual}.`);
    if (create) {
        const error = layoutSettingError(actual, view);
        if (error)
            fail(error);
        if (actual === 0 && Array.isArray(view.layout) && !view.layout.length)
            fail('LayoutView.layout must contain at least one field for Type 0.');
        validateFieldContracts(actual, view, context.fields);
    }
    if (actual === 100 && (create || Object.hasOwn(request.settings, 'ExternalSetting')) && view.ExternalSetting != null) {
        if (!Array.isArray(view.ExternalSetting))
            fail('LayoutView.ExternalSetting must be an array for Calendar Type 100.');
        for (const source of view.ExternalSetting) {
            if (!isObj(source))
                fail('LayoutView.ExternalSetting entries must be objects.');
            const s = source, mode = s.View ?? 1, has = s.ViewFormulas != null;
            if (mode === 2 && !has)
                fail('Calendar ExternalSetting.View=2 requires ViewFormulas.');
            if (mode !== 2 && has)
                fail('Calendar ExternalSetting.ViewFormulas is allowed only when View=2.');
        }
    }
    if (create && !present(context.generatedId))
        fail('A fixed generated layout identity is required.');
    const definition = { ...(create ? {} : structuredClone(old)), LayoutID: create ? context.generatedId : old.LayoutID, Type: actual, Title: request.title ?? (create ? '' : old.Title), LayoutView: view, Ext1: ext,
        IsDefault: request.isDefault ?? old?.IsDefault ?? first, IsItemPerm: permission, ...(read === undefined ? {} : { Read: read }) };
    // Context serialization omits null declared optional members; unknown extension values survive.
    for (const key of ['Read', 'Ext2', 'Ext3'])
        if (definition[key] == null)
            delete definition[key];
    validateAllLayouts([...context.layouts.filter(v => v.LayoutID !== definition.LayoutID), definition], context.listType, false);
    return { definition, formulas: metadataOnly ? [] : findLayoutFormulaTargets(view, ext) };
}
