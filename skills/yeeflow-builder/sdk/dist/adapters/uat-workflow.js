import { assertJson, deepFreeze, int64, object, requireValue } from '../contracts/values.js';
import nativeFacts from '../contracts/workflow-native-codec.generated.js';
/** The static reflection contract is a carrier schema, not the compressed graph's schema. */
function validateCarrierShape(value, schemaValue, path) {
    assertJson(value);
    const schema = object(schemaValue, 'schema'), type = String(schema.Type).toLowerCase();
    requireValue(value === null ? false : type === 'object' ? typeof value === 'object' && !Array.isArray(value)
        : type === 'array' ? Array.isArray(value) : typeof value === type, 'WorkflowCarrierType', path);
    if (schema.Format === 'Int64')
        requireValue(typeof value === 'string' && /^(?:0|-?[1-9]\d*)$/.test(value)
            && BigInt(value) >= -9223372036854775808n && BigInt(value) <= 9223372036854775807n, 'WorkflowCarrierType', path);
    if (schema.Format === 'Int32')
        requireValue(Number.isInteger(value) && Number(value) >= -2147483648 && Number(value) <= 2147483647, 'WorkflowCarrierType', path);
    if (schema.ContentEncoding === 'base64')
        requireValue(typeof value === 'string' && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value), 'WorkflowCarrierEncoding', path);
    if (type === 'object') {
        const properties = object(schema.Properties, 'Properties');
        for (const [key, child] of Object.entries(object(value, path))) {
            requireValue(Object.hasOwn(properties, key), 'WorkflowCarrierExtensionNotExpressible', path + '/' + key);
            validateCarrierShape(child, properties[key], path + '/' + key);
        }
    }
    else if (Array.isArray(value))
        value.forEach((child, i) => validateCarrierShape(child, schema.Items, path + '/' + i));
}
/** Shared finite ProcessFormInfo shape; each domain selects its own persisted Workflow type. */
export function validateWorkflowComponentCarrier(value, schemaValue, workflowType, path = 'detail') {
    validateCarrierShape(value, schemaValue, path);
    if (path === 'detail') {
        const detail = object(value, path);
        requireValue(detail.WorkflowType === workflowType, 'WorkflowCarrierTypeMismatch', 'WorkflowType');
        if (detail.ListID !== undefined) {
            if (workflowType === 2)
                requireValue(detail.ListID === '0', 'ApprovalWorkflowListIdMustBeZero', 'ListID');
            else
                int64(detail.ListID, 'ListID');
        }
        if (detail.ProcModelID !== undefined)
            int64(detail.ProcModelID, 'ProcModelID');
        if (detail.Key !== undefined)
            requireValue(typeof detail.Key === 'string' && /^[a-zA-Z0-9_-]{1,200}$/.test(detail.Key), 'WorkflowCarrierKey', 'Key');
    }
}
export function validateApprovalComponentCarrier(value, schemaValue, path = 'detail') {
    validateWorkflowComponentCarrier(value, schemaValue, 2, path);
}
/** Only observed Int32 representations and observed nullable defaults have a lossless write mapping.
 * Unknown members, null business values and other representations must remain explicit failures. */
export function normalizeApprovalComponentRead(value, schema) {
    assertJson(value);
    const result = structuredClone(value);
    for (const key of nativeFacts.nullableDefaults)
        if (result[key] === null)
            delete result[key];
    const integer = (record, key) => {
        if (typeof record[key] !== 'string')
            return;
        requireValue(/^(?:0|-?[1-9]\d*)$/.test(record[key]), 'WorkflowReadInteger', key);
        const parsed = Number(record[key]);
        requireValue(Number.isInteger(parsed) && parsed >= -2147483648 && parsed <= 2147483647, 'WorkflowReadInteger', key);
        record[key] = parsed;
    };
    for (const key of ['AppID', 'Status', 'WorkflowType'])
        integer(result, key);
    if (result.NoRule !== undefined) {
        const rule = object(result.NoRule, 'NoRule');
        for (const key of ['StartIndex', 'CustomLength', 'AutoIncrement'])
            integer(rule, key);
    }
    // Permission identities and every other Int64 stay strings. Permission changes are outside this mapping.
    validateApprovalComponentCarrier(result, schema);
    for (const key of ['Name', 'Key', 'ProcModelID', 'DefResource', 'Deployed'])
        requireValue(Object.hasOwn(result, key), 'IncompleteWorkflowCarrier', key);
    requireValue(typeof result.Name === 'string' && result.Name.length > 0, 'WorkflowCarrierNameMissing', 'Name');
    return deepFreeze(result);
}
/** Read Deployed is state; write Deployed is a command. A rename always requests save-only.
 * Retain the original read baseline separately, including its published version and null defaults. */
export function prepareApprovalComponentRename(baseline, name, schema) {
    requireValue(typeof name === 'string' && name.trim().length > 0, 'WorkflowCarrierNameMissing', 'Name');
    const normalized = normalizeApprovalComponentRead(baseline, schema);
    const detail = { ...structuredClone(normalized), Name: name, Deployed: false };
    validateApprovalComponentCarrier(detail, schema);
    return deepFreeze({ kind: 'ApprovalSaveOnlyRename', baseline: structuredClone(baseline), detail,
        publicationCommand: 'SaveOnly', formalIdentity: null, nativeSubmit: false });
}
export function renameApprovalComponentCarrier(baseline, name, schema) {
    return prepareApprovalComponentRename(baseline, name, schema).detail;
}
