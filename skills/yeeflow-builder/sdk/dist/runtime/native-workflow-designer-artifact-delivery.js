// Entire DesignerWorkflowArtifactDelivery.BuildAsync, composed with the existing full Workflow/Form/Node validators.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeListObject as n, nativeWorkflowVariablesJsonType, parseNativeWorkflowInitializationVariables, getNativeWorkflowVariableValidationIssues, nativeWorkflowFormDefinitionType, serializeNativeJson, nativeFormulaWorkflowFrameValue, removeNativeEmptyFormTemplatePlaceholders, mapNativeListSequence, equalNativeDesignerWorkflowArtifactElements as equal, mergeNativeDesignerWorkflowArtifactDelta as mergeDelta, addNativeDesignerWorkflowObjectChanges, nativeDesignerShapesToAgentGraph, nativeDesignerGraphToClientShapes, NativeDesignerWorkflowArtifactNoChanges, NativeDesignerWorkflowArtifactFormIssues, NativeDesignerWorkflowArtifactFlowChange } from '../core/index.js';
import { NativeWorkflowDesignerChatAgentContext } from './native-workflow-designer-context.js';
import { NativeWorkflowAgentContext } from './native-workflow-context.js';
import { NativeWorkflowNodeAgentContext, NativeWorkflowNodeAgentRequirements, NativeWorkflowNodeAgentState } from './native-workflow-node-context.js';
import { createNativeContextFrame, replaceOrAppendNativeContextFrame } from './native-context-scope.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
import { validateNativeWorkflowNodeDraftGraph } from './native-workflow-node-validation.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError } from './native-child-errors.js';
const elementArrayType = { kind: 'array', element: { kind: 'json-element' }, collection: 'System.Collections.Generic.IReadOnlyList`1' };
const graphType = { kind: 'object', name: 'System.Object', members: [{ name: 'nodes', type: elementArrayType }] };
export async function buildNativeDesignerWorkflowArtifact(factory, artifact, originalFlow, expectedVersion, bindings, cancellationToken) {
    const parent = bindings.GetAgentContext(factory).GetRequired(bindings.ContextType), frame = parent.State.Workflow;
    if (frame === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The workflow draft Frame is missing.');
    const workflow = bindings.WorkflowDefinitionType.deserialize(artifact.Content);
    if (workflow === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The Workflow artifact is invalid.');
    if (workflow.Id !== frame.Id || workflow.Key !== frame.Key || workflow.WorkflowType !== frame.WorkflowType || workflow.Name !== frame.Name
        || workflow.Description !== frame.Description || workflow.Settings !== null || workflow.NoRule !== null || workflow.RequestTitle !== null)
        return NativeToolExecutionResult.Reject('designer_workflow_scope_mismatch', 'This draft operation may change only variables, pages and nodes; preserve workflow identity and metadata.');
    const hash = bindings.JsonDomHashContext, value = new Obj([], undefined, hash), previousVariables = originalFlow.getProperty('variables');
    const variableType = { clrType: 'Akmii.AIBuilder.Engine.Context.AIWorkflowVariablesContext', jsonType: nativeWorkflowVariablesJsonType, serializerOptions: 'context' };
    const baselineVariables = Node.serializeToNode(parseNativeWorkflowInitializationVariables(previousVariables), variableType, hash);
    const updatedVariables = Node.serializeToNode(n(workflow.DefinitionJson).Variables, variableType, hash);
    if (!Node.deepEquals(baselineVariables, updatedVariables)) {
        const variables = n(mergeDelta(Node.parse(previousVariables.getRawText(), undefined, {}, hash), baselineVariables, updatedVariables)).asObject();
        const schema = await bindings.GetResourceCatalog(factory).GetAsync('schemas/workflow/variables/schema.json', bindings.GetAllowedResourceScopes(factory), cancellationToken);
        if (schema === null)
            return NativeToolExecutionResult.Reject('designer_variable_schema_unavailable', 'The Workflow variable schema is unavailable.');
        const issues = getNativeWorkflowVariableValidationIssues(variables, schema.Content, bindings);
        if (issues !== null)
            return NativeToolExecutionResult.Reject('workflow_variable_invalid', 'The updated Workflow variable registry does not match the authoritative Schema.', { issues });
        value.set('variables', variables);
    }
    const pages = new NativeJsonElement(serializeNativeJson(n(workflow.DefinitionJson).PageUrls, elementArrayType, 'default'));
    const previousPages = originalFlow.getProperty('pageurls');
    if (!equal(previousPages, pages, hash)) {
        const normalizedPages = new Arr([], undefined, hash), ids = new Set();
        for (const page of pages.enumerateArray()) {
            const id = page.getProperty('id').getString();
            if (id === null || isBuilderWhitespace(id) || ids.has(id))
                return NativeToolExecutionResult.Reject('designer_form_identity_invalid', 'Every page must have a unique nonempty ID.');
            ids.add(id);
            let previous = null;
            for (const item of previousPages.enumerateArray())
                if (item.getProperty('id').getString() === id) {
                    previous = item;
                    break;
                }
            const normalized = n(Node.parse(page.getRawText(), undefined, {}, hash)).asObject();
            normalizedPages.add(normalized);
            if (previous !== null && equal(previous, page, hash))
                continue;
            removeNativeEmptyFormTemplatePlaceholders(normalized);
            const validation = await new NativeWorkflowFormDefinitionValidator(bindings.GetResourceCatalog(factory), bindings.FormBindings)
                .ValidateAsync(bindings.SerializeDefaultNodeToElement(normalized), false, cancellationToken);
            if (!validation.IsValid)
                return NativeToolExecutionResult.Reject('designer_form_validation_failed', 'A changed page failed the existing Form validator.', new NativeDesignerWorkflowArtifactFormIssues(validation.Issues));
        }
        value.set('pageurls', normalizedPages);
    }
    const originalShapes = originalFlow.getProperty('childshapes');
    const graph = new NativeJsonElement(serializeNativeJson({ nodes: n(workflow.DefinitionJson).Nodes }, graphType, 'default'));
    if (!equal(nativeDesignerShapesToAgentGraph(originalShapes, bindings), graph, hash)) {
        const updatedFrame = bindings.WithWorkflowFrame(frame, clone => {
            clone.Variables = n(workflow.DefinitionJson).Variables;
            clone.Pages = [...mapNativeListSequence(n(workflow.DefinitionJson).PageUrls, element => {
                    const page = nativeWorkflowFormDefinitionType.deserialize(n(element).getRawText());
                    return { Id: n(page).Id, Type: n(page).Type, Name: n(page).Name, Title: n(page).Title, PageType: n(page).PageType };
                })];
        });
        const scope = replaceOrAppendNativeContextFrame(parent.CurrentScope, createNativeContextFrame(NativeWorkflowAgentContext.FrameKind, frame.Key, nativeFormulaWorkflowFrameValue(updatedFrame)));
        const nodeContext = new NativeWorkflowNodeAgentContext(parent.Execution, new NativeWorkflowNodeAgentRequirements('Validate the Workflow draft artifact', scope), new NativeWorkflowNodeAgentState({ Definition: graph, DesignerBaseline: nativeDesignerShapesToAgentGraph(originalShapes, bindings) }), bindings.NodeBindings);
        const validation = await validateNativeWorkflowNodeDraftGraph(bindings.GetResourceCatalog(factory), nodeContext, bindings.NodeValidation, cancellationToken);
        if (validation.Status !== NativeToolExecutionStatus.Completed)
            return NativeToolExecutionResult.Reject('designer_graph_validation_failed', 'The changed graph failed the existing node validator.', validation.Content);
        value.set('childshapes', Node.parse(nativeDesignerGraphToClientShapes(graph, originalShapes, bindings).getRawText(), undefined, {}, hash));
    }
    if (value.count === 0)
        return NativeToolExecutionResult.Ok(new NativeDesignerWorkflowArtifactNoChanges());
    const changes = new Arr([], undefined, hash), variables = value.get('variables');
    if (variables instanceof Obj)
        for (const [group, entries] of variables)
            if (['basic', 'listref', 'tempVars', 'filter'].includes(group)) {
                const previousGroup = originalFlow.getProperty('variables').tryGetProperty(group), parsed = previousGroup === undefined ? null : Node.parse(previousGroup.getRawText(), undefined, {}, hash);
                addNativeDesignerWorkflowObjectChanges(changes, 'variable', parsed instanceof Arr ? parsed : null, n(entries).asArray(), hash, group);
            }
    const forms = value.get('pageurls');
    if (forms instanceof Arr)
        addNativeDesignerWorkflowObjectChanges(changes, 'form', n(Node.parse(previousPages.getRawText(), undefined, {}, hash)).asArray(), forms, hash);
    const shapes = value.get('childshapes');
    if (shapes instanceof Arr)
        changes.add(bindings.SerializeDefaultFlowChangeToNode(new NativeDesignerWorkflowArtifactFlowChange(shapes)));
    if (changes.count === 0)
        return NativeToolExecutionResult.Ok(new NativeDesignerWorkflowArtifactNoChanges());
    const args = new Map([['changes', changes]]);
    if (expectedVersion !== null)
        args.set('expectedRevision', expectedVersion);
    return NativeToolExecutionResult.WaitForDesignerClient('applyDesignerChanges', bindings.SerializeDefaultArgumentsToElement(args));
}
