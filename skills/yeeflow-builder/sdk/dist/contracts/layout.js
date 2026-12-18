import { ProtocolError } from './values.js';
/** Native protocol capability metadata shared by codecs and the domain contract. */
export function nativeLayoutTypes(listType) {
    if (listType === 128)
        return [0];
    return listType === 1 || listType === 64 ? [0, 999, 100, 104, 998, 105, 102]
        : listType === 32 ? [0, 999, 100, 998, 105, 102]
            : listType === 16 ? [0, 999, 100, 998, 105] : [0, 999, 100, 105];
}
export const NATIVE_LAYOUT_SOURCES = {
    0: { sample: 'list-view', schema: 'list' }, 999: { sample: 'gallery', schema: 'gallery' },
    104: { sample: 'kanban', schema: 'kanban' }, 100: { sample: 'calendar', schema: 'calendar' },
    102: { sample: 'timeline', schema: 'timeline' }, 998: { sample: 'news', schema: 'news' },
    105: { sample: 'gantt', schema: 'gantt' }
};
export function nativeLayoutResources(type) {
    const source = NATIVE_LAYOUT_SOURCES[type];
    if (!source)
        throw new ProtocolError('UnsupportedLayoutType', String(type));
    return { sample: `samples/datalist/layout/${source.sample}.json`, schema: `schemas/datalist/layout/${source.schema}/schema.json` };
}
