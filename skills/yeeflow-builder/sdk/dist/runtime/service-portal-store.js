import { deepFreeze, exact, requireValue, text } from '../contracts/values.js';
import { normalizedScopes } from '../resources/index.js';
import { asJson, same, checkIdentity } from './step-record.js';
import { atomicReplace, errorCode, LocalWriter, privateDirectory, readPrivate } from './step-file.js';
import { contentHash } from './content-hash.js';
import { acceptPortalIntentWrite, claimApprovedPortalIntent, prepareApprovedPortalIntent, portalIntentOperation, portalApprovedIntentHash, portalExecutionScopeHash, readBackUnknownPortalWrite, verifySavedPortalSection } from './service-portal-host.js';
import { observeUnknownPortalWrite, portalConnectionHash, portalRequestHash } from './uat-service-portal.js';
function attemptId(identity, approvalRef) {
    checkIdentity(identity);
    text(approvalRef, 'approvalRef');
    return contentHash(asJson({ identity, approvalRef }));
}
function validateRecord(value, expectedId, identity, approvalRef) {
    const record = exact(value, ['formatVersion', 'attemptId', 'identity', 'approvalRef', 'status', 'execution'], ['claim', 'writeObservation', 'outcome', 'readback'], 'portal record');
    requireValue(record.formatVersion === '1.0' && record.attemptId === expectedId && same(record.identity, identity)
        && record.approvalRef === approvalRef && ['Prepared', 'Claimed', 'Accepted'].includes(record.status), 'PortalIntentRecordBindingMismatch', 'record');
    const { execution } = record;
    requireValue(execution.scope.identity && same(execution.scope.identity, identity) && execution.scope.approvalRef === approvalRef
        && execution.scope.intentHash === portalApprovedIntentHash(execution.intent)
        && execution.scope.applicationId === execution.preparation.request.arguments.applicationId
        && execution.scope.operation === portalIntentOperation(execution.intent), 'PortalIntentRecordBindingMismatch', 'execution');
    requireValue(execution.preparation.requestHash === portalRequestHash(execution.preparation.request)
        && execution.preparation.connectionHash === portalConnectionHash({ environment: identity.environment, host: identity.host,
            endpoint: identity.endpoint, connectionIdentity: identity.connectionIdentity }), 'PortalIntentRecordBindingMismatch', 'preparation');
    if (record.status === 'Prepared') {
        requireValue(!record.claim && !record.writeObservation && !record.outcome, 'PortalIntentRecordStateMismatch', 'record');
    }
    else {
        requireValue(record.claim && record.claim.scopeHash === portalExecutionScopeHash(execution.scope)
            && record.claim.connectionHash === execution.preparation.connectionHash
            && record.claim.requestHash === execution.preparation.requestHash, 'PortalIntentRecordClaimMismatch', 'claim');
        if (record.status === 'Claimed')
            requireValue(!record.writeObservation && !record.outcome, 'PortalIntentRecordStateMismatch', 'record');
        else {
            requireValue(Object.hasOwn(record, 'writeObservation') && Object.hasOwn(record, 'outcome'), 'PortalIntentRecordStateMismatch', 'record');
            const expected = acceptPortalIntentWrite(execution, record.claim, record.writeObservation?.response ?? null);
            // Earlier SDKs recorded a matching fully qualified creation receipt as Unknown.
            const priorUnknown = expected.outcome.status === 'Created' && record.outcome?.status === 'Unknown'
                && same(record.outcome, observeUnknownPortalWrite(execution.preparation, record.claim));
            requireValue(same(record.writeObservation ?? null, expected.writeObservation) && (same(record.outcome, expected.outcome) || priorUnknown), 'PortalIntentRecordReceiptMismatch', 'receipt');
        }
    }
    return record;
}
export class ServicePortalIntentStore {
    #host;
    #directory;
    constructor(directory, host) {
        this.#directory = directory;
        this.#host = host;
    }
    async path(identity, approvalRef) {
        const directory = await privateDirectory(this.#directory);
        const id = attemptId(identity, approvalRef), attemptDirectory = await privateDirectory(`${directory}/${id}`);
        return { directory: attemptDirectory, path: `${attemptDirectory}/record.json`, id };
    }
    async load(path, id, identity, approvalRef) {
        try {
            const envelope = exact(JSON.parse(await readPrivate(path)), ['record', 'recordHash'], [], 'portal store');
            requireValue(envelope.recordHash === contentHash(asJson(envelope.record)), 'PortalIntentRecordHashMismatch', 'recordHash');
            return deepFreeze(validateRecord(envelope.record, id, identity, approvalRef));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return null;
            throw error;
        }
    }
    async persist(path, record) {
        const envelope = { record, recordHash: contentHash(asJson(record)) };
        await atomicReplace(path, JSON.stringify(envelope));
    }
    async prepare(input, signal) {
        signal?.throwIfAborted();
        const fixed = { identity: deepFreeze(structuredClone(input.identity)), approvalRef: text(input.approvalRef, 'approvalRef'),
            catalog: input.catalog, allowedScopes: deepFreeze([...input.allowedScopes]), intent: deepFreeze(structuredClone(input.intent)) };
        const execution = await prepareApprovedPortalIntent(this.#host, fixed, signal);
        const { directory, path, id } = await this.path(fixed.identity, fixed.approvalRef);
        return new LocalWriter(directory).withWriter(async () => {
            const current = await this.load(path, id, fixed.identity, fixed.approvalRef);
            if (current) {
                requireValue(current.status === 'Prepared' && same(current.execution, execution), 'PortalIntentAttemptAlreadyExists', 'approvalRef');
                return current;
            }
            const record = { formatVersion: '1.0', attemptId: id, identity: fixed.identity,
                approvalRef: fixed.approvalRef, status: 'Prepared', execution };
            await this.persist(path, record);
            return deepFreeze(record);
        });
    }
    async status(identity, approvalRef) {
        const { path, id } = await this.path(identity, approvalRef);
        return this.load(path, id, identity, approvalRef);
    }
    async claim(input, signal) {
        signal?.throwIfAborted();
        const fixed = { identity: deepFreeze(structuredClone(input.identity)), approvalRef: text(input.approvalRef, 'approvalRef'),
            catalog: input.catalog, allowedScopes: deepFreeze([...input.allowedScopes]) };
        const { directory, path, id } = await this.path(fixed.identity, fixed.approvalRef);
        return new LocalWriter(directory).withWriter(async () => {
            const record = await this.load(path, id, fixed.identity, fixed.approvalRef);
            requireValue(record?.status === 'Prepared', 'PortalIntentNotClaimable', 'attempt');
            requireValue(same(normalizedScopes(fixed.allowedScopes), record.execution.scope.resourceScopes), 'PortalIntentResourceScopeMismatch', 'allowedScopes');
            const reconstructed = await prepareApprovedPortalIntent(this.#host, {
                identity: fixed.identity, approvalRef: fixed.approvalRef, catalog: fixed.catalog,
                allowedScopes: record.execution.scope.resourceScopes, intent: record.execution.intent,
            }, signal);
            requireValue(fixed.catalog.lock?.manifestSha256 === reconstructed.scope.publicationHash, 'PortalHostAuthorityChanged', 'catalog');
            requireValue(same(reconstructed, record.execution), 'PortalIntentPreparationStale', 'reads');
            const claim = await claimApprovedPortalIntent(this.#host, reconstructed, signal);
            const next = { ...record, status: 'Claimed', claim };
            await this.persist(path, next);
            return deepFreeze({ record: next, request: reconstructed.preparation.request, claim });
        });
    }
    async accept(identity, approvalRef, response) {
        const { directory, path, id } = await this.path(identity, approvalRef);
        return new LocalWriter(directory).withWriter(async () => {
            const record = await this.load(path, id, identity, approvalRef);
            requireValue(record?.status === 'Claimed' && record.claim, 'PortalIntentReceiptNotExpected', 'attempt');
            const accepted = acceptPortalIntentWrite(record.execution, record.claim, response === null ? null : structuredClone(response));
            const next = { ...record, status: 'Accepted', ...accepted };
            await this.persist(path, next);
            return deepFreeze(next);
        });
    }
    async readback(identity, approvalRef, signal) {
        signal?.throwIfAborted();
        const { directory, path, id } = await this.path(identity, approvalRef);
        return new LocalWriter(directory).withWriter(async () => {
            const record = await this.load(path, id, identity, approvalRef);
            requireValue(record?.status === 'Accepted' && (record.outcome?.status === 'Unknown' || record.outcome?.status === 'Saved'), 'PortalIntentReadbackUnavailable', 'attempt');
            const result = record.outcome.status === 'Saved'
                ? await verifySavedPortalSection(this.#host, record.execution, record.outcome, signal)
                : await readBackUnknownPortalWrite(this.#host, record.execution.scope, record.execution.preparation, record.outcome, signal);
            const next = { ...record, readback: asJson(result) };
            await this.persist(path, next);
            return deepFreeze(next);
        });
    }
}
