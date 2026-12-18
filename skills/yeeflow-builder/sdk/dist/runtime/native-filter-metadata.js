import { NativeJsonElement, isBuilderWhitespace } from '../contracts/index.js';
import { NativeFilterClarificationError, NativeFilterHostException, nativeFilterExceptionType, nativeFilterExceptionMessage, nativeFilterEffectiveType, nativeFilterAllowedOperators, requireNativeFilterMetadataValue as notNull, requireNativeFilterMetadataSequence as sourceSequence } from '../core/index.js';
import { readNativeFilterMetadataContext } from './native-filter-metadata-context.js';
function readRule(rules, key) {
    const value = rules.valueKind === 'Object' ? rules.tryGetProperty(key) : undefined, text = value?.valueKind === 'String' ? value.getString() : null;
    return text === null || isBuilderWhitespace(text) ? null : text;
}
/** Complete original source-scoped load, application fallback and per-binding success/failure cache. */
export async function loadNativeFilterMetadata(host, listId, fields, sourceScope, signal) {
    const result = [], queried = new Map();
    let appCategories = null;
    for (const original of fields ?? []) {
        const field = original;
        let type, operators;
        try {
            type = nativeFilterEffectiveType(field, host.dateEnvironment);
            operators = nativeFilterAllowedOperators(field, field?.FieldName === 'ListDataID' ? 'input_number' : type);
        }
        catch (error) {
            if (error instanceof NativeFilterClarificationError)
                continue;
            throw error;
        }
        const selected = notNull(original);
        if (type !== 'metadata' && type !== 'mutiple-metadata') {
            result.push({ FieldName: selected.FieldName, Operators: operators, Metadata: null, MetadataQueryError: null });
            continue;
        }
        const source = readRule(selected.Rules, 'source'), category = readRule(selected.Rules, 'categoryId');
        if (source === null || category === null || listId === null) {
            result.push({ FieldName: selected.FieldName, Operators: operators, Metadata: null, MetadataQueryError: 'Metadata binding is incomplete in the trusted list definition.' });
            continue;
        }
        let cache = queried.get(source);
        if (cache === undefined) {
            cache = new Map();
            queried.set(source, cache);
        }
        let lookup = cache.get(category);
        if (lookup === undefined) {
            try {
                let catalog = await readNativeFilterMetadataContext(host, listId, source, category, sourceScope?.ListSetId ?? null, signal);
                if (catalog === null && source === 'app' && sourceScope !== null && host.appResources !== undefined) {
                    const scope = host.getRequiredApplicationScope();
                    if (sourceScope.AppId === scope.AppId && sourceScope.ListSetId === scope.ListSetId) {
                        appCategories ??= await host.appResources.getAppMetadatasAsync(signal);
                        const matches = sourceSequence(appCategories).filter(item => notNull(item).CategoryID.toString() === category);
                        if (matches.length !== 1)
                            throw new NativeFilterHostException('InvalidDataException', 'The bound metadata category is missing or ambiguous in the source application.');
                        const matched = notNull(matches[0]), items = sourceSequence(matched.Metadatas).filter(item => notNull(item).Status === 1)
                            .map(item => ({ Id: notNull(item).ID.toString(), Name: notNull(item).Name, Code: notNull(item).Code }));
                        catalog = { ListId: listId, Source: source, CategoryId: category, Items: items, Name: matched.Name };
                    }
                }
                if (catalog === null)
                    throw new NativeFilterHostException('NotSupportedException', 'No complete metadata options are available for this bound category in the execution context.');
                if (catalog.ListId !== listId || catalog.Source !== source || catalog.CategoryId !== category || catalog.Items === null
                    || catalog.Items.some(item => notNull(item).Id === null || isBuilderWhitespace(notNull(item).Id) || notNull(item).Name === null || isBuilderWhitespace(notNull(item).Name))
                    || new Set(catalog.Items.map(item => notNull(item).Id)).size !== catalog.Items.length)
                    throw new NativeFilterHostException('InvalidDataException', 'The metadata query returned an invalid identity, duplicate IDs or another source/category.');
                lookup = { Value: catalog, Error: null };
            }
            catch (error) {
                if (!['NotSupportedException', 'IO.InvalidDataException', 'InvalidDataException', 'UnauthorizedAccessException', 'Akmii.AIBuilder.Engine.Errors.AIBuilderValidationException'].includes(nativeFilterExceptionType(error) ?? ''))
                    throw error;
                lookup = { Value: null, Error: nativeFilterExceptionMessage(error) };
            }
            cache.set(category, lookup);
        }
        result.push({ FieldName: selected.FieldName, Operators: operators, Metadata: lookup.Value, MetadataQueryError: lookup.Error });
    }
    return result;
}
export async function loadNativeFilterMetadataForList(host, listId, signal) {
    if (listId === null || host.dataLists === undefined)
        return null;
    let metadata;
    try {
        metadata = await host.dataLists.getDataListMetadataAsync(listId, signal);
    }
    catch (error) {
        if (nativeFilterExceptionType(error) === 'NotSupportedException')
            return null;
        throw error;
    }
    return metadata === null ? null : loadNativeFilterMetadata(host, listId, metadata.Fields, { AppId: metadata.AppId, ListSetId: metadata.ListSetId }, signal);
}
