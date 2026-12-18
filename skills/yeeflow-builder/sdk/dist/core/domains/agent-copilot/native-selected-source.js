import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject } from '../../native-json-node.js';
import { tryGetNativeJsonNodeInt32 } from '../../native-json-node-int32.js';
import { getRequiredApplicationScope, NativeApplicationScopeValidationError } from '../../native-application-scope.js';
import { serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { AkAgentInitializationError } from './initialization.js';
import { requiredCompleteNativeAkAgentSourceId, readCompleteNativeAkAgentSourceString, validateCompleteNativeAkAgentSourceIdentity, readCompleteNativeSelectedAkAgentVariables, buildCompleteNativeRunAgentInputs, validateCompleteNativeAkAgentSourceVariables } from './component-sources.js';
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
const text = (value) => new NativeJsonElement(serializeProviderJsonNode(value));
const array = (value) => Array.isArray(value) ? value
    : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : [];
export function prepareCompleteNativeAkAgentSelectedSource(input) {
    const settings = new Map([...input].map(([key, value]) => [key, cloneNativeJsonNode(value)]));
    const data = nativeNodeObject(settings.get('Data') ?? null);
    if (!data)
        invalid('Run Agent requires Settings.Data from the selected Agent.');
    settings.set('Data', data);
    return { settings, data, id: requiredCompleteNativeAkAgentSourceId(data, 'Run Agent') };
}
/** Runtime checks required service presence before the original CurrentCulture requested-scope read. */
export function readCompleteNativeRequestedAgentScope(data, culture) {
    return { appId: tryGetNativeJsonNodeInt32(data, 'AppID', culture), listSetId: readCompleteNativeAkAgentSourceString(data, 'ListSetID') };
}
export function completeNativeAkAgentSelectedSourceBindings(prepared, source, requested, runContext) {
    const { settings, data, id } = prepared;
    if (source === null || source.ID.toString() !== id)
        invalid(`Selected Agent '${id}' was not found or is not accessible.`);
    let current;
    try {
        current = getRequiredApplicationScope(runContext);
    }
    catch (error) {
        if (error instanceof NativeApplicationScopeValidationError)
            current = null;
        else
            throw error;
    }
    const appId = source.AppId ?? requested.appId ?? current?.AppId, listSetId = source.ListSetId ?? requested.listSetId ?? current?.ListSetId;
    if (appId != null)
        data.set('AppID', new NativeJsonElement(String(appId)));
    if (listSetId != null)
        data.set('ListSetID', text(listSetId));
    validateCompleteNativeAkAgentSourceIdentity(data, { appId: source.AppId, listSetId: source.ListSetId }, 'Run Agent');
    let inputs = readCompleteNativeSelectedAkAgentVariables(source, 'InputVariables');
    const outputs = readCompleteNativeSelectedAkAgentVariables(source, 'OutputVariables'), requestedInputs = array(settings.get('Inputs'));
    if (!inputs.length) {
        inputs = [{ id: 'usermessage', type: 'text', description: 'User message' }];
        if (!requestedInputs.length)
            requestedInputs.push(new Map([['Id', text('usermessage')], ['Name', text('User message')]]));
    }
    settings.set('Inputs', buildCompleteNativeRunAgentInputs(requestedInputs, inputs));
    settings.set('Outputs', validateCompleteNativeAkAgentSourceVariables(array(settings.get('Outputs')), outputs, 'Run Agent Outputs'));
    return settings;
}
