import { registeredTool } from '../contracts/tool-names.js';
import { isAtomicNativeConnection } from './atomic-native-policy.js';
import { productionListObjectWriteHash, productionViewToolHashes } from '../contracts/production-atomic-create.generated.js';
import { isNativeHost } from '../contracts/native-host.js';
import { requireListTarget } from './step-record.js';
import { buildViewCreate, buildViewFilter, checkViewCreateInput, checkViewPrepareInput, compileViewFilterSchema, finishViewCreate, finishViewFilter, validateViewFilter, prepareListViewColumns, prepareViewLayoutUpdate, withNativeFilterDateSource, encodeNativeViewFilterDateRights } from '../core/index.js';
import { deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import native, { nativeViewReadTools } from '../contracts/native-view.generated.js';
import layoutCarrier from '../contracts/native-form.generated.js';
import { requireListOperation } from './list-operation-contract.js';
import { decodeUatMetadataReadV2, decodeUatLayoutMetadataRead, viewCreateFields, decodeUatView, decodeUatLayoutContext, encodeUatViewColumns, encodeUatViewLayoutUpdate, parseMcpBody, validateFormWire } from '../adapters/index.js';
import { contentHash, fixRequest, parseEnvelope, validateReceipt, validateResult, interruptedSubmission } from './protocol.js';
import { decodeNumericReceipt } from './receipts.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, same } from './step-record.js';
import { UAT_VIEW_REVISION_20261106, VIEW_CREATE_REVISION_20261106_RULES_HASH } from './uat-view-revision.js';
import { ViewCreatePreparer, viewCreateMetadataHash } from './prepare-view-create.js';
import { fixPreparedViewCreate, fixPreparedViewUpdate } from './fix-view-wire.js';
import { basicListPlanHash, ListCoordinator } from './list-coordinator.js';
import { resourceDigest } from './resource-release.js';
import { ViewPreparer } from './prepare-view.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { listCurrentResources } from './list-current-resources.js';
import { nativeLayoutResources } from '../contracts/layout.js';
import { captureNativeDateContext } from './native-date-context.js';
import { restoreViewNativeDateContext, viewRawFilterBaselinePath, viewRawFilterOutputPath } from './view-date-context.js';
import { assertStandardListDefaultRequest, planStandardListDefaults, resolveStandardListDefaultFields, STANDARD_LIST_DEFAULT_VIEW_URL } from './standard-list-defaults.js';
export const NATIVE_VIEW_CONTRACT = deepFreeze(native);
/** @deprecated Use NATIVE_VIEW_CONTRACT. */
export const CODEX_NATIVE_VIEW_CONTRACT = NATIVE_VIEW_CONTRACT;
const nativeViewTools = { ...native.tools, ...nativeViewReadTools };
const listColumnsContextPath = 'defaults/datalist/view/fixed-list-columns.json';
const layoutUpdateContextPath = 'defaults/datalist/view/fixed-layout-update.json';
const layoutCreateContextPath = 'defaults/datalist/view/fixed-layout-create.json';
const filterUpdateContextPath = 'defaults/datalist/view/fixed-filter-update.json';
const isDefaultListViewCreate = (step) => step.stepKey === 'default-view' && step.objectKind === 'View'
    && step.operation === 'Create' && step.identitySource?.kind === 'McpNecessaryIdentityRead' && step.target.listType === 1;
async function currentViewSources(sources) {
    requireValue(sources.length > 0 && sources.every(source => same(source.ref.release, sources[0].ref.release)), 'SnapshotBindingMismatch', 'sources');
    const restored = await Promise.all(sources.map(async (source) => {
        const snapshot = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot);
        const current = await listCurrentResources(source, snapshot);
        return { snapshot, current };
    }));
    return { snapshots: restored.map(entry => entry.snapshot), currentResources: new Map(restored.map(entry => [entry.snapshot.ref.snapshotHash, entry.current])) };
}
/** Native tools are invoked by the host, using its existing authenticated connection and human instruction.
 * This local adapter emits validated handoffs; neither input files nor dispatch claims grant authority.
 * There is no SDK permit, credential API, network call, rollback, polling or replay here.
 */
export class NativeViewAdapter {
    identity;
    operation;
    logger;
    trustedNativeDateHostService;
    binding;
    constructor(identity, operation, logger, trustedNativeDateHostService) {
        this.identity = identity;
        this.operation = operation;
        this.logger = logger;
        this.trustedNativeDateHostService = trustedNativeDateHostService;
        checkIdentity(identity);
        requireValue(isNativeHost(identity.host) && isAtomicNativeConnection(identity)
            && ['create', 'update'].includes(operation), 'AdapterBindingMismatch', 'native');
        this.identity = deepFreeze(structuredClone(identity));
        this.binding = deepFreeze({ environment: identity.environment, host: identity.host, objectId: 'list.view', operation, toolName: 'appbuilder_list_object_write',
            contractHash: sha256(identity.environment === 'production' ? productionListObjectWriteHash : native.tools.appbuilder_list_object_write.declarationHash), adapterBinding: native.adapterBinding });
    }
    capabilities() {
        return { execution: 'native-host-handoff', authentication: 'host-managed', authorization: 'human-instruction-at-host',
            statusSuccess: 0, unclassifiedStatus: 'Unknown', descriptorProvenance: native.descriptorProvenance,
            cancellation: 'stop-current-task', rollback: false, remoteCancel: false, automaticReplay: false, automaticReadback: false,
            serverNoWrite: false, Conflict: false, liveExecution: 'host-observed-only' };
    }
    route(action, name, args) {
        return deepFreeze({ action, toolName: name, registeredToolName: registeredTool(name),
            declarationHash: this.toolHash(name), arguments: asJson(args) });
    }
    toolHash(name) {
        return this.identity.environment === 'production' ? productionViewToolHashes[name] : nativeViewTools[name].declarationHash;
    }
    async readHandoff(store, revision, stepKey, attempt, sources, completeLayout = false) {
        return this.viewReadHandoff(store, revision, stepKey, attempt, sources, completeLayout, completeLayout);
    }
    /** Complete Filter Update needs its original two snapshots and own body, without a neighboring layout read. */
    async readFilterHandoff(store, revision, stepKey, attempt, sources) {
        requireValue(this.operation === 'update', 'ViewModeUnsupported', 'readFilterHandoff');
        return this.viewReadHandoff(store, revision, stepKey, attempt, sources, true, false);
    }
    async viewReadHandoff(store, revision, stepKey, attempt, sources, complete, layoutIndex) {
        const create = this.operation === 'create', name = create ? 'appbuilder_list_contract' : 'appbuilder_list_object_get';
        const binding = { ...this.binding, operation: create ? 'create' : 'read', toolName: name, contractHash: sha256(this.toolHash(name)) };
        const read = complete ? store.readCompleteViewHandoff : create ? store.readCreateHandoff : store.readHandoff;
        const handoff = await read.call(store, this.identity, revision, stepKey, attempt, binding, connectionOf(this.identity), sources);
        const calls = [this.route(handoff.action, 'appbuilder_list_contract', { target: 'View', mode: create ? 'Create' : 'Update' }),
            this.route(handoff.action, 'appbuilder_list_metadata_get', { applicationId: requireListTarget(handoff.action.target).applicationId, listId: requireListTarget(handoff.action.target).listId })];
        if (!create)
            calls.push(this.route(handoff.action, 'appbuilder_list_object_get', handoff.payload));
        if (layoutIndex)
            calls.push(this.route(handoff.action, 'appbuilder_list_objects_list', { applicationId: requireListTarget(handoff.action.target).applicationId, listId: requireListTarget(handoff.action.target).listId }));
        return { ...handoff, calls, dispatch: 'native-host-read-only' };
    }
    async decodeReads(store, revision, reads) {
        return (await this.decodeReadsForStep(store, revision, reads)).context;
    }
    async decodeReadsForStep(store, revision, reads) {
        exact(reads, ['action', 'contract', 'metadata'], ['view', 'objects', 'views'], 'nativeReads');
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === reads.action.stepKey);
        requireValue(same(run.identity, this.identity) && run.revision === revision && !run.cancelled && step
            && currentAttempt(step).state === 'Pending' && same(currentAttempt(step).readAction, reads.action)
            && reads.action.binding.adapterBinding === native.adapterBinding
            && reads.action.binding.operation === (this.operation === 'create' ? 'create' : 'read'), 'ReadPreparationBindingMismatch', 'reads.action');
        const contract = parseMcpBody(reads.contract);
        requireListOperation(contract, 'View', this.operation === 'create' ? 'Create' : 'Update');
        const metadata = this.metadata(reads.metadata, requireListTarget(reads.action.target));
        requireValue(!metadata.readOnly, 'ReadOnlyViewDefinition', 'metadata');
        if (this.operation === 'create')
            requireValue(reads.view === undefined, 'UnexpectedObjectBody', 'Create.view');
        const fields = { listId: requireListTarget(reads.action.target).listId, values: viewCreateFields(metadata) }, owner = metadata.owner;
        let layoutContext;
        let layoutUpdateBaseline;
        if (this.operation === 'create' && reads.views !== undefined) {
            const target = requireListTarget(reads.action.target);
            layoutContext = this.observedLayoutContext(reads, target, this.neighborViews(reads, target));
        }
        else if (this.operation === 'update' && reads.views !== undefined) {
            const target = requireListTarget(reads.action.target), full = this.completeLayoutReads(reads, target);
            const baseline = full.decoded.definition;
            layoutContext = full.context;
            layoutUpdateBaseline = { target, baseline, baselineEvidence: { source: 'McpRead', complete: true, contentHash: contentHash(asJson(baseline)) }, context: full.context };
        }
        else if (reads.objects) {
            const body = object(parseMcpBody(reads.objects), 'objects');
            requireValue(body.Status === 0 && body.Data !== null, 'ReadUnavailable', 'objects');
            const index = object(body.Data, 'objects.Data');
            requireValue(Array.isArray(index.Items), 'IncompleteViewIndex', 'objects.Items');
            layoutContext = {
                fields: this.layoutFields(metadata),
                layouts: [], viewIndex: index.Items.filter(v => object(v, 'object').Kind === 'View').map(v => {
                    const entry = object(v, 'View');
                    requireValue(typeof entry.ObjectID === 'string' && (entry.Url == null || typeof entry.Url === 'string'), 'IncompleteViewIndex', 'View');
                    return { LayoutID: entry.ObjectID, ...(entry.Url === undefined ? {} : { Url: entry.Url }) };
                })
            };
        }
        const context = { action: reads.action, owner, metadata, fields, ...(layoutContext === undefined ? {} : { layoutContext }),
            ...(layoutUpdateBaseline === undefined ? {} : { layoutUpdateBaseline }),
            metadataEvidence: { source: 'McpRead', complete: true, contentHash: viewCreateMetadataHash({ owner, fields,
                    ...(layoutContext === undefined ? {} : { layout: { type: 0, settings: {}, context: layoutContext } }) }) },
            readActionHash: contentHash(asJson(reads.action)) };
        return { step: step.definition, context };
    }
    metadata(response, target) {
        const body = exact(parseMcpBody(response), ['Status', 'Data'], ['Message', 'TotalCount'], 'metadata');
        requireValue(body.Status === 0 && body.Data !== null, 'ReadUnavailable', 'metadata.Status/Data');
        return target.listType === 16 ? decodeUatLayoutMetadataRead(body.Data, { ...target, listType: 16 }) : decodeUatMetadataReadV2(body.Data, target);
    }
    /** Also used for the independent, explicitly requested new-object read; does not alter a save result. */
    decodeView(response, target) {
        const body = exact(parseMcpBody(response), ['Status', 'Data'], ['Message', 'TotalCount'], 'view');
        requireValue(body.Status === 0 && body.Data !== null, 'ReadUnavailable', 'view.Status/Data');
        const data = object(body.Data, 'Data');
        for (const key of Object.keys(data))
            requireValue(key === 'Layout' || ['Notification', 'WorkflowBundle', 'PublicForm'].includes(key) && data[key] === null, 'UnexpectedObjectBody', key);
        return decodeUatView(data.Layout, target);
    }
    async prepareCreate(store, revision, stepKey, attempt, input, reads, sources) {
        requireValue(this.operation === 'create', 'ViewModeUnsupported', 'prepareCreate');
        const { step, context } = await this.decodeReadsForStep(store, revision, reads);
        requireValue(!isDefaultListViewCreate(step), 'DefaultListViewRequiresCompleteCreate', 'viewInput');
        requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same(input.target, requireListTarget(context.action.target))
            && same(input.owner, context.owner) && same(input.fields, context.fields) && same(input.metadataEvidence, context.metadataEvidence)
            && same(input.layout?.context ?? null, context.layoutContext ?? null)
            && input.readActionHash === context.readActionHash, 'UntrustedCreateMetadata', 'input');
        const { currentResources, snapshots } = await currentViewSources(sources);
        const layout = nativeLayoutResources(input.layout?.type ?? 0);
        await Promise.all(snapshots.map(snapshot => {
            const current = currentResources.get(snapshot.ref.snapshotHash);
            return snapshot.ref.agentType === 'FilterPlanningAgent' ? current.filterSchema() : current.get(layout.schema);
        }));
        return store.prepareCreate(this.identity, revision, stepKey, attempt, { input, binding: this.binding, snapshots: sources,
            encode: view => fixPreparedViewCreate(view, input, this.binding, reads.action.snapshots.map(s => s.snapshotHash), VIEW_CREATE_REVISION_20261106_RULES_HASH) });
    }
    /** Complete Create uses the original preparer and durable request chain with all observed neighbors retained. */
    async prepareLayoutCreate(store, revision, stepKey, attempt, inputValue, readsValue, sourcesValue, standardListPlan) {
        asJson({ inputValue, readsValue, sourcesValue, ...(standardListPlan === undefined ? {} : { standardListPlan }) });
        const input = deepFreeze(structuredClone(inputValue)), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
        standardListPlan = deepFreeze(structuredClone(standardListPlan));
        requireValue(this.operation === 'create' && input.layout && Array.isArray(reads.views), 'IncompleteLayoutContext', 'Create.reads');
        const { step, context } = await this.decodeReadsForStep(store, revision, reads);
        if (isDefaultListViewCreate(step))
            this.checkDefaultListCreate(input, context.layoutContext);
        requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same(input.target, requireListTarget(reads.action.target))
            && same(input.owner, context.owner) && same(input.fields, context.fields) && same(input.metadataEvidence, context.metadataEvidence)
            && same(input.layout.context, context.layoutContext) && input.readActionHash === context.readActionHash
            && same(reads.action.snapshots, sources.map(source => source.ref)), 'UntrustedCreateMetadata', 'input');
        const { snapshots, currentResources } = await currentViewSources(sources);
        const views = snapshots.filter(snapshot => snapshot.ref.agentType === 'ListLayoutAgent'), filters = snapshots.filter(snapshot => snapshot.ref.agentType === 'FilterPlanningAgent'), lists = snapshots.filter(snapshot => snapshot.ref.agentType === 'ListAgent');
        requireValue(views.length === 1 && filters.length === 1 && lists.length === (input.target.listType === 16 ? 1 : 0) && snapshots.length === (input.target.listType === 16 ? 3 : 2), 'SnapshotBindingMismatch', 'sources');
        const prepared = await new ViewCreatePreparer({ viewSnapshot: views[0], filterSnapshot: filters[0],
            currentResources,
            ...(lists[0] ? { listSnapshot: lists[0] } : {}),
            ...await this.captureDateOptions(),
            context: { requestId: reads.action.operationId, traceId: this.identity.runId }, ...(this.logger ? { logger: this.logger } : {}) }, UAT_VIEW_REVISION_20261106.snapshotHash).prepareCreate(input);
        requireValue(standardListPlan === undefined || isDefaultListViewCreate(step), 'ListChildOutsideScope', stepKey);
        if (standardListPlan !== undefined) {
            const definition = object(prepared.prepared.candidate.input.definition, 'View');
            requireValue(object(definition.Ext1, 'View.Ext1').Url === STANDARD_LIST_DEFAULT_VIEW_URL, 'StandardListDefaultViewUrlUnavailable', 'View.Ext1.Url');
        }
        const request = this.layoutCreateRequest(input, reads, prepared.prepared, standardListPlan);
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, sources);
    }
    layoutCreateRequest(input, reads, prepared, standardListPlan) {
        const original = fixPreparedViewCreate(prepared, input, this.binding, reads.action.snapshots.map(source => source.snapshotHash), VIEW_CREATE_REVISION_20261106_RULES_HASH);
        validateFormWire(original.arguments, layoutCarrier.formOperation.InputSchema);
        if (standardListPlan !== undefined) {
            requireValue(this.identity.planHash === basicListPlanHash(standardListPlan), 'ListPlanBindingMismatch', 'planHash');
            const metadata = object(parseMcpBody(reads.metadata), 'metadata');
            const fields = resolveStandardListDefaultFields(planStandardListDefaults(standardListPlan), decodeUatMetadataReadV2(metadata.Data, input.target));
            assertStandardListDefaultRequest(fields, input.target, 'View', original.arguments);
        }
        const content = JSON.stringify({ input, reads, prepared, ...(standardListPlan === undefined ? {} : { standardListPlan }) }), candidate = { ...original.candidate, input: { ...original.candidate.input,
                resources: [...original.candidate.input.resources, { relativePath: layoutCreateContextPath, content, contentHash: resourceDigest(content), kind: 'Default' }] } };
        return fixRequest({ candidate, binding: this.binding, arguments: original.arguments, resourceSnapshotHash: original.resourceSnapshotHash,
            validation: { ...original.validation, candidateHash: contentHash(asJson(candidate)) } });
    }
    checkDefaultListCreate(input, observed) {
        requireValue(input.isDefault === true && input.layout?.type === 0 && observed, 'DefaultListViewRequiresCompleteCreate', 'viewInput');
        requireValue(observed.layouts.every(layout => layout.IsDefault === false), 'DefaultListViewAlreadyExists', 'views');
    }
    async captureDateOptions() {
        if (!this.trustedNativeDateHostService)
            return {};
        return { nativeDateContext: await captureNativeDateContext(this.trustedNativeDateHostService, this.identity), nativeDateContextIdentity: this.identity };
    }
    filterUpdateRequest(input, reads, prepared) {
        requireValue(reads.view, 'IncompleteLayoutContext', 'view');
        const decoded = this.decodeView(reads.view, input.target), original = fixPreparedViewUpdate(prepared, decoded, this.binding);
        const content = JSON.stringify({ input, reads, prepared }), candidate = { ...original.candidate, input: { ...original.candidate.input,
                resources: [...original.candidate.input.resources, { relativePath: filterUpdateContextPath, content, contentHash: resourceDigest(content), kind: 'Default' }] } };
        return fixRequest({ candidate, binding: this.binding, arguments: original.arguments, resourceSnapshotHash: original.resourceSnapshotHash,
            validation: { ...original.validation, candidateHash: contentHash(asJson(candidate)) } });
    }
    async prepareUpdate(store, revision, stepKey, attempt, inputValue, readsValue, sourcesValue) {
        return this.prepareNativeUpdate(store, revision, stepKey, attempt, inputValue, readsValue, sourcesValue, this.trustedNativeDateHostService !== undefined);
    }
    async prepareFilterUpdate(store, revision, stepKey, attempt, inputValue, readsValue, sourcesValue) {
        return this.prepareNativeUpdate(store, revision, stepKey, attempt, inputValue, readsValue, sourcesValue, true);
    }
    async prepareNativeUpdate(store, revision, stepKey, attempt, inputValue, readsValue, sourcesValue, complete) {
        asJson({ inputValue, readsValue, sourcesValue });
        const input = deepFreeze(structuredClone(inputValue)), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
        requireValue(this.operation === 'update' && reads.view, 'ViewModeUnsupported', 'prepareUpdate');
        const context = await this.decodeReads(store, revision, reads), decoded = this.decodeView(reads.view, requireListTarget(reads.action.target));
        requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same(input.target, requireListTarget(reads.action.target))
            && same(input.baseline, decoded.definition) && same(input.fields, { listId: input.target.listId, values: context.metadata.updateFields })
            && same(input.baselineEvidence, { source: 'McpRead', complete: true, contentHash: contentHash(asJson(decoded.definition)) })
            && same(reads.action.snapshots, sources.map(source => source.ref)), 'UntrustedViewBaseline', 'input');
        const { snapshots, currentResources } = await currentViewSources(sources);
        if (complete) {
            const views = snapshots.filter(snapshot => snapshot.ref.agentType === 'ListLayoutAgent'), filters = snapshots.filter(snapshot => snapshot.ref.agentType === 'FilterPlanningAgent');
            requireValue(views.length === 1 && filters.length === 1 && snapshots.length === 2, 'SnapshotBindingMismatch', 'sources');
            const result = await new ViewPreparer({ viewSnapshot: views[0], filterSnapshot: filters[0], currentResources, context: { requestId: reads.action.operationId, traceId: this.identity.runId },
                ...await this.captureDateOptions(), ...(this.logger ? { logger: this.logger } : {}) }).prepareFilterUpdate(input, text(object(decoded.wire, 'baseline').LayoutView, 'LayoutView'));
            return store.prepareRequest(this.identity, revision, stepKey, attempt, this.filterUpdateRequest(input, reads, result.prepared), sources);
        }
        await Promise.all(snapshots.map(snapshot => {
            const current = currentResources.get(snapshot.ref.snapshotHash);
            return snapshot.ref.agentType === 'FilterPlanningAgent' ? current.filterSchema() : current.get(nativeLayoutResources(input.baseline.Type).schema);
        }));
        return store.prepareView(this.identity, revision, stepKey, attempt, { input, binding: this.binding, snapshots: sources,
            encode: view => fixPreparedViewUpdate(view, decoded, this.binding) });
    }
    /** Follow the observed same-list index once to collect necessary neighboring view definitions. */
    async layoutNeighborReadHandoff(store, revision, reads) {
        const fixed = deepFreeze(structuredClone(reads)), context = await this.decodeReads(store, revision, fixed);
        requireValue(context.layoutContext, 'IncompleteLayoutContext', 'reads');
        if (this.operation === 'update') {
            requireValue(fixed.view, 'IncompleteLayoutContext', 'view');
            this.decodeView(fixed.view, requireListTarget(fixed.action.target));
        }
        const target = requireListTarget(fixed.action.target), ids = context.layoutContext.viewIndex.map(view => view.LayoutID);
        requireValue(new Set(ids).size === ids.length && ids.includes(target.objectId) === (this.operation === 'update'), 'IncompleteViewIndex', 'objects');
        return { action: fixed.action, calls: ids.filter(id => this.operation === 'create' || id !== target.objectId).map(objectId => this.route(fixed.action, 'appbuilder_list_object_get', { applicationId: target.applicationId, listId: target.listId, kind: 'View', objectId })), dispatch: 'native-host-read-only' };
    }
    observedLayoutContext(reads, target, layouts) {
        requireValue(reads.objects, 'IncompleteLayoutContext', 'objects');
        requireListOperation(parseMcpBody(reads.contract), 'View', this.operation === 'create' ? 'Create' : 'Update');
        const metadata = this.metadata(reads.metadata, target);
        requireValue(!metadata.readOnly, 'ReadOnlyViewDefinition', 'metadata');
        const body = object(parseMcpBody(reads.objects), 'objects');
        requireValue(body.Status === 0, 'ReadUnavailable', 'objects');
        const index = object(body.Data, 'objects.Data');
        requireValue(Array.isArray(index.Items), 'IncompleteViewIndex', 'Items');
        const context = decodeUatLayoutContext(target, metadata.definitions, index, layouts);
        if (this.operation === 'create')
            requireValue(!context.viewIndex.some(view => view.LayoutID === target.objectId), 'IncompleteViewIndex', 'Create.objectId');
        return context;
    }
    neighborViews(reads, target) {
        requireValue(reads.views === undefined || Array.isArray(reads.views), 'IncompleteLayoutContext', 'views');
        return (reads.views ?? []).map(response => {
            const layout = object(object(parseMcpBody(response), 'view').Data, 'Data').Layout;
            const objectId = text(object(layout, 'Layout').LayoutID, 'LayoutID');
            return this.decodeView(response, { ...target, objectId: objectId });
        });
    }
    completeLayoutReads(reads, target) {
        requireValue(reads.view && this.operation === 'update', 'IncompleteLayoutContext', 'reads');
        const decoded = this.decodeView(reads.view, target);
        return { decoded, context: this.observedLayoutContext(reads, target, [decoded, ...this.neighborViews(reads, target)]) };
    }
    layoutFields(metadata) {
        return metadata.definitions.map(({ Definition: field }) => ({ FieldID: field.FieldID, FieldName: text(field.FieldName, 'FieldName'),
            InternalName: text(field.InternalName, 'InternalName'), DisplayName: text(field.DisplayName, 'DisplayName'), Type: text(field.Type, 'Type'),
            Rules: asJson(typeof field.Rules === 'string' ? JSON.parse(field.Rules) : field.Rules ?? null), IsSystem: field.IsSystem === true }));
    }
    async prepareLayoutUpdate(store, revision, stepKey, attempt, inputValue, readsValue, sourcesValue) {
        asJson({ inputValue, readsValue, sourcesValue });
        const input = deepFreeze(structuredClone(inputValue)), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
        await this.decodeReads(store, revision, reads);
        const full = this.completeLayoutReads(reads, requireListTarget(reads.action.target));
        requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same(input.target, requireListTarget(reads.action.target))
            && same(input.baseline, full.decoded.definition) && same(input.context, full.context)
            && same(input.baselineEvidence, { source: 'McpRead', complete: true, contentHash: contentHash(asJson(full.decoded.definition)) })
            && same(reads.action.snapshots, sources.map(source => source.ref)), 'UntrustedViewBaseline', 'input');
        const selected = sources.filter(source => source.ref.agentType === 'ListLayoutAgent');
        requireValue(selected.length === 1, 'SnapshotBindingMismatch', 'sources');
        const { snapshots, currentResources } = await currentViewSources(selected);
        const prepared = await new ViewPreparer({ viewSnapshot: snapshots[0], currentResources, context: { requestId: reads.action.operationId, traceId: this.identity.runId },
            ...(this.logger ? { logger: this.logger } : {}) }).prepareLayoutUpdate(input);
        const content = JSON.stringify({ input, reads });
        const candidate = { ...prepared.candidate, input: { ...prepared.candidate.input, resources: [...prepared.resources,
                    { relativePath: layoutUpdateContextPath, content, contentHash: resourceDigest(content), kind: 'Default' }] } };
        const args = { applicationId: input.target.applicationId, listId: input.target.listId, kind: 'View', input: { Mode: 'Update', ObjectId: input.target.objectId,
                Definition: { Layout: encodeUatViewLayoutUpdate(full.decoded, candidate.input.definition) } } };
        validateFormWire(args, layoutCarrier.formOperation.InputSchema);
        const request = fixRequest({ candidate, binding: this.binding, arguments: args, resourceSnapshotHash: contentHash(asJson(sources.map(source => source.ref.snapshotHash))),
            validation: { candidateHash: contentHash(asJson(candidate)), encodedArgumentsHash: contentHash(asJson(args)), schemaHash: contentHash(asJson(layoutCarrier.formOperation.InputSchema)),
                policy: 'ProductChangeScopedCompatibility', checkedPaths: candidate.input.changedPaths } });
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, sources);
    }
    listReads(reads, target) {
        exact(reads, ['contract', 'metadata', 'view'], [], 'reads');
        requireListOperation(parseMcpBody(reads.contract), 'View', 'Update');
        const metadata = this.metadata(reads.metadata, target);
        requireValue(!metadata.readOnly, 'ReadOnlyViewDefinition', 'metadata');
        const decoded = this.decodeView(reads.view, target);
        requireValue(decoded.definition.IsDefault === true, 'ListViewOutsideScope', 'IsDefault');
        return decoded;
    }
    async bindListReads(store, revision, stepKey, attempt, reads, sources, plan) {
        asJson({ reads, sources, plan });
        const fixed = deepFreeze(structuredClone({ reads, sources, plan }));
        const child = await new ListCoordinator(store, this.identity, fixed.plan).childContext(revision, stepKey, attempt);
        requireValue(this.operation === 'update' && child.objectKind === 'View', 'ListChildOutsideScope', stepKey);
        this.listReads(fixed.reads, child.target);
        return store.bindDefaultViewReads(this.identity, revision, stepKey, attempt, this.binding, fixed.sources);
    }
    async prepareListColumns(store, revision, stepKey, attempt, reads, sources, input, plan) {
        asJson({ reads, sources, input, plan });
        const fixed = deepFreeze(structuredClone({ reads, sources, input, plan }));
        const child = await new ListCoordinator(store, this.identity, fixed.plan).childContext(revision, stepKey, attempt);
        requireValue(this.operation === 'update' && child.objectKind === 'View', 'ListChildOutsideScope', stepKey);
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), action = step && currentAttempt(step).readAction;
        requireValue(run.revision === revision && action
            && same(action.snapshots, fixed.sources.map(s => s.ref)) && fixed.sources.length === 1, 'ReadPreparationBindingMismatch', 'reads');
        const decoded = this.listReads(fixed.reads, child.target), built = prepareListViewColumns(child.target, decoded.definition, child.fields, fixed.input, []);
        const context = JSON.stringify({ plan: fixed.plan, input: fixed.input, baselineWire: decoded.wire });
        const candidate = { ...built, baselineEvidence: { source: 'McpRead', complete: true, contentHash: contentHash(asJson(decoded.definition)) },
            input: { ...built.input, resources: [{ relativePath: listColumnsContextPath, content: context, contentHash: resourceDigest(context), kind: 'Default' }] } };
        const args = { applicationId: child.target.applicationId, listId: child.target.listId, kind: 'View',
            input: { Mode: 'Update', ObjectId: child.target.objectId, Definition: { Layout: encodeUatViewColumns(decoded, built.input.definition) } } };
        validateFormWire(args, layoutCarrier.formOperation.InputSchema);
        const request = fixRequest({ candidate, binding: this.binding, arguments: args, resourceSnapshotHash: contentHash(asJson(fixed.sources.map(s => s.ref.snapshotHash))),
            validation: { candidateHash: contentHash(asJson(candidate)), encodedArgumentsHash: contentHash(asJson(args)), schemaHash: contentHash(asJson(layoutCarrier.formOperation.InputSchema)),
                policy: 'ProductChangeScopedCompatibility', checkedPaths: ['/LayoutView/layout'] } });
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, fixed.sources);
    }
    async fixed(store, revision, stepKey, attempt, checkRevision = true) {
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), current = step && currentAttempt(step);
        requireValue(same(run.identity, this.identity) && (!checkRevision || run.revision === revision) && current?.attempt === attempt
            && current.prepared?.request, 'MissingFixedRequest', 'request');
        const request = current.prepared.request;
        const createContexts = request.candidate.input.resources.filter(resource => resource.relativePath === layoutCreateContextPath);
        const layoutContexts = request.candidate.input.resources.filter(resource => resource.relativePath === layoutUpdateContextPath);
        const filterContexts = request.candidate.input.resources.filter(resource => resource.relativePath === filterUpdateContextPath);
        const defaultListCreate = isDefaultListViewCreate(step.definition);
        if (defaultListCreate)
            requireValue(current.prepared.kind === 'FixedRequest' && createContexts.length === 1, 'DefaultListViewRequiresCompleteCreate', 'request');
        if (current.prepared.kind === 'FixedRequest' && createContexts.length) {
            requireValue(this.operation === 'create' && createContexts.length === 1 && layoutContexts.length === 0 && filterContexts.length === 0, 'AdapterBindingMismatch', 'layoutCreate');
            const captured = exact(JSON.parse(createContexts[0].content), ['input', 'reads', 'prepared'], ['standardListPlan'], 'context');
            const input = captured.input, reads = captured.reads, prepared = captured.prepared;
            requireValue(same(reads.action, current.readAction) && same(reads.action.snapshots, current.prepared.snapshots.map(snapshot => snapshot.ref))
                && Array.isArray(reads.views) && reads.view === undefined && input.layout && same(input.target, requireListTarget(step.definition.target)), 'ReadPreparationBindingMismatch', 'Create.context');
            const target = requireListTarget(step.definition.target), metadata = this.metadata(reads.metadata, target);
            const legacyFields = { listId: target.listId, values: metadata.listFields };
            const fields = same(input.fields, legacyFields) ? legacyFields : { listId: target.listId, values: viewCreateFields(metadata) };
            const context = this.observedLayoutContext(reads, target, this.neighborViews(reads, target));
            if (defaultListCreate)
                this.checkDefaultListCreate(input, context);
            requireValue(same(input.owner, metadata.owner) && same(input.fields, fields) && same(input.layout.context, context)
                && same(input.metadataEvidence, { source: 'McpRead', complete: true, contentHash: viewCreateMetadataHash({ owner: metadata.owner, fields, layout: { type: 0, settings: {}, context } }) })
                && input.readActionHash === contentHash(asJson(reads.action)), 'UntrustedCreateMetadata', 'input');
            checkViewCreateInput(input);
            const filters = prepared.schemas.filter(resource => resource.relativePath === 'schemas/data-filter/schema.json');
            requireValue(filters.length === 1, 'ViewSourceMismatch', 'filter');
            const dateEnvironment = await restoreViewNativeDateContext(this.trustedNativeDateHostService, this.identity, prepared.schemas);
            const result = finishViewCreate(input, buildViewCreate(input, prepared.schemas), prepared.schemas, compileViewFilterSchema(JSON.parse(filters[0].content)), dateEnvironment);
            requireValue(same(result.candidate, prepared.candidate), 'CodecCandidateMismatch', 'Create.candidate');
            requireValue(captured.standardListPlan === undefined || defaultListCreate, 'ListChildOutsideScope', stepKey);
            requireValue(same(request, this.layoutCreateRequest(input, reads, prepared, captured.standardListPlan)), 'CodecCandidateMismatch', 'Create.request');
        }
        else if (current.prepared.kind === 'FixedRequest' && filterContexts.length) {
            requireValue(this.operation === 'update' && filterContexts.length === 1 && layoutContexts.length === 0 && createContexts.length === 0, 'AdapterBindingMismatch', 'filterUpdate');
            const captured = exact(JSON.parse(filterContexts[0].content), ['input', 'reads', 'prepared'], [], 'context');
            const input = captured.input, reads = captured.reads, prepared = captured.prepared;
            requireValue(same(reads.action, current.readAction) && same(reads.action.snapshots, current.prepared.snapshots.map(snapshot => snapshot.ref)) && reads.view, 'ReadPreparationBindingMismatch', 'filterUpdate.context');
            const target = requireListTarget(step.definition.target), decoded = this.decodeView(reads.view, target), metadata = this.metadata(reads.metadata, target);
            requireValue(same(input.target, target) && same(input.baseline, decoded.definition) && same(input.fields, { listId: target.listId, values: metadata.updateFields })
                && same(input.baselineEvidence, { source: 'McpRead', complete: true, contentHash: contentHash(asJson(decoded.definition)) }), 'UntrustedViewBaseline', 'input');
            const filters = prepared.schemas.filter(resource => resource.relativePath === 'schemas/data-filter/schema.json');
            requireValue(filters.length === 1, 'ViewSourceMismatch', 'filter');
            const rawBaselines = prepared.schemas.filter(resource => resource.relativePath === viewRawFilterBaselinePath), layoutText = text(object(decoded.wire, 'baseline').LayoutView, 'LayoutView');
            requireValue(rawBaselines.length === 1 && rawBaselines[0].kind === 'Default' && rawBaselines[0].content === layoutText
                && rawBaselines[0].contentHash === resourceDigest(layoutText) && prepared.inputHash === contentHash(asJson({ input, baselineLayoutView: layoutText })), 'FixedArtifactMismatch', 'filterBaseline');
            checkViewPrepareInput(input);
            const rightReplacements = new Set(), built = buildViewFilter(input, rightReplacements, layoutText);
            const filterPointer = input.approvedPaths[0].slice('/LayoutView'.length), rawOutput = encodeNativeViewFilterDateRights(layoutText, built.definition.LayoutView, filterPointer, rightReplacements, built.normalizedCurrentJson), outputs = prepared.schemas.filter(resource => resource.relativePath === viewRawFilterOutputPath);
            requireValue(outputs.length === 1 && outputs[0].kind === 'Default' && outputs[0].content === rawOutput && outputs[0].contentHash === resourceDigest(rawOutput), 'FixedArtifactMismatch', 'filterOutput');
            const dateEnvironment = withNativeFilterDateSource(await restoreViewNativeDateContext(this.trustedNativeDateHostService, this.identity, prepared.schemas), rawOutput, filterPointer);
            const projection = validateViewFilter(input, built.definition, compileViewFilterSchema(JSON.parse(filters[0].content)), dateEnvironment);
            const rebuilt = finishViewFilter(input, built, prepared.schemas, projection);
            requireValue(same(rebuilt.candidate, prepared.candidate) && same(rebuilt.allocatedKeys, prepared.allocatedKeys), 'CodecCandidateMismatch', 'filterUpdate.candidate');
            requireValue(same(request, this.filterUpdateRequest(input, reads, prepared)), 'CodecCandidateMismatch', 'filterUpdate.request');
        }
        else if (current.prepared.kind === 'FixedRequest' && layoutContexts.length) {
            requireValue(this.operation === 'update' && layoutContexts.length === 1, 'AdapterBindingMismatch', 'layoutUpdate');
            const captured = object(JSON.parse(layoutContexts[0].content), 'context');
            const input = captured.input, reads = captured.reads;
            requireValue(same(reads.action, current.readAction), 'ReadPreparationBindingMismatch', 'action');
            const full = this.completeLayoutReads(reads, requireListTarget(step.definition.target));
            requireValue(same(input.target, requireListTarget(step.definition.target)) && same(input.baseline, full.decoded.definition) && same(input.context, full.context), 'UntrustedViewBaseline', 'input');
            const rebuilt = prepareViewLayoutUpdate(input, request.candidate.input.resources);
            requireValue(same(rebuilt.input.definition, request.candidate.input.definition) && same(rebuilt.input.baseline, request.candidate.input.baseline)
                && same(rebuilt.input.references, request.candidate.input.references) && same(rebuilt.input.changedPaths, request.candidate.input.changedPaths), 'CodecCandidateMismatch', 'definition');
            const wire = object(object(object(request.arguments, 'arguments').input, 'input').Definition, 'Definition').Layout;
            requireValue(same(wire, encodeUatViewLayoutUpdate(full.decoded, rebuilt.input.definition)), 'CodecCandidateMismatch', 'Layout');
        }
        else if (current.prepared.kind === 'FixedRequest') {
            requireValue(this.operation === 'update' && step?.definition.stepKey === 'default-view', 'AdapterBindingMismatch', 'step');
            const contexts = request.candidate.input.resources.filter(r => r.relativePath === listColumnsContextPath);
            requireValue(contexts.length === 1, 'ReadPreparationBindingMismatch', 'context');
            const context = object(JSON.parse(contexts[0].content), 'context'), plan = context.plan;
            requireValue(basicListPlanHash(plan) === this.identity.planHash, 'ListPlanBindingMismatch', 'context');
            const child = await new ListCoordinator(store, this.identity, plan).childContext(run.revision, stepKey, attempt, 'Restore');
            const decoded = decodeUatView(context.baselineWire, child.target), built = prepareListViewColumns(child.target, decoded.definition, child.fields, context.input, []);
            requireValue(same(built.input.definition, request.candidate.input.definition) && same(built.input.baseline, request.candidate.input.baseline)
                && same(built.input.changedPaths, request.candidate.input.changedPaths), 'CodecCandidateMismatch', 'definition');
            const args = object(request.arguments, 'arguments'), wire = object(object(object(args.input, 'input').Definition, 'Definition').Layout, 'Layout');
            requireValue(same(wire, encodeUatViewColumns(decoded, built.input.definition)), 'CodecCandidateMismatch', 'Layout');
            validateFormWire(args, layoutCarrier.formOperation.InputSchema);
        }
        this.checkRequest(request, requireListTarget(step.definition.target));
        return { run, step: step, request };
    }
    checkRequest(request, target) {
        parseEnvelope({ protocolVersion: '1.0', sdkVersion: '0.1.0', context: { requestId: 'native-codec', traceId: 'native-codec' }, message: 'FixedRequest', payload: request });
        requireValue(same(request.binding, this.binding) && same(request.candidate.input.target, target), 'AdapterBindingMismatch', 'request');
        const args = exact(request.arguments, ['applicationId', 'listId', 'kind', 'input'], [], 'arguments'), input = exact(args.input, ['Mode', 'ObjectId', 'Definition'], [], 'input');
        const definition = exact(input.Definition, ['Layout'], [], 'Definition'), decoded = decodeUatView(definition.Layout, target);
        const expected = structuredClone(request.candidate.input.definition);
        if (this.operation === 'create')
            expected.ListID = target.listId;
        requireValue(args.applicationId === target.applicationId && args.listId === target.listId && args.kind === 'View'
            && input.Mode === (this.operation === 'create' ? 'Create' : 'Update') && input.ObjectId === target.objectId
            && same(decoded.definition, expected), 'CodecCandidateMismatch', 'request');
    }
    async submitHandoff(store, revision, stepKey, attempt) {
        await this.fixed(store, revision, stepKey, attempt);
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', this.binding, connectionOf(this.identity));
    }
    async restorePrepared(store, revision, stepKey, attempt) {
        return deepFreeze(structuredClone((await this.fixed(store, revision, stepKey, attempt)).request));
    }
    async dispatchGate(store, revision, action) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding), 'FileActionMismatch', 'action');
        await this.fixed(store, revision, action.stepKey, action.attempt);
        const claim = await store.claimNativeDispatch(this.identity, revision, action);
        return { ...claim, call: this.route(action, 'appbuilder_list_object_write', claim.request.arguments), dispatch: 'native-host-once', authorization: 'required-at-host' };
    }
    receipt(response, target) {
        let body;
        try {
            body = parseMcpBody({ ...response, isError: false });
        }
        catch {
            return interruptedSubmission('Transport', 'InvalidMcpContent');
        }
        const result = decodeNumericReceipt(body, 'List', native.status, { ListId: target.listId, Kind: 'View', ObjectIds: [target.objectId] }, response.isError !== undefined && response.isError !== false);
        if (result.status === 'Succeeded')
            return validateResult({ ...result, ...(response.serverRequestId ? { serverRequestId: response.serverRequestId } : {}) });
        const partialReceipts = [...result.partialReceipts];
        try {
            const raw = { ...object(object(body, 'response').Receipt, 'Receipt'), kind: 'McpList' };
            validateReceipt(raw);
            const r = raw;
            requireValue(r.ListId === target.listId && r.Kind === 'View' && r.ObjectIds.length === 1 && r.ObjectIds[0] === target.objectId, 'ReceiptTargetMismatch', 'Receipt');
            partialReceipts.push(r);
        }
        catch { /* Only valid observations of this action are retained. */ }
        return validateResult({ ...result, partialReceipts, ...(response.serverRequestId ? { serverRequestId: response.serverRequestId } : {}) });
    }
    async acceptResponse(store, revision, action, response) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding) && action.kind === 'Submit', 'FileActionMismatch', 'action');
        const { step } = await this.fixed(store, revision, action.stepKey, action.attempt, false);
        requireValue(same(currentAttempt(step).fileAction, action), 'FileActionMismatch', 'action');
        const result = this.receipt(response, requireListTarget(action.target));
        this.logger?.log({ level: result.status === 'Unknown' ? 'WARN' : 'INFO', event: 'stage.finished', component: 'HostMcpAdapter', phase: 'receipt', status: result.status,
            ...(result.error ? { errorCode: result.error.code, retryDisposition: result.error.disposition } : {}),
            context: { requestId: action.operationId, traceId: action.identity.runId, runId: action.identity.runId, planRef: action.identity.planRef, stepKey: action.stepKey, attempt: action.attempt,
                actionRef: action.actionRef, objectKind: 'View', operation: this.operation, toolName: action.binding.toolName, adapterBinding: action.binding.adapterBinding, contractHash: action.binding.contractHash, artifactHash: action.artifactHash, requestHash: action.payloadHash },
            details: { invalidPaths: result.error?.paths ?? [], automaticReadback: false, automaticReplay: false } });
        return store.acceptReceipt(this.identity, revision, { action, outcome: { result } });
    }
}
