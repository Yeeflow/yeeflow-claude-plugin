import { isBuilderWhitespace } from '../../../contracts/text.js';
import { serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject } from '../../native-json-node.js';
import { AkAgentInitializationError } from './initialization.js';
import { requiredCompleteNativeAkAgentSourceId, validateCompleteNativeAkAgentSourceIdentity, readCompleteNativeWorkflowBasicVariables, validateCompleteNativeAkAgentSourceVariables } from './component-sources.js';
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
export function prepareCompleteNativeAkAgentWorkflowSource(input) {
    const settings = new Map([...input].map(([key, value]) => [key, cloneNativeJsonNode(value)]));
    const data = nativeNodeObject(settings.get('Data') ?? null);
    if (!data)
        invalid('Start Workflow requires Settings.Data from the selected Workflow.');
    settings.set('Data', data);
    return { settings, data, key: requiredCompleteNativeAkAgentSourceId(data, 'Start Workflow') };
}
/** Workflow identity is checked before writing scope, unlike Run Agent's source-preferred correction. */
export function completeNativeAkAgentWorkflowSourceBindings(prepared, workflow) {
    const { settings, data, key } = prepared;
    if (workflow === null || workflow.Key !== key)
        invalid(`Selected Workflow '${key}' was not found or is not accessible.`);
    if (workflow.WorkflowType !== 2)
        invalid('Start Workflow only supports Approval Workflow type 2.');
    if (workflow.AppId <= 0 || workflow.ListSetId === null || isBuilderWhitespace(workflow.ListSetId))
        invalid('Selected Workflow metadata does not contain a valid AppID and ListSetID.');
    validateCompleteNativeAkAgentSourceIdentity(data, { appId: workflow.AppId, listSetId: workflow.ListSetId }, 'Start Workflow');
    data.set('AppID', new NativeJsonElement(String(workflow.AppId)));
    data.set('ListSetID', new NativeJsonElement(serializeProviderJsonNode(workflow.ListSetId)));
    const variables = readCompleteNativeWorkflowBasicVariables(workflow.Variables);
    for (const name of ['Inputs', 'Outputs']) {
        const value = settings.get(name), entries = Array.isArray(value) ? value
            : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : null;
        const bound = validateCompleteNativeAkAgentSourceVariables(entries ?? [], variables, `Start Workflow ${name}`);
        // Original fallback arrays are local; missing/null/wrong-kind settings properties remain unchanged.
        if (entries !== null)
            settings.set(name, bound);
    }
    return settings;
}
