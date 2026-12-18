import { NativeChildRuntimeError, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
export class NativeChildArtifactIntegrator {
    #applicators = new Map();
    constructor(applicators) {
        nativeChildNotNull(applicators, 'applicators');
        for (const item of applicators) {
            if (item == null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            const parentType = item.ParentAgentType, artifactType = item.ArtifactType;
            let artifacts = this.#applicators.get(parentType);
            if (artifacts === undefined) {
                artifacts = new Map();
                this.#applicators.set(parentType, artifacts);
            }
            if (artifacts.has(artifactType))
                throw new NativeChildRuntimeError('ArgumentException', `An item with the same key has already been added. Key: (${parentType ?? ''}, ${artifactType ?? ''})`);
            artifacts.set(artifactType, item);
        }
    }
    async ApplyChildDependenciesAsync(parentContext, dependencyOutputs, runtimeState, executionStore, signal) {
        const parent = parentContext.Current.Execution, childOutputs = [];
        for (const output of dependencyOutputs) {
            // Both tuple components are evaluated before ContainsKey, even when the parent has no applicators.
            const parentType = parentContext.Current.AgentType, artifactType = output.Artifact.ArtifactType;
            if (!this.#applicators.get(parentType)?.has(artifactType))
                continue;
            const source = await executionStore.GetTaskAsync(parent.TenantId, output.RunId, signal) ?? nativeExecutionStateError(`Dependency task '${output.RunId}' is missing.`);
            if (source.PlanId === parent.PlanId && source.ParentRunId === parent.RunId)
                childOutputs.push(output);
        }
        return await this.ApplyAsync(parentContext, childOutputs, runtimeState, signal);
    }
    async ApplyAsync(parentContext, dependencyOutputs, runtimeState, signal) {
        nativeChildNotNull(parentContext, 'parentContext');
        nativeChildNotNull(dependencyOutputs, 'dependencyOutputs');
        nativeChildNotNull(runtimeState, 'runtimeState');
        const results = [];
        for (const output of dependencyOutputs) {
            const artifact = output.Artifact, applicator = this.#applicators.get(parentContext.Current.AgentType)?.get(artifact.ArtifactType);
            if (applicator === undefined)
                continue;
            const todo = runtimeState.GetTodoByChildRunId(artifact.RunId);
            if (todo?.ExpectedArtifactType != null && todo.ExpectedArtifactType !== artifact.ArtifactType)
                nativeExecutionStateError(`Child run '${artifact.RunId}' returned Artifact type '${artifact.ArtifactType}', but todo '${todo.Key}' expects '${todo.ExpectedArtifactType}'.`);
            const [targetKey, stateChanged] = await applicator.ApplyAsync(parentContext, artifact, todo?.TargetKey ?? null, signal);
            const todoResult = runtimeState.CompleteChild(artifact.RunId, `Child Artifact '${artifact.ArtifactType}' target '${targetKey}' was validated and applied.`);
            results.push({ ChildRunId: artifact.RunId, ArtifactType: artifact.ArtifactType, TargetKey: targetKey, StateChanged: stateChanged, AffectedTodoKeys: todoResult.AffectedKeys });
        }
        return results;
    }
    async ApplyArtifactAsync(parentContext, artifact, expectedTargetKey, signal) {
        nativeChildNotNull(parentContext, 'parentContext');
        nativeChildNotNull(artifact, 'artifact');
        const applicator = this.#applicators.get(parentContext.Current.AgentType)?.get(artifact.ArtifactType)
            ?? nativeExecutionStateError(`Agent '${parentContext.Current.AgentType}' cannot apply child Artifact type '${artifact.ArtifactType}'.`);
        const [targetKey, stateChanged] = await applicator.ApplyAsync(parentContext, artifact, expectedTargetKey, signal);
        return { ChildRunId: artifact.RunId, ArtifactType: artifact.ArtifactType, TargetKey: targetKey, StateChanged: stateChanged, AffectedTodoKeys: [] };
    }
}
