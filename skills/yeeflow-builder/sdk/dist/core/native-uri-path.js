// Uri.Compress, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
import { NativeUriSyntaxFlags as F } from './native-uri-syntax.js';
/** Source caller slices off its secured DOS/UNC prefix before compression. */
export function compressNativeUriPath(value, syntaxFlags) {
    const span = value.split('');
    let length = span.length, slashCount = 0, lastSlash = 0, dotCount = 0, removeSegments = 0;
    const remove = (source, target) => {
        const removed = source - target;
        for (let position = source; position < length; position++)
            span[target++] = span[position];
        length -= removed;
    };
    for (let i = length - 1; i >= 0; i--) {
        let ch = span[i];
        if (ch === '\\' && (syntaxFlags & F.ConvertPathSlashes) !== 0)
            span[i] = ch = '/';
        if (ch === '/')
            slashCount++;
        else {
            if (slashCount > 1)
                lastSlash = i + 1;
            slashCount = 0;
        }
        if (ch === '.') {
            dotCount++;
            continue;
        }
        if (dotCount !== 0) {
            const skipSegment = (syntaxFlags & F.CanonicalizeAsFilePath) === 0 && (dotCount > 2 || ch !== '/');
            if (!skipSegment && ch === '/' && (lastSlash === i + dotCount + 1 || lastSlash === 0 && i + dotCount + 1 === length)
                && dotCount <= 2) {
                lastSlash = i + 1 + dotCount + (lastSlash === 0 ? 0 : 1);
                remove(lastSlash, i + 1);
                lastSlash = i;
                if (dotCount === 2)
                    removeSegments++;
                dotCount = 0;
                continue;
            }
            dotCount = 0;
        }
        if (ch === '/') {
            if (removeSegments !== 0) {
                removeSegments--;
                remove(lastSlash + 1, i + 1);
            }
            lastSlash = i;
        }
    }
    if (length !== 0 && (syntaxFlags & F.CanonicalizeAsFilePath) !== 0 && slashCount <= 1) {
        if (removeSegments !== 0 && span[0] !== '/') {
            remove(lastSlash + 1, 0);
        }
        else if (dotCount !== 0 && (lastSlash === dotCount || lastSlash === 0 && dotCount === length)) {
            remove(dotCount + (lastSlash === 0 ? 0 : 1), 0);
        }
    }
    return span.slice(0, length).join('');
}
