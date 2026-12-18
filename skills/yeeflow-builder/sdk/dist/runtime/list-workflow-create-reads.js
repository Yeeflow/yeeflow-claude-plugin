import { exact, int64, object, requireValue, text } from '../contracts/values.js';
import { LIST_WORKFLOW_NAME } from '../core/index.js';
import { listWorkflowCaseLabel } from '../contracts/list-workflow-runtime-case.js';
import { parseMcpBody } from '../adapters/index.js';
export function validateListWorkflowCreateReads(reads, input, definitionResourceId) {
    exact(reads, ['createContract', 'updateContract', 'index', 'keyCheck'], [], 'reads');
    parseMcpBody(reads.createContract);
    parseMcpBody(reads.updateContract);
    const index = object(parseMcpBody(reads.index), 'index'), items = object(index.Data, 'Data').Items;
    requireValue(index.Status === 0 && Array.isArray(items), 'BundleIndexUnavailable', 'index');
    // This endpoint's pinned response uses zero as a non-count sentinel even when Items is nonempty.
    requireValue(index.TotalCount === undefined || index.TotalCount === null || index.TotalCount === 0 || index.TotalCount === items.length, 'BundleIndexUnavailable', 'TotalCount');
    const proposed = new Set([input.target.objectId, input.target.workflowId, ...input.triggers.map(t => t.id), ...(definitionResourceId ? [int64(definitionResourceId)] : [])]);
    const seen = new Set(), keys = new Set(), mappings = new Set(), linkedMappings = [];
    const expectedName = listWorkflowCaseLabel(input.target.key)?.name ?? LIST_WORKFLOW_NAME;
    for (const item of items) {
        const value = object(item, 'item'), id = int64(value.ObjectID, 'ObjectID');
        requireValue(text(value.Kind, 'Kind').trim().length > 0 && text(value.Title, 'Title').trim().length > 0, 'BundleIndexAmbiguous', 'Kind/Title');
        requireValue(!seen.has(id), 'BundleIndexAmbiguous', 'ObjectID');
        seen.add(id);
        requireValue(!proposed.has(id), 'BundleIdentityAlreadyExists', 'ObjectID');
        if (value.MappingID != null) {
            const mapping = int64(value.MappingID, 'MappingID');
            requireValue(value.Kind === 'WorkflowBundle' && mapping === id || value.Kind === 'Notification', 'BundleIndexAmbiguous', 'MappingID');
            if (value.Kind === 'Notification')
                linkedMappings.push(mapping);
        }
        if (value.Kind === 'WorkflowBundle') {
            mappings.add(id);
            const workflowId = int64(value.WorkflowID, 'WorkflowID'), key = text(value.WorkflowKey, 'WorkflowKey');
            requireValue(key.trim() === key && !seen.has(workflowId) && !keys.has(key), 'BundleIndexAmbiguous', 'WorkflowID/WorkflowKey');
            seen.add(workflowId);
            keys.add(key);
            requireValue(!proposed.has(workflowId), 'BundleIdentityAlreadyExists', 'WorkflowID');
            requireValue(value.Title.trim().toLowerCase() !== expectedName.toLowerCase()
                && key !== input.target.key, 'DedicatedBundleAlreadyExists', 'index');
        }
        else
            requireValue(value.WorkflowID == null && value.WorkflowKey == null, 'BundleIndexAmbiguous', 'WorkflowID/WorkflowKey');
    }
    requireValue(linkedMappings.every(id => mappings.has(id) && !proposed.has(id)), 'BundleIndexAmbiguous', 'Notification.MappingID');
    const key = exact(parseMcpBody(reads.keyCheck), ['Key', 'Exists'], [], 'keyCheck');
    requireValue(key.Key === input.target.key && key.Exists === false, 'BundleKeyUnavailable', 'keyCheck');
}
