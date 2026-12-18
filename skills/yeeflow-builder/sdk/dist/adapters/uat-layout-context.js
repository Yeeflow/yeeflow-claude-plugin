import { assertJson, canonicalJson, object, requireValue, text } from '../contracts/values.js';
/** Complete observed same-list definitions, without deriving authority from index summaries. */
export function decodeUatLayoutContext(target, definitions, indexValue, layouts) {
    const index = object(indexValue, 'objects.Data');
    requireValue(Array.isArray(index.Items), 'IncompleteViewIndex', 'Items');
    const entries = index.Items.filter(value => object(value, 'object').Kind === 'View').map(value => object(value, 'View'));
    const ids = layouts.map(layout => layout.definition.LayoutID), expected = entries.map(entry => text(entry.ObjectID, 'ObjectID'));
    requireValue(new Set(ids).size === ids.length && new Set(expected).size === expected.length
        && canonicalJson([...ids].sort()) === canonicalJson([...expected].sort()), 'IncompleteLayoutContext', 'views/index');
    for (const layout of layouts) {
        requireValue(layout.target.applicationId === target.applicationId && layout.target.listId === target.listId, 'ViewOwnerMismatch', 'layouts');
        const entry = entries.find(value => value.ObjectID === layout.definition.LayoutID);
        for (const key of ['Type', 'Title', 'IsDefault'])
            requireValue(entry[key] === undefined || entry[key] === layout.definition[key], 'ViewIndexMismatch', key);
        requireValue(entry.Url === undefined || entry.Url === object(layout.definition.Ext1 ?? {}, 'Ext1').Url, 'ViewIndexMismatch', 'Url');
    }
    return { layouts: layouts.map(layout => structuredClone(layout.definition)), viewIndex: entries.map(entry => {
            requireValue(entry.Url == null || typeof entry.Url === 'string', 'IncompleteViewIndex', 'Url');
            return { LayoutID: entry.ObjectID, ...(entry.Url === undefined ? {} : { Url: entry.Url }) };
        }), fields: definitions.map(({ Definition: field }) => {
            const rules = typeof field.Rules === 'string' ? JSON.parse(field.Rules) : field.Rules ?? null;
            assertJson(rules);
            return { FieldID: text(field.FieldID, 'FieldID'), FieldName: text(field.FieldName, 'FieldName'), InternalName: text(field.InternalName, 'InternalName'),
                DisplayName: text(field.DisplayName, 'DisplayName'), Type: text(field.Type, 'Type'), Rules: rules, IsSystem: field.IsSystem === true };
        }) };
}
