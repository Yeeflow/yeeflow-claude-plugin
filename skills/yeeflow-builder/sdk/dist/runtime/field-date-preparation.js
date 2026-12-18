import { asJson } from './step-record.js';
import { requireValue } from '../contracts/values.js';
export function captureListFieldDatePreparation(fields, context) {
    if (!fields.some(field => field.type === 'datepicker' && field.rules?.date_type === '0'))
        return {};
    const timestamp = context && Object.hasOwn(context, 'currentTime') ? context.currentTime : new Date().toISOString();
    requireValue(typeof timestamp === 'string', 'InvalidTenantDateContext', 'currentTime');
    return { currentTime: timestamp, ...(context?.timeZone === undefined ? {} : { timeZone: structuredClone(asJson(context.timeZone)) }) };
}
