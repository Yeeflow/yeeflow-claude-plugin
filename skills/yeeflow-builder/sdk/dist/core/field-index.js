import { object, requireValue } from '../contracts/values.js';
const limits = { Bigint: 300, Text: 300, Bit: 50, Datetime: 100, Decimal: 200 };
/** Builder scans holes, including occupied physical names when hosts reload index zero. */
export function nextFieldIndex(fields, storage) {
    requireValue(Object.hasOwn(limits, storage), 'UnsupportedStorageType', storage);
    const values = fields.map(f => object(f, 'field'));
    for (let i = 1; i <= limits[storage]; i++)
        if (!values.some(f => f.FieldName === `${storage}${i}`
            || f.IsSystem === false && f.FieldType === storage && f.FieldIndex === i))
            return i;
    throw new Error('FieldStorageExhausted');
}
