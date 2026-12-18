import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable as source, anyNativeListSequence as any, filterNativeListSequence as where, mapNativeListSequence as select } from '../list/native-definition-projection.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
function count(values, predicate = () => true) {
    let result = 0;
    for (const value of source(values))
        if (predicate(value))
            result++;
    return result;
}
/** Entire Source ValidateRequests. The complete async finalizer lives in the owning Runtime leaf. */
export function validateNativeDataReportViewRequests(requests, existing, primitives) {
    if (requests === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'requests')", null, 'requests');
    if (requests.length === 0 || requests.length > 20 || any(requests, request => request === null
        || isBuilderWhitespace(request.Title ?? '') || isBuilderWhitespace(request.Requirement ?? '')))
        argument('Provide a title and complete approved requirement for every requested view.');
    if (any(requests, request => ![0, 100, 102, 105, 998, 999].includes(n(request).Type)))
        argument('Data Report custom views support Types 0, 100, 102, 105, 998 and 999.');
    if (count(primitives.DistinctOrdinal(select(where(requests, request => n(request).LayoutId !== null), request => n(request).LayoutId)))
        !== count(requests, request => n(request).LayoutId !== null))
        argument('Existing layout targets must be unique within the requested changes.');
    for (const request of where(requests, request => n(request).LayoutId !== null)) {
        const current = primitives.SingleOrDefault(existing, view => n(view).LayoutId === n(request).LayoutId)
            ?? argument(`Existing view '${n(request).LayoutId ?? ''}' was not found.`);
        if (current.Type !== n(request).Type)
            argument('An existing view retains its Type; create a new view for a different Type.');
    }
    const defaults = count(requests, request => n(request).IsDefault);
    if (defaults > 1 || defaults === 0 && !any(existing, view => n(view).IsDefault
        && !any(requests, request => n(request).LayoutId === n(view).LayoutId)))
        argument('The final saved views must have exactly one default view.');
}
