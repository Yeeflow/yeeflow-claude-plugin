import { isFieldWriteAcknowledgement } from '../contracts/form.js';
import { deepFreeze, exact, int64, object, requireValue } from '../contracts/values.js';
import { parseMcpBody } from '../adapters/index.js';
import { asJson, same } from './step-record.js';
/** Offline contract preparation only. It does not grant permission or dispatch records. */
export function prepareListSamples(target, context, records) {
    requireValue(target.listType === 1 && context.listId === target.listId && context.definitionProof === 'HardValidatedFixedRequest', 'FieldOwnerMismatch', 'context');
    requireValue(context.fields.length > 0 && context.fields.every(f => f.field.ListID === target.listId && isFieldWriteAcknowledgement(f.proof)
        && f.definitionProof === 'HardValidatedFixedRequest' && f.actionRef.length > 0), 'FieldsNotReceiptConfirmed', 'context');
    const names = new Set(context.fields.map(f => f.field.FieldName)), ids = new Set();
    requireValue(Array.isArray(records) && records.length > 0 && records.length <= 1000, 'InvalidSampleCount', 'records');
    for (const record of records) {
        exact(record, ['Id', 'Values'], [], 'record');
        const id = int64(record.Id);
        requireValue(!ids.has(id), 'DuplicateRecordId', 'Id');
        ids.add(id);
        const values = object(record.Values, 'Values');
        requireValue(Object.keys(values).length > 0 && Object.entries(values).every(([k, v]) => names.has(k) && typeof v === 'string'), 'InvalidSampleValues', 'Values');
    }
    return deepFreeze({ applicationId: target.applicationId, listId: target.listId, records: structuredClone(records) });
}
/** A failed non-atomic call can have written a prefix; every uncertain response stays fenced. */
export function observeListSamples(listId, records, response) {
    const requestedIds = records.map(r => int64(r.Id)), observedIds = [];
    let succeeded = false;
    try {
        const body = object(parseMcpBody({ ...response, isError: false }), 'response'), data = object(body.Data, 'Data');
        if (Array.isArray(data.RecordIds))
            for (const id of data.RecordIds)
                observedIds.push(int64(id));
        succeeded = response.isError !== true && body.Status === 0 && data.ListId === listId && data.Atomic === false && same(observedIds, requestedIds);
    }
    catch { /* Raw response is retained; malformed/transport errors never prove NoWrite. */ }
    return deepFreeze({ status: succeeded ? 'Succeeded' : 'Unknown', listId: int64(listId), atomic: false,
        requestedIds, observedIds: observedIds.map(id => int64(id)), rawResponse: asJson(structuredClone(response)), automaticReplay: false, automaticReadback: false });
}
/** Narrow offline permission contract: full host baseline, only an explicit inheritance difference. */
export function prepareListPermissionInheritance(target, response, breakInherit) {
    requireValue(target.listType === 1 && typeof breakInherit === 'boolean', 'PermissionOutsideScope', 'target');
    const body = object(parseMcpBody(response), 'permissions'), identity = object(body.Target, 'Target');
    requireValue(identity.Component === 'DataList' && identity.ID === target.listId && identity.ListSetID === target.applicationId
        && Array.isArray(body.InheritedGrants), 'PermissionTargetMismatch', 'Target');
    const configuration = exact(body.Configuration, ['Type', 'BreakInherit'], ['DirectGrants'], 'Configuration');
    requireValue(configuration.Type === 'ListRoles' && typeof configuration.BreakInherit === 'boolean' && configuration.BreakInherit !== breakInherit, 'PermissionDifferenceRequired', 'BreakInherit');
    requireValue(Array.isArray(configuration.DirectGrants), 'IncompletePermissionBaseline', 'DirectGrants');
    requireValue(breakInherit || configuration.DirectGrants.length === 0, 'WouldDiscardDirectGrants', 'DirectGrants');
    return deepFreeze({ applicationId: target.applicationId, component: 'DataList', componentId: target.listId,
        configuration: { ...structuredClone(configuration), BreakInherit: breakInherit }, baseline: asJson(structuredClone(body)), changedPaths: ['/BreakInherit'],
        execution: 'offline-contract-only', automaticReadback: false, automaticReplay: false });
}
export function legacyListExecutionBoundary(value) {
    // A legacy product report is not a LocalRun or an exact correlated file receipt. No mutation/import.
    object(value, 'legacyReport');
    return { supported: false, migration: 'explicit-new-local-plan-required', preserved: true, remoteReplay: false };
}
