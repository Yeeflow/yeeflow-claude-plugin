import { createHash } from 'node:crypto';
import { assertJson, canonicalJson, deepFreeze, exact, requireValue, sha256, text } from '../contracts/index.js';
import { contentHash } from './content-hash.js';
const retainedContexts = new WeakMap();
const maxDateTimeTicks = 3155378975999999999n;
const json = (value) => { assertJson(value); return value; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
function dateTimeTicks(value, path) {
    requireValue(typeof value === 'string' && /^(0|[1-9]\d*)$/.test(value)
        && value.length <= 19 && BigInt(value) <= maxDateTimeTicks, 'InvalidNativeDateTicks', path);
}
function offsetTicks(value) {
    // TimeZoneInfo returns TimeSpan.Ticks (Int64). Its timezone validity belongs to the host.
    requireValue(typeof value === 'string' && /^(0|-?[1-9]\d*)$/.test(value)
        && value.length <= 20 && BigInt(value) >= -9223372036854775808n
        && BigInt(value) <= 9223372036854775807n, 'InvalidNativeDateOffsetTicks', 'offsetTicks');
}
function checkedIdentity(value) {
    const identity = exact(value, ['environment', 'host', 'endpoint', 'connectionIdentity', 'runId', 'planRef', 'planHash'], [], 'identity');
    requireValue(['uat', 'production'].includes(String(identity.environment))
        && ['codex', 'claude', 'workbuddy', 'product'].includes(String(identity.host)), 'NativeDateIdentityMismatch', 'identity');
    for (const key of ['endpoint', 'connectionIdentity', 'runId', 'planRef'])
        text(identity[key], `identity.${key}`);
    if (identity.planHash !== identity.runId)
        sha256(identity.planHash, 'identity.planHash');
    return deepFreeze(structuredClone(value));
}
function checkedSourceIdentity(value) {
    const identity = exact(value, ['hostId', 'runtimeIdentity', 'sourceIdentity'], [], 'sourceHostIdentity');
    for (const key of Object.keys(identity))
        text(identity[key], `sourceHostIdentity.${key}`);
    return deepFreeze(structuredClone(value));
}
function checkedRawContent(value, path) {
    const raw = exact(value, ['format', 'encoding', 'content', 'contentHash'], [], path);
    text(raw.format, `${path}.format`);
    text(raw.content, `${path}.content`);
    requireValue(raw.encoding === 'base64' && typeof raw.content === 'string', 'NativeDateRawContentMismatch', path);
    const bytes = Buffer.from(raw.content, 'base64');
    requireValue(bytes.toString('base64') === raw.content, 'NativeDateRawContentMismatch', path);
    requireValue(createHash('sha256').update(bytes).digest('hex') === sha256(raw.contentHash, `${path}.contentHash`), 'NativeDateRawHashMismatch', path);
}
function checkedMaterial(value, identity, sourceHostIdentity) {
    assertJson(value);
    exact(value, ['identity', 'sourceHostIdentity', 'context', 'timeZoneRules', 'hostProof'], [], 'material');
    checkedIdentity(value.identity);
    checkedSourceIdentity(value.sourceHostIdentity);
    requireValue(same(value.identity, identity) && same(value.sourceHostIdentity, sourceHostIdentity), 'NativeDateIdentityMismatch', 'material');
    const context = exact(value.context, ['hostNowLocalTicks', 'calendarTwoDigitYearMax', 'localTimeZoneEvidence'], [], 'context');
    dateTimeTicks(context.hostNowLocalTicks, 'context.hostNowLocalTicks');
    requireValue(Number.isSafeInteger(context.calendarTwoDigitYearMax), 'InvalidNativeDateCalendar', 'calendarTwoDigitYearMax');
    const evidence = exact(context.localTimeZoneEvidence, ['hostId', 'timeZoneId', 'rulesHash'], [], 'localTimeZoneEvidence');
    text(evidence.timeZoneId, 'timeZoneId');
    sha256(evidence.rulesHash, 'rulesHash');
    checkedRawContent(value.timeZoneRules, 'timeZoneRules');
    checkedRawContent(value.hostProof, 'hostProof');
    requireValue(evidence.hostId === sourceHostIdentity.hostId && evidence.rulesHash === value.timeZoneRules.contentHash, 'NativeDateRulesMismatch', 'localTimeZoneEvidence');
    return deepFreeze(structuredClone(value));
}
function hostService(service) {
    requireValue(service, 'NativeDateHostUnavailable', 'trustedHostService');
    const capture = service.capture, restore = service.restore, sourceIdentityReference = service.sourceHostIdentity;
    requireValue(typeof capture === 'function' && typeof restore === 'function', 'NativeDateHostUnavailable', 'trustedHostService');
    return Object.freeze({ service, capture, restore, sourceIdentityReference,
        sourceHostIdentity: checkedSourceIdentity(sourceIdentityReference) });
}
function checkHostUnchanged(host) {
    requireValue(host.service.capture === host.capture && host.service.restore === host.restore
        && host.service.sourceHostIdentity === host.sourceIdentityReference
        && same(checkedSourceIdentity(host.service.sourceHostIdentity), host.sourceHostIdentity), 'NativeDateHostChanged', 'trustedHostService');
}
function issue(binding, identity, sourceHostIdentity, original) {
    const record = exact(binding, ['material', 'resolveOffset'], ['compareInvariantWord', 'lowerInvariantCharacter'], 'hostBinding');
    const resolverMethod = record.resolveOffset;
    requireValue(typeof resolverMethod === 'function', 'NativeDateHostUnavailable', 'resolveOffset');
    const comparerMethod = record.compareInvariantWord;
    requireValue(comparerMethod === undefined || typeof comparerMethod === 'function', 'NativeDateHostUnavailable', 'compareInvariantWord');
    const lowererMethod = record.lowerInvariantCharacter;
    requireValue(lowererMethod === undefined || typeof lowererMethod === 'function', 'NativeDateHostUnavailable', 'lowerInvariantCharacter');
    const material = checkedMaterial(record.material, identity, sourceHostIdentity);
    const body = { kind: 'NativeDateContextSnapshot', formatVersion: '1.0', material };
    const snapshot = deepFreeze({ ...body, snapshotHash: contentHash(json(body)) });
    if (original)
        requireValue(same(snapshot, original), 'NativeDateRestorationMismatch', 'snapshot');
    // Fix the callbacks and their receiver. Closure/authentication correctness still
    // belongs to the trusted service; an SDK hash cannot establish its implementation.
    const receiver = Object.freeze({ material, resolveOffset: resolverMethod,
        ...(comparerMethod === undefined ? {} : { compareInvariantWord: comparerMethod }),
        ...(lowererMethod === undefined ? {} : { lowerInvariantCharacter: lowererMethod }) });
    const hostResolver = resolverMethod.bind(receiver);
    const hostComparer = comparerMethod?.bind(receiver);
    const hostLowerer = lowererMethod?.bind(receiver);
    const resolveOffset = query => {
        const fixed = structuredClone(query);
        exact(fixed, ['kind', 'ticks', 'source'], [], 'offsetQuery');
        requireValue(fixed.kind === 'utc' || fixed.kind === 'local', 'InvalidNativeDateOffsetQuery', 'kind');
        requireValue(fixed.source === 'hostNow' || fixed.source === 'parsed', 'InvalidNativeDateOffsetQuery', 'source');
        dateTimeTicks(fixed.ticks, 'offsetQuery.ticks');
        // local -> GetUtcOffset(local wall date, NoThrowOnInvalidTime);
        // utc -> GetUtcOffsetFromUtc. source selects the original host Now (including its
        // Local/ambiguous state) or a parsed DateTime; equal ticks never select the source.
        // No client timezone or approximate offset is consulted.
        const result = hostResolver(deepFreeze(fixed));
        exact(result, ['offsetTicks'], ['ambiguousLocalDst'], 'offsetResult');
        offsetTicks(result.offsetTicks);
        requireValue(result.ambiguousLocalDst === undefined || typeof result.ambiguousLocalDst === 'boolean', 'InvalidNativeDateOffsetResult', 'ambiguousLocalDst');
        return deepFreeze(structuredClone(result));
    };
    const compareInvariantWord = query => {
        requireValue(hostComparer, 'DependencyIncomplete', 'nativeDateHost.compareInvariantWord');
        const fixed = structuredClone(query);
        exact(fixed, ['candidate', 'token'], [], 'wordQuery');
        requireValue(typeof fixed.candidate === 'string' && typeof fixed.token === 'string', 'InvalidNativeInvariantDateWordQuery', 'wordQuery');
        // Preserve UTF-16 code units, including combining characters and lone surrogates.
        // Case matching and globalization semantics belong exclusively to the Source host.
        const result = hostComparer(deepFreeze(fixed));
        requireValue(typeof result === 'boolean', 'InvalidNativeInvariantDateWordResult', 'compareInvariantWord');
        return result;
    };
    const capability = Object.freeze({});
    const lowerInvariantCharacter = query => {
        requireValue(hostLowerer, 'DependencyIncomplete', 'nativeDateHost.lowerInvariantCharacter');
        const fixed = structuredClone(query);
        exact(fixed, ['value'], [], 'characterQuery');
        requireValue(typeof fixed.value === 'string' && fixed.value.length === 1, 'InvalidNativeInvariantDateCharacterQuery', 'value');
        const result = hostLowerer(deepFreeze(fixed));
        requireValue(typeof result === 'string' && result.length === 1, 'InvalidNativeInvariantDateCharacterResult', 'lowerInvariantCharacter');
        return result;
    };
    retainedContexts.set(capability, { snapshot, resolveOffset, compareInvariantWord, lowerInvariantCharacter });
    return capability;
}
export async function captureNativeDateContext(service, identity, signal) {
    signal?.throwIfAborted();
    const host = hostService(service), fixedIdentity = checkedIdentity(identity);
    const binding = await host.capture.call(host.service, fixedIdentity, signal);
    signal?.throwIfAborted();
    checkHostUnchanged(host);
    return issue(binding, fixedIdentity, host.sourceHostIdentity);
}
export async function restoreNativeDateContext(service, identity, snapshot, signal) {
    signal?.throwIfAborted();
    const host = hostService(service), fixedIdentity = checkedIdentity(identity);
    const original = deepFreeze(structuredClone(snapshot));
    const body = exact(original, ['kind', 'formatVersion', 'material', 'snapshotHash'], [], 'snapshot');
    requireValue(body.kind === 'NativeDateContextSnapshot' && body.formatVersion === '1.0', 'NativeDateSnapshotMismatch', 'snapshot');
    checkedMaterial(original.material, fixedIdentity, host.sourceHostIdentity);
    requireValue(contentHash(json({ kind: original.kind, formatVersion: original.formatVersion, material: original.material })) === sha256(original.snapshotHash), 'NativeDateSnapshotHashMismatch', 'snapshotHash');
    // A hash only checks consistency. Authentication of this original proof belongs to host.restore.
    const binding = await host.restore.call(host.service, original, signal);
    signal?.throwIfAborted();
    checkHostUnchanged(host);
    return issue(binding, fixedIdentity, host.sourceHostIdentity, original);
}
export function isTrustedNativeDateContext(value) {
    return typeof value === 'object' && value !== null && retainedContexts.has(value);
}
function retained(value, identity) {
    const context = retainedContexts.get(value);
    requireValue(context, 'TrustedNativeDateContextRequired', 'dateContext');
    requireValue(same(context.snapshot.material.identity, checkedIdentity(identity)), 'NativeDateIdentityMismatch', 'dateContext.identity');
    return context;
}
export function nativeDateContextSnapshot(value, identity) {
    return retained(value, identity).snapshot;
}
export function nativeDateParseEnvironment(value, identity) {
    const { snapshot, resolveOffset, compareInvariantWord, lowerInvariantCharacter } = retained(value, identity);
    return Object.freeze({ context: snapshot.material.context, resolveOffset, compareInvariantWord, lowerInvariantCharacter });
}
