import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { deserializeNativeDataListJson } from '../../data-list-metadata-json.js';
import { nativeListObject as n, nativeListEnumerable as source } from './native-definition-projection.js';
import { allowsNativeUnconfiguredListInfoLayoutView } from './native-info-validation.js';
function invalidState(message) { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); }
function argumentNull(parameter) { throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${parameter}')`, null, parameter); }
function requireFormValue(value, property) { if (value === null || isBuilderWhitespace(value))
    invalidState(`${property} is required.`); }
/** Entire original GetFormIds, including the complete shared objectIndex Context codec. */
export function getNativeDataListFormIds(definition) {
    const ids = new Set([...source(n(definition).Forms)].map(form => n(form).LayoutId));
    const raw = n(definition.AdditionalProperties).get('objectIndex');
    if (raw !== undefined) {
        const index = deserializeNativeDataListJson(raw.getRawText(), 'DataListObjectIndex', 'context') ?? invalidState('The List object index is invalid.');
        for (const form of source(index.Forms))
            ids.add(n(form).LayoutId);
    }
    return ids;
}
/** Entire original ValidateAll. Form identities use exact ordinal string keys. */
export function validateAllNativeDataListForms(forms, savedForms) {
    if (forms === null)
        argumentNull('forms');
    const ids = new Set();
    for (const form of forms) {
        requireFormValue(n(form).LayoutId, 'forms[].LayoutID');
        if (ids.has(n(form).LayoutId))
            invalidState(`Duplicate form LayoutID '${n(form).LayoutId ?? ''}'.`);
        ids.add(n(form).LayoutId);
        if (n(form).Type !== 1)
            invalidState('forms[].Type must be 1.');
        if (n(form).LayoutView.valueKind !== 'Object')
            invalidState('forms[].LayoutView must be a JSON object.');
        const saved = savedForms?.find(value => value?.LayoutId === n(form).LayoutId);
        if (!saved && (n(form).IsDefault || n(form).IsItemPerm))
            invalidState(`Form '${n(form).LayoutId}' must have IsDefault and IsItemPerm set to false.`);
        if (saved && (n(form).IsDefault !== saved.IsDefault || n(form).IsItemPerm !== saved.IsItemPerm))
            invalidState(`Form '${n(form).LayoutId}' must preserve its saved IsDefault and IsItemPerm values.`);
    }
}
/** Original forms overload: listInfo argument guard precedes ValidateAll and ordinal ID collection. */
export function validateNativeDataListFormReferences(listInfo, forms, baseline = null, savedForms) {
    if (listInfo === null)
        argumentNull('listInfo');
    validateAllNativeDataListForms(forms, savedForms);
    validateNativeDataListFormReferencesByIds(listInfo, new Set([...source(forms)].map(form => n(form).LayoutId)), baseline);
}
/** Original IReadOnlySet overload: the sole Info validator retains its unconfigured-layout short circuit. */
export function validateNativeDataListFormReferencesByIds(listInfo, ids, baseline = null) {
    if (allowsNativeUnconfiguredListInfoLayoutView(listInfo, baseline))
        return;
    if (n(ids).size === 0)
        return;
    for (const action of ['add', 'edit', 'view']) {
        const binding = listInfo.LayoutView.tryGetProperty(action);
        if (binding === undefined)
            continue;
        const formId = binding.getString();
        if (formId === 'default')
            continue;
        if (!ids.has(formId))
            invalidState(`listInfo.LayoutView.${action} must reference an existing form LayoutID.`);
    }
}
