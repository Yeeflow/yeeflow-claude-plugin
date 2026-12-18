/** Invariant NumberStyles.Number with System.Decimal's 96-bit coefficient and rounding. */
export function workflowPositiveDecimal(value) {
    if (typeof value !== 'string')
        return false;
    let text = value.trim(), negative = false;
    if (/^[+-]/.test(text)) {
        negative = text[0] === '-';
        text = text.slice(1);
    }
    else if (/[+-]$/.test(text)) {
        negative = text.endsWith('-');
        text = text.slice(0, -1).trimEnd();
    }
    if (negative || !/^(?:[0-9][0-9,]*(?:\.[0-9]*)?|\.[0-9]+)$/.test(text))
        return false;
    const [whole, fraction = ''] = text.replaceAll(',', '').split('.'), coefficient = BigInt((whole || '0') + fraction);
    const maximum = 79228162514264337593543950335n;
    for (let scale = Math.min(28, fraction.length); scale >= 0; scale--) {
        const divisor = 10n ** BigInt(fraction.length - scale), quotient = coefficient / divisor, remainder = coefficient % divisor;
        const rounded = quotient + (remainder * 2n > divisor || remainder * 2n === divisor && quotient % 2n === 1n ? 1n : 0n);
        if (rounded <= maximum)
            return rounded > 0n;
    }
    return false;
}
