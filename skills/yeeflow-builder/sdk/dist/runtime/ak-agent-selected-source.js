import { AkAgentInitializationError, buildCompleteRunAgentInputs, readCompleteSelectedAkAgentVariables, requiredCompleteAkAgentSourceId, validateCompleteAkAgentSourceIdentity, validateCompleteAkAgentSourceVariables } from '../core/index.js';
import { isAkAgentSourceException, isExpectedAkAgentSourceServiceFailure } from './ak-agent-workflow-source.js';
/** Legacy Provider compatibility entry, retaining its codec/identity/abort guards.
 * Full Source behavior and complete host metadata use initializeCompleteNativeAkAgentSelectedSource.
 */
export async function initializeCompleteAkAgentSelectedSource(input, context) {
    const settings = structuredClone(input), data = settings.get('Data');
    if (!(data instanceof Map))
        throw new AkAgentInitializationError('agent_definition_invalid', 'Run Agent requires Settings.Data from the selected Agent.');
    const id = requiredCompleteAkAgentSourceId(data, 'Run Agent');
    const service = context.service, read = service?.getAgent, log = context.onUnexpectedFailure, signal = context.signal;
    if (!service)
        throw new AkAgentInitializationError('agent_definition_invalid', 'The host must provide selected Agent variables before creating a Run Agent component.');
    const codec = context.codec, requestedScope = codec.readRequestedScope, currentScope = codec.tryReadCurrentApplicationScope;
    const sourceRunContext = context.runContext, runContext = structuredClone(sourceRunContext);
    const unchanged = () => {
        signal?.throwIfAborted();
        if (context.service !== service || service.getAgent !== read || context.onUnexpectedFailure !== log
            || context.codec !== codec || codec.readRequestedScope !== requestedScope || codec.tryReadCurrentApplicationScope !== currentScope
            || context.runContext !== sourceRunContext)
            throw new Error('Selected Agent source service changed during invocation.');
    };
    unchanged();
    const requested = structuredClone(requestedScope.call(codec, data));
    unchanged();
    let source;
    try {
        source = await read.call(service, id, signal);
    }
    catch (error) {
        signal?.throwIfAborted();
        if (isAkAgentSourceException(error, 'NotSupportedException'))
            throw new AkAgentInitializationError('agent_definition_invalid', 'The host does not expose selected Agent variables required to create a Run Agent component.');
        if (!isExpectedAkAgentSourceServiceFailure(error))
            log(error, 'ReadSelectedAgentVariables', id);
        throw new AkAgentInitializationError('agent_definition_invalid', 'Selected Agent variables could not be loaded.');
    }
    unchanged();
    source = structuredClone(source);
    if (!source || source.id !== id)
        throw new AkAgentInitializationError('agent_definition_invalid', `Selected Agent '${id}' was not found or is not accessible.`);
    const current = currentScope.call(codec, runContext);
    const appId = source.appId ?? requested.appId ?? current?.appId, listSetId = source.listSetId ?? requested.listSetId ?? current?.listSetId;
    if (appId != null)
        data.set('AppID', { number: String(appId) });
    if (listSetId != null)
        data.set('ListSetID', listSetId);
    // Source writes the actual scope first, correcting supplied scope when selected metadata provides it.
    validateCompleteAkAgentSourceIdentity(data, source, 'Run Agent');
    let inputs = readCompleteSelectedAkAgentVariables(source, 'InputVariables');
    const outputs = readCompleteSelectedAkAgentVariables(source, 'OutputVariables');
    const requestedInputs = Array.isArray(settings.get('Inputs')) ? settings.get('Inputs') : [];
    if (!inputs.length) {
        inputs = [{ id: 'usermessage', type: 'text', description: 'User message' }];
        if (!requestedInputs.length)
            requestedInputs.push(new Map([['Id', 'usermessage'], ['Name', 'User message']]));
    }
    settings.set('Inputs', buildCompleteRunAgentInputs(requestedInputs, inputs));
    settings.set('Outputs', validateCompleteAkAgentSourceVariables(Array.isArray(settings.get('Outputs'))
        ? settings.get('Outputs') : [], outputs, 'Run Agent Outputs'));
    unchanged();
    return settings;
}
