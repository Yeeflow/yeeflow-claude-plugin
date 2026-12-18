import { contentDigest } from '../contracts/content-digest.js';
import { NativeSuspendReason, NativeTaskStatus } from '../contracts/native-task-models.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { deepFreeze, int64, ProtocolError, requireValue, text } from '../contracts/values.js';
import { NativeAgentContextAccessorRuntime } from './native-context-accessor.js';
import { finalizeNativeWorkflowNodes, NativeWorkflowNodesFinalizeTool } from './native-workflow-node-finalize.js';
import { assertOwnedWorkflowNodeContext, createOwnedWorkflowNodeContextHost, isOwnedWorkflowTask, openOwnedWorkflowNodeResources, readAppliedWorkflowNodeChildren } from './owned-workflow-node-run.js';
import { same } from './step-record.js';
export function createApprovalWorkflowNodeHost(runtime, layout, validation) {
    const identity = deepFreeze(structuredClone(runtime.identity));
    const tenantId = BigInt(int64(identity.tenantId)), runId = BigInt(int64(identity.nodeRunId));
    const parentRunId = BigInt(int64(String(runtime.parentRunId))), leaseOwner = text(runtime.leaseOwner, 'leaseOwner');
    requireValue(identity.target.workflowType === 2 && parentRunId !== runId, 'WorkflowNodeContextIdentityMismatch', 'approvalRun');
    const readTask = async (id, signal) => {
        signal?.throwIfAborted();
        const task = await runtime.GetTaskAsync(tenantId, id, signal);
        signal?.throwIfAborted();
        return task && task.RunId === id && isOwnedWorkflowTask(task, identity) ? Object.freeze({ ...task }) : null;
    };
    const readPair = async (signal) => {
        const task = await readTask(runId, signal);
        if (!task || task.AgentType !== 'WorkflowNodeAgent' || task.ParentRunId !== parentRunId)
            return null;
        const parentTask = await readTask(parentRunId, signal);
        return parentTask?.AgentType === 'WorkflowAgent' ? { task, parentTask } : null;
    };
    const readChild = async (id, signal) => {
        if (id === parentRunId || id === runId)
            return null;
        const child = await readTask(id, signal);
        return child?.ParentRunId === runId ? child : null;
    };
    const readContext = async (task, signal) => {
        const record = await runtime.contextStore.GetAsync(tenantId, runId, signal);
        signal?.throwIfAborted();
        requireValue(record && record.TenantId === tenantId && record.PlanId === task.PlanId && record.RunId === runId
            && record.AgentType === task.AgentType, 'WorkflowNodeContextIdentityMismatch', 'persistedContext');
        return runtime.contextRegistry.Deserialize(task, record);
    };
    const readResources = async (signal) => {
        const resources = await runtime.OpenRunResourcesAsync(tenantId, runId, signal);
        signal?.throwIfAborted();
        requireValue(resources && same(resources.catalog.lock, resources.originalRelease), 'WorkflowNodeContextResourceMismatch', 'originalRelease');
        return resources;
    };
    const reader = {
        sourceHostIdentity: runtime.sourceHostIdentity,
        async readOwnedRun(requested, signal) {
            if (!same(identity, requested))
                return null;
            const pair = await readPair(signal);
            if (pair?.task.Status !== NativeTaskStatus.Completed)
                return null;
            const { context } = assertOwnedWorkflowNodeContext(identity, pair.task, pair.parentTask, await readContext(pair.task, signal));
            return { ...pair, context, ...await readResources(signal) };
        },
        async readOwnedDependency(requested, id, signal) {
            return same(identity, requested) ? readChild(id, signal) : null;
        },
    };
    const workflow = Object.freeze({ nodeContexts: createOwnedWorkflowNodeContextHost(reader, validation) });
    let finalizing = false;
    let completionAttempted = false;
    const finalize = async (signal) => {
        requireValue(!finalizing && !completionAttempted, 'WorkflowNodeCompletionUnavailable', 'nodeRun');
        finalizing = true;
        try {
            const pair = await readPair(signal);
            requireValue(pair?.task.Status === NativeTaskStatus.Running && pair.task.SuspendReason === NativeSuspendReason.None
                && pair.task.LeaseOwner === leaseOwner, 'WorkflowNodeRunUnavailable', 'leasedNodeRun');
            const { task, parentTask } = pair;
            const accessor = await NativeAgentContextAccessorRuntime.LoadAsync(task, runtime.contextStore, runtime.contextRegistry, runtime.contextHost, signal);
            const current = await readContext(task, signal);
            assertOwnedWorkflowNodeContext(identity, task, parentTask, accessor.Current);
            requireValue(current.Version === accessor.Current.Version, 'WorkflowNodeCompletionUnavailable', 'changedContext');
            const { catalog } = await openOwnedWorkflowNodeResources(await readResources(signal), signal);
            const result = await finalizeNativeWorkflowNodes(catalog, accessor, layout, validation, signal);
            if (result.Status !== NativeToolExecutionStatus.Completed || !result.CompletesAgent)
                return result;
            const { context } = assertOwnedWorkflowNodeContext(identity, task, parentTask, await readContext(task, signal));
            requireValue(context.Version === accessor.Current.Version && context.State.Definition, 'WorkflowNodeCompletionUnavailable', 'changedContext');
            const children = await readAppliedWorkflowNodeChildren(context, identity, readChild, signal);
            const content = context.State.Definition.getRawText();
            const outputSchemaVersion = '1.0';
            const envelope = { ArtifactType: 'workflow-node-graph-definition', SchemaVersion: outputSchemaVersion, Content: content,
                ContentHash: contentDigest(content), Summary: result.Summary };
            const dependencies = children.map(child => ({ runId: child.RunId, version: child.Version }));
            const outputDigest = `{"RunId":${runId},"DependencyRunIds":[${children.map(child => child.RunId).join(',')}],${JSON.stringify(envelope).slice(1)}`;
            signal?.throwIfAborted();
            completionAttempted = true;
            let committed;
            try {
                committed = await runtime.TryCompleteNodeRunAsync(tenantId, runId, deepFreeze({ leaseOwner, taskVersion: task.Version,
                    contextVersion: context.Version, dependencies, outputDigest, outputSchemaVersion }), signal);
            }
            catch (error) {
                throw Object.defineProperty(new ProtocolError('WorkflowNodeCompletionUnknown', 'nodeRun'), 'cause', { value: error });
            }
            requireValue(committed === true, 'WorkflowNodeCompletionUnavailable', 'completionConflict');
            return result;
        }
        finally {
            finalizing = false;
        }
    };
    return Object.freeze({ workflow, tools: Object.freeze({ [NativeWorkflowNodesFinalizeTool.ToolName]: finalize }) });
}
