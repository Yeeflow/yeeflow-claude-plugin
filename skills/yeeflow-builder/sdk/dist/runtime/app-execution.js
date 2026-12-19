import { pinnedTool } from '../contracts/tool-names.js';
import { isAtomicNativeConnection } from './atomic-native-policy.js';
import { applicationSaveToolHash, appResourceListToolHash } from './mcp-tool-revisions.js';
import { isNativeHost } from '../contracts/native-host.js';
import { encodeApp, encodeAppResources } from '../adapters/index.js';
import { checkedAppExecutionInput, submittedAppIds, prepareAppCreate, prepareAppSettings, prepareAppResources } from '../core/index.js';
import pins from '../contracts/native-app.generated.js';
import { createHash } from 'node:crypto';
import { assertJson, canonicalJson, exact, object, requireValue, sha256, text } from '../contracts/values.js';
export const APP_EXECUTION_BINDING = pins.adapterBinding;
// Compare every saved entry, including its extensions. Only an explicit move may change its parent.
function validateMenuUpdate(before, after, settings) {
    const reorder = settings.reorderMenus === true;
    const removed = new Set([...(settings.removeMenuItemIds ?? []), ...(settings.removeEmptyMenuGroupIds ?? [])]);
    function entries(nodes, parent = '') {
        return nodes.flatMap(raw => {
            const node = object(raw, 'menu');
            const id = text(node.ListID ?? node.ID, 'menu/identity');
            const fixed = { ...node };
            delete fixed.Icon;
            if (node.Type !== 'link')
                delete fixed.IsHidden;
            if (node.Type === 'classes') {
                delete fixed.Title;
                delete fixed.list;
            }
            else
                delete fixed.DisplayName;
            return [{ id, type: node.Type, fixed: canonicalJson([reorder ? '' : parent, fixed]) },
                ...entries(Array.isArray(node.list) ? node.list : [], id)];
        });
    }
    const remaining = entries(after);
    for (const old of entries(before)) {
        if (removed.has(old.id)) {
            requireValue(!remaining.some(item => item.id === old.id), 'AppMenuRemovalConflict', old.id);
            continue;
        }
        const index = remaining.findIndex(item => item.fixed === old.fixed);
        requireValue(index >= 0, 'AppMenuProtectedFields', old.id);
        remaining.splice(index, 1);
    }
    // Core validates process routes and app ownership before this comparison.
    requireValue(remaining.every(item => item.type === 'classes' || item.type === 'process' || typeof item.type === 'number'), 'AppMenuUnsupportedAddition', 'sort');
    requireValue(canonicalJson(before) !== canonicalJson(after), 'AppMenuUnchanged', 'sort');
}
/** Tool provenance belongs to the runtime boundary; pure assembly checks the retained batch contents. */
export function validateAppAppearanceGuidSource(input) {
    const allocation = input.appearanceAssembly?.guidAllocation;
    if (allocation)
        requireValue(allocation.toolName === 'utils_generate_guid', 'AppAppearanceGuidSource', 'guidAllocation/toolName');
}
export function appToolHash(toolName, environment = 'uat') {
    if (toolName === 'appbuilder_application_save')
        return applicationSaveToolHash;
    requireValue(['production', 'uat'].includes(environment), 'InvalidEnvironment', 'environment');
    if (toolName === 'appbuilder_resource_list')
        return sha256(appResourceListToolHash);
    requireValue(toolName !== 'appbuilder_resource_get', 'AppToolOutsideScope', 'toolName');
    const tool = pins.tools.find(t => t.name === pinnedTool(toolName));
    requireValue(tool, 'AppToolOutsideScope', 'toolName');
    return sha256(createHash('sha256').update(tool.description).digest('hex'));
}
export function appExecutionArguments(input) {
    const fixed = checkedAppExecutionInput(input);
    const pub = exact(input.publication, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    text(pub.pluginVersion, 'pluginVersion');
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && isAtomicNativeConnection(input.publication) && isNativeHost(pub.host) && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0'
        && input.publication.parameters.appId === input.target.appId, 'AppPublicationBindingMismatch', 'publication');
    let prepared;
    if (input.preparation.kind === 'Create') {
        exact(input.preparation, ['kind', 'input'], [], 'preparation');
        requireValue(input.operation === 'Create' && input.objectKind === 'AppRoot', 'AppOperationMismatch', 'preparation');
        prepared = prepareAppCreate({ ...input.preparation.input, resources: input.resources });
        requireValue(input.preparation.input.info.Title === input.target.title, 'AppTargetMismatch', 'title');
    }
    else if (input.preparation.kind === 'Settings') {
        exact(input.preparation, ['kind', 'input'], [], 'preparation');
        requireValue(input.operation === 'Update' && input.objectKind === 'AppRoot', 'AppOperationMismatch', 'preparation');
        validateAppAppearanceGuidSource(input.preparation.input);
        const settings = input.preparation.input;
        prepared = prepareAppSettings({ ...settings, resources: input.resources });
        if (settings.category === 'Menus') {
            const patch = exact(settings.patch, [], ['sort'], 'patch');
            const before = object(settings.baseline.definition.LayoutView ?? {}, 'LayoutView').sort ?? [];
            const after = object(object(prepared.definition, 'application').LayoutView, 'LayoutView').sort;
            requireValue((!!settings.removeMenuItemIds?.length || !!settings.removeEmptyMenuGroupIds?.length || Array.isArray(patch.sort) && patch.sort.length > 0)
                && Array.isArray(before) && Array.isArray(after), 'AppMenuPatchInvalid', 'sort');
            validateMenuUpdate(before, after, settings);
        }
    }
    else {
        exact(input.preparation, ['kind', 'input', 'baseline'], [], 'preparation');
        requireValue(input.preparation.kind === 'Resources' && input.objectKind === 'AppResource' && input.operation === 'Update', 'AppOperationMismatch', 'preparation');
        prepared = prepareAppResources({ ...input.preparation.input, resources: input.resources });
    }
    assertJson(prepared);
    assertJson(input.definition);
    requireValue(canonicalJson(prepared) === canonicalJson(input.definition), 'AppCandidateMismatch', 'definition');
    return fixed.preparation.kind === 'Resources' ? encodeAppResources(fixed.definition, fixed.preparation.baseline, 'ChangedOnly')
        : encodeApp(fixed.definition, fixed.preparation.kind === 'Settings' ? fixed.preparation.input.baseline : undefined);
}
/** Rechecked on acceptance and restoration; acknowledgement IDs never become a server echo. */
export function validateAppResult(input, requestHash, result) {
    requireValue(result.partialReceipts.length === 0 && (!result.receipt || result.receipt.kind === 'AppAcknowledgement'), 'ReceiptKindMismatch', 'app.receipt');
    if (result.status !== 'Succeeded')
        return;
    const r = result.receipt;
    requireValue(r?.kind === 'AppAcknowledgement' && result.actualStatus === 0 && r.workspaceId === input.target.workspaceId
        && r.appId === input.target.appId && r.category === input.target.category && r.requestHash === requestHash
        && JSON.stringify(r.submittedIds) === JSON.stringify(submittedAppIds(input))
        && (input.operation === 'Create' ? r.data === r.applicationId : r.applicationId === input.target.applicationId
            && (input.objectKind === 'AppRoot' ? r.data === r.applicationId : r.data === true)), 'ReceiptTargetMismatch', 'app.receipt');
}
