import { assertJson, canonicalJson, deepFreeze, exact, int64, requireValue, text } from '../../../contracts/values.js';
import { appResourceWriteItems, APP_SCHEMA_PATHS } from '../../../contracts/app.js';
import { contentDigest } from '../../content-digest.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function checkAppExecutionTarget(target, operation, objectKind) {
    requireValue(operation === 'Create' || operation === 'Update', 'AppOperationOutsideScope', 'operation');
    exact(target, ['kind', 'workspaceId', 'appId', 'category'], operation === 'Create' ? ['title'] : ['applicationId'], 'target');
    text(target.workspaceId, 'workspaceId');
    requireValue(target.kind === 'App' && Number.isInteger(target.appId) && target.appId > 0 && target.appId <= 999, 'InvalidAppTarget', 'target');
    if (operation === 'Create') {
        requireValue(objectKind === 'AppRoot' && target.category === 'Info', 'AppCreateShellOnly', 'target');
        text(target.title, 'title');
    }
    else {
        int64(target.applicationId);
        requireValue(objectKind === 'AppRoot' ? ['Info', 'Appearance', 'Menus', 'Css'].includes(target.category)
            : ['Group', 'Metadata', 'Tag', 'Theme'].includes(target.category), 'AppCategoryOutsideScope', 'target');
    }
}
/** Rebuild the domain candidate and codec; fixed transport cannot bypass Hard Validation. */
export function checkedAppExecutionInput(input) {
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'definition', 'changedPaths', 'references', 'resources', 'preparation', 'publication'], [], 'appInput');
    requireValue(['AppRoot', 'AppResource'].includes(input.objectKind) && ['Create', 'Update'].includes(input.operation), 'AppOperationOutsideScope', 'input');
    checkAppExecutionTarget(input.target, input.operation, input.objectKind);
    requireValue(Array.isArray(input.references) && input.references.length === 0 && Array.isArray(input.resources) && same(input.resources, input.definition.resources), 'AppCandidateMismatch', 'resources/references');
    const path = APP_SCHEMA_PATHS[input.target.category];
    requireValue(input.target.category === 'Css' ? input.resources.length === 0 : input.resources.length === 1 && input.resources[0].relativePath === path
        && input.resources[0].kind === 'Schema'
        && contentDigest(input.resources[0].content) === input.resources[0].contentHash, 'AppSchemaSourceMismatch', 'resources');
    const prepared = input.definition;
    requireValue(prepared.workspaceId === input.target.workspaceId && prepared.category === input.target.category
        && same(prepared.changedPaths, input.changedPaths), 'AppCandidateMismatch', 'definition/target');
    if (input.operation === 'Create')
        requireValue(!Array.isArray(prepared.definition) && prepared.definition.Title === input.target.title, 'AppCreateTitleMismatch', 'definition/Title');
    if (prepared.identity)
        requireValue(prepared.identity.applicationId === input.target.applicationId && prepared.identity.appId === input.target.appId, 'AppIdentityMismatch', 'identity');
    return deepFreeze(structuredClone(input));
}
export function submittedAppIds(input) {
    if (!Array.isArray(input.definition.definition))
        return [];
    return appResourceWriteItems(input.definition).flatMap(item => {
        const record = item;
        const primary = input.target.category === 'Metadata' ? record.CategoryID : record.ID;
        const nested = input.target.category === 'Metadata' ? record.Metadatas : input.target.category === 'Tag' ? record.Tags : [];
        return [String(primary), ...(Array.isArray(nested) ? nested.map(child => String(child[input.target.category === 'Metadata' ? 'ID' : 'TagID'])) : [])];
    });
}
