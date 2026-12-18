import { requireValue, text } from '../../../contracts/values.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
/** IDs are allocated by the host; Core only consumes the ordered allocation. */
export function formIdAllocator(ids) {
    let index = 0;
    return () => {
        requireValue(index < ids.length, 'FormIdAllocationRequired', `ids[${index}]`);
        return text(ids[index++], 'allocatedFormId');
    };
}
/** SampleJsonIdRegenerator: all existing id properties except Formula references. */
export function regenerateFormSampleIds(value, nextId) {
    if (Array.isArray(value))
        value.forEach(child => regenerateFormSampleIds(child, nextId));
    else if (record(value)) {
        if (Object.hasOwn(value, 'id') && !Object.hasOwn(value, 'exprType'))
            value.id = nextId();
        Object.values(value).forEach(child => regenerateFormSampleIds(child, nextId));
    }
}
/** Insertion regenerates structural control IDs, including controls without an id. */
export function regenerateInsertedControlIds(value, nextId) {
    if (Array.isArray(value))
        value.forEach(child => regenerateInsertedControlIds(child, nextId));
    else if (record(value)) {
        value.id = nextId();
        if (Array.isArray(value.children))
            regenerateInsertedControlIds(value.children, nextId);
    }
}
