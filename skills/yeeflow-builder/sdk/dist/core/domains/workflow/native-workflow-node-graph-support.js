import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray } from '../../native-json-dom.js';
/** Source WorkflowNodeGraphJson physical graph parsing and alias/id lookup. */
export function parseNativeWorkflowNodeGraph(definition, hashContext) {
    return NativeJsonDomNode.parse(definition.getRawText(), undefined, {}, hashContext)?.asObject()
        ?? fail('InvalidDataException', 'Workflow node graph definition must be an object.');
}
export function getNativeWorkflowNodeGraphNodes(definition, hashContext) {
    if (definition === null)
        return new NativeJsonDomArray([], undefined, hashContext);
    return parseNativeWorkflowNodeGraph(definition, hashContext).get('nodes')?.asArray()
        ?? fail('InvalidDataException', 'Workflow node graph definition must contain a nodes array.');
}
export function findNativeWorkflowNodeGraphElement(nodes, id) {
    const find = (elements) => {
        for (const node of elements)
            if (node instanceof NativeJsonDomObject) {
                if ((node.get('id')?.getValue('System.String') ?? null) === id)
                    return node;
                const children = node.get('children');
                if (children instanceof NativeJsonDomArray) {
                    const nested = find(children);
                    if (nested !== null)
                        return nested;
                }
            }
        return null;
    };
    return find(nodes) ?? fail('InvalidOperationException', `Workflow graph element '${id ?? ''}' was not found.`);
}
export function requireNativeWorkflowNodeReference(state, alias) {
    // Source evaluates Elements.TryGetValue's receiver before ResolveAlias.
    const elements = state.Elements, visited = new Set();
    let current = alias;
    const redirects = state.AliasTargets ?? fail('NullReferenceException', 'Object reference not set to an instance of an object.');
    for (;;) {
        if (current === null)
            fail('ArgumentNullException', "Value cannot be null. (Parameter 'key')", 'key');
        if (!redirects.has(current))
            break;
        if (visited.has(current))
            fail('InvalidDataException', `Workflow graph alias redirect cycle contains '${alias ?? ''}'.`);
        visited.add(current);
        current = redirects.get(current);
    }
    if (elements === null)
        fail('NullReferenceException', 'Object reference not set to an instance of an object.');
    return elements.has(current) ? elements.get(current) : fail('ArgumentException', `Element alias '${alias ?? ''}' was not found.`);
}
function fail(type, message, parameter = null) { throw new NativeChildRuntimeError(type, message, null, parameter); }
