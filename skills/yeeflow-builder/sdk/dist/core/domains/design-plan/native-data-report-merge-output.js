import { nativeListEnumerable, nativeListObject as n, concatNativeListSequence as concat, filterNativeListSequence as where } from '../list/native-definition-projection.js';
/** Entire original DataReportMergeOutput.Resolve<T>, retaining lazy input reads and rename order. */
export function resolveNativeDataReportMergeOutput(left, right, join, mergeFields, mappedRightKeys, key, name, rename, primitives) {
    const fields = [...primitives.DistinctByOrdinal(concat(left, where(right, field => !mergeFields || !primitives.Contains(n(mappedRightKeys), key(field)))), key)];
    if (join !== 'inner' && join !== 'right' && !(join === 'full' && mergeFields))
        return fields;
    const names = primitives.NewOrdinalStringSet(), result = [];
    for (const field of nativeListEnumerable(fields)) {
        const original = name(field);
        let unique = original;
        for (let suffix = 1; !primitives.Add(names, unique); suffix++)
            unique = `${original ?? ''}_${primitives.FormatInt32CurrentCulture(suffix)}`;
        result.push(rename(field, unique));
    }
    return result;
}
