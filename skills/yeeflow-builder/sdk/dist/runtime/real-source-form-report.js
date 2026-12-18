import { isNativeHost } from '../contracts/native-host.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { FORM_REPORT_DRAFT_REQUIREMENTS, validateFormReportDraftResources, FORM_REPORT_STATUS_REPAIR_REQUIREMENTS, validateFormReportStatusRepairResources } from '../core/index.js';
import { assertJson, deepFreeze, exact, requireValue, sha256 } from '../contracts/values.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { REAL_SOURCE_FORM_REPORT_REQUIREMENTS, validateRealSourceFormReportResources } from '../core/index.js';
import pins from '../contracts/native-form-report.generated.js';
import { prepareNativeRealSourceFormReport } from './form-report-real-source.js';
import { contentHash } from './content-hash.js';
import { checkConnection, same, asJson } from './step-record.js';
import { captureCatalogLock } from './catalog-binding.js';
deepFreeze(pins);
function sourceDirectory(catalog) {
    return catalog.releaseDirectory;
}
export function realSourceFormReportScopes(scopes, signal) {
    return reportScopes(scopes, REAL_SOURCE_FORM_REPORT_REQUIREMENTS, signal);
}
function reportScopes(scopes, requirements, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(scopes) && scopes.every(s => typeof s === 'string'), 'ReportAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze([...scopes]), normalized = normalizedScopes(fixed);
    for (const [path] of requirements)
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    return fixed;
}
export async function realSourceFormReportResources(resourceCatalog, scopes, signal) {
    return readFixedResources(resourceCatalog, scopes, REAL_SOURCE_FORM_REPORT_REQUIREMENTS, validateRealSourceFormReportResources, signal);
}
export function formReportDraftResources(catalog, scopes, signal) {
    return readFixedResources(catalog, scopes, FORM_REPORT_DRAFT_REQUIREMENTS, validateFormReportDraftResources, signal);
}
export function formReportStatusRepairResources(catalog, scopes, signal) {
    return readFixedResources(catalog, scopes, FORM_REPORT_STATUS_REPAIR_REQUIREMENTS, validateFormReportStatusRepairResources, signal);
}
async function readFixedResources(resourceCatalog, scopes, requirements, validate, signal) {
    const fixedScopes = reportScopes(scopes, requirements, signal);
    const source = await openCurrentResourceAuthority(resourceCatalog, signal), resources = [];
    for (const [path, kind] of requirements) {
        const document = await source.read(path, fixedScopes, signal);
        requireValue(document.kind === kind, 'ReportResourceMetadataMismatch', path);
        resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
    }
    validate(resources);
    return deepFreeze(resources);
}
export class RealSourceFormReportAdapter {
    connection;
    constructor(connection) {
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && connection.environment === 'uat' && connection.endpoint === pins.endpoint, 'ReportAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'report.form', actualSourceProjection: true, completeParentCreatePreparation: true,
            independentLocalUpdatePreparation: true, restoreOriginalRelease: true, nativeSubmit: false, formalIdentity: null, nativeBaselineRead: false });
    }
    prepareCreateContext(catalog, input, scopes, signal) {
        return this.prepare(catalog, { kind: 'RealSourceCreate', input }, scopes, signal);
    }
    prepareUpdateContext(catalog, input, scopes, signal) {
        return this.prepare(catalog, { kind: 'RealSourceUpdate', input }, scopes, signal);
    }
    async prepare(resourceCatalog, input, scopes, signal) {
        const fixedScopes = realSourceFormReportScopes(scopes, signal);
        assertJson(input);
        const preparation = deepFreeze(structuredClone(input)), directory = sourceDirectory(resourceCatalog), get = resourceCatalog.get;
        const binding = captureCatalogLock(resourceCatalog, 'ReportRealReleaseNotFixed', signal);
        requireValue(typeof directory === 'string' && directory.length > 0, 'ReportCatalogDirectoryRequired', 'catalog');
        const resources = await realSourceFormReportResources(resourceCatalog, fixedScopes, signal);
        const candidate = prepareNativeRealSourceFormReport(preparation, resources);
        binding.check();
        requireValue(sourceDirectory(resourceCatalog) === directory && resourceCatalog.get === get, 'ReportCatalogEntryChanged', 'catalog');
        signal?.throwIfAborted();
        const material = { kind: 'RealSourceFormReportContext', formatVersion: '1.0', connection: this.connection,
            release: binding.release, releaseDirectory: directory, allowedScopes: fixedScopes, preparation, resources, candidate };
        return deepFreeze({ ...material, contextHash: contentHash(asJson(material)) });
    }
    async restoreContext(resourceCatalog, context, scopes, signal) {
        const fixedScopes = realSourceFormReportScopes(scopes, signal);
        assertJson(context);
        const fixed = deepFreeze(structuredClone(context));
        exact(fixed, ['kind', 'formatVersion', 'connection', 'release', 'releaseDirectory', 'allowedScopes', 'preparation', 'resources', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(fixed.kind === 'RealSourceFormReportContext' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.release, resourceCatalog.lock) && same(fixed.allowedScopes, fixedScopes) && fixed.releaseDirectory === sourceDirectory(resourceCatalog)
            && sha256(contextHash) === contentHash(asJson(material)), 'ReportRealContextMismatch', 'context');
        validateRealSourceFormReportResources(fixed.resources);
        const rebuilt = await this.prepare(resourceCatalog, fixed.preparation, fixedScopes, signal);
        requireValue(same(rebuilt, fixed), 'ReportRealContextReconstructionMismatch', 'context');
        signal?.throwIfAborted();
        return fixed;
    }
}
