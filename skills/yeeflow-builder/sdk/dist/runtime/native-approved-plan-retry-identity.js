import { getRequiredApplicationScope, nativeApplicationScopeEquals, NativeApplicationScopeValidationError, nativeListObject as n } from '../core/index.js';
import { NativeChatAgentContext } from './native-chat-agent-context.js';
/** Complete original ApprovedPlanRetryIdentity.cs, including both Source members and the real Context registry read. */
export class NativeApprovedPlanRetryIdentity {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    async MatchesAsync(contexts, registry, source, userId, currentContext, cancellationToken) {
        if (n(source).RunAsUserId !== userId)
            return false;
        const record = await n(contexts).GetAsync(source.TenantId, source.RunId, cancellationToken);
        if (record === null)
            return false;
        const original = n(registry).Deserialize(source, record);
        if (!(original instanceof NativeChatAgentContext))
            return false;
        const previousContext = n(original.Requirements).Context;
        if (source.AgentType !== 'AppChatAgent' && !this.HasApplicationScope(previousContext) && !this.HasApplicationScope(currentContext))
            return true;
        try {
            const previousScope = getRequiredApplicationScope(previousContext), currentScope = getRequiredApplicationScope(currentContext);
            return nativeApplicationScopeEquals(previousScope, currentScope);
        }
        catch (error) {
            if (error instanceof NativeApplicationScopeValidationError || this.Primitives.ExceptionIs(error, 'AIBuilderValidationException'))
                return false;
            throw error;
        }
    }
    HasApplicationScope(context) {
        return n(context).has('appID') || context.has('appId') || context.has('listSetID') || context.has('listSetId');
    }
}
