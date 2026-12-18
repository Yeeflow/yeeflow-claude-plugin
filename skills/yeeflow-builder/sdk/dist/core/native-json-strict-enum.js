const limits = { sbyte: [-128n, 127n], byte: [0n, 255n], int16: [-32768n, 32767n], uint16: [0n, 65535n], int32: [-2147483648n, 2147483647n], uint32: [0n, 4294967295n], int64: [-9223372036854775808n, 9223372036854775807n], uint64: [0n, 18446744073709551615n] };
/**
 * Full original custom converter: IsDefined/GetName write and exact canonical-name read.
 * The read condition implies that every accepted string belongs to Enum.GetName's finite range;
 * actual canonical TryParse metadata retains aliases and names that CLR parsing cannot read.
 */
export function createNativeStrictEnumConverter(type) {
    const range = limits[type.underlying];
    if (!range || !type.name || !type.enumName)
        throw new TypeError('Complete actual StrictStringEnumConverter CLR metadata is required.');
    const fieldNames = new Map();
    for (const field of type.fields) {
        if (typeof field.name !== 'string' || typeof field.value !== 'bigint' || field.value < range[0] || field.value > range[1])
            throw new TypeError('The complete actual Enum.GetNames/GetValues metadata is required.');
        let values = fieldNames.get(field.name);
        if (!values) {
            values = new Set();
            fieldNames.set(field.name, values);
        }
        values.add(field.value);
    }
    const writes = new Map(), reads = new Map();
    const readable = new Map();
    for (const field of type.fields) {
        if (typeof field.canonicalName !== 'string' || typeof field.canonicalReadable !== 'boolean' || !fieldNames.get(field.canonicalName)?.has(field.value)
            || field.canonicalParsedValue !== null && (typeof field.canonicalParsedValue !== 'bigint' || field.canonicalParsedValue < range[0] || field.canonicalParsedValue > range[1]))
            throw new TypeError('Actual Enum.GetName and canonical TryParse metadata is required.');
        if (writes.has(field.value) && (writes.get(field.value) !== field.canonicalName || readable.get(field.value) !== field.canonicalReadable))
            throw new TypeError('Aliases must retain the same actual Enum.GetName result.');
        writes.set(field.value, field.canonicalName);
        readable.set(field.value, field.canonicalReadable);
        if (field.canonicalReadable) {
            if (field.canonicalParsedValue === null || reads.has(field.canonicalName) && reads.get(field.canonicalName) !== field.canonicalParsedValue)
                throw new TypeError('Canonical names must retain their same actual TryParse result.');
            reads.set(field.canonicalName, field.canonicalParsedValue);
        }
    }
    for (const [name, value] of reads)
        if (writes.get(value) !== name)
            throw new TypeError('An accepted canonical name requires its actual IsDefined and GetName result.');
    return Object.freeze({
        readName: (name) => reads.get(name),
        writeName: (value) => {
            if (typeof value !== 'bigint' || value < range[0] || value > range[1])
                throw new TypeError('An actual CLR enum underlying value is required.');
            return writes.get(value);
        },
    });
}
