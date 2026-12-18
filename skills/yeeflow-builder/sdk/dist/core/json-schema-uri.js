import { nativeUriUnicodeLiteralRanges } from './json-schema-uri-data.js';
/** System.Uri.ToString safely unescapes Unicode using different IRI ranges in queries. */
export function nativeUriDisplay(text) {
    const query = text.indexOf('?'), fragment = text.indexOf('#');
    return text.replace(/%(?:C[2-9A-F]|D[0-9A-F])%[89AB][0-9A-F]|%E[0-9A-F](?:%[89AB][0-9A-F]){2}|%F[0-4](?:%[89AB][0-9A-F]){3}/gi, (escaped, offset) => {
        let value;
        try {
            value = decodeURIComponent(escaped);
        }
        catch {
            return escaped;
        }
        const code = value.codePointAt(0);
        const component = fragment >= 0 && offset > fragment ? 'fragment' : query >= 0 && offset > query ? 'query' : 'path';
        return nativeUriUnicodeLiteralRanges[component].some(([start, end]) => code >= start && code <= end) ? value : escaped;
    });
}
