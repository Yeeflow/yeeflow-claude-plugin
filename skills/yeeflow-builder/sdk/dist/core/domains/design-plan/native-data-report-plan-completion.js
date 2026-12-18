import { createNativeDesignPlanContract } from './native-models.js';
import { configureNativeDataReportDraftSchema } from './native-report-draft-schema.js';
import { nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
/** All pure DataReportPlanCompletion members; its whole Complete call chain lives in the one Runtime companion. */
export class NativeDataReportPlanCompletionCore {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    ConfigureDraftSchema(schema, enabled, context) { configureNativeDataReportDraftSchema(schema, enabled, context); }
    ValidateDraft(draft, reject) {
        if (isBuilderWhitespace(n(draft).DataReportName ?? '') || trimBuilderWhitespace(draft.DataReportName).length > 200)
            return reject('datareport_name_required', 'A Data Report plan must contain its exact business name in draft.dataReportName.');
        const refs = [...where(draft.ResourceRefs, reference => n(reference).Kind === 'datalist')];
        if (refs.length === 0 || any(refs, reference => isBuilderWhitespace(n(reference).Id ?? '')) || this.Primitives.DistinctCountOrdinal(select(refs, reference => n(reference).Id)) !== refs.length || n(draft.ResourceRefs).length !== refs.length)
            return reject('datareport_list_reference_required', 'A Data Report plan must contain one or more unique authoritative Data List resource references and no other resource kinds.');
        return null;
    }
    CreateContract(draft) {
        return createNativeDesignPlanContract({ DataReportName: trimBuilderWhitespace(n(n(draft).DataReportName)), DataReportFlow: draft.DataReportFlow, ReportViews: draft.ReportViews, ResourceRefs: draft.ResourceRefs });
    }
}
