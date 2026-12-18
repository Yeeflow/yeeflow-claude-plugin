import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDesignPlanBaselineContextCore as Core, NativeDesignPlanBaselineFrame, NativeAkAgentBaselineDirectory, NativeAkAgentBaselineComponent, nativeFormulaWorkflowFrameValue, nativeDesignPlanJsonPolicy, nativeListObject as n, mapNativeListSequence as select } from '../core/index.js';
import { createNativeContextFrame, appendNativeContextFrame, emptyNativeContextScope } from './native-context-scope.js';
import { createNativeListFrame } from './native-list-context.js';
import { withNativeWorkflowConnectionEndpoints } from './native-workflow-scope.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original BuildAsync/CreateScope, using the same immutable baseline and sole actual Workflow/List frames. */
export class NativeDesignPlanBaselineContext {
    Baselines;
    Primitives;
    static FrameKind = Core.FrameKind;
    constructor(Baselines, Primitives) {
        this.Baselines = Baselines;
        this.Primitives = Primitives;
    }
    async BuildAsync(context, tree, node, ct) {
        const baseline = await this.Baselines.ResolveAsync(context, tree, node, ct);
        if (baseline === null)
            return emptyNativeContextScope;
        return this.CreateScope(n(node.Contract).Baseline, baseline.Definition);
    }
    CreateScope(reference, definition) {
        const p = this.Primitives;
        let agentDirectory = null;
        if (n(n(reference).ResourceRef).Kind === 'akagent') {
            const agent = p.Deserialize(definition, p.AgentType, 'context') ?? invalid('The Agent planning baseline is invalid.');
            const id = p.FormatInt64Invariant(agent.ID), name = agent.Name, type = agent.Type;
            let index = 0;
            const components = Array.from(select(agent.Components, value => {
                const currentIndex = index++;
                return new NativeAkAgentBaselineComponent('/Components/' + p.FormatCurrentCultureInt32(currentIndex), p.FormatInt64Invariant(n(value).ID), value.Name, value.Type, value.SubType);
            }));
            agentDirectory = new NativeAkAgentBaselineDirectory(id, name, type, components);
        }
        const objectKey = n(reference.ResourceRef).Id, frame = new NativeDesignPlanBaselineFrame(reference, Core.Members(definition, ''), agentDirectory);
        let scope = appendNativeContextFrame(emptyNativeContextScope, createNativeContextFrame(Core.FrameKind, objectKey, { value: frame, type: p.FrameJsonType }));
        if (n(reference.ResourceRef).Kind === 'workflow') {
            const workflow = p.Deserialize(definition, p.WorkflowType, nativeDesignPlanJsonPolicy) ?? invalid('The Workflow planning baseline is invalid.');
            const objectKey = workflow.Key, key = workflow.Key, name = workflow.Name, description = workflow.Description, type = workflow.WorkflowType, variables = n(workflow.DefinitionJson).Variables, id = workflow.Id;
            const pages = Array.from(select(n(workflow.DefinitionJson).PageUrls, page => ({
                Id: Core.Text(page, 'id') ?? invalid('The baseline form ID is missing.'), Type: Core.Number(page, 'type', p), Name: Core.Text(page, 'name'),
                Title: Core.Text(page, 'title') ?? '', PageType: Core.Number(page, 'pagetype', p),
            })));
            const nodes = Array.from(select(n(workflow.DefinitionJson).Nodes, node => {
                const id = Core.Text(node, 'id') ?? Core.Text(node, 'resourceid') ?? invalid('The baseline node ID is missing.');
                const stencil = node.tryGetProperty('stencil'), type = stencil === undefined ? '' : Core.Text(stencil, 'id') ?? '';
                const properties = node.tryGetProperty('properties'), name = properties === undefined ? null : Core.NodeName(properties);
                return withNativeWorkflowConnectionEndpoints({ Id: id, Type: type, Name: name, SourceNodeId: null, TargetNodeId: null }, node);
            }));
            const value = { Key: key, Name: name, Description: description,
                WorkflowType: type, Variables: variables, Id: id, Pages: pages, Nodes: nodes };
            scope = appendNativeContextFrame(scope, createNativeContextFrame('workflow', objectKey, nativeFormulaWorkflowFrameValue(value)));
        }
        else if (n(reference.ResourceRef).Kind === 'datalist') {
            const list = p.Deserialize(definition, p.ListType, nativeDesignPlanJsonPolicy) ?? invalid('The Data List planning baseline is invalid.');
            scope = appendNativeContextFrame(scope, createNativeListFrame(list));
        }
        return scope;
    }
}
