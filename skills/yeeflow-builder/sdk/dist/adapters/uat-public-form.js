import { canonicalJson, int64, object, requireValue } from '../contracts/values.js';
/** Decode the full native carrier, retaining every wire property and original JSON string. */
export function decodePublicForm(value, target) {
    requireValue(target.listType === 1, 'PublicFormScopeUnsupported', 'target.listType');
    const wire = structuredClone(object(value, 'PublicForm'));
    requireValue(wire.ID === target.objectId && wire.ListID === target.listId && wire.Type === 0 && typeof wire.Status === 'number' && [0, 1, 2].includes(wire.Status)
        && typeof wire.Name === 'string' && wire.Name.length > 0 && typeof wire.Desc === 'string'
        && typeof wire.Resource === 'string' && typeof wire.Ext === 'string', 'IncompletePublicFormBaseline', 'PublicForm');
    int64(wire.ID);
    int64(wire.ListID);
    const Resource = object(JSON.parse(wire.Resource), 'Resource'), Ext = object(JSON.parse(wire.Ext), 'Ext');
    requireValue(Array.isArray(Resource.children), 'IncompletePublicFormResource', 'Resource');
    return { wire, definition: { ...wire, ID: target.objectId, ListID: target.listId, Type: 0, Status: wire.Status, Name: wire.Name, Desc: wire.Desc, Resource, Ext } };
}
export function encodePublicForm(definition, target, operation, baseline) {
    int64(target.applicationId, 'applicationId');
    int64(target.listId, 'listId');
    int64(target.objectId, 'objectId');
    requireValue(target.listType === 1 && definition.RefId === target.listId, 'PublicFormScopeOrReferenceMismatch', 'target/RefId');
    requireValue(definition.ID === target.objectId && definition.ListID === target.listId && definition.Type === 0 && [0, 1, 2].includes(definition.Status), 'PublicFormIdentityOrStatusMismatch', 'PublicForm');
    requireValue(operation === 'Create' ? !baseline : !!baseline && baseline.definition.ID === target.objectId && baseline.definition.ListID === target.listId, 'MissingPublicFormBaseline', 'baseline');
    const wire = { ...(baseline?.wire ?? {}), ...structuredClone(definition) };
    for (const key of ['Resource', 'Ext'])
        wire[key] = baseline && canonicalJson(definition[key]) === canonicalJson(baseline.definition[key])
            ? baseline.wire[key] : JSON.stringify(definition[key]);
    return { applicationId: target.applicationId, listId: target.listId, kind: 'PublicForm', input: { Mode: operation, ObjectId: target.objectId, Definition: { PublicForm: wire } } };
}
