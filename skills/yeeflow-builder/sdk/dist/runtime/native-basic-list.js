import { registeredTool } from '../contracts/tool-names.js';
import { basicListCreateReadbackCalls, basicListCreateReadbackResult } from './basic-list-create-readback.js';
import { isAtomicNativeConnection } from './atomic-native-policy.js';
import { isNativeHost } from '../contracts/native-host.js';
import { encodeBasicList, parseMcpBody, validateFormWire } from '../adapters/index.js';
import { prepareBasicList } from '../core/index.js';
import { deepFreeze, exact, object, requireValue, sha256 } from '../contracts/values.js';
import pins from '../contracts/native-basic-list.generated.js';
import execution from '../contracts/basic-list-execution.generated.js';
import { contentHash, fixRequest, interruptedSubmission, parseEnvelope, validateResult } from './protocol.js';
import { decodeNumericReceipt } from './receipts.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, requireListTarget, same } from './step-record.js';
import { basicListPlanHash, ListCoordinator } from './list-coordinator.js';
import { resourceDigest } from './resource-release.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { listCurrentResources } from './list-current-resources.js';
import { requireListCreatePreflight } from './list-create-preflight.js';
const contextPath = 'defaults/datalist/list/fixed-create.json';
/** Explicit Title or server-default Type1 Create; legacy requests remain observable without being resubmitted. */
export class NativeBasicListAdapter {
    identity;
    plan;
    binding;
    constructor(identity, plan) {
        checkIdentity(identity);
        requireValue(isNativeHost(identity.host) && isAtomicNativeConnection(identity)
            && identity.planHash === basicListPlanHash(plan), 'ListPlanBindingMismatch', 'identity/plan');
        this.binding = deepFreeze({ host: identity.host, environment: identity.environment, objectId: 'list.info', operation: 'create',
            toolName: 'appbuilder_list_write', contractHash: sha256(pins.tools.appbuilder_list_write.declarationHash), adapterBinding: execution.adapterBinding });
        this.identity = deepFreeze(structuredClone(identity));
        this.plan = deepFreeze(structuredClone(plan));
    }
    reads(reads) {
        exact(reads, ['contract', 'components'], ['preflight'], 'reads');
        if (reads.preflight !== undefined)
            requireListCreatePreflight(this.plan, reads.preflight);
        const body = object(parseMcpBody(reads.components), 'components');
        requireValue(body.Status === 0 && Array.isArray(body.Data), 'ListScopeUnavailable', 'components');
        requireValue(!body.Data.some(v => {
            const entry = object(v, 'component');
            return entry.ID === this.plan.listId || String(entry.Name).trim().toLowerCase() === this.plan.title.trim().toLowerCase();
        }), 'DedicatedListAlreadyExists', 'components');
    }
    async prepare(store, revision, reads, sources) {
        requireValue(this.plan.titleFieldId || this.plan.systemFieldMode === 'ServerDefault', 'BasicListTitleFieldRequired', 'plan/titleFieldId');
        asJson({ reads, sources });
        const captured = deepFreeze(structuredClone({ reads, sources }));
        this.reads(captured.reads);
        const coordinator = new ListCoordinator(store, this.identity, this.plan), summary = await coordinator.summary();
        requireValue(summary.revision === revision && summary.status === 'Ready' && summary.nextStepKey === 'create-list', 'ListStepPaused', 'create-list');
        requireValue(captured.sources.length === 1 && captured.sources[0].ref.agentType === 'ListAgent', 'SnapshotBindingMismatch', 'sources');
        const target = { applicationId: this.plan.applicationId, listId: this.plan.listId, objectId: this.plan.listId, listType: 1 };
        const context = JSON.stringify({ plan: this.plan, reads: captured.reads });
        const source = captured.sources[0], snapshot = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot);
        await listCurrentResources(source, snapshot);
        const resources = [
            { relativePath: contextPath, content: context, contentHash: resourceDigest(context), kind: 'Default' }
        ];
        const candidate = prepareBasicList(target, this.plan.title, this.plan.description, resources, this.plan.titleFieldId, this.plan.titleFieldOptions);
        const args = encodeBasicList(candidate.input.definition, target);
        validateFormWire(args, pins.createOperation.InputSchema);
        const request = fixRequest({ candidate, binding: this.binding, arguments: args,
            resourceSnapshotHash: contentHash(asJson(captured.sources.map(s => s.ref.snapshotHash))),
            validation: { candidateHash: contentHash(asJson(candidate)), encodedArgumentsHash: contentHash(args), schemaHash: sha256(execution.schemaHash),
                policy: 'ProductChangeScopedCompatibility', checkedPaths: candidate.input.changedPaths } });
        coordinator.requireNativeCreate(request);
        return store.prepareRequest(this.identity, revision, 'create-list', 1, request, captured.sources);
    }
    async fixed(store, revision, action) {
        const run = await store.loadRun(this.identity.runId), root = run.steps[0], attempt = currentAttempt(root), request = attempt.prepared?.request;
        requireValue(same(run.identity, this.identity) && run.revision === revision && request && attempt.attempt === 1, 'MissingFixedRequest', 'create-list');
        if (action)
            requireValue(action.stepKey === 'create-list' && action.attempt === 1 && action.kind === 'Submit'
                && same(action.identity, this.identity) && same(action.binding, this.binding), 'FileActionMismatch', 'action');
        parseEnvelope({ protocolVersion: '1.0', sdkVersion: '0.1.0', context: { requestId: 'list-create', traceId: 'list-create' }, message: 'FixedRequest', payload: request });
        const context = request.candidate.input.resources.filter(r => r.relativePath === contextPath);
        requireValue(context.length === 1, 'ReadPreparationBindingMismatch', 'context');
        const fixed = object(JSON.parse(context[0].content), 'context');
        requireValue(same(fixed.plan, this.plan), 'ListPlanBindingMismatch', 'plan');
        const reads = fixed.reads;
        this.reads(reads);
        const target = requireListTarget(root.definition.target);
        const expected = prepareBasicList(target, this.plan.title, this.plan.description, request.candidate.input.resources, this.plan.titleFieldId, this.plan.titleFieldOptions);
        requireValue(same(expected, request.candidate), 'CodecCandidateMismatch', 'candidate');
        requireValue(same(request.binding, this.binding) && request.candidate.input.objectKind === 'BasicList'
            && same(request.arguments, encodeBasicList(request.candidate.input.definition, target)), 'CodecCandidateMismatch', 'arguments');
        validateFormWire(request.arguments, pins.createOperation.InputSchema);
        return { run, root, attempt, request, preflight: reads.preflight };
    }
    async preflightedDefaultOperations(store, revision) {
        return requireListCreatePreflight(this.plan, (await this.fixed(store, revision)).preflight);
    }
    async restorePrepared(store, revision) { return deepFreeze(structuredClone((await this.fixed(store, revision)).request)); }
    async submitHandoff(store, revision) {
        const fixed = await this.fixed(store, revision);
        new ListCoordinator(store, this.identity, this.plan).requireNativeCreate(fixed.request);
        return store.fileHandoff(this.identity, revision, 'create-list', 1, 'Submit', this.binding, connectionOf(this.identity));
    }
    async dispatchGate(store, revision, action) {
        const fixed = await this.fixed(store, revision, action);
        new ListCoordinator(store, this.identity, this.plan).requireNativeCreate(fixed.request);
        const claim = await store.claimNativeDispatch(this.identity, revision, action);
        return { ...claim, call: { toolName: this.binding.toolName, registeredToolName: registeredTool('appbuilder_list_write'),
                arguments: claim.request.arguments }, authorization: 'human-instruction-at-host', automaticReplay: false };
    }
    async reconcileCreate(store, revision, reads) {
        const captured = reads === undefined ? undefined : structuredClone(reads);
        const { run, attempt, request } = await this.fixed(store, revision);
        const action = attempt.fileAction;
        requireValue(action?.kind === 'Submit' && !run.cancelled, 'ListCreateReadbackUnavailable', 'create-list');
        if (captured === undefined) {
            requireValue(attempt.state === 'WaitingManual' && attempt.result?.status === 'Unknown', 'ListCreateReadbackUnavailable', 'create-list');
            return { status: 'NeedsReads', revision, actionRef: action.actionRef,
                calls: basicListCreateReadbackCalls(this.plan.applicationId, this.plan.listId), automaticReplay: false };
        }
        const result = basicListCreateReadbackResult(request, captured);
        const saved = await store.acceptReceipt(this.identity, revision, { action, outcome: { result, basicListCreateReadback: captured } });
        return { ...await new ListCoordinator(store, this.identity, this.plan).summary(), duplicate: saved.duplicate };
    }
    async acceptResponse(store, revision, action, response) {
        await this.fixed(store, revision, action);
        let result;
        try {
            result = decodeNumericReceipt(parseMcpBody({ ...response, isError: false }), 'List', { success: 0, failed: [] }, { ListId: this.plan.listId, Kind: 'List', ObjectIds: [this.plan.listId] }, response.isError === true);
        }
        catch {
            result = interruptedSubmission('Transport', 'InvalidMcpContent');
        }
        if (response.serverRequestId)
            result = validateResult({ ...result, serverRequestId: response.serverRequestId });
        return store.acceptReceipt(this.identity, revision, { action, outcome: { result } });
    }
}
