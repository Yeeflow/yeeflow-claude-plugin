import { requireListOperation } from './list-operation-contract.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import { decodeMaintenanceOwner, decodeSuccessfulListRead } from '../adapters/list-maintenance/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { compileJsonSchema } from '../core/index.js';
import { contentHash } from './protocol.js';
import { asJson, same } from './step-record.js';
export const listSampleContract = deepFreeze({ tool: 'appbuilder_list_sample_records_create', toolHash: 'a30d90b862aeb2c4f651eabb7094feafa15dd58fda4b3b997f0ea75e0ff6e4ce',
    operationHash: 'b865cb6be9b4b7171430ad9631a2851d73d0706f3add9267d2b34d69f3e98092',
    readTool: 'lists_item_get', readToolHash: 'a42a1e5ac24dac716c574caabb6a66734f4fc9fd5358d30ea0dc2a9b3360b2d8' });
function recordCall(listId, recordId, fields) {
    return { tool: 'lists_item_get', arguments: { listScope: 'Flowcraft', columnType: 'FieldName', listID: int64(listId), id: int64(recordId),
            fields: ['ListDataID', ...[...new Set(fields)].filter(field => field !== 'ListDataID').sort()].join(',') } };
}
function readExactRecord(observation, call) {
    requireValue(same(observation.call, call), 'ListRecordReadCallMismatch', 'call');
    const record = object(decodeSuccessfulListRead(observation.response, 'record'), 'record.Data');
    requireValue(record.ListDataID === call.arguments.id && Object.values(record).every(value => typeof value === 'string'), 'ListRecordReadIdentityMismatch', 'ListDataID');
    return record;
}
function scalar(type, value, rules) {
    if (typeof value !== 'string' || (rules.required === true && !value.trim()))
        return false;
    if (type === 'input' || type === 'textarea')
        return rules.encrypt !== true;
    if (['input_number', 'currency', 'percent'].includes(type))
        return /^[+-]?\d+(?:\.\d+)?$/.test(value);
    if (type === 'switch')
        return value === 'true' || value === 'false';
    if (type === 'radio')
        return Array.isArray(rules.choices) && rules.choices.includes(value);
    if (type === 'time')
        return /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value);
    if (type === 'datepicker') {
        const date = value.slice(0, 10);
        return /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value) && Number.isFinite(Date.parse(value))
            && new Date(date).toISOString().slice(0, 10) === date && (rules.showtime !== true || value.length > 10);
    }
    return false;
}
function sampleOwner(metadata, target) {
    exact(target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    const owner = decodeMaintenanceOwner(metadata, target);
    requireValue(target.objectId === target.listId && target.listType === 1 && owner.metadataAppId === 41, 'SampleListScopeUnsupported', 'target');
    return owner;
}
export function sampleLookupReadCall(target, metadata, fieldName, reference) {
    exact(reference, ['listId', 'recordId'], [], 'lookup');
    const destination = sampleOwner(metadata, target);
    const field = destination.definitions.find(field => !field.ReadOnly && field.Definition.IsSystem === false && field.Definition.FieldName === fieldName);
    requireValue(field?.Definition.Type === 'lookup' && typeof field.Definition.Rules === 'string', 'SampleLookupFieldUnsupported', fieldName);
    const rule = object(JSON.parse(field.Definition.Rules), 'lookup.Rules');
    requireValue(rule.appid === 41 && rule.listsetid === target.applicationId && rule.listid === int64(reference.listId) && rule['max-selection'] === 1
        && rule.readonly !== true && typeof rule.listfield === 'string' && /^[A-Za-z][A-Za-z0-9_]*$/.test(rule.listfield), 'SampleLookupSourceMismatch', fieldName);
    return deepFreeze(recordCall(reference.listId, reference.recordId, [rule.listfield]));
}
export function prepareListSampleRecords(target, records, contract, metadata, lookupEvidence = [], codec) {
    assertJson({ target, records, contract, metadata, lookupEvidence });
    const operation = object(parseMcpBody(contract), 'contract');
    requireListOperation(asJson(operation), 'SampleRecords', 'Create');
    const owner = sampleOwner(metadata, target);
    requireValue(!owner.readOnly && Array.isArray(records) && records.length > 0 && records.length <= 1000, 'InvalidSampleRecords', 'records');
    const fields = new Map(owner.definitions.map(field => [field.Definition.FieldName, field]));
    const requiredLookups = owner.definitions.filter(field => !field.ReadOnly && !field.Definition.IsSystem && field.Definition.Type === 'lookup'
        && typeof field.Definition.Rules === 'string' && object(JSON.parse(field.Definition.Rules), 'lookup.Rules').required === true)
        .map(field => text(field.Definition.FieldName, 'FieldName'));
    const ids = new Set();
    const lookups = [];
    const evidenceByCall = new Map();
    const usedEvidence = new Set();
    for (const evidence of lookupEvidence) {
        const key = contentHash(asJson(evidence.read.call));
        requireValue(!evidenceByCall.has(key), 'AmbiguousSampleLookupEvidence', 'lookupEvidence');
        evidenceByCall.set(key, evidence);
    }
    const ordered = records.map(record => {
        exact(record, ['id', 'values'], [], 'record');
        const Id = int64(record.id);
        requireValue(!ids.has(Id), 'DuplicateSampleRecord', Id);
        ids.add(Id);
        const values = object(record.values, 'values'), supplied = Object.entries(values);
        requireValue(supplied.length > 0, 'InvalidSampleRecords', Id);
        for (const fieldName of requiredLookups)
            requireValue(Object.hasOwn(values, fieldName), 'RequiredSampleLookupMissing', fieldName);
        const Values = Object.fromEntries(supplied.map(([fieldName, value]) => {
            const field = fields.get(fieldName);
            requireValue(field, 'SampleFieldNotWritableUseFieldName', fieldName);
            requireValue(field.Definition.ListID === target.listId && (fieldName === 'Title' && field.Definition.Type === 'input'
                || !field.ReadOnly && field.Definition.IsSystem === false), 'SampleFieldNotWritable', fieldName);
            const definition = field.Definition;
            requireValue(definition.Rules == null || typeof definition.Rules === 'string', 'InvalidSampleFieldRules', fieldName);
            const rules = definition.Rules == null ? {} : object(JSON.parse(definition.Rules), 'Rules');
            requireValue(rules.readonly !== true, 'SampleFieldNotWritable', fieldName);
            if (definition.Type !== 'lookup') {
                requireValue(typeof definition.Type === 'string' && scalar(definition.Type, value, rules), 'UnsupportedSampleValue', fieldName);
                return [fieldName, value];
            }
            requireValue(codec && typeof codec.id === 'string' && codec.id.trim().length > 0, 'SampleLookupCodecUnavailable', fieldName);
            const reference = value;
            const call = sampleLookupReadCall(target, metadata, fieldName, reference);
            const key = contentHash(asJson(call)), matched = evidenceByCall.get(key);
            requireValue(matched && matched.target.applicationId === target.applicationId && matched.target.listId === reference.listId, 'SampleLookupSourceMismatch', fieldName);
            const source = sampleOwner(matched.metadata, matched.target);
            requireValue(source.updateFields.some(field => field.fieldName === rules.listfield), 'SampleLookupSourceFieldMissing', fieldName);
            const row = readExactRecord(matched.read, call);
            requireValue(typeof row[String(rules.listfield)] === 'string', 'SampleLookupSourceFieldMissing', fieldName);
            const wire = codec.encodeSingleRecord(reference.recordId);
            requireValue(typeof wire === 'string' && wire.length > 0 && codec.decodeSingleRecord(wire) === reference.recordId, 'SampleLookupCodecMismatch', fieldName);
            lookups.push({ recordId: Id, fieldName, sourceId: reference.recordId, sourceListId: reference.listId, evidenceHash: contentHash(asJson(matched)) });
            usedEvidence.add(key);
            return [fieldName, wire];
        }));
        return { Id, Values };
    });
    requireValue(usedEvidence.size === lookupEvidence.length, 'UnboundSampleLookupEvidence', 'lookupEvidence');
    const argumentsValue = { applicationId: target.applicationId, listId: target.listId, records: ordered };
    compileJsonSchema(asJson(operation.InputSchema)).validate(asJson(argumentsValue));
    const artifact = { kind: 'ListSampleRecords', target: structuredClone(target), contract: listSampleContract, atomic: false, automaticReplay: false,
        arguments: argumentsValue, readsHash: contentHash(asJson({ contract, metadata, lookupEvidence })),
        approvalHash: contentHash(asJson({ target, records })), lookupCodecId: lookups.length ? codec.id : null, lookups };
    return deepFreeze({ ...artifact, requestHash: contentHash(asJson(artifact)) });
}
export function revalidateListSampleRecords(artifact, target, records, contract, metadata, lookupEvidence = [], codec) {
    const rebuilt = prepareListSampleRecords(target, records, contract, metadata, lookupEvidence, codec);
    verifyArtifact(artifact, artifact.requestHash);
    requireValue(same(artifact, { ...rebuilt, readsHash: artifact.readsHash, requestHash: artifact.requestHash }), 'SampleRecordsArtifactMismatch', 'request');
    return deepFreeze(structuredClone(artifact));
}
function verifyArtifact(artifact, requestHash) {
    const { requestHash: expected, ...prepared } = artifact;
    requireValue(expected === requestHash && expected === contentHash(asJson(prepared)), 'SampleRecordsArtifactMismatch', 'requestHash');
}
export function decodeSampleRecordsReceipt(artifact, requestHash, response) {
    verifyArtifact(artifact, requestHash);
    try {
        const body = exact(parseMcpBody(response), ['Status', 'Data'], ['Message', 'TotalCount'], 'sampleReceipt');
        const data = exact(body.Data, ['ListId', 'RecordIds', 'Atomic'], [], 'sampleReceipt.Data');
        if (body.Status === 0 && data.ListId === artifact.target.listId && data.Atomic === false
            && same(data.RecordIds, artifact.arguments.records.map(record => record.Id))) {
            return deepFreeze({ status: 'IdentitiesConfirmed', recordIds: artifact.arguments.records.map(record => record.Id), valuesVerified: false, automaticReplay: false });
        }
    }
    catch {
        return { status: 'Uncertain', possiblePartialWrite: true, automaticReplay: false };
    }
    return { status: 'Uncertain', possiblePartialWrite: true, automaticReplay: false };
}
export function sampleRecordReadbackCalls(artifact, requestHash) {
    verifyArtifact(artifact, requestHash);
    return deepFreeze(artifact.arguments.records.map(record => recordCall(artifact.target.listId, record.Id, Object.keys(record.Values))));
}
export function reconcileSampleRecordReadbacks(artifact, requestHash, observations, codec) {
    const calls = sampleRecordReadbackCalls(artifact, requestHash);
    const callById = new Map(calls.map(call => [call.arguments.id, call]));
    const observedById = new Map();
    for (const observation of observations) {
        const id = observation.call.arguments.id;
        requireValue(callById.has(id) && same(callById.get(id), observation.call), 'UnboundSampleRecordReadback', 'observations');
        observedById.set(id, observedById.has(id) ? null : observation);
    }
    const linksById = new Map();
    for (const lookup of artifact.lookups) {
        const byField = linksById.get(lookup.recordId) ?? new Map();
        byField.set(lookup.fieldName, lookup.sourceId);
        linksById.set(lookup.recordId, byField);
    }
    const records = artifact.arguments.records.map((record, index) => {
        const matched = observedById.get(record.Id);
        if (!matched)
            return { recordId: record.Id, status: 'Unverified' };
        let actual;
        try {
            actual = readExactRecord(matched, calls[index]);
        }
        catch {
            return { recordId: record.Id, status: 'Unverified' };
        }
        const expectedLinks = linksById.get(record.Id);
        if (expectedLinks && (!codec || codec.id !== artifact.lookupCodecId))
            return { recordId: record.Id, status: 'Unverified' };
        const different = Object.entries(record.Values).filter(([fieldName, value]) => {
            const linked = expectedLinks?.get(fieldName);
            if (!linked)
                return actual[fieldName] !== value;
            try {
                return typeof actual[fieldName] !== 'string' || codec.decodeSingleRecord(actual[fieldName]) !== linked;
            }
            catch {
                return true;
            }
        }).map(([fieldName]) => fieldName);
        return different.length ? { recordId: record.Id, status: 'Mismatch', fields: different } : { recordId: record.Id, status: 'Verified' };
    });
    return deepFreeze({ status: records.every(record => record.status === 'Verified') ? 'Verified' : 'Uncertain', records, automaticReplay: false });
}
