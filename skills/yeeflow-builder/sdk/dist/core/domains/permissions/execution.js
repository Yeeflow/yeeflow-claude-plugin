import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, objectPlanId, sha256 } from '../../../contracts/values.js';
import { validateComponentPermissionTarget } from './rules.js';
import { prepareComponentPermissionChanges, resolveComponentPermissionToolTarget, validateComponentPermissionSnapshot, validatePermissionDirectSave, validatePermissionRootChat } from './changes.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function validatePermissionPreparationContext(context, writing) {
    object(context, 'context');
    if ('source' in context) {
        exact(context, ['source', 'planHash'], [], 'context');
        requireValue(context.source === 'ApprovedObjectPlan', 'PermissionAuthorizationSourceInvalid', 'context');
        objectPlanId(context.planHash);
        return;
    }
    exact(context, ['agentType', 'parentRunId', 'rootMessageId', 'chatId'], [], 'context');
    if (writing)
        validatePermissionDirectSave(context.agentType, context.parentRunId, context.rootMessageId, context.chatId);
    else
        validatePermissionRootChat(context.agentType, context.parentRunId);
}
export function checkComponentPermissionExecutionTarget(target, operation) {
    exact(target, ['applicationId', 'appId', 'component', 'componentId'], ['parentListId'], 'target');
    requireValue(operation === 'Update', 'PermissionOperationOutsideScope', 'operation');
    validateComponentPermissionTarget({ Component: target.component, AppID: target.appId, ListSetID: target.applicationId, ID: target.componentId, ...(target.parentListId === undefined ? {} : { ParentListID: target.parentListId }) });
}
/** Validates the parsed Source snapshot and complete intent; Runtime separately restores the raw MCP carrier. */
export function checkedComponentPermissionExecutionInput(value) {
    assertJson(value);
    exact(value, ['objectKind', 'operation', 'target', 'definition', 'baseline', 'changedPaths', 'references', 'resources', 'declarations', 'publication'], [], 'input');
    requireValue(value.objectKind === 'ComponentPermissions' && same(value.changedPaths, ['/Configuration']) && same(value.references, []) && same(value.resources, []), 'PermissionExecutionInputInvalid', 'input');
    checkComponentPermissionExecutionTarget(value.target, value.operation);
    const p = value.definition;
    exact(p, ['formatVersion', 'input', 'target', 'baseline', 'configuration', 'arguments', 'toolHash', 'contentHash'], [], 'definition');
    const i = p.input;
    exact(i, ['scope', 'target', 'changes', 'baseline', 'context'], ['metadata'], 'definition.input');
    validatePermissionPreparationContext(i.context, true);
    const requested = resolveComponentPermissionToolTarget(i.scope, i.target, i.metadata);
    validateComponentPermissionSnapshot(requested, p.baseline);
    const actual = { applicationId: p.target.ListSetID, appId: p.target.AppID, component: p.target.Component, componentId: p.target.ID, ...(p.target.ParentListID == null ? {} : { parentListId: p.target.ParentListID }) };
    requireValue(same(actual, value.target) && same(p.target, p.baseline.Target) && same(value.baseline, p.baseline)
        && same(p.configuration, prepareComponentPermissionChanges(p.baseline, i.changes)), 'PermissionExecutionCandidateMismatch', 'candidate');
    sha256(p.toolHash);
    sha256(p.contentHash);
    return deepFreeze(structuredClone(value));
}
