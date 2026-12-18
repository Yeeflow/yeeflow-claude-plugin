import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue } from '../contracts/values.js';
import { validateFormWire } from './uat-form.js';
import { parseMcpBody } from './uat-list-view.js';
import { decodeNotificationRules } from './notification-rules.js';
/** Carrier validation only: does not validate or invent the compressed Workflow definition. */
export function validateWorkflowBundleCarrier(value, target, mode, schema, baseline) {
    requireValue(['Create', 'Update'].includes(mode), 'WorkflowBundleCarrierModeUnsupported', 'Mode');
    int64(target.applicationId);
    int64(target.listId);
    requireValue([1, 16].includes(target.listType) && target.applicationId !== target.listId
        && target.workflowId !== target.objectId, 'WorkflowBundleCarrierOutsideScope', 'target');
    assertJson(value);
    const args = exact(value, ['applicationId', 'listId', 'kind', 'input'], [], 'arguments');
    const input = exact(args.input, ['Mode', 'ObjectId', 'Definition'], [], 'input');
    const definition = exact(input.Definition, ['WorkflowBundle'], [], 'Definition');
    const bundle = exact(definition.WorkflowBundle, ['Workflow', 'Mapping', 'Triggers'], [], 'WorkflowBundle');
    const workflow = object(bundle.Workflow, 'Workflow'), mapping = object(bundle.Mapping, 'Mapping');
    // Complete reads return "0" when this unpublished Workflow has no deployed definition.
    // It is a retained state sentinel, never an allocated resource identity.
    let compatibility;
    if (workflow.DeployedDefID === '0') {
        requireValue(mode === 'Update' && workflow.Deployed === false, 'WorkflowBundleDeploymentSentinelInvalid', 'DeployedDefID');
        requireValue(baseline?.Workflow.Deployed === false && baseline.Workflow.DeployedDefID === '0'
            && baseline.Workflow.WorkflowType === 1 && baseline.Workflow.ProcModelID === target.workflowId
            && baseline.Workflow.ListID === target.listId && baseline.Workflow.Key === target.key
            && baseline.Workflow.AppID === workflow.AppID && baseline.Mapping.ID === target.objectId
            && baseline.Mapping.ListID === target.listId && baseline.Mapping.DefKey.toUpperCase() === target.key.toUpperCase(), 'WorkflowBundleDeploymentBaselineMismatch', 'baseline');
        compatibility = { unchangedWorkflowDeploymentZero: true };
    }
    validateFormWire(value, schema, 'arguments', compatibility);
    requireValue(args.applicationId === target.applicationId && args.listId === target.listId && args.kind === 'WorkflowBundle'
        && input.Mode === mode && input.ObjectId === target.objectId && mapping.ID === target.objectId && mapping.ListID === target.listId
        && workflow.ListID === target.listId && workflow.ProcModelID === target.workflowId && workflow.WorkflowType === 1
        && workflow.Key === target.key && typeof mapping.DefKey === 'string' && mapping.DefKey.toUpperCase() === target.key.toUpperCase(), 'WorkflowBundleCarrierIdentityMismatch', 'Workflow/Mapping');
    requireValue(typeof workflow.DefResource === 'string' && workflow.DefResource.length > 0 && typeof mapping.Setting === 'string', 'WorkflowBundleCarrierIncomplete', 'DefResource/Setting');
    requireValue(Array.isArray(bundle.Triggers), 'WorkflowBundleCarrierIncomplete', 'Triggers');
    const ids = new Set([target.objectId, target.workflowId]);
    for (const value of bundle.Triggers) {
        const trigger = object(value, 'Trigger');
        int64(trigger.ID);
        requireValue(!ids.has(trigger.ID) && trigger.ListID === target.listId && trigger.CategoryID === target.objectId
            && trigger.SendType === 16 && [1, 3, 4].includes(Number(trigger.Type)) && [0, 1].includes(Number(trigger.Status))
            && trigger.From === '' && trigger.Subject === '' && trigger.Content === '' && !Object.hasOwn(trigger, 'Receiver')
            && typeof trigger.Rules === 'string', 'WorkflowBundleCarrierTriggerMismatch', 'Trigger');
        ids.add(trigger.ID);
        object(JSON.parse(trigger.Rules), 'Rules');
    }
}
/** Preserve untouched native strings and all unedited triggers in complete replacements. */
export function preserveWorkflowBundleCarrier(baseline, target, schema, triggerId, title) {
    const wrap = (bundle) => ({ applicationId: target.applicationId, listId: target.listId, kind: 'WorkflowBundle',
        input: { Mode: 'Update', ObjectId: target.objectId, Definition: { WorkflowBundle: bundle } } });
    validateWorkflowBundleCarrier(wrap(baseline), target, 'Update', schema, baseline);
    requireValue(typeof title === 'string' && title.trim().length > 0, 'WorkflowBundleCarrierTitleInvalid', 'Title');
    const next = structuredClone(baseline), matches = next.Triggers.filter(t => t.ID === triggerId);
    requireValue(matches.length === 1 && matches[0].Title !== title, 'WorkflowBundleCarrierTriggerUnresolved', 'ID');
    matches[0].Title = title;
    const args = wrap(next);
    validateWorkflowBundleCarrier(args, target, 'Update', schema, baseline);
    return deepFreeze(args);
}
/** Independent trigger candidate codec. The original raw Rules string is retained when unchanged. */
export function encodeWorkflowTriggerCandidate(trigger, originalRules) {
    assertJson(trigger);
    if (originalRules !== undefined)
        requireValue(canonicalJson(decodeNotificationRules(originalRules)) === canonicalJson(trigger.Rules), 'WorkflowTriggerOriginalRulesMismatch', 'Rules');
    return deepFreeze({ ...structuredClone(object(trigger, 'trigger')), Rules: originalRules ?? JSON.stringify(trigger.Rules) });
}
/** Standalone response observation, never Store success or a substitute for an action-associated receipt. */
export function analyzeWorkflowBundleSaveResponse(response, target) {
    int64(target.objectId);
    int64(target.listId);
    const body = object(parseMcpBody(response), 'response');
    assertJson(body);
    requireValue(Number.isSafeInteger(body.Status), 'WorkflowBundleResponseStatusInvalid', 'Status');
    const receipt = body.Receipt ?? null, r = receipt && typeof receipt === 'object' && !Array.isArray(receipt) ? receipt : {};
    const exactMapping = body.Status === 0 && r.Kind === 'WorkflowBundle' && r.ListId === target.listId && r.Deleted === false
        && Array.isArray(r.ObjectIds) && r.ObjectIds.length === 1 && r.ObjectIds[0] === target.objectId
        && Array.isArray(r.DeletedIds) && r.DeletedIds.length === 0;
    return deepFreeze({ status: body.Status !== 0 ? 'Failed' : exactMapping ? 'MappingIdentityObserved' : 'Unknown',
        callAcknowledged: body.Status === 0, actualStatus: body.Status, mappingIdentity: exactMapping ? target.objectId : null,
        workflowIdentity: null, receipt, partialReceipts: Array.isArray(body.PartialReceipts) ? body.PartialReceipts : [],
        rawResponse: structuredClone(body), published: false, autoReplay: false });
}
