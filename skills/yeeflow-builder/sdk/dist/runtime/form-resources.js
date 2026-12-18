import { DOCUMENT_SAMPLE_PATH } from '../contracts/document-library.js';
import { requireValue } from '../contracts/values.js';
import { listCurrentResources } from './list-current-resources.js';
export async function completeFormResources(source, snapshot, publicForm, listType = 1, includePublicFormGrid = false) {
    requireValue(snapshot.ref.agentType === (publicForm ? 'PublicFormFormAgent' : 'ListFormAgent'), 'SnapshotAgentMismatch', 'form');
    const current = await listCurrentResources(source, snapshot);
    const domain = publicForm ? 'datalist/publicform' : 'datalist/form';
    const prefixes = ['schemas/control/', 'samples/control/', `schemas/${domain}/`, `samples/${domain}/`];
    const paths = current.manifest.files.filter(file => file.path.endsWith('.json') && prefixes.some(prefix => file.path.startsWith(prefix))).map(file => file.path);
    if (!publicForm && listType === 16)
        paths.push(DOCUMENT_SAMPLE_PATH);
    return Promise.all([...paths.map(path => current.get(path)), current.sectionSample(),
        ...(includePublicFormGrid ? [current.publicFormGridSectionSample()] : [])]);
}
