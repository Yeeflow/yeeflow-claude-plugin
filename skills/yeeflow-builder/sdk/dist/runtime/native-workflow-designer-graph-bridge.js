import { NativeChildAgentStartMode, nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { nativeDesignerGraphToClientShapes, nativeDesignerShapesToAgentGraph, NativeWorkflowNodeDraftValidationContent } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { validateNativeWorkflowNodeDraftGraph } from './native-workflow-node-validation.js';
const graphAgent = 'WorkflowNodeAgent';
const graphTarget = 'workflow-node-graph';
const graphArtifact = 'workflow-node-graph-definition';
export function createNativeWorkflowDesignerGraphBridge(context, serialization, validation, otherTargets) {
    const unavailable = () => ({ error: Result.Reject('designer_child_bridge_unavailable', 'This host has no validated Workflow Designer bridge for this target.') });
    return {
        async Prepare(state, original, signal) {
            const kind = state.Target?.Kind;
            if (kind !== 'flow' && kind !== 'sequenceFlow')
                return otherTargets?.Prepare(state, original, signal) ?? unavailable();
            if (!context.ResourceCatalog)
                return unavailable();
            signal?.throwIfAborted();
            if (!context.AgentDefinition.ChildAgents.some(binding => binding.Enabled && binding.AgentType === graphAgent))
                return { error: Result.Reject('designer_child_not_authorized', 'The Workflow Designer entry point did not authorize the graph child.') };
            const agent = context.AgentRegistry.GetRequired(graphAgent);
            if (agent.OutputArtifactType !== graphArtifact)
                return { error: Result.Reject('designer_artifact_type_mismatch', 'The graph child declares an unsupported artifact.') };
            const initial = nativeDesignerShapesToAgentGraph(original.getProperty('childshapes'), serialization);
            const request = nativeChildAgentRequest({ AgentType: graphAgent, TargetObjectKey: graphTarget, InitialDefinition: initial,
                UserMessage: JSON.stringify({ request: state.Requirement, target: { kind, ...(state.Target.Id === null ? {} : { id: state.Target.Id }) } }),
                DisplayTitle: `Edit designer ${kind}`, StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan });
            return { request, child: { AgentType: graphAgent, ArtifactType: graphArtifact, TargetKey: graphTarget,
                    DraftVersion: null, OriginalDefinition: original, FormId: null, ControlType: null, ControlOnly: false, ReplacementType: null,
                    ApprovedRequest: state.Requirement } };
        },
        async Complete(state, resume, signal) {
            if (state.Child?.AgentType !== graphAgent)
                return otherTargets?.Complete(state, resume, signal) ?? unavailable();
            if (!context.ResourceCatalog)
                return unavailable();
            signal?.throwIfAborted();
            const child = resume.ChildResults[0], artifact = child?.Artifact;
            if (!artifact || artifact.RunId !== child.Task.RunId || artifact.ArtifactType !== graphArtifact || state.Child.TargetKey !== graphTarget)
                return { error: Result.Reject('designer_artifact_type_mismatch', 'The graph artifact does not belong to the authorized child.') };
            const graph = new NativeJsonElement(artifact.Content, { maxDepth: 224 });
            const originals = state.Child.OriginalDefinition.getProperty('childshapes');
            const baseline = nativeDesignerShapesToAgentGraph(originals, serialization);
            const restored = context.ContextRegistry.CreateChild(child.Task, context.AgentContext.Current, null, null, graphTarget, null, graph);
            if (!(restored instanceof NativeWorkflowNodeAgentContext) || !restored.Requirements.IsDesignerDraft)
                return { error: Result.Reject('designer_workflow_scope_mismatch', 'The graph child did not restore a Workflow Designer draft context.') };
            const candidate = new NativeWorkflowNodeAgentContext(restored.Execution, restored.Requirements, restored.State.With({ DesignerBaseline: baseline }), restored.Bindings);
            const checked = await validateNativeWorkflowNodeDraftGraph(context.ResourceCatalog, candidate, validation, signal);
            if (checked.Status !== NativeToolExecutionStatus.Completed || !(checked.Content instanceof NativeWorkflowNodeDraftValidationContent))
                return { error: Result.Reject('designer_graph_validation_failed', 'The graph failed Workflow Designer draft validation.', checked.Content) };
            const shapes = nativeDesignerGraphToClientShapes(graph, originals, serialization);
            return { changes: new NativeJsonElement(`[{"op":"upsert","target":{"kind":"flow"},"replaceDefinition":true,"value":{"childshapes":${shapes.getRawText()}}}]`, { maxDepth: 224 }),
                validation: { ExecutionReady: checked.Content.executionReady, Warnings: checked.Content.warnings } };
        },
    };
}
