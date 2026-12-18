import { NativeJsonElement } from '../../native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { nativeDataListLayoutContract, tryNativeDataListLayoutInt32 } from './native-layout-contract.js';
import { nativeListObject } from './native-definition-projection.js';
const fail = (message) => { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); };
const portalUserListType = 128;
export function requireNativeLayoutValue(value, name) {
    if (isBuilderWhitespace(value ?? ''))
        fail(`${name} is required.`);
}
/** Complete original DataListLayoutDefinitionValidator.Validate over the actual raw DTO. */
export function validateNativeDataListLayout(layout, listType, savedView) {
    if (layout === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'layout')", null, 'layout');
    requireNativeLayoutValue(layout.LayoutId, 'layouts[].LayoutID');
    if (layout.LayoutView.valueKind !== 'Object')
        fail('layouts[].LayoutView must be a JSON object.');
    if (listType === portalUserListType) {
        if (layout.Type !== 0)
            fail('PortalUser requires a native Type 0 view.');
        return;
    }
    const ext = layout.Ext1, url = ext?.valueKind === 'Object' ? ext.tryGetProperty('Url') : undefined;
    if (url?.valueKind !== 'String' || isBuilderWhitespace(url.getString()))
        fail('layouts[].Ext1.Url is required.');
    const sameFlags = savedView != null && savedView.LayoutId === layout.LayoutId
        && savedView.IsDefault === layout.IsDefault && savedView.IsItemPerm === layout.IsItemPerm;
    if (layout.IsDefault && layout.IsItemPerm && !sameFlags)
        fail('The default layout must be available to all users: IsDefault=true requires IsItemPerm=false.');
    const read = layout.Read ?? new NativeJsonElement('[]');
    if (read.valueKind !== 'Array')
        fail('layouts[].Read must be an array.');
    if (!layout.IsItemPerm && read.getArrayLength() !== 0 && !(sameFlags && savedView?.Read?.getRawText() === read.getRawText()))
        fail('layouts[].Read must be empty when IsItemPerm is false.');
    for (const principal of read.enumerateArray()) {
        if (principal.valueKind !== 'Object')
            fail('layouts[].Read entries require ID and numeric Type 1 (user), 2 (organization), or 3 (user group).');
        const id = principal.tryGetProperty('ID');
        if (id?.valueKind !== 'String' || isBuilderWhitespace(id.getString()))
            fail('layouts[].Read entries require ID and numeric Type 1 (user), 2 (organization), or 3 (user group).');
        const type = principal.tryGetProperty('Type'), value = type?.valueKind === 'Number' ? tryNativeDataListLayoutInt32(type) : null;
        if (value === null || value < 1 || value > 3)
            fail('layouts[].Read entries require ID and numeric Type 1 (user), 2 (organization), or 3 (user group).');
    }
    if (!nativeDataListLayoutContract.GetSupportedTypes(listType).has(layout.Type))
        fail(`Layout Type '${layout.Type}' is not supported by Data List Type '${listType}'.`);
    const keys = nativeDataListLayoutContract.GetSettingContracts(layout.Type).keys(), required = nativeDataListLayoutContract.GetRequiredViewProperties(layout.Type);
    for (const property of keys)
        if (required.has(property)) {
            const value = layout.LayoutView.tryGetProperty(property);
            if (value === undefined || value.valueKind === 'Null' || value.valueKind === 'Undefined')
                fail(`layouts[].LayoutView.${property} is required for Type '${layout.Type}'.`);
        }
}
/** Entire original ValidateAll: validate every view first, then ordinal-ignore-case URL and optional sole-default invariants. */
export function validateAllNativeDataListLayouts(layouts, listType, requireExactlyOneDefault = true, savedViews) {
    if (layouts === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'layouts')", null, 'layouts');
    if (layouts.length === 0)
        fail('A Data List must contain at least one layout.');
    for (const layout of layouts)
        validateNativeDataListLayout(layout, listType, savedViews?.find(saved => saved?.LayoutId === layout?.LayoutId));
    if (listType === portalUserListType) {
        if (layouts.length !== 1)
            fail('PortalUser requires exactly one native view.');
        return;
    }
    const urls = layouts.map(value => trimBuilderWhitespace(nativeListObject(nativeListObject(value).Ext1).getProperty('Url').getString()));
    if (new Set(urls.map(ordinalIgnoreCaseKey)).size !== urls.length)
        fail('views[].Ext1.Url must be unique across the current Data List views.');
    const defaultCount = layouts.filter(layout => nativeListObject(layout).IsDefault).length;
    if (requireExactlyOneDefault && defaultCount !== 1)
        fail(`A Data List must have exactly one default layout, but found ${defaultCount}.`);
}
export function sameNativeDefaultViews(layouts, savedViews) {
    if (layouts === null || savedViews == null || layouts.length !== savedViews.length)
        return false;
    const flags = (views) => new Set(views.map(view => JSON.stringify([view?.LayoutId, view?.IsDefault])));
    const current = flags(layouts), saved = flags(savedViews);
    return current.size === saved.size && [...current].every(pair => saved.has(pair));
}
export const nativeDataListLayoutDefinitionValidator = { Validate: validateNativeDataListLayout, ValidateAll: validateAllNativeDataListLayouts };
