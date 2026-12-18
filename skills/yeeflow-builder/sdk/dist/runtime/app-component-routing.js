import { assertJson, deepFreeze, exact, int64, requireValue, sha256, text } from '../contracts/values.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeDesignPlanAgentTypes as Planner } from '../core/index.js';
import { fixedAppEngineScope } from './app-navigation-host.js';
import { contentHash } from './content-hash.js';
import { same } from './step-record.js';
const routes = new Map([
    [Planner.ApprovalWorkflow, ['workflow-plan', 'workflow', 'delegate_to_workflow_agent']],
    [Planner.ScheduledWorkflow, ['workflow-plan', 'workflow', 'delegate_to_workflow_agent']],
    [Planner.Dashboard, ['dashboard-plan', 'dashboard', 'delegate_to_dashboard_agent']],
    [Planner.DataList, ['datalist-plan', 'datalist', 'delegate_to_list_agent']],
    [Planner.DocumentLibrary, ['datalist-plan', 'datalist', 'delegate_to_list_agent']],
    [Planner.FormReport, ['formreport-plan', 'formreport', 'delegate_to_formreport_agent']],
    [Planner.DataReport, ['datareport-plan', 'datareport', 'delegate_to_datareport_agent']],
    [Planner.AkAgent, ['akagent-plan', 'akagent', 'delegate_to_akagent']],
    [Planner.Knowledge, ['app-knowledge-plan', 'knowledge', 'delegate_to_knowledge_agent']],
    [Planner.Connection, ['app-connection-plan', 'connection', 'apply_app_connection']],
    [Planner.CustomService, ['app-custom-service-plan', 'custom-service', 'delegate_to_custom_service_agent']],
    [Planner.ServicePortal, ['app-service-portal-plan', 'service-portal', 'delegate_to_service_portal_agent']],
]);
function hash(value) { assertJson(value); return contentHash(value); }
export const appComponentInventoryTool = 'get_app_components';
const inventoryTypes = ['AIAgent', 'Copilot', 'DataList', 'Document', 'Dashboard', 'ApprovalForm', 'FormNewReport', 'CustomService'];
function inventoryProperty(parent, key) {
    requireValue(parent.valueKind === 'Object', 'InvalidAppComponentInventory', key);
    const matches = [...parent.enumerateObject()].filter(property => property.name.toLowerCase() === key);
    requireValue(matches.length === 1, 'InvalidAppComponentInventory', key);
    return matches[0].value;
}
export async function readAppComponentInventory(host, input, component, signal) {
    requireValue(inventoryTypes.includes(component), 'AppComponentInventoryUnsupported', 'component');
    const scope = fixedAppEngineScope(input);
    const declaration = host.declarationHash(appComponentInventoryTool);
    requireValue(declaration, 'AppComponentInventoryToolUnavailable', appComponentInventoryTool);
    const declarationHash = sha256(declaration);
    const request = deepFreeze({ tool: appComponentInventoryTool, arguments: { component, appId: scope.appId, listSetId: scope.applicationId } });
    const bindingHash = hash({ scope, request, declarationHash });
    signal?.throwIfAborted();
    const receipt = await host.readScopedComponents(scope, request, bindingHash, signal);
    signal?.throwIfAborted();
    requireValue(receipt.bindingHash === bindingHash, 'AppComponentInventoryBindingMismatch', 'receipt');
    if (receipt.status === 'PermissionDenied')
        return deepFreeze({ status: 'PermissionDenied' });
    requireValue(receipt.status === 'Completed', 'AppComponentInventoryUnconfirmed', 'receipt');
    const response = new NativeJsonElement(text(receipt.responseJson, 'responseJson'));
    requireValue(inventoryProperty(response, 'success').valueKind === 'True', 'AppComponentInventoryUnconfirmed', 'success');
    const entries = inventoryProperty(response, 'components');
    requireValue(entries.valueKind === 'Array', 'InvalidAppComponentInventory', 'components');
    const ids = new Set();
    const components = [...entries.enumerateArray()].map(entry => {
        const key = inventoryProperty(entry, 'id'), label = inventoryProperty(entry, 'name');
        const id = int64(key.valueKind === 'String' ? key.getString() : key.valueKind === 'Number' ? key.getRawText() : null, 'component.id');
        const name = text(label.valueKind === 'String' && label.getString(), 'component.name');
        requireValue(name.trim() && !ids.has(id), 'InvalidAppComponentInventory', 'components');
        ids.add(id);
        return { id, name };
    });
    return deepFreeze({ status: 'Completed', component, components });
}
function fixedPlanRef(reference) {
    exact(reference, ['revisionId', 'nodeId'], [], 'planRef');
    return { revisionId: text(reference.revisionId, 'revisionId'), nodeId: text(reference.nodeId, 'nodeId') };
}
function fixedSelection(input) {
    exact(input, ['scope', 'rootPlanRef', 'planRef'], [], 'child');
    const scope = fixedAppEngineScope(input.scope), rootPlanRef = fixedPlanRef(input.rootPlanRef), planRef = fixedPlanRef(input.planRef);
    requireValue(rootPlanRef.revisionId === planRef.revisionId && rootPlanRef.nodeId !== planRef.nodeId, 'AppChildPlanMismatch', 'planRef');
    return deepFreeze({ scope, rootPlanRef, planRef });
}
function expectedIdentity(scope, kind, identity) {
    exact(identity, ['id', 'kind'], [], 'resourceRef');
    requireValue(identity.kind === kind, 'AppChildTargetMismatch', 'kind');
    if (kind === 'service-portal')
        requireValue(identity.id === `${scope.appId}_${scope.applicationId}`, 'AppChildTargetMismatch', 'id');
    else
        int64(identity.id, 'resourceRef.id');
}
async function resolve(host, input, signal) {
    const selection = fixedSelection(input);
    signal?.throwIfAborted();
    const child = structuredClone(await host.resolveApprovedChild(selection, signal));
    signal?.throwIfAborted();
    requireValue(child && same(child.scope, selection.scope) && same(child.planRef, selection.planRef)
        && same(child.rootPlanRef, selection.rootPlanRef), 'AppChildApprovalMismatch', 'planRef');
    const route = routes.get(child.plannerAgentType);
    requireValue(route && route[0] === child.kind, 'AppChildRouteUnavailable', child.kind);
    const [, targetKind, tool] = route;
    const { operation, target } = child;
    requireValue(operation === 'create' ? target === null : operation === 'update' ? target !== null
        : operation === 'delete' && targetKind === 'connection' && target !== null, 'AppChildOperationMismatch', 'target');
    if (target)
        expectedIdentity(selection.scope, targetKind, target);
    const declarationHash = host.declarationHash(tool);
    requireValue(declarationHash, 'AppChildHostToolUnavailable', tool);
    const title = text(child.title, 'title');
    requireValue(title.trim() && title.length <= 200, 'InvalidAppChildTitle', 'title');
    requireValue(Array.isArray(child.requirements) && child.requirements.length > 0
        && child.requirements.every(requirement => typeof requirement === 'string' && requirement.trim()), 'InvalidAppChildRequirements', 'requirements');
    const requirement = child.requirements.join('\n\n');
    const args = { planRef: selection.planRef };
    switch (targetKind) {
        case 'datalist':
            Object.assign(args, { title, ...(target ? { listId: target.id } : {}) });
            break;
        case 'workflow':
            Object.assign(args, { title, ...(target ? { workflowId: target.id } : {}) });
            break;
        case 'dashboard':
            Object.assign(args, { title, task: requirement, isNew: operation === 'create', ...(target ? { dashboardId: target.id } : {}) });
            break;
        case 'formreport':
        case 'datareport':
            Object.assign(args, { title, operation, requirement, ...(target ? { reportId: target.id } : {}) });
            break;
    }
    const material = { selection, request: { tool, arguments: args },
        approvalHash: sha256(child.approvalHash), targetKind, operation, target };
    return { preparation: deepFreeze({ ...material, declarationHash: sha256(declarationHash), bindingHash: hash(material) }), ready: child.ready === true };
}
function matchingClaim(actual, expected) {
    return actual.bindingHash === expected.bindingHash && actual.actionRef === expected.actionRef;
}
function interpret(preparation, claim, progress) {
    const common = { ...claim, automaticReplay: false };
    if (progress.state === 'Skipped' && preparation.targetKind === 'connection' && preparation.operation !== 'delete')
        return deepFreeze({ ...common, status: 'Skipped' });
    if (progress.state === 'Saved' && preparation.operation !== 'delete' || progress.state === 'Deleted' && preparation.operation === 'delete') {
        expectedIdentity(preparation.selection.scope, preparation.targetKind, progress.object);
        requireValue(preparation.target === null || same(progress.object, preparation.target), 'AppChildTargetMismatch', 'resourceRef');
        return deepFreeze({ ...common, status: progress.state, object: { ...progress.object } });
    }
    return deepFreeze({ ...common, status: 'Unknown' });
}
export async function executeApprovedAppChild(host, input, signal) {
    const { preparation, ready } = await resolve(host, input, signal);
    requireValue(ready, 'AppChildDependenciesUnconfirmed', preparation.selection.planRef.nodeId);
    signal?.throwIfAborted();
    const received = await host.claimApprovedChild(preparation, signal);
    requireValue(received.bindingHash === preparation.bindingHash, 'AppChildClaimMismatch', 'bindingHash');
    const claim = deepFreeze({ actionRef: text(received.actionRef, 'actionRef'), bindingHash: received.bindingHash });
    const common = { ...claim, automaticReplay: false };
    try {
        signal?.throwIfAborted();
        if (host.declarationHash(preparation.request.tool)) {
            const receipt = await host.invokeClaimedAsAppAgent(preparation, claim, signal);
            if (matchingClaim(receipt, claim)) {
                if (receipt.result.status === 'Rejected' && receipt.result.error?.code === 'access_denied')
                    return deepFreeze({ ...common, status: 'PermissionDenied' });
                if (receipt.result.status === 'Completed')
                    return interpret(preparation, claim, receipt.progress);
            }
        }
    }
    catch {
        return deepFreeze({ ...common, status: 'Unknown' });
    }
    return deepFreeze({ ...common, status: 'Unknown' });
}
export async function readBackUnknownAppChild(host, input, prior, signal) {
    const { preparation } = await resolve(host, input, signal);
    const { bindingHash, ...legacyMaterial } = preparation;
    requireValue(prior.status === 'Unknown' && (prior.bindingHash === bindingHash || prior.bindingHash === hash(legacyMaterial)), 'AppChildReadbackMismatch', 'bindingHash');
    const claim = deepFreeze({ actionRef: text(prior.actionRef, 'actionRef'), bindingHash: prior.bindingHash });
    const evidence = await host.inspectClaimedChild(deepFreeze({ ...preparation, bindingHash: prior.bindingHash }), claim, signal);
    signal?.throwIfAborted();
    requireValue(matchingClaim(evidence, claim), 'AppChildReadbackMismatch', 'actionRef');
    return interpret(preparation, claim, evidence.progress);
}
