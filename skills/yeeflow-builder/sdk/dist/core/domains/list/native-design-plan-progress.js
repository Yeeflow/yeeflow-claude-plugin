import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativePlanRefEquals } from '../../../contracts/native-task-runtime-state.js';
import { NativeJsonDictionary } from '../../native-json-serializer.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, anyNativeListSequence as any } from './native-definition-projection.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const containsOrdinalString = (source, value) => any(source, item => item === value);
/** Complete ReadObjectResult and WorkflowResults; RecordSaved binds the complete Root DesignPlanProgress class separately. */
export class NativeDataListDesignPlanProgressCore {
    static ReadObjectResult(definition, primitives) {
        const result = primitives.DeserializeContextExecutionResult(definition) ?? invalid('Saved List execution result is empty.');
        if (isBuilderWhitespace(result.ListId ?? '') || result.ListType !== 1 && result.ListType !== 16 || isBuilderWhitespace(result.Title ?? '')
            || result.SavedObjects === null || result.WorkflowIds === null
            || any(result.SavedObjects, item => item === null || !primitives.IsDefinedObjectKind(item.Kind) || !primitives.IsDefinedObjectWriteMode(item.Mode) || isBuilderWhitespace(item.ObjectId ?? ''))
            || any(result.WorkflowIds, id => isBuilderWhitespace(id ?? '')) || new Set(nativeListEnumerable(result.WorkflowIds)).size !== n(result.WorkflowIds).length)
            invalid('Saved List execution result is incomplete.');
        return result;
    }
    static WorkflowResults(tree, parent, result, primitives) {
        const workflows = new NativeJsonDictionary({ kind: 'string' });
        for (const value of where(n(tree).Nodes, node => n(node).ParentNodeId === n(parent).NodeId && node.Kind === 'workflow-plan')) {
            const child = n(value), nested = primitives.TryGetNestedWorkflowResult(n(n(tree.Revision).Execution).NestedWorkflowResults, child.NodeId), applied = nested.Value;
            if (!nested.Found || !nativePlanRefEquals(n(applied).PlanRef, { RevisionId: child.RevisionId, NodeId: child.NodeId, ContentHash: child.ContentHash })
                || isBuilderWhitespace(n(applied).DefinitionHash ?? '') || !containsOrdinalString(n(result).WorkflowIds, n(applied).WorkflowId))
                invalid(`The saved List is missing approved Workflow '${child.Key ?? ''}'.`);
            workflows.add(child.NodeId, n(applied).WorkflowId);
        }
        if (new Set(workflows.values()).size !== workflows.size)
            invalid('Approved Workflow executions must have distinct identities.');
        if (any(n(result).WorkflowIds, id => !containsOrdinalString(workflows.values(), id)))
            invalid('The List execution contains a Workflow outside the approved child executions.');
        return workflows;
    }
}
