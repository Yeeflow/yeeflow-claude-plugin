// Complete GetExecutionConfigurationWarnings from WorkflowNodeDraftValidation.cs.
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil } from './native-workflow-node-graph-mutations.js';
export function* getNativeWorkflowNodeExecutionConfigurationWarnings(element) {
    if (readNativeWorkflowNodeStencil(n(element)) === 'GenerateDocument') {
        const templates = element.get('properties')?.get('templateFiles');
        if (!(templates instanceof Arr) || templates.count === 0)
            yield `GenerateDocument '${element.get('id')?.toString() ?? ''}' requires a real Word template before execution; templateFiles is unconfigured.`;
        return;
    }
    if (readNativeWorkflowNodeStencil(element) !== 'StartWorkflowTask')
        return;
    const id = element.get('id')?.toString() ?? 'unknown', value = element.get('properties'), properties = value instanceof Obj ? value : null, rawData = properties?.get('data'), data = rawData instanceof Obj ? rawData : null, type = properties?.get('workflowtype')?.toString();
    if (type !== '1' && type !== '2')
        yield `StartWorkflowTask '${id}' requires workflowtype 1 or 2 before execution.`;
    for (const field of ['AppID', 'ListSetID', 'ProcKey'])
        if (isBuilderWhitespace(data?.get(field)?.toString() ?? ''))
            yield `StartWorkflowTask '${id}' requires data.${field} before execution.`;
    if (type === '1' && isBuilderWhitespace(properties?.get('applicantuser')?.toString() ?? ''))
        yield `StartWorkflowTask '${id}' requires applicantuser before execution.`;
    if (type === '2') {
        if (isBuilderWhitespace(data?.get('ListID')?.toString() ?? ''))
            yield `StartWorkflowTask '${id}' requires data.ListID before execution.`;
        const itemids = properties?.get('itemids'), items = itemids instanceof Obj ? itemids.get('value') : null;
        if (!(items instanceof Arr) || items.count === 0)
            yield `StartWorkflowTask '${id}' requires itemids.value before execution.`;
    }
}
