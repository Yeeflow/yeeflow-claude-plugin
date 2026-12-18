import { NativeJsonElement } from '../contracts/native-json-element.js';
import { materializeProviderJson } from '../contracts/index.js';
import { NativeJsonDomValue, nativeJsonDomTypes } from '../core/index.js';
import { datePickerMode, datePickerTimeZoneResource, resolveDatePickerDefault } from '../core/index.js';
import { NativeDataListFieldRulesValidationError } from '../core/index.js';
function datePickerContext(services) {
    if (services.RunContext == null)
        return { ...services.DateContext };
    const context = {};
    for (const key of ['currentTime', 'timeZone']) {
        if (!services.RunContext.has(key))
            continue;
        const value = services.RunContext.get(key);
        const decoded = value instanceof NativeJsonElement
            ? value.valueKind === 'Undefined' ? undefined : JSON.parse(value.getRawText())
            : value === undefined ? undefined : materializeProviderJson(value);
        context[key] = decoded instanceof Map ? Object.fromEntries(decoded) : decoded;
    }
    return context;
}
export async function configureNativeListDatePickerDefault(rules, defaultValue, useInferredMode, services, utcNow, signal) {
    if (useInferredMode)
        rules.remove(datePickerMode);
    if (!rules.containsKey(datePickerMode)) {
        const supplied = defaultValue !== null && defaultValue.valueKind !== 'Null' && defaultValue.valueKind !== 'Undefined';
        rules.set(datePickerMode, NativeJsonDomValue.create(supplied ? '1' : 'none', nativeJsonDomTypes.string, undefined, rules.hashContext));
    }
    const mode = JSON.parse(rules.get(datePickerMode)?.toJsonString() ?? 'null');
    const context = mode === '0' ? datePickerContext(services) : {};
    if (mode === '0' && !Object.hasOwn(context, 'currentTime'))
        context.currentTime = utcNow();
    const zones = mode === '0' && context.timeZone !== undefined
        ? await services.ResourceCatalog.GetAsync(datePickerTimeZoneResource, ['timezone'], signal) : null;
    const date = resolveDatePickerDefault(mode, defaultValue?.valueKind === 'String' ? defaultValue.getString() : null, context, () => zones === null ? undefined : JSON.parse(zones.Content), (path, message) => { throw new NativeDataListFieldRulesValidationError('datepicker', path, message, [], null); });
    return date === undefined ? null : new NativeJsonElement(JSON.stringify(date));
}
