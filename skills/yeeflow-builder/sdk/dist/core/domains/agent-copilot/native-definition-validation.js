import { nativeAgentJsonTypes } from '../../agent-json.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { nativeJsonNodeDeepEquals } from '../../native-json-node.js';
import { serializeNativeJson, resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { sameCompleteNativeAkAgentElements, nativeAkAgentNullReference } from './native-validation-json.js';
import { isAkAgentComponentKind, isAkAgentToolSubtype } from './component-kinds.js';
export class NativeAkAgentDefinitionError extends Error {
    path;
    detail;
    exceptionType = 'InvalidDataException';
    constructor(path, detail) {
        super(`${path}: ${detail}`);
        this.path = path;
        this.detail = detail;
    }
}
function requireValue(valid, path, message) { if (!valid)
    throw new NativeAkAgentDefinitionError(path, message); }
const nonempty = (value) => value !== null && !isBuilderWhitespace(value);
const variableTypes = ['text', 'number', 'boolean', 'date', 'img', 'file', 'richtext'];
const textType = { kind: 'string' }, intType = { kind: 'int32' }, strings = { kind: 'array', element: textType };
const variablesType = { kind: 'array', element: nativeAgentJsonTypes.AkAgentDraftVariable };
/** The exact typed SerializeToNode/DeepEquals boundary, including full extension data and original serializer failures. */
export function sameCompleteNativeAkAgentTypedValue(before, after, type) {
    const node = (value) => new NativeJsonElement(serializeNativeJson(value, type, 'context'), { maxDepth: resolveNativeJsonSerializerPolicy('context').maxDepth });
    return nativeJsonNodeDeepEquals(node(before), node(after));
}
const changed = (before, after, type) => !sameCompleteNativeAkAgentTypedValue(before, after, type);
const textChanged = (before, after) => changed(before, after, textType);
const elementsChanged = (before, after) => !sameCompleteNativeAkAgentElements(before, after);
const attributes = (attr, path) => requireValue(attr === null || attr.valueKind === 'Object', path, 'must be an object when supplied.');
function variables(values, path) {
    requireValue(values !== null, path, 'must be an array.');
    const ids = new Set();
    for (const value of values) {
        requireValue(value !== null, path, 'must contain variable objects.');
        requireValue(nonempty(value.Id) && !ids.has(value.Id), path + '/id', 'must be non-empty and unique.');
        ids.add(value.Id);
        requireValue(variableTypes.includes(value.Type), path + '/type', 'is unsupported.');
        requireValue(value.Description !== null, path + '/description', 'must be a string.');
    }
}
function variableUpdates(baseline, values, path) {
    requireValue(values !== null, path, 'must be an array.');
    for (const value of values) {
        requireValue(value !== null, path, 'must contain variable objects.');
        const original = baseline?.find(item => item !== null && item.Id === value.Id);
        requireValue(values.filter(item => (item?.Id ?? null) === value.Id).length <= Math.max(1, baseline?.filter(item => (item?.Id ?? null) === value.Id).length ?? 0), path + '/id', 'must not introduce duplicate identities.');
        if (!original) {
            variables([value], path);
            continue;
        }
        if (textChanged(original.Type, value.Type))
            requireValue(variableTypes.includes(value.Type), path + '/type', 'is unsupported.');
        if (textChanged(original.Description, value.Description))
            requireValue(value.Description !== null, path + '/description', 'must be a string.');
    }
}
function skills(draft, copilot) {
    requireValue(draft.Skills !== null && draft.Skills.every(skill => skill === 'image' || copilot && skill === 'canvas') && new Set(draft.Skills).size === draft.Skills.length, '/Draft/Skills', 'must contain unique supported skills.');
}
export function validateCompleteNativeAkAgentModel(model) {
    requireValue(model !== null, '/Draft/Model', 'is required.');
    requireValue(nonempty(model.Id) && model.Type !== null && model.ConnectionId !== null, '/Draft/Model', 'must contain string settings.');
    if (model.Type === 'connection') {
        requireValue(nonempty(model.ConnectionId), '/Draft/Model/ConnectionId', 'is required for a connection model.');
        requireValue(model.Reasoning === null, '/Draft/Model/Reasoning', 'must be omitted for a connection model.');
    }
    else {
        requireValue(model.ConnectionId === '', '/Draft/Model/ConnectionId', 'must be empty for a platform or default model.');
        requireValue(model.Type !== '' || model.Id === 'default', '/Draft/Model/Id', 'must be default when Type is empty.');
    }
}
/** Complete original Native DTO definition validator; no ordinary JSON projection occurs. */
export function validateCompleteNativeAkAgentDefinition(value, copilot, baseline = null) {
    if (value === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'value')");
    if (baseline !== null) {
        validateUpdate(value, baseline, copilot);
        return;
    }
    requireValue(value.ID > 0n, '/ID', 'must be positive.');
    requireValue(nonempty(value.Name), '/Name', 'is required.');
    requireValue(value.Description !== null, '/Description', 'must be a string.');
    requireValue([0, 1].includes(value.Type) && (!copilot || value.Type === 1), '/Type', 'does not match the Agent/Copilot entry.');
    requireValue([0, 1].includes(value.Status), '/Status', 'must be 0 or 1.');
    requireValue(value.Settings.valueKind === 'Object', '/Settings', 'must be an object.');
    attributes(value.Attr, '/Attr');
    requireValue(value.IconUrl !== null, '/IconUrl', 'is required.');
    requireValue(nonempty(value.IconUrl.Icon) && value.IconUrl.Background !== null && value.IconUrl.Color !== null, '/IconUrl', 'must include i, b and c strings.');
    requireValue(value.Draft !== null, '/Draft', 'is required.');
    const draft = value.Draft;
    variables(draft.InputVariables, '/Draft/InputVariables');
    variables(draft.OutputVariables, '/Draft/OutputVariables');
    if (copilot) {
        requireValue(nonempty(draft.Instructions), '/Draft/Instructions', 'is required.');
        requireValue(draft.Prompt === null && draft.InputVariables.length === 0 && draft.OutputVariables.length === 0, '/Draft', 'Copilot requires a null Prompt and empty InputVariables/OutputVariables.');
        requireValue(draft.Suggestions !== null && draft.Suggestions.every(item => item !== null), '/Draft/Suggestions', 'must be an array of strings.');
    }
    else
        requireValue(nonempty(draft.Prompt), '/Draft/Prompt', 'is required.');
    validateCompleteNativeAkAgentModel(draft.Model);
    skills(draft, copilot);
    requireValue(value.Components !== null, '/Components', 'must be an array.');
    const ids = new Set(), sources = new Set();
    for (const component of value.Components) {
        requireValue(component !== null, '/Components', 'must contain component objects.');
        requireValue(component.ID > 0n && !ids.has(component.ID), '/Components/ID', 'must be positive and unique.');
        ids.add(component.ID);
        requireValue([1, 2].includes(component.Type), '/Components/Type', 'must be 1 or 2.');
        requireValue([1, 2].includes(component.NameDescType), '/Components/NameDescType', 'must be 1 or 2.');
        if (component.Type === 1) {
            requireValue(component.SubType === 0, '/Components/SubType', 'Knowledge requires SubType 0.');
            requireValue(component.Source !== null, '/Components/Source', 'Knowledge requires a source string.');
            requireValue(!sources.has(component.Source), '/Components/Source', 'Knowledge sources must be unique.');
            sources.add(component.Source);
        }
        else {
            requireValue(isAkAgentToolSubtype(component.SubType), '/Components/SubType', 'Tool requires SubType 1 through 11.');
            requireValue(component.NameDescType === 1, '/Components/NameDescType', 'Tool requires NameDescType 1.');
        }
        requireValue(nonempty(component.Name) && component.Description !== null, '/Components/Name', 'must include Name and Description strings.');
        requireValue([0, 1].includes(component.Status), '/Components/Status', 'must be 0 or 1.');
        attributes(component.Attr, '/Components/Attr');
        requireValue(component.Settings.valueKind === 'Object', '/Components/Settings', 'must be an object.');
    }
}
function validateUpdate(value, baseline, copilot) {
    requireValue(value.ID > 0n && value.ID === baseline.ID && value.Type === baseline.Type && value.IsPublished === baseline.IsPublished && (!copilot || value.Type === 1), '/ID', 'preserve the existing identity, type and publication state.');
    if (textChanged(baseline.Name, value.Name))
        requireValue(nonempty(value.Name), '/Name', 'must be non-empty.');
    if (textChanged(baseline.Description, value.Description))
        requireValue(value.Description !== null, '/Description', 'must be a string.');
    if (changed(baseline.Status, value.Status, intType))
        requireValue([0, 1].includes(value.Status), '/Status', 'must be 0 or 1.');
    if (elementsChanged(baseline.Settings, value.Settings))
        requireValue(value.Settings.valueKind === 'Object', '/Settings', 'must be an object.');
    if (elementsChanged(baseline.Attr, value.Attr))
        attributes(value.Attr, '/Attr');
    if (changed(baseline.IconUrl, value.IconUrl, nativeAgentJsonTypes.AkAgentIconDefinition)) {
        requireValue(value.IconUrl !== null, '/IconUrl', 'must be an object.');
        if (textChanged(baseline.IconUrl?.Icon ?? null, value.IconUrl.Icon))
            requireValue(nonempty(value.IconUrl.Icon), '/IconUrl/i', 'must be non-empty.');
        if (textChanged(baseline.IconUrl?.Background ?? null, value.IconUrl.Background))
            requireValue(value.IconUrl.Background !== null, '/IconUrl/b', 'must be a string.');
        if (textChanged(baseline.IconUrl?.Color ?? null, value.IconUrl.Color))
            requireValue(value.IconUrl.Color !== null, '/IconUrl/c', 'must be a string.');
    }
    if (changed(baseline.Draft, value.Draft, nativeAgentJsonTypes.AkAgentDraftDefinition)) {
        requireValue(value.Draft !== null, '/Draft', 'must be an object.');
        const draft = value.Draft, old = baseline.Draft;
        if (textChanged(old?.Prompt ?? null, draft.Prompt))
            requireValue(copilot ? draft.Prompt === null : nonempty(draft.Prompt), '/Draft/Prompt', 'does not match the Agent kind.');
        if (copilot && textChanged(old?.Instructions ?? null, draft.Instructions))
            requireValue(nonempty(draft.Instructions), '/Draft/Instructions', 'must be non-empty.');
        if (changed(old?.Suggestions ?? null, draft.Suggestions, strings))
            requireValue(draft.Suggestions !== null && draft.Suggestions.every(item => item !== null), '/Draft/Suggestions', 'must be an array of strings.');
        for (const direction of ['InputVariables', 'OutputVariables'])
            if (changed(old?.[direction] ?? null, draft[direction], variablesType)) {
                variableUpdates(old?.[direction] ?? null, draft[direction], '/Draft/' + direction);
                requireValue(!copilot || draft[direction].length === 0, '/Draft/' + direction, 'Copilot has no variables.');
            }
        if (changed(old?.Model ?? null, draft.Model, nativeAgentJsonTypes.AkAgentModelDefinition)) {
            requireValue(draft.Model !== null, '/Draft/Model', 'must be an object.');
            const original = old?.Model;
            if (!original || textChanged(original.Id, draft.Model.Id) || textChanged(original.Type, draft.Model.Type) || textChanged(original.ConnectionId, draft.Model.ConnectionId))
                validateCompleteNativeAkAgentModel(draft.Model);
            if (draft.Model.Temperature !== null && changed(original?.Temperature ?? null, draft.Model.Temperature, { kind: 'double', nullable: true }))
                requireValue(Number.isFinite(draft.Model.Temperature) && draft.Model.Temperature >= 0 && draft.Model.Temperature <= 2, '/Draft/Model/Temperature', 'must be between 0 and 2.');
        }
        if (changed(old?.Skills ?? null, draft.Skills, strings))
            skills(draft, copilot);
    }
    if (value.Components === null) {
        requireValue(baseline.Components === null, '/Components', 'must be an array when changed.');
        return;
    }
    const ids = new Set();
    for (const component of value.Components) {
        requireValue(component !== null && component.ID > 0n && !ids.has(component.ID), '/Components/ID', 'must be positive and unique.');
        ids.add(component.ID);
        const original = baseline.Components?.find(item => { if (item === null)
            nativeAkAgentNullReference(); return item.ID === component.ID; });
        if (!original) {
            requireValue(isAkAgentComponentKind(component.Type, component.SubType), '/Components/Type', 'invalid component kind.');
            requireValue([1, 2].includes(component.NameDescType) && (component.Type !== 2 || component.NameDescType === 1), '/Components/NameDescType', 'invalid component naming mode.');
        }
        else
            requireValue(component.Type === original.Type && component.SubType === original.SubType && component.Source === original.Source && component.Published === original.Published, '/Components/ID', 'preserve the existing component identity and publication state.');
        if (original && changed(original.NameDescType, component.NameDescType, intType))
            requireValue([1, 2].includes(component.NameDescType) && (component.Type !== 2 || component.NameDescType === 1), '/Components/NameDescType', 'invalid component naming mode.');
        if (!original || textChanged(original.Name, component.Name))
            requireValue(nonempty(component.Name), '/Components/Name', 'must be non-empty.');
        if (!original || textChanged(original.Description, component.Description))
            requireValue(component.Description !== null, '/Components/Description', 'must be a string.');
        if (!original || changed(original.Status, component.Status, intType))
            requireValue([0, 1].includes(component.Status), '/Components/Status', 'must be 0 or 1.');
        if (!original || elementsChanged(original.Settings, component.Settings))
            requireValue(component.Settings.valueKind === 'Object', '/Components/Settings', 'must be an object.');
        if (!original || elementsChanged(original.Attr, component.Attr))
            attributes(component.Attr, '/Components/Attr');
        if (component.Type === 1 && !original)
            requireValue(nonempty(component.Source) && value.Components.filter(item => { if (item === null)
                nativeAkAgentNullReference(); return item.Type === 1 && item.Source === component.Source; }).length === 1, '/Components/Source', 'Knowledge requires a unique source.');
    }
}
