import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { findNativeDelegatedPlanIntent, nativeDelegatedTaskInstructions } from '../../native-delegated-intent.js';
/** Original ListAgentContext.ResolveDelegatedIntent shares only the identical plan search and fallback. */
export function resolveNativeListDelegatedIntent(creation) {
    if (creation.PlanDetails !== null && creation.TaskKey !== null && !isBuilderWhitespace(creation.TaskKey)) {
        const intent = findNativeDelegatedPlanIntent(creation.PlanDetails, creation.TaskKey);
        if (intent !== undefined)
            return intent;
    }
    try {
        const root = new NativeJsonElement(creation.Task.TaskInput);
        if (root.valueKind === 'Object' && root.tryGetProperty('operation')?.valueKind === 'String')
            return root.clone();
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
    }
    return nativeDelegatedTaskInstructions(creation);
}
