import { isBuilderWhitespace } from '../../../contracts/text.js';
import { validateAkAgentTemperature } from './artifact-validation.js';
export class AkAgentInitializationError extends Error {
    code;
    component;
    /** Handler naming diagnostics use a native Int64 JSON number, unlike artifact diagnostics' string IDs. */
    constructor(code, message, component) {
        super(message);
        this.code = code;
        this.component = component;
    }
}
const object = (value) => value != null && typeof value === 'object' && !Array.isArray(value);
const nonempty = (value) => typeof value === 'string' && !isBuilderWhitespace(value);
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
const stringValue = (value) => {
    if (value == null)
        return null;
    if (typeof value === 'object')
        invalid("The node must be of type 'JsonValue'.");
    if (typeof value !== 'string')
        throw new AkAgentInitializationError('agent_definition_invalid', `An element of type '${typeof value === 'number' ? 'Number' : value ? 'True' : 'False'}' cannot be converted to a 'System.String'.`);
    return value;
};
/** Exact PrepareModelPatch semantics; no model query, supported-provider table or nested Schema admission gate. */
export function prepareCompleteAkAgentInitializationPatch(value, baseline) {
    if (!object(value))
        invalid('definition must be an object.');
    const patch = structuredClone(value);
    if (Object.hasOwn(patch, 'resType') || Object.hasOwn(patch, 'messageToDisplay'))
        invalid('resType and messageToDisplay belong to Tool component Settings, not the Agent/Copilot definition root.');
    if (!object(patch.Draft) || !object(patch.Draft.Model))
        return patch;
    const model = patch.Draft.Model;
    if (Object.hasOwn(model, 'Temperature') && (typeof model.Temperature !== 'number' || !Number.isFinite(model.Temperature) || model.Temperature < 0 || model.Temperature > 2))
        invalid('/Draft/Model/Temperature: must be a number between 0 and 2.');
    if (baseline && !['Id', 'Type', 'ConnectionId'].some(key => Object.hasOwn(model, key)))
        return patch;
    if (stringValue(model.Id) === 'default' && !Object.hasOwn(model, 'Type'))
        model.Type = '';
    const type = Object.hasOwn(model, 'Type') ? stringValue(model.Type) : baseline?.Type ?? '';
    if (type === '' && Object.hasOwn(model, 'Type') && !Object.hasOwn(model, 'Id'))
        model.Id = 'default';
    const identityChanged = !baseline || Object.hasOwn(model, 'Id') && stringValue(model.Id) !== baseline.Id
        || Object.hasOwn(model, 'Type') && type !== baseline.Type
        || Object.hasOwn(model, 'ConnectionId') && stringValue(model.ConnectionId) !== baseline.ConnectionId;
    if (type === 'connection') {
        if ((baseline?.Type !== type || Object.hasOwn(model, 'ConnectionId') && stringValue(model.ConnectionId) !== baseline.ConnectionId) && !Object.hasOwn(model, 'Id'))
            invalid("/Draft/Model/Id: supply the selected connection's DefaultModel or a Models entry.");
        model.Reasoning = null;
    }
    else {
        if (type !== '' && type !== baseline?.Type && !Object.hasOwn(model, 'Id'))
            invalid('/Draft/Model/Id: supply the queried model when changing provider.');
        model.ConnectionId = '';
        if (identityChanged && !Object.hasOwn(model, 'Reasoning'))
            model.Reasoning = type === '' ? 'medium' : null;
    }
    return patch;
}
/** Run after native DTO deserialization and before any approval lookup or identity allocation. */
export function validateCompleteAkAgentCreationShape(input) {
    if (input.Draft == null || input.Draft.InputVariables == null || input.Draft.OutputVariables == null
        || input.Components == null || input.Components.some(component => component == null))
        invalid('Draft and variable arrays must not be null; Components must contain component objects.');
}
/** Trusted entry selection follows temperature approval, before component source reads. */
export function applyCompleteAkAgentCreationEntry(input, patch, entry) {
    const result = structuredClone(input);
    result.Type = (entry.creationType ?? input.Type);
    if (result.Type === 1 && !Object.hasOwn(patch, 'Status'))
        result.Status = 0;
    if (entry.copilot) {
        if (result.Type !== 1)
            throw new AkAgentInitializationError('copilot_type_invalid', 'Copilot requires Type 1.');
        if (result.Draft.Prompt != null || result.Draft.InputVariables.length !== 0 || result.Draft.OutputVariables.length !== 0)
            throw new AkAgentInitializationError('copilot_draft_invalid', 'Copilot uses Instructions; Prompt must be null and variables empty.');
        result.Draft.Suggestions ??= [];
    }
    return result;
}
/** Facts are resolved by Runtime from the original approved plan, never accepted from the definition patch. */
export function validateCompleteAkAgentTemperatureApproval(model, baseline, approval) {
    if (!model || (model.Temperature ?? null) === (baseline?.Temperature ?? null))
        return;
    if (approval.kind === 'NoFrame')
        invalid('Temperature changes require approved model metadata; resolve AllowTemperature during planning.');
    if (approval.kind === 'Unavailable')
        invalid('The approved model metadata is unavailable for this Agent execution.');
    if (approval.kind === 'WrongKind')
        invalid('Temperature metadata must belong to the approved Agent plan.');
    if (approval.kind === 'Approved') {
        try {
            validateAkAgentTemperature(model, baseline, { model: approval.model, allowTemperature: approval.allowTemperature === true });
        }
        catch (error) {
            if (error instanceof Error)
                invalid(error.message);
            throw error;
        }
    }
    else
        throw new Error('Agent temperature approval outcome is unavailable.');
}
/** Complete creation metadata for any Knowledge/Tool subtype; settings have already passed its real initializer. */
export function completeAkAgentCreatedComponent(component, settings, allocateId) {
    const description = component.Description ?? '';
    if (!nonempty(component.Name))
        throw new AkAgentInitializationError('agent_component_name_invalid', component.Type === 2 ? 'Tool components require a Name and Description.' : 'Custom Knowledge components require a Name and Description.', { componentId: { number: component.ID }, Type: component.Type });
    const nameDescType = component.Type === 2 ? 1 : component.NameDescType === 2 ? 2
        : component.NameDescType === 1 || nonempty(component.Name) && nonempty(description) ? 1 : 2;
    return { ...structuredClone(component), ID: allocateId(), Published: false, NameDescType: nameDescType, Description: description,
        Status: 1, Settings: structuredClone(settings) };
}
