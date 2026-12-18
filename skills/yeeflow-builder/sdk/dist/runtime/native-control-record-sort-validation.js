import { NativeControlRecordSortValidationCore, hasNativeNonEmptyControlType, tryParseNativeStructuredControlIntent, nativeListObject as n } from '../core/index.js';
import { NativeWorkflowControlAgentContext } from './native-control-context.js';
/** Full Source context recovery, using the sole WorkflowAgentContext pure helpers. */
export class NativeControlRecordSortValidation {
    Core;
    constructor(Core) {
        this.Core = Core;
    }
    ReadParentIntent(context) {
        const workflow = n(n(context).AgentContext).Current;
        if (!(workflow instanceof NativeWorkflowControlAgentContext))
            return null;
        let value = n(workflow.Requirements).ControlIntent;
        if (!hasNativeNonEmptyControlType(value)) {
            const recovered = tryParseNativeStructuredControlIntent(n(context.Task).TaskInput);
            if (recovered !== undefined)
                value = recovered;
        }
        return this.Core.ReadIntent(value);
    }
}
