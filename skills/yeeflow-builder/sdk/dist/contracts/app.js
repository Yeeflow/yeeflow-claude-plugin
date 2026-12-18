import { requireValue } from './values.js';
export const APP_SCHEMA_PATHS = {
    Info: 'schemas/app/app-info/schema.json', Appearance: 'schemas/app/appearance/schema.json', Menus: 'schemas/app/menus/schema.json',
    Theme: 'schemas/app/styles/schema.json', Group: 'schemas/app/user-groups/schema.json', Metadata: 'schemas/app/metadata/schema.json', Tag: 'schemas/app/tags/schema.json'
};
/** Records touched by the validated candidate; omitted records stay in the complete baseline. */
export function appResourceWriteItems(prepared) {
    requireValue(Array.isArray(prepared.definition), 'WrongAppCodecCategory', 'definition');
    const indexes = new Set(prepared.changedPaths.map(path => /^\/(\d+)(?:\/|$)/.exec(path)?.[1]));
    requireValue(!indexes.has(undefined), 'InvalidAppResourceChangePath', 'changedPaths');
    return prepared.definition.filter((_record, index) => indexes.has(String(index)));
}
