import { registeredTool, pinnedTool } from '../contracts/tool-names.js';
import { decodeAkAgentCarrier, decodeBusinessIdAllocation, isMcpPermissionDenied, parseMcpBody, readBusinessComponentContract, readBusinessComponentDetail, readBusinessComponentSummaries, readBusinessCopilotDeployments } from '../adapters/index.js';
import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import pins from '../contracts/native-agent-copilot.generated.js';
import allocationPins from '../contracts/native-fields.generated.js';
import dataReportPins from '../contracts/native-data-report.generated.js';
import { isNativeHost, matchesMcpEndpoint } from '../contracts/native-host.js';
import { checkBusinessComponentScope } from '../contracts/scoped-business-components.js';
import { assertJson, deepFreeze, exact, int64, object, ProtocolError, requireValue, sha256, text } from '../contracts/values.js';
import { permissionPrincipalKey, prepareComponentPermissionChanges, validateComponentPermissionSnapshot, validatePermissionConfiguration, nativeJsonNodeDeepEquals, nativeNodeObject, initializeCompleteNativeAkAgentDocumentSettings, prepareCompleteNativeAkAgentSelectedSource, completeNativeAkAgentSelectedSourceBindings, NativeJsonElement, initializeCompleteNativeAkAgentListBindings } from '../core/index.js';
import { nativeDefinition } from './native-business-agent-artifact.js';
import { validateHostModelOptions } from './akagent-model-options.js';
import { contentHash } from './content-hash.js';
import { bindCopilotDeployment, bindCopilotDeploymentAccess, checkScopedBusinessAction, currentCopilotDeploymentTool, isPreparedScopedBusinessAction, legacyCopilotDeploymentTool, observeScopedBusinessComponentResponse, prepareScopedAkAgentSave, prepareScopedBusinessComponentPublish, prepareBusinessComponentPublishAfterSave, prepareScopedCustomServiceSave, prepareScopedKnowledgeSave, prepareScopedNativeAgentArtifact } from './scoped-business-components.js';
import { checkIdentity, same } from './step-record.js';
const hashes = {
    appbuilder_component_contract: pins.tools[pinnedTool('appbuilder_component_contract')].declarationHash,
    appbuilder_component_get: pins.tools[pinnedTool('appbuilder_component_get')].declarationHash,
    appbuilder_component_list: pins.tools[pinnedTool('appbuilder_component_list')].declarationHash,
    appbuilder_component_permissions_get: pins.tools[pinnedTool('appbuilder_component_permissions_get')].declarationHash,
    appbuilder_list_metadata_get: dataReportPins.tools.appbuilder_list_metadata_get.declarationHash,
    appbuilder_component_permissions_apply: pins.tools[pinnedTool('appbuilder_component_permissions_apply')].declarationHash,
    appbuilder_component_save: pins.tools[pinnedTool('appbuilder_component_save')].declarationHash,
    appbuilder_component_publish: pins.tools[pinnedTool('appbuilder_component_publish')].declarationHash,
    appbuilder_copilot_deploy: pins.tools[pinnedTool('appbuilder_copilot_deploy')].declarationHash,
    appbuilder_copilot_deployments_list: pins.tools[pinnedTool('appbuilder_copilot_deployments_list')].declarationHash,
    utils_generate_ids: allocationPins.tools.utils_generate_ids.declarationHash,
};
const connection = ({ host, environment, endpoint, connectionIdentity }) => ({ host, environment, endpoint, connectionIdentity });
const digest = (value) => { assertJson(value); return contentHash(value); };
const targetOf = (intent) => 'target' in intent ? intent.target : undefined;
const readScope = (scope) => ({ AppID: scope.appId, ListSetID: scope.listSetId });
const accessTarget = (intent) => ({ Component: 'CopilotDeployment', ID: intent.deploymentId, ...readScope(intent.target) });
const requireKind = (kind) => requireValue(['AIAgent', 'Copilot', 'Knowledge', 'CustomService'].includes(kind), 'BusinessComponentKindUnsupported', 'componentType');
const accessMatches = (current, expected) => expected.Type === 'DeploymentAccess' && Array.isArray(expected.Read) && current.Mode === expected.Mode
    && same(current.Read.map(permissionPrincipalKey).sort(), expected.Read.map(permissionPrincipalKey).sort());
function checkBusinessComponentConnection(host, run, signal) {
    signal?.throwIfAborted();
    checkIdentity(run);
    requireValue(isNativeHost(run.host) && matchesMcpEndpoint(run)
        && same(host.currentConnection(), connection(run)), 'BusinessComponentConnectionMismatch', 'run');
}
export function resolveCopilotDeploymentBinding(host, run, signal) {
    checkBusinessComponentConnection(host, run, signal);
    const currentHash = host.declarationHash(registeredTool(currentCopilotDeploymentTool));
    if (currentHash !== undefined)
        return { toolName: currentCopilotDeploymentTool, contractHash: sha256(currentHash, currentCopilotDeploymentTool) };
    const contractHash = sha256(hashes[legacyCopilotDeploymentTool]);
    checkCopilotDeploymentBinding(host, run, { toolName: legacyCopilotDeploymentTool, contractHash }, signal);
    return { toolName: legacyCopilotDeploymentTool, contractHash };
}
export function checkCopilotDeploymentBinding(host, run, binding, signal) {
    const { toolName, contractHash } = binding;
    const registered = registeredTool(toolName);
    requireValue((toolName === currentCopilotDeploymentTool && host !== undefined)
        || (toolName === legacyCopilotDeploymentTool && contractHash === hashes[legacyCopilotDeploymentTool]), 'BusinessComponentRegisteredContractMismatch', toolName);
    if (host) {
        checkBusinessComponentConnection(host, run, signal);
        requireValue(host.declarationHash(registered), 'BusinessComponentRegisteredContractMismatch', toolName);
    }
    return registered;
}
export class NativeBusinessComponentExecutor {
    host;
    store;
    prepared = new WeakMap();
    sourceRevalidation = new WeakMap();
    constructor(host, store) {
        this.host = host;
        this.store = store;
    }
    checkConnection(run, signal) {
        checkBusinessComponentConnection(this.host, run, signal);
    }
    tool(name, run, signal, frozenHash) {
        if (name === currentCopilotDeploymentTool || name === legacyCopilotDeploymentTool) {
            requireValue(frozenHash !== undefined, 'BusinessComponentRegisteredContractMismatch', name);
            return checkCopilotDeploymentBinding(this.host, run, { toolName: name, contractHash: frozenHash }, signal);
        }
        this.checkConnection(run, signal);
        const registered = registeredTool(name);
        requireValue(this.host.declarationHash(registered), 'BusinessComponentToolUnavailable', name);
        requireValue(frozenHash === undefined || frozenHash === hashes[name], 'BusinessComponentRegisteredContractMismatch', name);
        return registered;
    }
    async read(name, args, run, signal) {
        const tool = this.tool(name, run, signal);
        let response;
        try {
            response = await this.host.read(tool, args, run, signal);
        }
        catch (error) {
            signal?.throwIfAborted();
            if (error instanceof ProtocolError && error.code === 'PermissionDenied')
                throw error;
            requireValue(false, 'BusinessComponentHostReadFailed', name);
        }
        this.tool(name, run, signal);
        requireValue(!isMcpPermissionDenied(response), 'PermissionDenied', name);
        return response;
    }
    async authorize(context, intent, signal) {
        const { run, scope, actionKey, attempt } = context;
        this.checkConnection(run, signal);
        text(actionKey, 'actionKey');
        requireValue(Number.isSafeInteger(attempt) && attempt > 0, 'BusinessComponentInvalidAttempt', 'attempt');
        const request = deepFreeze(structuredClone({ run, scope, actionKey, attempt, intent }));
        assertAkAgentSecretFree(request);
        const target = targetOf(request.intent);
        checkBusinessComponentScope(request.scope);
        if (target)
            checkBusinessComponentScope(target);
        const approval = await this.host.approveAction(request, signal);
        requireValue(approval && same(approval.run, run) && approval.approvalHash === digest(request), 'BusinessComponentActionNotApproved', 'intent');
        const sourceQuery = request.intent.operation === 'QueryAppChatDeployments' && request.intent.sourceCopilotId !== undefined;
        if (this.host.manageApplication && (sourceQuery || !['List', 'Read', 'ListDeployments', 'QueryAppChatDeployments', 'ReconcileSave', 'ReconcileDeploymentAccess'].includes(intent.operation))) {
            let subjectId;
            for (const app of target && !sourceQuery && !same(request.scope, target) ? [request.scope, target] : [request.scope]) {
                this.checkConnection(run, signal);
                const manage = await this.host.manageApplication(run, app, signal);
                if (manage === undefined)
                    continue;
                requireValue(manage && manage.role === 'Manage' && same(manage.run, run) && same(manage.scope, app), 'BusinessComponentManageUnconfirmed', 'scope');
                const subject = int64(manage.subjectId, 'subjectId');
                requireValue(subjectId === undefined || subjectId === subject, 'BusinessComponentManageSubjectMismatch', 'scope');
                subjectId = subject;
            }
        }
        this.checkConnection(run, signal);
        return request;
    }
    async baseline(context, componentType, componentId, signal) {
        const args = { applicationId: context.scope.applicationId, componentType, componentId: int64(componentId) };
        const read = { run: context.run, arguments: args, response: await this.read('appbuilder_component_get', args, context.run, signal) };
        readBusinessComponentDetail(context.scope, componentType, componentId, read);
        return deepFreeze(structuredClone(read));
    }
    async listComponents(context, componentType, signal) {
        requireKind(componentType);
        const { run, scope } = await this.authorize(context, { operation: 'List', componentType }, signal);
        const response = await this.read('appbuilder_component_list', { applicationId: scope.applicationId, componentType }, run, signal);
        return deepFreeze(readBusinessComponentSummaries(scope, response));
    }
    async readComponent(context, componentType, resourceId, signal) {
        requireKind(componentType);
        int64(resourceId);
        const request = await this.authorize(context, { operation: 'Read', componentType, resourceId }, signal);
        const read = await this.baseline(request, componentType, resourceId, signal);
        return deepFreeze(readBusinessComponentDetail(request.scope, componentType, resourceId, read));
    }
    async listDeployments(context, sourceCopilotId, signal) {
        const filter = sourceCopilotId === undefined ? {} : { sourceCopilotId: int64(sourceCopilotId) };
        const { run, scope } = await this.authorize(context, { operation: 'ListDeployments', ...filter }, signal);
        const response = await this.read('appbuilder_copilot_deployments_list', { applicationId: scope.applicationId, ...filter }, run, signal);
        return deepFreeze(readBusinessCopilotDeployments(scope, response, filter.sourceCopilotId));
    }
    async queryAppChatDeployments(context, target, sourceCopilotId, signal) {
        const filter = sourceCopilotId === undefined ? {} : { sourceCopilotId: int64(sourceCopilotId) };
        const request = await this.authorize(context, { operation: 'QueryAppChatDeployments', target, ...filter }, signal);
        requireValue(request.intent.operation === 'QueryAppChatDeployments', 'BusinessComponentDeploymentIntentMismatch', 'intent');
        const destination = request.intent.target;
        if (filter.sourceCopilotId)
            await this.baseline(request, 'Copilot', filter.sourceCopilotId, signal);
        const response = await this.read('appbuilder_copilot_deployments_list', { applicationId: destination.applicationId, ...filter }, request.run, signal);
        return deepFreeze(readBusinessCopilotDeployments(destination, response, filter.sourceCopilotId));
    }
    async authorizeStandaloneDeployment(context, intent, signal) {
        const request = await this.authorize(context, { ...intent, operation: 'StandaloneDeployment' }, signal);
        resolveCopilotDeploymentBinding(this.host, request.run, signal);
        for (const name of ['appbuilder_component_get', 'appbuilder_component_permissions_get', 'appbuilder_component_permissions_apply'])
            this.tool(name, request.run, signal);
        requireValue(request.intent.operation === 'StandaloneDeployment', 'BusinessComponentDeploymentIntentMismatch', 'intent');
        const { target, deploymentId, resourceId } = request.intent;
        if (!deploymentId) {
            const response = await this.read('appbuilder_copilot_deployments_list', { applicationId: target.applicationId, sourceCopilotId: resourceId }, request.run, signal);
            const deployments = readBusinessCopilotDeployments(target, response, resourceId);
            requireValue(deployments.items.length === 0, 'AppChatExistingDeploymentIdRequired', 'deploymentId');
            requireValue(deployments.isComplete, 'AppChatDeploymentInventoryIncomplete', 'deploymentId');
        }
    }
    async restoreClaimedAction(run, actionKey, requestHash) {
        this.checkConnection(run);
        return this.store.restoreClaimed(run, actionKey, requestHash);
    }
    async ids(run, count, signal) {
        if (!count)
            return [];
        const response = await this.read('utils_generate_ids', { count }, run, signal);
        try {
            return decodeBusinessIdAllocation(response, count);
        }
        catch {
            requireValue(false, 'BusinessComponentAllocationMismatch', 'allocation');
        }
    }
    async prepareSave(context, intent, build, signal) {
        requireKind(intent.componentType);
        const request = await this.authorize(context, intent, signal);
        const approved = request.intent;
        requireValue(approved.operation === 'Create' || approved.operation === 'Update', 'BusinessComponentSaveIntentMismatch', 'operation');
        const { componentType, childCount, operation, knowledgeSourceIds } = approved;
        const knowledgeCreate = componentType === 'Knowledge' && operation === 'Create';
        const childrenKey = componentType === 'Knowledge' ? 'Datas' : componentType === 'CustomService' ? null : 'Components';
        const plan = operation === 'Update' ? approved.agentUpdatePlan : undefined;
        const maxChildren = componentType === 'Knowledge' ? 50 : childrenKey && (operation === 'Create' || plan) ? 999 : 0;
        requireValue((knowledgeCreate ? approved.enabledKnowledge === true : !Object.hasOwn(approved, 'enabledKnowledge'))
            && (!plan || (childrenKey === 'Components' && plan.AddedComponents?.length === childCount))
            && (knowledgeSourceIds === undefined || componentType === 'Knowledge' && Array.isArray(knowledgeSourceIds)
                && new Set(knowledgeSourceIds).size === knowledgeSourceIds.length && knowledgeSourceIds.every(id => int64(id)))
            && Number.isInteger(childCount) && childCount >= 0 && childCount <= maxChildren, 'BusinessComponentSaveIntentMismatch', 'intent');
        const { run, scope } = request;
        const resourceManifestHash = context.catalog.lock?.manifestSha256;
        const contract = { run, componentType, response: await this.read('appbuilder_component_contract', { componentType }, run, signal) };
        const schemaHash = contentHash(readBusinessComponentContract(contract.response, componentType));
        const allocated = await this.ids(run, childCount + (operation === 'Create' ? 1 : 0), signal);
        const resourceId = operation === 'Create' ? int64(allocated.shift()) : int64(approved.resourceId);
        requireValue(resourceId !== scope.applicationId && !allocated.includes(resourceId) && !allocated.includes(scope.applicationId), 'BusinessComponentAllocationMismatch', 'allocation');
        const baseline = operation === 'Update' ? await this.baseline(request, componentType, resourceId, signal) : undefined;
        const prior = baseline && readBusinessComponentDetail(scope, componentType, resourceId, baseline);
        const call = await build(deepFreeze({ resourceId, childIds: allocated, contract, ...(baseline ? { baseline } : {}) }));
        const action = call.action;
        requireValue(action.operation === operation && action.resourceId === resourceId && action.arguments.componentType === componentType
            && action.schemaHash === schemaHash && action.baselineHash === (prior && contentHash(prior))
            && action.agentUpdatePlanHash === (plan && digest(plan))
            && action.resourceManifestHash === resourceManifestHash, 'BusinessComponentSaveIntentMismatch', 'prepared');
        if (childrenKey) {
            const records = (value) => (value?.[childrenKey] ?? []).map(item => object(item, childrenKey));
            const sources = records(action.arguments.detail), existing = records(prior);
            const oldIds = new Set(existing.map(item => item.ID));
            requireValue(same(sources.map(item => item.ID).filter(id => !oldIds.has(id)).sort(), [...allocated].sort()), 'BusinessComponentAllocationMismatch', childrenKey);
            if (componentType === 'Knowledge') {
                const effective = new Set(sources.map(source => int64(source.Source, 'source.Source')));
                requireValue(existing.every(source => effective.has(int64(source.Source, 'baseline.Source'))), 'BusinessKnowledgeSourceRemoved', childrenKey);
                if (knowledgeSourceIds !== undefined) {
                    const expected = new Set([...knowledgeSourceIds.map(id => int64(id)), ...existing.map(source => int64(source.Source))]);
                    requireValue(same([...effective].sort(), [...expected].sort()), 'BusinessKnowledgeSourceScopeMismatch', childrenKey);
                }
            }
        }
        return this.register(call, request);
    }
    async prepareAgentArtifact(context, intent, resolveArtifact, signal) {
        const approved = deepFreeze(structuredClone(intent));
        requireValue(approved.componentType === 'AIAgent' || approved.componentType === 'Copilot', 'BusinessComponentSaveIntentMismatch', 'intent');
        const validation = this.host.agentValidation;
        requireValue(validation, 'BusinessAgentHostValidationUnavailable', 'agentValidation');
        const validateBindings = validation.validateBindings, updatePlanPrimitives = validation.updatePlanPrimitives;
        const checkValidation = () => {
            this.checkConnection(context.run, signal);
            requireValue(this.host.agentValidation === validation && validation.validateBindings === validateBindings
                && validation.updatePlanPrimitives === updatePlanPrimitives, 'BusinessAgentHostValidationChanged', 'agentValidation');
        };
        const trustedValidation = { updatePlanPrimitives, validateBindings: async (...args) => {
                checkValidation();
                const [, definition, baseline, bindingSignal] = args;
                const variableTypes = (draft) => ['InputVariables', 'OutputVariables'].map(direction => (draft?.[direction] ?? []).filter(item => item?.Id).map(item => [item.Id, item.Type]));
                const variablesChanged = baseline !== null && !same(variableTypes(definition.Draft), variableTypes(baseline.Draft));
                for (const component of definition.Components ?? []) {
                    if (!component)
                        continue;
                    const original = baseline?.Components?.find(item => item?.ID === component.ID);
                    if (original && original.Source === component.Source && original.Settings.getRawText() === component.Settings.getRawText()
                        && (component.Type !== 2 || !variablesChanged))
                        continue;
                    if (component.Type === 2 && component.SubType === 1) {
                        const settings = nativeNodeObject(component.Settings);
                        requireValue(settings, 'BusinessAgentToolSourceValidationUnavailable', 'Components.Settings');
                        const sourceData = object(JSON.parse(component.Settings.getProperty('Data').getRawText()), 'Components.Settings.Data');
                        const componentId = int64(sourceData.Value, 'Components.Settings.Data.Value');
                        requireValue(typeof sourceData.AppID === 'number' && Number.isSafeInteger(sourceData.AppID) && sourceData.AppID > 0, 'BusinessAgentSourceScopeInvalid', 'Components.Settings.Data.AppID');
                        const scope = { applicationId: int64(sourceData.ListSetID), listSetId: int64(sourceData.ListSetID), appId: sourceData.AppID };
                        const readArgs = { applicationId: scope.applicationId, componentType: 'AIAgent', componentId };
                        const response = await this.read('appbuilder_component_get', readArgs, context.run, bindingSignal);
                        const detail = readBusinessComponentDetail(scope, 'AIAgent', componentId, { arguments: readArgs, response });
                        const sourceSchema = pins.nativeSchemas.AIAgent;
                        const source = nativeDefinition(decodeAkAgentCarrier(detail, 'AIAgent', sourceSchema), 'AIAgent', sourceSchema);
                        const initialized = completeNativeAkAgentSelectedSourceBindings(prepareCompleteNativeAkAgentSelectedSource(settings), source, { appId: scope.appId, listSetId: scope.listSetId }, new Map());
                        const runType = component.Settings.tryGetProperty('runType');
                        if (runType?.valueKind === 'String' && runType.getString() === '2')
                            initialized.delete('Outputs');
                        requireValue(nativeJsonNodeDeepEquals(component.Settings, initialized), 'BusinessAgentSourceBindingsInvalid', 'Components.Settings');
                        continue;
                    }
                    if (component.Type === 2 && [3, 4, 5, 6].includes(component.SubType)) {
                        const settings = nativeNodeObject(component.Settings);
                        requireValue(settings, 'BusinessAgentToolSourceValidationUnavailable', 'Components.Settings');
                        const source = object(JSON.parse(component.Settings.getProperty('Data').getRawText()), 'Components.Settings.Data');
                        const listId = int64(source.Value, 'Components.Settings.Data.Value');
                        requireValue(source.AppID === context.scope.appId && source.ListSetID === context.scope.listSetId, 'BusinessAgentListSourceInvalid', 'Components.Settings.Data');
                        const response = await this.read('appbuilder_list_metadata_get', { applicationId: context.scope.applicationId, listId }, context.run, bindingSignal);
                        const body = object(parseMcpBody(response), 'metadata'), data = object(body.Data, 'metadata.Data');
                        requireValue(body.Status === 0 && data.ListId === listId && data.ListSetId === context.scope.listSetId
                            && data.AppId === context.scope.appId && data.Type === 1 && Array.isArray(data.Fields), 'BusinessAgentListSourceInvalid', 'metadata');
                        const write = component.SubType !== 3;
                        requireValue(!write || data.ReadOnly === false, 'BusinessAgentListReadOnlyOrUnknown', 'metadata.ReadOnly');
                        const fields = data.Fields.map(item => {
                            const entry = object(item, 'field'), field = object(entry.Definition, 'field.Definition');
                            if (field.ListID !== listId || field.Status !== 1)
                                return null;
                            requireValue(!write || typeof entry.ReadOnly === 'boolean', 'BusinessAgentFieldReadOnlyUnknown', 'field.ReadOnly');
                            return { FieldID: null, FieldName: text(field.FieldName, 'FieldName'), InternalName: null,
                                Type: text(field.Type, 'Type'), DisplayName: text(field.DisplayName, 'DisplayName'), IsUnique: false,
                                IsSystem: false, ReadOnly: entry.ReadOnly === true, Rules: new NativeJsonElement('{}'), DefaultValue: null };
                        }).filter(field => field !== null);
                        const metadata = { AppId: context.scope.appId, ListSetId: context.scope.listSetId, ListId: listId, Title: null,
                            Type: 1, TypeName: null, ReadOnly: false, Fields: fields, ObjectIndex: null, LayoutView: null, IsVerRecord: false };
                        const initialized = initializeCompleteNativeAkAgentListBindings(settings, metadata, component.SubType);
                        requireValue(nativeJsonNodeDeepEquals(component.Settings, initialized), 'BusinessAgentListNotInitialized', 'Components.Settings');
                        continue;
                    }
                    if (component.Type === 2 && component.SubType === 11) {
                        const settings = nativeNodeObject(component.Settings);
                        const mode = component.Settings.tryGetProperty('generateMode');
                        const templates = component.Settings.tryGetProperty('templateFiles');
                        requireValue(settings && mode?.valueKind === 'String' && mode.getString() === 'generate'
                            && (templates === undefined || templates.valueKind === 'Null' || templates.valueKind === 'Array' && templates.getArrayLength() === 0), 'BusinessAgentToolSourceValidationUnavailable', 'Components');
                        const initialized = initializeCompleteNativeAkAgentDocumentSettings(settings, () => {
                            throw new ProtocolError('BusinessAgentToolSourceValidationUnavailable', 'Components');
                        });
                        requireValue(nativeJsonNodeDeepEquals(component.Settings, initialized), 'BusinessAgentDocumentNotInitialized', 'Components.Settings');
                        continue;
                    }
                    requireValue(component.Type === 1, 'BusinessAgentToolSourceValidationUnavailable', 'Components');
                    const settings = object(JSON.parse(component.Settings.getRawText()), 'Components.Settings');
                    const match = typeof settings.Category === 'string' ? settings.Category.match(/^(\d+)_(\d+)$/) : null;
                    requireValue(match && Number.isSafeInteger(Number(match[1])) && Number(match[1]) > 0, 'BusinessAgentKnowledgeScopeInvalid', 'Components.Settings.Category');
                    const scope = { applicationId: int64(match[2]), listSetId: int64(match[2]), appId: Number(match[1]) };
                    const componentId = int64(component.Source, 'Components.Source');
                    const readArgs = { applicationId: scope.applicationId, componentType: 'Knowledge', componentId };
                    const response = await this.read('appbuilder_component_get', readArgs, context.run, bindingSignal);
                    readBusinessComponentDetail(scope, 'Knowledge', componentId, { arguments: readArgs, response });
                }
                await validateBindings.apply(validation, args);
                checkValidation();
            } };
        let revalidate;
        const call = await this.prepareSave(context, approved, async (inputs) => {
            const { resourceId, contract, baseline } = inputs;
            requireValue(approved.operation === 'Create' || baseline, 'BusinessComponentBaselineRequiredForUpdate', 'baseline');
            const original = approved.operation === 'Update' ? { operation: 'Update', baseline: baseline, plan: approved.agentUpdatePlan }
                : { operation: 'Create' };
            const artifact = deepFreeze(structuredClone(await resolveArtifact(inputs, signal)));
            checkValidation();
            const validateModel = async (modelSignal) => {
                if (approved.operation !== 'Create')
                    return;
                const carrier = object(artifact, 'artifact');
                requireValue(typeof carrier.Draft === 'string', 'BusinessAgentArtifactInvalid', 'Draft');
                const draft = object(JSON.parse(carrier.Draft), 'Draft');
                const model = object(draft.Model, 'Draft.Model');
                const response = await this.read('appbuilder_component_contract', { componentType: approved.componentType, includeModelOptions: true }, context.run, modelSignal);
                requireValue(response.isError !== true, 'AkAgentModelOptionsUnavailable', 'contract');
                const body = parseMcpBody(response);
                requireValue(object(body, 'contract').Type === approved.componentType, 'AkAgentModelOptionsUnavailable', 'contract.Type');
                validateHostModelOptions(model, body);
            };
            await validateModel(signal);
            const input = { ...original, kind: approved.componentType, resourceId, contract, artifact };
            const prepared = await prepareScopedNativeAgentArtifact(context, input, trustedValidation, signal);
            revalidate = async (submitSignal) => {
                await validateModel(submitSignal);
                const fresh = await prepareScopedNativeAgentArtifact(context, input, trustedValidation, submitSignal);
                requireValue(fresh.requestHash === prepared.requestHash, 'BusinessAgentSourceChanged', 'artifact');
            };
            return prepared;
        }, signal);
        requireValue(revalidate, 'BusinessAgentHostValidationUnavailable', 'agentValidation');
        this.sourceRevalidation.set(call, revalidate);
        return call;
    }
    /** The host approves the exact template hash; allocated IDs are substituted only after approval. */
    async prepareAgentArtifactTemplate(context, intent, template, signal) {
        const fixed = deepFreeze(structuredClone(template));
        assertJson(fixed);
        const approved = { ...intent, artifactTemplateHash: digest(fixed) };
        return this.prepareAgentArtifact(context, approved, async ({ resourceId, childIds }) => {
            const artifact = structuredClone(object(fixed, 'artifactTemplate'));
            requireValue(artifact.ID === (intent.operation === 'Create' ? '@allocated:root' : resourceId), 'BusinessAgentTemplateIdentityMismatch', 'artifactTemplate.ID');
            artifact.ID = resourceId;
            requireValue(Array.isArray(artifact.Components), 'BusinessAgentTemplateInvalid', 'artifactTemplate.Components');
            const used = new Set();
            for (const value of artifact.Components) {
                const component = object(value, 'artifactTemplate.Components');
                if (typeof component.ID !== 'string' || !component.ID.startsWith('@allocated:'))
                    continue;
                const indexText = component.ID.slice('@allocated:'.length);
                requireValue(/^(0|[1-9]\d*)$/.test(indexText), 'BusinessAgentTemplateAllocationMismatch', 'Components.ID');
                const index = Number(indexText);
                requireValue(Number.isSafeInteger(index) && index < childIds.length && !used.has(index), 'BusinessAgentTemplateAllocationMismatch', 'Components.ID');
                component.ID = childIds[index];
                used.add(index);
            }
            requireValue(used.size === childIds.length, 'BusinessAgentTemplateAllocationMismatch', 'Components.ID');
            assertJson(artifact);
            return artifact;
        }, signal);
    }
    async prepareDefinition(context, intent, resolveEditorResult, signal) {
        return this.prepareSave(context, intent, async (inputs) => {
            const { resourceId, childIds, contract, baseline } = inputs;
            const { kind, ...result } = await resolveEditorResult(inputs, signal);
            requireValue(kind === contract.componentType, 'BusinessComponentSaveIntentMismatch', 'editor');
            const original = baseline ? { operation: 'Update', baseline } : { operation: 'Create' };
            if (kind === 'Knowledge' && 'edit' in result)
                return prepareScopedKnowledgeSave(context, { ...result, ...original,
                    resourceId, allocatedSourceIds: childIds, contract }, signal);
            if (kind === 'CustomService' && 'artifact' in result)
                return prepareScopedCustomServiceSave(context, { ...result, ...original,
                    resourceId, contract }, signal);
            if ((kind === 'AIAgent' || kind === 'Copilot') && baseline && 'edits' in result)
                return prepareScopedAkAgentSave(context, { operation: 'Update', kind, baseline, resourceId, edits: result.edits }, contract, signal);
            if ((kind === 'AIAgent' || kind === 'Copilot') && !baseline && 'definition' in result && result.definition.kind === kind) {
                requireValue(result.definition.kind !== 'Copilot' || !result.definition.modelSelection, 'BusinessAgentHostArtifactRequired', 'modelSelection');
                return prepareScopedAkAgentSave(context, { operation: 'Create', resourceId, definition: result.definition }, contract, signal);
            }
            requireValue(false, 'BusinessComponentSaveIntentMismatch', 'editor');
        }, signal);
    }
    async preparePublish(context, componentType, resourceId, afterSave, signal) {
        requireValue(['AIAgent', 'Copilot', 'CustomService'].includes(componentType), 'BusinessComponentNotPublishable', 'componentType');
        int64(resourceId);
        const request = await this.authorize(context, { operation: 'Publish', componentType, resourceId,
            ...(afterSave ? { afterSave: afterSave.requestHash } : {}) }, signal);
        if (afterSave) {
            const call = prepareBusinessComponentPublishAfterSave(context, componentType, resourceId, afterSave);
            const receipt = await this.store.lookup(afterSave);
            requireValue(receipt?.status === 'ReadVerified' || receipt?.status === 'Acknowledged', 'BusinessComponentSaveDependencyUnverified', 'afterSave');
            return this.register(call, request);
        }
        const call = prepareScopedBusinessComponentPublish(context, componentType, resourceId, await this.baseline(context, componentType, resourceId, signal));
        return this.register(call, request);
    }
    async confirmedDisabled(context, resourceId, target, disabled) {
        const action = disabled.action;
        requireValue(same(disabled.run, context.run) && same(disabled.scope, context.scope) && disabled.actionKey !== context.actionKey
            && action.operation === 'Deploy' && action.resourceId === resourceId && action.arguments.status === 'Disabled'
            && action.arguments.sourceApplicationId === context.scope.applicationId && action.arguments.sourceCopilotId === resourceId
            && action.arguments.targetApplicationId === target.applicationId && action.targetAppId === target.appId, 'BusinessComponentDeploymentDependencyMismatch', 'disabled');
        const receipt = await this.store.lookup(disabled);
        requireValue(receipt?.status === 'Deployed' && receipt.deploymentStatus === 'Disabled', 'BusinessComponentDisabledUnverified', 'disabled');
        return { deploymentId: receipt.deploymentId, sourceHash: action.baselineHash };
    }
    async prepareDeploymentAccess(context, resourceId, target, disabled, access, signal) {
        const { deploymentId, sourceHash } = await this.confirmedDisabled(context, resourceId, target, disabled);
        const request = await this.authorize(context, { operation: 'ConfigureDeploymentAccess', resourceId, deploymentId, target,
            disabledRequestHash: disabled.requestHash, access }, signal);
        const intent = request.intent;
        requireValue(intent.operation === 'ConfigureDeploymentAccess', 'BusinessComponentDeploymentIntentMismatch', 'intent');
        const snapshot = await this.readDeploymentAccess(request.run, intent, signal);
        const configuration = prepareComponentPermissionChanges(snapshot, { Mode: intent.access.Mode, Read: intent.access.Read });
        requireValue(configuration.Type === 'DeploymentAccess' && accessMatches(configuration, intent.access), 'CopilotDeploymentAccessUnconfirmed', 'access');
        await this.verifyBaseline(request, 'Copilot', resourceId, sourceHash, signal);
        return this.register(bindCopilotDeploymentAccess(request, { resourceId, targetAppId: target.appId, baselineHash: sourceHash,
            disabledRequestHash: disabled.requestHash, permissionBaselineHash: digest(snapshot), arguments: { applicationId: intent.target.applicationId,
                component: 'CopilotDeployment', componentId: deploymentId, configuration } }), request);
    }
    async prepareEnableDeployment(context, resourceId, target, disabled, accessAction, signal) {
        requireValue(accessAction.action.operation === 'ConfigureDeploymentAccess', 'BusinessComponentAccessDependencyMismatch', 'access');
        return this.prepareDeployment(context, resourceId, target, { disabled, accessAction }, signal);
    }
    async prepareDeployment(context, resourceId, target, option, signal) {
        let intent;
        let stage;
        let disabledSourceHash;
        if (option && 'disabled' in option) {
            const { disabled, accessAction } = option;
            const { deploymentId, sourceHash } = await this.confirmedDisabled(context, resourceId, target, disabled);
            disabledSourceHash = sourceHash;
            const action = accessAction?.action;
            requireValue(action?.operation === 'ConfigureDeploymentAccess' && same(accessAction.run, context.run)
                && same(accessAction.scope, context.scope) && accessAction.actionKey !== context.actionKey && action.resourceId === resourceId
                && action.disabledRequestHash === disabled.requestHash && action.baselineHash === sourceHash && action.arguments.componentId === deploymentId
                && action.arguments.applicationId === target.applicationId && action.targetAppId === target.appId, 'BusinessComponentAccessDependencyMismatch', 'access');
            const access = action.arguments.configuration;
            const result = await this.store.lookup(accessAction);
            requireValue(result?.status === 'Applied' || result?.status === 'AccessReadVerified', 'BusinessComponentAccessDependencyUnverified', 'access');
            intent = { operation: 'EnableDeployment', resourceId, deploymentId, target, disabledRequestHash: disabled.requestHash, access,
                accessRequestHash: accessAction.requestHash };
        }
        else {
            const published = option && 'afterPublish' in option ? option.afterPublish : undefined;
            const deploymentId = option && 'existingDeploymentId' in option ? int64(option.existingDeploymentId, 'deploymentId') : undefined;
            if (published) {
                const action = published.action;
                requireValue(same(published.run, context.run) && same(published.scope, context.scope) && published.actionKey !== context.actionKey
                    && action.operation === 'Publish' && action.arguments.kind === 'Copilot' && action.resourceId === resourceId, 'BusinessComponentPublicationDependencyMismatch', 'afterPublish');
                const receipt = await this.store.lookup(published);
                requireValue(receipt?.status === 'Published', 'BusinessComponentPublicationDependencyUnverified', 'afterPublish');
            }
            intent = { operation: 'DeployDisabled', resourceId, target, ...(published ? { afterPublish: published.requestHash } : {}),
                ...(deploymentId ? { deploymentId } : {}) };
        }
        const request = await this.authorize(context, intent, signal);
        if (request.intent.operation === 'EnableDeployment') {
            await this.verifyAccess(request.run, request.intent, signal);
            stage = { deploymentId: request.intent.deploymentId, access: request.intent.access };
        }
        requireValue(request.intent.operation === 'DeployDisabled' || request.intent.operation === 'EnableDeployment', 'BusinessComponentDeploymentIntentMismatch', 'action');
        if (request.intent.operation === 'DeployDisabled' && request.intent.deploymentId)
            stage = { deploymentId: request.intent.deploymentId };
        const binding = resolveCopilotDeploymentBinding(this.host, request.run, signal);
        const call = bindCopilotDeployment(request, resourceId, await this.baseline(request, 'Copilot', resourceId, signal), request.intent.target, stage, binding);
        this.tool(call.toolName, request.run, signal, call.action.contractHash);
        requireValue(!disabledSourceHash || call.action.baselineHash === disabledSourceHash, 'BusinessComponentBaselineChanged', 'source');
        return this.register(call, request);
    }
    async readDeploymentAccess(run, intent, signal) {
        const target = accessTarget(intent);
        exact(intent.access, ['Type', 'Mode', 'Read'], [], 'access');
        requireValue(intent.access.Type === 'DeploymentAccess' && Array.isArray(intent.access.Read), 'CopilotDeploymentAccessUnconfirmed', 'access');
        for (const principal of intent.access.Read)
            exact(principal, ['Kind'], ['ID', 'Ref', 'GroupScope', 'GroupApplication', 'Name'], 'access.Read');
        validatePermissionConfiguration(target, intent.access);
        const response = await this.read('appbuilder_component_permissions_get', { applicationId: intent.target.applicationId,
            component: target.Component, componentId: target.ID }, run, signal);
        let snapshot;
        try {
            snapshot = object(parseMcpBody(response), 'permissions');
        }
        catch {
            requireValue(false, 'CopilotDeploymentAccessUnconfirmed', 'access');
        }
        assertAkAgentSecretFree(snapshot);
        validateComponentPermissionSnapshot(target, snapshot, false);
        exact(snapshot.Configuration, ['Type', 'Mode', 'Read'], [], 'permissions.Configuration');
        return snapshot;
    }
    async verifyAccess(run, intent, signal) {
        const { Configuration: current } = await this.readDeploymentAccess(run, intent, signal);
        requireValue(current.Type === 'DeploymentAccess' && accessMatches(current, intent.access), 'CopilotDeploymentAccessUnconfirmed', 'access');
    }
    async verifyBaseline(context, kind, resourceId, expected, signal) {
        const current = await this.baseline(context, kind, resourceId, signal);
        requireValue(expected === contentHash(readBusinessComponentDetail(context.scope, kind, resourceId, current)), 'BusinessComponentBaselineChanged', 'baseline');
    }
    register(call, request) {
        requireValue(isPreparedScopedBusinessAction(call) && same(call.scope, request.scope) && call.actionKey === request.actionKey
            && call.attempt === request.attempt, 'BusinessComponentNotPrepared', 'action');
        checkScopedBusinessAction(call, request.run, call.requestHash);
        this.prepared.set(call, request);
        return call;
    }
    async submit(call, signal) {
        const request = this.prepared.get(call);
        requireValue(request, 'BusinessComponentNotPrepared', 'action');
        const { run, intent } = request, { action } = call;
        requireValue(action.operation !== 'Deploy' || action.bindingEvidence === undefined, 'BusinessComponentRegisteredContractMismatch', call.toolName);
        requireValue(!await this.store.lookup(call), 'BusinessComponentAlreadyClaimed', 'action');
        await this.authorize(request, intent, signal);
        const toolName = this.tool(call.toolName, run, signal, action.contractHash);
        const permit = await this.host.confirmWrite(toolName, call, signal);
        requireValue(permit && same(permit.run, run) && permit.requestHash === call.requestHash, 'BusinessComponentPermitMismatch', 'action');
        if (action.baselineHash && !(action.operation === 'Publish' && action.saveSource)) {
            const kind = action.operation === 'Deploy' || action.operation === 'ConfigureDeploymentAccess' ? 'Copilot'
                : action.operation === 'Publish' ? action.arguments.kind : action.arguments.componentType;
            await this.verifyBaseline(request, kind, action.resourceId, action.baselineHash, signal);
        }
        if (action.operation === 'ConfigureDeploymentAccess') {
            requireValue(intent.operation === action.operation, 'BusinessComponentDeploymentIntentMismatch', 'intent');
            const before = await this.readDeploymentAccess(run, intent, signal);
            requireValue(digest(before) === action.permissionBaselineHash, 'BusinessComponentBaselineChanged', 'access');
        }
        if (intent.operation === 'EnableDeployment')
            await this.verifyAccess(run, intent, signal);
        await this.sourceRevalidation.get(call)?.(signal);
        this.tool(call.toolName, run, signal, action.contractHash);
        return this.store.dispatch(call, async () => {
            this.tool(call.toolName, run, signal, action.contractHash);
            const response = await permit.invoke(signal);
            this.checkConnection(run, signal);
            return observeScopedBusinessComponentResponse(call, run, call.requestHash, response);
        });
    }
    async reconcileSave(context, call, signal) {
        const { action } = call;
        if (action.operation === 'Deploy') {
            checkScopedBusinessAction(call, context.run, call.requestHash);
            requireValue(same(context.scope, call.scope) && context.actionKey !== call.actionKey, 'BusinessComponentReadbackUnsupported', 'action');
            const { targetApplicationId: applicationId, sourceCopilotId } = action.arguments;
            const target = { applicationId, listSetId: applicationId, appId: action.targetAppId };
            const { run } = await this.authorize(context, { operation: 'ReconcileDeployment', resourceId: action.resourceId,
                target, requestHash: call.requestHash }, signal);
            const current = await this.store.lookup(call);
            requireValue(current, 'BusinessComponentClaimMissing', 'action');
            if (current.status !== 'Unknown' || !('pendingDeploymentId' in current))
                return current;
            const deploymentsResponse = await this.read('appbuilder_copilot_deployments_list', { applicationId, sourceCopilotId }, run, signal);
            const permissionsResponse = await this.read('appbuilder_component_permissions_get', { applicationId, component: 'CopilotDeployment', componentId: int64(current.pendingDeploymentId) }, run, signal);
            const evidence = { deploymentsResponse, permissionsResponse };
            assertJson(evidence);
            return this.store.reconcileDeployment(call, evidence);
        }
        requireValue((action.operation === 'Create' || action.operation === 'Update') && same(context.scope, call.scope)
            && (context.actionKey !== call.actionKey), 'BusinessComponentReadbackUnsupported', 'action');
        const { componentType } = action.arguments;
        checkScopedBusinessAction(call, context.run, call.requestHash);
        await this.authorize(context, { operation: 'ReconcileSave', componentType, resourceId: action.resourceId, requestHash: call.requestHash }, signal);
        const current = await this.store.lookup(call);
        requireValue(current, 'BusinessComponentClaimMissing', 'action');
        if (current.status !== 'Unknown')
            return current;
        let observed;
        try {
            observed = await this.baseline(context, componentType, action.resourceId, signal);
        }
        catch (error) {
            signal?.throwIfAborted();
            if (error instanceof ProtocolError && error.code === 'PermissionDenied')
                throw error;
            return current;
        }
        const detail = readBusinessComponentDetail(context.scope, componentType, action.resourceId, observed);
        const definitionHash = contentHash(detail);
        if (definitionHash !== contentHash(action.arguments.detail))
            return current;
        return this.store.recordReadback(call, { status: 'ReadVerified', resourceId: action.resourceId, definitionHash,
            responseHash: contentHash(parseMcpBody(observed.response)), requestHash: call.requestHash });
    }
    async reconcileDeploymentAccess(context, call, signal) {
        const { action } = call;
        requireValue(action.operation === 'ConfigureDeploymentAccess' && same(context.scope, call.scope)
            && context.actionKey !== call.actionKey, 'BusinessComponentReadbackUnsupported', 'action');
        checkScopedBusinessAction(call, context.run, call.requestHash);
        const { applicationId, componentId, configuration } = action.arguments;
        const intent = { operation: 'ReconcileDeploymentAccess', resourceId: action.resourceId, deploymentId: componentId,
            target: { applicationId, listSetId: applicationId, appId: action.targetAppId }, disabledRequestHash: action.disabledRequestHash,
            access: configuration, requestHash: call.requestHash };
        const request = await this.authorize(context, intent, signal);
        const current = await this.store.lookup(call);
        requireValue(current, 'BusinessComponentClaimMissing', 'action');
        if (current.status !== 'Unknown' && current.status !== 'Applied')
            return current;
        const snapshot = await this.readDeploymentAccess(request.run, intent, signal);
        if (snapshot.Configuration.Type !== 'DeploymentAccess' || !accessMatches(snapshot.Configuration, configuration))
            return current;
        return this.store.recordReadback(call, { status: 'AccessReadVerified', requestHash: call.requestHash, responseHash: digest(snapshot),
            deploymentId: componentId });
    }
}
