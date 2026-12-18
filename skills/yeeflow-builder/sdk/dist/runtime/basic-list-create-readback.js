import { decodeFieldsReads, decodeFormUpdateLayout, decodeUatMetadataReadV2, decodeUatView, encodeFields, parseMcpBody } from '../adapters/index.js';
import viewPins from '../contracts/native-view.generated.js';
import formPins from '../contracts/native-form.generated.js';
import fieldsPins from '../contracts/native-fields.generated.js';
import execution from '../contracts/basic-list-execution.generated.js';
import { assertJson, canonicalJson, exact, object, requireValue } from '../contracts/values.js';
export const LIST_FIELDS_ABSENT = 'ListFieldsAbsentOnReadback';
export function listDefaultReadbackCalls(step, target) {
    const { applicationId, listId, objectId } = target;
    const metadata = { toolName: 'appbuilder_list_metadata_get', arguments: { applicationId, listId } };
    if (step === 'display')
        return { metadata };
    const kind = step === 'default-form' ? 'Form' : 'View';
    return { metadata, layout: { toolName: 'appbuilder_list_object_get', arguments: { applicationId, listId, kind, objectId } } };
}
export function listDefaultStep(request) {
    const { input } = request.candidate;
    const { binding } = request;
    requireValue(input.target.listType === 1, 'ListDefaultReadbackOutsideScope', 'listType');
    if (input.objectKind === 'Form' && input.operation === 'Create' && binding.adapterBinding === formPins.adapterBinding
        && binding.objectId === 'list.form' && binding.toolName === 'appbuilder_list_object_write')
        return 'default-form';
    if (input.objectKind === 'View' && input.operation === 'Create' && binding.objectId === 'list.view'
        && binding.adapterBinding === viewPins.adapterBinding && binding.toolName === 'appbuilder_list_object_write')
        return 'default-view';
    requireValue(input.objectKind === 'FormDisplay' && input.operation === 'Update' && binding.adapterBinding === formPins.adapterBinding
        && binding.objectId === 'list.form-display' && binding.toolName === 'appbuilder_list_write', 'ListDefaultReadbackOutsideScope', 'request');
    return 'display';
}
function defaultReadData(observed, call) {
    exact(observed, ['toolName', 'arguments', 'response'], [], 'listDefaultReadback');
    requireValue(observed.toolName === call.toolName && equal(observed.arguments, call.arguments), 'ListDefaultReadbackCallMismatch', call.toolName);
    const body = object(parseMcpBody(observed.response), 'response');
    requireValue(body.Status === 0, 'ListDefaultReadbackUnavailable', call.toolName);
    return object(body.Data, 'Data');
}
function normalizedLayoutValue(key, value) {
    if (['LayoutView', 'Ext1', 'Ext2'].includes(key) && typeof value === 'string')
        return JSON.parse(value);
    if (key === 'LayoutInResources' && Array.isArray(value))
        return value.map(entry => {
            const resource = object(entry, key);
            return { ...resource, Resource: typeof resource.Resource === 'string' ? JSON.parse(resource.Resource) : resource.Resource };
        });
    return value;
}
export function listDefaultReadbackResult(request, reads) {
    const step = listDefaultStep(request);
    const target = request.candidate.input.target;
    const calls = listDefaultReadbackCalls(step, target);
    exact(reads, calls.layout ? ['metadata', 'layout'] : ['metadata'], [], 'listDefaultReadback');
    const metadata = defaultReadData(reads.metadata, calls.metadata);
    const owner = decodeUatMetadataReadV2(metadata, target);
    requireValue(!owner.readOnly, 'ListDefaultReadbackUnavailable', 'metadata');
    const args = object(request.arguments, 'arguments'), input = object(args.input, 'input');
    requireValue(args.applicationId === target.applicationId && args.listId === target.listId, 'ListDefaultReadbackMismatch', 'request owner');
    const kind = step === 'display' ? 'List' : step === 'default-form' ? 'Form' : 'View';
    if (!calls.layout) {
        const expected = object(input.Metadata, 'Metadata').LayoutView;
        requireValue(input.Mode === 'Update' && target.objectId === target.listId && typeof metadata.LayoutView === 'string'
            && equal(normalizedLayoutValue('LayoutView', metadata.LayoutView), normalizedLayoutValue('LayoutView', expected)), 'ListDefaultReadbackMismatch', 'Display.LayoutView');
    }
    else {
        const expected = object(object(input.Definition, 'Definition').Layout, 'Layout');
        requireValue(args.kind === kind && input.Mode === 'Create' && input.ObjectId === target.objectId
            && (kind === 'Form' || expected.IsDefault === true), 'ListDefaultReadbackMismatch', 'request');
        const items = object(metadata.ObjectIndex, 'ObjectIndex').Items;
        requireValue(Array.isArray(items) && items.filter(value => {
            const item = object(value, 'ObjectIndex.Item');
            return item.ObjectID === target.objectId && item.Kind === kind && item.Type === expected.Type
                && (kind === 'Form' || item.IsDefault === true);
        }).length === 1, 'ListDefaultReadbackMismatch', 'ObjectIndex');
        const layout = defaultReadData(reads.layout, calls.layout).Layout;
        if (kind === 'Form')
            decodeFormUpdateLayout(layout, target);
        else
            decodeUatView(layout, target);
        const actual = object(layout, 'Layout');
        for (const [key, value] of Object.entries(expected)) {
            const observed = kind === 'Form' && key === 'LayoutView' ? actual[key] ?? null : actual[key];
            requireValue(observed !== undefined && equal(normalizedLayoutValue(key, observed), normalizedLayoutValue(key, value)), 'ListDefaultReadbackMismatch', key);
        }
    }
    return { status: 'Succeeded', actualStatus: 0, partialReceipts: [],
        receipt: { kind: 'McpList', source: 'VerifiedReadback', ListId: target.listId, Kind: kind, ObjectIds: [target.objectId], Deleted: false } };
}
export function listFieldsReadbackCalls(applicationId, listId) {
    return {
        metadata: { toolName: 'appbuilder_list_metadata_get', arguments: { applicationId, listId } },
        fields: { toolName: 'data_fields_get', arguments: { input: { TargetType: 'List', ListScope: 'Flowcraft', ListID: listId } } },
    };
}
export function basicListCreateReadbackCalls(applicationId, listId) {
    return {
        metadata: { toolName: 'appbuilder_list_metadata_get', arguments: { applicationId, listId } },
        info: { toolName: 'lists_get', arguments: { listID: listId, listScope: 'Flowcraft' } },
    };
}
function equal(a, b) {
    assertJson(a);
    assertJson(b);
    return canonicalJson(a) === canonicalJson(b);
}
export function basicListCreateReadbackResult(request, reads) {
    const input = request.candidate.input;
    requireValue(input.objectKind === 'BasicList' && input.operation === 'Create'
        && request.binding.adapterBinding === execution.adapterBinding, 'ListCreateReadbackOutsideScope', 'request');
    const { applicationId, listId } = input.target;
    const definition = input.definition;
    exact(reads, ['metadata', 'info'], [], 'listCreateReadback');
    const calls = basicListCreateReadbackCalls(applicationId, listId);
    for (const key of ['metadata', 'info']) {
        const read = reads[key];
        exact(read, ['toolName', 'arguments', 'response'], [], key);
        requireValue(read.toolName === calls[key].toolName && equal(read.arguments, calls[key].arguments), 'ListCreateReadbackCallMismatch', key);
    }
    const metadata = object(parseMcpBody(reads.metadata.response), 'metadata');
    const info = object(parseMcpBody(reads.info.response), 'info');
    requireValue(metadata.Status === 0 && info.Status === 0, 'ListCreateReadbackUnavailable', 'Status');
    const data = object(info.Data, 'info.Data');
    const decoded = decodeUatMetadataReadV2(metadata.Data, { applicationId, listId });
    requireValue(!decoded.readOnly && object(metadata.Data, 'metadata.Data').Title === definition.Title
        && data.ListID === listId && data.Type === 1 && data.Title === definition.Title
        && (data.Description === definition.Description || data.Description === null && definition.Description === ''), 'ListCreateReadbackMismatch', 'list');
    const field = decoded.definitions.find(row => row.Definition.FieldID === decoded.listFields[0]?.fieldId)?.Definition;
    const expected = definition.Fields?.[0];
    requireValue(decoded.listFields.length === 1 && field?.FieldName === 'Title' && field.IsSystem === true && field.Type === 'input'
        && field.DisplayName === (expected?.DisplayName ?? 'Title'), 'ListCreateReadbackMismatch', 'Title');
    if (expected) {
        const rules = object(typeof field.Rules === 'string' && field.Rules ? JSON.parse(field.Rules) : {}, 'Title.Rules');
        const expectedRules = object(expected.Rules, 'expected.Title.Rules');
        requireValue(field.FieldID === expected.FieldID && field.InternalName === expected.InternalName
            && rules.placeholder === expectedRules.placeholder && (rules.required ?? false) === (expectedRules.required ?? false), 'ListCreateReadbackMismatch', 'Title.Options');
    }
    return { status: 'Succeeded', actualStatus: 0, partialReceipts: [],
        receipt: { kind: 'McpList', source: 'VerifiedReadback', ListId: listId, Kind: 'List', ObjectIds: [listId], Deleted: false } };
}
export function listFieldsReadbackResult(request, reads) {
    return verifyListFieldsReadback(request, reads, false);
}
function verifyListFieldsReadback(request, reads, persisted) {
    const { input } = request.candidate;
    requireValue(input.objectKind === 'Fields' && input.operation === 'Create' && input.target.listType === 1
        && request.binding.adapterBinding === fieldsPins.adapterBinding && request.binding.toolName === 'appbuilder_list_fields_write', 'ListFieldsReadbackOutsideScope', 'request');
    const { applicationId, listId } = input.target;
    const calls = listFieldsReadbackCalls(applicationId, listId);
    exact(reads, ['metadata', 'fields'], [], 'listFieldsReadback');
    // Revalidate evidence saved before the MCP migration when opening existing runs.
    const fieldsCall = persisted && reads.fields?.toolName === 'lists_fields_get'
        ? { toolName: 'lists_fields_get', arguments: { listID: listId, listScope: 'Flowcraft' } }
        : calls.fields;
    for (const key of ['metadata', 'fields']) {
        const read = reads[key];
        exact(read, ['toolName', 'arguments', 'response'], [], key);
        const call = key === 'fields' ? fieldsCall : calls.metadata;
        requireValue(read.toolName === call.toolName && equal(read.arguments, call.arguments), 'ListFieldsReadbackCallMismatch', key);
    }
    const observed = decodeFieldsReads(reads.metadata.response, reads.fields.response, input.target).definitions
        .map(value => object(value, 'field'));
    const fieldsResponse = object(parseMcpBody(reads.fields.response), 'fieldsResponse');
    requireValue(fieldsResponse.TotalCount === undefined || fieldsResponse.TotalCount === observed.length, 'ListFieldsReadbackUnavailable', 'TotalCount');
    const args = object(encodeFields(input.definition.Upserts, input.target), 'arguments');
    requireValue(equal(args, request.arguments), 'ListFieldsReadbackMismatch', 'arguments');
    const upserts = object(object(args.input, 'input').Fields, 'Fields').Upserts;
    const ids = input.definition.Upserts.map(field => field.FieldID);
    const names = ['FieldName', 'InternalName', 'DisplayName'];
    if (upserts.every(expected => !observed.some(actual => actual.FieldID === expected.FieldID
        || names.some(key => String(actual[key]).toLowerCase() === String(expected[key]).toLowerCase())))) {
        const context = input.resources.find(resource => resource.relativePath === 'defaults/datalist/field/fixed-read.json');
        requireValue(context, 'ListFieldsReadbackUnavailable', 'baseline');
        const baseline = object(object(JSON.parse(context.content), 'fixed-read').baseline, 'baseline').definitions;
        const observedIds = new Set(observed.map(field => field.FieldID));
        requireValue(Array.isArray(baseline) && baseline.every(field => observedIds.has(object(field, 'baseline field').FieldID)), 'ListFieldsReadbackUnavailable', 'baseline');
        return { status: 'Failed', partialReceipts: [],
            error: { code: LIST_FIELDS_ABSENT, paths: [], source: 'Host', disposition: 'none' } };
    }
    for (const expected of upserts) {
        const matches = observed.filter(value => value.FieldID === expected.FieldID);
        const actual = matches[0];
        requireValue(matches.length === 1 && actual, 'ListFieldsReadbackMismatch', 'FieldID');
        for (const [key, value] of Object.entries(expected)) {
            // Yeeflow omits null defaults from persisted field definitions.
            if (key === 'DefaultValue' && value === null && !Object.hasOwn(actual, key))
                continue;
            requireValue(Object.hasOwn(actual, key), 'ListFieldsReadbackMismatch', key);
            if (key === 'Rules') {
                requireValue(typeof actual.Rules === 'string' && typeof value === 'string'
                    && equal(JSON.parse(actual.Rules), JSON.parse(value)), 'ListFieldsReadbackMismatch', key);
            }
            else {
                requireValue(equal(actual[key], value), 'ListFieldsReadbackMismatch', key);
            }
        }
    }
    return { status: 'Succeeded', actualStatus: 0, partialReceipts: [],
        receipt: { kind: 'McpList', source: 'VerifiedReadback', ListId: listId, Kind: 'Fields', ObjectIds: ids, Deleted: false } };
}
export function validateListWriteReadback(request, result, reads, fields, defaults, noWrite, persisted = false) {
    const reconciled = result.receipt?.kind === 'McpList' && result.receipt.source === 'VerifiedReadback';
    const absent = fields !== undefined && result.error?.code === LIST_FIELDS_ABSENT && result.status === 'Failed';
    requireValue((noWrite?.source === 'VerifiedReadback') === absent
        && (!absent || noWrite?.code === LIST_FIELDS_ABSENT), 'ListFieldsReadbackEvidenceMismatch', 'noWrite');
    requireValue([reads, fields, defaults].filter(value => value !== undefined).length === Number(reconciled || absent) && !result.partialReceipts.some(receipt => receipt.kind === 'McpList' && receipt.source === 'VerifiedReadback'), 'ListCreateReadbackEvidenceMismatch', 'outcome');
    if (reads !== undefined)
        requireValue(request && equal(result, basicListCreateReadbackResult(request, reads)), 'ListCreateReadbackEvidenceMismatch', 'outcome');
    if (fields !== undefined)
        requireValue(request && equal(result, verifyListFieldsReadback(request, fields, persisted)), 'ListFieldsReadbackEvidenceMismatch', 'outcome');
    if (defaults !== undefined)
        requireValue(request && equal(result, listDefaultReadbackResult(request, defaults)), 'ListDefaultReadbackEvidenceMismatch', 'outcome');
}
