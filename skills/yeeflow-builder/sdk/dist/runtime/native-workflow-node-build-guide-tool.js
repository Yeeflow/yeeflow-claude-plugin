// Complete WorkflowNodesGetBuildGuideTool, including GetAsync and its QueryData Context consumer.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable, isNativeWorkflowCommonNodeType, buildNativeWorkflowQueryDataResultBindings, projectNativeWorkflowBuildGuideProperties, nativeWorkflowSupportedStencilTypes, NativeWorkflowNodeBuildGuide, NativeWorkflowNodeBuildGuideContent } from '../core/index.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { loadNativeWorkflowNodeBuildContract } from './native-workflow-node-contract.js';
import { getNativeWorkflowNodeSampleIndex } from './native-workflow-node-samples.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildArgument } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
export async function getNativeWorkflowNodeBuildGuide(services, types, ct) {
    if (types.valueKind !== 'Array' || types.getArrayLength() === 0)
        nativeChildArgument('types must be a non-empty array.', 'types');
    const requestedTypes = [], seen = new Set();
    for (const item of types.enumerateArray()) {
        const raw = item.getString(), type = raw === null ? null : trimBuilderWhitespace(raw);
        if (type === null || isBuilderWhitespace(type) || seen.has(type))
            continue;
        seen.add(type);
        requestedTypes.push(type);
    }
    if (requestedTypes.length === 0)
        nativeChildArgument('types must contain at least one non-empty type.', 'types');
    const guides = [], unknownTypes = [];
    for (const type of requestedTypes) {
        let contract;
        try {
            contract = await loadNativeWorkflowNodeBuildContract(services.ResourceCatalog, type, services.ContractPrimitives, ct);
        }
        catch (error) {
            const native = error instanceof NativeChildRuntimeError;
            if (!(native ? error.exceptionType === 'InvalidOperationException' : services.ExceptionIs(error, 'InvalidOperationException'))
                || (native ? error.message : services.ExceptionMessage(error)) !== `Schema for workflow node '${type}' was not found.`)
                throw error;
            unknownTypes.push(type);
            continue;
        }
        const samples = await getNativeWorkflowNodeSampleIndex(services, type, ct);
        guides.push(new NativeWorkflowNodeBuildGuide(type, samples, projectNativeWorkflowBuildGuideProperties(contract)));
    }
    const complete = unknownTypes.length === 0, commonTypesCovered = complete && requestedTypes.every(isNativeWorkflowCommonNodeType);
    let queryDataResultBindings = null;
    if (requestedTypes.includes('QueryData')) {
        const current = services.AgentContext.GetRequired(services.ContextType);
        queryDataResultBindings = buildNativeWorkflowQueryDataResultBindings(services.DirectContext.GetRequiredWorkflowFrame(n(current.Requirements).ContextScope), services);
    }
    await services.AgentContext.UpdateStateAsync(services.ContextType, context => {
        const selectedTypes = [...new Set([...nativeListEnumerable(context.State.SelectedNodeTypes), ...(complete ? requestedTypes : [])])];
        return context.State.With({ CommonTypesCovered: selectedTypes.length > 0 && selectedTypes.every(isNativeWorkflowCommonNodeType), SelectedNodeTypes: selectedTypes });
    }, ct);
    return new NativeToolExecutionResult(new NativeWorkflowNodeBuildGuideContent(complete, commonTypesCovered, !commonTypesCovered && !complete, guides, queryDataResultBindings, unknownTypes, unknownTypes.length === 0 ? null : nativeWorkflowSupportedStencilTypes));
}
export class NativeWorkflowNodesGetBuildGuideTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_get_build_guide';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesGetBuildGuideTool.ToolName; }
    get EventDisplayName() { return 'Get Workflow Node Build Guide'; }
    get Description() { return 'Get compact Schema-derived property contracts for specialized node types or non-default common-node configuration. Default StartNoneEvent, EndNoneEvent, EndRejectEvent, and SequenceFlow do not need this guide.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["types"],"properties":{"types":{"type":"array","minItems":1,"uniqueItems":true,"items":{"type":"string","minLength":1}}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) {
        const services = this.bindings.GetExecutionBindings(context);
        return this.bindings.BindHandler((types, ct) => getNativeWorkflowNodeBuildGuide(services, types, ct), [
            { Name: 'types', ClrType: 'System.Text.Json.JsonElement', Description: null, Optional: false },
            { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: false },
        ]);
    }
}
