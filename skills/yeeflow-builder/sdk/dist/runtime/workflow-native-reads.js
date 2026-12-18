import { parseMcpBody } from '../adapters/index.js';
import { exact, int64, object, requireValue, text } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
import { workflowGraphElements } from '../core/index.js';
export function workflowPrincipalFromReads(reads, target) {
    exact(reads, ['contract', 'components', 'principal', 'keyCheck'], ['listMetadata'], 'reads');
    object(parseMcpBody(reads.contract), 'contract');
    const components = object(parseMcpBody(reads.components), 'components');
    requireValue(components.Status === 0 && Array.isArray(components.Data), 'WorkflowComponentsUnavailable', 'components');
    requireValue(components.TotalCount === undefined || components.TotalCount === null || components.TotalCount === components.Data.length, 'WorkflowComponentsUnavailable', 'TotalCount');
    const seen = new Set();
    for (const item of components.Data) {
        const value = object(item, 'component'), id = int64(value.ID, 'component/ID');
        requireValue(typeof value.Name === 'string' && !seen.has(id), 'WorkflowComponentsUnavailable', 'components');
        seen.add(id);
        requireValue(id !== target.workflowId, 'WorkflowIdentityAlreadyExists', 'components');
    }
    const check = exact(parseMcpBody(reads.keyCheck), ['Exists', 'Key'], [], 'keyCheck');
    requireValue(check.Key === target.key && check.Exists === false, 'WorkflowKeyUnavailable', 'keyCheck');
    return workflowPrincipalFromCurrentUser(reads.principal);
}
export function workflowPrincipalFromCurrentUser(response) {
    const current = object(parseMcpBody(response), 'principal'), user = object(current.Data, 'user');
    requireValue(response.isError !== true && current.Status === 0 && user.Status === 'Enabled' && user.Deleted !== true, 'UntrustedWorkflowPrincipal', 'principal');
    return { id: int64(user.AccountID), name: text(user.Name, 'Name'), source: 'McpCurrentUser', sourceHash: contentHash(current) };
}
export function validateStandaloneWorkflowListMappings(body, reads) {
    requireValue(Array.isArray(reads), 'WorkflowListMetadataRequired', 'listMetadata');
    const lists = new Map();
    for (const read of reads) {
        exact(read, ['toolName', 'arguments', 'response'], [], 'listMetadata');
        exact(read.arguments, ['applicationId', 'listId'], [], 'listMetadata.arguments');
        const app = int64(read.arguments.applicationId), id = int64(read.arguments.listId);
        const result = object(parseMcpBody(read.response), 'listMetadata.response');
        const data = object(result.Data, 'listMetadata.response.Data');
        const key = app + '/' + id;
        requireValue(read.toolName === 'appbuilder_list_metadata_get' && read.response.isError !== true && result.Status === 0
            && data.ListId === id && data.ListSetId === app && typeof data.AppId === 'number'
            && Number.isInteger(data.AppId) && Array.isArray(data.Fields) && !lists.has(key), 'WorkflowListMetadataMismatch', key);
        const columns = new Map();
        for (const field of data.Fields) {
            const { Definition } = object(field, 'listMetadata.Fields');
            const definition = object(Definition, 'listMetadata.Fields.Definition'), name = text(definition.FieldName, 'FieldName');
            requireValue(!columns.has(name), 'WorkflowListMetadataMismatch', key + '/' + name);
            columns.set(name, definition.FieldType);
        }
        lists.set(key, { appId: data.AppId, columns });
    }
    for (const node of workflowGraphElements(body.childshapes)) {
        if (node.stencil.id !== 'ContentList')
            continue;
        requireValue(node.properties.listtype === 'select', 'WorkflowTargetListRequired', node.id);
        const { appid, listsetid, listid, listdatas, type } = node.properties;
        const key = int64(listsetid) + '/' + int64(listid);
        const destination = lists.get(key);
        requireValue(destination && destination.appId === appid, 'WorkflowListMetadataRequired', key);
        if (!Array.isArray(listdatas))
            continue;
        const assigned = new Set();
        for (const entry of listdatas) {
            const { Columns, Per } = object(entry, 'ContentList.listdatas'), name = text(Columns, 'Columns');
            requireValue(destination.columns.has(name) && !assigned.has(name), 'WorkflowListMappingFieldInvalid', key + '/' + name);
            assigned.add(name);
            const fieldType = String(destination.columns.get(name)).toLowerCase();
            requireValue(Per === '0' || type === 'edit' && ['bigint', 'int', 'integer', 'number', 'decimal', 'double', 'float'].includes(fieldType), 'WorkflowListMappingOperatorInvalid', key + '/' + name);
        }
    }
}
