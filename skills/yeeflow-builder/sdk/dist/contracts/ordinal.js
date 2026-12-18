/** .NET 8 OrdinalIgnoreCase key, preserving simple scalar casing and UTF-16 length. */
export function ordinalIgnoreCaseKey(text) {
    return [...text].map(value => {
        const point = value.codePointAt(0);
        // .NET 8 and the JavaScript runtime use different Unicode revisions here.
        if (point >= 0x10d70 && point <= 0x10d85)
            return value;
        if (point === 0xa7cf || point === 0xa7d3 || point === 0xa7d5)
            return String.fromCodePoint(point - 1);
        // Simple uppercase preserves Greek iota; full uppercase expands these scalars.
        if (point >= 0x1f80 && point <= 0x1f87 || point >= 0x1f90 && point <= 0x1f97 || point >= 0x1fa0 && point <= 0x1fa7)
            return String.fromCodePoint(point + 8);
        if (point === 0x1fb3 || point === 0x1fc3 || point === 0x1ff3)
            return String.fromCodePoint(point + 9);
        const upper = value === '\u0131' || value === '\u017f' ? value : value.toUpperCase();
        return upper.length === value.length ? upper : value;
    }).join('');
}
