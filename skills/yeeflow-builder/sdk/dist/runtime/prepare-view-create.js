import { performance } from 'node:perf_hooks';
import { buildViewCreate, checkViewCreateInput, compileViewFilterSchema, finishViewCreate } from '../core/index.js';
import { canonicalJson, deepFreeze, exact, ProtocolError, requireValue } from '../contracts/values.js';
import createSource from '../contracts/view-create-source.generated.js';
import { viewResource } from './prepare-view.js';
import { contentHash } from './protocol.js';
import { retainViewNativeDateContext } from './view-date-context.js';
import { ExecutionObservation } from './observation.js';
import { VIEW_RULES_HASH } from './view-source.generated.js';
import { UAT_VIEW_REVISION_20261106, VIEW_CREATE_REVISION_20261106_RULES_HASH } from './uat-view-revision.js';
import { nativeLayoutResources } from '../contracts/layout.js';
const json = (value) => value;
export const VIEW_CREATE_RULES_HASH = contentHash({ create: createSource.rulesHash, filter: VIEW_RULES_HASH, contract: createSource.operationHash });
export const viewCreateMetadataHash = (input) => contentHash(json({ owner: input.owner, fields: input.fields,
    ...(input.layout === undefined ? {} : { layoutContext: input.layout.context }) }));
/** Independent complete Create preparation; never invokes the Update preparer with a synthetic baseline. */
export class ViewCreatePreparer {
    options;
    validator;
    previous;
    rulesHash;
    constructor(options, revision) {
        this.options = options;
        requireValue(revision === undefined || revision === UAT_VIEW_REVISION_20261106.snapshotHash, 'OperationContractMismatch', 'create.revision');
        this.rulesHash = revision === undefined ? VIEW_CREATE_RULES_HASH : VIEW_CREATE_REVISION_20261106_RULES_HASH;
    }
    async prepareCreate(inputValue, fixed, signal) {
        const observation = new ExecutionObservation(this.options.now), total = observation.stage('prepare'), start = performance.now();
        const context = { ...this.options.context, objectKind: 'View', operation: 'Create' };
        this.options.logger?.log({ level: 'INFO', event: 'stage.started', component: 'Runtime', context, phase: 'prepare' });
        try {
            signal?.throwIfAborted();
            checkViewCreateInput(inputValue);
            const input = structuredClone(inputValue), inputHash = contentHash(json(input));
            requireValue(viewCreateMetadataHash(input) === input.metadataEvidence.contentHash, 'MetadataHashMismatch', 'metadataEvidence');
            const { viewSnapshot, filterSnapshot } = this.options;
            requireValue(filterSnapshot, 'SnapshotBindingMismatch', 'filterSnapshot');
            requireValue(viewSnapshot.ref.agentType === 'ListLayoutAgent' && filterSnapshot.ref.agentType === 'FilterPlanningAgent'
                && canonicalJson(json(viewSnapshot.ref.release)) === canonicalJson(json(filterSnapshot.ref.release)), 'SnapshotBindingMismatch', 'snapshots');
            const filter = await viewResource(this.options, filterSnapshot, 'schemas/data-filter/schema.json', 'Schema', true, signal);
            const paths = nativeLayoutResources(input.layout?.type ?? 0);
            const layout = await viewResource(this.options, viewSnapshot, paths.schema, 'Schema', false, signal);
            const resources = [filter, layout];
            if (input.layout) {
                resources.push(await viewResource(this.options, viewSnapshot, paths.sample, 'Sample', false, signal));
            }
            const resourceSnapshotHashes = [viewSnapshot.ref.snapshotHash, filterSnapshot.ref.snapshotHash];
            if (input.target.listType === 16) {
                const listSnapshot = this.options.listSnapshot;
                requireValue(listSnapshot && listSnapshot.ref.agentType === 'ListAgent' && canonicalJson(json(listSnapshot.ref.release)) === canonicalJson(json(viewSnapshot.ref.release)), 'SnapshotBindingMismatch', 'listSnapshot');
                resources.push(await viewResource(this.options, listSnapshot, 'samples/datalist/listinfo/library-list-system-fields.json', 'Sample', false, signal));
                resourceSnapshotHashes.push(listSnapshot.ref.snapshotHash);
            }
            const dateEnvironment = retainViewNativeDateContext(this.options, resources);
            const cold = !this.validator;
            this.validator ??= compileViewFilterSchema(JSON.parse(filter.content));
            const reusable = fixed ?? (this.previous?.inputHash === inputHash ? this.previous : undefined);
            if (reusable) {
                exact(reusable, ['kind', 'policy', 'inputHash', 'candidateHash', 'artifactHash', 'resourceSnapshotHashes', 'schemas', 'rulesHash', 'validationPasses',
                    'candidate', 'diffPaths', 'allocatedKeys', 'projectionIgnored', 'payloadRemoved'], [], 'prepared');
                const { artifactHash, ...material } = reusable;
                requireValue(reusable.kind === 'PreparedView' && reusable.policy === 'ProductStrict' && reusable.inputHash === inputHash && reusable.validationPasses === 1
                    && reusable.rulesHash === this.rulesHash && contentHash(json(material)) === artifactHash
                    && contentHash(json(reusable.candidate.input.definition)) === reusable.candidateHash
                    && canonicalJson(reusable.resourceSnapshotHashes) === canonicalJson(resourceSnapshotHashes)
                    && canonicalJson(json(reusable.schemas)) === canonicalJson(json(resources)), 'FixedArtifactMismatch', 'prepared');
            }
            let prepared;
            const reusedValidation = reusable !== undefined && reusable === this.previous;
            if (reusedValidation)
                prepared = reusable;
            else {
                const built = reusable ? { definition: structuredClone(reusable.candidate.input.definition), allocatedKeys: [...reusable.allocatedKeys] } : buildViewCreate(input, resources);
                const result = finishViewCreate(input, built, resources, this.validator, dateEnvironment);
                const material = { ...result, kind: 'PreparedView', policy: 'ProductStrict', inputHash, candidateHash: contentHash(json(built.definition)),
                    resourceSnapshotHashes, schemas: resources, rulesHash: this.rulesHash, validationPasses: 1 };
                prepared = deepFreeze({ ...material, artifactHash: contentHash(json(material)) });
                if (reusable)
                    requireValue(prepared.artifactHash === reusable.artifactHash, 'FixedArtifactMismatch', 'prepared');
                this.previous = prepared;
            }
            signal?.throwIfAborted();
            total('Prepared', { modelCalls: 0, mcpCalls: 0, fileWrites: 0 });
            const statistics = observation.summary('Prepared', { fields: input.fields.values.length, inputBytes: Buffer.byteLength(canonicalJson(json(input))),
                artifactBytes: Buffer.byteLength(canonicalJson(json(prepared))), temperature: cold ? 'cold' : 'warm' });
            this.options.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', context: { ...context, artifactHash: prepared.artifactHash }, phase: 'prepare', status: 'Prepared', durationMs: performance.now() - start });
            this.options.logger?.log({ level: 'INFO', event: 'run.statistics', component: 'Runtime', context, ...statistics });
            return { prepared, statistics, validationCalls: reusedValidation ? 0 : 1, allocatedKeyCount: reusable ? 0 : prepared.allocatedKeys.length };
        }
        catch (error) {
            total('Failed');
            this.options.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'Runtime', context, phase: 'prepare', status: 'Failed',
                errorCode: error instanceof ProtocolError ? error.code : 'ViewCreatePrepareFailed', retryDisposition: 'none', details: { invalidPaths: error instanceof ProtocolError ? [error.path] : [] } });
            throw error;
        }
    }
}
