import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, nativeJsonNodeDeepEquals, nativeJsonNodeToString } from '../../native-json-node.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { AkAgentInitializationError } from './initialization.js';
import { prepareCompleteNativeAkAgentComponentSettings, serializeCompleteNativeAkAgentComponentSettings } from './native-component-settings.js';
import { applyCompleteNativeAkAgentComponentDefaults, finishCompleteNativeAkAgentComponentSettings } from './component-defaults.js';
import { initializeCompleteNativeAkAgentAccessAppResources } from './native-access-resources.js';
import { initializeCompleteNativeAkAgentDocumentSettings } from './document-settings.js';
import { initializeCompleteNativeAkAgentRestOperations } from './native-rest-operations.js';
const object = (node) => nativeNodeObject(node ?? null);
const clone = (settings) => cloneNativeJsonNode(settings);
const nil = (node) => node == null || node instanceof NativeJsonElement && node.valueKind === 'Null';
export class NativeAkAgentListComponentSettingsError extends AkAgentInitializationError {
    exceptionType = 'ListComponentSettingsException';
    constructor(message) { super('agent_component_source_binding_invalid', message); }
}
/** Complete original InitializeComponentSettingsAsync scheduling for Knowledge and all eleven Tool subtypes.
 * Source and platform calls suspend at their original positions. The caller binds the existing Native runtimes
 * and real platform producers; this algorithm owns no host context, approval state or persistence.
 */
export function* initializeCompleteNativeAkAgentComponent(component, agentType, nextTemplateId) {
    const prepared = prepareCompleteNativeAkAgentComponentSettings(component);
    if (component.Type !== 2)
        return prepared;
    let settings = object(prepared);
    if (component.SubType === 1)
        settings = (yield { kind: 'RunAgent', settings });
    else if (component.SubType === 2)
        settings = (yield { kind: 'Workflow', settings });
    settings = applyCompleteNativeAkAgentComponentDefaults(settings, component.SubType);
    if ([3, 4, 5, 6].includes(component.SubType)) {
        try {
            settings = (yield { kind: 'List', settings, subType: component.SubType });
        }
        catch (error) {
            if (error instanceof AkAgentInitializationError || error instanceof NativeJsonValueError && error.exceptionType === 'InvalidOperationException')
                throw new NativeAkAgentListComponentSettingsError(error.message);
            throw error;
        }
    }
    switch (component.SubType) {
        case 7:
            settings = (yield { kind: 'CallApi', settings, baseline: null, refreshConnections: false });
            break;
        case 8:
            if (nil(settings.get('credentialstype')))
                settings.set('credentialstype', new NativeJsonElement('"1"'));
            yield* initializeCompleteNativeAkAgentRestOperations(settings);
            break;
        case 9:
            if (nil(settings.get('Connections')))
                settings.set('Connections', []);
            settings = (yield { kind: 'Service', settings, baseline: null, refreshConnections: false });
            break;
        case 10:
            settings = initializeCompleteNativeAkAgentAccessAppResources(settings);
            break;
        case 11:
            settings = initializeCompleteNativeAkAgentDocumentSettings(settings, nextTemplateId);
            break;
    }
    return serializeCompleteNativeAkAgentComponentSettings(finishCompleteNativeAkAgentComponentSettings(settings, agentType));
}
/** Original UpdateComponentSettingsAsync: normalize only dependencies of changed fields, without creation defaults. */
export function* updateCompleteNativeAkAgentComponent(component, previous, refreshConnections) {
    if (component.Type !== 2 || component.Settings.valueKind !== 'Object')
        return component.Settings;
    let settings = object(new NativeJsonElement(component.Settings.getRawText()));
    const original = previous.Settings.valueKind === 'Object' ? object(new NativeJsonElement(previous.Settings.getRawText())) : new Map();
    const changed = (...keys) => keys.some(key => !nativeJsonNodeDeepEquals(original.get(key) ?? null, settings.get(key) ?? null));
    if (component.SubType >= 1 && component.SubType <= 6 && changed('Inputs', 'Outputs')) {
        let bindings = clone(settings);
        if (!changed('Inputs'))
            bindings.delete('Inputs');
        if (!changed('Outputs'))
            bindings.delete('Outputs');
        if (component.SubType === 1)
            bindings = (yield { kind: 'RunAgent', settings: bindings });
        else if (component.SubType === 2)
            bindings = (yield { kind: 'Workflow', settings: bindings });
        else if (changed('Inputs')) {
            try {
                bindings = (yield { kind: 'List', settings: bindings, subType: component.SubType });
            }
            catch (error) {
                if (error instanceof AkAgentInitializationError)
                    throw new NativeJsonValueError('InvalidOperationException', error.message);
                throw error;
            }
        }
        for (const key of ['Inputs', 'Outputs'])
            if (changed(key) && bindings.has(key))
                settings.set(key, cloneNativeJsonNode(bindings.get(key)));
    }
    if (component.SubType === 7 && (refreshConnections || changed('method', 'address', 'Inputs', 'credentialstype', 'contentType', 'body')))
        settings = (yield { kind: 'CallApi', settings, baseline: original, refreshConnections });
    if (component.SubType === 9 && (refreshConnections || changed('Inputs', 'Outputs', 'Connections')))
        settings = (yield { kind: 'Service', settings, baseline: original, refreshConnections });
    if (component.SubType === 8 && changed('schema'))
        yield* initializeCompleteNativeAkAgentRestOperations(settings);
    if (component.SubType === 10 && changed('resources')) {
        const normalized = initializeCompleteNativeAkAgentAccessAppResources(clone(settings)), resources = object(settings.get('resources'));
        if (resources) {
            const oldResources = object(original.get('resources')), normalizedResources = object(normalized.get('resources'));
            for (const [key, value] of resources)
                if (!nativeJsonNodeDeepEquals(oldResources?.get(key) ?? null, value))
                    resources.set(key, cloneNativeJsonNode(normalizedResources?.get(key) ?? null));
            settings.set('resources', resources);
        }
    }
    if (changed('runType') && nativeJsonNodeToString(settings.get('runType')) === '2')
        settings.delete('Outputs');
    if (changed('resType', 'messageToDisplay') && ['1', '2'].includes(nativeJsonNodeToString(settings.get('resType')) ?? ''))
        settings.delete('messageToDisplay');
    return serializeCompleteNativeAkAgentComponentSettings(settings);
}
