import { exact, requireValue } from '../../../contracts/values.js';
const samples = ['item-added', 'scheduled', 'date-field', 'item-changed', 'comment-added'];
export function notificationSamplePath(type) {
    requireValue(Number.isInteger(type) && type >= 1 && type <= samples.length, 'UnsupportedNotificationTrigger', 'triggerType');
    return 'samples/datalist/notification/' + samples[type - 1] + '.json';
}
export function notificationDateFields(fields) {
    return fields.flatMap(field => typeof field.InternalName === 'string' && field.InternalName.trim()
        && (field.Type === 'datepicker' || field.Type === 'calculated-column') ? [field.InternalName] : []);
}
const validTime = (time) => typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
const inRange = (value, min, max) => typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
function validBoundary(value, period, end) {
    if (typeof value !== 'string')
        return false;
    if (period === 'Monthly')
        return /^\d{4}-(?:0[1-9]|1[012])$/.test(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
        return false;
    const year = Number(value.slice(0, 4)), month = Number(value.slice(5, 7)), day = Number(value.slice(8));
    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const monthLengths = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return month >= 1 && month <= 12 && day >= 1 && day <= monthLengths[month - 1]
        && (period !== 'Yearly' || value.endsWith(end ? '-12-31' : '-01-01'));
}
export function validateScheduledSettings(settings) {
    const { Period, StartTime, EndTime, Time } = settings;
    requireValue(typeof Period === 'string' && ['Daily', 'Weekly', 'Monthly', 'Yearly'].includes(Period), 'InvalidNotificationPeriod', 'Rules.Rules.Period');
    const dayKeys = Period === 'Weekly' ? ['WeekDay'] : Period === 'Monthly' ? ['MonthDay'] : Period === 'Yearly' ? ['YearMonth', 'MonthDay'] : [];
    exact(settings, ['Period', 'StartTime', 'EndTime', ...dayKeys], ['Time'], 'Rules.Rules');
    requireValue(validBoundary(StartTime, Period, false) && validBoundary(EndTime, Period, true)
        && String(StartTime) <= String(EndTime) && (Time === undefined || Time === '' || validTime(Time))
        && (Period !== 'Weekly' || inRange(settings.WeekDay, 0, 6))
        && (!dayKeys.includes('MonthDay') || inRange(settings.MonthDay, 0, 31))
        && (Period !== 'Yearly' || inRange(settings.YearMonth, 1, 12)), 'InvalidNotificationSchedule', 'Rules.Rules');
}
export function validateDateSettings(settings, dateFields) {
    exact(settings, ['Type', 'Duedate', 'Day'], ['IsCheck', 'Time', 'Period'], 'Rules.Rules');
    requireValue(dateFields.filter(name => name === settings.Duedate).length === 1
        && (settings.Type === 'before' || settings.Type === 'after') && inRange(settings.Day, 0, Number.MAX_SAFE_INTEGER)
        && (settings.Period === undefined || settings.Period === 'Daily')
        && (settings.IsCheck === undefined || typeof settings.IsCheck === 'boolean')
        && (settings.Time === undefined || settings.Time === '' || settings.IsCheck === true && validTime(settings.Time)), 'InvalidNotificationDateRule', 'Rules.Rules');
}
