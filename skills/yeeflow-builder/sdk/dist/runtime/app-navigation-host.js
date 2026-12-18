import { assertJson, deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { contentHash } from './content-hash.js';
import { checkIdentity } from './step-record.js';
export function fixedAppEngineScope(input) {
    const fixed = structuredClone(input);
    exact(fixed, ['identity', 'appId', 'applicationId'], [], 'navigation');
    checkIdentity(fixed.identity);
    requireValue(Number.isInteger(fixed.appId) && fixed.appId >= 0 && fixed.appId <= 2147483647, 'InvalidNavigationApplication', 'appId');
    requireValue(typeof fixed.applicationId === 'string' && !isBuilderWhitespace(fixed.applicationId), 'InvalidNavigationApplication', 'applicationId');
    fixed.applicationId = trimBuilderWhitespace(fixed.applicationId);
    return deepFreeze(fixed);
}
function binding(scope, request, contractHash) {
    const material = { scope, request, ...(contractHash === undefined ? {} : { contractHash: sha256(contractHash) }) };
    assertJson(material);
    return contentHash(material);
}
const nullableText = (value) => value === null || typeof value === 'string';
const entryTypes = new Map([['group', 'classes'], ['link', 'link'], ['myItem', 'process'], ['dataList', '1'], ['calendar', '8'],
    ['documentLibrary', '16'], ['formReport', '32'], ['dataReport', '64'], ['dashboard', '103'], ['approvalForm', '105']]);
function verifyEntries(value, available, ids, depth = 0) {
    requireValue(Array.isArray(value) && depth <= 100, 'InvalidNavigationEntries', 'entries');
    for (const entry of value) {
        const current = exact(entry, ['entryId', 'kind', 'originalName', 'displayName', 'hidden', 'icon', 'url', 'allowedOperations', 'children'], [], 'entry');
        requireValue(nullableText(current.kind) && nullableText(current.entryId) && nullableText(current.originalName)
            && nullableText(current.displayName) && nullableText(current.icon) && nullableText(current.url) && typeof current.hidden === 'boolean'
            && Array.isArray(current.allowedOperations) && current.allowedOperations.every(operation => typeof operation === 'string'
            && (available ? ['move', 'setVisibility'] : ['move', 'rename', 'setIcon', 'setVisibility', 'deleteGroup', 'editLink', 'deleteLink']).includes(operation)), 'InvalidNavigationEntries', 'entry');
        if (current.entryId !== null) {
            const type = current.kind && entryTypes.get(current.kind);
            requireValue(type && current.entryId.startsWith(`${type}:`) && current.entryId.length > type.length + 1 && !ids.has(current.entryId), 'InvalidNavigationEntryIdentity', 'entryId');
            ids.add(current.entryId);
        }
        else
            requireValue(current.allowedOperations.length === 0, 'InvalidNavigationEntryIdentity', 'entryId');
        if (current.children !== null)
            verifyEntries(current.children, available, ids, depth + 1);
    }
}
export async function listAppNavigation(host, input, signal) {
    const scope = fixedAppEngineScope(input), request = deepFreeze({ tool: 'manage_app_navigation', arguments: { action: 'list' } });
    const hash = binding(scope, request);
    signal?.throwIfAborted();
    const observation = await host.readAsPlanner(scope, request, hash, signal);
    signal?.throwIfAborted();
    requireValue(observation.bindingHash === hash, 'NavigationReadUnconfirmed', 'navigation');
    if (observation.result.status === 'Rejected' && observation.result.error?.code === 'access_denied')
        throw new Error('PermissionDenied');
    requireValue(observation.result.status === 'Completed', 'NavigationReadUnconfirmed', 'navigation');
    const content = structuredClone(observation.result.content);
    assertJson(content);
    const { tree, availableEntries, autoAdd } = exact(content, ['tree', 'availableEntries', 'autoAdd'], [], 'navigation');
    const identities = new Set();
    verifyEntries(tree, false, identities);
    verifyEntries(availableEntries, true, identities);
    requireValue(typeof autoAdd === 'boolean', 'InvalidNavigationEntries', 'autoAdd');
    return deepFreeze({ tree, availableEntries, autoAdd });
}
function writeRequest(planRef) {
    const reference = exact(planRef, ['revisionId', 'nodeId'], [], 'planRef');
    return deepFreeze({ tool: 'manage_app_navigation', arguments: { planRef: { revisionId: text(reference.revisionId, 'revisionId'), nodeId: text(reference.nodeId, 'nodeId') } } });
}
export async function executeApprovedAppNavigation(host, input, planRef, signal) {
    const scope = fixedAppEngineScope(input), request = writeRequest(planRef);
    const bindingHash = binding(scope, request);
    signal?.throwIfAborted();
    const claim = deepFreeze(structuredClone(await host.claimApprovedNode(scope, request, bindingHash, signal)));
    requireValue(claim.bindingHash === bindingHash, 'NavigationClaimMismatch', 'claim');
    const action = { actionRef: text(claim.actionRef, 'actionRef'), bindingHash, automaticReplay: false, automaticReadback: false };
    const unknown = () => deepFreeze({ ...action, status: 'Unknown' });
    try {
        signal?.throwIfAborted();
        const receipt = await host.invokeClaimedAsAppAgent(scope, request, claim, signal);
        if (receipt.bindingHash !== bindingHash || receipt.actionRef !== action.actionRef)
            return unknown();
        const { result } = receipt;
        if (result.status === 'Completed') {
            const item = exact(result.content, ['saved', 'replayed'], [], 'navigation');
            if (item.saved === true && typeof item.replayed === 'boolean')
                return deepFreeze({ ...action, status: 'Saved', replayed: item.replayed });
        }
        if (result.status === 'Rejected') {
            const code = result.error?.code;
            const details = result.error?.details;
            if (code === 'access_denied')
                return deepFreeze({ ...action, status: 'PermissionDenied' });
            if (code === 'navigation_baseline_conflict' || code === 'navigation_group_changed'
                || code === 'navigation_operation_invalid' && object(details, 'details').writeStatus === 'not_written')
                return deepFreeze({ ...action, status: 'RejectedNoWrite', code });
        }
    }
    catch {
        return unknown();
    }
    return unknown();
}
export async function readBackUnknownAppNavigation(host, input, planRef, outcome, signal) {
    const scope = fixedAppEngineScope(input), request = writeRequest(planRef), { bindingHash } = outcome;
    requireValue(outcome.status === 'Unknown' && (bindingHash === binding(scope, request)
        || bindingHash === binding(scope, request, host.verifiedContractHash)), 'NavigationReadbackMismatch', 'outcome');
    const claim = deepFreeze({ bindingHash, actionRef: text(outcome.actionRef, 'actionRef') });
    signal?.throwIfAborted();
    const evidence = await host.inspectUnknownApprovedNode(scope, request, claim, signal);
    signal?.throwIfAborted();
    requireValue(evidence.actionRef === claim.actionRef && evidence.bindingHash === bindingHash, 'NavigationReadbackMismatch', 'evidence');
    if (evidence.savedObject === null)
        return deepFreeze({ ...claim, status: 'Inconclusive', automaticReplay: false });
    requireValue(evidence.savedObject.kind === 'application-setting' && evidence.savedObject.id === `${scope.appId}_${scope.applicationId}:navigation`, 'NavigationReadbackMismatch', 'savedObject');
    return deepFreeze({ ...claim, status: 'PlanSaved', automaticReplay: false });
}
