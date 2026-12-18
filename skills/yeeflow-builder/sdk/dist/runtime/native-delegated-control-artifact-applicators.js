import { NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../core/index.js';
import { NativeWorkflowControlAgentContext, NativeWorkflowControlAgentState } from './native-control-context.js';
import { NativeJsonChildArtifactApplicator } from './native-child-artifact-applicator.js';
import { nativeExecutionStateError } from './native-child-errors.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
/** All generic specialized controls share the original complete JSON Artifact base. */
export class NativeDelegatedControlArtifactApplicator extends NativeJsonChildArtifactApplicator {
    ExpectedControlType;
    Bindings;
    constructor(parentAgentType, artifactType, ExpectedControlType, Bindings) {
        super(parentAgentType, artifactType, 'id', Bindings.JsonDomHashContext);
        this.ExpectedControlType = ExpectedControlType;
        this.Bindings = Bindings;
    }
    async ApplyAsync(parentContext, artifact, expectedTargetKey, cancellationToken) {
        const [content, targetKey] = this.ParseAndValidate(artifact, expectedTargetKey);
        this.ValidateControlType(content, artifact);
        const definition = this.Bindings.SerializeDefaultNodeToElement(content);
        if (!(parentContext.Current instanceof NativeWorkflowControlAgentContext))
            nativeExecutionStateError(`Agent '${parentContext.Current.AgentType}' cannot receive control Artifact '${artifact.ArtifactType}'.`);
        return await this.ApplyToControlAsync(parentContext, artifact, targetKey, definition, cancellationToken);
    }
    async ApplyToControlAsync(parentContext, artifact, targetKey, definition, cancellationToken) {
        const context = parentContext.GetRequired(this.Bindings.ControlContextType);
        // The cast preserves CLR-null and nullable dictionary values at the shared base's original guard.
        if (NativeDelegatedControlArtifactApplicator.IsAlreadyApplied(context.State.AppliedChildArtifacts, artifact))
            return [targetKey, false];
        await parentContext.UpdateStateAsync(this.Bindings.ControlContextType, current => new NativeWorkflowControlAgentState({
            ...current.State, Definition: definition,
            AppliedChildArtifacts: NativeDelegatedControlArtifactApplicator.AddApplied(current.State.AppliedChildArtifacts, artifact),
        }), cancellationToken);
        return [targetKey, true];
    }
    ValidateControlType(content, artifact) {
        const controlType = content.get('type')?.getValue(nativeJsonDomTypes.string)
            ?? nativeExecutionStateError(`Child Artifact '${artifact.RunId}' is missing control type.`);
        if (this.ExpectedControlType !== null && controlType !== this.ExpectedControlType)
            nativeExecutionStateError(`Child Artifact '${artifact.RunId}' returned control type '${controlType}', expected '${this.ExpectedControlType}'.`);
    }
}
export class NativeWorkflowSpecializedControlArtifactApplicator extends NativeDelegatedControlArtifactApplicator {
    constructor(artifactType, controlType, bindings) {
        super('FormControlAgent', artifactType, controlType, bindings);
    }
}
export class NativeWorkflowCollectionSceneArtifactApplicator extends NativeDelegatedControlArtifactApplicator {
    constructor(bindings) {
        super('FormControlAgent', 'workflow-collection-control-definition', null, bindings);
    }
    ValidateControlType(content, artifact) {
        // Source reads the string before checking the root; a wrong value kind must still throw.
        content.get('type')?.getValue(nativeJsonDomTypes.string)
            ?? nativeExecutionStateError(`Child Artifact '${artifact.RunId}' is missing control type.`);
        if (!NativeWorkflowCollectionSceneArtifactApplicator.IsCompatibleRoot(content))
            nativeExecutionStateError(`Child Artifact '${artifact.RunId}' must return a collection root or a container scene with exactly one Collection.`);
    }
    static IsCompatibleRoot(content) {
        if (content === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        return content.get('type')?.getValue(nativeJsonDomTypes.string) === 'collection'
            || content.get('type')?.getValue(nativeJsonDomTypes.string) === 'container' && this.CountCollections(content) === 1;
    }
    static CountCollections(node) {
        let count = 0;
        if (node instanceof NativeJsonDomObject) {
            const self = this.IsCollection(node) ? 1 : 0;
            for (const [, value] of node)
                count = this.CheckedSum(count, this.CountCollections(value));
            count = (self + count) | 0;
        }
        else if (node instanceof NativeJsonDomArray)
            for (const value of node)
                count = this.CheckedSum(count, this.CountCollections(value));
        return count;
    }
    static IsCollection(item) {
        const type = item.get('type');
        if (!(type instanceof NativeJsonDomValue))
            return false;
        const value = type.tryGetValue(nativeJsonDomTypes.string);
        return value.success && value.value === 'collection';
    }
    static CheckedSum(left, right) {
        const sum = left + right;
        if (sum > 2147483647 || sum < -2147483648)
            throw new NativeChildRuntimeError('OverflowException', 'Arithmetic operation resulted in an overflow.');
        return sum;
    }
}
