import { canonicalJson, requireValue } from '../../../contracts/values.js';
/** Use the expression editor's function tokens, evaluated by Yeeflow at query time. */
export function buildRelativeDateFilterOperand(daysFromToday) {
    requireValue(Number.isSafeInteger(daysFromToday), 'InvalidRelativeDateOffset', 'relativeDate/daysFromToday');
    const fn = (func, params = []) => [{ type: 'func', func, params }];
    const today = fn('date', ['year', 'month', 'day'].map(part => fn(part, [fn('now')])));
    return daysFromToday === 0 ? today
        : fn('dateAdd', [today, 'day', [{ type: 'num', value: String(daysFromToday) }]]);
}
/** Revalidate only the expressions produced by this compiler. */
export function isRelativeDateFilterOperand(value) {
    if (!Array.isArray(value) || value.length !== 1)
        return false;
    const [token] = value;
    if (!token || typeof token !== 'object' || Array.isArray(token))
        return false;
    let days = 0;
    if (token.func === 'dateAdd') {
        const offset = Array.isArray(token.params) ? token.params[2] : undefined;
        const number = Array.isArray(offset) ? offset[0] : undefined;
        if (!number || typeof number !== 'object' || Array.isArray(number) || typeof number.value !== 'string')
            return false;
        days = Number(number.value);
        if (!Number.isSafeInteger(days))
            return false;
    }
    return canonicalJson(value) === canonicalJson(buildRelativeDateFilterOperand(days));
}
