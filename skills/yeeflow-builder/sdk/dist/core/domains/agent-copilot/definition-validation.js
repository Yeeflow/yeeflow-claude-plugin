import { isBuilderWhitespace } from '../../../contracts/text.js';
import { canonicalJson } from '../../../contracts/values.js';
import { isAkAgentComponentKind, isAkAgentToolSubtype } from './component-kinds.js';
export class AkAgentDefinitionError extends Error {
    path;
    detail;
    constructor(path, detail) {
        super(`${path}: ${detail}`);
        this.path = path;
        this.detail = detail;
    }
}
function assertDefinition(valid, path, detail) { if (!valid)
    throw new AkAgentDefinitionError(path, detail); }
const nonempty = (v) => typeof v === 'string' && !isBuilderWhitespace(v);
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const positive = (v) => typeof v === 'string' && /^\d+$/.test(v) && BigInt(v) > 0 && BigInt(v) <= 9223372036854775807n;
const sameId = (a, b) => positive(a) && positive(b) && BigInt(a) === BigInt(b);
export const sameAkAgentValue = (a, b) => a === b || a !== undefined && b !== undefined && canonicalJson(a) === canonicalJson(b);
const changed = (a, b) => !sameAkAgentValue(a, b);
const types = ['text', 'number', 'boolean', 'date', 'img', 'file', 'richtext'];
function attributes(v, path) { assertDefinition(v == null || isObject(v), path, 'must be an object when supplied.'); }
export function validateCompleteAkAgentModel(model) {
    assertDefinition(model != null, '/Draft/Model', 'is required.');
    assertDefinition(nonempty(model.Id) && typeof model.Type === 'string' && typeof model.ConnectionId === 'string', '/Draft/Model', 'must contain string settings.');
    if (model.Type === 'connection') {
        assertDefinition(nonempty(model.ConnectionId), '/Draft/Model/ConnectionId', 'is required for a connection model.');
        assertDefinition(model.Reasoning == null, '/Draft/Model/Reasoning', 'must be omitted for a connection model.');
    }
    else {
        assertDefinition(model.ConnectionId === '', '/Draft/Model/ConnectionId', 'must be empty for a platform or default model.');
        assertDefinition(model.Type !== '' || model.Id === 'default', '/Draft/Model/Id', 'must be default when Type is empty.');
    }
}
function variables(vars, path, before) {
    assertDefinition(Array.isArray(vars), path, 'must be an array.');
    const ids = new Set();
    for (const v of vars) {
        assertDefinition(v != null, path, 'must contain variable objects.');
        const original = before?.find(p => p != null && p.id === v.id);
        if (before)
            assertDefinition(vars.filter(p => p?.id === v.id).length <= Math.max(1, before.filter(p => p?.id === v.id).length), path + '/id', 'must not introduce duplicate identities.');
        if (!original) {
            assertDefinition(nonempty(v.id) && !ids.has(v.id), path + '/id', 'must be non-empty and unique.');
            ids.add(v.id);
        }
        if (!original || changed(original.type, v.type))
            assertDefinition(types.includes(v.type), path + '/type', 'is unsupported.');
        if (!original || changed(original.description, v.description))
            assertDefinition(typeof v.description === 'string', path + '/description', 'must be a string.');
    }
}
function skills(draft, copilot) {
    assertDefinition(Array.isArray(draft.Skills) && draft.Skills.every(s => s === 'image' || copilot && s === 'canvas')
        && new Set(draft.Skills).size === draft.Skills.length, '/Draft/Skills', 'must contain unique supported skills.');
}
/** Complete port of the Builder DTO hard validator, including changed-only historical validation. */
export function validateCompleteAkAgentDefinition(value, copilot, baseline) {
    if (baseline) {
        validateUpdate(value, baseline, copilot);
        return;
    }
    assertDefinition(positive(value.ID), '/ID', 'must be positive.');
    assertDefinition(nonempty(value.Name), '/Name', 'is required.');
    assertDefinition(typeof value.Description === 'string', '/Description', 'must be a string.');
    assertDefinition([0, 1].includes(value.Type) && (!copilot || value.Type === 1), '/Type', 'does not match the Agent/Copilot entry.');
    assertDefinition([0, 1].includes(value.Status), '/Status', 'must be 0 or 1.');
    assertDefinition(isObject(value.Settings), '/Settings', 'must be an object.');
    attributes(value.Attr, '/Attr');
    assertDefinition(value.IconUrl != null, '/IconUrl', 'is required.');
    assertDefinition(nonempty(value.IconUrl.i) && typeof value.IconUrl.b === 'string' && typeof value.IconUrl.c === 'string', '/IconUrl', 'must include i, b and c strings.');
    assertDefinition(value.Draft != null, '/Draft', 'is required.');
    const draft = value.Draft;
    variables(draft.InputVariables, '/Draft/InputVariables');
    variables(draft.OutputVariables, '/Draft/OutputVariables');
    if (copilot) {
        assertDefinition(nonempty(draft.Instructions), '/Draft/Instructions', 'is required.');
        assertDefinition(draft.Prompt == null && draft.InputVariables.length === 0 && draft.OutputVariables.length === 0, '/Draft', 'Copilot requires a null Prompt and empty InputVariables/OutputVariables.');
        assertDefinition(Array.isArray(draft.Suggestions) && draft.Suggestions.every(v => typeof v === 'string'), '/Draft/Suggestions', 'must be an array of strings.');
    }
    else
        assertDefinition(nonempty(draft.Prompt), '/Draft/Prompt', 'is required.');
    validateCompleteAkAgentModel(draft.Model);
    skills(draft, copilot);
    assertDefinition(Array.isArray(value.Components), '/Components', 'must be an array.');
    const ids = new Set(), sources = new Set();
    for (const c of value.Components) {
        assertDefinition(c != null, '/Components', 'must contain component objects.');
        assertDefinition(positive(c.ID) && !ids.has(BigInt(c.ID).toString()), '/Components/ID', 'must be positive and unique.');
        ids.add(BigInt(c.ID).toString());
        assertDefinition([1, 2].includes(c.Type), '/Components/Type', 'must be 1 or 2.');
        assertDefinition([1, 2].includes(c.NameDescType), '/Components/NameDescType', 'must be 1 or 2.');
        if (c.Type === 1) {
            assertDefinition(c.SubType === 0, '/Components/SubType', 'Knowledge requires SubType 0.');
            assertDefinition(typeof c.Source === 'string', '/Components/Source', 'Knowledge requires a source string.');
            assertDefinition(!sources.has(c.Source), '/Components/Source', 'Knowledge sources must be unique.');
            sources.add(c.Source);
        }
        else {
            assertDefinition(isAkAgentToolSubtype(c.SubType), '/Components/SubType', 'Tool requires SubType 1 through 11.');
            assertDefinition(c.NameDescType === 1, '/Components/NameDescType', 'Tool requires NameDescType 1.');
        }
        assertDefinition(nonempty(c.Name) && typeof c.Description === 'string', '/Components/Name', 'must include Name and Description strings.');
        assertDefinition([0, 1].includes(c.Status), '/Components/Status', 'must be 0 or 1.');
        attributes(c.Attr, '/Components/Attr');
        assertDefinition(isObject(c.Settings), '/Components/Settings', 'must be an object.');
    }
}
function validateUpdate(v, b, copilot) {
    assertDefinition(positive(v.ID) && sameId(v.ID, b.ID) && v.Type === b.Type && v.IsPublished === b.IsPublished && (!copilot || v.Type === 1), '/ID', 'preserve the existing identity, type and publication state.');
    if (changed(b.Name, v.Name))
        assertDefinition(nonempty(v.Name), '/Name', 'must be non-empty.');
    if (changed(b.Description, v.Description))
        assertDefinition(typeof v.Description === 'string', '/Description', 'must be a string.');
    if (changed(b.Status, v.Status))
        assertDefinition([0, 1].includes(v.Status), '/Status', 'must be 0 or 1.');
    if (changed(b.Settings, v.Settings))
        assertDefinition(isObject(v.Settings), '/Settings', 'must be an object.');
    if (changed(b.Attr, v.Attr))
        attributes(v.Attr, '/Attr');
    if (changed(b.IconUrl, v.IconUrl)) {
        assertDefinition(v.IconUrl != null, '/IconUrl', 'must be an object.');
        if (changed(b.IconUrl?.i, v.IconUrl.i))
            assertDefinition(nonempty(v.IconUrl.i), '/IconUrl/i', 'must be non-empty.');
        for (const key of ['b', 'c'])
            if (changed(b.IconUrl?.[key], v.IconUrl[key]))
                assertDefinition(typeof v.IconUrl[key] === 'string', '/IconUrl/' + key, 'must be a string.');
    }
    if (changed(b.Draft, v.Draft)) {
        assertDefinition(v.Draft != null, '/Draft', 'must be an object.');
        const d = v.Draft, old = b.Draft;
        if (changed(old?.Prompt, d.Prompt))
            assertDefinition(copilot ? d.Prompt == null : nonempty(d.Prompt), '/Draft/Prompt', 'does not match the Agent kind.');
        if (copilot && changed(old?.Instructions, d.Instructions))
            assertDefinition(nonempty(d.Instructions), '/Draft/Instructions', 'must be non-empty.');
        if (changed(old?.Suggestions, d.Suggestions))
            assertDefinition(Array.isArray(d.Suggestions) && d.Suggestions.every(s => typeof s === 'string'), '/Draft/Suggestions', 'must be an array of strings.');
        for (const direction of ['InputVariables', 'OutputVariables'])
            if (changed(old?.[direction], d[direction])) {
                variables(d[direction], '/Draft/' + direction, old?.[direction]);
                assertDefinition(!copilot || d[direction].length === 0, '/Draft/' + direction, 'Copilot has no variables.');
            }
        if (changed(old?.Model, d.Model)) {
            assertDefinition(d.Model != null, '/Draft/Model', 'must be an object.');
            const original = old?.Model;
            if (!original || ['Id', 'Type', 'ConnectionId'].some(k => changed(original[k], d.Model[k])))
                validateCompleteAkAgentModel(d.Model);
            if (d.Model.Temperature != null && changed(original?.Temperature, d.Model.Temperature))
                assertDefinition(typeof d.Model.Temperature === 'number' && Number.isFinite(d.Model.Temperature) && d.Model.Temperature >= 0 && d.Model.Temperature <= 2, '/Draft/Model/Temperature', 'must be between 0 and 2.');
        }
        if (changed(old?.Skills, d.Skills))
            skills(d, copilot);
    }
    if (v.Components == null) {
        assertDefinition(b.Components == null, '/Components', 'must be an array when changed.');
        return;
    }
    const ids = new Set();
    for (const c of v.Components) {
        assertDefinition(c != null && positive(c.ID) && !ids.has(BigInt(c.ID).toString()), '/Components/ID', 'must be positive and unique.');
        ids.add(BigInt(c.ID).toString());
        const old = b.Components?.find(p => sameId(p.ID, c.ID));
        if (!old) {
            assertDefinition(isAkAgentComponentKind(c.Type, c.SubType), '/Components/Type', 'invalid component kind.');
            assertDefinition([1, 2].includes(c.NameDescType) && (c.Type !== 2 || c.NameDescType === 1), '/Components/NameDescType', 'invalid component naming mode.');
        }
        else
            assertDefinition(c.Type === old.Type && c.SubType === old.SubType && c.Source === old.Source && c.Published === old.Published, '/Components/ID', 'preserve the existing component identity and publication state.');
        if (old && changed(old.NameDescType, c.NameDescType))
            assertDefinition([1, 2].includes(c.NameDescType) && (c.Type !== 2 || c.NameDescType === 1), '/Components/NameDescType', 'invalid component naming mode.');
        if (!old || changed(old.Name, c.Name))
            assertDefinition(nonempty(c.Name), '/Components/Name', 'must be non-empty.');
        if (!old || changed(old.Description, c.Description))
            assertDefinition(typeof c.Description === 'string', '/Components/Description', 'must be a string.');
        if (!old || changed(old.Status, c.Status))
            assertDefinition([0, 1].includes(c.Status), '/Components/Status', 'must be 0 or 1.');
        if (!old || changed(old.Settings, c.Settings))
            assertDefinition(isObject(c.Settings), '/Components/Settings', 'must be an object.');
        if (!old || changed(old.Attr, c.Attr))
            attributes(c.Attr, '/Components/Attr');
        if (c.Type === 1 && !old)
            assertDefinition(nonempty(c.Source) && v.Components.filter(p => p.Type === 1 && p.Source === c.Source).length === 1, '/Components/Source', 'Knowledge requires a unique source.');
    }
}
