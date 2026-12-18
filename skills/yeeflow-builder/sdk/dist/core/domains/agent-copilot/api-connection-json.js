import { serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { AkAgentInitializationError } from './initialization.js';
const config = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.ApiConnectionConfig', members: [
        { name: 'AuthorizationMode', type: { kind: 'string' } },
        { name: 'AllowedMethods', type: { kind: 'array', element: { kind: 'string' } }, defaultValue: [] },
    ],
};
const connection = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.CallApiConnectionDetails', members: [
        { name: 'Id', type: { kind: 'string' }, defaultValue: '' }, { name: 'Type', type: { kind: 'string' }, defaultValue: '' },
        { name: 'Scope', type: { kind: 'string' } }, { name: 'Status', type: { kind: 'string' } },
        { name: 'UserConnectionID', type: { kind: 'string' } }, { name: 'Config', type: config },
    ],
};
export function readNativeApiConnectionConfig(text, options = 'context') {
    return deserializeNativeJson(text, config, options);
}
export function writeNativeApiConnectionConfig(value, options = 'context') {
    return serializeNativeJson(value, config, options);
}
export function readNativeCallApiConnectionDetails(text, options = 'context') {
    return deserializeNativeJson(text, connection, options);
}
export function readNativeCallApiConnectionDetailsArray(text, options = 'context') {
    return deserializeNativeJson(text, { kind: 'array', element: connection }, options);
}
export function writeNativeCallApiConnectionDetails(value, options = 'context') {
    return serializeNativeJson(value, connection, options);
}
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
function positiveConnectionId(value) {
    if (value == null)
        return false;
    const digits = value.replace(/\0+$/, '');
    // NumberStyles.None accepts only ASCII digits plus trailing NUL compatibility; the common converter owns Int64 range.
    if (!digits.length || /[^0-9]/.test(digits))
        return false;
    try {
        return deserializeNativeJson(serializeProviderJsonNode(digits), { kind: 'int64', longString: true }) > 0n;
    }
    catch (error) {
        if (error instanceof NativeJsonSerializerError)
            return false;
        throw error;
    }
}
export function validateNativeApiConnectionConfig(value) {
    if (!value.AllowedMethods?.length || value.AllowedMethods.some(method => method == null || isBuilderWhitespace(method)))
        invalid('Selected Connection details must include Config.AllowedMethods.');
}
export function validateNativeCallApiConnectionDetails(value) {
    if (!positiveConnectionId(value.Id))
        invalid('ConnectionDetails.Id must be a positive connection ID.');
    if (value.Status == null || ordinalIgnoreCaseKey(value.Status) !== ordinalIgnoreCaseKey('Connected'))
        invalid('Selected connection requires a Connected ConnectionDetails.Status.');
    if (!['HTTPAPI', 'OAuth', 'OAUTH', 'OAuth2_0_API'].includes(value.Type ?? ''))
        invalid('Selected connection must be HTTPAPI or OAuth (Type 10 or 11).');
}
export function getValidatedNativeCallApiConnectionConfig(value) {
    validateNativeCallApiConnectionDetails(value);
    if (value.Config == null)
        invalid('Selected Connection details must include Config.AllowedMethods.');
    validateNativeApiConnectionConfig(value.Config);
    return value.Config;
}
