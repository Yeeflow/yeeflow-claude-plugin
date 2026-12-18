import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, nativeJsonDomTypes, nativeWorkflowFormDefinitionType, nativeWorkflowNodeGraphDefinitionType, deserializeNativeJson } from '../core/index.js';
import { NativeWorkflowDesignerChatAgentContext } from './native-workflow-designer-context.js';
import { NativeChildArtifactApplicatorBase, NativeJsonChildArtifactApplicator } from './native-child-artifact-applicator.js';
import { NativeChildRuntimeError } from './native-child-errors.js';
export class NativeDesignerFormArtifactApplicator extends NativeChildArtifactApplicatorBase {
    bindings;
    constructor(bindings) {
        super('WorkflowDesignerChatAgent', 'workflow-form-definition', nativeWorkflowFormDefinitionType);
        this.bindings = bindings;
    }
    async ApplyAsync(accessor, artifact, expectedTargetKey, ct) {
        const form = this.Parse(artifact), key = NativeDesignerFormArtifactApplicator.ValidateTargetKey(artifact, expectedTargetKey, form.Id, 'id'), parent = accessor.GetRequired(this.bindings.ContextType);
        if (NativeDesignerFormArtifactApplicator.IsAlreadyApplied(parent.State.AppliedChildArtifacts, artifact))
            return [key, false];
        const definition = deserializeNativeJson(artifact.Content, { kind: 'json-element' }, 'default'), formdef = definition.tryGetProperty('formdef');
        if (formdef?.valueKind !== 'Object')
            throw new NativeChildRuntimeError('InvalidDataException', 'Designer Form proposal must contain a complete formdef object.');
        await accessor.UpdateStateAsync(this.bindings.ContextType, current => current.State.With({ Definition: definition.clone(),
            AppliedChildArtifacts: NativeDesignerFormArtifactApplicator.AddApplied(current.State.AppliedChildArtifacts, artifact) }), ct);
        return [key, true];
    }
}
export class NativeDesignerNodeArtifactApplicator extends NativeChildArtifactApplicatorBase {
    bindings;
    constructor(bindings) {
        super('WorkflowDesignerChatAgent', 'workflow-node-graph-definition', nativeWorkflowNodeGraphDefinitionType);
        this.bindings = bindings;
    }
    async ApplyAsync(accessor, artifact, expectedTargetKey, ct) {
        this.Parse(artifact);
        const key = NativeDesignerNodeArtifactApplicator.ValidateTargetKey(artifact, expectedTargetKey, 'workflow-node-graph', 'graph target'), parent = accessor.GetRequired(this.bindings.ContextType);
        if (NativeDesignerNodeArtifactApplicator.IsAlreadyApplied(parent.State.AppliedChildArtifacts, artifact))
            return [key, false];
        const graph = deserializeNativeJson(artifact.Content, { kind: 'json-element' }, 'default');
        if (graph.tryGetProperty('nodes')?.valueKind !== 'Array')
            throw new NativeChildRuntimeError('InvalidDataException', 'Designer graph proposal must contain nodes.');
        await accessor.UpdateStateAsync(this.bindings.ContextType, current => current.State.With({ Definition: graph.clone(),
            AppliedChildArtifacts: NativeDesignerNodeArtifactApplicator.AddApplied(current.State.AppliedChildArtifacts, artifact) }), ct);
        return [key, true];
    }
}
export class NativeDesignerNodePropertyArtifactApplicator extends NativeJsonChildArtifactApplicator {
    bindings;
    constructor(bindings) {
        super('WorkflowDesignerChatAgent', 'workflow-node-properties-definition', 'targetNodeId', bindings.JsonDomHashContext);
        this.bindings = bindings;
    }
    async ApplyAsync(accessor, artifact, expectedTargetKey, ct) {
        const [content, key] = this.ParseAndValidate(artifact, expectedTargetKey);
        if (!(content.get('properties') instanceof Obj))
            throw new NativeChildRuntimeError('InvalidDataException', 'Designer node property proposal must contain a properties object.');
        const parent = accessor.GetRequired(this.bindings.ContextType);
        if (NativeDesignerNodePropertyArtifactApplicator.IsAlreadyApplied(parent.State.AppliedChildArtifacts, artifact))
            return [key, false];
        await accessor.UpdateStateAsync(this.bindings.ContextType, current => current.State.With({ Definition: this.bindings.SerializeDefaultNodeToElement(content),
            AppliedChildArtifacts: NativeDesignerNodePropertyArtifactApplicator.AddApplied(current.State.AppliedChildArtifacts, artifact) }), ct);
        return [key, true];
    }
}
export class NativeDesignerControlArtifactApplicator extends NativeJsonChildArtifactApplicator {
    bindings;
    constructor(bindings) {
        super('WorkflowDesignerChatAgent', 'workflow-control-definition', 'id', bindings.JsonDomHashContext);
        this.bindings = bindings;
    }
    async ApplyAsync(accessor, artifact, expectedTargetKey, ct) {
        const [content, key] = this.ParseAndValidate(artifact, expectedTargetKey);
        if (isBuilderWhitespace(content.get('type')?.getValue(nativeJsonDomTypes.string) ?? ''))
            throw new NativeChildRuntimeError('InvalidDataException', 'Designer control proposal must include its control type.');
        const parent = accessor.GetRequired(this.bindings.ContextType);
        if (NativeDesignerControlArtifactApplicator.IsAlreadyApplied(parent.State.AppliedChildArtifacts, artifact))
            return [key, false];
        await accessor.UpdateStateAsync(this.bindings.ContextType, current => current.State.With({ Definition: this.bindings.SerializeDefaultNodeToElement(content),
            AppliedChildArtifacts: NativeDesignerControlArtifactApplicator.AddApplied(current.State.AppliedChildArtifacts, artifact) }), ct);
        return [key, true];
    }
}
