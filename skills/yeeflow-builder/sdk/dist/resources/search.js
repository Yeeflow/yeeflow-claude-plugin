import { requireValue } from '../contracts/values.js';
import { builderOrdinalCase } from './ordinal.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
const wellFormed = (value) => value.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '\uFFFD');
/** Complete content/path ranking from FileSystemAIAgentResourceProvider.SearchAsync.
 * The caller supplies only documents from its authorized, verified Catalog snapshot.
 */
export function rankBuilderResourceDocuments(query, documents) {
    requireValue(typeof query === 'string' && !isBuilderWhitespace(query), 'InvalidQuery', 'catalog');
    const fullQuery = builderOrdinalCase(query), tokens = query.split(/[ \t\r\n/\-_]+/).map(trimBuilderWhitespace).filter(Boolean).map(builderOrdinalCase);
    const result = [];
    for (const document of documents) {
        const searchable = builderOrdinalCase(document.relativePath + '\n' + document.content);
        const matches = tokens.filter(token => searchable.includes(token)).length;
        if (matches === 0 && !searchable.includes(fullQuery))
            continue;
        result.push({ relativePath: document.relativePath, kind: document.kind,
            snippet: wellFormed(document.content.slice(0, 1000)),
            score: matches + (builderOrdinalCase(document.relativePath).includes(fullQuery) ? 2 : 0) });
    }
    return result.sort((a, b) => b.score - a.score || (a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0));
}
/** Builder's content search return contract, including its 1..10 result clamp. */
export function searchBuilderResourceDocuments(query, documents, maxResults = 5) {
    requireValue(Number.isInteger(maxResults) && maxResults >= -2147483648 && maxResults <= 2147483647, 'InvalidSearchResultLimit', 'maxResults');
    return rankBuilderResourceDocuments(query, documents).slice(0, Math.max(1, Math.min(10, maxResults)));
}
