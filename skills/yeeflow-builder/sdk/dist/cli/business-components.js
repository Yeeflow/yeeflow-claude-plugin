import { pinnedTool, logicalTool } from '../contracts/tool-names.js';
import { checkPlannedUpdate, asJson, bindCopilotDeploymentAccess, checkCopilotDeploymentBinding, checkScopedBusinessAction, compareNativeComponentPermissionReadback, currentCopilotDeploymentTool, legacyCopilotDeploymentTool, resolveCopilotDeploymentBinding, contentHash, createSnapshotCustomCodeCompiler, currentCliResourceCatalog, NativeBusinessComponentStore, observeScopedBusinessComponentResponse, openCurrentResourceAuthority, prepareNativeComponentPermissions, prepareScopedAkAgentSave, prepareScopedBusinessComponentPublish, prepareBusinessComponentPublishAfterSave, prepareScopedCopilotDeployment, prepareScopedCustomServiceSave, prepareScopedKnowledgeSave, same } from '../runtime/index.js';
import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue, sha256 } from '../contracts/values.js';
import { akAgentDefinitionFromCarrier, decodeAkAgentCarrier, decodeBusinessIdAllocation, parseMcpBody, readBusinessComponentContract, readBusinessComponentDetail } from '../adapters/index.js';
import { validateHostModelOptions } from '../contracts/akagent-model-options.js';
import agentPins from '../contracts/native-agent-copilot.generated.js';
export const BUSINESS_COMPONENT_COMMANDS = Object.freeze({
    prepareDefinition: 'business-component prepare-definition',
    hostSaveArtifact: 'business-component host-save-agent-artifact',
    preparePublish: 'business-component prepare-publish',
    reconcileSave: 'business-component reconcile-save',
    prepareDeploymentDisabled: 'business-component prepare-deployment-disabled',
    prepareDeploymentAccess: 'business-component prepare-deployment-access',
    prepareDeploymentEnable: 'business-component prepare-deployment-enable',
    claim: 'business-component claim',
    accept: 'business-component accept',
    status: 'business-component status',
});
export const BUSINESS_COMPONENT_COMMAND_INPUTS = Object.freeze({
    [BUSINESS_COMPONENT_COMMANDS.hostSaveArtifact]: ['identity', 'scope', 'stepKey', 'attempt', 'revision', 'agentArtifactIntent', 'agentArtifactTemplate'],
    [BUSINESS_COMPONENT_COMMANDS.prepareDefinition]: ['identity', 'scope', 'stepKey', 'attempt', 'revision', 'componentType', 'operation', 'resourceId',
        'contractResponse', 'allocationResponse', 'baselineResponse', 'allowedScopes', 'definitionInput'],
    [BUSINESS_COMPONENT_COMMANDS.preparePublish]: ['identity', 'scope', 'stepKey', 'attempt', 'componentType', 'resourceId', 'baselineResponse', 'afterSave'],
    [BUSINESS_COMPONENT_COMMANDS.reconcileSave]: ['identity', 'stepKey', 'requestHash', 'freshBaselineResponse'],
    [BUSINESS_COMPONENT_COMMANDS.prepareDeploymentDisabled]: ['identity', 'scope', 'stepKey', 'attempt', 'resourceId', 'target', 'sourceRead', 'availableHostTools'],
    [BUSINESS_COMPONENT_COMMANDS.prepareDeploymentAccess]: ['identity', 'scope', 'stepKey', 'attempt', 'resourceId', 'target', 'disabledAction',
        'disabledResponse', 'permissionInput', 'sourceRead'],
    [BUSINESS_COMPONENT_COMMANDS.prepareDeploymentEnable]: ['identity', 'scope', 'stepKey', 'attempt', 'resourceId', 'target', 'disabledAction',
        'disabledResponse', 'accessAction', 'accessReadback', 'preserveAccess', 'permissionPreparation', 'sourceRead', 'availableHostTools'],
    [BUSINESS_COMPONENT_COMMANDS.claim]: ['identity', 'stepKey', 'requestHash', 'freshBaselineResponse', 'freshModelContractResponse', 'availableHostTools'],
    [BUSINESS_COMPONENT_COMMANDS.accept]: ['identity', 'stepKey', 'requestHash', 'response'],
    [BUSINESS_COMPONENT_COMMANDS.status]: ['identity', 'stepKey', 'requestHash'],
});
// This digest identifies the SDK's handoff contract. An in-process host supplies its own registry declaration hash.
const copilotDeploymentWireHash = contentHash({ toolName: currentCopilotDeploymentTool,
    required: { sourceApplicationId: 'int64-string', sourceCopilotId: 'int64-string', targetApplicationId: 'int64-string',
        status: ['Disabled', 'Enabled'] }, optional: { deploymentId: 'int64-string' } });
function deploymentToolInventory(value) {
    if (value === undefined)
        return undefined;
    requireValue(Array.isArray(value) && value.every(name => typeof name === 'string' && name.length > 0), 'InvalidHostToolInventory', 'availableHostTools');
    return new Set(value.map(logicalTool));
}
function need(value, key) { requireValue(value !== undefined && value !== null, 'MissingInput', key); return value; }
function response(value, key) { return object(value, key); }
function context(input, catalog) {
    const run = object(input.identity, 'identity');
    const scope = object(input.scope, 'scope');
    return { run, scope, actionKey: String(input.stepKey), attempt: Number(input.attempt), catalog,
        allowedScopes: Array.isArray(input.allowedScopes) ? input.allowedScopes : [] };
}
function scopedRead(ctx, kind, id, raw) {
    return deepFreeze({ run: ctx.run, arguments: { applicationId: ctx.scope.applicationId, componentType: kind, componentId: int64(id) }, response: response(raw, 'baselineResponse') });
}
function contractResponse(ctx, kind, raw) {
    return { run: ctx.run, componentType: kind, response: response(raw, 'contractResponse') };
}
function allocatedIds(raw, expected) {
    if (expected === 0 && raw === undefined)
        return [];
    requireValue(raw !== undefined, 'MissingInput', 'allocationResponse');
    return decodeBusinessIdAllocation(response(raw, 'allocationResponse'), expected);
}
function deploymentContext(raw, catalog) {
    return context(raw, catalog);
}
function deploymentSource(raw, ctx) {
    const source = object(raw.sourceRead, 'sourceRead');
    requireValue(same(source.run, ctx.run), 'BusinessComponentBaselineRunMismatch', 'sourceRead');
    return source;
}
function knowledgeInput(raw) {
    const selectable = raw.knowledge.selectable.map(source => ({ ...source, fields: source.fields.map(field => {
            const value = field;
            const rules = value.rules ?? value.Rules ?? '{}';
            const rulesText = typeof rules === 'string' ? rules : JSON.stringify(rules);
            return { ...value, rules: new NativeJsonElement(rulesText) };
        }) }));
    return { ...raw.knowledge, selectable, configuredFilters: new Map(Object.entries(raw.knowledge.configuredFilters ?? {})) };
}
function requireCliSourceFree(call) {
    if ((call.action.operation !== 'Create' && call.action.operation !== 'Update')
        || !['AIAgent', 'Copilot'].includes(call.action.arguments.componentType))
        return;
    const components = call.action.arguments.detail.Components;
    requireValue(Array.isArray(components) && components.length === 0, 'BusinessAgentTrustedHostRequired', 'Components');
}
function containsSubmitted(actual, expected) {
    if (Array.isArray(expected))
        return Array.isArray(actual) && actual.length === expected.length
            && expected.every((value, index) => containsSubmitted(actual[index], value));
    if (expected !== null && typeof expected === 'object') {
        if (actual === null || typeof actual !== 'object' || Array.isArray(actual))
            return false;
        return Object.entries(expected).every(([key, value]) => Object.hasOwn(actual, key)
            && containsSubmitted(actual[key], value));
    }
    return actual === expected;
}
/** Pure domain adapter. It consumes actual MCP read/allocation responses from the trusted host loop and emits one fixed write. */
export class BusinessComponentCliAdapter {
    store;
    catalog;
    deploymentRegistry;
    constructor(store, catalog, deploymentRegistry) {
        this.store = store;
        this.catalog = catalog;
        this.deploymentRegistry = deploymentRegistry;
    }
    deploymentBinding(run, tools) {
        if (this.deploymentRegistry)
            return resolveCopilotDeploymentBinding(this.deploymentRegistry, run);
        const inventory = deploymentToolInventory(tools);
        if (inventory?.has(currentCopilotDeploymentTool))
            return { toolName: currentCopilotDeploymentTool, contractHash: copilotDeploymentWireHash, evidence: 'WireContract' };
        requireValue(inventory === undefined || inventory.has(legacyCopilotDeploymentTool), 'BusinessComponentRegisteredContractMismatch', currentCopilotDeploymentTool);
        return { toolName: legacyCopilotDeploymentTool,
            contractHash: sha256(agentPins.tools[pinnedTool('appbuilder_copilot_deploy')].declarationHash) };
    }
    async prepareDefinition(raw, signal, plan) {
        const ctx = context(raw, this.catalog), kind = raw.componentType, operation = raw.operation;
        requireValue(['AIAgent', 'Copilot', 'Knowledge', 'CustomService'].includes(kind) && ['Create', 'Update'].includes(operation), 'BusinessComponentKindUnsupported', 'componentType');
        const id = int64(raw.resourceId, 'resourceId'), spec = object(raw.definitionInput, 'definitionInput');
        requireValue(spec.componentType === kind && spec.operation === operation, 'BusinessComponentSaveIntentMismatch', 'definitionInput');
        const contract = contractResponse(ctx, kind, need(raw.contractResponse, 'contractResponse'));
        const baseline = operation === 'Update' ? scopedRead(ctx, kind, id, need(raw.baselineResponse, 'baselineResponse')) : undefined;
        const createChildCount = kind === 'Knowledge' && spec.componentType === 'Knowledge'
            ? (spec.knowledge.edit.Sources?.filter(source => source.ID === undefined).length ?? 0)
            : (spec.componentType === 'AIAgent' || spec.componentType === 'Copilot') && spec.operation === 'Create'
                ? (() => {
                    const bindings = object(spec.definition, 'definition').bindings;
                    requireValue(Array.isArray(bindings), 'BusinessComponentSaveIntentMismatch', 'bindings');
                    return bindings.length;
                })()
                : (spec.componentType === 'AIAgent' || spec.componentType === 'Copilot') && spec.operation === 'Update'
                    ? spec.edits.filter(edit => edit.kind === 'AddQueryItems').length : 0;
        const ids = allocatedIds(raw.allocationResponse, (operation === 'Create' ? 1 : 0) + createChildCount);
        const resourceId = operation === 'Create' ? ids.shift() : id;
        requireValue(resourceId === id, 'BusinessComponentAllocationMismatch', 'resourceId');
        let call;
        if (kind === 'AIAgent' || kind === 'Copilot') {
            if (operation === 'Create') {
                requireValue(spec.componentType === kind && 'definition' in spec, 'BusinessComponentSaveIntentMismatch', 'definitionInput');
                let definition = object(spec.definition, 'definition');
                const { bindings, modelSelection: selection } = definition;
                if (selection !== undefined) {
                    requireValue(kind === 'Copilot' && Array.isArray(bindings) && bindings.length === 0, 'AkAgentNativeBindingOutsideScope', 'bindings');
                    const supplied = object(selection, 'modelSelection');
                    const contractBody = parseMcpBody(contract.response);
                    requireValue(object(contractBody, 'contract').Type === 'Copilot'
                        && object(supplied.contract, 'modelSelection.contract').Type === 'Copilot', 'AkAgentSaveContractMismatch', 'contract');
                    definition = { ...definition, modelSelection: { ...supplied, contract: contractBody } };
                }
                requireValue(Array.isArray(bindings) && same(bindings.map(binding => object(binding, 'binding').componentId), ids)
                    && !ids.includes(resourceId) && !ids.includes(ctx.scope.applicationId), 'BusinessComponentAllocationMismatch', 'Components');
                call = await prepareScopedAkAgentSave(ctx, { operation, resourceId, definition: definition,
                    ...(spec.listMetadataReads === undefined ? {} : { listMetadataReads: spec.listMetadataReads }),
                    ...(spec.knowledgeReads === undefined ? {} : { knowledgeReads: spec.knowledgeReads }) }, contract, signal);
            }
            else {
                requireValue(spec.componentType === kind && 'edits' in spec && baseline, 'BusinessComponentSaveIntentMismatch', 'definitionInput');
                const added = spec.edits.flatMap(edit => edit.kind === 'AddQueryItems' ? [edit.binding.componentId] : []);
                requireValue(same(added, ids) && !ids.includes(resourceId) && !ids.includes(ctx.scope.applicationId), 'BusinessComponentAllocationMismatch', 'Components');
                call = await prepareScopedAkAgentSave(ctx, { operation, kind: kind, resourceId, baseline, edits: spec.edits,
                    ...(spec.listMetadataReads === undefined ? {} : { listMetadataReads: spec.listMetadataReads }) }, contract, signal);
            }
        }
        else if (kind === 'Knowledge') {
            requireValue(spec.componentType === kind && 'knowledge' in spec, 'BusinessComponentSaveIntentMismatch', 'definitionInput');
            const sourceIds = ids;
            call = await prepareScopedKnowledgeSave(ctx, { ...knowledgeInput(spec), operation, resourceId,
                ...(baseline ? { baseline } : {}), allocatedSourceIds: sourceIds,
                contract }, signal);
        }
        else {
            requireValue(spec.componentType === kind, 'BusinessComponentSaveIntentMismatch', 'definitionInput');
            const direct = 'definition' in spec;
            if (direct)
                exact(spec, ['componentType', 'operation', 'definition'], [], 'definitionInput');
            else
                requireValue('artifact' in spec && 'editor' in spec, 'BusinessComponentSaveIntentMismatch', 'definitionInput');
            const authority = await openCurrentResourceAuthority(this.catalog, signal);
            const compilerFiles = await Promise.all(['custom-code-compiler/babel.min.js', 'custom-code-compiler/babel-manifest.json']
                .map(path => authority.read(path, ['custom-code-compiler'], signal)));
            const compiler = createSnapshotCustomCodeCompiler(compilerFiles.map(item => ({ relativePath: item.relativePath, kind: item.kind,
                content: item.content, contentHash: item.contentHash })));
            const input = direct ? { definition: spec.definition } : {
                artifact: spec.artifact, expectedArtifactRunId: spec.expectedArtifactRunId, editor: spec.editor,
            };
            call = await prepareScopedCustomServiceSave(ctx, { ...input, resourceId, contract, compiler,
                ...(operation === 'Update' ? { operation, baseline: need(baseline, 'baselineResponse') } : { operation }) }, signal);
        }
        checkPlannedUpdate(plan, asJson(object(call.action.arguments, 'arguments').detail));
        return this.store.prepare(call);
    }
    async preparePublish(raw) {
        const ctx = deploymentContext(raw, this.catalog), kind = raw.componentType;
        const id = int64(raw.resourceId, 'resourceId');
        if (raw.afterSave !== undefined) {
            const source = exact(raw.afterSave, ['actionKey', 'requestHash'], [], 'afterSave');
            requireValue(typeof source.actionKey === 'string', 'BusinessComponentSaveDependencyMismatch', 'afterSave');
            const save = await this.confirmedSave(ctx.run, source.actionKey, sha256(source.requestHash));
            return this.store.prepare(prepareBusinessComponentPublishAfterSave(ctx, kind, id, save));
        }
        const read = scopedRead(ctx, kind, id, need(raw.baselineResponse, 'baselineResponse'));
        return this.store.prepare(prepareScopedBusinessComponentPublish(ctx, kind, id, read));
    }
    async confirmedSave(run, actionKey, requestHash) {
        const save = await this.store.restoreClaimed(run, actionKey, requestHash);
        const receipt = save && await this.store.lookup(save);
        requireValue(save && (receipt?.status === 'Acknowledged' || receipt?.status === 'ReadVerified'), 'BusinessComponentSaveDependencyUnverified', 'afterSave');
        return save;
    }
    async prepareDeploymentDisabled(raw) {
        const ctx = deploymentContext(raw, this.catalog), id = int64(raw.resourceId, 'resourceId');
        const source = deploymentSource(raw, ctx);
        const target = object(raw.target, 'target');
        const binding = this.deploymentBinding(ctx.run, raw.availableHostTools);
        return this.store.prepare(prepareScopedCopilotDeployment(ctx, id, source, target, { status: 'Disabled' }, binding));
    }
    async confirmedDisabled(disabled, value) {
        const raw = need(value, 'disabledResponse');
        const disabledOutcome = await this.store.lookup(disabled);
        requireValue(disabledOutcome?.status === 'Deployed' && disabledOutcome.deploymentStatus === 'Disabled', 'CopilotDeploymentDisabledReceiptMismatch', 'disabledResponse');
        const disabledResponse = Object.hasOwn(object(raw, 'disabledResponse'), 'originalResponse')
            ? this.store.deploymentReceipt(disabled, raw, disabledOutcome) : response(raw, 'disabledResponse');
        requireValue(disabledOutcome.responseHash === contentHash(parseMcpBody(disabledResponse)), 'CopilotDeploymentDisabledReceiptMismatch', 'disabledResponse');
        return { disabledResponse, disabledOutcome };
    }
    async prepareDeploymentAccess(raw) {
        const ctx = deploymentContext(raw, this.catalog), id = int64(raw.resourceId, 'resourceId');
        const disabled = object(raw.disabledAction, 'disabledAction');
        requireValue(disabled.action.operation === 'Deploy' && disabled.action.arguments.status === 'Disabled', 'CopilotDeploymentStageMismatch', 'disabledAction');
        const { disabledResponse } = await this.confirmedDisabled(disabled, raw.disabledResponse);
        const receipt = observeScopedBusinessComponentResponse(disabled, ctx.run, disabled.requestHash, disabledResponse);
        requireValue(receipt.status === 'Deployed' && receipt.deploymentStatus === 'Disabled', 'CopilotDeploymentNotConfirmed', 'disabledResponse');
        const prepared = prepareNativeComponentPermissions(object(raw.permissionInput, 'permissionInput'));
        requireValue(prepared.target.Component === 'CopilotDeployment' && prepared.target.ID === receipt.deploymentId, 'CopilotDeploymentAccessUnconfirmed', 'permissionInput.target');
        const target = object(raw.target, 'target');
        requireValue(prepared.target.AppID === target.appId && prepared.target.ListSetID === target.listSetId, 'CopilotDeploymentTargetMismatch', 'permissionInput');
        const source = deploymentSource(raw, ctx);
        const detail = readBusinessComponentDetail(ctx.scope, 'Copilot', id, source);
        assertJson(prepared.baseline);
        const configuration = prepared.configuration;
        requireValue(configuration.Type === 'DeploymentAccess', 'CopilotDeploymentAccessUnconfirmed', 'permissionInput.configuration');
        const call = await this.store.prepare(bindCopilotDeploymentAccess(ctx, { resourceId: id, targetAppId: target.appId,
            baselineHash: contentHash(detail), disabledRequestHash: disabled.requestHash,
            permissionBaselineHash: contentHash(prepared.baseline), arguments: { applicationId: target.applicationId,
                component: 'CopilotDeployment', componentId: receipt.deploymentId, configuration } }));
        return deepFreeze({ action: call, permissionPreparation: prepared });
    }
    async prepareDeploymentEnable(raw) {
        const ctx = deploymentContext(raw, this.catalog), id = int64(raw.resourceId, 'resourceId'), target = object(raw.target, 'target');
        const disabled = object(raw.disabledAction, 'disabledAction');
        const accessReadback = response(need(raw.accessReadback, 'accessReadback'), 'accessReadback');
        const { disabledResponse, disabledOutcome } = await this.confirmedDisabled(disabled, raw.disabledResponse);
        const source = deploymentSource(raw, ctx);
        if (raw.preserveAccess !== undefined) {
            requireValue(raw.accessAction === undefined && raw.permissionPreparation === undefined, 'CopilotDeploymentStageMismatch', 'preserveAccess');
            const preserveAccess = exact(raw.preserveAccess, ['Type', 'Mode', 'Read'], [], 'preserveAccess');
            return this.store.prepare(prepareScopedCopilotDeployment(ctx, id, source, target, { status: 'Enabled',
                disabled: { call: disabled, claimedRequestHash: disabled.requestHash, response: disabledResponse },
                access: { run: ctx.run, preserveAccess, readback: accessReadback } }, this.deploymentBinding(ctx.run, raw.availableHostTools)));
        }
        const accessAction = object(raw.accessAction, 'accessAction');
        const prepared = object(raw.permissionPreparation, 'permissionPreparation');
        const detail = readBusinessComponentDetail(ctx.scope, 'Copilot', id, source);
        const appliedAccess = accessAction.action;
        const accessArguments = appliedAccess.arguments;
        requireValue(accessAction.toolName === 'appbuilder_component_permissions_apply'
            && appliedAccess.operation === 'ConfigureDeploymentAccess' && appliedAccess.resourceId === id
            && appliedAccess.targetAppId === target.appId && appliedAccess.disabledRequestHash === disabled.requestHash
            && accessArguments.applicationId === target.applicationId && accessArguments.component === 'CopilotDeployment'
            && accessArguments.componentId === disabledOutcome.deploymentId
            && appliedAccess.baselineHash === contentHash(detail)
            && appliedAccess.permissionBaselineHash === contentHash(prepared.baseline)
            && prepared.target.Component === 'CopilotDeployment' && prepared.target.ID === disabledOutcome.deploymentId
            && prepared.target.AppID === target.appId && prepared.target.ListSetID === target.listSetId
            && contentHash(accessArguments) === contentHash(prepared.arguments), 'BusinessComponentAccessDependencyMismatch', 'accessAction');
        const accessOutcome = await this.store.lookup(accessAction);
        requireValue(accessOutcome?.status === 'Applied' || accessOutcome?.status === 'AccessReadVerified', 'BusinessComponentAccessDependencyUnverified', 'accessAction');
        const compare = compareNativeComponentPermissionReadback(prepared, accessReadback);
        requireValue(compare.matched, 'CopilotDeploymentAccessUnconfirmed', 'accessReadback');
        const binding = this.deploymentBinding(ctx.run, raw.availableHostTools);
        const call = prepareScopedCopilotDeployment(ctx, id, source, target, { status: 'Enabled', disabled: {
                call: disabled, claimedRequestHash: disabled.requestHash, response: disabledResponse
            },
            access: { run: ctx.run, prepared, readback: accessReadback } }, binding);
        return this.store.prepare(call);
    }
    claim(run, actionKey, requestHash, freshBaselineResponse, freshModelContractResponse, availableHostTools) {
        return this.store.claim(run, actionKey, requestHash, async (call) => {
            requireCliSourceFree(call);
            if (call.action.operation === 'Create' && call.action.arguments.componentType === 'Copilot') {
                const draft = object(JSON.parse(String(call.action.arguments.detail.Draft)), 'Draft');
                const model = object(draft.Model, 'Model');
                if (model.Id !== 'default' || model.Type !== '' || model.ConnectionId !== '' || model.Temperature != null) {
                    requireValue(freshModelContractResponse !== undefined, 'AkAgentModelOptionsUnavailable', 'freshModelContractResponse');
                    const fresh = response(freshModelContractResponse, 'freshModelContractResponse');
                    requireValue(fresh.isError !== true, 'AkAgentModelOptionsUnavailable', 'freshModelContractResponse');
                    readBusinessComponentContract(fresh, 'Copilot');
                    const body = parseMcpBody(fresh);
                    requireValue(object(body, 'contract').Type === 'Copilot', 'AkAgentSaveContractMismatch', 'contract');
                    validateHostModelOptions(model, body);
                }
            }
            if (call.action.operation === 'Deploy') {
                const { toolName } = call;
                requireValue(toolName === currentCopilotDeploymentTool || toolName === legacyCopilotDeploymentTool, 'BusinessComponentRegisteredContractMismatch', toolName);
                const inventory = this.deploymentRegistry ? undefined : deploymentToolInventory(availableHostTools);
                if (call.action.bindingEvidence === 'WireContract') {
                    requireValue(!this.deploymentRegistry && toolName === currentCopilotDeploymentTool && inventory?.has(toolName)
                        && call.action.contractHash === copilotDeploymentWireHash, 'BusinessComponentRegisteredContractMismatch', toolName);
                    return;
                }
                requireValue(inventory === undefined || inventory.has(toolName), 'BusinessComponentRegisteredContractMismatch', toolName);
                checkCopilotDeploymentBinding(this.deploymentRegistry, run, { toolName, contractHash: call.action.contractHash });
                return;
            }
            if (call.action.operation !== 'Publish' && call.action.operation !== 'Update')
                return;
            if (call.action.operation === 'Publish' && call.action.saveSource) {
                const { action, scope, attempt } = call;
                const save = await this.confirmedSave(run, action.saveSource.actionKey, action.saveSource.requestHash);
                const expected = prepareBusinessComponentPublishAfterSave({ run, scope, actionKey, attempt }, action.arguments.kind, action.resourceId, save);
                requireValue(same(call, expected), 'BusinessComponentSaveDependencyMismatch', 'afterSave');
                return;
            }
            requireValue(freshBaselineResponse !== undefined, call.action.operation === 'Publish' ? 'BusinessComponentFreshPublishBaselineRequired' : 'BusinessComponentFreshUpdateBaselineRequired', 'freshBaselineResponse');
            const kind = call.action.operation === 'Publish' ? call.action.arguments.kind : call.action.arguments.componentType;
            const resourceId = call.action.resourceId;
            const fresh = scopedRead({ run: call.run, scope: call.scope, actionKey, attempt: call.attempt, catalog: this.catalog, allowedScopes: [] }, kind, resourceId, freshBaselineResponse);
            const detail = readBusinessComponentDetail(call.scope, kind, resourceId, fresh);
            const sameBaseline = contentHash(detail) === call.action.baselineHash;
            requireValue(sameBaseline, call.action.operation === 'Publish' ? 'BusinessComponentPublishBaselineChanged' : 'BusinessComponentUpdateBaselineChanged', 'freshBaselineResponse');
        });
    }
    async reconcileSave(run, actionKey, requestHash, freshBaselineResponse) {
        const call = await this.store.restoreClaimed(run, actionKey, requestHash);
        if (!call)
            return null;
        if (call.action.operation === 'Deploy')
            return this.store.reconcileDeployment(call, freshBaselineResponse);
        if (call.action.operation !== 'Create' && call.action.operation !== 'Update')
            requireValue(false, 'BusinessComponentReadbackUnsupported', 'action');
        const current = await this.store.lookup(call);
        requireValue(current, 'BusinessComponentClaimMissing', 'action');
        if (current.status !== 'Unknown')
            return current;
        const kind = call.action.arguments.componentType, resourceId = call.action.resourceId;
        const read = scopedRead({ run, scope: call.scope, actionKey, attempt: call.attempt, catalog: this.catalog, allowedScopes: [] }, kind, resourceId, freshBaselineResponse);
        const detail = readBusinessComponentDetail(call.scope, kind, resourceId, read);
        const submitted = call.action.arguments.detail;
        const definitionHash = contentHash(submitted);
        if (kind === 'AIAgent' || kind === 'Copilot') {
            const schema = agentPins.nativeSchemas[kind];
            const expected = akAgentDefinitionFromCarrier(decodeAkAgentCarrier(submitted, kind, schema), kind, schema);
            const actual = akAgentDefinitionFromCarrier(decodeAkAgentCarrier(detail, kind, schema), kind, schema);
            if (!containsSubmitted(actual, expected))
                return current;
        }
        else if (contentHash(detail) !== definitionHash)
            return current;
        return this.store.recordReadback(call, { status: 'ReadVerified', requestHash: call.requestHash, responseHash: contentHash(parseMcpBody(read.response)),
            resourceId, definitionHash });
    }
    accept(run, actionKey, requestHash, response) {
        return this.store.acceptResponse(run, actionKey, requestHash, response);
    }
    status(call) { return this.store.lookup(call); }
}
export function businessComponentMcpCall(call) {
    checkScopedBusinessAction(call, call.run, call.requestHash);
    requireCliSourceFree(call);
    assertAkAgentSecretFree(call);
    return deepFreeze({ actionKey: call.actionKey, attempt: call.attempt, requestHash: call.requestHash,
        toolName: call.toolName, arguments: structuredClone(call.action.arguments) });
}
