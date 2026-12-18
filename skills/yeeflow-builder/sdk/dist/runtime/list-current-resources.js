import { requireValue } from '../contracts/values.js';
import { LocalResourceCatalog } from './resource-catalog.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { LIST_FORM_SECTION_SAMPLE, PUBLIC_FORM_SECTION_SAMPLE } from '../core/index.js';
import { datePickerTimeZoneResource } from '../core/index.js';
import { readWorkflowFormulaResources } from './workflow-resource-source.js';
export const FILTER_OUTPUT_SCHEMA_PATH = 'schemas/data-filter/schema.json';
export async function readListFieldFormulaResources(source, signal) {
    const catalog = new LocalResourceCatalog({ releaseDirectory: source.releaseDirectory, lock: source.ref.release });
    const formula = await catalog.resolveInstruction('WorkflowFormulaAgent', signal);
    return (await readWorkflowFormulaResources(catalog, formula.allowedScopes, signal)).resources;
}
export async function listCurrentResources(source, snapshot, signal) {
    const [authority, instruction] = await Promise.all([
        openCurrentResourceAuthority(new LocalResourceCatalog({ releaseDirectory: source.releaseDirectory, lock: snapshot.ref.release }), signal),
        snapshot.resolveInstruction(signal),
    ]);
    async function read(path, scopes, readSignal = signal) {
        const { relativePath, content, contentHash, kind } = await authority.read(path, scopes, readSignal);
        requireValue(kind === 'Schema' || kind === 'Sample', 'UnsupportedResourceKind', path);
        return { relativePath, content, contentHash, kind };
    }
    return {
        manifest: authority.manifest,
        get: (path, readSignal) => read(path, instruction.allowedScopes, readSignal),
        fieldTimeZones: async (readSignal = signal) => {
            const { relativePath, content, contentHash, kind } = await authority.read(datePickerTimeZoneResource, ['timezone'], readSignal);
            requireValue(kind === 'Timezone', 'UnsupportedResourceKind', relativePath);
            return { relativePath, content, contentHash, kind };
        },
        filterSchema: (readSignal) => {
            requireValue(snapshot.ref.agentType === 'FilterPlanningAgent', 'SnapshotAgentMismatch', FILTER_OUTPUT_SCHEMA_PATH);
            return read(FILTER_OUTPUT_SCHEMA_PATH, ['data-filter'], readSignal);
        },
        sectionSample: (readSignal) => {
            const publicForm = snapshot.ref.agentType === 'PublicFormFormAgent';
            requireValue(publicForm || snapshot.ref.agentType === 'ListFormAgent', 'SnapshotAgentMismatch', 'sectionSample');
            return read(publicForm ? PUBLIC_FORM_SECTION_SAMPLE : LIST_FORM_SECTION_SAMPLE, ['dashboard/layout'], readSignal);
        },
        publicFormGridSectionSample: (readSignal) => {
            requireValue(snapshot.ref.agentType === 'PublicFormFormAgent', 'SnapshotAgentMismatch', 'publicFormGridSectionSample');
            return read(LIST_FORM_SECTION_SAMPLE, ['dashboard/layout'], readSignal);
        },
    };
}
