import { assertJson, canonicalJson, deepFreeze, int64, object, requireValue } from '../contracts/values.js';
import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { validateReflectionCarrierShape } from './native-carrier.js';
export { decodeCustomServiceDetail, decodeKnowledgeDetail, encodeCustomServiceDetail, encodeKnowledgeDetail, readBusinessComponentContract, readBusinessComponentDetail, readBusinessComponentSummaries, readBusinessCopilotDeployments } from './uat-business-components.js';
const subtypes = ['Default', 'RunAgent', 'StartWorkflow', 'QueryItems', 'AddItem', 'EditItem', 'DeleteItem', 'CallAPI', 'CallRestAPI', 'InvokeService', 'AccessAppResources', 'GenerateDocument'];
function enumValue(value, names, first = 0) {
    const index = typeof value === 'string' ? names.indexOf(value) : -1;
    const numeric = index >= 0 ? index + first : Number(value);
    requireValue((typeof value === 'string' || typeof value === 'number') && Number.isInteger(numeric)
        && names[numeric - first] !== undefined && (index >= 0 || String(numeric) === String(value)), 'AkAgentCarrierEnumInvalid', 'enum');
    return numeric;
}
function jsonObject(value, path) {
    requireValue(typeof value === 'string', 'AkAgentCarrierJsonInvalid', path);
    try {
        return object(JSON.parse(value), path);
    }
    catch {
        requireValue(false, 'AkAgentCarrierJsonInvalid', path);
    }
}
/** Complete original is retained; only reflection-known paths are projected for shape checks. */
export function validateAkAgentCarrier(carrier, kind, schema) {
    assertAkAgentSecretFree(carrier);
    int64(carrier.ID);
    requireValue(['AIAgent', 'Copilot'].includes(kind) && enumValue(carrier.Type, ['Agent', 'Copilot']) === (kind === 'AIAgent' ? 0 : 1)
        && Array.isArray(carrier.Components) && typeof carrier.IsPublished === 'boolean', 'AkAgentCarrierKindInvalid', 'carrier');
    enumValue(carrier.Status, ['Disabled', 'Enabled']);
    for (const key of ['IconUrl', 'Settings', 'Draft'])
        jsonObject(carrier[key], key);
    const ignored = [];
    const project = (raw, spec, path) => {
        const s = object(spec, 'schema');
        if (s.Type === 'array')
            return raw.map((v, i) => project(v, s.Items, path + '/' + i));
        if (s.Type !== 'object')
            return raw;
        const props = object(s.Properties, 'Properties'), result = {};
        for (const [key, v] of Object.entries(object(raw, path))) {
            // An unpublished native Agent has no publisher; retain its zero sentinel in the original carrier.
            if (path === '' && key === 'Publisher' && v === '0')
                continue;
            if (!Object.hasOwn(props, key) || v === null) {
                ignored.push(path + '/' + key);
                continue;
            }
            const property = object(props[key], 'property');
            if (Array.isArray(property.Enum)) {
                const first = key === 'Type' && path !== '' || key === 'NameDescType' ? 1 : 0;
                result[key] = String(property.Enum[enumValue(v, property.Enum, first) - first]);
            }
            else
                result[key] = project(v, property, path + '/' + key);
        }
        return result;
    };
    validateReflectionCarrierShape(project(carrier, schema, ''), schema, '', 'AkAgent');
    const ids = new Set();
    for (const c of carrier.Components) {
        int64(c.ID);
        requireValue(c.ID !== carrier.ID && !ids.has(c.ID) && (c.AgentID === undefined || c.AgentID === carrier.ID), 'AkAgentComponentIdentityInvalid', 'Components');
        ids.add(c.ID);
        jsonObject(c.Settings, 'Components/Settings');
        if (c.IconUrl != null)
            jsonObject(c.IconUrl, 'Components/IconUrl');
    }
    return ignored;
}
export function decodeAkAgentCarrier(value, kind, schema) {
    const carrier = object(value, 'carrier');
    validateAkAgentCarrier(carrier, kind, schema);
    return deepFreeze(structuredClone(carrier));
}
export function akAgentDefinitionFromCarrier(carrier, kind, schema) {
    validateAkAgentCarrier(carrier, kind, schema);
    return deepFreeze({ ...structuredClone(carrier), Type: enumValue(carrier.Type, ['Agent', 'Copilot']),
        Status: enumValue(carrier.Status, ['Disabled', 'Enabled']), IconUrl: jsonObject(carrier.IconUrl, 'IconUrl'), Settings: jsonObject(carrier.Settings, 'Settings'),
        Draft: jsonObject(carrier.Draft, 'Draft'), ...(carrier.Attr == null ? {} : { Attr: jsonObject(carrier.Attr, 'Attr') }),
        Components: carrier.Components.map(c => ({ ...structuredClone(c), Type: enumValue(c.Type, ['Knowledge', 'Tool'], 1), SubType: enumValue(c.SubType, subtypes),
            NameDescType: enumValue(c.NameDescType, ['Custom', 'UseSourceSync'], 1), Status: enumValue(c.Status, ['Disabled', 'Enabled']),
            Settings: jsonObject(c.Settings, 'Settings'), ...(c.IconUrl == null ? {} : { IconUrl: jsonObject(c.IconUrl, 'IconUrl') }),
            ...(c.Attr == null ? {} : { Attr: jsonObject(c.Attr, 'Attr') }) })) });
}
function encodeComponent(c) {
    return { ID: c.ID, Type: c.Type === 1 ? 'Knowledge' : 'Tool',
        SubType: subtypes[c.SubType], NameDescType: c.NameDescType === 1 ? 'Custom' : 'UseSourceSync', Name: c.Name, Description: c.Description,
        Status: c.Status === 0 ? 'Disabled' : 'Enabled', Settings: JSON.stringify(c.Settings), ...(c.Source === undefined ? {} : { Source: c.Source }),
        ...(c.IconUrl === undefined ? {} : { IconUrl: JSON.stringify(c.IconUrl) }) };
}
/** Candidate serialization proves representation only; a StaticContract is not safe draft or formal identity proof. */
export function encodeAkAgentCandidate(candidate, schema) {
    assertAkAgentSecretFree(candidate);
    const d = candidate.definition;
    let carrier;
    if (candidate.operation === 'Create') {
        carrier = { ID: d.ID, Type: candidate.agentKind === 'AIAgent' ? 'Agent' : 'Copilot', Name: d.Name, Description: d.Description,
            IconUrl: JSON.stringify(d.IconUrl), Settings: JSON.stringify(d.Settings), Draft: JSON.stringify(d.Draft), Status: 'Disabled', IsPublished: false, Components: d.Components.map(encodeComponent) };
    }
    else {
        const input = candidate.input;
        requireValue('baseline' in input, 'AkAgentBaselineInvalid', 'input');
        const original = akAgentDefinitionFromCarrier(input.baseline.carrier, candidate.agentKind, schema);
        assertJson(original);
        assertJson(input.baseline.definition);
        requireValue(canonicalJson(original) === canonicalJson(input.baseline.definition), 'AkAgentBaselineProjectionMismatch', 'baseline');
        carrier = structuredClone(input.baseline.carrier);
        for (const key of ['Name', 'Description'])
            if (d[key] !== original[key])
                carrier[key] = d[key];
        assertJson(d.Draft);
        assertJson(original.Draft);
        if (canonicalJson(d.Draft) !== canonicalJson(original.Draft))
            carrier.Draft = JSON.stringify(d.Draft);
        carrier.Components = d.Components.map((component, index) => {
            const before = original.Components[index], retained = carrier.Components[index];
            if (!before || !retained)
                return encodeComponent(component);
            requireValue(before.ID === component.ID, 'AkAgentCarrierMappingLoss', 'components');
            const result = { ...retained };
            for (const key of ['Name', 'Description'])
                if (component[key] !== before[key])
                    result[key] = component[key];
            if (component.Status !== before.Status)
                result.Status = component.Status === 1 ? 'Enabled' : 'Disabled';
            if (canonicalJson(component.Settings) !== canonicalJson(before.Settings))
                result.Settings = JSON.stringify(component.Settings);
            return result;
        });
    }
    const decoded = akAgentDefinitionFromCarrier(carrier, candidate.agentKind, schema);
    assertJson(decoded);
    assertJson(d);
    requireValue(canonicalJson(decoded) === canonicalJson(d), 'AkAgentCarrierMappingLoss', 'definition');
    return deepFreeze(carrier);
}
