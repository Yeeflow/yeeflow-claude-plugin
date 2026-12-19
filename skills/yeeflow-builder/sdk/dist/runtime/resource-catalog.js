import { performance } from 'node:perf_hooks';
import { deepFreeze, object, requireValue, sha256, ProtocolError } from '../contracts/values.js';
import { catalogKind, normalizedScopes, resourcePath, scopeAllows, rankBuilderResourceDocuments, projectProviderSchema, builderResourcePath, builderScopeAllows, builderOrdinalCase } from '../resources/index.js';
import { ResourceFileCache } from './resource-file-cache.js';
import { canonicalReleaseJson, parseReleaseBytes, resourceDigest } from './resource-release.js';
import { buildBuilderInstructions } from '../core/index.js';
import { isBuilderWhitespace } from '../contracts/text.js';
const parseDocumentJson = (text) => JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
/** Retention bounds never reject a read/compile. Values exceeding them are returned uncached. */
class BoundedCache {
    maxEntries;
    maxBytes;
    values = new Map();
    bytes = 0;
    constructor(maxEntries = 32, maxBytes = 4 * 1024 * 1024) {
        this.maxEntries = maxEntries;
        this.maxBytes = maxBytes;
    }
    get(key) {
        const entry = this.values.get(key);
        if (!entry)
            return undefined;
        this.values.delete(key);
        this.values.set(key, entry);
        return entry.value;
    }
    set(key, value, bytes) {
        if (bytes > this.maxBytes)
            return;
        const previous = this.values.get(key);
        if (previous) {
            this.bytes -= previous.bytes;
            this.values.delete(key);
        }
        while (this.values.size >= this.maxEntries || this.bytes + bytes > this.maxBytes) {
            const first = this.values.keys().next().value, entry = this.values.get(first);
            this.values.delete(first);
            this.bytes -= entry.bytes;
        }
        this.values.set(key, { value, bytes });
        this.bytes += bytes;
    }
}
export class LocalResourceCatalog {
    lock;
    fileCache;
    release;
    documents = new BoundedCache(64);
    parsed = new BoundedCache();
    compiled = new BoundedCache();
    compiling = new Map();
    compilerIds = new WeakMap();
    compilerCount = 0;
    releaseDirectory;
    constructor(options) {
        // A directory alone cannot select a version or trust a replaced lock.
        requireValue(options.lock.formatVersion === '1.0' && options.lock.sdkVersion === '0.1.0' && options.lock.protocolVersion === '1.0'
            && /^(?:uat|production)-[a-f0-9]{64}$/.test(options.lock.resourceVersion), 'ReleaseVersionMismatch', 'lock');
        sha256(options.lock.packageSha256);
        sha256(options.lock.manifestSha256);
        this.releaseDirectory = options.releaseDirectory;
        this.lock = deepFreeze(structuredClone(options.lock));
        this.fileCache = options.fileCache ?? new ResourceFileCache();
    }
    /** Integrity check only; returns no scoped resource content. */
    async verifyRelease(signal) { await this.#verified(() => { }, signal); signal?.throwIfAborted(); }
    /** Fixed publication metadata for trusted service preparation; this does not grant searchable scopes. */
    async getReleaseManifest(signal) {
        const release = await this.#verified(() => { }, signal);
        signal?.throwIfAborted();
        return release.manifest;
    }
    /** New preparation against a local Builder root must match all current source bytes.
     * Restore paths deliberately use only the original immutable publication. */
    async verifyCurrentSource(resourceRoot, signal) {
        const manifest = await this.getReleaseManifest(signal), inventory = manifest.sourceInventory?.resources;
        requireValue(inventory, 'CompleteCurrentResourcePublicationRequired', 'resources');
        const list = async () => (await this.fileCache.list(resourceRoot, '', () => { }, signal))
            .filter(path => !['.gitkeep', '.ds_store'].includes(path.split('/').at(-1).toLowerCase()));
        const expected = inventory.map(file => file.path);
        requireValue(canonicalReleaseJson(await list()) === canonicalReleaseJson(expected), 'ResourceSourceOutOfDate', 'resources inventory');
        for (const file of inventory) {
            const current = await this.fileCache.read({ root: resourceRoot, relativePath: file.path, namespace: 'current-source',
                authorize: () => { }, ...(signal ? { signal } : {}) });
            requireValue(current.length === file.length && current.contentHash === file.sha256, 'ResourceSourceOutOfDate', file.path);
        }
        requireValue(canonicalReleaseJson(await list()) === canonicalReleaseJson(expected), 'ResourceSourceChangedDuringCheck', 'resources inventory');
    }
    async #verified(authorize, signal) {
        authorize();
        signal?.throwIfAborted();
        const root = this.releaseDirectory, namespace = this.lock.resourceVersion;
        try {
            const lock = await this.fileCache.read({ root, namespace, relativePath: 'lock.json', authorize,
                expectedHash: resourceDigest(canonicalReleaseJson(this.lock)), ...(signal ? { signal } : {}) });
            const manifest = await this.fileCache.read({ root, namespace, relativePath: 'manifest.json', authorize,
                expectedHash: this.lock.manifestSha256, ...(signal ? { signal } : {}) });
            const pkg = await this.fileCache.read({ root, namespace, relativePath: 'package.json', authorize,
                expectedHash: this.lock.packageSha256, ...(signal ? { signal } : {}) });
            if (!this.release) {
                const start = performance.now(), finish = this.fileCache.telemetry.stage('build');
                try {
                    this.release = parseReleaseBytes(pkg.content, manifest.content, lock.content);
                    this.fileCache.telemetry.record({ phase: 'build', durationMs: performance.now() - start, entries: this.release.files.length,
                        bytes: pkg.length, cache: 'verified-release-miss' }, { initializations: 1 }, finish);
                }
                catch (error) {
                    this.fileCache.telemetry.failed('build', finish, 'ReleaseVerificationFailed');
                    throw error;
                }
            }
            return this.release;
        }
        catch (error) {
            this.release = undefined;
            throw error;
        }
    }
    permission(path, scopes) {
        resourcePath(path);
        const normalized = normalizedScopes(scopes);
        return () => requireValue(catalogKind(path) && scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    }
    file(release, path) {
        const file = release.manifest.files.find(file => file.path === resourcePath(path));
        requireValue(file, 'MissingResource', path);
        return file;
    }
    index(file) {
        return deepFreeze({ relativePath: file.path, kind: catalogKind(file.path) ?? (file.path.startsWith('prompts/') ? 'Prompt' : 'Schema'),
            contentHash: sha256(file.sha256), length: file.length, domain: file.domain });
    }
    document(release, path) {
        const file = this.file(release, path), key = file.path + ':' + file.sha256;
        const start = performance.now(), finish = this.fileCache.telemetry.stage('read');
        const existing = this.documents.get(key);
        if (existing) {
            this.fileCache.telemetry.record({ phase: 'read', durationMs: performance.now() - start, entries: 1, bytes: existing.length, cache: 'document-hit' }, { cacheHits: 1 }, finish);
            return existing;
        }
        try {
            const encoded = release.files.find(entry => entry.path === path);
            const bytes = Buffer.from(encoded.base64, 'base64');
            requireValue(bytes.length === file.length && resourceDigest(bytes) === file.sha256, 'FileHashMismatch', path);
            const content = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
            const decoded = content.charCodeAt(0) === 0xfeff ? content.slice(1) : content;
            requireValue(!isBuilderWhitespace(decoded), 'EmptyResource', path);
            const document = deepFreeze({ ...this.index(file), content });
            this.documents.set(key, document, bytes.length);
            this.fileCache.telemetry.record({ phase: 'read', durationMs: performance.now() - start, entries: 1, bytes: document.length, cache: 'document-miss' }, { cacheMisses: 1 }, finish);
            return document;
        }
        catch (error) {
            this.fileCache.telemetry.failed('read', finish, 'ResourceDecodeFailed');
            throw error;
        }
    }
    page(entries, page) {
        const offset = page.offset ?? 0, limit = page.limit ?? entries.length;
        requireValue(Number.isSafeInteger(offset) && offset >= 0 && Number.isSafeInteger(limit) && limit >= 0
            && (limit > 0 || entries.length === 0), 'InvalidIndexPage', 'catalog');
        const end = Math.min(entries.length, offset + limit);
        const start = performance.now(), finish = this.fileCache.telemetry.stage('build');
        const result = deepFreeze({ entries: entries.slice(offset, end), total: entries.length, ...(end < entries.length ? { nextOffset: end } : {}) });
        this.fileCache.telemetry.record({ phase: 'build', durationMs: performance.now() - start, entries: result.entries.length,
            bytes: Buffer.byteLength(canonicalReleaseJson(result)), cache: 'manifest-index' }, {}, finish);
        return result;
    }
    async get(path, scopes, signal) {
        const release = await this.#verified(this.permission(path, scopes), signal);
        return this.document(release, path);
    }
    /** Exact Provider preload binding. Does not grant access to adjacent Catalog paths. */
    async getAgentPreload(agentType, pathInput, signal) {
        const path = resourcePath(pathInput);
        const release = await this.#verified(() => { }, signal);
        const agent = this.agent(release, agentType);
        if (!catalogKind(path) || !this.file(release, agent.path).references.some(ref => ref.relation === 'preload' && ref.path === path))
            return undefined;
        return this.document(release, path);
    }
    builderDocument(release, path, validateSchema = true, allowEmpty = false) {
        let document;
        try {
            document = this.document(release, path);
        }
        catch (error) {
            if (!(error instanceof ProtocolError) || error.code !== 'EmptyResource')
                throw error;
            if (!allowEmpty)
                throw new Error(`AI Builder resource '${path}' is empty.`);
            const file = this.file(release, path), encoded = release.files.find(file => file.path === path);
            document = { ...this.index(file), content: new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Buffer.from(encoded.base64, 'base64')) };
        }
        const content = document.content.charCodeAt(0) === 0xfeff ? document.content.slice(1) : document.content;
        if (!allowEmpty && isBuilderWhitespace(content))
            throw new Error(`AI Builder resource '${path}' is empty.`);
        if (validateSchema && document.kind === 'Schema' && JSON.parse(content) === null)
            throw new Error(`Schema '${path}' is empty.`);
        return deepFreeze({ kind: document.kind, relativePath: path,
            mediaType: document.kind === 'Schema' ? 'application/schema+json' : path.toLowerCase().endsWith('.json') ? 'application/json' : 'text/markdown',
            content, contentHash: resourceDigest(content) });
    }
    /** Native nullable content contract, with authorization before cache/package I/O. */
    async getBuilderResource(pathInput, scopesInput, signal) {
        const path = builderResourcePath(pathInput), scopes = [...scopesInput];
        if (!catalogKind(path) || !builderScopeAllows(path, scopes))
            return null;
        const release = await this.#verified(() => requireValue(builderScopeAllows(path, scopes), 'ResourceScopeDenied', path), signal);
        const file = release.manifest.files.find(file => builderOrdinalCase(file.path) === builderOrdinalCase(path));
        if (!file)
            return null;
        const document = this.builderDocument(release, file.path);
        return deepFreeze({ ...document, relativePath: path });
    }
    /** Native list returns authorized document contents below a directory, rather than index paging. */
    async listBuilderResources(prefixInput, scopesInput, signal) {
        const prefix = builderResourcePath(prefixInput), scopes = [...scopesInput];
        if (!scopes.length)
            return [];
        const release = await this.#verified(() => { }, signal), normalized = builderOrdinalCase(prefix + '/');
        const documents = release.manifest.files.filter(file => builderOrdinalCase(file.path).startsWith(normalized)
            && catalogKind(file.path) && builderScopeAllows(file.path, scopes)
            && (catalogKind(file.path) !== 'Schema' || file.path.toLowerCase().endsWith('.json')))
            .map(file => { signal?.throwIfAborted(); return this.builderDocument(release, file.path); });
        return deepFreeze(documents);
    }
    /** Native search retains Source scoring, decoded text and the 1..10 clamp. */
    async searchBuilderResources(query, scopesInput, maxResults = 5, signal) {
        requireValue(typeof query === 'string', 'InvalidQuery', 'catalog');
        if (isBuilderWhitespace(query))
            throw new Error("The value cannot be an empty string or composed entirely of whitespace. (Parameter 'query')");
        requireValue(Number.isInteger(maxResults) && maxResults >= -2147483648 && maxResults <= 2147483647, 'InvalidSearchResultLimit', 'maxResults');
        const scopes = [...scopesInput];
        if (!scopes.length)
            return [];
        const release = await this.#verified(() => { }, signal);
        const documents = release.manifest.files.filter(file => catalogKind(file.path) && builderScopeAllows(file.path, scopes)).map(file => {
            signal?.throwIfAborted();
            return { ...this.builderDocument(release, file.path, false, true), length: file.length, domain: file.domain };
        });
        return deepFreeze(rankBuilderResourceDocuments(query, documents).slice(0, Math.max(1, Math.min(10, maxResults))));
    }
    async list(prefix, scopes, signal, page = {}) {
        page = { ...page };
        if (prefix !== '')
            resourcePath(prefix);
        const allowed = normalizedScopes(scopes);
        const release = await this.#verified(() => requireValue(allowed.length > 0, 'ResourceScopeDenied', prefix), signal);
        const entries = release.manifest.files.filter(file => (prefix === '' || file.path === prefix || file.path.startsWith(prefix + '/'))
            && catalogKind(file.path) && scopeAllows(file.path, allowed)
            && (catalogKind(file.path) !== 'Schema' || file.path.endsWith('.json'))).map(file => this.index(file));
        return this.page(entries, page);
    }
    /** Search authorized verified content with Builder's ranking; index paging remains available. */
    async search(query, scopes, signal, page = {}) {
        requireValue(typeof query === 'string' && query.trim(), 'InvalidQuery', 'catalog');
        page = { ...page };
        const allowed = normalizedScopes(scopes);
        const release = await this.#verified(() => requireValue(allowed.length > 0, 'ResourceScopeDenied', 'search'), signal);
        const documents = release.manifest.files.filter(file => catalogKind(file.path) && scopeAllows(file.path, allowed)).map(file => {
            signal?.throwIfAborted();
            return this.document(release, file.path);
        });
        const results = rankBuilderResourceDocuments(query, documents).map(result => ({ ...this.index(this.file(release, result.relativePath)),
            snippet: result.snippet, score: result.score }));
        signal?.throwIfAborted();
        return this.page(results, page);
    }
    /** Unicode code-point offsets permit complete reconstruction without splitting a character. */
    async getSegment(path, scopes, offset = 0, characters = 4096, signal) {
        requireValue(Number.isSafeInteger(offset) && offset >= 0 && Number.isSafeInteger(characters) && characters > 0, 'InvalidSegment', path);
        const document = await this.get(path, scopes, signal), text = Array.from(document.content), end = Math.min(text.length, offset + characters);
        const index = { relativePath: document.relativePath, contentHash: document.contentHash, length: document.length, kind: document.kind, domain: document.domain };
        return { ...index, content: text.slice(offset, end).join(''), totalCharacters: text.length,
            ...(end < text.length ? { nextOffset: end } : {}) };
    }
    agent(release, agentType) {
        const agent = release.manifest.agents.find(agent => agent.agentType === agentType);
        requireValue(agent, 'MissingAgentBinding', agentType);
        return agent;
    }
    async resolveInstruction(agentType, signal) {
        requireValue(typeof agentType === 'string' && agentType.length > 0, 'MissingAgentBinding', 'agent');
        // Named Provider resolution is independent of searchable scope, as in the product.
        const release = await this.#verified(() => { if (this.release)
            this.agent(this.release, agentType); }, signal), agent = this.agent(release, agentType);
        const definition = object(parseDocumentJson(this.document(release, agent.path).content), agent.path);
        const binding = object(definition.resources, agent.path + '.resources');
        const refs = this.file(release, agent.path).references;
        const paths = refs.filter(ref => ref.relation === 'provider-common-injection' || ref.relation === 'provider-todos');
        paths.push({ path: String(binding.instructionPath), relation: 'instruction' });
        for (const path of (binding.instructionResourcePaths ?? []))
            paths.push({ path, relation: 'instructionResourcePaths' });
        for (const ref of refs.filter(ref => ref.relation === 'provider-control-behavior-summary'))
            paths.push({ path: ref.path, relation: ref.relation });
        const seen = new Set();
        const fragments = paths.filter(item => { if (seen.has(item.path))
            return false; seen.add(item.path); return true; }).map(item => {
            requireValue(refs.some(ref => ref.path === item.path && ref.relation === item.relation), 'UnboundInstruction', item.path);
            return { relation: item.relation, document: this.document(release, item.path) };
        });
        const preloads = (binding.preloadedResourcePaths ?? []).map(path => {
            requireValue(refs.some(ref => ref.path === path && ref.relation === 'preload'), 'UnboundPreload', path);
            return this.index(this.file(release, path));
        });
        const exposure = definition.toolExposure;
        let toolExposure;
        if (exposure && exposure.enabled !== false) {
            const path = builderResourcePath(exposure.inputSchemaPath);
            requireValue(refs.some(ref => ref.path === path && ref.relation === 'tool-input-schema'), 'UnboundToolInputSchema', path);
            const document = this.document(release, path), inputSchemaJson = document.content.charCodeAt(0) === 0xfeff ? document.content.slice(1) : document.content;
            const schema = object(parseDocumentJson(inputSchemaJson), path);
            requireValue(schema.type === 'object', 'AgentToolInputSchemaMustBeObject', path);
            toolExposure = { enabled: true, name: exposure.name, displayName: exposure.displayName, description: exposure.description,
                inputSchemaPath: path, inputSchemaJson, inputSchemaHash: resourceDigest(inputSchemaJson) };
        }
        return deepFreeze({ agentType, role: String(binding.role), allowedScopes: agent.allowedResourceScopes, fragments, preloads,
            binding: { source: this.index(this.file(release, agent.path)), outputMode: String(definition.outputMode),
                artifactType: String(definition.outputArtifactType), schemaVersion: String(definition.outputSchemaVersion),
                toolNames: (definition.toolNames ?? []),
                ...(toolExposure ? { exposedTool: toolExposure.name, toolExposure } : {}),
                children: (definition.childAgents ?? [])
                    .filter(child => child.enabled !== false).map(child => child.agentType),
                modelRoles: agent.modelSchemas.map(schema => schema.role) } });
    }
    /** Native rendering, separate from Host routing/profile adaptation. Schema projection text retains this publication's identity. */
    async resolveBuilderInstructions(agentType, signal) {
        const snapshot = await this.resolveBuilderSnapshot(agentType, signal);
        return { instructions: snapshot.instructions, stateBackedInstructions: snapshot.stateBackedInstructions };
    }
    /** Native Provider snapshot from one fixed publication; independent of Host profile adaptation. */
    async resolveBuilderSnapshot(agentType, signal) {
        const release = await this.#verified(() => { if (this.release)
            this.agent(this.release, agentType); }, signal);
        const agent = this.agent(release, agentType), declaration = this.document(release, agent.path);
        const definition = object(parseDocumentJson(declaration.content), agent.path), binding = object(definition.resources, 'resources');
        requireValue(binding.instructionResourceProjection == null, 'UnsupportedInstructionProjection', agent.path);
        const refs = this.file(release, agent.path).references;
        const paths = new Map();
        const add = (path, kind) => { resourcePath(path); paths.set(builderOrdinalCase(path), { path, kind }); };
        for (const ref of refs.filter(ref => ['provider-common-injection', 'provider-todos'].includes(ref.relation)))
            add(ref.path, 'Prompt');
        add(binding.instructionPath, 'Prompt');
        for (const role of ['outcome', 'plan', 'result']) {
            const model = agent.modelSchemas.find(schema => schema.role === role);
            if (model)
                add(model.sourcePath, 'Schema');
        }
        for (const path of (binding.preloadedResourcePaths ?? [])) {
            const kind = catalogKind(path);
            requireValue(kind, 'UnsupportedPreload', path);
            add(path, kind);
        }
        const preloads = new Set((binding.preloadedResourcePaths ?? []).map(builderOrdinalCase));
        for (const path of (binding.instructionResourcePaths ?? []))
            if (!preloads.has(builderOrdinalCase(path))) {
                add(path, 'Prompt');
                preloads.add(builderOrdinalCase(path));
            }
        for (const ref of refs.filter(ref => ref.relation === 'provider-control-behavior-summary'))
            add(ref.path, 'Prompt');
        // Projection reads add only their actual Schema dependencies to the snapshot,
        // rather than expanding explanatory links or the entire release inventory.
        const schemaJson = new Map();
        for (const role of ['plan', 'result', 'outcome']) {
            const model = agent.modelSchemas.find(schema => schema.role === role);
            if (!model)
                continue;
            const dependencies = new Set();
            const collect = (path) => {
                if (dependencies.has(path))
                    return;
                dependencies.add(path);
                for (const ref of this.file(release, path).references)
                    if (ref.relation === '$ref')
                        collect(ref.path);
            };
            collect(model.sourcePath);
            const available = [...dependencies].map(path => ({ relativePath: path, content: this.document(release, path).content }));
            const projected = projectProviderSchema(model.sourcePath, available);
            for (const path of projected.resourcePaths)
                if (!paths.has(builderOrdinalCase(path)))
                    add(path, 'Schema');
            schemaJson.set(role, projected.schemaJson);
        }
        const documents = [...paths.values()].map(({ path, kind }) => {
            const document = this.document(release, path);
            const content = document.content.charCodeAt(0) === 0xfeff ? document.content.slice(1) : document.content;
            requireValue(!isBuilderWhitespace(content), 'EmptyResource', path);
            return { ...document, kind, content };
        });
        const instructions = buildBuilderInstructions({ role: binding.role, instructionPath: binding.instructionPath,
            instructionResourcePaths: (binding.instructionResourcePaths ?? []), preloadedResourcePaths: (binding.preloadedResourcePaths ?? []),
            toolNames: (definition.toolNames ?? []),
            includeSharedExecutionInstructions: binding.includeSharedExecutionInstructions !== false }, documents, schemaJson.get('outcome') ?? null);
        const resources = documents.sort((a, b) => a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0)
            .map(document => ({ kind: document.kind, relativePath: document.relativePath,
            mediaType: document.kind === 'Schema' ? 'application/schema+json' : document.relativePath.toLowerCase().endsWith('.json') ? 'application/json' : 'text/markdown',
            content: document.content.charCodeAt(0) === 0xfeff ? document.content.slice(1) : document.content,
            contentHash: resourceDigest(document.content.charCodeAt(0) === 0xfeff ? document.content.slice(1) : document.content) }));
        signal?.throwIfAborted();
        return deepFreeze({ snapshotId: resourceDigest(resources.map(document => document.relativePath + '|' + document.contentHash).join('\n')),
            agentType, ...instructions, planSchemaJson: schemaJson.get('plan') ?? null, outputSchemaJson: schemaJson.get('outcome') ?? null,
            resultSchemaJson: schemaJson.get('result') ?? null, resources });
    }
    async resolveSchema(requestInput, scopes, signal) {
        const request = { ...requestInput };
        let release, path, sourcePath;
        if (request.usage === 'original') {
            path = sourcePath = resourcePath(request.relativePath);
            release = await this.#verified(this.permission(path, scopes), signal);
            requireValue(catalogKind(path) === 'Schema', 'NotSchema', path);
        }
        else if (request.usage === 'filter-output') {
            // Named compile-time validator binding; never grant searchable data-filter scopes to an Agent.
            requireValue(['ListLayoutAgent', 'FilterPlanningAgent'].includes(request.agentType), 'UnboundHardValidator', 'agentType');
            release = await this.#verified(() => { }, signal);
            this.agent(release, request.agentType);
            const binding = release.manifest.filterEmbedding;
            requireValue(binding.sourcePath === 'schemas/data-filter/schema.json'
                && binding.consumerPath === 'src/Akmii.AIBuilder.Engine/Tools/BuiltIn/Filter/FilterMutationEngine.cs'
                && binding.logicalName === 'Akmii.AIBuilder.Engine.Resources.DataFilterSchema.json'
                && release.manifest.schemaUsage.hardValidator.some(entry => entry.sourcePath === binding.sourcePath && entry.consumerPath === binding.consumerPath), 'UnboundHardValidator', 'filter-output');
            path = sourcePath = binding.sourcePath;
        }
        else {
            requireValue(request.usage === 'model', 'InvalidSchemaUsage', 'schema');
            normalizedScopes(scopes);
            release = await this.#verified(() => { if (this.release)
                this.agent(this.release, request.agentType); }, signal);
            const model = this.agent(release, request.agentType).modelSchemas.find(schema => schema.role === request.role);
            requireValue(model, 'MissingModelSchema', request.agentType);
            path = model.projectionPath;
            sourcePath = model.sourcePath;
        }
        const document = this.document(release, path), key = document.contentHash;
        let json = this.parsed.get(key);
        if (json === undefined) {
            json = deepFreeze(parseDocumentJson(document.content));
            this.parsed.set(key, json, document.length);
        }
        const embedded = release.manifest.schemaUsage.hardValidator.find(schema => schema.sourcePath === sourcePath);
        return deepFreeze({ usage: request.usage === 'original' && path.startsWith('schemas/datalist/layout/') ? 'layout-metadata' : request.usage,
            document, json, sourcePath, sourceHash: sha256(this.file(release, sourcePath).sha256),
            ...(embedded ? { embeddedSource: { consumerPath: embedded.consumerPath, lifecycle: embedded.lifecycle } } : {}) });
    }
    async compileSchema(request, scopes, compiler, signal) {
        const schema = await this.resolveSchema(request, scopes, signal);
        requireValue(schema.usage !== 'layout-metadata', 'LayoutMetadataIsNotJsonSchema', schema.document.relativePath);
        let compilerId = this.compilerIds.get(compiler);
        if (compilerId === undefined) {
            compilerId = ++this.compilerCount;
            this.compilerIds.set(compiler, compilerId);
        }
        const key = [this.lock.resourceVersion, schema.document.contentHash, schema.usage, compilerId, compiler.id].join(':');
        const start = performance.now(), finish = this.fileCache.telemetry.stage('compile');
        try {
            const previous = this.compiled.get(key);
            let value = previous, cache = 'compiled-hit';
            if (previous === undefined) {
                let flight = this.compiling.get(key);
                cache = flight ? 'compiled-reuse' : 'compiled-miss';
                if (!flight) {
                    flight = Promise.resolve().then(() => compiler.compile(schema));
                    this.compiling.set(key, flight);
                    void flight.finally(() => this.compiling.delete(key)).catch(() => { });
                }
                value = await flight;
                requireValue(value !== undefined, 'CompilerReturnedNoArtifact', compiler.id);
                this.compiled.set(key, value, schema.document.length);
            }
            signal?.throwIfAborted();
            this.fileCache.telemetry.record({ phase: 'compile', durationMs: performance.now() - start, entries: 1, bytes: schema.document.length, cache }, { initializations: cache === 'compiled-miss' ? 1 : 0, reuses: cache === 'compiled-miss' ? 0 : 1 }, finish);
            return value;
        }
        catch (error) {
            this.fileCache.telemetry.failed('compile', finish, 'SchemaCompilationFailed');
            throw error;
        }
    }
}
