import { registeredTool, pinnedTool } from '../contracts/tool-names.js';
import { isMcpPermissionDenied, parseMcpBody } from '../adapters/index.js';
import bundlePins from '../contracts/native-bundle.generated.js';
import workflowPins from '../contracts/native-workflow.generated.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { fixedAppEngineScope } from './app-navigation-host.js';
import { contentHash } from './content-hash.js';
import { connectionOf, same } from './step-record.js';
export const appListReminderTool = 'manage_list_reminders';
function fixedQuery(input) {
    exact(input, ['workflowKey'], ['listId'], 'query');
    const workflowKey = text(input.workflowKey, 'workflowKey');
    requireValue(workflowKey.trim() === workflowKey, 'InvalidAppReminderWorkflowKey', 'workflowKey');
    return deepFreeze({ workflowKey, ...(Object.hasOwn(input, 'listId') ? { listId: int64(input.listId, 'listId') } : {}) });
}
function hash(value) { assertJson(value); return contentHash(value); }
export async function queryAppListReminders(host, app, input, signal) {
    const scope = fixedAppEngineScope(app), target = fixedQuery(input), { workflowKey, listId: expectedListId } = target;
    const declaration = host.declarationHash(appListReminderTool);
    requireValue(declaration, 'AppReminderHostToolUnavailable', appListReminderTool);
    const declarationHash = sha256(declaration), bindingHash = hash({ scope, target, declarationHash, tool: appListReminderTool });
    signal?.throwIfAborted();
    const resolved = await host.resolveListWorkflow(deepFreeze({ scope, target, bindingHash }), signal);
    signal?.throwIfAborted();
    requireValue(resolved && same(resolved.scope, scope) && resolved.bindingHash === bindingHash, 'AppReminderWorkflowUnconfirmed', 'scope');
    exact(resolved.target, ['listId', 'workflowKey'], [], 'target');
    const listId = int64(resolved.target.listId, 'listId');
    requireValue(resolved.target.workflowKey === workflowKey && (expectedListId === undefined || listId === expectedListId), 'AppReminderWorkflowMismatch', 'target');
    requireValue(host.declarationHash(appListReminderTool), 'AppReminderDeclarationChanged', appListReminderTool);
    const material = { scope, target: { workflowKey, listId }, bindingHash };
    const requestHash = hash(material), request = deepFreeze({ ...material, requestHash });
    const receipt = await host.queryListReminders(request, signal);
    signal?.throwIfAborted();
    requireValue(receipt.requestHash === requestHash, 'AppReminderReadMismatch', 'receipt');
    if (receipt.status === 'PermissionDenied')
        return deepFreeze({ status: 'PermissionDenied' });
    requireValue(receipt.status === 'Completed', 'AppReminderQueryUnconfirmed', appListReminderTool);
    const data = structuredClone(receipt.data);
    assertJson(data);
    return deepFreeze({ status: 'Completed', target: request.target, data });
}
const workflowRead = registeredTool('appbuilder_workflow_metadata_get');
const listIndex = registeredTool('appbuilder_list_objects_list');
const bundleRead = registeredTool('appbuilder_list_object_get');
export const NATIVE_APP_REMINDER_READ_CONTRACTS = deepFreeze({
    [workflowRead]: workflowPins.tools[pinnedTool('appbuilder_workflow_metadata_get')].declarationHash,
    [listIndex]: bundlePins.tools[pinnedTool('appbuilder_list_objects_list')].declarationHash,
    [bundleRead]: bundlePins.tools[pinnedTool('appbuilder_list_object_get')].declarationHash,
});
function nativeListData(body, path) {
    const envelope = object(body, path);
    requireValue(envelope.Status === 0, 'AppReminderNativeReadFailed', path);
    return object(envelope.Data, `${path}.Data`);
}
export async function queryNativeAppListReminders(host, app, input, signal) {
    const scope = fixedAppEngineScope(app), query = fixedQuery(input), { workflowKey } = query;
    const connection = connectionOf(scope.identity), { appId, applicationId } = scope;
    requireValue(/^[a-zA-Z0-9_-]{1,200}$/.test(workflowKey), 'InvalidAppReminderWorkflowKey', 'workflowKey');
    const checkReadAuthority = () => {
        signal?.throwIfAborted();
        requireValue(connection.environment === 'uat' && isNativeHost(connection.host) && connection.endpoint === bundlePins.endpoint
            && connection.endpoint === workflowPins.endpoint && same(host.currentConnection(), connection), 'AppReminderConnectionMismatch', 'scope');
        for (const tool of [workflowRead, listIndex, bundleRead]) {
            requireValue(host.declarationHash(tool), 'AppReminderDeclarationChanged', tool);
        }
    };
    checkReadAuthority();
    await host.authorizeRead(scope, query, signal);
    const read = async (call) => {
        checkReadAuthority();
        const request = deepFreeze(call), declarationHash = NATIVE_APP_REMINDER_READ_CONTRACTS[call.tool];
        const requestHash = hash({ scope, query, request, declarationHash });
        const receipt = await host.read(scope, request, requestHash, signal);
        checkReadAuthority();
        requireValue(receipt.requestHash === requestHash, 'AppReminderReadMismatch', request.tool);
        return isMcpPermissionDenied(receipt.response) ? null : { data: parseMcpBody(receipt.response) };
    };
    const denied = { status: 'PermissionDenied' };
    const metadataRead = await read({ tool: workflowRead, arguments: { applicationId, key: workflowKey } });
    if (metadataRead === null)
        return denied;
    requireValue(metadataRead.data !== null, 'AppReminderWorkflowUnconfirmed', 'workflow');
    const workflow = object(metadataRead.data, 'workflow');
    requireValue(workflow.AppId === appId && workflow.ListSetId === applicationId && workflow.Key === workflowKey && workflow.WorkflowType === 1, 'AppReminderWorkflowMismatch', 'workflow');
    const listId = int64(workflow.ListId, 'workflow.ListId'), workflowId = int64(workflow.ProcessModelId, 'workflow.ProcessModelId');
    requireValue(new Set([applicationId, listId, workflowId]).size === 3 && (query.listId === undefined || query.listId === listId), 'AppReminderWorkflowMismatch', 'listId');
    const indexRead = await read({ tool: listIndex, arguments: { applicationId, listId } });
    if (indexRead === null)
        return denied;
    const index = object(indexRead.data, 'index'), { Items: items } = nativeListData(indexRead.data, 'index');
    requireValue(Array.isArray(items) && (index.TotalCount == null || index.TotalCount === 0 || index.TotalCount === items.length), 'AppReminderMappingUnconfirmed', 'index');
    const entries = items.map(item => object(item, 'index.Item'));
    const matches = entries.filter(row => row.Kind === 'WorkflowBundle' && (row.WorkflowKey === workflowKey || row.WorkflowID === workflowId));
    requireValue(matches.length === 1 && matches[0]?.WorkflowKey === workflowKey && matches[0].WorkflowID === workflowId, 'AppReminderMappingUnconfirmed', 'index');
    const mappingId = int64(matches[0].ObjectID, 'index.ObjectID');
    requireValue(![applicationId, listId, workflowId].includes(mappingId) && (matches[0].MappingID == null || matches[0].MappingID === mappingId)
        && entries.filter(row => row.ObjectID === mappingId).length === 1, 'AppReminderMappingUnconfirmed', 'index.MappingID');
    const result = await read({ tool: bundleRead, arguments: { applicationId, listId, kind: 'WorkflowBundle', objectId: mappingId } });
    if (result === null)
        return denied;
    const bundle = object(nativeListData(result.data, 'bundle').WorkflowBundle, 'bundle.WorkflowBundle');
    const saved = object(bundle.Workflow, 'bundle.Workflow'), mapping = object(bundle.Mapping, 'bundle.Mapping');
    requireValue(saved.AppID === appId && saved.ListID === listId && saved.ProcModelID === workflowId && saved.Key === workflowKey && saved.WorkflowType === 1
        && mapping.ListID === listId && mapping.ID === mappingId && typeof mapping.DefKey === 'string'
        && mapping.DefKey.toUpperCase() === workflowKey.toUpperCase(), 'AppReminderBundleMismatch', 'bundle');
    requireValue(Array.isArray(bundle.Triggers), 'AppReminderTriggerUnconfirmed', 'bundle.Triggers');
    const identities = new Set([applicationId, listId, workflowId, mappingId]);
    const triggers = bundle.Triggers.map(value => {
        const row = object(value, 'trigger'), id = int64(row.ID, 'trigger.ID');
        const { Type: type, Status: status } = row, title = row.Title ?? null, rules = row.Rules ?? null;
        requireValue(!identities.has(id) && row.ListID === listId && row.CategoryID === mappingId && row.SendType === 16
            && (type === 1 || type === 3 || type === 4) && (status === 0 || status === 1)
            && (title === null || typeof title === 'string') && (rules === null || typeof rules === 'string'), 'AppReminderTriggerMismatch', 'trigger');
        identities.add(id);
        return { id, listId, mappingId, type, status, title, rules };
    });
    return deepFreeze({ status: 'Completed', target: { workflowKey, listId, workflowId, mappingId }, triggers });
}
