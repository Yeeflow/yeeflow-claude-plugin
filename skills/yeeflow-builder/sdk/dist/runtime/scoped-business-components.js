import { pinnedTool } from '../contracts/tool-names.js';
import { copilotDeploymentSaveToolHash } from './mcp-tool-revisions.js';
import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { isNativeHost, matchesMcpEndpoint } from '../contracts/native-host.js';
import { checkBusinessComponentScope } from '../contracts/scoped-business-components.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { akAgentDefinitionFromCarrier, decodeAkAgentCarrier, encodeAkAgentCandidate, decodeCustomServiceDetail, decodeKnowledgeDetail, encodeCustomServiceDetail, encodeKnowledgeDetail, isMcpPermissionDenied, readBusinessComponentContract, readBusinessComponentDetail, parseMcpBody } from '../adapters/index.js';
import { customServiceFromHost, prepareAkAgentCreate, prepareAkAgentUpdate, prepareCompleteCustomServiceSave, prepareCustomServiceDefinitionSave, prepareKnowledgeDefinition, validateCustomCode, collectNativeFilterFormulaExpressions, compileNativeFilterOutputSchema, NativeJsonElement, validateComponentPermissionSnapshot, validatePermissionApplication, permissionPrincipalKey } from '../core/index.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import pins from '../contracts/native-agent-copilot.generated.js';
import { akAgentResources, captureAkAgentCatalogEntry } from './native-agent-copilot.js';
import { contentHash } from './content-hash.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { validateNativeBusinessAgentArtifact } from './native-business-agent-artifact.js';
import { compareNativeComponentPermissionReadback, comparePermissionSnapshot } from './native-component-permissions.js';
import { decodePermissionApply } from './receipts.js';
import { validateNativeFilterFormulas } from './native-filter-formula-validation.js';
import { checkIdentity, same } from './step-record.js';
export const currentCopilotDeploymentTool = 'appbuilder_copilot_deployment_save';
export const legacyCopilotDeploymentTool = 'appbuilder_copilot_deploy';
function checkContext(context) {
    checkBusinessComponentScope(context.scope);
    checkIdentity(context.run);
    requireValue(isNativeHost(context.run.host) && matchesMcpEndpoint(context.run), 'BusinessComponentHostUnsupported', 'run');
    text(context.actionKey, 'actionKey');
    requireValue(Number.isSafeInteger(context.attempt) && context.attempt > 0, 'BusinessComponentInvalidAttempt', 'attempt');
}
const json = (value) => { assertJson(value); return value; };
const preparedActions = new WeakSet();
export function isPreparedScopedBusinessAction(call) { return preparedActions.has(call); }
function scopedRead(context, kind, resourceId, read) {
    requireValue(same(read.run, context.run), 'BusinessComponentBaselineRunMismatch', 'baseline');
    return readBusinessComponentDetail(context.scope, kind, resourceId, read);
}
function scopedContract(context, kind, contract) {
    requireValue(same(contract.run, context.run) && contract.componentType === kind, 'BusinessComponentContractRunMismatch', 'contract');
    return readBusinessComponentContract(contract.response, kind);
}
function baselineFor(context, kind, resourceId, input) {
    requireValue(input.operation === 'Create' && input.baseline === undefined || input.operation === 'Update' && input.baseline, 'BusinessComponentBaselineRequiredForUpdate', 'operation');
    return input.baseline && scopedRead(context, kind, resourceId, input.baseline);
}
function bindAction(context, action, deploymentBinding) {
    checkContext(context);
    int64(action.resourceId);
    const applicationId = action.operation === 'Deploy' ? action.arguments.sourceApplicationId : action.arguments.applicationId;
    requireValue((action.operation === 'ConfigureDeploymentAccess' || applicationId === context.scope.applicationId)
        && action.resourceId !== context.scope.applicationId, 'BusinessComponentScopeMismatch', 'arguments');
    const { run, scope, actionKey, attempt } = context;
    const toolName = action.operation === 'Deploy' ? (deploymentBinding?.toolName ?? currentCopilotDeploymentTool)
        : action.operation === 'ConfigureDeploymentAccess' ? 'appbuilder_component_permissions_apply'
            : action.operation === 'Publish' ? 'appbuilder_component_publish' : 'appbuilder_component_save';
    const call = { toolName, run, scope, actionKey, attempt, action };
    assertAkAgentSecretFree(call);
    const prepared = deepFreeze({ ...structuredClone(call), requestHash: contentHash(json(call)) });
    preparedActions.add(prepared);
    return prepared;
}
export function bindCopilotDeploymentAccess(context, action) {
    return bindAction(context, { ...action, operation: 'ConfigureDeploymentAccess',
        contractHash: sha256(pins.tools[pinnedTool('appbuilder_component_permissions_apply')].declarationHash) });
}
function bindSave(context, componentType, resourceId, detail, schema, resourceManifestHash, prior, agentUpdatePlanHash) {
    requireValue(detail.ID === resourceId && (!prior || !same(prior, detail)), 'BusinessComponentSaveUnchangedOrMismatched', 'detail');
    return bindAction(context, { resourceId, operation: prior ? 'Update' : 'Create', schemaHash: contentHash(schema), resourceManifestHash: sha256(resourceManifestHash),
        contractHash: sha256(pins.tools[pinnedTool('appbuilder_component_save')].declarationHash),
        ...(prior ? { baselineHash: contentHash(prior) } : {}),
        ...(agentUpdatePlanHash ? { agentUpdatePlanHash } : {}),
        arguments: { applicationId: context.scope.applicationId, componentType, deleteMissing: false, detail } });
}
/** The orchestrator supplies approved current-run allocations, selectable metadata and scoped read receipts, not model claims. */
export async function prepareScopedKnowledgeSave(context, input, signal) {
    checkContext(context);
    const { baseline: _baseline, operation: _operation, contract, formulaHost, ...preparation } = input;
    const schema = scopedContract(context, 'Knowledge', contract);
    const prior = baselineFor(context, 'Knowledge', preparation.resourceId, input);
    const authority = await openCurrentResourceAuthority(context.catalog, signal);
    const [knowledge, filter] = await Promise.all(['schemas/app/knowledge/schema.json', 'schemas/data-filter/schema.json']
        .map(path => authority.read(path, context.allowedScopes, signal)));
    const baseline = prior && decodeKnowledgeDetail(prior, schema);
    const definition = prepareKnowledgeDefinition({ ...preparation, ...(baseline ? { baseline } : {}) }, json(JSON.parse(knowledge.content)), compileNativeFilterOutputSchema(filter.content));
    for (const source of definition.Datas) {
        const conditions = new NativeJsonElement(JSON.stringify(source.Settings.Conditions));
        if (!collectNativeFilterFormulaExpressions(conditions).length)
            continue;
        const scopes = normalizedScopes(context.allowedScopes);
        requireValue(formulaHost && ['schemas/workflow/formula/schema.json', 'schemas/workflow/function/index.json', 'schemas/workflow/formula/expression/schema.json']
            .every(path => scopeAllows(path, scopes)), 'KnowledgeFormulaValidationUnavailable', 'Conditions');
        await validateNativeFilterFormulas(formulaHost, conditions, signal);
    }
    signal?.throwIfAborted();
    return bindSave(context, 'Knowledge', input.resourceId, encodeKnowledgeDetail(definition, schema, prior), schema, authority.release.manifestSha256, prior);
}
export async function prepareScopedCustomServiceSave(context, input, signal) {
    checkContext(context);
    if ('artifact' in input)
        requireValue(input.artifact.runId === input.expectedArtifactRunId, 'CustomServiceArtifactRunMismatch', 'artifact');
    assertAkAgentSecretFree('artifact' in input ? input.artifact : input.definition);
    const schema = scopedContract(context, 'CustomService', input.contract);
    const prior = baselineFor(context, 'CustomService', input.resourceId, input);
    const authority = await openCurrentResourceAuthority(context.catalog, signal);
    const resource = await authority.read('schemas/app/custom-service/schema.json', context.allowedScopes, signal);
    const applicationCategory = `${context.scope.appId}_${context.scope.listSetId}`;
    const baseline = prior && decodeCustomServiceDetail(prior, schema);
    const saveContext = {
        applicationCategory, targetServiceIds: [int64(input.resourceId)], resultSchema: json(JSON.parse(resource.content)),
        ...(baseline ? { baseline } : { allocatedCreateId: input.resourceId }),
    };
    const definition = 'artifact' in input
        ? prepareCompleteCustomServiceSave(input.artifact, { ...saveContext, executor: input.editor })
        : prepareCustomServiceDefinitionSave(input.definition, saveContext);
    if (baseline) {
        const existing = customServiceFromHost(baseline, applicationCategory).DraftConfig.connections;
        const updated = customServiceFromHost(definition, applicationCategory).DraftConfig.connections;
        requireValue(existing.every(current => updated.some(candidate => candidate.id === current.id && candidate.type === current.type)), 'CustomServiceConnectionReferenceChanged', 'DraftConfig.connections');
    }
    requireValue((await validateCustomCode('service', definition.DraftCode, input.compiler)).valid, 'CustomServiceCodeInvalid', 'DraftCode');
    signal?.throwIfAborted();
    return bindSave(context, 'CustomService', input.resourceId, encodeCustomServiceDetail(definition, schema, prior), schema, authority.release.manifestSha256, prior);
}
export async function prepareScopedAkAgentSave(context, input, contract, signal) {
    checkContext(context);
    const kind = input.operation === 'Create' ? input.definition.kind : input.kind;
    const schema = scopedContract(context, kind, contract);
    const catalogEntry = captureAkAgentCatalogEntry(context.catalog, signal);
    const resources = await akAgentResources(context.catalog, context.allowedScopes, signal);
    catalogEntry.check();
    const target = { ...context.scope, agentId: int64(input.resourceId) };
    const prior = baselineFor(context, kind, input.resourceId, input);
    const references = { lists: [], knowledge: [] };
    if (input.listMetadataReads !== undefined) {
        requireValue(Array.isArray(input.listMetadataReads), 'AkAgentSourceProofUnconfirmed', 'listMetadataReads');
        references.lists = input.listMetadataReads.map(read => {
            requireValue(same(read.run, context.run) && read.toolName === 'appbuilder_list_metadata_get'
                && read.arguments?.applicationId === target.applicationId, 'AkAgentSourceProofUnconfirmed', 'listMetadataReads');
            const body = object(parseMcpBody(read.response), 'metadata'), data = object(body.Data, 'metadata.Data');
            requireValue(body.Status === 0 && data.Type === 1 && data.ListSetId === target.listSetId && data.AppId === target.appId
                && data.ListId === read.arguments.listId && Array.isArray(data.Fields), 'AkAgentSourceProofUnconfirmed', 'listMetadataReads');
            const listId = int64(data.ListId);
            const fields = data.Fields.map(value => object(object(value, 'field').Definition, 'field.Definition'))
                .filter(field => field.ListID === listId && field.Status === 1)
                .map(field => ({ FieldName: text(field.FieldName, 'FieldName'), DisplayName: text(field.DisplayName, 'DisplayName'), Type: text(field.Type, 'Type') }));
            return { kind: 'AkAgentListSource', proof: 'McpListMetadata', applicationId: target.applicationId, listSetId: target.listSetId,
                appId: target.appId, listId, listType: 1, fields };
        });
    }
    if (input.operation === 'Create') {
        const knowledge = input.definition.references.knowledge;
        const reads = input.knowledgeReads ?? [];
        requireValue(Array.isArray(reads) && reads.length === knowledge.length && same(input.definition.references.lists, references.lists), 'AkAgentSourceProofUnconfirmed', 'references');
        for (const [index, reference] of knowledge.entries()) {
            const read = reads[index];
            requireValue(read.toolName === 'appbuilder_component_get', 'AkAgentSourceProofUnconfirmed', 'knowledgeReads');
            const detail = scopedRead(context, 'Knowledge', reference.id, read);
            let icon;
            try {
                icon = typeof detail.IconUrl === 'string' ? JSON.parse(detail.IconUrl) : detail.IconUrl;
            }
            catch {
                requireValue(false, 'AkAgentSourceProofUnconfirmed', 'knowledgeReads.IconUrl');
            }
            requireValue(reference.proof === 'McpKnowledgeMetadata' && detail.Name === reference.name
                && (detail.Description ?? '') === reference.description && same(icon ?? {}, reference.icon)
                && (['Enabled', 1, '1'].includes(detail.Status) ? 1 : ['Disabled', 0, '0'].includes(detail.Status) ? 0 : -1) === reference.status, 'AkAgentSourceProofUnconfirmed', 'knowledgeReads');
        }
    }
    const prepared = input.operation === 'Create' ? prepareAkAgentCreate({ ...input.definition, target, resources }) : (() => {
        const carrier = decodeAkAgentCarrier(prior, kind, schema);
        return prepareAkAgentUpdate({ kind, target, resources, edits: input.edits, references, requiredBindings: { tools: false, knowledge: false },
            baseline: { carrier, definition: akAgentDefinitionFromCarrier(carrier, kind, schema), proof: 'McpOwnBaseline', complete: true } });
    })();
    requireValue(prepared.unresolvedDependencies.every(item => item === 'HistoricalBindingsNotRevalidated') && prepared.payloadRemoved.length === 0, 'AkAgentSaveReferencesUnresolved', 'preparation');
    const detail = object(encodeAkAgentCandidate(prepared, schema), 'carrier');
    assertJson(detail);
    signal?.throwIfAborted();
    return bindSave(context, kind, input.resourceId, detail, schema, catalogEntry.release.manifestSha256, prior);
}
export async function prepareScopedNativeAgentArtifact(context, input, host, signal) {
    checkContext(context);
    const schema = scopedContract(context, input.kind, input.contract);
    const prior = baselineFor(context, input.kind, input.resourceId, input);
    const authority = await openCurrentResourceAuthority(context.catalog, signal);
    const plan = input.plan && deepFreeze(structuredClone(input.plan));
    const detail = await validateNativeBusinessAgentArtifact(context, input.kind, input.resourceId, input.artifact, schema, prior, plan, authority, host, signal);
    return bindSave(context, input.kind, input.resourceId, detail, schema, authority.release.manifestSha256, prior, plan && contentHash(json(plan)));
}
export function prepareScopedBusinessComponentPublish(context, kind, resourceId, saved) {
    requireValue(['AIAgent', 'Copilot', 'CustomService'].includes(kind), 'BusinessComponentNotPublishable', 'kind');
    const detail = scopedRead(context, kind, resourceId, saved);
    if (kind !== 'CustomService')
        requireValue((kind === 'AIAgent' ? ['Agent', 0, '0'] : ['Copilot', 1, '1']).includes(detail.Type), 'BusinessComponentBaselineTypeMismatch', 'baseline');
    return bindAction(context, { operation: 'Publish', resourceId,
        contractHash: sha256(pins.tools[pinnedTool('appbuilder_component_publish')].declarationHash),
        baselineHash: contentHash(detail),
        arguments: { applicationId: context.scope.applicationId, kind, resourceId } });
}
export function prepareBusinessComponentPublishAfterSave(context, kind, resourceId, save) {
    checkScopedBusinessAction(save, context.run, save.requestHash);
    const action = save.action;
    requireValue(['AIAgent', 'Copilot', 'CustomService'].includes(kind) && same(save.scope, context.scope) && save.actionKey !== context.actionKey
        && (action.operation === 'Create' || action.operation === 'Update')
        && action.resourceId === resourceId && action.arguments.componentType === kind, 'BusinessComponentSaveDependencyMismatch', 'afterSave');
    return bindAction(context, { operation: 'Publish', resourceId,
        contractHash: sha256(pins.tools[pinnedTool('appbuilder_component_publish')].declarationHash),
        baselineHash: contentHash(action.arguments.detail), saveSource: { actionKey: save.actionKey, requestHash: save.requestHash },
        arguments: { applicationId: context.scope.applicationId, kind, resourceId } });
}
export function prepareScopedCopilotDeployment(context, resourceId, source, target, stage, binding) {
    checkBusinessComponentScope(target);
    const args = { sourceApplicationId: context.scope.applicationId, sourceCopilotId: resourceId, targetApplicationId: target.applicationId };
    if (stage.status === 'Disabled')
        return bindCopilotDeployment(context, resourceId, source, target, undefined, binding);
    requireValue(stage.status === 'Enabled' && same(stage.access.run, context.run) && stage.disabled.call.actionKey !== context.actionKey, 'CopilotDeploymentStageMismatch', 'stage');
    const disabled = stage.disabled.call.action;
    requireValue(disabled.operation === 'Deploy' && same(stage.disabled.call.scope, context.scope)
        && disabled.targetAppId === target.appId && same(disabled.arguments, { ...args, status: 'Disabled' }), 'CopilotDeploymentStageMismatch', 'disabled');
    const receipt = observeScopedBusinessComponentResponse(stage.disabled.call, context.run, stage.disabled.claimedRequestHash, stage.disabled.response);
    requireValue(receipt.status === 'Deployed', 'CopilotDeploymentNotConfirmed', 'disabled');
    if ('preserveAccess' in stage.access) {
        const body = object(parseMcpBody(stage.disabled.response), 'disabledResponse');
        // The confirmed Disabled receipt already validated this snapshot and its exact target.
        const snapshot = object(body.Permissions, 'Permissions');
        const expected = stage.access.preserveAccess;
        requireValue(disabled.baselineHash === contentHash(scopedRead(context, 'Copilot', resourceId, source))
            && same(snapshot.Configuration, expected) && comparePermissionSnapshot(snapshot.Target, expected, stage.access.readback).matched, 'CopilotDeploymentAccessUnconfirmed', 'preserveAccess');
        return bindCopilotDeployment(context, resourceId, source, target, { deploymentId: receipt.deploymentId, access: expected }, binding);
    }
    const access = compareNativeComponentPermissionReadback(stage.access.prepared, stage.access.readback);
    requireValue(access.matched && access.target.Component === 'CopilotDeployment' && access.target.ID === receipt.deploymentId
        && access.target.AppID === target.appId && access.target.ListSetID === target.listSetId && access.expected.Type === 'DeploymentAccess', 'CopilotDeploymentAccessUnconfirmed', 'access');
    return bindCopilotDeployment(context, resourceId, source, target, { deploymentId: receipt.deploymentId, access: access.expected }, binding);
}
export function bindCopilotDeployment(context, resourceId, source, target, update, binding) {
    checkBusinessComponentScope(target);
    validatePermissionApplication({ AppID: context.scope.appId, ListSetID: context.scope.listSetId });
    validatePermissionApplication({ AppID: target.appId, ListSetID: target.listSetId });
    const detail = scopedRead(context, 'Copilot', resourceId, source);
    requireValue(['Copilot', 1, '1'].includes(detail.Type) && detail.IsPublished === true, 'CopilotDeploymentSourceNotPublished', 'source');
    return bindAction(context, { operation: 'Deploy', resourceId, targetAppId: target.appId,
        contractHash: binding?.contractHash ?? sha256(copilotDeploymentSaveToolHash), baselineHash: contentHash(detail),
        ...(binding?.evidence ? { bindingEvidence: binding.evidence } : {}),
        ...(update?.access ? { expectedAccess: update.access } : {}),
        arguments: { sourceApplicationId: context.scope.applicationId, sourceCopilotId: resourceId, targetApplicationId: target.applicationId,
            status: update?.access ? 'Enabled' : 'Disabled', ...(update ? { deploymentId: int64(update.deploymentId) } : {}) } }, binding);
}
export function checkScopedBusinessAction(call, run, claimedRequestHash) {
    checkContext(call);
    const { requestHash, ...request } = call;
    if (call.action.operation === 'Deploy') {
        requireValue(call.toolName === currentCopilotDeploymentTool
            ? call.action.bindingEvidence === undefined || call.action.bindingEvidence === 'WireContract'
            : call.toolName === legacyCopilotDeploymentTool && call.action.bindingEvidence === undefined, 'BusinessComponentRegisteredContractMismatch', call.toolName);
    }
    requireValue(same(call.run, run) && requestHash === sha256(claimedRequestHash) && requestHash === contentHash(json(request)), 'BusinessComponentClaimMismatch', 'request');
}
/** Only a persisted one-shot claim can supply claimedRun and claimedRequestHash. Never return/log raw native response data. */
export function observeScopedBusinessComponentResponse(call, claimedRun, claimedRequestHash, response) {
    checkScopedBusinessAction(call, claimedRun, claimedRequestHash);
    const { requestHash } = call;
    try {
        if (response && isMcpPermissionDenied(response))
            return deepFreeze({ status: 'PermissionDenied', requestHash, responseHash: contentHash(json(response)) });
        const body = object(parseMcpBody(response ?? {}), 'response');
        assertAkAgentSecretFree(body);
        const responseHash = contentHash(json(body));
        if (call.action.operation === 'ConfigureDeploymentAccess') {
            const result = decodePermissionApply(body);
            if (result.status === 'Succeeded')
                return deepFreeze({ status: 'Applied', requestHash, responseHash });
            if (result.status === 'Failed')
                return deepFreeze({ status: 'Failed', requestHash, responseHash });
        }
        else if (call.action.operation === 'Publish') {
            requireValue((body.ResourceId === call.action.resourceId || body.Status === 'Failed' && body.ResourceId === null)
                && (body.ApplicationId === undefined || body.ApplicationId === call.scope.applicationId)
                && (body.Kind === undefined || body.Kind === call.action.arguments.kind), 'BusinessComponentPublicationTargetMismatch', 'ResourceId');
            if (body.Status === 'Published' || body.Status === 'Failed')
                return deepFreeze({ status: body.Status, requestHash, responseHash });
        }
        else if (call.action.operation === 'Deploy') {
            const { action } = call, expected = action.arguments;
            const deploymentId = int64(body.DeploymentId);
            if (body.Status === 'Unknown' && (!expected.deploymentId || expected.deploymentId === deploymentId))
                return deepFreeze({ status: 'Unknown', requestHash, pendingDeploymentId: deploymentId });
            const deployment = object(body.Deployment, 'Deployment');
            requireValue(body.Status === 'Deployed' && deployment.Id === deploymentId && deployment.SourceCopilotId === expected.sourceCopilotId
                && (deployment.SourceApplicationId === undefined || deployment.SourceApplicationId === expected.sourceApplicationId)
                && deployment.TargetApplicationId === expected.targetApplicationId && deployment.Status === expected.status
                && (expected.deploymentId === undefined || expected.deploymentId === deploymentId), 'CopilotDeploymentReceiptMismatch', 'Deployment');
            const permissions = object(body.Permissions, 'Permissions');
            validateComponentPermissionSnapshot({ Component: 'CopilotDeployment', ID: deploymentId,
                AppID: action.targetAppId, ListSetID: expected.targetApplicationId }, permissions, false);
            const configuration = permissions.Configuration;
            requireValue(configuration.Type === 'DeploymentAccess' && (!action.expectedAccess || configuration.Mode === action.expectedAccess.Mode
                && same(configuration.Read.map(permissionPrincipalKey).sort(), action.expectedAccess.Read.map(permissionPrincipalKey).sort())), 'CopilotDeploymentAccessUnconfirmed', 'Permissions');
            return deepFreeze({ status: 'Deployed', deploymentId, deploymentStatus: expected.status, requestHash, responseHash });
        }
        else {
            exact(body, ['Status', 'Data'], ['Message', 'TotalCount'], 'response');
            if (response?.isError !== true && body.Status === 0 && body.Data === true)
                return deepFreeze({ status: 'Acknowledged', identityConfirmed: true, requestHash, responseHash });
        }
    }
    catch { /* A malformed or mismatched observation cannot confirm a business action. */ }
    return deepFreeze({ status: 'Unknown', requestHash });
}
