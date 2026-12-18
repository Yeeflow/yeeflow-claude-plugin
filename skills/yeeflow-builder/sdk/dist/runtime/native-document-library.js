import { registeredTool } from '../contracts/tool-names.js';
import { isNativeHost } from '../contracts/native-host.js';
import { requireListTarget } from './step-record.js';
import { DOCUMENT_LAYOUT_CARRIER_PATH, DOCUMENT_MCP_CONTRACT_HASHES, DOCUMENT_SAMPLE_PATH } from '../contracts/document-library.js';
import { canonicalJson, deepFreeze, exact, int64, object, ProtocolError, requireValue, sha256 } from '../contracts/values.js';
import { notificationSamplePath, DocumentLibraryFacade, LIST_FORM_SECTION_SAMPLE, validateDocumentMetadata } from '../core/index.js';
import { decodeDocumentList, decodeDocumentLayout, decodeFormUpdateLayout, decodeUatView, decodeUatLayoutContext, decodeUatLayoutMetadataRead, documentReadBody, encodeDocument, parseMcpBody } from '../adapters/index.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, same } from './step-record.js';
import { bytesHash, contentHash, fixRequest, interruptedSubmission, validateReceipt, validateResult } from './protocol.js';
import { decodeNumericReceipt, decodeStatusReceipt } from './receipts.js';
import { createResourceSnapshot, restoreResourceSnapshot } from './resource-snapshot.js';
import { cliReleaseRoot, currentCliResourceCatalog } from './cli-release.js';
import pins from '../contracts/native-document-library.generated.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { datePickerTimeZoneResource, prepareViewLayoutUpdate } from '../core/index.js';
import { captureListFieldDatePreparation } from './field-date-preparation.js';
import { LocalResourceCatalog } from './resource-catalog.js';
import createPins from '../contracts/document-library-create.generated.js';
import { DOCUMENT_CREATE_CONFIRMATION_HASH, validateDocumentCreateSubmission } from './document-create-execution.js';
import { validateResourceContents } from '../contracts/fixed-resources.js';
import { nativeLayoutResources } from '../contracts/layout.js';
import { decodeFieldLookupSources } from '../adapters/index.js';
import { contentDigest } from '../contracts/content-digest.js';
const childOperations = { Fields: 'Create', View: 'Update', Form: 'Update', Notification: 'Create' };
function bindingFor(kind, operation, host, published) {
    const unit = { DocumentLibrary: 'info', Fields: 'fields', View: 'view', Form: 'form', Notification: 'notification' }[kind];
    const toolName = kind === 'DocumentLibrary' ? 'appbuilder_list_write' : kind === 'Fields' ? 'appbuilder_list_fields_write' : 'appbuilder_list_object_write';
    return deepFreeze({ host, environment: 'uat', objectId: 'document.' + unit, operation: operation.toLowerCase(), toolName,
        contractHash: sha256(published ? DOCUMENT_MCP_CONTRACT_HASHES[toolName] : pins.tools[toolName].declarationHash), adapterBinding: pins.adapterBinding });
}
function operationFor(input) {
    if (input.kind !== 'DocumentLibrary')
        return pins.operations[input.kind];
    if (input.operation === 'Update')
        return pins.updateOperation;
    return input.initializeSystemFields === true ? createPins.createOperation : pins.createOperation;
}
export async function currentDocumentSnapshotSource(publication, signal) {
    const agentType = 'DocmentLibraryPlanAgent';
    const bundle = publication.components.resources.bundles.find(item => item.agentType === agentType);
    requireValue(bundle, 'DocumentAgentProfileUnavailable', 'release');
    const profileRoot = cliReleaseRoot(publication), catalog = currentCliResourceCatalog(publication);
    const snapshot = await createResourceSnapshot(catalog, agentType, { root: profileRoot, relativePath: bundle.profile.relativePath }, signal);
    requireValue(same(snapshot.ref.profile, bundle.profile), 'ReleaseSnapshotMismatch', 'profile');
    return { ref: snapshot.ref, releaseDirectory: catalog.releaseDirectory, profileRoot };
}
/** Reuses the existing Catalog, fixed snapshots, Store, numeric receipt decoder and native-once dispatch. */
export class NativeDocumentLibraryAdapter {
    logger;
    dateContext;
    publication;
    identity;
    constructor(identity, logger, dateContext, publication) {
        this.logger = logger;
        this.dateContext = dateContext;
        this.publication = publication;
        checkIdentity(identity);
        requireValue(isNativeHost(identity.host) && identity.environment === 'uat' && identity.endpoint === pins.endpoint, 'DocumentAdapterBindingMismatch', 'identity');
        if (publication)
            cliReleaseRoot(publication);
        this.identity = deepFreeze(structuredClone(identity));
    }
    publishedOperation(kind, operation) {
        if (operation !== 'Create' && operation !== 'Update' || kind !== 'DocumentLibrary' && childOperations[kind] !== operation)
            return false;
        const binding = bindingFor(kind, operation, this.identity.host, true);
        const actionId = kind === 'DocumentLibrary' ? `DocumentLibrary/${operation}` : `DocumentLibrary/${kind}/${operation}`;
        return this.publication?.environment === this.identity.environment && this.publication.host === this.identity.host
            && this.publication.endpoint === this.identity.endpoint && this.publication.contractHashes.includes(binding.contractHash)
            && this.publication.hostActions?.some(action => action.id === actionId && action.toolName === binding.toolName) === true;
    }
    capabilities() {
        return deepFreeze({ object: 'Type16 Document Library', nativeCreate: true, createOptIn: 'initializeSystemFields=true', nativeDefaults: 'server creates system fields when Fields omitted',
            definitionUpdate: 'Title/Description/IsVerRecord/HasComment/LayoutView', fields: 'own-context complete shared FieldIntent additions',
            layoutUpdate: 'complete-native-carrier Title; compatible non-default Form content; default View columns/static Filter/settings/row colors', notification: 'disabled ordinary Create, own confirmed fields',
            formTemplateCreate: false, displayBindingNative: false, workflow: false,
            fileTools: ['lists_library_file_add', 'lists_library_file_content_get'], fileBusinessImplemented: false,
            publicForm: false, permissions: false, publication: false, automaticReadback: false, automaticReplay: false, rollback: false,
            ...(this.publication ? { nativeCreate: this.publishedOperation('DocumentLibrary', 'Create'), nativeUpdate: this.publishedOperation('DocumentLibrary', 'Update'),
                fields: this.publishedOperation('Fields', 'Create'),
                layoutUpdate: this.publishedOperation('View', 'Update') || this.publishedOperation('Form', 'Update'),
                viewUpdate: this.publishedOperation('View', 'Update'), formUpdate: this.publishedOperation('Form', 'Update'),
                notification: this.publishedOperation('Notification', 'Create'), workflow: false } : {}) });
    }
    async resources(sources, input, reads, dateDefaults, signal) {
        signal?.throwIfAborted();
        requireValue(sources.length === 1 && sources[0].ref.agentType === 'DocmentLibraryPlanAgent', 'SnapshotBindingMismatch', 'sources');
        const source = sources[0], snapshot = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot, signal);
        const catalog = new LocalResourceCatalog({ releaseDirectory: source.releaseDirectory, lock: snapshot.ref.release });
        const authority = await openCurrentResourceAuthority(catalog, signal);
        const { allowedScopes } = await snapshot.resolveInstruction(signal);
        signal?.throwIfAborted();
        const paths = [DOCUMENT_SAMPLE_PATH];
        if (dateDefaults.timeZone !== undefined)
            paths.push(datePickerTimeZoneResource);
        if (input.kind === 'Fields')
            for (const type of new Set(input.additions.map(field => field.type))) {
                requireValue(typeof type === 'string' && /^[a-z][a-z0-9_-]*$/.test(type), 'DocumentFieldTypeInvalid', 'additions.type');
                paths.push('samples/datalist/field/' + type + '/default.json', 'schemas/datalist/field/' + type + '/schema.json');
            }
        if (input.kind === 'Notification')
            paths.push(notificationSamplePath(input.input.triggerType ?? 1), 'schemas/datalist/notification/schema.json');
        if ('content' in input && 'contentControlId' in input.content)
            paths.push(LIST_FORM_SECTION_SAMPLE);
        if ('content' in input)
            paths.push('schemas/datalist/form/schema.json');
        if ('layoutChange' in input) {
            const layout = object(documentReadBody(reads.child).Layout, 'Layout');
            requireValue(Number.isInteger(layout.Type), 'DocumentLayoutIncomplete', 'Type');
            paths.push(nativeLayoutResources(Number(layout.Type)).schema);
        }
        if ('filter' in input) {
            const layout = object(documentReadBody(reads.child).Layout, 'Layout');
            requireValue(Number.isInteger(layout.Type), 'DocumentFilterLayoutIncomplete', 'Type');
            paths.push('schemas/data-filter/schema.json', nativeLayoutResources(Number(layout.Type)).schema);
        }
        const resources = [];
        for (const path of new Set(paths)) {
            const scopes = path === LIST_FORM_SECTION_SAMPLE ? ['dashboard/layout'] : path === datePickerTimeZoneResource ? ['timezone'] : allowedScopes;
            const { relativePath, content, contentHash, kind } = await authority.read(path, scopes, signal);
            resources.push({ relativePath, content, contentHash, kind });
        }
        return resources;
    }
    verifyReads(input, reads, resources) {
        const create = input.kind === 'DocumentLibrary' && input.operation === 'Create';
        const layoutChange = input.kind === 'View' && 'layoutChange' in input;
        exact(reads, create ? ['contract', 'discovery'] : input.kind === 'DocumentLibrary' ? ['contract', 'metadata', 'list']
            : ['contract', 'metadata', ...(['View', 'Form'].includes(input.kind) ? ['child'] : [])], input.kind === 'DocumentLibrary' && input.operation === 'Update' ? ['objects'] : input.kind === 'Fields' ? ['lookupSources']
            : layoutChange ? ['objects', 'views'] : [], 'reads');
        const contract = object(parseMcpBody(reads.contract), 'contract');
        const expectedOperation = operationFor(input);
        requireValue(contract.Target === expectedOperation.Target && contract.Mode === expectedOperation.Mode, 'DocumentOperationContractMismatch', 'contract');
        if (create) {
            const b = object(parseMcpBody(reads.discovery), 'discovery');
            requireValue(b.Status === 0 && Array.isArray(b.Data) && !b.Data.some(v => String(object(v, 'component').Name).trim().toLowerCase() === input.title.trim().toLowerCase()), 'DedicatedDocumentAlreadyExists', 'discovery');
            return null;
        }
        const m = validateDocumentMetadata(documentReadBody(reads.metadata), input.target, resources);
        requireValue(!m.ReadOnly, 'DocumentReadOnly', 'metadata');
        if (input.kind === 'DocumentLibrary')
            requireValue(documentReadBody(reads.list).AppID === m.AppId, 'DocumentNativeScopeMismatch', 'AppID');
        return m;
    }
    async build(store, input, reads, resources, dependencies, dateDefaults, signal) {
        signal?.throwIfAborted();
        const metadata = this.verifyReads(input, reads, resources), facade = new DocumentLibraryFacade();
        if (input.kind === 'DocumentLibrary') {
            if (input.operation === 'Create')
                return facade.create({ target: input.target, title: input.title, description: input.description, resources });
            let formIds;
            if (input.patch.LayoutView !== undefined) {
                requireValue(reads.objects !== undefined, 'DocumentFormIndexMissing', 'reads.objects');
                const index = object(documentReadBody(reads.objects), 'objects');
                requireValue(Array.isArray(index.Items), 'DocumentFormIndexMissing', 'Items');
                formIds = index.Items.filter(v => object(v, 'object').Kind === 'Form').map(v => int64(object(v, 'form').ObjectID));
            }
            return facade.update({ target: input.target, baseline: decodeDocumentList(reads.list, input.target), patch: input.patch, resources,
                ...(formIds === undefined ? {} : { formIds }) });
        }
        if (input.kind === 'Fields') {
            const definitions = metadata.Fields.map(c => c.Definition);
            return facade.fields({ target: input.target, baseline: { definitions, contentHash: contentHash(definitions) },
                additions: input.additions, approved: input.approved, resources, ...dateDefaults }, metadata, decodeFieldLookupSources(reads.lookupSources ?? [])).candidate;
        }
        if ('filter' in input && !input.fieldSource) {
            const wire = decodeDocumentLayout(reads.child, input.target, 'View'), content = canonicalJson(asJson(wire));
            resources = [...resources, { relativePath: DOCUMENT_LAYOUT_CARRIER_PATH, content, contentHash: bytesHash(content), kind: 'Default' }];
            return facade.viewFilter(input.target, decodeUatView(wire, input.target).definition, { listId: input.target.listId, fields: [], definitionProof: 'HardValidatedFixedRequest' }, input.filter, metadata, resources).candidate;
        }
        if (input.kind === 'View' && 'layoutChange' in input) {
            requireValue(reads.objects !== undefined && Array.isArray(reads.views), 'DocumentLayoutContextMissing', 'objects/views');
            const wire = decodeDocumentLayout(reads.child, input.target, 'View');
            const decoded = decodeUatView(wire, input.target);
            const layouts = [decoded, ...reads.views.map(response => {
                    const body = documentReadBody(response), raw = object(body.Layout, 'Layout');
                    requireValue(typeof raw.LayoutID === 'string' && raw.LayoutID !== input.target.objectId, 'DocumentLayoutContextIncomplete', 'views');
                    const neighborTarget = { ...input.target, objectId: int64(raw.LayoutID) };
                    return decodeUatView(decodeDocumentLayout(response, neighborTarget, 'View'), neighborTarget);
                })];
            const index = documentReadBody(reads.objects);
            const decodedMetadata = decodeUatLayoutMetadataRead(documentReadBody(reads.metadata), { applicationId: input.target.applicationId, listId: input.target.listId, listType: 16 });
            const context = decodeUatLayoutContext(input.target, decodedMetadata.definitions, index, layouts);
            const change = { target: input.target, baseline: decoded.definition,
                baselineEvidence: { source: 'McpRead', complete: true, contentHash: sha256(contentDigest(canonicalJson(decoded.definition))) },
                context, change: input.layoutChange };
            const prepared = prepareViewLayoutUpdate(change, resources);
            const content = canonicalJson(asJson(wire));
            const withCarrier = { ...prepared, input: { ...prepared.input, resources: [...prepared.input.resources,
                        { relativePath: DOCUMENT_LAYOUT_CARRIER_PATH, content, contentHash: bytesHash(content), kind: 'Default' }] } };
            return withCarrier;
        }
        if ('fieldSource' in input && input.fieldSource) {
            exact(input.fieldSource, ['stepKey', 'attempt'], [], 'fieldSource');
            requireValue(dependencies.includes(input.fieldSource.stepKey), 'DocumentFieldDependencyMissing', 'fieldSource');
            const ids = input.kind === 'Notification' ? input.input.scope?.fieldIds : input.fieldIds;
            requireValue(Array.isArray(ids) && new Set(ids).size === ids.length, 'DocumentFieldContextMissing', 'fieldIds');
            const fields = [];
            for (const id of ids) {
                signal?.throwIfAborted();
                fields.push(await this.confirmedField(store, input.fieldSource.stepKey, input.fieldSource.attempt, id, signal));
                signal?.throwIfAborted();
            }
            if (input.kind === 'Notification')
                return facade.notification({ ...input.input, target: input.target, fields, resources }, metadata).candidate;
            const wire = decodeDocumentLayout(reads.child, input.target, input.kind);
            const content = canonicalJson(asJson(wire));
            resources = [...resources, { relativePath: DOCUMENT_LAYOUT_CARRIER_PATH, content, contentHash: bytesHash(content), kind: 'Default' }];
            if (input.kind === 'View') {
                const baseline = decodeUatView(wire, input.target).definition;
                const context = { listId: input.target.listId, fields, definitionProof: 'HardValidatedFixedRequest' };
                return 'filter' in input ? facade.viewFilter(input.target, baseline, context, input.filter, metadata, resources).candidate
                    : facade.viewColumns(input.target, baseline, context, input.columns, metadata, resources);
            }
            const decoded = decodeFormUpdateLayout(wire, input.target);
            exact(input.content, 'definition' in input.content ? ['definition', 'changedPaths'] : ['contentControlId', 'controlIds'], [], 'content');
            return 'definition' in input.content
                ? facade.formUpdate(input.target, decoded.definition, input.content.definition, fields, input.content.changedPaths, metadata, resources)
                : facade.formInsertion({ target: input.target, baseline: decoded.definition, fields, resources, ...input.content }, metadata).candidate;
        }
        requireValue('title' in input && (input.kind === 'View' || input.kind === 'Form'), 'DocumentPreparationIncomplete', 'input');
        return facade.layoutTitle(input.target, input.kind, decodeDocumentLayout(reads.child, input.target, input.kind), input.title, metadata, resources);
    }
    async prepare(store, revision, stepKey, attempt, input, reads, sources, signal) {
        signal?.throwIfAborted();
        input = deepFreeze(structuredClone(input));
        reads = deepFreeze(structuredClone(reads));
        sources = deepFreeze(structuredClone(sources));
        if (this.publication) {
            requireValue(this.publishedOperation(input.kind, input.operation), 'DocumentReleaseScopeUnavailable', 'documentInput');
            if (input.kind === 'DocumentLibrary' && input.operation === 'Create')
                requireValue(input.initializeSystemFields === true, 'DocumentSafeCreateUnconfirmed', 'initializeSystemFields');
        }
        exact(input, ['kind', 'operation', 'target', ...(input.kind === 'DocumentLibrary' ? input.operation === 'Create' ? ['title', 'description'] : ['patch']
                : input.kind === 'Fields' ? ['additions', 'approved'] : input.kind === 'Notification' ? ['input', 'fieldSource']
                    : 'layoutChange' in input ? ['layoutChange']
                        : 'filter' in input ? input.fieldSource ? ['fieldSource', 'fieldIds', 'filter'] : ['filter']
                            : 'fieldSource' in input ? ['fieldSource', 'fieldIds', input.kind === 'Form' ? 'content' : 'columns'] : ['title'])], input.kind === 'DocumentLibrary' && input.operation === 'Create' ? ['initializeSystemFields'] : [], 'documentInput');
        if ('initializeSystemFields' in input)
            requireValue(input.initializeSystemFields === true, 'DocumentSafeCreateUnconfirmed', 'initializeSystemFields');
        const started = performance.now();
        this.logger?.log({ level: 'INFO', event: 'stage.started', component: 'Runtime', phase: 'prepare', details: { objectKind: input.kind } });
        try {
            const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey);
            signal?.throwIfAborted();
            requireValue(same(run.identity, this.identity) && run.revision === revision && step && same(requireListTarget(step.definition.target), input.target)
                && step.definition.objectKind === input.kind && step.definition.operation === input.operation, 'DocumentStepBindingMismatch', 'step');
            const dateDefaults = input.kind === 'Fields' ? captureListFieldDatePreparation(input.additions, this.dateContext) : {};
            const resources = await this.resources(sources, input, reads, dateDefaults, signal);
            signal?.throwIfAborted();
            let built = await this.build(store, input, reads, resources, step.definition.dependencyStepKeys, dateDefaults, signal);
            signal?.throwIfAborted();
            if (built.input.baseline)
                built = { ...built, baselineEvidence: { source: 'McpRead', complete: true, contentHash: contentHash(asJson(built.input.baseline)) } };
            const args = encodeDocument(built), binding = bindingFor(input.kind, input.operation, this.identity.host, this.publication !== undefined);
            // An interrupted local preparation may already have recorded the read action.
            const boundRun = currentAttempt(step).readAction ? run
                : (await store.bindDocumentReads(this.identity, revision, stepKey, attempt, binding, sources, signal)).run;
            signal?.throwIfAborted();
            const context = canonicalJson(asJson({ input, reads,
                ...(dateDefaults.currentTime === undefined ? {} : { dateDefaults }),
                ...(input.kind === 'DocumentLibrary' && input.operation === 'Create' && input.initializeSystemFields === true
                    ? { createConfirmationHash: DOCUMENT_CREATE_CONFIRMATION_HASH } : {}) }));
            built = { ...built, input: { ...built.input, resources: [...built.input.resources,
                        { relativePath: 'defaults/datalist/document/fixed-read.json', content: context, contentHash: bytesHash(context), kind: 'Default' }] } };
            const request = fixRequest({ candidate: built, binding, arguments: args, resourceSnapshotHash: contentHash(asJson(sources.map(s => s.ref.snapshotHash))),
                validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: contentHash(asJson(operationFor(input).InputSchema)),
                    policy: 'ProductChangeScopedCompatibility', checkedPaths: built.input.changedPaths } });
            const saved = await store.prepareRequest(this.identity, boundRun.revision, stepKey, attempt, request, sources, signal);
            signal?.throwIfAborted();
            this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', phase: 'prepare', status: 'HardValidated', details: {
                    durationMs: performance.now() - started, objectKind: input.kind, modelCalls: 0, toolCalls: 0, payloadRemoved: 0
                } });
            return { run: saved, fixedRequest: request, nativeCreate: input.kind === 'DocumentLibrary' && input.operation === 'Create' && input.initializeSystemFields === true };
        }
        catch (error) {
            this.logger?.log({ level: signal?.aborted ? 'INFO' : 'ERROR', event: 'stage.finished', component: 'Runtime', phase: 'prepare', status: signal?.aborted ? 'Cancelled' : 'Failed', details: {
                    durationMs: performance.now() - started, errorCode: signal?.aborted ? 'DocumentPreparationCancelled' : error instanceof ProtocolError ? error.code : 'DocumentPreparationFailed'
                } });
            throw error;
        }
    }
    async fixed(store, stepKey, attempt, signal) {
        signal?.throwIfAborted();
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
        signal?.throwIfAborted();
        requireValue(same(run.identity, this.identity) && current?.attempt === attempt && step && request && request.binding.adapterBinding === pins.adapterBinding
            && same(request.candidate.input.target, requireListTarget(step.definition.target)) && same(request.arguments, encodeDocument(request.candidate)), 'DocumentMissingFixedRequest', 'request');
        if (this.publication) {
            const input = request.candidate.input;
            requireValue((input.objectKind === 'DocumentLibrary' || input.objectKind === 'Fields' || input.objectKind === 'View'
                || input.objectKind === 'Form' || input.objectKind === 'Notification') && (input.operation === 'Create' || input.operation === 'Update')
                && this.publishedOperation(input.objectKind, input.operation)
                && same(request.binding, bindingFor(input.objectKind, input.operation, this.identity.host, true)), 'DocumentReleaseScopeUnavailable', 'request.binding');
        }
        const context = request.candidate.input.resources.filter(r => r.relativePath === 'defaults/datalist/document/fixed-read.json');
        validateResourceContents(request.candidate.input.resources);
        requireValue(context.length === 1 && current.readAction, 'DocumentReadPreparationBindingMismatch', 'context');
        const retained = object(JSON.parse(context[0].content), 'context');
        if (this.publication)
            requireValue(retained.input !== undefined && retained.reads !== undefined, 'DocumentReadPreparationBindingMismatch', 'input/reads');
        // Historical title-only requests lack the offline reconstruction input.
        if (retained.input !== undefined) {
            const input = retained.input;
            requireValue(same(input.target, step.definition.target) && input.kind === step.definition.objectKind && input.operation === step.definition.operation
                && retained.reads !== undefined, 'DocumentReadPreparationBindingMismatch', 'input/reads');
            const resources = request.candidate.input.resources.filter(r => !['defaults/datalist/document/fixed-read.json', DOCUMENT_LAYOUT_CARRIER_PATH].includes(r.relativePath));
            const expected = await this.build(store, input, retained.reads, resources, step.definition.dependencyStepKeys, (retained.dateDefaults ?? {}), signal);
            signal?.throwIfAborted();
            requireValue(same(expected.input.definition, request.candidate.input.definition) && same(expected.input.baseline ?? null, request.candidate.input.baseline ?? null)
                && same(expected.input.changedPaths, request.candidate.input.changedPaths) && same(expected.input.references, request.candidate.input.references), 'DocumentReconstructionMismatch', 'candidate');
        }
        return { run, step, current, request };
    }
    async restorePrepared(store, revision, stepKey, attempt, signal) {
        signal?.throwIfAborted();
        await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal);
        signal?.throwIfAborted();
        const fixed = await this.fixed(store, stepKey, attempt, signal);
        signal?.throwIfAborted();
        requireValue(fixed.run.revision === revision, 'RevisionConflict', 'revision');
        return deepFreeze(structuredClone(fixed.request));
    }
    async verifyCreate(store, revision, stepKey, attempt, reads, signal) {
        const fixed = await this.fixed(store, stepKey, attempt, signal), input = fixed.request.candidate.input;
        const receipt = fixed.current.result?.receipt;
        requireValue(fixed.run.revision === revision && input.objectKind === 'DocumentLibrary' && input.operation === 'Create'
            && fixed.current.state === 'Succeeded' && receipt?.kind === 'McpList' && receipt.Kind === 'List'
            && receipt.ListId === input.target.listId && same(receipt.ObjectIds, [input.target.listId]), 'DocumentCreateNotReceiptConfirmed', 'run');
        const { applicationId, listId } = input.target;
        const args = { applicationId, listId };
        const library = { receipt, readVerified: reads !== undefined };
        if (!reads)
            return { status: 'NeedsReads', library, calls: [
                    { toolName: 'appbuilder_list_metadata_get', arguments: args },
                    { toolName: 'appbuilder_list_objects_list', arguments: args },
                ], remoteWrite: false };
        exact(reads, ['metadata', 'objects'], ['view'], 'documentReadback');
        const metadata = documentReadBody(reads.metadata);
        decodeUatLayoutMetadataRead(metadata, { ...args, listType: 16 });
        requireValue(metadata.Title === input.definition.Title, 'DocumentReadbackTitleMismatch', 'metadata/Title');
        const index = documentReadBody(reads.objects);
        requireValue(Array.isArray(index.Items) && (index.TotalCount === undefined || index.TotalCount === index.Items.length), 'DocumentReadbackIndexIncomplete', 'objects/Items');
        const defaults = index.Items.map(item => object(item, 'objects/Items')).filter(item => item.Kind === 'View' && item.IsDefault === true);
        if (!defaults.length)
            return { status: 'Partial', library, missing: ['DefaultView'], remoteWrite: false };
        requireValue(defaults.length === 1, 'DocumentReadbackDefaultViewAmbiguous', 'objects/Items');
        const objectId = int64(defaults[0].ObjectID);
        const view = { ...args, objectId, kind: 'View' };
        if (!reads.view)
            return { status: 'NeedsReads', library,
                calls: [{ toolName: 'appbuilder_list_object_get', arguments: view }], remoteWrite: false };
        const saved = decodeUatView(documentReadBody(reads.view).Layout, { ...input.target, objectId }).definition;
        requireValue(saved.IsDefault === true, 'DocumentReadbackDefaultViewMismatch', 'view/IsDefault');
        const actualUrl = saved.Ext1 == null ? null : object(saved.Ext1, 'view/Ext1').Url ?? null;
        if (actualUrl !== 'default')
            return { status: 'Partial', library, missing: ['DefaultViewUrl'],
                defaultView: { objectId, actualUrl, expectedUrl: 'default' }, remoteWrite: false };
        const viewStep = fixed.run.steps.find(step => step.definition.objectKind === 'View'
            && same(step.definition.target, { ...input.target, objectId }));
        const viewResult = viewStep && currentAttempt(viewStep).result;
        const viewReceipt = viewResult?.status === 'Succeeded' && viewResult.receipt?.kind === 'McpList' && viewResult.receipt.Kind === 'View'
            && viewResult.receipt.ListId === listId && same(viewResult.receipt.ObjectIds, [objectId]) ? viewResult.receipt : null;
        return { status: 'ReadVerified', library, defaultView: { objectId, title: saved.Title, receipt: viewReceipt, readVerified: true }, remoteWrite: false };
    }
    async submitHandoff(store, revision, stepKey, attempt, signal) {
        signal?.throwIfAborted();
        const fixed = await this.fixed(store, stepKey, attempt, signal);
        signal?.throwIfAborted();
        if (fixed.step.definition.objectKind === 'DocumentLibrary' && fixed.step.definition.operation === 'Create')
            validateDocumentCreateSubmission(fixed.request);
        const result = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', fixed.request.binding, connectionOf(this.identity), signal);
        signal?.throwIfAborted();
        return result;
    }
    async dispatchGate(store, revision, action, signal) {
        signal?.throwIfAborted();
        const fixed = await this.fixed(store, action.stepKey, action.attempt, signal);
        signal?.throwIfAborted();
        requireValue(action.kind === 'Submit' && same(action.identity, this.identity) && same(action.binding, fixed.request.binding), 'DocumentActionBindingMismatch', 'action');
        if (fixed.step.definition.objectKind === 'DocumentLibrary' && fixed.step.definition.operation === 'Create')
            validateDocumentCreateSubmission(fixed.request);
        const claim = await store.claimNativeDispatch(this.identity, revision, action, signal);
        signal?.throwIfAborted();
        return { ...claim, call: { action, toolName: action.binding.toolName, registeredToolName: registeredTool(action.binding.toolName),
                declarationHash: action.binding.contractHash, arguments: claim.request.arguments }, dispatch: 'native-host-once', authorization: 'required-at-host' };
    }
    async submitApprovedCreate(store, revision, stepKey, attempt, host, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, signal);
        const input = request.candidate.input;
        requireValue(input.objectKind === 'DocumentLibrary' && input.operation === 'Create', 'DocumentCreateAuthorizationOutsideScope', 'operation');
        validateDocumentCreateSubmission(request);
        const authorization = deepFreeze({ identity: this.identity, stepKey, attempt, target: input.target, requestHash: request.requestHash,
            declarationHash: request.binding.contractHash });
        let entered = false;
        const result = await host.withAuthorizedDocumentCreate(authorization, async (access) => {
            requireValue(!entered, 'DocumentCreateAuthorizationReentered', 'authorization');
            entered = true;
            requireValue(same(access.authorization, authorization), 'DocumentCreateAuthorizationMismatch', 'authorization');
            requireValue(access.permissionPreflight !== 'Denied', 'DocumentCreatePermissionDenied', 'authorization');
            requireValue(access.permissionPreflight === 'Allowed' || access.permissionPreflight === 'Unavailable', 'InvalidDocumentCreatePreflight', 'authorization');
            const handoff = await this.submitHandoff(store, revision, stepKey, attempt, signal);
            const claim = await this.dispatchGate(store, handoff.run.revision, handoff.action, signal);
            requireValue(claim.request.requestHash === authorization.requestHash && claim.call.registeredToolName === registeredTool('appbuilder_list_write'), 'DocumentCreateAuthorizationMismatch', 'claim');
            let response;
            try {
                signal?.throwIfAborted();
                response = structuredClone(await access.create(deepFreeze({ registeredToolName: claim.call.registeredToolName, arguments: claim.request.arguments }), signal));
                asJson(response);
            }
            catch {
                response = { isError: true };
            }
            const accepted = await this.acceptResponse(store, claim.run.revision, handoff.action, response);
            return { ...accepted, action: handoff.action, automaticReplay: false };
        }, signal);
        requireValue(entered, 'DocumentCreateAuthorizationUnavailable', 'host');
        return result;
    }
    async acceptResponse(store, revision, action, response) {
        const fixed = await this.fixed(store, action.stepKey, action.attempt);
        requireValue(action.kind === 'Submit' && same(action.identity, this.identity) && same(action.binding, fixed.request.binding), 'DocumentActionBindingMismatch', 'action');
        const input = fixed.request.candidate.input, target = requireListTarget(input.target), kind = input.objectKind === 'DocumentLibrary' ? 'List' : input.objectKind;
        const ids = input.objectKind === 'Fields' ? input.definition.Upserts.map(f => f.FieldID) : [target.objectId];
        let result, body;
        try {
            body = parseMcpBody({ ...response, isError: false });
            const expected = { Kind: kind, ListId: target.listId, ObjectIds: ids };
            result = fixed.request.binding.contractHash === DOCUMENT_MCP_CONTRACT_HASHES[fixed.request.binding.toolName]
                ? decodeNumericReceipt(body, 'List', { success: 0, failed: [] }, expected, response.isError === true)
                : decodeStatusReceipt(body, expected, response.isError === true);
        }
        catch {
            result = interruptedSubmission('Transport', 'InvalidDocumentMcpContent');
        }
        if (result.status !== 'Succeeded') {
            try {
                const receipt = { ...object(object(body, 'response').Receipt, 'Receipt'), kind: 'McpList' };
                validateReceipt(receipt);
                const observed = receipt;
                if (observed.Kind === kind && observed.ListId === input.target.listId && observed.ObjectIds.every(id => ids.includes(id)))
                    result = validateResult({ ...result, partialReceipts: [observed] });
            }
            catch { /* Malformed or unrelated observations do not become identity proof. */ }
        }
        if (response.serverRequestId)
            result = validateResult({ ...result, serverRequestId: response.serverRequestId });
        this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', phase: 'receipt', status: result.status,
            context: { requestId: action.operationId, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey: action.stepKey, attempt: action.attempt, actionRef: action.actionRef },
            details: { toolName: action.binding.toolName, actualStatus: result.actualStatus ?? null, automaticReadback: false, automaticReplay: false } });
        return store.acceptReceipt(this.identity, revision, { action, outcome: { result } });
    }
    async confirmedField(store, stepKey, attempt, id, signal) {
        const fixed = await this.fixed(store, stepKey, attempt, signal), input = fixed.request.candidate.input, result = fixed.current.result;
        signal?.throwIfAborted();
        requireValue(input.objectKind === 'Fields' && fixed.current.state === 'Succeeded' && result?.status === 'Succeeded'
            && result.actualStatus === 0 && result.receipt?.kind === 'McpList' && result.receipt.Kind === 'Fields'
            && result.receipt.ListId === input.target.listId && same(result.receipt.ObjectIds, input.definition.Upserts.map(f => f.FieldID)), 'DocumentFieldNotReceiptConfirmed', 'result');
        const fields = input.definition.Upserts.filter(f => f.FieldID === id);
        requireValue(fields.length === 1, 'DocumentFieldReferenceMissing', 'fieldId');
        return deepFreeze({ field: structuredClone(fields[0]), proof: 'WriteAcknowledged', definitionProof: 'HardValidatedFixedRequest',
            isFilterMapping: 'unavailable', actionRef: fixed.current.fileAction.actionRef, runId: fixed.run.identity.runId });
    }
}
