// .NET 8.0.30 RegexRunner.InitializeTimeout/CheckTimeout. MIT; see json-schema-native-LICENSE.txt.
import { ProtocolError } from '../contracts/values.js';
export class NativeRegexMatchTimeoutError extends Error {
    input;
    pattern;
    matchTimeoutMilliseconds;
    exceptionType = 'RegexMatchTimeoutException';
    constructor(input, pattern, matchTimeoutMilliseconds) {
        super('The Regex engine has timed out while trying to match a pattern to an input string. This can occur for many reasons, including very large inputs or excessive backtracking caused by nested quantifiers, back-references and other factors.');
        this.input = input;
        this.pattern = pattern;
        this.matchTimeoutMilliseconds = matchTimeoutMilliseconds;
        this.name = 'RegexMatchTimeoutException';
    }
}
/** Consumes the factory's validated timeout; -1 is Regex.InfiniteMatchTimeout. */
export function createNativeRegexTimeout(input, pattern, timeoutMilliseconds, services) {
    if (timeoutMilliseconds === -1)
        return () => { };
    if (!services?.clock)
        throw new ProtocolError('NativeRegexClockUnavailable', 'clock.tickCount64');
    const clock = services.clock, timeout = Math.trunc(timeoutMilliseconds + 0.5);
    const deadline = BigInt.asIntN(64, clock.tickCount64() + BigInt(timeout));
    return () => {
        if (clock.tickCount64() >= deadline)
            throw new NativeRegexMatchTimeoutError(input, pattern, timeout);
    };
}
