import { NativeJsonElement } from '../../native-json-element.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { hasNativeFormText, trimNativeFormText } from '../form/native-text.js';
import { nativeFormDomView } from '../form/native-node.js';
export const nativeDataListFieldDefinitionJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.DataListFieldDefinition', extensionData: 'AdditionalProperties',
    members: [
        { name: 'Type', type: { kind: 'string' }, required: true },
        { name: 'DisplayName', type: { kind: 'string' }, required: true },
        { name: 'FieldId', jsonName: 'FieldID', type: { kind: 'string' }, required: true },
        { name: 'FieldName', type: { kind: 'string' }, required: true },
        { name: 'FieldType', type: { kind: 'string' }, required: true },
        { name: 'FieldIndex', type: { kind: 'int32' } },
        { name: 'InternalName', type: { kind: 'string' }, required: true },
        { name: 'IsFilter', type: { kind: 'boolean' } },
        { name: 'IsSystem', type: { kind: 'boolean' } },
        { name: 'IsUnique', type: { kind: 'boolean' } },
        { name: 'Status', type: { kind: 'int32' } },
        { name: 'Rules', type: { kind: 'json-element' }, defaultValue: new NativeJsonElement('{}') },
        { name: 'DefaultValue', type: { kind: 'json-element', nullable: true }, ignore: 'null' },
    ],
};
export function readNativeDataListFieldDefinition(text) {
    const field = deserializeNativeJson(text, nativeDataListFieldDefinitionJsonType, 'context');
    return normalizeNativeDataListFieldDefinition(field);
}
/** Shared by the original containing Context Frame DTO after its nested fields deserialize. */
export function normalizeNativeDataListFieldDefinition(field) {
    if (!field)
        return null;
    if (field.Rules.valueKind === 'Undefined' || field.Rules.valueKind === 'Null')
        field.Rules = new NativeJsonElement('{}');
    field.AdditionalProperties ??= new Map();
    return field;
}
export function writeNativeDataListFieldDefinition(field) {
    return serializeNativeJson(field, nativeDataListFieldDefinitionJsonType, 'context');
}
/** Original field references compare stored names verbatim using Ordinal, after trimming the request. */
export function resolveNativeDataListFormField(fields, reference) {
    if (reference === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const normalized = trimNativeFormText(reference);
    if (normalized.length === 0)
        throw new NativeChildRuntimeError('ArgumentException', 'Each list field reference must be non-empty.');
    if (fields === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    const matches = [];
    for (const field of fields) {
        if (field === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (field.DisplayName === normalized || field.InternalName === normalized || field.FieldName === normalized || field.FieldId === normalized)
            matches.push(field);
    }
    if (matches.length === 0)
        throw new NativeChildRuntimeError('InvalidOperationException', `Data List field '${reference}' was not found in the trusted datalist Context Frame.`);
    if (matches.length > 1)
        throw new NativeChildRuntimeError('InvalidOperationException', `Data List field reference '${reference}' is ambiguous; use InternalName or FieldName.`);
    return matches[0];
}
function formRulesViews(node, hashContext) {
    const Node = node ?? new NativeJsonDomObject(undefined, undefined, hashContext);
    return { Node, Element: Node.underlyingElement ?? new NativeJsonElement('{}') };
}
/** One original ParseRules algorithm serves the physical DOM and the legacy raw Element view. */
function parseFormRulesViews(rules, hashContext) {
    if (rules.valueKind === 'Object')
        return formRulesViews(NativeJsonDomNode.parse(rules.getRawText(), undefined, {}, hashContext)?.asObject(), hashContext);
    if (rules.valueKind === 'String') {
        const text = rules.getString();
        if (hasNativeFormText(text)) {
            try {
                return formRulesViews(NativeJsonDomNode.parse(text, undefined, {}, hashContext)?.asObject(), hashContext);
            }
            catch (error) {
                if (!(error instanceof NativeJsonParseError))
                    throw error;
            }
        }
    }
    return formRulesViews(undefined, hashContext);
}
/** Casts stay lazy; only malformed serialized JSON is swallowed. */
export function parseNativeDataListFormRules(rules, hashContext) {
    return parseFormRulesViews(rules, hashContext).Node;
}
function workflowFieldControlMembers(field, nextGuid, hashContext) {
    if (field === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const rules = parseFormRulesViews(field.Rules, hashContext);
    // ParseRules is eager. The first iteration requests Guid.NewGuid after the
    // caller constructs its container, before reading the remaining field members.
    return (function* () {
        yield { Name: 'id', Type: 'string', Value: nextGuid() };
        yield { Name: 'type', Type: 'string', Value: field.Type };
        yield { Name: 'label', Type: 'string', Value: field.DisplayName };
        yield { Name: 'attrs', Type: 'rules', Value: rules };
        yield { Name: 'isListControl', Type: 'boolean', Value: true };
        yield { Name: 'identifier', Type: 'string', Value: field.FieldName };
        yield { Name: 'InternalName', Type: 'string', Value: field.InternalName };
        yield { Name: 'fieldID', Type: 'string', Value: field.FieldId };
        yield { Name: 'binding', Type: 'string', Value: '____customListFields_' + (field.InternalName ?? '') };
    })();
}
function workflowFieldMemberNode(member, hashContext) {
    return member.Type === 'rules' ? member.Value.Node : NativeJsonDomValue.create(member.Value, member.Type === 'boolean' ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.string, undefined, hashContext);
}
/** Entire original conversion; Guid.NewGuid is requested only after ParseRules completes. */
export function convertNativeDataListFieldToWorkflowFormControl(field, nextGuid, hashContext) {
    const members = workflowFieldControlMembers(field, nextGuid, hashContext);
    const control = new NativeJsonDomObject(undefined, undefined, hashContext);
    for (const member of members)
        control.set(member.Name, workflowFieldMemberNode(member, hashContext));
    return control;
}
/** Legacy two-argument Map/Element adapter; no Host, writer, reparse or second generation algorithm. */
export function nativeDataListWorkflowFieldControl(field, id) {
    const members = workflowFieldControlMembers(field, () => id), control = new Map();
    for (const member of members)
        control.set(member.Name, member.Type === 'rules' ? member.Value.Element
            : nativeFormDomView(workflowFieldMemberNode(member)));
    return control;
}
