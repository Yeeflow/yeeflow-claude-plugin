import { nativeWorkflowVariablesJsonType } from '../workflow/formula-native-context.js';
import { nativeListObject as n, mapNativeListSequence } from '../list/native-definition-projection.js';
const text = { kind: 'string' }, int = { kind: 'int32' };
const edgeNodeType = { kind: 'object', name: 'System.Object', members: [{ name: 'id', type: text }, { name: 'resourceid', type: text }] };
const catalogType = { kind: 'object', name: 'System.Object', members: [
        { name: 'workflow', type: { kind: 'object', name: 'System.Object', members: [
                    ...['id', 'key', 'name', 'description'].map(name => ({ name, type: text })), { name: 'workflowType', type: int },
                ] } }, { name: 'variables', type: nativeWorkflowVariablesJsonType },
        { name: 'pages', type: { kind: 'array', collection: 'System.Collections.Generic.IEnumerable`1', element: { kind: 'object', name: 'System.Object', members: [
                        { name: 'id', type: text }, { name: 'type', type: int }, { name: 'name', type: text }, { name: 'title', type: text }, { name: 'pagetype', type: int },
                    ] } } },
        { name: 'nodes', type: { kind: 'array', collection: 'System.Collections.Generic.IEnumerable`1', element: { kind: 'object', name: 'System.Object', members: [
                        { name: 'id', type: text }, { name: 'resourceid', type: text }, { name: 'stencil', type: { kind: 'object', name: 'System.Object', members: [{ name: 'id', type: text }] } },
                        { name: 'properties', type: { kind: 'object', name: 'System.Object', members: [{ name: 'name', type: text }] } },
                        { name: 'source', type: edgeNodeType }, { name: 'target', type: edgeNodeType },
                    ] } } },
    ] };
/** Full original DesignerDraftContext.CreateCatalog, including source getter/Select creation order and connection projections. */
export function createNativeDesignerWorkflowCatalog(frame, serializer) {
    const workflow = { id: n(frame).Id, key: frame.Key, name: frame.Name, description: frame.Description, workflowType: frame.WorkflowType }, variables = frame.Variables;
    const pages = mapNativeListSequence(frame.Pages, page => ({ id: n(page).Id, type: page.Type, name: page.Name, title: page.Title, pagetype: page.PageType }));
    const nodes = mapNativeListSequence(frame.Nodes, node => {
        const id = n(node).Id, resourceid = node.Id, stencil = { id: node.Type }, properties = { name: node.Name }, source = node.SourceNodeId;
        const sourceValue = source === null ? null : { id: source, resourceid: source }, target = node.TargetNodeId;
        return { id, resourceid, stencil, properties, source: sourceValue, target: target === null ? null : { id: target, resourceid: target } };
    });
    return serializer.SerializeContextValueToElement({ workflow, variables, pages, nodes }, catalogType);
}
