import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { appMenuValidationBaseline, mergeAppMenus } from './menus.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../../../contracts/values.js';
import { diffViewPaths } from '../list/view.js';
import { compileAppSchema } from './schema.js';
import { contentDigest } from '../../content-digest.js';
const json = (value) => { assertJson(value); return value; };
const same = (a, b) => a === b || a !== undefined && b !== undefined && canonicalJson(json(a)) === canonicalJson(json(b));
import { APP_SCHEMA_PATHS } from '../../../contracts/app.js';
export { APP_SCHEMA_PATHS } from '../../../contracts/app.js';
function appSchema(resources, category) {
    const resource = requireFixedResource(resources, APP_SCHEMA_PATHS[category], 'Schema');
    return json(JSON.parse(resource.content));
}
function validator(resources, category) {
    return compileAppSchema(appSchema(resources, category));
}
export function validateAppIdentity(identity) {
    const owner = ['applicationId', 'listSetId', 'appId', 'workspaceId', 'proof'];
    if (identity.proof === 'McpApplicationRead') {
        exact(identity, [...owner, 'responseHash', 'bindingHash'], [], 'identity');
        sha256(identity.responseHash);
        sha256(identity.bindingHash);
    }
    else {
        requireValue(identity.proof === 'AppReceiptConfirmed', 'AppIdentityUnconfirmed', 'identity');
        exact(identity, [...owner, 'actionRef', 'requestHash'], [], 'identity');
        text(identity.actionRef, 'actionRef');
        sha256(identity.requestHash);
    }
    int64(identity.applicationId);
    int64(identity.listSetId);
    text(identity.workspaceId, 'workspaceId');
    requireValue(identity.applicationId === identity.listSetId && Number.isInteger(identity.appId)
        && identity.appId > 0 && identity.appId <= 2147483647, 'AppIdentityUnconfirmed', 'identity');
}
/** Recursive object patches preserve omitted keys. Collections use explicit identity merging below. */
function merge(prior, patch) {
    if (patch === null || typeof patch !== 'object' || Array.isArray(patch))
        return structuredClone(patch);
    const result = prior && typeof prior === 'object' && !Array.isArray(prior) ? structuredClone(prior) : {};
    for (const [key, value] of Object.entries(patch))
        result[key] = merge(result[key], value);
    return result;
}
function mergeItems(prior, patches, key, nested) {
    const result = structuredClone(prior), seen = new Set();
    for (const raw of patches) {
        const patch = object(raw, 'upsert'), id = text(patch[key], key);
        requireValue(!seen.has(id), 'DuplicateAppResourceIdentity', key);
        seen.add(id);
        const index = result.findIndex(v => object(v, 'item')[key] === id), old = index < 0 ? undefined : result[index];
        const next = object(merge(old, raw), 'item');
        if (nested && Object.hasOwn(patch, nested.field)) {
            requireValue(Array.isArray(patch[nested.field]), 'AppResourceCollectionType', nested.field);
            const before = old ? object(old, 'item')[nested.field] : [];
            requireValue(Array.isArray(before), 'IncompleteAppResourceBaseline', nested.field);
            next[nested.field] = mergeItems(before, patch[nested.field], nested.key);
        }
        if (index < 0)
            result.push(json(next));
        else
            result[index] = json(next);
    }
    return result;
}
export function validateAppWorkspace(workspace) {
    const withReference = workspace.source === 'McpWorkspaceAndApplicationRead';
    exact(workspace, ['workspaceId', 'source', 'readHash', ...(withReference ? ['referenceApplicationId'] : [])], ['permission'], 'workspace');
    requireValue((withReference || workspace.source === 'McpWorkspaceRead') && (!Object.hasOwn(workspace, 'permission') || workspace.permission === 2 || workspace.permission === 4), 'AppWorkspacePermissionUnconfirmed', 'workspace');
    if (withReference)
        int64(workspace.referenceApplicationId);
    text(workspace.workspaceId, 'workspaceId');
    sha256(workspace.readHash);
}
export function prepareAppCreate(input) {
    exact(input, ['workspace', 'info', 'resources'], [], 'input');
    validateAppWorkspace(input.workspace);
    requireValue(input.info.WorkspaceID === input.workspace.workspaceId, 'WrongAppWorkspace', 'WorkspaceID');
    validator(input.resources, 'Info').validate(json(input.info));
    return deepFreeze({ kind: 'AppCandidate', operation: 'Create', category: 'Info', workspaceId: input.workspace.workspaceId,
        definition: structuredClone(input.info), changedPaths: Object.keys(input.info).map(k => '/' + k), resources: structuredClone(input.resources) });
}
export function validateAppBaseline(baseline) {
    exact(baseline, ['identity', 'definition', 'wire', 'source', 'responseHash', 'complete'], [], 'baseline');
    validateAppIdentity(baseline.identity);
    sha256(baseline.responseHash);
    if (baseline.identity.proof === 'McpApplicationRead') {
        requireValue(baseline.responseHash === baseline.identity.responseHash
            && contentDigest(canonicalJson(baseline.wire)) === baseline.responseHash, 'AppReadMismatch', 'baseline');
    }
    requireValue(baseline.complete === true && baseline.source === 'IndependentMcpRead' && baseline.definition.ID === baseline.identity.applicationId
        && baseline.definition.WorkspaceID === baseline.identity.workspaceId && typeof baseline.definition.Title === 'string'
        && baseline.wire.ID === baseline.definition.ID && baseline.wire.WorkspaceID === baseline.definition.WorkspaceID, 'IncompleteAppBaseline', 'baseline');
    const decoded = { ...structuredClone(baseline.wire) };
    if (typeof decoded.LayoutView === 'string')
        decoded.LayoutView = json(object(JSON.parse(decoded.LayoutView), 'LayoutView'));
    requireValue(same(decoded, baseline.definition), 'AppBaselineDefinitionMismatch', 'baseline');
}
const appearanceCollections = ['CustomColors', 'CustomFonts'];
const normalizedLabel = (label) => label.replace(/\s+/g, '_');
const guidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
/** Source: AppSettingsBatchPersistence.Layout and AppAppearanceAssembly; no host calls or random IDs. */
function appearancePlan(patch, prior, labels) {
    exact(labels, ['color1', 'color2', 'font1', 'font2'], [], 'translatedLabels');
    for (const [key, value] of Object.entries(labels))
        requireValue(typeof value === 'string' && value.trim().length > 0, 'AppAppearanceTranslationRequired', key);
    exact(patch, [], ['appearance', 'navigator-menu', 'GlobalColors', 'GlobalFonts', ...appearanceCollections], 'patch');
    requireValue(Object.keys(patch).length > 0, 'EmptyAppSettingsPatch', 'patch');
    const attrs = object(merge(json(prior), json(patch)), 'attrs'), slots = [], seen = new Set();
    for (const key of appearanceCollections) {
        const previous = prior[key] ?? [];
        requireValue(Array.isArray(previous), 'IncompleteAppAppearanceBaseline', key);
        if (!Object.hasOwn(patch, key) && previous.length > 0)
            continue;
        const supplied = Object.hasOwn(patch, key) ? patch[key] : [];
        requireValue(Array.isArray(supplied), 'AppAppearanceCollectionType', key);
        const records = previous.map(value => structuredClone(object(value, key)));
        for (const raw of supplied) {
            const item = object(raw, key), id = item.id;
            const index = id === undefined ? -1 : records.findIndex(value => value.id === id);
            requireValue(id === undefined || typeof id === 'string' && index >= 0 && !seen.has(id), 'AppAppearanceExistingIdRequired', key + '/id');
            if (id !== undefined)
                seen.add(String(id));
            const record = object(merge(index < 0 ? undefined : json(records[index]), raw), key);
            if (index < 0) {
                records.push(record);
                slots.push(record);
            }
            else
                records[index] = record;
        }
        if (records.length === 0 || previous.length === 0) {
            if (key === 'CustomColors') {
                for (const [id, label, value] of [['extra-color-2', labels.color2, '#F61515'], ['extra-color-1', labels.color1, '#F9C434']])
                    if (!records.some(record => record.id === id))
                        records.unshift({ id, label, value });
            }
            else {
                for (const label of [labels.font2, labels.font1])
                    if (!records.some(record => record.label === label)) {
                        const record = { label };
                        records.unshift(record);
                        slots.push(record);
                    }
            }
        }
        attrs[key] = records;
    }
    return { attrs, slots };
}
/** Count the one GUID batch before dispatching utils_generate_guid; planning leaves caller input untouched. */
export function appAppearanceGuidCount(patch, prior, translatedLabels) {
    return appearancePlan(patch, prior, translatedLabels).slots.length;
}
function appearanceGuidIds(allocation, count) {
    exact(allocation, ['toolName', 'count', 'responseHash', 'response'], [], 'guidAllocation');
    requireValue(Number.isInteger(allocation.count) && allocation.count === count
        && count >= 1 && count <= 1000, 'AppAppearanceGuidCount', 'guidAllocation/count');
    requireValue(sha256(allocation.responseHash) === contentDigest(canonicalJson(json(allocation.response))), 'AppAppearanceGuidResponseHash', 'responseHash');
    const response = exact(allocation.response, [], ['isError', 'structuredContent', 'content'], 'guidAllocation/response');
    requireValue(response.isError === undefined || response.isError === false, 'AppAppearanceGuidResponseError', 'isError');
    const idsFrom = (value) => {
        if (!Array.isArray(value))
            value = exact(value, ['result'], [], 'guidAllocation/result').result;
        requireValue(Array.isArray(value), 'AppAppearanceGuidResponse', 'result');
        return json(value);
    };
    let ids = response.structuredContent === undefined ? undefined : idsFrom(response.structuredContent);
    if (response.content !== undefined) {
        requireValue(Array.isArray(response.content), 'AppAppearanceGuidResponse', 'content');
        const texts = response.content.map(value => object(value, 'content')).filter(value => value.type === 'text');
        requireValue(texts.length === 1 && typeof texts[0].text === 'string', 'AppAppearanceGuidResponse', 'content');
        const fromText = idsFrom(JSON.parse(texts[0].text));
        requireValue(ids === undefined || same(ids, fromText), 'AppAppearanceGuidResponseConflict', 'content');
        ids = fromText;
    }
    requireValue(Array.isArray(ids) && ids.length === count && ids.every(id => typeof id === 'string' && guidPattern.test(id))
        && new Set(ids.map(id => String(id).toLowerCase())).size === count, 'AppAppearanceGuidResponse', 'result');
    return ids;
}
function assembleAppearance(patch, prior, context) {
    exact(context, ['translatedLabels'], ['guidAllocation'], 'appearanceAssembly');
    const { attrs, slots } = appearancePlan(patch, prior, context.translatedLabels);
    if (slots.length > 0) {
        requireValue(context.guidAllocation, 'AppAppearanceGuidAllocationRequired', 'appearanceAssembly');
        const ids = appearanceGuidIds(context.guidAllocation, slots.length);
        const oldIds = appearanceCollections.flatMap(key => (prior[key] ?? []).map(value => String(object(value, key).id).toLowerCase()));
        requireValue(ids.every(id => !oldIds.includes(id.toLowerCase())), 'AppAppearanceGuidAlreadyUsed', 'result');
        slots.forEach((record, index) => { record.id = ids[index]; });
    }
    else
        requireValue(context.guidAllocation === undefined, 'AppAppearanceUnusedGuidAllocation', 'appearanceAssembly');
    const validationBaseline = structuredClone(prior);
    for (const key of appearanceCollections) {
        if (same(attrs[key], prior[key]))
            continue;
        const records = attrs[key], ids = new Set(), labels = new Set();
        for (const record of records) {
            const id = text(record.id, key + '/id'), label = text(record.label, key + '/label'), normalized = normalizedLabel(label);
            requireValue(!ids.has(id) && /^[\p{L}\p{Mn}\p{Nd}\p{Pc}\s\u4e00-\u9fa5]+$/u.test(label) && !labels.has(normalized), 'AppAppearanceDuplicateOrInvalidLabel', key);
            ids.add(id);
            labels.add(normalized);
        }
        // Validate retained extensions against the same persisted ID after default insertion/appends change indices.
        const previous = prior[key] ?? [];
        validationBaseline[key] = records.map(record => previous.find(value => object(value, key).id === record.id) ?? null);
    }
    const referenceLabels = (source, key) => new Set((source[key] ?? [])
        .map(value => object(value, key)).filter(value => key !== 'CustomColors' || !['extra-color-1', 'extra-color-2'].includes(String(value.id)))
        .map(value => normalizedLabel(text(value.label, key + '/label'))));
    const colors = referenceLabels(attrs, 'CustomColors'), fonts = referenceLabels(attrs, 'CustomFonts');
    const priorColors = referenceLabels(prior, 'CustomColors'), priorFonts = referenceLabels(prior, 'CustomFonts');
    const removedLabel = [...priorColors].some(label => !colors.has(label)) || [...priorFonts].some(label => !fonts.has(label));
    const references = (value, previous) => {
        const unchanged = same(value, previous);
        if (unchanged && !removedLabel)
            return;
        if (typeof value === 'string') {
            for (const match of value.matchAll(/var\(--cus-c--([^)]+)\)/g))
                requireValue(colors.has(match[1]) || unchanged && !priorColors.has(match[1]), 'AppAppearanceUnknownColorReference', match[1]);
            if (value.startsWith('cus-f--'))
                requireValue(fonts.has(value.slice(7)) || unchanged && !priorFonts.has(value.slice(7)), 'AppAppearanceUnknownFontReference', value);
        }
        else if (Array.isArray(value))
            value.forEach((child, index) => references(child, Array.isArray(previous) ? previous[index] : undefined));
        else if (value !== null && typeof value === 'object')
            for (const [key, child] of Object.entries(value))
                references(child, previous !== null && previous !== undefined && !Array.isArray(previous) && typeof previous === 'object' ? previous[key] : undefined);
    };
    references(json(attrs), json(validationBaseline));
    return { attrs: json(attrs), validationBaseline: json(validationBaseline) };
}
export function prepareAppSettings(input) {
    exact(input, ['baseline', 'category', 'patch', 'references', 'resources'], ['appearanceAssembly', 'reorderMenus', 'removeEmptyMenuGroupIds', 'removeMenuItemIds'], 'input');
    validateAppBaseline(input.baseline);
    requireValue(input.appearanceAssembly === undefined || input.category === 'Appearance', 'AppAppearanceContextCategory', 'appearanceAssembly');
    requireValue(input.reorderMenus === undefined || input.category === 'Menus' && typeof input.reorderMenus === 'boolean', 'AppMenuContextCategory', 'reorderMenus');
    requireValue(input.removeEmptyMenuGroupIds === undefined || input.category === 'Menus' && Array.isArray(input.removeEmptyMenuGroupIds) && input.removeEmptyMenuGroupIds.length > 0, 'AppMenuContextCategory', 'removeEmptyMenuGroupIds');
    requireValue(input.removeMenuItemIds === undefined || input.category === 'Menus' && Array.isArray(input.removeMenuItemIds)
        && input.removeMenuItemIds.length > 0, 'AppMenuContextCategory', 'removeMenuItemIds');
    const baseline = input.baseline.definition, definition = structuredClone(baseline), patch = structuredClone(object(input.patch, 'patch'));
    requireValue((Object.keys(patch).length > 0 || !!input.removeEmptyMenuGroupIds?.length || !!input.removeMenuItemIds?.length) && Array.isArray(input.references), 'EmptyAppSettingsPatch', 'patch');
    if (input.category === 'Info') {
        exact(patch, [], ['Title', 'Description', 'IconUrl'], 'patch');
        for (const [key, value] of Object.entries(patch)) {
            requireValue(typeof value === 'string', 'AppInfoType', key);
            definition[key] = value;
        }
        const info = Object.fromEntries(['Title', 'WorkspaceID', 'Description', 'IconUrl'].filter(k => typeof definition[k] === 'string').map(k => [k, definition[k]]));
        validator(input.resources, 'Info').validate(json(info));
    }
    else {
        requireValue(['Appearance', 'Menus', 'Css'].includes(input.category), 'UnsupportedAppCategory', 'category');
        const layout = definition.LayoutView === undefined || definition.LayoutView === null ? {} : object(definition.LayoutView, 'LayoutView');
        if (input.category === 'Css') {
            exact(patch, ['customcss'], [], 'patch');
            requireValue(typeof patch.customcss === 'string', 'AppCssType', 'customcss');
            layout.customcss = patch.customcss;
        }
        if (input.category === 'Appearance') {
            const prior = layout.attrs === undefined ? {} : object(layout.attrs, 'attrs');
            if (input.appearanceAssembly !== undefined) {
                const assembled = assembleAppearance(patch, prior, input.appearanceAssembly);
                validator(input.resources, 'Appearance').validate(assembled.attrs, assembled.validationBaseline);
                layout.attrs = assembled.attrs;
            }
            else {
                // Preserve historical header-only fixed requests. Collections require explicit translated labels and GUID evidence.
                exact(patch, [], ['appearance', 'navigator-menu', 'GlobalColors', 'GlobalFonts'], 'patch');
                const attrs = merge(json(prior), json(patch));
                validator(input.resources, 'Appearance').validate(attrs, json(prior));
                layout.attrs = attrs;
            }
        }
        if (input.category === 'Menus') {
            exact(patch, [], ['sort', 'sortVer', 'closeautoadd'], 'patch');
            if (Object.hasOwn(patch, 'sort') || input.removeEmptyMenuGroupIds !== undefined || input.removeMenuItemIds !== undefined) {
                if (!Object.hasOwn(patch, 'sort'))
                    patch.sort = [];
                requireValue(Array.isArray(patch.sort) && (layout.sort === undefined || Array.isArray(layout.sort)), 'AppMenuCollectionType', 'sort');
                layout.sort = mergeAppMenus(layout.sort ?? [], patch.sort, input.baseline.identity, input.references, input.reorderMenus, input.removeEmptyMenuGroupIds, input.removeMenuItemIds);
                if (layout.sortVer === undefined)
                    layout.sortVer = 1;
                if (layout.closeautoadd === undefined)
                    layout.closeautoadd = false;
            }
            for (const key of ['sortVer', 'closeautoadd'])
                if (Object.hasOwn(patch, key))
                    layout[key] = patch[key];
            const menus = Object.fromEntries(['sort', 'sortVer', 'closeautoadd'].filter(k => Object.hasOwn(layout, k)).map(k => [k, layout[k]]));
            const priorMenus = Object.fromEntries(['sort', 'sortVer', 'closeautoadd'].filter(k => baseline.LayoutView && Object.hasOwn(object(baseline.LayoutView, 'LayoutView'), k))
                .map(k => [k, object(baseline.LayoutView, 'LayoutView')[k]]));
            if (Array.isArray(menus.sort))
                priorMenus.sort = appMenuValidationBaseline(priorMenus.sort ?? [], menus.sort);
            validator(input.resources, 'Menus').validate(json(menus), json(priorMenus));
        }
        definition.LayoutView = json(layout);
    }
    const changedPaths = diffViewPaths(json(baseline), json(definition));
    requireValue(changedPaths.length > 0, 'NoAppSettingsDifference', 'patch');
    return deepFreeze({ kind: 'AppCandidate', operation: 'Update', category: input.category, workspaceId: input.baseline.identity.workspaceId,
        identity: structuredClone(input.baseline.identity), baseline: structuredClone(baseline), definition, changedPaths, resources: structuredClone(input.resources) });
}
function resourceIds(items, key) {
    const ids = new Set();
    for (const item of items) {
        const id = int64(item[key], key);
        requireValue(!ids.has(id), 'DuplicateAppResourceIdentity', key);
        ids.add(id);
    }
    return ids;
}
function validateResources(category, items, baseline, resources, identity) {
    const names = { Group: 'Groups', Metadata: 'Metadata', Tag: 'Tags' };
    const sourceSchema = appSchema(resources, category), schema = compileAppSchema(sourceSchema);
    if (category !== 'Theme')
        schema.validate(json({ [names[category]]: items }), json({ [names[category]]: baseline }));
    const allRecords = items.map(v => object(v, 'resource')), key = category === 'Metadata' ? 'CategoryID' : 'ID';
    const records = allRecords.filter((record, index) => !same(record, baseline[index]));
    for (const record of records)
        requireValue(allRecords.filter(other => other[key] === record[key]).length === 1, 'DuplicateAppResourceIdentity', key);
    if (category === 'Theme') {
        const ids = new Set();
        for (const record of records) {
            requireValue(record.Type === 0 || record.Type === 1, 'AppThemeType', 'Type');
            const id = text(record.ID, 'ID');
            requireValue(!ids.has(id), 'DuplicateAppResourceIdentity', 'ID');
            ids.add(id);
            text(record.Name, 'Name');
            // Product owner corrected the Type=0 ID rule; the captured MCP description remains historical evidence.
            requireValue(record.Type === 0 ? id === `${identity.appId}_${identity.applicationId}` : /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id), 'AppThemeIdentity', 'ID');
            if (record.Type === 0) {
                const config = object(record.Config, 'Config'), ext = record.Ext == null ? {} : object(record.Ext, 'Ext');
                const prior = baseline.find(v => v.ID === id), priorRecord = prior ? object(prior, 'prior') : undefined;
                const priorConfig = priorRecord?.Config === undefined ? undefined : object(priorRecord.Config, 'prior/Config');
                const oldExt = priorRecord?.Ext == null ? {} : object(priorRecord.Ext, 'prior/Ext');
                const project = (config, extension) => json({ ...config,
                    ...(Object.hasOwn(extension, 'controlDefaultId') ? { controlDefaultId: extension.controlDefaultId } : {}) });
                schema.validate(project(config, ext), priorConfig === undefined ? undefined : project(priorConfig, oldExt));
                if (Object.hasOwn(ext, 'controlDefaultId') && ext.controlDefaultId !== oldExt.controlDefaultId) {
                    const allowed = object(object(object(sourceSchema, 'styles').$defs, 'styles/$defs').systemControlStyleId, 'systemControlStyleId').enum;
                    requireValue(Array.isArray(allowed) && allowed.includes(ext.controlDefaultId), 'AppControlStyleNotMigrated', 'Ext/controlDefaultId');
                }
            }
            else
                requireValue(baseline.some(v => v.ID === id && same(v, record)), 'AppControlThemeNotMigrated', 'Theme');
        }
    }
    else
        resourceIds(records, key);
    if (category === 'Metadata')
        for (const record of records) {
            const children = record.Metadatas.map(v => object(v, 'metadata')), ids = resourceIds(children, 'ID'), parents = new Map();
            for (const child of children) {
                const parent = int64(child.ParentID);
                requireValue(parent === record.CategoryID || ids.has(parent), 'AppMetadataParentMissing', 'ParentID');
                parents.set(String(child.ID), parent);
            }
            const previous = baseline.find(v => v.CategoryID === record.CategoryID);
            if (previous)
                for (const child of children) {
                    const old = object(previous, 'prior').Metadatas.map(v => object(v, 'metadata')).find(v => v.ID === child.ID);
                    requireValue(!old || child.ParentID === old.ParentID, 'AppMetadataParentChanged', 'ParentID');
                }
            for (const id of ids) {
                const seen = new Set();
                let current = id;
                while (parents.has(current)) {
                    requireValue(!seen.has(current), 'AppMetadataCycle', 'ParentID');
                    seen.add(current);
                    current = parents.get(current);
                }
            }
        }
    if (category === 'Metadata') {
        const identities = (values) => values.flatMap(r => [{ ID: r.CategoryID }, ...r.Metadatas.map(v => ({ ID: object(v, 'metadata').ID }))]);
        const changedIds = resourceIds(identities(records), 'ID'), contextIds = identities(allRecords);
        for (const id of changedIds)
            requireValue(contextIds.filter(other => other.ID === id).length === 1, 'DuplicateAppResourceIdentity', 'ID');
    }
    if (category === 'Tag') {
        const tags = (values) => values.flatMap(r => r.Tags.map(v => object(v, 'tag')));
        const changedTags = tags(records), contextTags = tags(allRecords), ids = resourceIds(changedTags, 'TagID');
        for (const id of ids)
            requireValue(contextTags.filter(other => other.TagID === id).length === 1, 'DuplicateAppResourceIdentity', 'TagID');
        for (const tag of changedTags)
            for (const id of tag.TargetTagIDs)
                requireValue(contextTags.some(other => other.TagID === int64(id)), 'AppTagTargetMissing', 'TargetTagIDs');
    }
}
export function prepareAppResources(input) {
    exact(input, ['identity', 'category', 'baseline', 'upserts', 'baselineEvidence', 'resources'], [], 'input');
    validateAppIdentity(input.identity);
    requireValue(['Theme', 'Group', 'Metadata', 'Tag'].includes(input.category), 'UnsupportedAppResourceCategory', 'category');
    exact(input.baselineEvidence, ['source', 'responseHash', 'complete'], [], 'baselineEvidence');
    sha256(input.baselineEvidence.responseHash);
    requireValue(input.baselineEvidence.source === 'IndependentMcpRead' && input.baselineEvidence.complete === true
        && Array.isArray(input.baseline) && Array.isArray(input.upserts) && input.upserts.length > 0, 'IncompleteAppResourceBaseline', 'baseline');
    if (input.category === 'Metadata')
        requireValue(input.upserts.every(record => !Object.hasOwn(object(record, 'metadata'), 'Ext')), 'AppMetadataCategoryExtensionReadOnly', 'upserts/Ext');
    const nested = input.category === 'Metadata' ? { field: 'Metadatas', key: 'ID' } : input.category === 'Tag' ? { field: 'Tags', key: 'TagID' } : undefined;
    const definition = mergeItems(json(input.baseline), json(input.upserts), input.category === 'Metadata' ? 'CategoryID' : 'ID', nested);
    if (input.category === 'Metadata') {
        const previous = new Map(input.baseline.map(record => [record.CategoryID, object(record, 'metadata')]));
        for (const record of definition) {
            const category = object(record, 'metadata'), prior = previous.get(record.CategoryID);
            if (!prior) {
                if (!Object.hasOwn(category, 'Status'))
                    category.Status = 1;
                if (!Object.hasOwn(category, 'Metadatas'))
                    category.Metadatas = [];
            }
            if (!Array.isArray(category.Metadatas))
                continue;
            const existingIds = new Set(prior?.Metadatas?.map(child => object(child, 'metadata').ID));
            for (const child of category.Metadatas) {
                const item = object(child, 'metadata');
                if (existingIds.has(item.ID))
                    continue;
                requireValue(item.ParentID != null && item.ParentID !== '0' && item.ParentID !== 0, 'AppMetadataParentRequired', 'Metadatas[].ParentID');
                if (!Object.hasOwn(item, 'Order'))
                    item.Order = 0;
                if (!Object.hasOwn(item, 'Status'))
                    item.Status = 1;
            }
        }
    }
    if (input.category === 'Tag')
        requireValue(input.upserts.every(v => v.ID !== '0'), 'DefaultAppTagCategoryReadOnly', 'ID');
    validateResources(input.category, definition, input.baseline, input.resources, input.identity);
    const changedPaths = diffViewPaths(json(input.baseline), json(definition));
    requireValue(changedPaths.length > 0, 'NoAppResourceDifference', 'upserts');
    return deepFreeze({ kind: 'AppCandidate', operation: 'Update', category: input.category, workspaceId: input.identity.workspaceId, identity: structuredClone(input.identity),
        definition, baseline: structuredClone(input.baseline), changedPaths, resources: structuredClone(input.resources) });
}
