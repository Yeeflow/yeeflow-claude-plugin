import { isNativeHost } from '../contracts/native-host.js';
import { requireListTarget } from './step-record.js';
import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { prepareViewLayoutUpdate } from '../core/index.js';
import layoutCarrier from '../contracts/native-form.generated.js';
import { ViewPreparer } from './prepare-view.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { resourceDigest } from './resource-release.js';
import { deepFreeze, exact, int64, object, ProtocolError, requireValue, sha256, text } from '../contracts/values.js';
import { decodeUatMetadata, decodeUatMetadataReadV2, decodeUatLayoutMetadataRead, viewCreateFields, decodeUatView, decodeUatLayoutContext, encodeUatViewCreate, encodeUatViewLayoutUpdate, parseMcpBody, UAT_VIEW_CONTRACT, UAT_VIEW_READ_EXTENSION, validateFormWire } from '../adapters/index.js';
import { contentHash, fixRequest, interruptedSubmission, parseEnvelope, validateReceipt, validateResult } from './protocol.js';
import { decodeNumericReceipt } from './receipts.js';
import { checkBinding } from './registry.js';
import { fixPreparedViewCreate, fixPreparedViewUpdate } from './fix-view-wire.js';
import { asJson, checkConnection, connectionOf, currentAttempt, same } from './step-record.js';
import { VIEW_CREATE_RULES_HASH, viewCreateMetadataHash } from './prepare-view-create.js';
import { UAT_VIEW_REVISION_20261106, usesUatViewRevision20261106, VIEW_CREATE_REVISION_20261106_RULES_HASH } from './uat-view-revision.js';
import { requireListOperation } from './list-operation-contract.js';
const hostLayoutUpdateContextPath = 'defaults/datalist/view/fixed-host-layout-update.json';
/** Thin host-managed MCP mapping. This runtime does not construct business definitions or implement authentication. */
export class UatViewRuntime {
    session;
    writable;
    logger;
    revision20261106;
    completeLayout;
    binding;
    connection;
    mode;
    statusPolicy;
    readStatusPolicies;
    baselines = new WeakSet();
    createContexts = new WeakSet();
    constructor(session, writable, operation, logger, revision20261106 = false, completeLayout = false) {
        this.session = session;
        this.writable = writable;
        this.logger = logger;
        this.revision20261106 = revision20261106;
        this.completeLayout = completeLayout;
        requireValue(typeof session.currentConnection === 'function' && typeof session.resolveOwner === 'function' && typeof session.read === 'function'
            && (!writable || typeof session.confirm === 'function'), 'RequiredHostCapabilityUnavailable', 'host');
        requireValue(['live', 'offline-fixture'].includes(session.mode), 'UntrustedHostEvidence', 'host.mode');
        this.mode = session.mode;
        this.binding = deepFreeze(structuredClone(session.binding));
        this.connection = deepFreeze(structuredClone(session.currentConnection()));
        this.statusPolicy = session.statusPolicy ? deepFreeze(structuredClone(session.statusPolicy)) : undefined;
        this.readStatusPolicies = session.readStatusPolicies ? deepFreeze(structuredClone(session.readStatusPolicies)) : undefined;
        checkConnection(this.connection);
        checkBinding(this.binding);
        requireValue(usesUatViewRevision20261106(this.binding) === revision20261106, 'AdapterRevisionMismatch', 'binding.adapterBinding');
        requireValue(this.connection.environment === 'uat' && isNativeHost(this.connection.host) && this.connection.endpoint === UAT_VIEW_CONTRACT.endpoint
            && this.binding.environment === 'uat' && this.binding.host === this.connection.host && this.binding.objectId === 'list.view' && this.binding.operation === operation
            && this.binding.toolName === 'appbuilder_list_object_write'
            && this.binding.contractHash === UAT_VIEW_CONTRACT.tools.appbuilder_list_object_write.safeContentHash, 'AdapterBindingMismatch', 'binding');
        this.assertSession();
    }
    /** Supply an actual host factory. JSON metadata alone cannot create a session or permit. */
    static async connect(select, logger) {
        requireValue(typeof select === 'function', 'TrustedHostUnavailable', 'host');
        return new UatViewRuntime(await select(), true, 'update', logger);
    }
    /** Explicit read-only factory: no confirmation callback, write handle or synthetic cancel permit is required. */
    static async connectReadOnly(select, logger) {
        requireValue(typeof select === 'function', 'TrustedHostUnavailable', 'host');
        return new UatViewRuntime(await select(), false, 'update', logger);
    }
    /** Create is an explicit separate factory; the retained Update factories still reject a Create binding. */
    static async connectCreate(select, logger) {
        requireValue(typeof select === 'function', 'TrustedHostUnavailable', 'host');
        return new UatViewRuntime(await select(), true, 'create', logger);
    }
    static async connectCreateReadOnly(select, logger) {
        requireValue(typeof select === 'function', 'TrustedHostUnavailable', 'host');
        return new UatViewRuntime(await select(), false, 'create', logger);
    }
    /** Explicit current snapshot factory; does not relax tool descriptor, status or host-permit requirements. */
    static async connectRevision20261106(select, logger) {
        requireValue(typeof select === 'function', 'TrustedHostUnavailable', 'host');
        const session = await select();
        requireValue(session.binding.operation === 'create' || session.binding.operation === 'update', 'ViewModeUnsupported', 'binding.operation');
        return new UatViewRuntime(session, true, session.binding.operation, logger, true);
    }
    static async connectRevision20261106ReadOnly(select, logger) {
        requireValue(typeof select === 'function', 'TrustedHostUnavailable', 'host');
        const session = await select();
        requireValue(session.binding.operation === 'create' || session.binding.operation === 'update', 'ViewModeUnsupported', 'binding.operation');
        return new UatViewRuntime(session, false, session.binding.operation, logger, true);
    }
    /** Independent complete-read mode requires its separately frozen descriptor and host status policy. */
    static async connectCompleteRevision20261106(select, logger) {
        requireValue(typeof select === 'function', 'TrustedHostUnavailable', 'host');
        const session = await select();
        requireValue(session.binding.operation === 'create' || session.binding.operation === 'update', 'ViewModeUnsupported', 'binding.operation');
        return new UatViewRuntime(session, true, session.binding.operation, logger, true, true);
    }
    static async connectCompleteRevision20261106ReadOnly(select, logger) {
        requireValue(typeof select === 'function', 'TrustedHostUnavailable', 'host');
        const session = await select();
        requireValue(session.binding.operation === 'create' || session.binding.operation === 'update', 'ViewModeUnsupported', 'binding.operation');
        return new UatViewRuntime(session, false, session.binding.operation, logger, true, true);
    }
    capabilities() {
        const create = this.binding.operation === 'create';
        const scopedReads = this.readStatusPolicies?.appbuilder_list_metadata_get && (create || this.readStatusPolicies?.appbuilder_list_object_get);
        return { mode: this.mode, authentication: 'host-managed', GetView: create ? 'unsupported' : 'mapped', GetFields: 'metadata-definition-projection',
            contractRevision: this.revision20261106 ? UAT_VIEW_REVISION_20261106.snapshotHash : 'original',
            metadataVersion: this.completeLayout ? 'layout-1.0' : this.revision20261106 ? '2.0' : 'original',
            GetListInfo: this.completeLayout ? 'complete-fields-and-view-context' : 'necessary-metadata-only', WriteView: this.writable ? this.completeLayout ? create ? 'Create/native/full-layout-settings' : 'Update/native/full-layout-settings-row-colors' : create ? 'Create/native/Type0/ListType1/non-default' : 'Update/filter/Type0/ListType1' : 'unsupported', liveVerified: false,
            numericStatus: this.writable && this.statusPolicy ? 'host-provided-policy' : 'unsupported',
            readNumericStatus: scopedReads ? 'tool-scoped-host-policy' : this.mode === 'offline-fixture' && this.statusPolicy ? 'legacy-offline-policy' : 'unsupported',
            confirmation: this.writable ? 'host-permit-closure' : 'unsupported', cancellation: this.writable ? 'host-signal-gate' : 'read-signal-delegated-unverified',
            conditionalWrite: 'unsupported', serverDeduplication: 'unsupported', NoWrite: this.writable ? 'local-pre-dispatch-only' : 'unsupported', Conflict: 'unsupported',
            operationResultQuery: 'absent', automaticReadback: false, automaticReplay: false, publish: 'unsupported', run: 'unverified' };
    }
    assertSession() {
        requireValue(this.session.mode === this.mode, 'HostModeMismatch', 'host.mode');
        requireValue(same(this.connection, this.session.currentConnection()) && same(this.binding, this.session.binding), 'AdapterConnectionMismatch', 'host');
        const statusCodes = (policy) => policy ? { success: policy.success, failed: policy.failed } : null;
        const toolStatusCodes = (policies) => Object.fromEntries(Object.entries(policies ?? {}).map(([name, policy]) => [name, statusCodes(policy)]));
        requireValue(same(statusCodes(this.statusPolicy), statusCodes(this.session.statusPolicy)), 'StatusPolicyMismatch', 'statusPolicy');
        requireValue(same(toolStatusCodes(this.readStatusPolicies), toolStatusCodes(this.session.readStatusPolicies)), 'StatusPolicyMismatch', 'readStatusPolicies');
        const descriptors = this.completeLayout ? { ...UAT_VIEW_CONTRACT.tools, ...UAT_VIEW_READ_EXTENSION.tools } : UAT_VIEW_CONTRACT.tools;
        for (const name of Object.keys(descriptors)) {
            if (!this.writable && name === 'appbuilder_list_object_write')
                continue;
            if (!this.completeLayout && this.binding.operation === 'create' && name === 'appbuilder_list_object_get')
                continue;
            requireValue(this.session.tools.filter(tool => tool.name === name).length === 1, 'HostToolUnavailable', name);
        }
        if (this.completeLayout) {
            requireValue(this.readStatusPolicies?.appbuilder_list_objects_list && this.readStatusPolicies.appbuilder_list_metadata_get && this.readStatusPolicies.appbuilder_list_object_get, 'NumericStatusUnverified', 'completeLayout.readStatusPolicies');
        }
        if (this.statusPolicy)
            this.checkStatusPolicy(this.statusPolicy);
        for (const [name, policy] of Object.entries(this.readStatusPolicies ?? {})) {
            requireValue(name === 'appbuilder_list_object_get' || name === 'appbuilder_list_metadata_get' || this.completeLayout && name === 'appbuilder_list_objects_list', 'StatusPolicyMismatch', 'readStatusPolicies');
            this.checkStatusPolicy(policy);
        }
    }
    checkStatusPolicy(policy) {
        exact(policy, ['contractHash', 'evidenceRef', 'success', 'failed'], [], 'statusPolicy');
        requireValue(typeof policy.evidenceRef === 'string' && policy.evidenceRef.length > 0
            && Number.isSafeInteger(policy.success) && Array.isArray(policy.failed) && policy.failed.every(Number.isSafeInteger)
            && new Set(policy.failed).size === policy.failed.length && !policy.failed.includes(policy.success), 'StatusPolicyMismatch', 'statusPolicy');
    }
    readPolicy(name) {
        return this.readStatusPolicies?.[name] ?? (this.mode === 'offline-fixture' ? this.statusPolicy : undefined);
    }
    context(action) {
        return { requestId: action.operationId, traceId: action.identity.runId, runId: action.identity.runId, planRef: action.identity.planRef,
            stepKey: action.stepKey, attempt: action.attempt, actionRef: action.actionRef, objectKind: 'list.view', operation: action.binding.operation,
            toolName: action.binding.toolName, adapterBinding: action.binding.adapterBinding, contractHash: action.binding.contractHash,
            artifactHash: action.artifactHash, requestHash: action.payloadHash, resourceSnapshotHash: contentHash(asJson(action.snapshots.map(s => s.snapshotHash))) };
    }
    async stage(action, phase, call, toolName) {
        const context = { ...this.context(action), requestId: randomUUID(), parentRequestId: action.operationId, ...(toolName ? { toolName } : {}) };
        const start = performance.now();
        this.logger?.log({ level: 'INFO', event: 'stage.started', component: 'HostMcpAdapter', context, phase });
        try {
            const result = await call();
            this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'HostMcpAdapter', context, phase, status: 'Returned', durationMs: performance.now() - start,
                observationSource: toolName ? 'host-reported' : 'runtime-direct', ...(toolName ? { counters: { mcpCalls: 1 } } : {}) });
            return result;
        }
        catch (error) {
            this.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'HostMcpAdapter', context, phase, status: 'Failed', durationMs: performance.now() - start,
                errorCode: error instanceof ProtocolError ? error.code : 'HostCallFailed', retryDisposition: 'manual', details: { invalidPaths: error instanceof ProtocolError ? [error.path] : [] } });
            throw error;
        }
    }
    call(action, toolName, args) {
        this.assertSession();
        requireValue(same(connectionOf(action.identity), this.connection), 'AdapterConnectionMismatch', 'action.identity');
        return deepFreeze({ toolName, arguments: structuredClone(args), association: asJson(structuredClone(action)) });
    }
    async readCall(action, name, args, signal) {
        signal?.throwIfAborted();
        const call = this.call(action, name, args);
        return this.stage(action, 'read', async () => {
            const response = await this.session.read(call, signal);
            this.assertSession();
            signal?.throwIfAborted();
            return parseMcpBody(response);
        }, name);
    }
    readData(value, tool) {
        const body = exact(value, ['Status', 'Data'], ['Message', 'TotalCount'], 'response');
        const policy = this.readPolicy(tool);
        requireValue(policy, 'NumericStatusUnverified', tool);
        requireValue(body.Status === policy.success && body.Data !== null, 'ReadUnavailable', 'Status/Data');
        return body.Data;
    }
    metadata(value, target, owner) {
        if (!this.revision20261106) {
            requireValue(owner.listType === 1, 'ViewOwnerMismatch', 'owner');
            return decodeUatMetadata(value, target, { ...owner, listType: 1 });
        }
        const metadata = this.completeLayout
            ? decodeUatLayoutMetadataRead(value, { ...target, listType: owner.listType }) : decodeUatMetadataReadV2(value, target);
        requireValue(same(metadata.owner, owner), 'MetadataOwnerMismatch', 'owner');
        return deepFreeze({ ...metadata, fields: metadata.updateFields, listSetId: metadata.owner.listSetId });
    }
    async read(store, identity, revision, stepKey, attempt, sources, signal) {
        requireValue(this.binding.operation === 'update', 'ViewModeUnsupported', 'read');
        this.assertSession();
        requireValue(this.readPolicy('appbuilder_list_object_get') && this.readPolicy('appbuilder_list_metadata_get'), 'NumericStatusUnverified', 'readStatusPolicies');
        signal?.throwIfAborted();
        const readBinding = { ...this.binding, operation: 'read', toolName: 'appbuilder_list_object_get', contractHash: sha256(UAT_VIEW_CONTRACT.tools.appbuilder_list_object_get.safeContentHash) };
        const read = this.completeLayout ? store.readCompleteViewHandoff : store.readHandoff;
        const { action, payload } = await read.call(store, identity, revision, stepKey, attempt, readBinding, this.connection, sources);
        const owner = await this.session.resolveOwner(requireListTarget(action.target), asJson(action), signal);
        this.assertSession();
        exact(owner, ['applicationId', 'listId', 'listSetId', 'listType', 'scope'], [], 'owner');
        requireValue(owner.applicationId === requireListTarget(action.target).applicationId && owner.listId === requireListTarget(action.target).listId
            && owner.listType === (this.completeLayout ? requireListTarget(action.target).listType : 1) && owner.scope === 'Application', 'ViewOwnerMismatch', 'owner');
        int64(owner.applicationId);
        int64(owner.listId);
        text(owner.listSetId, 'listSetId');
        const contract = await this.readCall(action, 'appbuilder_list_contract', { target: 'View', mode: 'Update' }, signal);
        requireListOperation(contract, 'View', 'Update');
        const metadataBody = await this.readCall(action, 'appbuilder_list_metadata_get', { applicationId: requireListTarget(action.target).applicationId, listId: requireListTarget(action.target).listId }, signal);
        const metadata = await this.stage(action, 'validate', () => this.metadata(this.readData(metadataBody, 'appbuilder_list_metadata_get'), requireListTarget(action.target), owner));
        const data = object(this.readData(await this.readCall(action, 'appbuilder_list_object_get', payload, signal), 'appbuilder_list_object_get'), 'Data');
        // No unrelated member is inspected or loaded as an input; unexpected non-null bodies invalidate the exact object boundary.
        for (const key of Object.keys(data))
            requireValue(key === 'Layout' || ['Notification', 'WorkflowBundle', 'PublicForm'].includes(key) && data[key] === null, 'UnexpectedObjectBody', 'Data/' + key);
        const decoded = await this.stage(action, 'validate', () => decodeUatView(data.Layout, requireListTarget(action.target)));
        const layoutContext = this.completeLayout ? await this.readLayoutContext(action, metadata, decoded, signal) : undefined;
        const result = deepFreeze({ action, decoded, owner: structuredClone(owner), metadata, ...(layoutContext ? { layoutContext } : {}) });
        this.baselines.add(result);
        return result;
    }
    async readCreate(store, identity, revision, stepKey, attempt, sources, expectedListSetId, signal) {
        this.assertSession();
        requireValue(this.binding.operation === 'create', 'ViewModeUnsupported', 'readCreate');
        text(expectedListSetId, 'expectedListSetId');
        requireValue(this.readPolicy('appbuilder_list_metadata_get'), 'NumericStatusUnverified', 'metadata_get');
        signal?.throwIfAborted();
        // Reuse the frozen T02 View/Create contract action. Kind=Read cannot be submitted; metadata is a necessary associated subcall.
        const readBinding = { ...this.binding, toolName: 'appbuilder_list_contract', contractHash: sha256(UAT_VIEW_CONTRACT.tools.appbuilder_list_contract.safeContentHash) };
        const read = this.completeLayout ? store.readCompleteViewHandoff : store.readCreateHandoff;
        const { action, payload } = await read.call(store, identity, revision, stepKey, attempt, readBinding, this.connection, sources);
        const owner = await this.session.resolveOwner(requireListTarget(action.target), asJson(action), signal);
        this.assertSession();
        exact(owner, ['applicationId', 'listId', 'listSetId', 'listType', 'scope'], [], 'owner');
        requireValue(owner.applicationId === requireListTarget(action.target).applicationId && owner.listId === requireListTarget(action.target).listId
            && owner.listType === (this.completeLayout ? requireListTarget(action.target).listType : 1) && owner.scope === 'Application'
            && owner.listSetId === expectedListSetId, 'ViewOwnerMismatch', 'owner');
        int64(owner.applicationId);
        int64(owner.listId);
        text(owner.listSetId, 'listSetId');
        const contract = await this.readCall(action, 'appbuilder_list_contract', payload, signal);
        requireListOperation(contract, 'View', 'Create');
        const body = await this.readCall(action, 'appbuilder_list_metadata_get', { applicationId: requireListTarget(action.target).applicationId, listId: requireListTarget(action.target).listId }, signal);
        const metadata = await this.stage(action, 'validate', () => this.metadata(this.readData(body, 'appbuilder_list_metadata_get'), requireListTarget(action.target), owner));
        const fields = { listId: requireListTarget(action.target).listId, values: 'version' in metadata ? viewCreateFields(metadata) : metadata.fields.map((f, i) => {
                const source = metadata.definitions[i].Definition;
                return { ...f, fieldId: source.FieldID, displayName: text(source.DisplayName, 'Fields.DisplayName') };
            }) };
        const layoutContext = this.completeLayout ? await this.readLayoutContext(action, metadata, undefined, signal) : undefined;
        const metadataEvidence = { source: 'McpRead', complete: true, contentHash: viewCreateMetadataHash({ owner, fields,
                ...(layoutContext ? { layout: { type: 0, settings: {}, context: layoutContext } } : {}) }) };
        const result = deepFreeze({ action, owner: structuredClone(owner), metadata, fields, metadataEvidence, readActionHash: contentHash(asJson(action)), ...(layoutContext ? { layoutContext } : {}) });
        this.createContexts.add(result);
        return result;
    }
    async readLayoutContext(action, metadata, primary, signal) {
        const target = requireListTarget(action.target), body = await this.readCall(action, 'appbuilder_list_objects_list', { applicationId: target.applicationId, listId: target.listId }, signal);
        const index = object(this.readData(body, 'appbuilder_list_objects_list'), 'objects.Data');
        requireValue(Array.isArray(index.Items), 'IncompleteViewIndex', 'Items');
        const ids = index.Items.filter(value => object(value, 'object').Kind === 'View').map(value => int64(object(value, 'View').ObjectID));
        requireValue(new Set(ids).size === ids.length && (!primary || ids.includes(target.objectId)), 'IncompleteViewIndex', 'ObjectID');
        const layouts = primary ? [primary] : [];
        for (const objectId of ids.filter(id => id !== primary?.target.objectId)) {
            const data = object(this.readData(await this.readCall(action, 'appbuilder_list_object_get', { applicationId: target.applicationId, listId: target.listId, kind: 'View', objectId }, signal), 'appbuilder_list_object_get'), 'Data');
            for (const key of Object.keys(data))
                requireValue(key === 'Layout' || ['Notification', 'WorkflowBundle', 'PublicForm'].includes(key) && data[key] === null, 'UnexpectedObjectBody', 'Data/' + key);
            layouts.push(decodeUatView(data.Layout, { ...target, objectId }));
        }
        return deepFreeze(decodeUatLayoutContext(target, metadata.definitions, index, layouts));
    }
    async prepareLayoutUpdate(store, identity, revision, stepKey, attempt, inputValue, baseline, sourcesValue, signal) {
        this.assertSession();
        requireValue(this.writable && this.completeLayout && this.binding.operation === 'update', 'ViewModeUnsupported', 'prepareLayoutUpdate');
        asJson({ inputValue, sourcesValue, identity });
        const input = deepFreeze(structuredClone(inputValue)), sources = deepFreeze(structuredClone(sourcesValue)), fixedIdentity = deepFreeze(structuredClone(identity));
        requireValue(this.baselines.has(baseline) && baseline.layoutContext && !baseline.metadata.readOnly
            && same(input.target, requireListTarget(baseline.action.target)) && same(input.baseline, baseline.decoded.definition) && same(input.context, baseline.layoutContext)
            && same(input.baselineEvidence, { source: 'McpRead', complete: true, contentHash: contentHash(asJson(baseline.decoded.definition)) })
            && same(fixedIdentity, baseline.action.identity) && baseline.action.stepKey === stepKey && baseline.action.attempt === attempt
            && same(sources.map(source => source.ref), baseline.action.snapshots), 'UntrustedViewBaseline', 'baseline');
        const run = await store.loadRun(fixedIdentity.runId), step = run.steps.find(step => step.definition.stepKey === stepKey);
        requireValue(same(run.identity, fixedIdentity) && run.revision === revision && !run.cancelled && step && currentAttempt(step).attempt === attempt
            && currentAttempt(step).state === 'Pending' && same(currentAttempt(step).readAction, baseline.action), 'ReadPreparationBindingMismatch', 'baseline.action');
        const selected = sources.filter(source => source.ref.agentType === 'ListLayoutAgent');
        requireValue(selected.length === 1, 'SnapshotBindingMismatch', 'sources');
        const source = selected[0], snapshot = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot);
        const prepared = await new ViewPreparer({ viewSnapshot: snapshot, context: this.context(baseline.action), ...(this.logger ? { logger: this.logger } : {}) }).prepareLayoutUpdate(input, signal);
        const content = JSON.stringify({ input, decoded: baseline.decoded, action: baseline.action });
        const candidate = { ...prepared.candidate, input: { ...prepared.candidate.input, resources: [...prepared.resources,
                    { relativePath: hostLayoutUpdateContextPath, content, contentHash: resourceDigest(content), kind: 'Default' }] } };
        const args = { applicationId: input.target.applicationId, listId: input.target.listId, kind: 'View', input: { Mode: 'Update', ObjectId: input.target.objectId,
                Definition: { Layout: encodeUatViewLayoutUpdate(baseline.decoded, candidate.input.definition) } } };
        validateFormWire(args, layoutCarrier.formOperation.InputSchema);
        const request = fixRequest({ candidate, binding: this.binding, arguments: args, resourceSnapshotHash: contentHash(asJson(sources.map(source => source.ref.snapshotHash))),
            validation: { candidateHash: contentHash(asJson(candidate)), encodedArgumentsHash: contentHash(asJson(args)), schemaHash: contentHash(asJson(layoutCarrier.formOperation.InputSchema)),
                policy: 'ProductChangeScopedCompatibility', checkedPaths: candidate.input.changedPaths } });
        this.assertSession();
        return store.prepareRequest(fixedIdentity, revision, stepKey, attempt, request, sources, signal);
    }
    async restoreLayoutUpdate(store, identity, revision, stepKey, attempt, signal) {
        requireValue(this.completeLayout && this.binding.operation === 'update', 'ViewModeUnsupported', 'restoreLayoutUpdate');
        const request = await store.restoreFixedRequest(identity, revision, stepKey, attempt, signal);
        const run = await store.loadRun(identity.runId), step = run.steps.find(step => step.definition.stepKey === stepKey);
        requireValue(run.revision === revision && step && same(currentAttempt(step).prepared?.request, request), 'MissingFixedRequest', 'request');
        this.checkStoredRequest(request, requireListTarget(step.definition.target), currentAttempt(step).readAction);
        return request;
    }
    encodeCreate(view, context, input) {
        try {
            requireValue(this.writable, 'ReadOnlyHostAdapter', 'encodeCreate');
            this.assertSession();
            requireValue(this.binding.operation === 'create' && this.createContexts.has(context) && !context.metadata.readOnly
                && same(input.target, requireListTarget(context.action.target)) && same(input.owner, context.owner) && same(input.fields, context.fields)
                && same(input.metadataEvidence, context.metadataEvidence) && input.readActionHash === context.readActionHash
                && (!this.completeLayout || same(input.layout?.context, context.layoutContext)), 'UntrustedCreateMetadata', 'context');
            const request = fixPreparedViewCreate(view, input, this.binding, context.action.snapshots.map(s => s.snapshotHash), this.revision20261106 ? VIEW_CREATE_REVISION_20261106_RULES_HASH : VIEW_CREATE_RULES_HASH);
            this.logger?.log({ level: 'DEBUG', event: 'stage.finished', component: 'HostMcpAdapter', context: { ...this.context(context.action), artifactHash: view.artifactHash, requestHash: request.requestHash },
                phase: 'validate', status: 'CodecValidated', details: { parameterKeys: ['applicationId', 'listId', 'kind', 'input.Mode', 'input.ObjectId', 'input.Definition.Layout'], automaticReadback: false, automaticReplay: false } });
            return request;
        }
        catch (error) {
            this.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'HostMcpAdapter', ...(this.createContexts.has(context) ? { context: this.context(context.action) } : {}), phase: 'validate', status: 'Failed',
                errorCode: error instanceof ProtocolError ? error.code : 'ViewCreateCodecFailed', retryDisposition: 'none', details: { invalidPaths: error instanceof ProtocolError ? [error.path] : [] } });
            throw error;
        }
    }
    encode(view, baseline) {
        try {
            return this.encodeChecked(view, baseline);
        }
        catch (error) {
            this.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'HostMcpAdapter', ...(this.baselines.has(baseline) ? { context: this.context(baseline.action) } : {}), phase: 'validate', status: 'Failed',
                errorCode: error instanceof ProtocolError ? error.code : 'ViewCodecFailed', retryDisposition: 'none', details: { invalidPaths: error instanceof ProtocolError ? [error.path] : [] } });
            throw error;
        }
    }
    encodeChecked(view, baseline) {
        requireValue(this.writable, 'ReadOnlyHostAdapter', 'encode');
        requireValue(this.binding.operation === 'update', 'ViewModeUnsupported', 'encode');
        this.assertSession();
        requireValue(this.baselines.has(baseline) && !baseline.metadata.readOnly && same(requireListTarget(view.candidate.input.target), requireListTarget(baseline.decoded.target))
            && same(view.candidate.input.baseline, baseline.decoded.definition) && view.candidate.baselineEvidence?.source === 'McpRead'
            && same(view.resourceSnapshotHashes, baseline.action.snapshots.map(s => s.snapshotHash)), 'UntrustedViewBaseline', 'baseline');
        requireValue(view.candidate.input.objectKind === 'View' && view.candidate.input.operation === 'Update', 'ViewModeUnsupported', 'operation');
        const request = fixPreparedViewUpdate(view, baseline.decoded, this.binding);
        this.logger?.log({ level: 'DEBUG', event: 'stage.finished', component: 'HostMcpAdapter', context: this.context(baseline.action), phase: 'validate', status: 'CodecValidated',
            details: { parameterKeys: ['applicationId', 'listId', 'kind', 'input.Mode', 'input.ObjectId', 'input.Definition.Layout'], preservedCount: Object.keys(object(baseline.decoded.wire, 'wire')).length - 1,
                invalidPaths: view.diffPaths, automaticReadback: false, automaticReplay: false } });
        return request;
    }
    checkRequest(request, target) {
        parseEnvelope({ protocolVersion: '1.0', sdkVersion: '0.1.0', context: { requestId: 'codec', traceId: 'codec' }, message: 'FixedRequest', payload: request });
        requireValue(same(request.binding, this.binding) && same(request.candidate.input.target, target) && request.candidate.input.objectKind === 'View'
            && request.candidate.input.operation.toLowerCase() === this.binding.operation, 'AdapterBindingMismatch', 'request');
        if (this.binding.operation === 'create') {
            requireValue(same(request.arguments, { applicationId: target.applicationId, listId: target.listId, kind: 'View', input: { Mode: 'Create', ObjectId: target.objectId,
                    Definition: { Layout: encodeUatViewCreate(request.candidate.input.definition, target, this.completeLayout ? request.candidate.input.definition.IsDefault : false) } } }), 'CodecCandidateMismatch', 'Create');
            return;
        }
        const args = object(request.arguments, 'arguments'), input = object(args.input, 'input'), definition = exact(input.Definition, ['Layout'], [], 'Definition');
        const decoded = decodeUatView(definition.Layout, target);
        requireValue(same(decoded.definition, request.candidate.input.definition), 'CodecCandidateMismatch', 'Definition.Layout');
    }
    checkStoredRequest(request, target, action) {
        this.checkRequest(request, target);
        const contexts = request.candidate.input.resources.filter(resource => resource.relativePath === hostLayoutUpdateContextPath);
        if (!contexts.length)
            return;
        requireValue(this.completeLayout && this.binding.operation === 'update' && contexts.length === 1, 'AdapterBindingMismatch', 'layoutUpdate');
        const captured = object(JSON.parse(contexts[0].content), 'context'), input = captured.input, decoded = captured.decoded;
        requireValue(same(captured.action, action) && same(input.target, target) && same(input.baseline, decoded.definition), 'ReadPreparationBindingMismatch', 'context');
        const rebuilt = prepareViewLayoutUpdate(input, request.candidate.input.resources);
        requireValue(same(rebuilt.input.definition, request.candidate.input.definition) && same(rebuilt.input.baseline, request.candidate.input.baseline)
            && same(rebuilt.input.changedPaths, request.candidate.input.changedPaths) && same(rebuilt.input.references, request.candidate.input.references), 'CodecCandidateMismatch', 'definition');
        const wire = object(object(object(request.arguments, 'arguments').input, 'input').Definition, 'Definition').Layout;
        requireValue(same(wire, encodeUatViewLayoutUpdate(decoded, rebuilt.input.definition)), 'CodecCandidateMismatch', 'Layout');
    }
    /** The only write entry: durable Store action first. No public raw dispatch/submit method bypasses this barrier. */
    async submitStored(store, identity, revision, stepKey, attempt, signal) {
        requireValue(this.writable, 'ReadOnlyHostAdapter', 'submit');
        this.assertSession();
        if (this.binding.operation === 'create')
            requireValue(this.statusPolicy, 'NumericStatusUnverified', 'Create.statusPolicy');
        const run = await store.loadRun(identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(step && (currentAttempt(step).prepared?.kind === 'PreparedView' || this.completeLayout && currentAttempt(step).prepared?.kind === 'FixedRequest') && currentAttempt(step).prepared?.request, 'MissingFixedRequest', 'request');
        if (currentAttempt(step).prepared?.kind === 'FixedRequest')
            requireValue(currentAttempt(step).prepared.request.candidate.input.resources.some(resource => resource.relativePath === hostLayoutUpdateContextPath), 'MissingFixedRequest', 'layoutUpdate');
        this.checkStoredRequest(currentAttempt(step).prepared.request, requireListTarget(step.definition.target), currentAttempt(step).readAction);
        if (signal?.aborted)
            return { run: await store.cancelRun(identity, revision), duplicate: false };
        const handoff = await store.fileHandoff(identity, revision, stepKey, attempt, 'Submit', this.binding, this.connection);
        const request = handoff.payload, action = handoff.action;
        let invoked = false, outcome;
        try {
            const call = this.call(action, this.binding.toolName, request.arguments);
            signal?.throwIfAborted();
            const permit = await this.stage(action, 'handoff', () => this.session.confirm(call, request, contentHash(asJson(action)), signal));
            this.assertSession();
            signal?.throwIfAborted();
            requireValue(permit.actionHash === contentHash(asJson(action)) && permit.requestHash === request.requestHash && same(permit.connection, this.connection)
                && typeof permit.invoke === 'function' && typeof permit.cancel === 'function', 'HostPermitMismatch', 'permit');
            const gate = await store.loadRun(identity.runId), gateStep = gate.steps.find(s => s.definition.stepKey === stepKey);
            requireValue(!gate.cancelled && gateStep && currentAttempt(gateStep).state === 'Submitting' && same(currentAttempt(gateStep).fileAction, action), 'HostDispatchGateClosed', 'action');
            signal?.throwIfAborted();
            this.assertSession();
            invoked = true;
            const cancel = () => {
                void Promise.resolve().then(() => permit.cancel()).catch(() => {
                    this.logger?.log({ level: 'WARN', event: 'runtime.error', component: 'HostMcpAdapter', context: this.context(action), phase: 'handoff',
                        errorCode: 'HostCancellationUnconfirmed', retryDisposition: 'manual' });
                });
            };
            signal?.addEventListener('abort', cancel, { once: true });
            let response;
            try {
                response = await this.stage(action, 'save', () => permit.invoke(signal), this.binding.toolName);
            }
            finally {
                signal?.removeEventListener('abort', cancel);
            }
            outcome = { result: await this.stage(action, 'receipt', () => this.decodeReceipt(response, requireListTarget(action.target))) };
            try {
                this.assertSession();
            }
            catch {
                const result = interruptedSubmission('Transport', 'ConnectionChangedInFlight');
                outcome = { result: validateResult({ ...result, ...(outcome.result.actualStatus === undefined ? {} : { actualStatus: outcome.result.actualStatus }),
                        partialReceipts: [...outcome.result.partialReceipts, ...(outcome.result.receipt ? [outcome.result.receipt] : [])] }) };
            }
        }
        catch (error) {
            const code = signal?.aborted ? (invoked ? 'CancelledInFlight' : 'CancelledBeforeDispatch') : error instanceof ProtocolError ? error.code : 'HostCallFailed';
            outcome = invoked ? { result: interruptedSubmission(signal?.aborted ? 'User' : 'Transport', code) }
                : { result: validateResult({ status: signal?.aborted ? 'Cancelled' : 'Failed', partialReceipts: [], error: { code, paths: [], source: 'Host', disposition: 'none' } }),
                    noWrite: { source: 'Adapter', operationId: action.operationId, code } };
        }
        const receipt = { action, outcome };
        this.logger?.log({ level: outcome.result.status === 'Unknown' ? 'WARN' : 'INFO', event: 'stage.finished', component: 'HostMcpAdapter', context: this.context(action), phase: 'receipt',
            status: outcome.result.status, ...(outcome.result.error ? { errorCode: outcome.result.error.code, retryDisposition: outcome.result.error.disposition } : {}),
            ...(outcome.result.serverRequestId ? { serverRequestId: outcome.result.serverRequestId } : {}), details: { automaticReadback: false, automaticReplay: false, idSource: 'receipt' } });
        // Cancellation blocks remaining work while still retaining a real receipt from the original call.
        let saved = await store.loadRun(identity.runId), cancellation;
        if (signal?.aborted) {
            try {
                saved = await store.cancelRun(identity, saved.revision);
                cancellation = 'confirmed';
            }
            catch {
                saved = await store.loadRun(identity.runId);
                cancellation = 'unconfirmed';
            }
        }
        const accepted = await store.acceptReceipt(identity, saved.revision, receipt);
        return { ...accepted, ...(cancellation ? { cancellation } : {}) };
    }
    decodeReceipt(response, target) {
        let body;
        try {
            body = parseMcpBody({ ...response, isError: false });
        }
        catch {
            return validateResult({ ...interruptedSubmission('Transport', 'InvalidMcpContent'), ...(response.serverRequestId ? { serverRequestId: response.serverRequestId } : {}) });
        }
        const policy = this.statusPolicy;
        const result = decodeNumericReceipt(body, 'List', policy, { ListId: target.listId, Kind: 'View', ObjectIds: [target.objectId] }, response.isError !== undefined && response.isError !== false);
        const partialReceipts = [...result.partialReceipts];
        // A valid identity observation survives a failed/incomplete outer envelope, without upgrading it to success.
        if (result.status !== 'Succeeded') {
            try {
                const raw = object(body, 'response').Receipt;
                const observed = { ...object(raw, 'Receipt'), kind: 'McpList' };
                validateReceipt(observed);
                const r = observed;
                requireValue(r.ListId === target.listId && r.Kind === 'View' && r.ObjectIds.length === 1 && r.ObjectIds[0] === target.objectId, 'ReceiptTargetMismatch', 'Receipt');
                partialReceipts.push(r);
            }
            catch { /* Wrong IDs or invalid receipt shape are not evidence for this action. */ }
        }
        return validateResult({ ...result, partialReceipts, ...(response.serverRequestId ? { serverRequestId: response.serverRequestId } : {}) });
    }
    /** Late delivery is host supplied and merges the original durable action. It never invokes any MCP tool. */
    async receiveStored(store, identity, revision, action, receive) {
        requireValue(this.writable, 'ReadOnlyHostAdapter', 'receive');
        this.assertSession();
        requireValue(typeof receive === 'function', 'TrustedHostUnavailable', 'receive');
        const run = await store.loadRun(identity.runId), step = run.steps.find(s => s.definition.stepKey === action.stepKey);
        requireValue(same(run.identity, identity) && step && currentAttempt(step).fileAction && same(currentAttempt(step).fileAction, action) && action.kind === 'Submit' && same(action.binding, this.binding)
            && same(connectionOf(action.identity), this.connection) && currentAttempt(step).prepared?.request, 'FileActionMismatch', 'action');
        this.checkStoredRequest(currentAttempt(step).prepared.request, requireListTarget(action.target), currentAttempt(step).readAction);
        const response = await receive();
        this.assertSession();
        return store.acceptReceipt(identity, revision, { action, outcome: { result: this.decodeReceipt(response, requireListTarget(action.target)) } });
    }
}
