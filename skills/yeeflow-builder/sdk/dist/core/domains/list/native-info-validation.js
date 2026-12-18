import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject } from './native-definition-projection.js';
import { isSupportedListInfoType } from './list-metadata.js';
function invalidState(message) { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); }
export function isNativeUnconfiguredListInfoLayoutView(layout) {
    return layout.valueKind === 'Undefined' || layout.valueKind === 'String' && layout.getString() === ''
        || layout.valueKind === 'Object' && layout.enumerateObject().next().done === true;
}
export function allowsNativeUnconfiguredListInfoLayoutView(value, baseline) {
    const info = nativeListObject(value);
    return isNativeUnconfiguredListInfoLayoutView(info.LayoutView) && (info.LayoutView.valueKind !== 'Undefined'
        || baseline !== null && baseline.ListId === info.ListId && baseline.LayoutView.valueKind === 'Undefined');
}
export function validateNativeListInfoLayoutView(layout) {
    if (layout.valueKind !== 'Object')
        invalidState('listInfo.LayoutView must be a JSON object.');
    for (const name of ['add', 'edit', 'view']) {
        const view = layout.tryGetProperty(name);
        if (view === undefined)
            continue;
        if (view.valueKind !== 'String' || isBuilderWhitespace(view.getString() ?? ''))
            invalidState(`listInfo.LayoutView.${name} must be a non-empty string.`);
    }
}
function requireNativeListInfoText(value, name) { if (isBuilderWhitespace(value ?? ''))
    invalidState(`listInfo.${name} is required.`); }
export function validateNativeDataListInfo(value, baseline = null) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'value')", null, 'value');
    requireNativeListInfoText(value.ListId, 'ListID');
    requireNativeListInfoText(value.Title, 'Title');
    if (![0, 1, 2].includes(value.Status))
        invalidState('listInfo.Status must be 0, 1, or 2.');
    if (!isSupportedListInfoType(value.Type))
        invalidState('listInfo.Type is not a supported Data List type.');
    if (!allowsNativeUnconfiguredListInfoLayoutView(value, baseline))
        validateNativeListInfoLayoutView(value.LayoutView);
}
