import { assertAkAgentSecretFree } from '../../../contracts/agent-secret-boundary.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue } from '../../../contracts/values.js';
import { compileJsonSchema } from '../../json-schema.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { validateNativeFilterOutputRawSchema } from '../list/native-filter-mutation.js';
export function prepareKnowledgeDefinition(input, resultSchema, filterSchema) {
    const { resourceId, baseline, edit, selectable, allocatedSourceIds, configuredFilters, approvedIcon } = input;
    int64(resourceId, 'resourceId');
    assertAkAgentSecretFree(edit);
    exact(edit, [], ['Name', 'Description', 'IconUrl', 'Sources'], 'edit');
    requireValue(baseline === undefined || baseline.ID === resourceId, 'KnowledgeBaselineMismatch', 'baseline');
    requireValue(edit.Sources === undefined || Array.isArray(edit.Sources) && edit.Sources.length <= 50, 'KnowledgeEditsInvalid', 'edit.Sources');
    requireValue((edit.Description === undefined || typeof edit.Description === 'string')
        && (edit.IconUrl === undefined || typeof edit.IconUrl === 'string'), 'KnowledgeEditsInvalid', 'edit');
    const originals = new Map((baseline?.Datas ?? []).map(source => [int64(source.ID), source]));
    requireValue(originals.size === (baseline?.Datas.length ?? 0), 'KnowledgeDuplicateSourceRecord', 'baseline.Datas');
    const updateById = new Map(), additions = [];
    for (const change of edit.Sources ?? []) {
        exact(change, [], ['ID', 'Source', 'Fields', 'IsAuto', 'filterRequired'], 'source edit');
        requireValue((change.IsAuto === undefined || typeof change.IsAuto === 'boolean')
            && (change.filterRequired === undefined || typeof change.filterRequired === 'boolean'), 'KnowledgeEditsInvalid', 'source edit');
        if (change.ID === undefined)
            additions.push(change);
        else {
            const id = int64(change.ID);
            requireValue(originals.has(id) && !updateById.has(id), 'KnowledgeSourceRecordMismatch', 'source edit.ID');
            updateById.set(id, change);
        }
    }
    requireValue(additions.length === allocatedSourceIds.length, 'KnowledgeSourceAllocationMismatch', 'allocatedSourceIds');
    const properties = object(object(resultSchema, 'schema').properties, 'schema.properties');
    const sourceItems = object(object(properties.Datas, 'schema.Datas').items, 'schema.Datas.items');
    const sourceTypes = object(object(sourceItems.properties, 'schema.Datas.items.properties').Type, 'schema.Datas.items.Type').enum;
    requireValue(Array.isArray(sourceTypes), 'KnowledgeSourceTypeSchemaInvalid', 'schema.Datas.items.Type.enum');
    const ids = new Set([resourceId]), consumedFilters = new Set();
    const build = (id, prior, change) => {
        requireValue(!ids.has(int64(id)), 'KnowledgeDuplicateSourceRecord', 'source.ID');
        ids.add(id);
        const listId = int64(change?.Source ?? prior?.Source, 'source.ListID');
        const matches = selectable.filter(source => source.listId === listId);
        requireValue(matches.length === 1, 'KnowledgeSourceNotSelectable', 'source.ListID');
        const selection = matches[0];
        const sameList = prior !== undefined && prior.Source === listId;
        const sourceType = sameList ? prior.Type : selection.type;
        requireValue(sourceTypes.includes(sourceType), sourceType === 64 ? 'KnowledgeDataReportSourceUnsupported' : 'KnowledgeSourceTypeUnsupported', 'source.Type');
        const original = prior?.Settings;
        requireValue(!prior || original?.ListID === prior.Source, 'KnowledgeSourceSettingsMismatch', 'source.Settings');
        requireValue(!sameList || original.ListSetID === selection.listSetId && original.AppID === selection.appId, 'KnowledgeSourceScopeMismatch', 'source.Settings');
        const fields = change?.Fields ?? (sameList ? original?.Fields : undefined);
        requireValue(Array.isArray(fields) && fields.length > 0 && new Set(fields).size === fields.length
            && fields.every(field => selection.fields.filter(item => item.fieldName === field).length === 1), 'KnowledgeSourceFieldsInvalid', 'source.Fields');
        const configured = configuredFilters.get(id);
        requireValue(change?.filterRequired === true ? Array.isArray(configured) : configured === undefined, 'KnowledgeFilterNotConfigured', 'source.Conditions');
        requireValue(sameList || !original?.Conditions.length || configured !== undefined, 'KnowledgeChangedSourceNeedsFilter', 'source.Conditions');
        if (configured !== undefined)
            consumedFilters.add(id);
        const conditions = configured ?? (sameList ? original.Conditions : []);
        validateNativeFilterOutputRawSchema(new NativeJsonElement(JSON.stringify(conditions)), filterSchema, selection.fields);
        return { ID: id, Name: sameList ? prior.Name : selection.title, Type: sourceType, Source: listId,
            IsAuto: change?.IsAuto ?? prior?.IsAuto ?? false, Settings: { AppID: selection.appId, ListSetID: int64(selection.listSetId),
                ListID: listId, Fields: [...fields], Conditions: structuredClone(conditions) } };
    };
    const datas = [...[...originals].map(([id, source]) => build(id, source, updateById.get(id))),
        ...additions.map((change, index) => build(allocatedSourceIds[index], undefined, change))];
    requireValue(consumedFilters.size === configuredFilters.size, 'KnowledgeUnexpectedFilter', 'configuredFilters');
    let icon = approvedIcon ?? edit.IconUrl ?? baseline?.IconUrl;
    if (!baseline && icon === undefined) {
        const fallback = object(properties.IconUrl, 'schema.IconUrl').default;
        requireValue(typeof fallback === 'string' && !isBuilderWhitespace(fallback), 'KnowledgeDefaultIconUnavailable', 'schema.IconUrl.default');
        icon = fallback;
    }
    requireValue(approvedIcon === undefined || edit.IconUrl === undefined || approvedIcon === edit.IconUrl, 'KnowledgeIconMismatch', 'IconUrl');
    requireValue(icon === undefined || icon === null || typeof icon === 'string', 'KnowledgeIconInvalid', 'IconUrl');
    if (typeof icon === 'string' && icon.trimStart().startsWith('{')) {
        const config = exact(JSON.parse(icon), [], ['i', 'b', 'c'], 'IconUrl');
        requireValue(Object.values(config).every(value => typeof value === 'string'), 'KnowledgeIconInvalid', 'IconUrl');
    }
    const name = edit.Name ?? baseline?.Name;
    requireValue(typeof name === 'string', 'KnowledgeNameRequired', 'Name');
    const description = edit.Description ?? baseline?.Description;
    const definition = { ID: resourceId, Name: name, Status: baseline?.Status ?? 1, Datas: datas,
        ...(description !== undefined ? { Description: description } : {}), ...(icon !== undefined ? { IconUrl: icon } : {}),
        ...(baseline?.Attr !== undefined ? { Attr: structuredClone(baseline.Attr) } : {}) };
    assertJson(definition);
    assertAkAgentSecretFree(definition);
    requireValue(compileJsonSchema(resultSchema).evaluate(definition).valid, 'KnowledgeOutputSchemaInvalid', 'definition');
    return deepFreeze(definition);
}
