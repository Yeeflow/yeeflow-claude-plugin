import { withNativeAkAgentDefinition, writeNativeAkAgentDefinition } from '../../agent-json.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonParseError, NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeJsonSerializerError } from '../../native-json-serializer.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { prepareCompleteNativeAkAgentInitializationPatch, readCompleteNativeAkAgentDefinitionPatch } from './native-definition-editing.js';
import { initializeCompleteNativeAkAgentComponent, updateCompleteNativeAkAgentComponent, NativeAkAgentListComponentSettingsError } from './native-component-initialization.js';
import { validateCompleteNativeAkAgentArtifact, NativeAkAgentArtifactSchemaError } from './native-artifact-validation.js';
import { NativeAkAgentDefinitionError } from './native-definition-validation.js';
import { AkAgentInitializationError } from './initialization.js';
import { nativeAkAgentNullReference } from './native-validation-json.js';
const reject = (code, message) => ({ accepted: false, rejection: { code, message } });
function knowledgeNameDescType(component, name, description) {
    if (component.NameDescType === 2)
        return 2;
    return component.NameDescType === 1 || name !== null && !isBuilderWhitespace(name)
        && description !== null && !isBuilderWhitespace(description) ? 1 : 2;
}
/** Relays the original call's result and exceptions without changing the delegate's failure point. */
function* delegate(iterator) {
    let step = iterator.next();
    while (!step.done) {
        let reply;
        try {
            reply = yield step.value;
        }
        catch (error) {
            step = iterator.throw(error);
            continue;
        }
        step = iterator.next(reply);
    }
    return step.value;
}
/** Complete original Handler.ExecuteAsync and CommitDraftAsync business ordering.
 * Arguments are complete current definition/connection values from the original Context; requests bind the original
 * shared SDK operations. No local Context, plan store, serializer, default source or parent resource save is created.
 */
export function* executeCompleteNativeAkAgentDefinition(definition, baseline, currentConnections, copilot, creationType, nextTemplateId, sameConnections, exceptionIs, componentsPrepared = false, suppliedConnections = null, changedComponentId = null) {
    if (definition.valueKind !== 'Object')
        return reject('agent_definition_invalid', 'definition must be an object.');
    try {
        const patch = prepareCompleteNativeAkAgentInitializationPatch(definition, baseline?.Draft?.Model ?? null, componentsPrepared);
        let input = readCompleteNativeAkAgentDefinitionPatch(patch, baseline, copilot, componentsPrepared);
        if (input === null)
            return reject('agent_definition_invalid', 'definition must contain an AgentInfo object.');
        if (baseline === null && (input.Draft === null || input.Draft.InputVariables === null || input.Draft.OutputVariables === null
            || input.Components === null || input.Components.some(component => component === null)))
            return reject('agent_definition_invalid', 'Draft and variable arrays must not be null; Components must contain component objects.');
        yield { kind: 'ValidateTemperatureDraft', model: input.Draft?.Model ?? null, baseline: baseline?.Draft?.Model ?? null };
        input = withNativeAkAgentDefinition(input, { Type: baseline?.Type ?? creationType ?? input.Type });
        if (baseline === null && input.Type === 1 && !patch.has('Status'))
            input = withNativeAkAgentDefinition(input, { Status: 0 });
        if (baseline === null && copilot) {
            if (input.Type !== 1)
                return reject('copilot_type_invalid', 'Copilot requires Type 1.');
            if (input.Draft.Prompt !== null || input.Draft.InputVariables.length !== 0 || input.Draft.OutputVariables.length !== 0)
                return reject('copilot_draft_invalid', 'Copilot uses Instructions; Prompt must be null and variables empty.');
            input = withNativeAkAgentDefinition(input, { Draft: { ...input.Draft, Suggestions: input.Draft.Suggestions ?? [] } });
        }
        const metadataOnly = baseline !== null && !componentsPrepared;
        const needsConnections = suppliedConnections === null && !metadataOnly && (input.Components ?? []).some(component => {
            if (component === null)
                nativeAkAgentNullReference();
            return component.Type === 2 && [7, 9].includes(component.SubType);
        });
        const effectiveConnections = suppliedConnections ?? (needsConnections ? (yield { kind: 'ResolveConnections' }) : currentConnections);
        const agentId = baseline?.ID ?? (yield { kind: 'NextId' }), initialized = [];
        for (const component of input.Components ?? []) {
            if (component === null)
                nativeAkAgentNullReference();
            const isNew = baseline === null || component.ID === 0n;
            const previous = baseline?.Components?.find(item => { if (item === null)
                nativeAkAgentNullReference(); return item.ID === component.ID; });
            const refresh = componentsPrepared && changedComponentId === component.ID && !sameConnections(currentConnections, effectiveConnections);
            const settings = yield* delegate(previous ? updateCompleteNativeAkAgentComponent(component, previous, refresh)
                : initializeCompleteNativeAkAgentComponent(component, baseline?.Type ?? input.Type, nextTemplateId));
            const name = component.Name, description = isNew ? component.Description ?? '' : component.Description;
            const nameDescType = isNew ? component.Type === 2 ? 1 : knowledgeNameDescType(component, name, description) : component.NameDescType;
            if ((!previous || previous.Name !== name) && (name === null || isBuilderWhitespace(name))
                || (!previous || previous.Description !== description) && description === null)
                return { accepted: false, rejection: { code: 'agent_component_name_invalid', message: component.Type === 2
                            ? 'Tool components require a Name and Description.' : 'Custom Knowledge components require a Name and Description.', componentId: component.ID, Type: component.Type } };
            initialized.push({ ...component, ID: isNew ? (yield { kind: 'NextId' }) : component.ID, Published: isNew ? false : component.Published,
                NameDescType: nameDescType, Name: name, Description: description, Status: isNew ? 1 : component.Status, Settings: settings });
        }
        const result = withNativeAkAgentDefinition(input, { ID: agentId, Components: input.Components === null ? null : initialized }, { clearOriginal: baseline === null });
        let invalid;
        try {
            const validationBaseline = (yield { kind: 'ResolveValidationBaseline' });
            const iterator = validateCompleteNativeAkAgentArtifact(result, copilot, validationBaseline);
            let step = iterator.next();
            while (!step.done) {
                let reply;
                try {
                    reply = yield step.value;
                }
                catch (error) {
                    step = iterator.throw(error);
                    continue;
                }
                step = iterator.next(reply);
            }
            invalid = step.value;
        }
        catch (error) {
            if (error instanceof NativeAkAgentDefinitionError || error instanceof NativeAkAgentArtifactSchemaError || error instanceof NativeJsonParseError
                || error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException' || exceptionIs(error, 'InvalidDataException') || exceptionIs(error, 'JsonException'))
                return reject('agent_definition_invalid', error.message);
            throw error;
        }
        if (invalid !== null)
            return { accepted: false, rejection: invalid };
        const resultJson = new NativeJsonElement(writeNativeAkAgentDefinition(result), { maxDepth: 224 });
        yield { kind: 'UpdateAgentState', definition: result, connections: effectiveConnections };
        return { accepted: true, message: baseline === null ? 'AgentInfo definition was generated and validated.' : 'AgentInfo definition was modified and validated.', definition: resultJson };
    }
    catch (error) {
        if (error instanceof NativeAkAgentListComponentSettingsError)
            return reject('agent_component_source_binding_invalid', error.message);
        if (error instanceof AkAgentInitializationError)
            return reject(error.code, error.message);
        if (error instanceof NativeJsonParseError || error instanceof NativeJsonSerializerError
            || error instanceof NativeAkAgentDefinitionError || error instanceof NativeAkAgentArtifactSchemaError
            || error instanceof NativeJsonValueError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', 'InvalidOperationException', 'ObjectDisposedException'].includes(error.exceptionType)
            || ['JsonException', 'ArgumentException', 'InvalidOperationException', 'InvalidDataException', 'NotSupportedException', 'AIBuilderValidationException'].some(family => exceptionIs(error, family)))
            return reject('agent_definition_invalid', error.message);
        throw error;
    }
}
