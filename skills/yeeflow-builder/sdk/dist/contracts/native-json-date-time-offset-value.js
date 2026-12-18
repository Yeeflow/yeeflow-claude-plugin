/*!
 * DateTimeOffset value semantics, dotnet/runtime v10.0.13.
 * Copyright (c) .NET Foundation and Contributors. Licensed under the MIT license.
 * See json-schema-native-LICENSE.txt.
 */
const ticksPerMinute = 600000000n, maxTicks = 3155378975999999999n, maxOffset = 840n * ticksPerMinute;
/** A code-side CLR value; wire objects are never recognized as dates by their properties. */
export class NativeJsonDateTimeOffsetValue {
    ticks;
    offsetTicks;
    utcTicks;
    constructor(ticks, offsetTicks = 0n) {
        if (typeof ticks !== 'bigint' || typeof offsetTicks !== 'bigint' || ticks < 0n || ticks > maxTicks || offsetTicks < -maxOffset || offsetTicks > maxOffset || offsetTicks % ticksPerMinute !== 0n || ticks - offsetTicks < 0n || ticks - offsetTicks > maxTicks)
            throw new TypeError('A valid actual CLR DateTimeOffset ticks and whole-minute offset are required.');
        this.ticks = ticks;
        this.offsetTicks = offsetTicks;
        this.utcTicks = ticks - offsetTicks;
        Object.freeze(this);
    }
    /** DateTimeOffset.Equals compares UTC ticks, including default-value ignore checks. */
    isDefaultValue() { return this.utcTicks === 0n; }
}
