import { performance } from 'node:perf_hooks';
import { buildViewFilter, checkViewPrepareInput, compileViewFilterSchema, finishViewFilter, prepareViewLayoutUpdate, validateViewFilter, withNativeFilterDateSource, encodeNativeViewFilterDateRights } from '../core/index.js';
import { canonicalJson, deepFreeze, exact, ProtocolError, requireValue, sha256 } from '../contracts/values.js';
import { resourceDigest } from './resource-release.js';
import { ExecutionObservation } from './observation.js';
import { VIEW_RULES_HASH } from './view-source.generated.js';
import { nativeLayoutResources } from '../contracts/layout.js';
import { resolveJsonProperty } from '../contracts/json-pointer.js';
import { retainViewNativeDateContext, viewRawFilterBaselinePath, viewRawFilterOutputPath } from './view-date-context.js';
import { NativeFilterConfigureExecution } from './native-filter-configure.js';
export { viewRawFilterBaselinePath, viewRawFilterOutputPath } from './view-date-context.js';
export async function viewResource(options, snapshot, path, kind, filter, signal) {
    const current = options.currentResources?.get(snapshot.ref.snapshotHash);
    if (current)
        return filter ? current.filterSchema(signal) : current.get(path, signal);
    const bound = filter ? await snapshot.resolveSchema({ usage: 'filter-output', agentType: 'FilterPlanningAgent' }, signal) : undefined;
    const document = bound?.document ?? await snapshot.get(path, signal);
    requireValue((!bound || (bound.usage === 'filter-output' && bound.sourcePath === path && bound.sourceHash === document.contentHash))
        && document.relativePath === path && document.kind === kind && resourceDigest(document.content) === document.contentHash, 'ViewSourceMismatch', path);
    return { relativePath: path, kind, content: document.content, contentHash: document.contentHash };
}
export class ViewPreparer {
    options;
    compiler;
    previous;
    constructor(options) {
        this.options = options;
    }
    /** Original requirement bytes enter the complete Source execution before provider JSON projection. */
    async prepareNativeFilterRequirement(path, mode, requirement, source = null, signal) {
        requireValue(this.options.nativeFilterHost, 'DependencyIncomplete', 'nativeFilterExecutionHost');
        signal?.throwIfAborted();
        return new NativeFilterConfigureExecution(this.options.nativeFilterHost).execute(path, mode, requirement, signal, source);
    }
    /** Actual retained child result/continuation data uses the same Source Apply path. */
    async resumeNativeFilterRequirement(state, children, signal) {
        requireValue(this.options.nativeFilterHost, 'DependencyIncomplete', 'nativeFilterExecutionHost');
        signal?.throwIfAborted();
        return new NativeFilterConfigureExecution(this.options.nativeFilterHost).resume(state, children, signal);
    }
    async prepareLayoutUpdate(inputValue, signal) {
        const input = deepFreeze(structuredClone(inputValue)), snapshot = this.options.viewSnapshot;
        requireValue(snapshot.ref.agentType === 'ListLayoutAgent', 'SnapshotBindingMismatch', 'viewSnapshot');
        signal?.throwIfAborted();
        const path = nativeLayoutResources(input.baseline.Type).schema;
        const resources = [await viewResource(this.options, snapshot, path, 'Schema', false, signal)];
        const candidate = { ...prepareViewLayoutUpdate(input, resources), baselineEvidence: input.baselineEvidence };
        signal?.throwIfAborted();
        this.options.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', phase: 'prepare', status: 'HardValidated',
            context: { ...this.options.context, objectKind: 'View', operation: 'Update' }, details: { layoutType: input.baseline.Type, changeKind: input.change.kind } });
        return deepFreeze({ candidate, resources, resourceSnapshotHashes: [snapshot.ref.snapshotHash] });
    }
    /** One public call reads fixed inputs, builds, validates once, checks diff and freezes the artifact. */
    async prepareView(inputValue, fixed, signal) {
        return this.prepare(inputValue, fixed, signal);
    }
    /** Explicit complete Update resolves current metadata and retains the observed native JSON carrier. */
    async prepareFilterUpdate(inputValue, baselineLayoutView, fixed, signal) {
        return this.prepare(inputValue, fixed, signal, baselineLayoutView);
    }
    async prepare(inputValue, fixed, signal, baselineLayoutView) {
        const observation = new ExecutionObservation(this.options.now), total = observation.stage('prepare');
        const context = { ...this.options.context, objectKind: 'View', operation: 'Update' };
        let initialized = false;
        const stage = async (phase, action) => {
            const finish = observation.stage(phase), start = performance.now();
            this.options.logger?.log({ level: 'INFO', event: 'stage.started', component: 'Runtime', context, phase });
            try {
                const value = await action();
                finish('Succeeded');
                this.options.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', context, phase, status: 'Succeeded', durationMs: performance.now() - start });
                return value;
            }
            catch (error) {
                finish('Failed');
                this.options.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', context, phase, status: 'Failed', durationMs: performance.now() - start });
                throw error;
            }
        };
        this.options.logger?.log({ level: 'INFO', event: 'stage.started', component: 'Runtime', context, phase: 'prepare' });
        try {
            checkViewPrepareInput(inputValue);
            const input = structuredClone(inputValue);
            if (baselineLayoutView !== undefined)
                requireValue(canonicalJson(JSON.parse(baselineLayoutView)) === canonicalJson(input.baseline.LayoutView), 'BaselineCodecMismatch', 'baselineLayoutView');
            requireValue(resourceDigest(canonicalJson(input.baseline)) === sha256(input.baselineEvidence.contentHash), 'BaselineHashMismatch', 'baselineEvidence');
            const inputHash = resourceDigest(canonicalJson((baselineLayoutView === undefined ? input : { input, baselineLayoutView })));
            const { viewSnapshot, filterSnapshot } = this.options;
            requireValue(filterSnapshot, 'SnapshotBindingMismatch', 'filterSnapshot');
            requireValue(viewSnapshot.ref.agentType === 'ListLayoutAgent' && filterSnapshot.ref.agentType === 'FilterPlanningAgent'
                && canonicalJson(viewSnapshot.ref.release) === canonicalJson(filterSnapshot.ref.release), 'SnapshotBindingMismatch', 'snapshots');
            const schemas = await stage('read', async () => {
                const filter = await viewResource(this.options, filterSnapshot, 'schemas/data-filter/schema.json', 'Schema', true, signal);
                const layoutPath = nativeLayoutResources(input.baseline.Type).schema;
                const layout = await viewResource(this.options, viewSnapshot, layoutPath, 'Schema', false, signal);
                return { filter, layout };
            });
            const resourceSnapshotHashes = [sha256(viewSnapshot.ref.snapshotHash), sha256(filterSnapshot.ref.snapshotHash)];
            const resources = [schemas.filter, schemas.layout];
            const nativeDateEnvironment = retainViewNativeDateContext(this.options, resources);
            if (baselineLayoutView !== undefined)
                resources.push({ relativePath: viewRawFilterBaselinePath, content: baselineLayoutView,
                    contentHash: resourceDigest(baselineLayoutView), kind: 'Default' });
            const validator = await stage('compile', () => {
                const reused = this.compiler?.hash === schemas.filter.contentHash;
                const finish = observation.stage('startup');
                if (!reused) {
                    initialized = true;
                    this.compiler = { hash: schemas.filter.contentHash, validator: compileViewFilterSchema(JSON.parse(schemas.filter.content)) };
                }
                finish('Succeeded', { initializations: reused ? 0 : 1, reuses: reused ? 1 : 0 });
                return this.compiler.validator;
            });
            const reusable = fixed ?? (this.previous?.inputHash === inputHash ? this.previous : undefined);
            const rightReplacements = new Set();
            if (reusable && baselineLayoutView !== undefined) {
                const rebuilt = buildViewFilter(input, rightReplacements, baselineLayoutView);
                requireValue(canonicalJson(rebuilt.definition) === canonicalJson(reusable.candidate.input.definition)
                    && canonicalJson(rebuilt.allocatedKeys) === canonicalJson(reusable.allocatedKeys), 'FixedArtifactMismatch', 'filterDefinition');
                const rawOutput = encodeNativeViewFilterDateRights(baselineLayoutView, rebuilt.definition.LayoutView, input.approvedPaths[0].slice('/LayoutView'.length), rightReplacements, rebuilt.normalizedCurrentJson);
                resources.push({ relativePath: viewRawFilterOutputPath, content: rawOutput, contentHash: resourceDigest(rawOutput), kind: 'Default' });
            }
            if (reusable) {
                exact(reusable, ['kind', 'policy', 'inputHash', 'candidateHash', 'artifactHash', 'resourceSnapshotHashes', 'schemas', 'rulesHash', 'validationPasses',
                    'candidate', 'diffPaths', 'allocatedKeys', 'projectionIgnored', 'payloadRemoved'], [], 'prepared');
                const { artifactHash, ...material } = reusable;
                requireValue(reusable.kind === 'PreparedView' && reusable.inputHash === inputHash && reusable.rulesHash === VIEW_RULES_HASH
                    && resourceDigest(canonicalJson(material)) === artifactHash
                    && resourceDigest(canonicalJson(reusable.candidate.input.definition)) === reusable.candidateHash
                    && canonicalJson(reusable.resourceSnapshotHashes) === canonicalJson(resourceSnapshotHashes)
                    && canonicalJson(reusable.schemas) === canonicalJson(resources), 'FixedArtifactMismatch', 'prepared');
            }
            let prepared;
            const reusedValidation = reusable !== undefined && reusable === this.previous;
            if (reusedValidation)
                prepared = reusable;
            else {
                // A persisted fixed artifact has no in-process validation record: revalidate its frozen definition without allocating keys.
                const built = await stage('build', () => reusable ? { definition: structuredClone(reusable.candidate.input.definition), allocatedKeys: [...reusable.allocatedKeys] }
                    : buildViewFilter(input, rightReplacements, baselineLayoutView));
                if (!reusable && baselineLayoutView !== undefined) {
                    const rawOutput = encodeNativeViewFilterDateRights(baselineLayoutView, built.definition.LayoutView, input.approvedPaths[0].slice('/LayoutView'.length), rightReplacements, built.normalizedCurrentJson);
                    resources.push({ relativePath: viewRawFilterOutputPath, content: rawOutput, contentHash: resourceDigest(rawOutput), kind: 'Default' });
                }
                const rawOutput = resources.find(resource => resource.relativePath === viewRawFilterOutputPath)?.content;
                const dateEnvironment = rawOutput === undefined ? nativeDateEnvironment : withNativeFilterDateSource(nativeDateEnvironment, rawOutput, input.approvedPaths[0].slice('/LayoutView'.length));
                const projectionIgnored = await stage('validate', () => validateViewFilter(input, built.definition, validator, dateEnvironment));
                const result = await stage('diff', () => finishViewFilter(input, built, resources, projectionIgnored));
                const material = { ...result, kind: 'PreparedView', policy: 'ProductChangeScopedCompatibility', inputHash,
                    candidateHash: resourceDigest(canonicalJson(built.definition)), resourceSnapshotHashes, schemas: resources,
                    rulesHash: sha256(VIEW_RULES_HASH), validationPasses: 1 };
                prepared = { ...material, artifactHash: resourceDigest(canonicalJson(material)) };
                if (reusable)
                    requireValue(prepared.artifactHash === reusable.artifactHash, 'FixedArtifactMismatch', 'prepared');
                prepared = deepFreeze(prepared);
                this.previous = prepared;
            }
            signal?.throwIfAborted();
            total('Prepared', { modelCalls: 0, mcpCalls: 0, fileWrites: 0 });
            requireValue(prepared.candidate.input.objectKind === 'View', 'FixedArtifactMismatch', 'objectKind');
            const definition = prepared.candidate.input.definition;
            const statistics = observation.summary('Prepared', { fields: input.fields.values.length, nodes: resolveJsonProperty(definition, input.approvedPaths[0]).current.reduce((count, node) => count + 1 + (node.conditions?.length ?? 0), 0),
                inputBytes: Buffer.byteLength(canonicalJson(input)), artifactBytes: Buffer.byteLength(canonicalJson(prepared)),
                temperature: initialized ? 'cold' : 'warm' });
            this.options.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', context: { ...context, artifactHash: prepared.artifactHash }, phase: 'prepare', status: 'Prepared', durationMs: statistics.durationMs });
            this.options.logger?.log({ level: 'INFO', event: 'run.statistics', component: 'Runtime', context, ...statistics });
            return { prepared, statistics, validationCalls: reusedValidation ? 0 : 1, allocatedKeyCount: reusable ? 0 : prepared.allocatedKeys.length };
        }
        catch (error) {
            total('Failed');
            this.options.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'Runtime', context, phase: 'prepare', status: 'Failed',
                errorCode: error instanceof ProtocolError ? error.code : 'ViewPrepareFailed', retryDisposition: 'none', details: { invalidPaths: error instanceof ProtocolError ? [error.path] : [] } });
            const statistics = observation.summary('Failed');
            this.options.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', context, phase: 'prepare', status: 'Failed', durationMs: statistics.durationMs });
            this.options.logger?.log({ level: 'INFO', event: 'run.statistics', component: 'Runtime', context, ...statistics });
            throw error;
        }
    }
}
