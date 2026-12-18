import { NativeJsonElement } from '../../native-json-element.js';
import { writeNativeJsonNode } from '../../native-json-node.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { FormMutationError, requireFormMutation } from './mutation-primitives.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
import { nativeFormObject, nativeFormObjectProperty, nativeFormArray, nativeFormArrayProperty, nativeFormTryString, nativeFormLiteral, nativeFormFind, nativeFormFindById, nativeFormPointerSet, serializeNativeFormDefinition, isNativeFormNull, nativeFormParse, cloneNativeFormNode } from './native-node.js';
import { readFormPropertyResource } from './property-resource.js';
const sourceNamespace = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.';
const string = { kind: 'string' }, boolean = { kind: 'boolean' }, int32 = { kind: 'int32' };
const member = (name, type, defaultValue) => ({ name, type, ...(defaultValue === undefined ? {} : { defaultValue }) });
const target = { kind: 'object', name: sourceNamespace + 'FormControlAddTarget', constructorParameters: true,
    members: [member('Kind', string), member('Id', string)] };
const direct = { kind: 'object', name: sourceNamespace + 'FormAddSectionTool+SectionDirectPlacement', constructorParameters: true,
    members: [member('ParentControlId', string), member('DisplayIndex', int32), member('Id', string)] };
const stateType = { kind: 'object', name: sourceNamespace + 'FormAddSectionTool+SectionContinuationState', constructorParameters: true,
    members: [member('SectionId', string), member('Reused', boolean), member('ContentAreaIds', { kind: 'array', element: string }),
        member('Direct', { kind: 'array', element: direct }), member('ExistingControlIds', { kind: 'array', element: string }), member('DelegatedControlCount', int32)] };
export const nativeFormSectionContinuationType = stateType;
const placementType = { kind: 'object', name: sourceNamespace + 'FormControlAgentPlacement', constructorParameters: true,
    members: [member('Kind', string), member('Target', target), member('ControlId', string), member('ParentControlId', string), member('DisplayIndex', int32),
        member('Type', string), member('PropertyPath', string), member('AgentType', string), member('OneRow', boolean), member('Placeholder', string), member('NvLabel', string)] };
function runIdentity(value) {
    requireFormMutation(typeof value === 'bigint' || Number.isSafeInteger(value), 'Native Int64 run identity requires bigint outside the exact number range.');
    return new NativeJsonElement(serializeNativeJson(BigInt(value), { kind: 'int64' }));
}
function rejection(message, code, details) {
    const raw = new NativeJsonElement(writeNativeJsonNode(new Map(details), 'basic-latin', 64));
    // Keep the historical typed projection; native consumers use the original lossless Details bytes.
    return new FormMutationError(message, code, readFormPropertyResource(raw.getRawText()).value, raw);
}
function required(control, key, source) {
    const value = nativeFormTryString(control.get(key));
    requireFormMutation(hasNativeFormText(value), `${source} must contain a non-empty ${key}.`);
    return value;
}
function parse(json, context) {
    return context === undefined ? new NativeJsonElement(json) : nativeFormParse(json, context);
}
function special(child, placement, context) {
    const artifact = child.artifact, path = placement.PropertyPath ?? '';
    if (placement.AgentType === 'FrontendCustomCodeAgent') {
        requireFormMutation(artifact.artifactType === 'frontend-custom-code', `Custom Code Agent result for '${path}' has artifact type '${artifact.artifactType}'.`);
        const root = parse(artifact.content, context);
        const code = nativeFormObject(root);
        if (!code && !isNativeFormNull(root))
            throw new FormMutationError("The node must be of type 'JsonObject'.");
        requireFormMutation(code, `Custom Code Agent artifact for '${path}' must be a JSON object.`);
        const value = nativeFormTryString(code.get('code'));
        requireFormMutation(hasNativeFormText(value), `Custom Code Agent artifact for '${path}' must contain non-empty code.`);
        return nativeFormLiteral(value);
    }
    if (placement.AgentType === 'WorkflowFormulaAgent') {
        requireFormMutation(artifact.artifactType === 'workflow-formula-expression', `Formula Agent result for '${path}' has artifact type '${artifact.artifactType}'.`);
        const root = parse(artifact.content, context), expression = nativeFormArray(root);
        if (!expression && !isNativeFormNull(root))
            throw new FormMutationError("The node must be of type 'JsonArray'.");
        requireFormMutation(expression, `Formula Agent artifact for '${path}' must be an array.`);
        requireFormMutation(expression.length > 0, `Formula Agent artifact for '${path}' must be non-empty.`);
        return expression;
    }
    throw new FormMutationError(`Unsupported property Agent '${placement.AgentType ?? ''}' for '${path}'.`);
}
function objectOrReplace(parent, key) {
    const value = nativeFormObjectProperty(parent, key);
    if (value)
        return value;
    parent.set(key, new Map());
    return nativeFormObject(parent.get(key));
}
function presentation(control, placement) {
    const attrs = objectOrReplace(control, 'attrs'), common = objectOrReplace(attrs, 'common');
    if (common.get('margin') == null || common.get('margin') instanceof NativeJsonElement && common.get('margin').valueKind === 'Null')
        common.set('margin', new NativeJsonElement('[null,{"top":0,"right":0,"bottom":0,"left":0}]'));
    if (placement.Placeholder !== null)
        attrs.set('placeholder', nativeFormLiteral(placement.Placeholder));
    if (placement.NvLabel !== null)
        control.set('nv_label', nativeFormLiteral(placement.NvLabel));
    if (placement.OneRow) {
        const grid = objectOrReplace(common, 'grid');
        if (!nativeFormArrayProperty(grid, 'position'))
            grid.set('position', []);
        const position = nativeFormArrayProperty(grid, 'position');
        const desktop = position.length > 1 ? position[1] : null;
        if (position.length === 0)
            position.splice(0, 0, null);
        if (position.length < 2 || isNativeFormNull(desktop))
            position.splice(1, 1, new NativeJsonElement('{"type":"2","cStart":1,"cEnd":-1}'));
    }
}
function compatible(control) {
    const type = nativeFormTryString(control.get('type'));
    if (type === 'collection')
        return true;
    if (type !== 'container')
        return false;
    let count = 0;
    function visit(node) {
        const object = nativeFormObject(node);
        if (object) {
            if (nativeFormTryString(object.get('type')) === 'collection')
                count++;
            for (const child of object.values())
                visit(child);
        }
        else {
            const array = nativeFormArray(node);
            if (array)
                array.forEach(visit);
        }
    }
    visit(control);
    return count === 1;
}
function completionSummary(child) {
    if (hasNativeFormText(child.artifact?.summary))
        return child.artifact.summary;
    const outcome = child.structuredOutcome;
    return outcome?.valueKind === 'Object' && outcome.tryGetProperty('summary')?.valueKind === 'String' ? outcome.getProperty('summary').getString() : null;
}
function findControl(definition, id) {
    const form = nativeFormObjectProperty(definition, 'formDef') ?? nativeFormObjectProperty(definition, 'formdef')
        ?? (nativeFormArrayProperty(definition, 'children') ? definition : undefined);
    requireFormMutation(form, 'Form definition must contain a formDef/formdef object or a root children array.');
    const controls = nativeFormArrayProperty(form, 'children');
    if (!controls && !isNativeFormNull(form.get('children')))
        throw new FormMutationError("The node must be of type 'JsonArray'.");
    requireFormMutation(controls, 'Form definition must contain a children array.');
    requireFormMutation(id !== null, "Value cannot be null. (Parameter 'controlId')");
    requireFormMutation(hasNativeFormText(id), "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'controlId')");
    return nativeFormFind(controls, control => nativeFormTryString(control.get('id')) === trimNativeFormText(id));
}
/** Original Section continuation on lossless shared JsonElement/JsonNode values, including the publication boundary and late return failures. */
export function resumeNativeFormSection(value, continuationState, children) {
    return resumeSection(value, continuationState, children);
}
/** Canonical DOM entry: the host supplies its actual StringComparer context. */
export function resumeNativeFormSectionWithDomContext(value, continuationState, children, context) {
    if (context === undefined)
        throw new TypeError('The host NativeJsonDomHashContext is required.');
    return resumeSection(value, continuationState, children, context);
}
/** Source reads the current Form Context only after validating every child artifact. */
export function resumeNativeFormSectionFromState(readDefinition, continuationState, children, context) {
    if (context === undefined)
        throw new TypeError('The host NativeJsonDomHashContext is required.');
    return resumeSection(readDefinition, continuationState, children, context);
}
function resumeSection(source, continuationState, children, context) {
    const state = deserializeNativeJson(continuationState.getRawText(), stateType, 'context');
    requireFormMutation(state, 'Section continuation state is invalid.');
    requireFormMutation(children.length === state.DelegatedControlCount, 'Section continuation did not receive every delegated control result.');
    const controls = [];
    const properties = [];
    for (const child of children) {
        if (!child.isSuccessful || !child.artifact) {
            if (child.structuredOutcome)
                return { content: child.structuredOutcome.clone() };
            throw rejection(child.errorMessage ?? 'A delegated control Agent did not produce a result.', 'control_agent_failed', [['childRunId', runIdentity(child.runId)], ['ErrorCode', nativeFormLiteral(child.errorCode ?? null)], ['StructuredOutcome', null]]);
        }
        requireFormMutation(child.resumeData, 'Delegated control result is missing placement data.');
        const placement = deserializeNativeJson(child.resumeData.getRawText(), placementType, 'context');
        requireFormMutation(placement, 'Delegated control placement data is invalid.');
        if (placement.Kind === 'property') {
            const result = special(child, placement, context);
            requireFormMutation(placement.PropertyPath !== null, 'Delegated property path is missing.');
            properties.push({ controlId: placement.ControlId, path: placement.PropertyPath, value: result });
            continue;
        }
        requireFormMutation(placement.Kind === 'control', `Unsupported delegated control result kind '${placement.Kind}'.`);
        const root = parse(child.artifact.content, context), control = nativeFormObject(root);
        if (!control && !isNativeFormNull(root))
            throw new FormMutationError("The node must be of type 'JsonObject'.");
        requireFormMutation(control, 'Delegated control artifact must be an object.');
        const id = required(control, 'id', 'Delegated control artifact'), type = required(control, 'type', 'Delegated control artifact');
        if (type !== placement.Type && !(placement.Type === 'collection' && compatible(control)))
            throw rejection('Delegated control Agent returned a control with a different type.', 'control_type_changed', [['expectedType', nativeFormLiteral(placement.Type)], ['actualType', nativeFormLiteral(type)], ['childRunId', runIdentity(child.runId)]]);
        requireFormMutation(control.get('attrs') instanceof Map || control.get('attrs') instanceof NativeJsonElement && control.get('attrs').valueKind === 'Object', 'Delegated control artifact must contain an attrs object.');
        presentation(control, placement);
        controls.push({ placement, id, control, summary: completionSummary(child) });
    }
    const value = typeof source === 'function' ? source() : source;
    requireFormMutation(!isNativeFormNull(value), 'Workflow form definition is unavailable during continuation.');
    const definition = nativeFormObject(value instanceof NativeJsonElement
        ? parse(value.getRawText(), context) : cloneNativeFormNode(value));
    requireFormMutation(definition, "The node must be of type 'JsonObject'.");
    requireFormMutation(state.Direct !== null, "Value cannot be null. (Parameter 'source')");
    const placed = [...state.Direct];
    for (const completed of [...controls].sort((a, b) => a.placement.DisplayIndex - b.placement.DisplayIndex)) {
        requireFormMutation(completed.placement.Target !== null, 'Object reference not set to an instance of an object.');
        requireFormMutation(completed.placement.Target.Kind === 'parent', 'Delegated control placement target must be a parent control.');
        const parentId = completed.placement.Target.Id;
        const parent = findControl(definition, parentId);
        requireFormMutation(parent, `Control parent '${parentId}' was not found.`);
        const childNodes = nativeFormArrayProperty(parent, 'children');
        if (!childNodes && parent.has('children') && parent.get('children') instanceof NativeJsonElement && parent.get('children').valueKind !== 'Null')
            throw new FormMutationError("The node must be of type 'JsonArray'.");
        requireFormMutation(childNodes, 'Delegated control parent must contain a children array.');
        if (findControl(definition, completed.id))
            throw rejection('Delegated control Agent returned an ID that already exists in the form.', 'control_id_conflict', [['id', nativeFormLiteral(completed.id)]]);
        const indexOf = (id) => { const found = nativeFormFindById(childNodes, id); return found?.parent === undefined ? found?.index ?? -1 : -1; };
        const next = placed.filter(item => item.ParentControlId === parentId && item.DisplayIndex > completed.placement.DisplayIndex).sort((a, b) => a.DisplayIndex - b.DisplayIndex)[0];
        const previous = placed.filter(item => item.ParentControlId === parentId && item.DisplayIndex < completed.placement.DisplayIndex).sort((a, b) => b.DisplayIndex - a.DisplayIndex)[0];
        const index = next && indexOf(next.Id) >= 0 ? indexOf(next.Id) : previous && indexOf(previous.Id) >= 0 ? indexOf(previous.Id) + 1 : childNodes.length;
        childNodes.splice(index, 0, completed.control);
        placed.push({ ParentControlId: parentId, DisplayIndex: completed.placement.DisplayIndex, Id: completed.id });
    }
    for (const property of properties) {
        const control = findControl(definition, property.controlId);
        requireFormMutation(control, `Control '${property.controlId}' was not found.`);
        nativeFormPointerSet(control, property.path, property.value);
    }
    const definitionRaw = serializeNativeFormDefinition(definition);
    // Source publishes before constructing its return value; late failures retain that published definition.
    if (state.ExistingControlIds === null)
        return { definition, definitionRaw, error: new FormMutationError("Value cannot be null. (Parameter 'first')") };
    return { definition, definitionRaw, content: { SectionId: state.SectionId, Reused: state.Reused, ids: state.ContentAreaIds,
            controlIds: [...state.ExistingControlIds, ...state.Direct.map(item => item.Id), ...controls.map(item => item.id)],
            completionSummaries: [...controls].sort((a, b) => a.placement.DisplayIndex - b.placement.DisplayIndex).map(item => ({ controlId: item.id, summary: item.summary })) } };
}
