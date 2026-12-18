// .NET 8.0.30 TextSegmentationUtility, UAX#29 revision 35; MIT, see json-schema-native-LICENSE.txt.
import { nativeGraphemeRanges } from './json-schema-grapheme-data.js';
export function nativeGraphemeType(codePoint) {
    let left = 0, right = nativeGraphemeRanges.length - 1;
    while (left <= right) {
        const middle = (left + right) >>> 1, [start, end, type] = nativeGraphemeRanges[middle];
        if (codePoint < start)
            right = middle - 1;
        else if (codePoint > end)
            left = middle + 1;
        else
            return type;
    }
    return 0;
}
/** StringInfo.LengthInTextElements consumes extended grapheme clusters, rather than code points. */
export function nativeStringLength(value) {
    const types = [...value].map(character => nativeGraphemeType(character.codePointAt(0)));
    let index = 0, count = 0;
    const current = () => types[index] ?? 0;
    while (index < types.length) {
        const start = index;
        count++;
        while (current() === 7)
            index++; // Prepend
        if (index > start && [1, 2, 3].includes(current()))
            continue;
        let previous = current();
        index++;
        if (previous === 1) {
            if (current() === 2)
                index++;
            continue;
        }
        if (previous === 2 || previous === 3)
            continue;
        if (previous === 9 || previous === 10 || previous === 11 || previous === 12 || previous === 13) {
            while (previous === 9 && [9, 10, 12, 13].includes(current())
                || [10, 12].includes(previous) && [10, 11].includes(current())
                || [11, 13].includes(previous) && current() === 11) {
                previous = current();
                index++;
            }
        }
        else if (previous === 14) {
            for (;;) {
                while (current() === 4)
                    index++;
                if (current() !== 5)
                    break;
                index++;
                if (current() !== 14)
                    break;
                index++;
            }
        }
        else if (previous === 6 && current() === 6)
            index++;
        while ([4, 5, 8].includes(current()))
            index++;
    }
    return count;
}
