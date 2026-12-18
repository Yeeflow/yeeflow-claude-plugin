import { writeNativeAkAgentDefinition } from '../../agent-json.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject, nativeJsonNodeToString, nativeJsonNodeDeepEquals, cloneNativeJsonNode } from '../../native-json-node.js';
import { deserializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { NativeJsonValueError, serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { getRequiredApplicationScope } from '../../native-application-scope.js';
import { mergeCompleteNativeAkAgentComponentDefinition } from './native-component-merge.js';
import { serializeCompleteNativeAkAgentNodeValue } from './native-component-settings.js';
import { readNativeCallApiConnectionDetails, readNativeCallApiConnectionDetailsArray, validateNativeCallApiConnectionDetails } from './api-connection-json.js';
import { nativeAkAgentNullReference } from './native-validation-json.js';
const reject = (code, message) => ({ accepted: false, rejection: { code, message } });
const nil = (value) => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null';
const isObject = (value) => value instanceof Map || value instanceof NativeJsonElement && value.valueKind === 'Object';
function object(value) {
    const result = nativeNodeObject(value);
    if (result)
        return result;
    throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'.");
}
const array = (value) => Array.isArray(value) ? value
    : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : null;
const text = (value) => new NativeJsonElement(serializeProviderJsonNode(value));
const property = (value, key) => nil(value) ? undefined : object(value).get(key);
function integer(value) {
    if (nil(value))
        return null;
    if (value instanceof NativeJsonElement && value.valueKind === 'Number') {
        try {
            return deserializeNativeJson(value.getRawText(), { kind: 'int32' });
        }
        catch (error) {
            if (!(error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException'))
                throw error;
        }
    }
    throw new NativeJsonValueError('InvalidOperationException', value instanceof NativeJsonElement && !['Array', 'Object'].includes(value.valueKind)
        ? `An element of type '${value.valueKind}' cannot be converted to a 'System.Int32'.` : "The node must be of type 'JsonValue'.");
}
function findById(components, id) {
    return components.findIndex(component => nativeJsonNodeToString(property(component, 'ID')) === id);
}
function changesSource(existing, patch) {
    if (patch.has('Source') && !nativeJsonNodeDeepEquals(existing.get('Source') ?? null, patch.get('Source')))
        return true;
    const scope = patch.get('SourceScope');
    if (isObject(scope) && nativeJsonNodeToString(property(existing.get('Settings'), 'Category')) !==
        `${nativeJsonNodeToString(property(scope, 'appID')) ?? ''}_${nativeJsonNodeToString(property(scope, 'listSetID')) ?? ''}`)
        return true;
    if (!isObject(patch.get('Settings')))
        return false;
    const settings = object(patch.get('Settings'));
    if (settings.has('Data')) {
        const original = property(existing.get('Settings'), 'Data'), changed = settings.get('Data');
        if (!isObject(changed))
            return !nativeJsonNodeDeepEquals(original ?? null, changed);
        for (const [key, value] of object(changed))
            if (!nativeJsonNodeDeepEquals(property(original, key) ?? null, value))
                return true;
    }
    return integer(existing.get('Type')) === 1 && settings.has('Category')
        && !nativeJsonNodeDeepEquals(property(existing.get('Settings'), 'Category') ?? null, settings.get('Category'));
}
/** Original ApplyAsync constructs one candidate; the common SDK drives the same Native Handler with componentsPrepared=true.
 * The host binds cancellation/CLR metadata and actual state/source calls. No local context/store or save is introduced.
 */
function* apply(request, removeIds, hasKnowledge, sameConnection, exceptionIs, isCancellationRequested) {
    const current = (yield { kind: 'ReadCurrentDefinition' });
    if (current === null)
        nativeAkAgentNullReference();
    try {
        const definition = object(new NativeJsonElement(writeNativeAkAgentDefinition(current), { maxDepth: 224 }));
        const components = definition.get('Components'), originalComponents = array(components), merged = originalComponents ?? [];
        if (nil(components) || originalComponents !== null)
            definition.set('Components', merged);
        if (removeIds !== null)
            for (const value of removeIds.enumerateArray()) {
                const id = value.getString(), index = findById(merged, id);
                if (index < 0)
                    return reject('agent_component_not_found', `Component '${id}' is not present in the current Agent.`);
                merged.splice(index, 1);
            }
        const requested = request === null ? null : object(new NativeJsonElement(request.getRawText()));
        const usesConnections = requested !== null && nativeJsonNodeToString(requested.get('Type')) === '2'
            && ['7', '9'].includes(nativeJsonNodeToString(requested.get('SubType')) ?? '');
        const connections = new Map((yield { kind: usesConnections ? 'ResolveConnections' : 'ReadCurrentConnections' }));
        if (requested !== null) {
            const id = nativeJsonNodeToString(requested.get('ID')), index = id === null ? -1 : findById(merged, id);
            if (id !== null && index < 0)
                return reject('agent_component_not_found', `Component '${id}' is not present in the current Agent.`);
            const existing = index >= 0 && isObject(merged[index]) ? object(merged[index]) : null;
            if (existing !== null && (integer(existing.get('Type')) !== integer(requested.get('Type')) || integer(existing.get('SubType')) !== integer(requested.get('SubType'))))
                return reject('agent_component_identity_immutable', `Component '${id}' cannot change Type or SubType.`);
            if (existing !== null && changesSource(existing, requested))
                return reject('agent_component_source_immutable', `Component '${id}' cannot change its data source. Remove it and add a new component instead.`);
            const effective = existing === null ? object(cloneNativeJsonNode(requested)) : mergeCompleteNativeAkAgentComponentDefinition(existing, requested);
            for (const key of ['SourceScope', 'ConnectionDetails', 'insertBeforeId'])
                effective.delete(key);
            const resourceChanges = requested.get('Settings');
            if (integer(effective.get('Type')) === 2 && integer(effective.get('SubType')) === 10
                && (existing === null || isObject(resourceChanges) && (object(resourceChanges).has('Data') || object(resourceChanges).has('resources'))))
                yield { kind: 'BindAccessResources', component: effective };
            const connectionJson = requested.get('ConnectionDetails');
            if (!nil(connectionJson)) {
                const subType = integer(effective.get('SubType'));
                if (integer(effective.get('Type')) !== 2 || subType !== 7 && subType !== 9)
                    return reject('agent_components_invalid', 'ConnectionDetails is supported only for Call API and Invoke Service components.');
                let selected;
                if (subType === 7 && isObject(connectionJson))
                    selected = [readNativeCallApiConnectionDetails(serializeCompleteNativeAkAgentNodeValue(connectionJson).getRawText())];
                else if (subType === 9 && array(connectionJson) !== null)
                    selected = readNativeCallApiConnectionDetailsArray(serializeCompleteNativeAkAgentNodeValue(connectionJson).getRawText());
                else
                    throw new NativeJsonValueError('InvalidOperationException', 'Call API ConnectionDetails must be an object; Invoke Service ConnectionDetails must be an array.');
                if (selected === null)
                    nativeAkAgentNullReference();
                const supplied = new Set();
                for (const details of selected) {
                    if (details === null)
                        nativeAkAgentNullReference();
                    validateNativeCallApiConnectionDetails(details);
                    const settings = effective.get('Settings');
                    if (subType === 7 && details.Id !== nativeJsonNodeToString(property(property(settings, 'Data'), 'Value')))
                        return reject('agent_components_invalid', 'ConnectionDetails.Id must match Settings.Data.Value.');
                    if (subType === 9 && !(array(property(settings, 'Connections')) ?? []).some(binding => nativeJsonNodeToString(property(property(binding, 'Value'), 'connectionid')) === details.Id))
                        return reject('agent_components_invalid', 'ConnectionDetails.Id must match a selected Service Connections binding.');
                    if (supplied.has(details.Id) && !sameConnection(connections.get(details.Id), details))
                        return reject('agent_components_invalid', 'Conflicting ConnectionDetails for the same connection in one batch.');
                    supplied.add(details.Id);
                    connections.set(details.Id, details);
                }
            }
            if (existing === null && integer(effective.get('Type')) === 2 && integer(effective.get('SubType')) === 1) {
                const settings = isObject(effective.get('Settings')) ? object(effective.get('Settings')) : null;
                if (array(settings?.get('Inputs')) === null || nativeJsonNodeToString(settings?.get('runType')) !== '2' && array(settings?.get('Outputs')) === null)
                    return reject('agent_run_bindings_required', "New Run Agent components require explicit Settings.Inputs and, for runType '1', Settings.Outputs arrays. Read the selected Agent variables and encode approved input/output bindings with FillType '2' and Value using the agent_ctx/agent_input reference to the current Agent variable, or type 2 with WorkflowFormulaAgent tokens. Use empty arrays only when no input customization or output selection is needed by the approved design.");
            }
            if (integer(effective.get('Type')) === 1 && existing === null) {
                const sourceId = nativeJsonNodeToString(effective.get('Source'));
                if (sourceId === null || isBuilderWhitespace(sourceId) || !hasKnowledge)
                    return reject('agent_component_source_unavailable', 'Knowledge components require an accessible selected Knowledge source.');
                if (current.Components === null)
                    nativeAkAgentNullReference();
                if (current.Components.some(item => { if (item === null)
                    nativeAkAgentNullReference(); return item.Type === 1 && item.Source === sourceId; }))
                    return reject('agent_component_source_duplicate', `Knowledge source '${sourceId}' is already present in the current Agent/Copilot.`);
                const knowledge = (yield { kind: 'ReadKnowledge', sourceId });
                if (knowledge === null || knowledge.ID.toString() !== sourceId)
                    return reject('agent_component_source_invalid', `Knowledge source '${sourceId}' was not found or is not accessible.`);
                effective.set('Source', text(knowledge.ID.toString()));
                if (nil(effective.get('Name')))
                    effective.set('Name', knowledge.Name === null ? null : text(knowledge.Name));
                if (nil(effective.get('Description')))
                    effective.set('Description', text(knowledge.Description ?? ''));
                if (nil(requested.get('Name')) && nil(requested.get('Description')))
                    effective.set('NameDescType', new NativeJsonElement('2'));
                if (knowledge.IconUrl === null || isBuilderWhitespace(knowledge.IconUrl))
                    effective.delete('IconUrl');
                else
                    effective.set('IconUrl', trimBuilderWhitespace(knowledge.IconUrl).startsWith('{') ? object(new NativeJsonElement(knowledge.IconUrl)) : text(knowledge.IconUrl));
                const configured = effective.get('Settings');
                const settings = isObject(configured) ? object(configured) : configured instanceof NativeJsonElement && configured.valueKind === 'String'
                    ? object(new NativeJsonElement(configured.getString())) : new Map();
                if (isObject(requested.get('SourceScope')))
                    settings.set('Category', text(getRequiredApplicationScope(object(requested.get('SourceScope'))).AppCategory));
                const value = settings.get('Category'), category = value instanceof NativeJsonElement && value.valueKind === 'String' ? value.getString() : null;
                const separator = category?.indexOf('_') ?? -1;
                const sourceAppId = separator > 0 && separator < category.length - 1
                    ? (yield { kind: 'TryParseNonNegativeInvariantInt32', text: category.slice(0, separator) }) : null;
                if (separator <= 0 || separator === category.length - 1 || sourceAppId === null || sourceAppId < 0 || isBuilderWhitespace(category.slice(separator + 1)))
                    return reject('agent_component_source_scope_required', 'Supply the Knowledge SourceScope from its application query, or Settings.Category as app_id_list_set_id from that scope. Knowledge itself has no Category property.');
                effective.set('Settings', settings);
            }
            const beforeId = requested.get('insertBeforeId');
            if (!nil(beforeId)) {
                const beforeIndex = findById(merged, nativeJsonNodeToString(beforeId));
                if (existing !== null || beforeIndex < 0)
                    return reject('agent_components_invalid', 'insertBeforeId must identify an existing component and is supported only for additions.');
                merged.splice(beforeIndex, 0, effective);
            }
            else if (index >= 0)
                merged[index] = effective;
            else
                merged.push(effective);
        }
        const candidate = serializeCompleteNativeAkAgentNodeValue(definition);
        const changedComponentId = requested === null ? 0n : (yield { kind: 'ParseInvariantInt64', text: nativeJsonNodeToString(requested.get('ID')) ?? '0' });
        return (yield { kind: 'ApplyComponentCandidate', definition: candidate, connections, changedComponentId });
    }
    catch (error) {
        if (exceptionIs(error, 'OperationCanceledException') && isCancellationRequested())
            throw error;
        return reject('agent_components_invalid', error.message);
    }
}
/** Complete original batch ordering: preflight all IDs, atomic removal candidate, sequential edits, then retries and receipt. */
export function* configureCompleteNativeAkAgentComponents(components, removeIds, hasKnowledge, sameConnection, exceptionIs, isCancellationRequested, toToolError) {
    const current = (yield { kind: 'ReadCurrentDefinition' });
    if (current === null)
        return reject('agent_not_initialized', 'Call agent_initialize before configuring components.');
    if (components.valueKind !== 'Array' || removeIds !== null && removeIds.valueKind !== 'Array')
        return reject('agent_components_invalid', 'components and removeIds must be arrays.');
    if (components.getArrayLength() === 0 && (removeIds?.getArrayLength() ?? 0) === 0)
        return reject('agent_components_invalid', 'Supply components or removeIds.');
    const ids = new Set();
    for (const component of components.enumerateArray()) {
        if (component.valueKind !== 'Object')
            return reject('agent_components_invalid', 'Each component must be an object.');
        const id = component.tryGetProperty('ID');
        if (id !== undefined) {
            if (id.valueKind !== 'String' || ids.has(id.getString()))
                return reject('agent_components_invalid', 'Component IDs must be strings and may occur only once in a batch.');
            ids.add(id.getString());
        }
    }
    if (removeIds !== null)
        for (const id of removeIds.enumerateArray()) {
            if (id.valueKind !== 'String' || ids.has(id.getString()))
                return reject('agent_components_invalid', 'A component may be edited or removed only once in a batch.');
            ids.add(id.getString());
        }
    let removedCount = 0;
    if ((removeIds?.getArrayLength() ?? 0) > 0) {
        const removal = yield* apply(null, removeIds, hasKnowledge, sameConnection, exceptionIs, isCancellationRequested);
        if (!removal.accepted)
            return removal;
        removedCount = removeIds.getArrayLength();
    }
    const successes = [], failures = [];
    let index = 0;
    for (const component of components.enumerateArray()) {
        const before = (yield { kind: 'ReadCurrentDefinition' });
        const result = yield* apply(component, null, hasKnowledge, sameConnection, exceptionIs, isCancellationRequested);
        const requestedId = component.tryGetProperty('ID');
        if (!result.accepted) {
            const name = component.tryGetProperty('Name');
            failures.push({ Index: index, ID: requestedId?.getString() ?? null, Name: name?.valueKind === 'String' ? name.getString() : null, Error: toToolError(result.rejection), Retry: component.clone() });
        }
        else {
            const after = (yield { kind: 'ReadCurrentDefinition' });
            let id;
            if (requestedId !== undefined)
                id = (yield { kind: 'ParseInvariantInt64', text: requestedId.getString() });
            else {
                if (after === null || after.Components === null)
                    nativeAkAgentNullReference();
                let added = null;
                for (const item of after.Components) {
                    if (item === null || before === null || before.Components === null)
                        nativeAkAgentNullReference();
                    if (before.Components.some(previous => { if (previous === null)
                        nativeAkAgentNullReference(); return previous.ID === item.ID; }))
                        continue;
                    if (added !== null)
                        throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains more than one matching element');
                    added = item;
                }
                if (added === null)
                    throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains no matching element');
                id = added.ID;
            }
            successes.push({ Index: index, ID: id.toString(), Added: requestedId === undefined });
        }
        index++;
    }
    for (const failure of failures)
        if (failure.ID === null) {
            const nextId = successes.find(item => item.Index > failure.Index && item.Added)?.ID;
            if (nextId === undefined)
                continue;
            const retry = object(new NativeJsonElement(failure.Retry.getRawText()));
            if (nil(retry.get('insertBeforeId')))
                retry.set('insertBeforeId', text(nextId));
            failure.Retry = serializeCompleteNativeAkAgentNodeValue(retry, 'default');
        }
    const after = (yield { kind: 'ReadCurrentDefinition' });
    if (after === null)
        nativeAkAgentNullReference();
    const receipt = { configuredCount: successes.length, removedCount,
        removedIds: removeIds === null ? [] : [...removeIds.enumerateArray()].map(value => value.getString()), validated: failures.length === 0, saved: false,
        successes, failures, components: after.Components };
    if (failures.length === 0)
        return { accepted: true, result: receipt };
    return { accepted: false, rejection: { code: successes.length === 0 && removedCount === 0
                ? failures.length === 1 ? failures[0].Error.Code : 'agent_components_invalid' : 'agent_components_partial_failure',
            message: 'Successful changes are retained in the draft. Correct and retry only failed entries; do not resend successful additions. ' + failures[0].Error.Message }, result: receipt };
}
/** Exact original component tool InputSchemaJson; common SDK registration consumes this declaration. */
export const completeNativeAkAgentComponentBatchInputSchema = String.raw `{
  "type":"object","additionalProperties":false,"required":["components"],
  "properties":{"components":{"type":"array","items":{
    "type":"object","additionalProperties":false,"required":["Type","SubType"],
    "properties":{
      "ID":{"type":"string","pattern":"^[1-9][0-9]*$","description":"Existing component ID only when updating a component."},
      "insertBeforeId":{"type":"string","pattern":"^[1-9][0-9]*$","description":"For new components only: insert before this existing ID. Reuse the failed entry's retry payload to preserve batch order."},
      "Type":{"type":"integer","enum":[1,2]},
      "SubType":{"type":"integer","enum":[0,1,2,3,4,5,6,7,8,9,10,11]},
      "Name":{"type":"string"},"Description":{"type":"string"},
      "Source":{"type":"string","description":"Selected Knowledge ID. The tool copies its icon and inherits its name/description unless explicitly overridden. Omit for Tool components."},
      "SourceScope":{"type":"object","additionalProperties":false,"required":["appID","listSetID"],"description":"Knowledge source application's scope from the host resource query. The tool builds Settings.Category from these values; SourceScope is not persisted.","properties":{"appID":{"type":"integer","minimum":0},"listSetID":{"type":"string","minLength":1}}},
      "Settings":{"type":"object","description":"Subtype-specific business configuration and selected source references. Omit editor defaults and generated fields."},
      "ConnectionDetails":{"description":"Copy non-secret get_connections results. Call API uses one object; Invoke Service uses an array containing every selected connection. Reused for updates and validation; never persisted in Agent Settings.","oneOf":[{"$ref":"#/$defs/connection"},{"type":"array","items":{"$ref":"#/$defs/connection"}}]},
      "Attr":{"type":"object","additionalProperties":true}
    }
  }},"removeIds":{"type":"array","uniqueItems":true,"items":{"type":"string","pattern":"^[1-9][0-9]*$"},"description":"Existing component IDs to remove. Pass components:[] for a deletion-only batch."}},
  "$defs":{"connection":{"type":"object","additionalProperties":false,"required":["Id","Type","Status"],"properties":{
    "Id":{"type":"string","pattern":"^[1-9][0-9]*$"},
    "Type":{"type":"string","enum":["HTTPAPI","OAuth","OAUTH","OAuth2_0_API"]},
    "Scope":{"type":["string","null"]},"Status":{"type":"string"},
    "UserConnectionID":{"type":["string","null"]},
    "Config":{"type":["object","null"],"additionalProperties":false,"required":["AllowedMethods"],"properties":{
      "AuthorizationMode":{"type":["string","null"]},
      "AllowedMethods":{"type":"array","minItems":1,"items":{"type":"string","minLength":1}}
    }}
  }}}
}`;
