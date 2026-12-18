import { isBuilderWhitespace, materializeProviderJson, trimBuilderWhitespace } from '../contracts/index.js';
import { NativeJsonElement } from './native-json-element.js';
export const appIdContextKey = 'appID';
export const listSetIdContextKey = 'listSetID';
export const currentListIdContextKey = 'currentListId';
export class NativeApplicationScopeValidationError extends Error {
    name = 'AIBuilderValidationException';
    exceptionType = 'AIBuilderValidationException';
    code = 'AI_INVALID_REQUEST';
    isTransient = false;
}
export class NativeApplicationScopeArgumentNullError extends Error {
    paramName;
    name = 'ArgumentNullException';
    exceptionType = 'ArgumentNullException';
    constructor(paramName) {
        super(`Value cannot be null. (Parameter '${paramName}')`);
        this.paramName = paramName;
    }
}
const decodedString = (value) => materializeProviderJson(value);
/** int.TryParse(InvariantCulture, NumberStyles.None): ASCII digits and trailing NULs. */
function nonNegativeInvariantInt32(value) {
    let index = 0, result = 0;
    while (index < value.length && value.charCodeAt(index) >= 48 && value.charCodeAt(index) <= 57) {
        result = result * 10 + value.charCodeAt(index++) - 48;
        if (result > 2147483647)
            return undefined;
    }
    if (index === 0)
        return undefined;
    while (index < value.length)
        if (value.charCodeAt(index++) !== 0)
            return undefined;
    return result;
}
function readNumberInt32(token) {
    // JsonElement.TryGetInt32 consumes the entire original JSON number token;
    // decimal/exponent tokens are not converted through a JavaScript number.
    if (token === '-0')
        return 0;
    if (!/^(0|[1-9][0-9]*)$/.test(token))
        return undefined;
    return nonNegativeInvariantInt32(token);
}
function readNonNegativeInt32(value) {
    if (value instanceof NativeJsonElement) {
        const kind = value.valueKind;
        if (kind === 'Number')
            return readNumberInt32(value.getRawText());
        return kind === 'String' ? nonNegativeInvariantInt32(value.getString() ?? '') : undefined;
    }
    if (typeof value === 'string')
        return nonNegativeInvariantInt32(decodedString(value));
    return value !== null && typeof value === 'object' && !Array.isArray(value) && 'number' in value ? readNumberInt32(value.number) : undefined;
}
function readIdentifier(value) {
    let result = '';
    if (value instanceof NativeJsonElement) {
        const kind = value.valueKind;
        if (kind === 'String')
            result = trimBuilderWhitespace(value.getString() ?? '');
        else if (kind === 'Number')
            result = value.getRawText();
    }
    else if (typeof value === 'string')
        result = trimBuilderWhitespace(decodedString(value));
    else if (value !== null && typeof value === 'object' && !Array.isArray(value) && 'number' in value)
        result = value.number;
    return isBuilderWhitespace(result) ? undefined : result;
}
function canonicalOrLegacy(context, canonical, legacy) {
    return context.has(canonical) ? context.get(canonical) : context.get(legacy);
}
/** Source scope validation only; these values do not issue host/model authorization. */
export function getRequiredApplicationScope(runContext) {
    if (runContext == null)
        throw new NativeApplicationScopeArgumentNullError('runContext');
    const AppId = readNonNegativeInt32(canonicalOrLegacy(runContext, appIdContextKey, 'appId'));
    if (AppId === undefined)
        throw new NativeApplicationScopeValidationError('Run Context.appID must be a non-negative integer.');
    const ListSetId = readIdentifier(canonicalOrLegacy(runContext, listSetIdContextKey, 'listSetId'));
    if (ListSetId === undefined)
        throw new NativeApplicationScopeValidationError('Run Context.listSetID must be a non-empty string or integer.');
    return Object.freeze({ AppId, ListSetId, AppCategory: `${AppId}_${ListSetId}` });
}
export function getRequiredCurrentListId(runContext) {
    if (runContext == null)
        throw new NativeApplicationScopeArgumentNullError('runContext');
    const listId = readIdentifier(runContext.get(currentListIdContextKey));
    if (listId === undefined)
        throw new NativeApplicationScopeValidationError('Run Context.currentListId must be a non-empty string or integer. '
            + 'The host must provide the selected List ID (Document maps request.Context.listInfo.listID).');
    return listId;
}
export function getRequiredApplicationScopeFromToolContext(context) {
    if (context == null)
        throw new NativeApplicationScopeArgumentNullError('context');
    return getRequiredApplicationScope(context.RunContext);
}
export function getRequiredCurrentListIdFromToolContext(context) {
    if (context == null)
        throw new NativeApplicationScopeArgumentNullError('context');
    return getRequiredCurrentListId(context.RunContext);
}
