import { requireNativeUriHostService } from './native-uri-parser-host.js';
export function lowerNativeUriInvariant(value, nativeServices) {
    let firstUpper = -1;
    for (let i = 0; i < value.length; i++) {
        const code = value.charCodeAt(i);
        if (code > 127)
            return requireNativeUriHostService(nativeServices, 'lowerInvariant')(value);
        if (firstUpper < 0 && code >= 65 && code <= 90)
            firstUpper = i;
    }
    // TextInfo.Invariant preinitializes IsAsciiCasingSameAsInvariant=true. Its managed
    // fast path changes A-Z only; non-ASCII uses the actual Invariant/NLS/ICU service.
    if (firstUpper < 0)
        return value;
    const output = [value.slice(0, firstUpper)];
    for (let i = firstUpper; i < value.length; i++) {
        const code = value.charCodeAt(i);
        output.push(code >= 65 && code <= 90 ? String.fromCharCode(code + 32) : value[i]);
    }
    return output.join('');
}
export function lowerNativeUriInvariantChar(value, nativeServices) {
    if (value <= 127)
        return value >= 65 && value <= 90 ? value + 32 : value;
    return requireNativeUriHostService(nativeServices, 'lowerInvariantChar')(value);
}
