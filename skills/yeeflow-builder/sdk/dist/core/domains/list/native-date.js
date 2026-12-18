import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ProtocolError } from '../../../contracts/values.js';
import { isNativeDateLetter } from './native-date-letter.js';
const ticksPerSecond = 10000000n, ticksPerDay = 864000000000n, maxTicks = 3155378975999999999n;
const daysBeforeYear = (year) => { const y = year - 1; return y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400); };
const monthDays = (year) => [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function validDate(year, month, day) {
    return year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= monthDays(year)[month - 1];
}
function dateTicks(year, month, day, hour, minute, second, fraction = 0) {
    if (!validDate(year, month, day) || hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59)
        return null;
    const days = daysBeforeYear(year) + monthDays(year).slice(0, month - 1).reduce((sum, value) => sum + value, 0) + day - 1;
    const ticks = BigInt(days) * ticksPerDay + BigInt(hour * 3600 + minute * 60 + second) * ticksPerSecond + BigInt(fraction);
    return ticks < 0n || ticks > maxTicks ? null : ticks;
}
function dateFromTicks(ticks) {
    const totalDays = Number(ticks / ticksPerDay);
    let lower = 1, upper = 10000;
    while (lower + 1 < upper) {
        const middle = Math.floor((lower + upper) / 2);
        if (daysBeforeYear(middle) <= totalDays)
            lower = middle;
        else
            upper = middle;
    }
    let days = totalDays - daysBeforeYear(lower), month = 1;
    const lengths = monthDays(lower);
    while (days >= lengths[month - 1]) {
        days -= lengths[month - 1];
        month++;
    }
    return [lower, month, days + 1];
}
const isDigit = (value) => value !== undefined && value >= '0' && value <= '9';
const isLetter = isNativeDateLetter;
const roundEven = (value) => { const floor = Math.floor(value), fraction = value - floor; return fraction < 0.5 ? floor : fraction > 0.5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1; };
var DS;
(function (DS) {
    DS[DS["BEGIN"] = 0] = "BEGIN";
    DS[DS["N"] = 1] = "N";
    DS[DS["NN"] = 2] = "NN";
    DS[DS["D_Nd"] = 3] = "D_Nd";
    DS[DS["D_NN"] = 4] = "D_NN";
    DS[DS["D_NNd"] = 5] = "D_NNd";
    DS[DS["D_M"] = 6] = "D_M";
    DS[DS["D_MN"] = 7] = "D_MN";
    DS[DS["D_NM"] = 8] = "D_NM";
    DS[DS["D_MNd"] = 9] = "D_MNd";
    DS[DS["D_NDS"] = 10] = "D_NDS";
    DS[DS["D_Y"] = 11] = "D_Y";
    DS[DS["D_YN"] = 12] = "D_YN";
    DS[DS["D_YNd"] = 13] = "D_YNd";
    DS[DS["D_YM"] = 14] = "D_YM";
    DS[DS["D_YMd"] = 15] = "D_YMd";
    DS[DS["D_S"] = 16] = "D_S";
    DS[DS["T_S"] = 17] = "T_S";
    DS[DS["T_Nt"] = 18] = "T_Nt";
    DS[DS["T_NNt"] = 19] = "T_NNt";
    DS[DS["ERROR"] = 20] = "ERROR";
    DS[DS["DX_NN"] = 21] = "DX_NN";
    DS[DS["DX_NNN"] = 22] = "DX_NNN";
    DS[DS["DX_MN"] = 23] = "DX_MN";
    DS[DS["DX_NM"] = 24] = "DX_NM";
    DS[DS["DX_MNN"] = 25] = "DX_MNN";
    DS[DS["DX_DS"] = 26] = "DX_DS";
    DS[DS["DX_DSN"] = 27] = "DX_DSN";
    DS[DS["DX_NDS"] = 28] = "DX_NDS";
    DS[DS["DX_NNDS"] = 29] = "DX_NNDS";
    DS[DS["DX_YNN"] = 30] = "DX_YNN";
    DS[DS["DX_YMN"] = 31] = "DX_YMN";
    DS[DS["DX_YN"] = 32] = "DX_YN";
    DS[DS["DX_YM"] = 33] = "DX_YM";
    DS[DS["TX_N"] = 34] = "TX_N";
    DS[DS["TX_NN"] = 35] = "TX_NN";
    DS[DS["TX_NNN"] = 36] = "TX_NNN";
    DS[DS["TX_TS"] = 37] = "TX_TS";
    DS[DS["DX_NNY"] = 38] = "DX_NNY";
})(DS || (DS = {}));
const states = [
    [DS.BEGIN, DS.ERROR, DS.TX_N, DS.N, DS.D_Nd, DS.T_Nt, DS.ERROR, DS.D_M, DS.D_M, DS.D_S, DS.T_S, DS.BEGIN, DS.D_Y, DS.D_Y, DS.ERROR, DS.BEGIN, DS.BEGIN, DS.ERROR],
    [DS.ERROR, DS.DX_NN, DS.TX_NN, DS.NN, DS.D_NNd, DS.ERROR, DS.DX_NM, DS.D_NM, DS.D_MNd, DS.D_NDS, DS.ERROR, DS.N, DS.D_YN, DS.D_YNd, DS.DX_YN, DS.N, DS.N, DS.ERROR],
    [DS.DX_NN, DS.DX_NNN, DS.TX_NNN, DS.DX_NNN, DS.ERROR, DS.T_Nt, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.ERROR, DS.T_S, DS.NN, DS.DX_NNY, DS.ERROR, DS.DX_NNY, DS.NN, DS.NN, DS.ERROR],
    [DS.ERROR, DS.DX_NN, DS.ERROR, DS.D_NN, DS.D_NNd, DS.ERROR, DS.DX_NM, DS.D_MN, DS.D_MNd, DS.ERROR, DS.ERROR, DS.D_Nd, DS.D_YN, DS.D_YNd, DS.DX_YN, DS.ERROR, DS.D_Nd, DS.ERROR],
    [DS.DX_NN, DS.DX_NNN, DS.TX_N, DS.DX_NNN, DS.ERROR, DS.T_Nt, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.DX_DS, DS.T_S, DS.D_NN, DS.DX_NNY, DS.ERROR, DS.DX_NNY, DS.ERROR, DS.D_NN, DS.ERROR],
    [DS.ERROR, DS.DX_NNN, DS.DX_NNN, DS.DX_NNN, DS.ERROR, DS.ERROR, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.DX_DS, DS.ERROR, DS.D_NNd, DS.DX_NNY, DS.ERROR, DS.DX_NNY, DS.ERROR, DS.D_NNd, DS.ERROR],
    [DS.ERROR, DS.DX_MN, DS.ERROR, DS.D_MN, DS.D_MNd, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_M, DS.D_YM, DS.D_YMd, DS.DX_YM, DS.ERROR, DS.D_M, DS.ERROR],
    [DS.DX_MN, DS.DX_MNN, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.T_Nt, DS.ERROR, DS.ERROR, DS.ERROR, DS.DX_DS, DS.T_S, DS.D_MN, DS.DX_YMN, DS.ERROR, DS.DX_YMN, DS.ERROR, DS.D_MN, DS.ERROR],
    [DS.DX_NM, DS.DX_MNN, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.T_Nt, DS.ERROR, DS.ERROR, DS.ERROR, DS.DX_DS, DS.T_S, DS.D_NM, DS.DX_YMN, DS.ERROR, DS.DX_YMN, DS.ERROR, DS.D_NM, DS.ERROR],
    [DS.ERROR, DS.DX_MNN, DS.ERROR, DS.DX_MNN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_MNd, DS.DX_YMN, DS.ERROR, DS.DX_YMN, DS.ERROR, DS.D_MNd, DS.ERROR],
    [DS.DX_NDS, DS.DX_NNDS, DS.DX_NNDS, DS.DX_NNDS, DS.ERROR, DS.T_Nt, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_NDS, DS.T_S, DS.D_NDS, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_NDS, DS.ERROR],
    [DS.ERROR, DS.DX_YN, DS.ERROR, DS.D_YN, DS.D_YNd, DS.ERROR, DS.DX_YM, DS.D_YM, DS.D_YMd, DS.D_YM, DS.ERROR, DS.D_Y, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_Y, DS.ERROR],
    [DS.DX_YN, DS.DX_YNN, DS.DX_YNN, DS.DX_YNN, DS.ERROR, DS.ERROR, DS.DX_YMN, DS.DX_YMN, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YN, DS.ERROR],
    [DS.ERROR, DS.DX_YNN, DS.DX_YNN, DS.DX_YNN, DS.ERROR, DS.ERROR, DS.DX_YMN, DS.DX_YMN, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YN, DS.ERROR],
    [DS.DX_YM, DS.DX_YMN, DS.DX_YMN, DS.DX_YMN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YM, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YM, DS.ERROR],
    [DS.ERROR, DS.DX_YMN, DS.DX_YMN, DS.DX_YMN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YM, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YM, DS.ERROR],
    [DS.DX_DS, DS.DX_DSN, DS.TX_N, DS.T_Nt, DS.ERROR, DS.T_Nt, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_S, DS.T_S, DS.D_S, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_S, DS.ERROR],
    [DS.TX_TS, DS.TX_TS, DS.TX_TS, DS.T_Nt, DS.D_Nd, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_S, DS.T_S, DS.T_S, DS.ERROR, DS.ERROR, DS.ERROR, DS.T_S, DS.T_S, DS.ERROR],
    [DS.ERROR, DS.TX_NN, DS.TX_NN, DS.TX_NN, DS.ERROR, DS.T_NNt, DS.DX_NM, DS.D_NM, DS.ERROR, DS.ERROR, DS.T_S, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.T_Nt, DS.T_Nt, DS.TX_NN],
    [DS.ERROR, DS.TX_NNN, DS.TX_NNN, DS.TX_NNN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.T_S, DS.T_NNt, DS.ERROR, DS.ERROR, DS.ERROR, DS.T_NNt, DS.T_NNt, DS.TX_NNN],
];
var DTT;
(function (DTT) {
    DTT[DTT["End"] = 0] = "End";
    DTT[DTT["NumEnd"] = 1] = "NumEnd";
    DTT[DTT["NumAmpm"] = 2] = "NumAmpm";
    DTT[DTT["NumSpace"] = 3] = "NumSpace";
    DTT[DTT["NumDatesep"] = 4] = "NumDatesep";
    DTT[DTT["NumTimesep"] = 5] = "NumTimesep";
    DTT[DTT["MonthEnd"] = 6] = "MonthEnd";
    DTT[DTT["MonthSpace"] = 7] = "MonthSpace";
    DTT[DTT["MonthDatesep"] = 8] = "MonthDatesep";
    DTT[DTT["NumDatesuff"] = 9] = "NumDatesuff";
    DTT[DTT["NumTimesuff"] = 10] = "NumTimesuff";
    DTT[DTT["DayOfWeek"] = 11] = "DayOfWeek";
    DTT[DTT["YearSpace"] = 12] = "YearSpace";
    DTT[DTT["YearDateSep"] = 13] = "YearDateSep";
    DTT[DTT["YearEnd"] = 14] = "YearEnd";
    DTT[DTT["TimeZone"] = 15] = "TimeZone";
    DTT[DTT["Era"] = 16] = "Era";
    DTT[DTT["NumUTCTimeMark"] = 17] = "NumUTCTimeMark";
    DTT[DTT["Unk"] = 18] = "Unk";
    DTT[DTT["NumLocalTimeMark"] = 19] = "NumLocalTimeMark";
})(DTT || (DTT = {}));
var Sep;
(function (Sep) {
    Sep[Sep["End"] = 0] = "End";
    Sep[Sep["Space"] = 1] = "Space";
    Sep[Sep["Am"] = 4] = "Am";
    Sep[Sep["Pm"] = 5] = "Pm";
    Sep[Sep["Date"] = 6] = "Date";
    Sep[Sep["Time"] = 7] = "Time";
    Sep[Sep["Year"] = 8] = "Year";
    Sep[Sep["Month"] = 9] = "Month";
    Sep[Sep["Day"] = 10] = "Day";
    Sep[Sep["Hour"] = 11] = "Hour";
    Sep[Sep["Minute"] = 12] = "Minute";
    Sep[Sep["Second"] = 13] = "Second";
    Sep[Sep["Local"] = 14] = "Local";
    Sep[Sep["DateOrOffset"] = 15] = "DateOrOffset";
})(Sep || (Sep = {}));
const words = [];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
months.forEach((word, index) => { words.push({ word, type: 5, value: index + 1 }); if (word.length > 3)
    words.push({ word: word.slice(0, 3), type: 5, value: index + 1 }); });
weekdays.forEach((word, index) => words.push({ word, type: 7, value: index }, { word: word.slice(0, 3), type: 7, value: index }));
words.push({ word: 'AM', type: 1027, value: 0 }, { word: 'PM', type: 1284, value: 1 }, { word: 'GMT', type: 8, value: 0 }, { word: 'Z', type: 8, value: 0 }, { word: 'AD', type: 9, value: 1 }, { word: 'A.D.', type: 9, value: 1 }, { word: ',', type: 15, value: 0 }, { word: '.', type: 15, value: 0 }, { word: '-', type: 3840, value: 0 }, { word: '/', type: 1536, value: 0 }, { word: ':', type: 1792, value: 0 }, { word: 'T', type: 3584, value: 0 });
for (const [word, sep] of [['年', Sep.Year], ['년', Sep.Year], ['月', Sep.Month], ['월', Sep.Month], ['日', Sep.Day], ['일', Sep.Day],
    ['时', Sep.Hour], ['時', Sep.Hour], ['分', Sep.Minute], ['秒', Sep.Second]])
    words.push({ word, type: sep * 256, value: 0 });
// Insertion order is observable: double-hash collisions can match a token whose
// first character differs, and longer common prefixes displace earlier entries.
const tokenTable = Array.from({ length: 199 });
function insertToken(token) {
    const ch = token.word[0].toLowerCase(), code = ch.charCodeAt(0), probe = 1 + code % 197;
    let slot = code % 199;
    for (let i = 0; i < 199; i++, slot = (slot + probe) % 199) {
        const previous = tokenTable[slot];
        if (!previous) {
            tokenTable[slot] = token;
            return;
        }
        if (token.word.length >= previous.word.length && token.word.slice(0, previous.word.length).toLowerCase() === previous.word.toLowerCase()) {
            if (token.word.length === previous.word.length) {
                if ((previous.type & 255) === 0 && (token.type & 255) !== 0 || (previous.type & 0xff00) === 0 && (token.type & 0xff00) !== 0)
                    tokenTable[slot] = { ...previous, type: previous.type | token.type, ...(token.value === 0 ? {} : { value: token.value }) };
                return;
            }
            tokenTable[slot] = token;
            let displaced = previous;
            while (++i < 199) {
                slot = (slot + probe) % 199;
                const entry = tokenTable[slot];
                if (entry && entry.word[0].toLowerCase() !== ch)
                    continue;
                tokenTable[slot] = displaced;
                if (!entry)
                    return;
                displaced = entry;
            }
            return;
        }
    }
}
const tokenOrder = [',', '.', ':', 'AM', 'PM', '年', '년', '月', '월', '日', '일', '时', '時', '分', '秒', '-', '/',
    ...months, ...months.map(word => word.slice(0, 3)), ...weekdays.flatMap(word => [word, word.slice(0, 3)]), 'AD', 'A.D.', 'T', 'GMT', 'Z'];
for (const word of tokenOrder) {
    const token = words.find(token => token.word === word);
    if (token)
        insertToken(token);
}
const hebrewValues = [[4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [5, 6], [5, 7], [4, 8], [7, 9], [3, 10], [-1, -1], [3, 20], [3, 30], [-1, -1], [3, 40], [-1, -1], [3, 50], [3, 60], [3, 70], [-1, -1], [3, 80], [-1, -1], [3, 90], [2, 100], [1, 200], [1, 300], [0, 400]];
const hebrewStates = [1, 10, 10, 9, 8, 8, 8, 14, -1, -1, 2, 3, 3, 4, -1, -1, -1, 15, 100, 11, -1, -1, 13, 4, -1, -1, -1, 15, -1, 12, -1, -1, -1, 6, -1, -1, -1, 15, -1, 5, -1, -1, -1, -1, -1, -1, -1, -1, -1, 7, -1, -1, -1, 100, 100, 100, 100, 100, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 7, -1, -1, -1, -1, 100, 100, 100, 100, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 100, -1, -1, -1, -1, -1, -1, -1, -1, -1, 100, 7, -1, -1, -1, 4, -1, -1, -1, 15, 100, 5, 100, 100, 100, 100, 100, 100, 100, 100, -1, -1, -1, -1, 100, 100, 100, 100, 100, 100, -1, -1, -1, -1, -1, 6, -1, -1, -1, 15, -1, 5, -1, -1, -1, -1, -1, -1, -1, -1, 100, 16, -1, -1, -1, -1, -1, -1, -1, -1, -1, 16, -1, -1, -1, -1, -1, 100, 100, -1, -1, -1];
function readHebrew(value, start) {
    let state = 0, number = 0, cursor = start;
    while (cursor < value.length) {
        const char = value[cursor++];
        let token;
        if (char === "'")
            token = 8;
        else if (char === '"')
            token = 9;
        else {
            const digit = hebrewValues[char.charCodeAt(0) - 0x05d0];
            if (!digit || digit[0] < 0)
                return undefined;
            token = digit[0];
            number += digit[1];
        }
        state = hebrewStates[state * 10 + token];
        if (state < 0)
            return undefined;
        if (state === 100)
            return { number, length: cursor - start };
    }
    return undefined;
}
class Parser {
    value;
    environment;
    cursor = 0;
    numbers = [];
    rawYear = -1;
    rawMonth = -1;
    dayOfWeek = -1;
    timeMark = -1;
    fraction = -1;
    year = -1;
    month = -1;
    day = -1;
    hour = 0;
    minute = 0;
    second = 0;
    haveDate = false;
    haveTime = false;
    suffixes = new Set();
    zoneUsed = false;
    zoneOffset = 0n;
    constructor(value, environment) {
        this.value = value;
        this.environment = environment;
    }
    nowDate() {
        if (!this.environment.context)
            throw new ProtocolError('NativeDateContextRequired', 'dateContext');
        return dateFromTicks(BigInt(this.environment.context.hostNowLocalTicks));
    }
    adjustYear(year) {
        if (year >= 100)
            return year;
        if (!this.environment.context)
            throw new ProtocolError('NativeDateContextRequired', 'calendarTwoDigitYearMax');
        const maximum = this.environment.context.calendarTwoDigitYearMax;
        return (Math.floor(maximum / 100) - (year > maximum % 100 ? 1 : 0)) * 100 + year;
    }
    setDate(year, month, day) {
        if (!validDate(year, month, day))
            return false;
        this.year = year;
        this.month = month;
        this.day = day;
        return true;
    }
    token(mask) {
        const first = this.value[this.cursor];
        if (first === undefined)
            return undefined;
        let lower = first;
        if (isLetter(first)) {
            if (first.charCodeAt(0) < 128)
                lower = first.toLowerCase();
            else {
                if (!this.environment.lowerInvariantCharacter)
                    throw new ProtocolError('DependencyIncomplete', 'lowerInvariantCharacter');
                lower = this.environment.lowerInvariantCharacter({ value: first });
            }
        }
        const code = lower.charCodeAt(0), probe = 1 + code % 197;
        let slot = code % 199;
        for (let i = 0; i < 199; i++, slot = (slot + probe) % 199) {
            const token = tokenTable[slot];
            if (!token)
                break;
            if ((token.type & mask) === 0)
                continue;
            const candidate = this.value.slice(this.cursor, this.cursor + token.word.length);
            if (candidate.length !== token.word.length || isLetter(first) && isLetter(this.value[this.cursor + token.word.length]))
                continue;
            let matches;
            if (/^[\x00-\x7f]*$/.test(candidate))
                matches = candidate.toLowerCase() === token.word.toLowerCase();
            else if (candidate === token.word)
                matches = true;
            else {
                if (!this.environment.compareInvariantWord)
                    throw new ProtocolError('DependencyIncomplete', 'compareInvariantWord');
                matches = this.environment.compareInvariantWord({ candidate, token: token.word });
            }
            if (matches) {
                this.cursor += token.word.length;
                return token;
            }
        }
        return undefined;
    }
    skipWhite(rtl = false) {
        while (this.cursor < this.value.length && (isBuilderWhitespace(this.value[this.cursor]) || rtl && this.value[this.cursor] === '\u200f'))
            this.cursor++;
    }
    separator() {
        const original = this.cursor;
        this.skipWhite(true);
        if (this.cursor === this.value.length)
            return { kind: Sep.End, original };
        const token = isDigit(this.value[this.cursor]) ? undefined : this.token(0xff00);
        return { kind: token ? token.type >> 8 : Sep.Space, original };
    }
    readNumber() {
        const start = this.cursor;
        while (isDigit(this.value[this.cursor]))
            this.cursor++;
        const length = this.cursor - start;
        return { number: length > 8 ? -1 : Number(this.value.slice(start, this.cursor)), length };
    }
    readFraction() {
        this.cursor++;
        let decimalBase = 0.1, fraction = 0, count = 0;
        while (isDigit(this.value[this.cursor])) {
            fraction += Number(this.value[this.cursor]) * decimalBase;
            decimalBase *= 0.1;
            this.cursor++;
            count++;
        }
        this.fraction = fraction;
        return count > 0;
    }
    readZone() {
        const sign = this.value[this.cursor++] === '-' ? -1 : 1, first = this.readNumber();
        let hour = 0, minute = 0;
        if (first.length === 1 || first.length === 2) {
            hour = first.number;
            if (this.value[this.cursor] === ':') {
                this.cursor++;
                const next = this.readNumber();
                if (next.length < 1 || next.length > 2)
                    return false;
                minute = next.number;
            }
        }
        else if (first.length === 3 || first.length === 4) {
            hour = Math.floor(first.number / 100);
            minute = first.number % 100;
        }
        else
            return false;
        if (minute >= 60)
            return false;
        this.zoneUsed = true;
        this.zoneOffset = BigInt(sign * (hour * 3600 + minute * 60)) * ticksPerSecond;
        return true;
    }
    handleZone() {
        let index = this.cursor;
        while (index < this.value.length - 1 && isBuilderWhitespace(this.value[index]))
            index++;
        if (index < this.value.length - 1 && (this.value[index] === '+' || this.value[index] === '-')) {
            if (this.zoneUsed)
                return false;
            this.cursor = index;
            return this.readZone();
        }
        return true;
    }
    punctuation() {
        if (this.value[this.cursor] === '\0') {
            if (!/^\0*$/.test(this.value.slice(this.cursor)))
                return false;
            this.cursor = this.value.length;
            return true;
        }
        if (this.value[this.cursor] !== '#')
            return false;
        const first = this.value.indexOf('#'), last = this.value.lastIndexOf('#');
        if (first === last || this.value.indexOf('#', first + 1) !== last)
            return false;
        for (const char of this.value.slice(0, first) + this.value.slice(last + 1))
            if (!isBuilderWhitespace(char) && char !== '\0')
                return false;
        this.cursor++;
        return true;
    }
    suffix(kind, num) {
        if (this.suffixes.has(kind))
            return false;
        this.suffixes.add(kind);
        switch (kind) {
            case Sep.Year:
                this.rawYear = this.year = num;
                break;
            case Sep.Month:
                this.rawMonth = this.month = num;
                break;
            case Sep.Day:
                this.day = num;
                break;
            case Sep.Hour:
                this.hour = num;
                break;
            case Sep.Minute:
                this.minute = num;
                break;
            case Sep.Second:
                this.second = num;
                break;
        }
        return true;
    }
    lex(state) {
        this.skipWhite();
        if (this.cursor >= this.value.length)
            return DTT.End;
        if (this.value.charCodeAt(this.cursor) >= 0x0590 && this.value.charCodeAt(this.cursor) <= 0x05ff) {
            const numeral = readHebrew(this.value, this.cursor);
            if (numeral) {
                this.cursor += numeral.length;
                const sep = this.separator();
                if (numeral.number >= 100) {
                    if (this.rawYear !== -1)
                        return null;
                    this.rawYear = numeral.number;
                    if (sep.kind === Sep.End)
                        return DTT.YearEnd;
                    if (sep.kind === Sep.Space)
                        return DTT.YearSpace;
                    if (sep.kind === Sep.DateOrOffset && states[state][DTT.YearSpace] > DS.ERROR) {
                        this.cursor = sep.original;
                        return DTT.YearSpace;
                    }
                    return null;
                }
                this.numbers.push(numeral.number);
                if (sep.kind === Sep.End)
                    return DTT.NumEnd;
                if (sep.kind === Sep.Space || sep.kind === Sep.Date)
                    return DTT.NumDatesep;
                if (sep.kind === Sep.DateOrOffset) {
                    if (states[state][DTT.NumDatesep] === DS.ERROR && states[state][DTT.NumSpace] > DS.ERROR) {
                        this.cursor = sep.original;
                        return DTT.NumSpace;
                    }
                    return DTT.NumDatesep;
                }
                return null;
            }
        }
        if (isDigit(this.value[this.cursor])) {
            const value = this.readNumber(), year = value.length >= 3;
            let number = value.number;
            if (this.numbers.length === 3 || number === -1)
                return null;
            if (state === DS.T_NNt && this.cursor < this.value.length - 1 && (this.value[this.cursor] === '.' || this.value[this.cursor] === ','))
                this.readFraction();
            if ((state === DS.T_Nt || state === DS.T_NNt) && !this.handleZone())
                return null;
            const sep = this.separator();
            if (year) {
                if (this.rawYear !== -1)
                    return null;
                this.rawYear = number;
            }
            if (sep.kind >= Sep.Year && sep.kind <= Sep.Second) {
                if (sep.kind === Sep.Year && !year)
                    number = this.adjustYear(number);
                if (!this.suffix(sep.kind, number))
                    return null;
                return sep.kind <= Sep.Day ? DTT.NumDatesuff : DTT.NumTimesuff;
            }
            let kind;
            switch (sep.kind) {
                case Sep.End:
                    kind = year ? DTT.YearEnd : DTT.NumEnd;
                    break;
                case Sep.Am:
                case Sep.Pm:
                    if (this.timeMark !== -1)
                        return DTT.Unk;
                    this.timeMark = sep.kind === Sep.Am ? 0 : 1;
                    if (!year && state === DS.D_NN && !this.terminal(DS.DX_NN))
                        return null;
                    kind = year ? DTT.YearSpace : DTT.NumAmpm;
                    if (!year && (state === DS.T_Nt || state === DS.T_NNt) && !this.handleZone())
                        return null;
                    break;
                case Sep.Space:
                    kind = year ? DTT.YearSpace : DTT.NumSpace;
                    break;
                case Sep.Date:
                    kind = year ? DTT.YearDateSep : DTT.NumDatesep;
                    break;
                case Sep.DateOrOffset: {
                    const date = year ? DTT.YearDateSep : DTT.NumDatesep, space = year ? DTT.YearSpace : DTT.NumSpace;
                    if (states[state][date] === DS.ERROR && states[state][space] > DS.ERROR) {
                        this.cursor = sep.original;
                        kind = space;
                    }
                    else
                        kind = date;
                    break;
                }
                case Sep.Time:
                    if (year)
                        return null;
                    kind = DTT.NumTimesep;
                    break;
                case Sep.Local:
                    if (year)
                        return null;
                    kind = DTT.NumLocalTimeMark;
                    break;
                default: return null;
            }
            if (!year)
                this.numbers.push(number);
            return kind;
        }
        const token = this.token(0xff);
        if (token) {
            switch (token.type & 0xff) {
                case 5: {
                    if (this.rawMonth !== -1)
                        return null;
                    this.rawMonth = token.value;
                    const sep = this.separator();
                    if (sep.kind === Sep.End)
                        return DTT.MonthEnd;
                    if (sep.kind === Sep.Space)
                        return DTT.MonthSpace;
                    if (sep.kind === Sep.Date)
                        return DTT.MonthDatesep;
                    if (sep.kind === Sep.DateOrOffset) {
                        if (states[state][DTT.MonthDatesep] === DS.ERROR && states[state][DTT.MonthSpace] > DS.ERROR) {
                            this.cursor = sep.original;
                            return DTT.MonthSpace;
                        }
                        return DTT.MonthDatesep;
                    }
                    return null;
                }
                case 7:
                    if (this.dayOfWeek !== -1)
                        return null;
                    this.dayOfWeek = token.value;
                    return DTT.DayOfWeek;
                case 8:
                    if (this.zoneUsed)
                        return null;
                    this.zoneUsed = true;
                    this.zoneOffset = 0n;
                    return DTT.TimeZone;
                case 9: return DTT.Era;
                case 3:
                case 4:
                    if (this.timeMark !== -1)
                        return null;
                    this.timeMark = token.value;
                    return DTT.Unk;
                case 15: return DTT.Unk;
            }
        }
        if (isLetter(this.value[this.cursor]))
            return null;
        if (!this.zoneUsed && (this.value[this.cursor] === '+' || this.value[this.cursor] === '-')) {
            const original = this.cursor;
            if (this.readZone())
                return DTT.Unk;
            this.cursor = original;
        }
        return this.punctuation() ? DTT.Unk : null;
    }
    terminal(state) {
        const [n1 = -1, n2 = -1, n3 = -1] = this.numbers;
        let accepted;
        const set = (year, month, day, have = true) => {
            if (this.haveDate || !this.setDate(year, month, day))
                return false;
            if (have)
                this.haveDate = true;
            return true;
        };
        switch (state) {
            case DS.DX_NN:
                accepted = set(this.nowDate()[0], n1, n2);
                break;
            case DS.DX_NNN:
                accepted = set(this.adjustYear(n3), n1, n2);
                break;
            case DS.DX_MN:
                accepted = set(this.nowDate()[0], this.rawMonth, n1, false);
                break;
            case DS.DX_NM:
                accepted = set(this.adjustYear(n1), this.rawMonth, 1, false);
                break;
            case DS.DX_MNN:
                accepted = set(this.adjustYear(n2), this.rawMonth, n1) || set(this.adjustYear(n1), this.rawMonth, n2);
                break;
            case DS.DX_YNN:
            case DS.DX_NNY:
                accepted = set(this.rawYear, n1, n2);
                break;
            case DS.DX_YMN:
                accepted = set(this.rawYear, this.rawMonth, n1);
                break;
            case DS.DX_YN:
                accepted = set(this.rawYear, n1, 1);
                break;
            case DS.DX_YM:
                accepted = set(this.rawYear, this.rawMonth, 1);
                break;
            case DS.TX_N:
            case DS.TX_NN:
            case DS.TX_NNN:
                accepted = !this.haveTime && (state !== DS.TX_N || this.timeMark !== -1);
                if (accepted) {
                    this.hour = n1;
                    if (state !== DS.TX_N)
                        this.minute = n2;
                    if (state === DS.TX_NNN)
                        this.second = n3;
                    this.haveTime = true;
                }
                break;
            case DS.DX_DS:
            case DS.TX_TS:
                accepted = true;
                break;
            case DS.DX_DSN:
                accepted = this.numbers.length === 1 && this.day === -1;
                if (accepted)
                    this.day = n1;
                break;
            case DS.DX_NDS:
                accepted = this.month !== -1 && this.year === -1;
                if (accepted) {
                    this.year = this.adjustYear(n1);
                    this.day = 1;
                }
                break;
            case DS.DX_NNDS:
                accepted = false;
                if (this.suffixes.has(Sep.Year) && !this.suffixes.has(Sep.Month) && !this.suffixes.has(Sep.Day))
                    accepted = this.setDate(this.adjustYear(this.rawYear), n1, n2);
                else if (this.suffixes.has(Sep.Month) && !this.suffixes.has(Sep.Year) && !this.suffixes.has(Sep.Day))
                    accepted = this.setDate(this.adjustYear(n2), this.month, n1);
                break;
            default: return false;
        }
        if (accepted)
            this.numbers = [];
        return accepted;
    }
    finish(timeOnly = false, iso = false) {
        if (!iso) {
            if (this.timeMark === 0) {
                if (this.hour < 0 || this.hour > 12)
                    return null;
                if (this.hour === 12)
                    this.hour = 0;
            }
            else if (this.timeMark === 1) {
                if (this.hour < 0 || this.hour > 23)
                    return null;
                if (this.hour < 12)
                    this.hour += 12;
            }
            if (this.year === -1 || this.month === -1 || this.day === -1) {
                const now = this.nowDate();
                if (this.year === -1 && this.month === -1 && this.day === -1)
                    [this.year, this.month, this.day] = now;
                else {
                    if (this.year === -1)
                        this.year = now[0];
                    if (this.month === -1)
                        this.month = 1;
                    if (this.day === -1)
                        this.day = 1;
                }
            }
        }
        let ticks = dateTicks(this.year, this.month, this.day, this.hour, this.minute, this.second, this.fraction > 0 ? roundEven(this.fraction * 1e7) : 0);
        if (ticks === null)
            return null;
        if (!iso && this.dayOfWeek !== -1 && Number((ticks / ticksPerDay + 1n) % 7n) !== this.dayOfWeek)
            return null;
        if (!this.zoneUsed)
            return { ticks: String(ticks), kind: 'Unspecified' };
        if (this.zoneOffset < -504000000000n || this.zoneOffset > 504000000000n)
            return null;
        const resolver = this.environment.resolveOffset;
        if (!resolver)
            throw new ProtocolError('DependencyIncomplete', 'resolveOffset');
        const wall = ticks;
        let ambiguousLocalDst = false;
        ticks -= this.zoneOffset;
        if (wall < ticksPerDay) {
            const context = this.environment.context;
            if (timeOnly && !context)
                throw new ProtocolError('NativeDateContextRequired', 'hostNowLocalTicks');
            ticks += BigInt(resolver({ kind: 'local', ticks: timeOnly ? context.hostNowLocalTicks : String(wall), source: timeOnly ? 'hostNow' : 'parsed' }).offsetTicks);
            if (ticks < 0n)
                ticks += ticksPerDay;
        }
        else if (ticks < 0n || ticks > maxTicks)
            ticks += BigInt(resolver({ kind: 'local', ticks: String(wall), source: 'parsed' }).offsetTicks);
        else {
            const offset = resolver({ kind: 'utc', ticks: String(ticks), source: 'parsed' });
            ticks += BigInt(offset.offsetTicks);
            ambiguousLocalDst = offset.ambiguousLocalDst ?? false;
        }
        return ticks < 0n || ticks > maxTicks ? null : { ticks: String(ticks), kind: 'Local', ambiguousLocalDst };
    }
    iso() {
        const twoDigits = () => {
            this.skipWhite();
            if (!isDigit(this.value[this.cursor]) || !isDigit(this.value[this.cursor + 1]))
                return null;
            const number = Number(this.value.slice(this.cursor, this.cursor + 2));
            this.cursor += 2;
            return number;
        };
        const hour = twoDigits();
        if (hour === null)
            return null;
        this.skipWhite();
        if (this.value[this.cursor++] !== ':')
            return null;
        const minute = twoDigits();
        if (minute === null)
            return null;
        this.skipWhite();
        let second = 0;
        if (this.value[this.cursor] === ':') {
            this.cursor++;
            const parsed = twoDigits();
            if (parsed === null)
                return null;
            second = parsed;
            if (this.value[this.cursor] === '.' || this.value[this.cursor] === ',')
                if (!this.readFraction())
                    return null;
            this.skipWhite();
        }
        if (this.value[this.cursor] === '+' || this.value[this.cursor] === '-') {
            if (!this.readZone())
                return null;
        }
        else if (this.value[this.cursor] === 'Z' || this.value[this.cursor] === 'z') {
            this.cursor++;
            this.zoneUsed = true;
            this.zoneOffset = 0n;
        }
        this.skipWhite();
        if (this.value[this.cursor] === '#') {
            if (!this.punctuation())
                return null;
            this.skipWhite();
        }
        if (this.value[this.cursor] === '\0' && !this.punctuation())
            return null;
        if (this.cursor < this.value.length)
            return null;
        [this.year, this.month, this.day] = [this.rawYear, this.numbers[0], this.numbers[1]];
        this.hour = hour;
        this.minute = minute;
        this.second = second;
        return this.finish(false, true);
    }
    parse() {
        let state = DS.BEGIN, reachedTerminal = false;
        while (true) {
            const token = this.lex(state);
            if (token === null)
                return null;
            if (token === DTT.NumLocalTimeMark)
                return state === DS.D_YN || state === DS.D_YNd ? this.iso() : null;
            if (token !== DTT.Unk) {
                state = states[state][token];
                if (state === DS.ERROR || state === undefined)
                    return null;
                if (state > DS.ERROR) {
                    if (!this.terminal(state))
                        return null;
                    state = DS.BEGIN;
                    reachedTerminal = true;
                }
            }
            if (token === DTT.End || token === DTT.NumEnd || token === DTT.MonthEnd)
                break;
        }
        return reachedTerminal ? this.finish(this.year === -1 && this.month === -1 && this.day === -1) : null;
    }
}
export function parseNativeInvariantDate(value, environment = {}) {
    return value.length === 0 ? null : new Parser(value, environment).parse();
}
