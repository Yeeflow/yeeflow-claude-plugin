import { isBuilderWhitespace } from '../contracts/text.js';
import { AkAgentInitializationError, initializeCompleteAkAgentListBindings, requiredCompleteAkAgentSourceId, validateCompleteAkAgentSourceIdentity } from '../core/index.js';
import { isAkAgentSourceException, isExpectedAkAgentSourceServiceFailure } from './ak-agent-workflow-source.js';
/** Legacy Provider compatibility entry, retaining identity/abort guards.
 * Full Source behavior uses initializeCompleteNativeAkAgentListSource with complete Native Settings.
 */
export async function initializeCompleteAkAgentListSource(input, subType, context) {
    function invalid(message) { throw new AkAgentInitializationError('agent_component_source_binding_invalid', message); }
    try {
        const settings = structuredClone(input), data = settings.get('Data');
        if (!(data instanceof Map))
            invalid('List tools require Settings.Data from the selected list.');
        const id = requiredCompleteAkAgentSourceId(data, 'List tool');
        const service = context.service, read = service?.getDataListMetadata, log = context.onUnexpectedFailure, signal = context.signal;
        if (!service)
            invalid('The host must provide selected-list metadata before configuring list tools.');
        const unchanged = () => {
            signal?.throwIfAborted();
            if (context.service !== service || service.getDataListMetadata !== read || context.onUnexpectedFailure !== log)
                throw new Error('Selected-list metadata service changed during invocation.');
        };
        unchanged();
        let metadata;
        try {
            metadata = await read.call(service, id, signal);
        }
        catch (error) {
            signal?.throwIfAborted();
            if (isAkAgentSourceException(error, 'OutOfMemoryException'))
                throw error;
            if (!isExpectedAkAgentSourceServiceFailure(error))
                log(error, 'ReadSelectedListMetadata', id);
            invalid('Selected-list metadata could not be loaded.');
        }
        unchanged();
        if (!metadata || metadata.ListId !== id)
            invalid(`Selected list '${id}' was not found or is not accessible.`);
        if (metadata.AppId < 0 || metadata.ListSetId == null || isBuilderWhitespace(metadata.ListSetId))
            invalid('Selected-list metadata does not contain a valid application scope.');
        validateCompleteAkAgentSourceIdentity(data, { appId: metadata.AppId, listSetId: metadata.ListSetId }, 'List tool');
        data.set('AppID', { number: String(metadata.AppId) });
        data.set('ListSetID', metadata.ListSetId);
        if (subType !== 3 && metadata.ReadOnly)
            invalid('Add, Edit and Delete Item require a writable selected list.');
        const result = initializeCompleteAkAgentListBindings(settings, metadata, subType);
        unchanged();
        return result;
    }
    catch (error) {
        // Source only maps InvalidOperation/NotSupported from List initialization to this component error.
        // Native JSON/argument errors and unexpected metadata/transport failures retain their outer Handler category.
        if (error instanceof AkAgentInitializationError && error.code === 'agent_definition_invalid')
            throw new AkAgentInitializationError('agent_component_source_binding_invalid', error.message);
        throw error;
    }
}
