// CLR Decimal bit layout, .NET 8.0.30; .NET Foundation MIT.
import { NativeJsonValueError } from './provider-json.js';
/** An actual code-side CLR Decimal value; coefficients never pass through binary floating point. */
export class NativeJsonDecimalValue {
    coefficient;
    scale;
    negative;
    constructor(coefficient, scale = 0, negative = false) {
        if (typeof coefficient !== 'bigint' || coefficient < 0n || coefficient >= (1n << 96n) || !Number.isInteger(scale) || scale < 0 || scale > 28 || typeof negative !== 'boolean')
            throw new TypeError('Actual CLR Decimal UInt96 coefficient, scale 0..28 and sign are required.');
        this.coefficient = coefficient;
        this.scale = scale;
        this.negative = negative;
        Object.freeze(this);
    }
    static fromBits(bits) {
        if (bits === null)
            throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'bits')", undefined, 'bits');
        if (bits.some(bit => !Number.isInteger(bit) || bit < -2147483648 || bit > 2147483647))
            throw new TypeError('Actual CLR Decimal Int32 bits are required.');
        if (bits.length !== 4)
            throw new NativeJsonValueError('ArgumentException', 'Decimal constructor requires an array or span of four valid decimal bytes.');
        const flags = bits[3] >>> 0;
        if ((flags & 0x7f00ffff) !== 0 || (flags >>> 16 & 255) > 28)
            throw new NativeJsonValueError('ArgumentException', 'Decimal constructor requires an array or span of four valid decimal bytes.');
        return new NativeJsonDecimalValue(BigInt(bits[0] >>> 0) | (BigInt(bits[1] >>> 0) << 32n) | (BigInt(bits[2] >>> 0) << 64n), flags >>> 16 & 255, (flags >>> 31) !== 0);
    }
    getBits() {
        return Object.freeze([Number(BigInt.asIntN(32, this.coefficient)), Number(BigInt.asIntN(32, this.coefficient >> 32n)), Number(BigInt.asIntN(32, this.coefficient >> 64n)), (this.scale << 16) | (this.negative ? -2147483648 : 0)]);
    }
    /** Decimal.Equals treats all sign/scale representations of zero as the default value. */
    isDefaultValue() { return this.coefficient === 0n; }
}
