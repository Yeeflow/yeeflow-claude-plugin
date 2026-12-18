import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
/** Entire original ReportTitleAvailability.CheckAsync, including its Error conversion point. */
export class NativeReportTitleAvailability {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async CheckAsync(context, reportKind, title, excludedListId, cancellationToken) {
        const label = reportKind === 'datareport' ? 'Data Report' : reportKind === 'formreport' ? 'Form Report' : (() => { throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'reportKind')", null, 'reportKind'); })();
        const lists = this.Bindings.DataLists(context);
        if (lists === null)
            return NativeToolExecutionResult.Reject(`${reportKind}_title_check_unavailable`, `The host must provide the application-wide table title check before planning or executing a ${label}.`);
        const normalized = trimBuilderWhitespace(n(title));
        try {
            if (await lists.CheckDataListTitleAsync(normalized, excludedListId, cancellationToken))
                return NativeToolExecutionResult.Reject(`${reportKind}_title_already_exists`, `A table named '${normalized}' already exists in this application. Ask the user for a different report name; do not silently rename it.`, { title: normalized });
            return null;
        }
        catch (error) {
            if ((error instanceof NativeChildRuntimeError && error.exceptionType === 'OperationCanceledException' || this.Bindings.ExceptionIs(error, 'OperationCanceledException')) && this.Bindings.IsCancellationRequested(cancellationToken))
                throw error;
            n(this.Bindings.Logger(context)).LogError(error, '{ReportKind} title check failed. Title={Title} ExcludedListId={ExcludedListId}', reportKind, normalized, excludedListId);
            return NativeToolExecutionResult.Reject(`${reportKind}_title_check_failed`, 'The application-wide table title check failed. Availability is unknown; do not continue planning or execution.', { retryable: true });
        }
    }
}
