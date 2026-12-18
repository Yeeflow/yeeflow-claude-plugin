import { NativeAppExecutionPlan, normalizeCompleteNativeReportViewTitles, validateCompleteNativeReportViewDraft, nativeListObject as n, singleNativeListSequence as single, mapNativeListSequence as select } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
/** Complete original DataReportPlanCompletion.CompleteAsync, with the full actual field-flow validator and completion class. */
export class NativeDataReportPlanCompletion {
    Core;
    FlowValidator;
    Bindings;
    constructor(Core, FlowValidator, Bindings) {
        this.Core = Core;
        this.FlowValidator = FlowValidator;
        this.Bindings = Bindings;
    }
    async CompleteAsync(context, tree, node, requirements, draft, cancellationToken) {
        const b = this.Bindings;
        draft = normalizeCompleteNativeReportViewTitles(draft, b.WithRecord.bind(b));
        let error = this.Core.ValidateDraft(draft, NativeToolExecutionResult.Reject);
        if (error !== null)
            return error;
        error = this.FlowValidator.Validate(draft.DataReportFlow, draft.ResourceRefs, draft.Markdown, NativeToolExecutionResult.Reject);
        if (error !== null)
            return error;
        const fields = select(n(single(n(draft.DataReportFlow).Components, component => n(component).Type === 'output')).Fields, field => n(field).Name);
        error = validateCompleteNativeReportViewDraft(draft, fields, b.ViewOperations, NativeToolExecutionResult.Reject, NativeAppExecutionPlan.Target(tree, node) !== null, value => b.ExceptionIs(value, 'ArgumentException'));
        if (error !== null)
            return error;
        error = await b.TitleAvailability.CheckAsync(context, 'datareport', draft.DataReportName, NativeAppExecutionPlan.Target(tree, node)?.Id ?? null, cancellationToken);
        if (error !== null)
            return error;
        return b.SingleNode.CompleteDomainAsync(context, tree, node, requirements, draft, 'datareport', () => null, this.Core.CreateContract.bind(this.Core), cancellationToken);
    }
}
