import { nativeAgentResourceSnapshot } from '../contracts/native-agent-resources.js';
import { NativeChildRuntimeError, nativeChildNotNull } from './native-child-errors.js';
/** Original EmptyAIBuilderResourceCatalog, including the interface's empty ListAsync default. */
export class NativeEmptyBuilderResourceCatalog {
    SearchAsync(_query, _allowedScopes, _maxResults = 5, _signal) { return Promise.resolve([]); }
    GetAsync(_relativePath, _allowedScopes, _signal) { return Promise.resolve(null); }
    ListAsync(_relativePrefix, _allowedScopes, _signal) { return Promise.resolve([]); }
}
/** Original InlineAIAgentResourceProvider. It performs no catalog lookup or snapshot persistence. */
export class NativeInlineAgentResourceProvider {
    ResolveAsync(definition, signal) {
        nativeChildNotNull(definition, 'definition');
        if (signal?.aborted)
            throw new NativeChildRuntimeError('OperationCanceledException', 'The operation was canceled.');
        return Promise.resolve(nativeAgentResourceSnapshot({ SnapshotId: `inline:${definition.AgentType}`, AgentType: definition.AgentType, Instructions: definition.Instructions }));
    }
}
