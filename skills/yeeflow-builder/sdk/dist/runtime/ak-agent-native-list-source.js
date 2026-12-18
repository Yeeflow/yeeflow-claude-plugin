import { AkAgentInitializationError, NativeJsonElement, cloneNativeJsonNode, nativeNodeObject, requiredCompleteNativeAkAgentSourceId, validateCompleteNativeAkAgentSourceIdentity, initializeCompleteNativeAkAgentListBindings } from '../core/index.js';
import { serializeProviderJsonNode } from '../contracts/provider-json.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { isAkAgentSourceException, isExpectedAkAgentSourceServiceFailure } from './ak-agent-workflow-source.js';
/** Full selected metadata, original source read/cancellation order and all four deterministic List bindings. */
export async function initializeCompleteNativeAkAgentListSource(input, subType, context) {
    function invalid(message) { throw new AkAgentInitializationError('agent_component_source_binding_invalid', message); }
    const settings = new Map([...input].map(([key, value]) => [key, cloneNativeJsonNode(value)])), data = nativeNodeObject(settings.get('Data') ?? null);
    if (!data)
        invalid('List tools require Settings.Data from the selected list.');
    settings.set('Data', data);
    let id;
    try {
        id = requiredCompleteNativeAkAgentSourceId(data, 'List tool');
    }
    catch (error) {
        if (error instanceof AkAgentInitializationError)
            invalid(error.message);
        throw error;
    }
    const { service, signal, onUnexpectedFailure: log } = context;
    if (service === null)
        invalid('The host must provide selected-list metadata before configuring list tools.');
    let metadata;
    try {
        metadata = await service.getDataListMetadata(id, signal);
    }
    catch (error) {
        if (isAkAgentSourceException(error, 'OperationCanceledException') && signal?.aborted
            || isAkAgentSourceException(error, 'OutOfMemoryException')
            || error instanceof DOMException && error.name === 'AbortError' && signal?.aborted)
            throw error;
        if (!isExpectedAkAgentSourceServiceFailure(error))
            log(error, 'ReadSelectedListMetadata', id);
        invalid('Selected-list metadata could not be loaded.');
    }
    if (metadata === null || metadata.ListId !== id)
        invalid(`Selected list '${id}' was not found or is not accessible.`);
    if (metadata.AppId < 0 || metadata.ListSetId === null || isBuilderWhitespace(metadata.ListSetId))
        invalid('Selected-list metadata does not contain a valid application scope.');
    try {
        validateCompleteNativeAkAgentSourceIdentity(data, { appId: metadata.AppId, listSetId: metadata.ListSetId }, 'List tool');
    }
    catch (error) {
        if (error instanceof AkAgentInitializationError)
            invalid(error.message);
        throw error;
    }
    data.set('AppID', new NativeJsonElement(String(metadata.AppId)));
    data.set('ListSetID', new NativeJsonElement(serializeProviderJsonNode(metadata.ListSetId)));
    if (subType !== 3 && metadata.ReadOnly)
        invalid('Add, Edit and Delete Item require a writable selected list.');
    return initializeCompleteNativeAkAgentListBindings(settings, metadata, subType);
}
