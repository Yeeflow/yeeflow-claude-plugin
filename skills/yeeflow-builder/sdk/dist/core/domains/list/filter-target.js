import { object, ProtocolError } from '../../../contracts/values.js';
import { resolveJsonProperty } from '../../../contracts/json-pointer.js';
import { LAYOUT_CONTRACTS, layoutResources } from './layout-contract.js';
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const own = (v, key) => Object.hasOwn(v, key) ? v[key] : undefined;
const at = (v, keys) => {
    for (const k of keys) {
        if (!isObj(v))
            return;
        v = own(v, k);
    }
    return v;
};
/** Caller owns target suitability; clone before creating missing object parents, as FilterTarget does. */
export function resolveDataFilterTarget(definition, pointer) {
    const { root, parent: current, property, ancestors: candidates, current: value } = resolveJsonProperty(definition, pointer, 'Filter', 'InvalidFilterPointer');
    const reversed = [...candidates].reverse(), owner = reversed.find(o => ['attrs', 'properties', 'exts', 'Rules'].some(k => isObj(o[k])) || Object.hasOwn(o, 'LayoutView'))
        ?? reversed.find(o => ['type', 'Type'].some(k => own(o, k) != null && !isObj(own(o, k)) && !Array.isArray(own(o, k))) || isObj(o.stencil) || Object.hasOwn(o, 'LayoutView')) ?? (isObj(root) ? root : current);
    const type = String(at(owner, ['stencil', 'id']) ?? (typeof owner.type === 'string' ? owner.type : undefined)
        ?? (owner.Type === 'lookup' && owner.Rules === current ? 'lookup' : undefined)
        ?? (Object.hasOwn(owner, 'LayoutView') ? 'list-layout' : 'filter'));
    const list = at(current, ['ListID']) ?? at(owner, ['attrs', 'data', 'list', 'ListID']) ?? at(owner, ['attrs', 'listid']) ?? at(owner, ['attrs', 'querydata_list', 'ListID'])
        ?? at(owner, ['attrs', 'list', 'ListID']) ?? at(owner, ['properties', 'listid']) ?? at(owner, ['exts', 'attr', 'ListID']) ?? at(owner, ['exts', 'ListID']) ?? at(owner, ['Rules', 'listid']);
    return { root, parent: current, property, owner, type, ...(typeof list === 'string' ? { listId: list } : {}), current: value };
}
/** Schema-driven discovery for every control, action, node, lookup field and list-layout carrier. */
export function discoverDataFilterPaths(definition, readSchema) {
    const paths = new Set(), escape = (s) => s.replace(/~/g, '~0').replace(/\//g, '~1');
    const discover = (value, properties, path) => {
        for (const [key, raw] of Object.entries(properties)) {
            if (!isObj(raw))
                continue;
            const p = path + '/' + escape(key);
            let d = raw;
            if (d.isDataFilter === true) {
                paths.add(p);
                continue;
            }
            if (typeof d.description === 'string' && d.description.trimStart().startsWith('{'))
                d = object(JSON.parse(d.description), 'declaration');
            if (isObj(value[key]) && isObj(d.properties))
                discover(value[key], d.properties, p);
            else if (Array.isArray(value[key]) && isObj(d.items) && isObj(d.items.properties))
                value[key].forEach((v, i) => {
                    if (isObj(v))
                        discover(v, d.items.properties, p + '/' + i);
                });
        }
    };
    const walk = (v, path) => {
        if (isObj(v)) {
            const stencil = at(v, ['stencil', 'id']), type = typeof v.type === 'string' ? v.type : undefined, fieldType = typeof v.Type === 'string' ? v.Type : undefined;
            const layoutOwner = stencil !== 'QueryData' && stencil !== 'ContentList'
                && type !== 'querydata' && type !== 'setdatalist' && fieldType !== 'lookup' && Object.hasOwn(v, 'LayoutView');
            if (layoutOwner && (!Number.isInteger(v.Type) || !Object.hasOwn(LAYOUT_CONTRACTS, String(v.Type))))
                throw new ProtocolError('InvalidLayoutType', 'Layout Type must be a supported integer before resolving a layout Schema path.');
            const schemaPath = stencil === 'QueryData' || stencil === 'ContentList' ? `schemas/workflow/node/${stencil}/schema.json` : type === 'querydata' || type === 'setdatalist' ? `schemas/action/step/${type}/schema.json`
                : fieldType === 'lookup' ? 'schemas/datalist/field/lookup/schema.json' : Object.hasOwn(v, 'LayoutView') ? layoutResources(Number(v.Type)).schema : type !== undefined && /^[A-Za-z0-9-]*$/.test(type) ? `schemas/control/${type}/schema.json` : undefined;
            if (schemaPath) {
                const schema = readSchema(schemaPath);
                if (isObj(schema) && isObj(schema.configurations))
                    discover(v, schema.configurations, path);
            }
            for (const [key, child] of Object.entries(v))
                walk(child, path + '/' + escape(key));
        }
        else if (Array.isArray(v))
            v.forEach((child, i) => walk(child, path + '/' + i));
    };
    walk(definition, '');
    return [...paths];
}
export function resolveDefaultDataFilterTarget(definition, readSchema) {
    const paths = discoverDataFilterPaths(definition, readSchema);
    if (paths.length !== 1)
        throw new ProtocolError('AmbiguousFilterTarget', paths.length === 0
            ? 'No Schema property marked isDataFilter=true is available; supply an explicit path.'
            : 'Multiple Data Filter properties are available; supply an explicit path: ' + paths.sort().join(', '));
    return resolveDataFilterTarget(definition, paths[0]);
}
