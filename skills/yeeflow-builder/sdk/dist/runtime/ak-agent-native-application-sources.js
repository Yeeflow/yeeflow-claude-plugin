import { NativeJsonElement, nativeNodeObject, nativeJsonNodeToString, nativeAkAgentNullReference, NativeAkAgentArtifactSchemaError } from '../core/index.js';
import { NativeJsonValueError, serializeProviderJsonNode } from '../contracts/provider-json.js';
import { isBuilderWhitespace } from '../contracts/text.js';
/** Complete original host records; full approved source objects are retained by the shared Contract. */
const invalidOperation = (message) => { throw new NativeJsonValueError('InvalidOperationException', message); };
export function validateCompleteNativeAkAgentApplicationSource(source) {
    if (source.WorkspaceId === null || isBuilderWhitespace(source.WorkspaceId) || source.AppId < 0
        || source.ListSetId === null || isBuilderWhitespace(source.ListSetId) || source.Resources === null)
        invalidOperation('Access App Resources query results require WorkspaceId, non-negative AppId, ListSetId and Resources.');
    const ids = new Set();
    for (const resource of source.Resources) {
        if (resource === null || !['approvalForms', 'dataLists', 'documentLibraries', 'formReports', 'dataReports', 'aiAgents'].includes(resource.Category ?? '')
            || resource.Id === null || isBuilderWhitespace(resource.Id) || resource.Name === null || isBuilderWhitespace(resource.Name)
            || resource.Category === 'approvalForms' && (resource.Key === null || isBuilderWhitespace(resource.Key)) || ids.has(`${resource.Category}:${resource.Id}`))
            invalidOperation('Access App Resources requires unique, named resource query results; approvalForms also requires the workflow Key.');
        ids.add(`${resource.Category}:${resource.Id}`);
    }
}
const nil = (value) => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null';
const object = (value) => nativeNodeObject(value ?? null);
const array = (value) => Array.isArray(value) ? value
    : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : null;
const text = (value) => value === null ? null : new NativeJsonElement(serializeProviderJsonNode(value));
/** Complete BindAsync uses the last actual execution frame, full approved tree and original Resolve operation.
 * Cancellation is checked before reading the frame; mutation precedes the selected resource membership checks as in Source.
 */
export async function bindCompleteNativeAkAgentApplicationSources(component, checkCancellation, frame, hasDesignPlans, tenantId, chatId, readTree, resolveNode) {
    checkCancellation();
    if (frame === null)
        return;
    if (!hasDesignPlans)
        invalidOperation('Access App Resources requires the approved design plan store.');
    const tree = await readTree(tenantId, frame);
    if (tree === null)
        throw new NativeAkAgentArtifactSchemaError('The approved application resource query results are unavailable.');
    const node = resolveNode(tree, frame);
    if (tree.Revision.Status !== 3 || tree.Revision.TenantId !== tenantId || tree.Revision.ChatId !== chatId || node.Kind !== 'akagent-plan')
        throw new NativeAkAgentArtifactSchemaError('Application resource query results must belong to the current approved Agent plan.');
    const sources = node.Contract.AccessAppResourceSources;
    if (sources === null)
        invalidOperation('The approved plan lacks Access App Resources query results. Resolve application scope with search_apps and selected resources with get_app_components, then revise the plan before executing; repeating delegation cannot add facts to a frozen plan.');
    const settings = object(component.get('Settings'));
    if (!settings)
        invalidOperation('Access App Resources requires Settings.');
    const configuredData = settings.get('Data');
    if (!nil(configuredData) && !object(configuredData))
        invalidOperation('Access App Resources Settings.Data must be an object.');
    const data = object(configuredData) ?? new Map();
    const matches = sources.filter(source => {
        if (source === null)
            nativeAkAgentNullReference();
        return (nil(data.get('AppID')) || nativeJsonNodeToString(data.get('AppID')) === String(source.AppId))
            && (nil(data.get('ListSetID')) || nativeJsonNodeToString(data.get('ListSetID')) === source.ListSetId);
    });
    if (matches.length !== 1)
        invalidOperation('Access App Resources must select exactly one application from the approved query results.');
    const selected = matches[0];
    if (selected === null)
        nativeAkAgentNullReference();
    validateCompleteNativeAkAgentApplicationSource(selected);
    if (!nil(data.get('WorkspaceID')) && nativeJsonNodeToString(data.get('WorkspaceID')) !== selected.WorkspaceId)
        invalidOperation('Access App Resources WorkspaceID differs from the queried application.');
    data.set('WorkspaceID', text(selected.WorkspaceId));
    data.set('AppID', new NativeJsonElement(String(selected.AppId)));
    data.set('ListSetID', text(selected.ListSetId));
    if (nil(data.get('Value')))
        data.set('Value', text(selected.ListSetId));
    settings.set('Data', data);
    component.set('Settings', settings);
    const resourceIds = new Set(selected.Resources.map(resource => {
        if (resource === null)
            nativeAkAgentNullReference();
        return `${resource.Category}:${resource.Category === 'approvalForms' ? resource.Key : resource.Id}`;
    }));
    const resources = object(settings.get('resources'));
    if (!resources)
        return;
    for (const [category, config] of resources) {
        const categoryConfig = object(config), items = categoryConfig ? array(categoryConfig.get('items')) : null;
        if (items === null)
            continue;
        for (const item of items) {
            const entry = object(item), id = entry?.get('id');
            if (!entry || nil(id) || !resourceIds.has(`${category}:${nativeJsonNodeToString(id)}`))
                invalidOperation(`Access App Resources ${category} contains a resource absent from the selected application's approved query results.`);
        }
    }
}
