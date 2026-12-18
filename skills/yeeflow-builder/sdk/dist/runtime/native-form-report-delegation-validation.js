import { NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, singleNativeListSequence as single, allNativeListSequence as all, validateAllNativeDataListLayouts, completeNativeFormReportViewsForDataListValidation, validateCompleteNativeFormReportViewFields } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); };
/** Entire Source Continuation.ValidateDefinitionAsync and TryReadReportAttr, with real Catalog-backed field validation. */
export class NativeFormReportDelegationDefinitionValidator {
    Fields;
    Primitives;
    HashContext;
    constructor(Fields, Primitives, HashContext) {
        this.Fields = Fields;
        this.Primitives = Primitives;
        this.HashContext = HashContext;
    }
    async ValidateDefinitionAsync(definition, catalog, cancellationToken) {
        if (n(n(definition).ListInfo).Type !== 32)
            invalid('Form Report backing List Type must be 32.');
        if (n(definition.ListInfo).Status !== 1 || ![1, 5].includes(n(definition.ListInfo).Flags) || !n(definition.ListInfo).IsItemPerm
            || n(definition.ListInfo).IsVerRecord || n(definition.ListInfo).HasComment)
            invalid('Form Report backing List metadata is invalid.');
        const layoutView = n(definition.ListInfo).LayoutView;
        let isViewDetail, isExport;
        if (layoutView.valueKind !== 'Object' || [...layoutView.enumerateObject()].length !== 2
            || (isViewDetail = layoutView.tryGetProperty('isViewDetail')) === undefined || !['True', 'False'].includes(isViewDetail.valueKind)
            || (isExport = layoutView.tryGetProperty('isExport')) === undefined || !['True', 'False'].includes(isExport.valueKind))
            invalid('Form Report backing List LayoutView is invalid.');
        if (!all(n(definition.FormReport).Id, character => character >= '0' && character <= '9'))
            invalid('Form Report ID must contain digits only.');
        if (isBuilderWhitespace(n(definition.FormReport).DefKey ?? '') || isBuilderWhitespace(n(definition.FormReport).Name ?? ''))
            invalid('Form Report DefKey and Name are required.');
        if (n(definition.ListInfo).Title !== n(definition.FormReport).Name || n(definition.ListInfo).Description !== n(definition.FormReport).Description)
            invalid('Form Report and backing List metadata must match.');
        const attr = this.TryReadReportAttr(n(definition.FormReport).Attr);
        if (!attr.Valid || attr.IsViewDetail !== isViewDetail.getBoolean() || attr.IsExport !== isExport.getBoolean())
            invalid('Form Report Attr is invalid.');
        await this.Fields.ValidateFieldsAsync(definition.Fields, 32, catalog, cancellationToken);
        validateAllNativeDataListLayouts(completeNativeFormReportViewsForDataListValidation(definition.Views, this.HashContext), 32);
        const defaultView = n(single(definition.Views, view => n(view).IsDefault)), defaultViewDetail = defaultView.LayoutView.tryGetProperty('Attr_IsViewDetail');
        if (defaultViewDetail === undefined || !['True', 'False'].includes(defaultViewDetail.valueKind) || defaultViewDetail.getBoolean() !== isViewDetail.getBoolean())
            invalid('The default Form Report view detail setting must match the report setting.');
        for (const view of source(definition.Views))
            validateCompleteNativeFormReportViewFields(n(view), definition.Fields);
        const settings = new NativeJsonDocument(n(definition.FormReport).Settings);
        try {
            const root = settings.rootElement;
            let reportFields, subListId;
            if (root.valueKind !== 'Object' || (reportFields = root.tryGetProperty('Fields')) === undefined || reportFields.valueKind !== 'Array'
                || (subListId = root.tryGetProperty('SubListID')) === undefined || subListId.valueKind !== 'String')
                invalid('Form Report Settings must contain Fields and SubListID.');
            const p = this.Primitives, keys = select(select(reportFields.enumerateArray(), field => field.getProperty('Key').getString()), key => key === 'RequestTitle' ? 'RequestTitle' : key);
            function* appended() { yield* keys; yield 'RequestTitle'; }
            const expectedInternalNames = [...p.OrderOrdinal(p.DistinctOrdinal(appended()))];
            const actualInternalNames = [...p.OrderOrdinal(p.DistinctOrdinal(select(definition.Fields, field => n(field).InternalName)))];
            if (!p.SequenceEqualOrdinal(expectedInternalNames, actualInternalNames))
                invalid('Form Report Settings.Fields do not match the backing List fields.');
        }
        finally {
            settings.dispose();
        }
    }
    TryReadReportAttr(value) {
        const failed = { Valid: false, IsViewDetail: false, IsExport: false };
        if (isBuilderWhitespace(value ?? ''))
            return failed;
        try {
            const document = new NativeJsonDocument(value);
            try {
                const root = document.rootElement;
                let detail, export_;
                if (root.valueKind !== 'Object' || [...root.enumerateObject()].length !== 2
                    || (detail = root.tryGetProperty('isViewDetail')) === undefined || !['True', 'False'].includes(detail.valueKind)
                    || (export_ = root.tryGetProperty('isExport')) === undefined || !['True', 'False'].includes(export_.valueKind))
                    return failed;
                return { Valid: true, IsViewDetail: detail.getBoolean(), IsExport: export_.getBoolean() };
            }
            finally {
                document.dispose();
            }
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError && error.exceptionType === 'JsonException' || this.Primitives.ExceptionIs(error, 'JsonException'))
                return failed;
            throw error;
        }
    }
}
