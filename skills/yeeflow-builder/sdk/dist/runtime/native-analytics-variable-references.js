import { matchesNativeAnalyticsContextIdReference, readNativeFormulaDashboardFrame, nativeListObject as n, anyNativeListSequence as any } from '../core/index.js';
import { NativeDashboardAgentContext } from './native-dashboard-context.js';
import { NativeListFormAgentContext } from './native-form-context.js';
/** Complete Source FormulaToolResources.IsDashboardVariableReference/IsListFormVariableReference. */
export class NativeAnalyticsVariableReferences {
    ListFormBindings;
    Primitives;
    constructor(ListFormBindings, Primitives) {
        this.ListFormBindings = ListFormBindings;
        this.Primitives = Primitives;
    }
    IsDashboardVariableReference(contextScope, reference) {
        const dashboard = this.Primitives.LastOrDefaultFrame(n(contextScope).Frames, frame => n(frame).Kind === NativeDashboardAgentContext.FrameKind);
        const data = dashboard === null ? null : readNativeFormulaDashboardFrame(dashboard);
        if (data === null)
            return false;
        return any(n(data.Variables).TempVars, variable => matchesNativeAnalyticsContextIdReference(reference, '__temp_', n(variable).Id))
            || any(n(data.Variables).Filter, variable => matchesNativeAnalyticsContextIdReference(reference, '__filter_', n(variable).Id));
    }
    IsListFormVariableReference(contextScope, reference) {
        let data;
        try {
            data = NativeListFormAgentContext.GetRequiredFrame(contextScope, this.ListFormBindings);
        }
        catch (error) {
            if (this.Primitives.IsExecutionStateException(error))
                return false;
            throw error;
        }
        return any(n(data.Variables).TempVars, variable => matchesNativeAnalyticsContextIdReference(reference, '__temp_', n(variable).Id))
            || any(n(data.Variables).Filter, variable => matchesNativeAnalyticsContextIdReference(reference, '__filter_', n(variable).Id));
    }
}
