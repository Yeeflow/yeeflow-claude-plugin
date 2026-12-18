import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { nativeRecord, readNativeValue } from '../../json-schema-value.js';
import { calculationMatchesCatalogReference } from './calculation.js';
import { NativeFormulaContextError, formulaNullReference, nativeDataReportFieldReference, nativeFormulaFormVariableReference, nativeFormulaTargetField, nativeWorkflowFilterReference, nativeWorkflowVariableReference } from './formula-native-context.js';
import { nativeFormulaFrameData } from './formula-native-context.js';
const record = (value) => value !== undefined && nativeRecord(value);
const text = (value) => typeof value === 'string' && !isBuilderWhitespace(value) ? value : undefined;
const exact = (value, name, expected) => typeof value[name] === 'string' && value[name] === expected;
const noProperty = (value, ...names) => names.every(name => !Object.hasOwn(value, name));
const firstProperty = (value, first, second) => Object.hasOwn(value, first) ? value[first] : value[second];
const last = (frames, kind) => [...frames].reverse().find(frame => frame.kind === kind);
const objectData = (frames, kind) => {
    const value = last(frames, kind)?.data;
    return record(value) ? value : undefined;
};
const rawFields = (frames) => {
    const value = objectData(frames, 'datalist')?.fields;
    return Array.isArray(value) ? value.filter(record) : [];
};
function typedMember(value, name) {
    if (value === null)
        formulaNullReference();
    return value[name];
}
function typedSequence(value) {
    if (value === null)
        formulaNullReference();
    return value;
}
function uniqueListReferences(value) {
    if (value === null)
        throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
    const groups = new Map();
    for (const item of typedSequence(value)) {
        const id = typedMember(item, 'id'), previous = groups.get(id);
        if (previous)
            previous.count++;
        else
            groups.set(id, { count: 1, value: item });
    }
    const unique = new Map();
    for (const [id, group] of groups)
        if (group.count === 1) {
            if (id === null)
                throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
            unique.set(id, group.value);
        }
    return unique;
}
function rulesObject(field) {
    const rules = firstProperty(field, 'Rules', 'rules');
    if (record(rules))
        return rules;
    if (typeof rules !== 'string' || isBuilderWhitespace(rules))
        return undefined;
    try {
        const element = new NativeJsonElement(rules);
        return element.valueKind === 'Object' ? readNativeValue(element.getRawText()) : undefined;
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return undefined;
    }
}
/** FormulaToolResources.IsNodeReferenceValid consumes raw node metadata, not the Workflow owner DTO. */
export function nativeFormulaNodeReference(frames, token) {
    const allowed = { event: ['SignalEvent'], loop: ['Loop'], loop_ctx: ['Loop'],
        datalist: ['ContentList'], task: ['CandidateTask', 'MultiAssignmentTask'] };
    const types = typeof token.exprType === 'string' && Object.hasOwn(allowed, token.exprType) ? allowed[token.exprType] : undefined;
    if (!types)
        return true;
    const frame = last(frames, 'workflow.node.references');
    if (!frame)
        return true;
    const data = frame.data, id = text(token.id), requireName = token.exprType !== 'loop_ctx';
    if (!record(data) || !id || requireName && !text(token.name))
        return false;
    const nodes = firstProperty(data, 'Nodes', 'nodes');
    if (!Array.isArray(nodes))
        return false;
    return nodes.some(node => {
        if (!record(node))
            return false;
        // The two-name TryGetNonEmptyString overload tries the second name when the first is empty/invalid.
        const nodeId = text(node.Id) ?? text(node.id), name = text(node.Name) ?? text(node.name), type = text(node.Type) ?? text(node.type);
        return !!(nodeId && name && type && types.includes(type) && id === nodeId
            && (!requireName || token.name.startsWith(name + ':')));
    });
}
function currentListField(frames, reference, codec) {
    const frame = last(frames, 'datalist.field'), target = nativeFormulaTargetField(frame, codec);
    if (target)
        return exact(reference, 'prop', target.FieldName) || exact(reference, 'id', target.InternalName) || exact(reference, 'id', target.FieldId);
    const data = frame?.data;
    if (!record(data))
        return false;
    return exact(reference, 'prop', text(firstProperty(data, 'fieldName', 'FieldName')))
        || exact(reference, 'id', text(firstProperty(data, 'internalName', 'InternalName')))
        || exact(reference, 'id', text(firstProperty(data, 'fieldId', 'FieldID')));
}
export function nativeFormulaListFieldReference(frames, token, codec) {
    if (currentListField(frames, token, codec))
        return false;
    return rawFields(frames).some(field => text(field.Type) && text(field.FieldName) && text(field.InternalName) && text(field.DisplayName)
        && exact(token, 'type', 'expr') && exact(token, 'exprType', 'list_field') && exact(token, 'valueType', field.Type)
        && exact(token, 'prop', field.FieldName) && exact(token, 'id', field.InternalName)
        && exact(token, 'name', 'List Fields:' + field.DisplayName) && noProperty(token, 'key', 'ctx'));
}
/** Original IsListFieldReference over the shared raw JsonElement, retaining TryGetProperty errors and short circuits. */
export function nativeFormulaListFieldReferenceElement(frames, reference, codec) {
    const hasExact = (name, expected) => {
        const value = reference.tryGetProperty(name);
        return value?.valueKind === 'String' && value.getString() === expected;
    };
    const optional = (data, first, second = first) => {
        const value = data.tryGetProperty(first) ?? data.tryGetProperty(second), content = value?.valueKind === 'String' ? value.getString() : null;
        return content === null || isBuilderWhitespace(content) ? null : content;
    };
    const current = last(frames, 'datalist.field'), target = nativeFormulaTargetField(current, codec);
    if (target !== null) {
        if (hasExact('prop', target.FieldName) || hasExact('id', target.InternalName) || hasExact('id', target.FieldId))
            return false;
    }
    else {
        const data = current === undefined ? null : nativeFormulaFrameData(current);
        if (data?.valueKind === 'Object') {
            const name = optional(data, 'fieldName', 'FieldName'), internal = optional(data, 'internalName', 'InternalName'), id = optional(data, 'fieldId', 'FieldID');
            if (name !== null && hasExact('prop', name) || internal !== null && hasExact('id', internal) || id !== null && hasExact('id', id))
                return false;
        }
    }
    const owner = last(frames, 'datalist'), data = owner === undefined ? null : nativeFormulaFrameData(owner);
    const fields = data?.valueKind === 'Object' ? data.tryGetProperty('fields') : undefined;
    if (fields?.valueKind !== 'Array')
        return false;
    for (const field of fields.enumerateArray()) {
        if (field.valueKind !== 'Object')
            continue;
        const type = optional(field, 'Type');
        if (type === null)
            continue;
        const name = optional(field, 'FieldName');
        if (name === null)
            continue;
        const internal = optional(field, 'InternalName');
        if (internal === null)
            continue;
        const display = optional(field, 'DisplayName');
        if (display === null)
            continue;
        if (hasExact('type', 'expr') && hasExact('exprType', 'list_field') && hasExact('valueType', type)
            && hasExact('prop', name) && hasExact('id', internal) && hasExact('name', 'List Fields:' + display)
            && reference.tryGetProperty('key') === undefined && reference.tryGetProperty('ctx') === undefined)
            return true;
    }
    return false;
}
/** Complete BuildContextReferences business branches; typed owner reads keep their original null failures. */
export function buildNativeFormulaContextReferences(frames, scope, contextKind = 'general', codec) {
    const references = [];
    const addSublist = (ctx, id, name, valueType) => references.push({ source: 'sublistField',
        token: { type: 'expr', exprType: 'variable_ctx', valueType, id, ctx, name: 'Current object:' + (name ?? '') } });
    if (scope === 'datareport') {
        const data = last(frames, 'datareport.component-output')?.data;
        if (data === null || data === undefined)
            return references;
        for (const field of typedSequence(data.fields)) {
            const id = typedMember(field, 'id'), name = typedMember(field, 'name'), valueType = typedMember(field, 'valueType');
            if (!text(id) || !text(name) || !text(valueType))
                continue;
            const token = { id, exprType: 'list_field', type: 'expr', name };
            if (nativeDataReportFieldReference(frames, token))
                references.push({ source: 'dataReportField', valueType: valueType, token });
        }
        return references;
    }
    if (scope === 'akagent') {
        const data = objectData(frames, 'akagent');
        if (!data)
            return references;
        const declared = firstProperty(data, 'Draft', 'draft'), draft = record(declared) ? declared : data;
        const variables = firstProperty(draft, 'InputVariables', 'inputVariables');
        if (!Array.isArray(variables))
            return references;
        for (const variable of variables)
            if (record(variable)) {
                const id = text(variable.id), valueType = text(variable.type);
                if (id && valueType && ['text', 'number', 'boolean', 'date', 'file', 'img', 'richtext'].includes(valueType))
                    references.push({ source: 'akAgentInputVariable', token: { exprType: 'agent_ctx', valueType, id,
                            ctx: 'agent_input', type: 'expr', name: 'Input variables:' + id } });
            }
        return references;
    }
    if (contextKind === 'sublist') {
        if (scope === 'list.form') {
            for (const field of rawFields(frames))
                if (field.Type === 'list' && text(field.FieldName)) {
                    const variables = rulesObject(field)?.['list-variables'];
                    if (!Array.isArray(variables))
                        continue;
                    for (const variable of variables)
                        if (record(variable) && text(variable.id) && text(variable.name) && text(variable.type))
                            addSublist(field.FieldName, variable.id, variable.name, variable.type);
                }
        }
        else if (scope === 'workflow.form' || scope === 'list.workflow.form') {
            const data = last(frames, 'workflow')?.data;
            if (data !== null && data !== undefined) {
                const vars = typedMember(data, 'Variables');
                const lists = uniqueListReferences(typedMember(vars, 'listref'));
                for (const variable of typedSequence(typedMember(vars, 'basic'))) {
                    if (typedMember(variable, 'type') !== 'list')
                        continue;
                    const value = typedMember(variable, 'value'), list = typeof value === 'string' && text(value) ? lists.get(value) : undefined;
                    if (!list)
                        continue;
                    for (const field of typedSequence(list.fields))
                        addSublist(typedMember(variable, 'id'), typedMember(field, 'id'), typedMember(field, 'name'), typedMember(field, 'type'));
                }
            }
        }
    }
    if (!['list.field', 'list.form', 'list.workflow', 'list.workflow.form'].includes(scope))
        return references;
    for (const field of rawFields(frames))
        if (text(field.Type) && text(field.FieldName) && text(field.InternalName) && text(field.DisplayName)) {
            const token = { type: 'expr', exprType: 'list_field', valueType: field.Type, prop: field.FieldName, id: field.InternalName,
                name: 'List Fields:' + field.DisplayName };
            if (nativeFormulaListFieldReference(frames, token, codec))
                references.push({ source: 'listField', token });
        }
    return references;
}
/** IsReferenceValid follows the original node guard, owner branch, then Catalog short circuit. */
export function isNativeFormulaReferenceValid(frames, catalog, token, scope, contextKind, codec) {
    if (typeof token.exprType !== 'string' || !nativeFormulaNodeReference(frames, token))
        return false;
    const catalogMatch = () => calculationMatchesCatalogReference(catalog, token, scope, contextKind), id = text(token.id);
    if (token.exprType === 'variable') {
        if (scope === 'dashboard')
            return nativeFormulaFormVariableReference(frames, token, 'dashboard') && catalogMatch();
        if (scope === 'list.form' && (id?.startsWith('__temp_') || id?.startsWith('__filter_')))
            return nativeFormulaFormVariableReference(frames, token, 'datalist.form') && catalogMatch();
        if (scope === 'workflow.form' && id?.startsWith('__filter_'))
            return nativeWorkflowFilterReference(frames, token) && catalogMatch();
        if ((scope === 'list.form' || scope === 'list.workflow.form') && (id?.startsWith('__temp_') || id?.startsWith('__filter_')))
            return catalogMatch();
        return nativeWorkflowVariableReference(frames, token);
    }
    if (token.exprType === 'agent_ctx') {
        const names = ['exprType', 'valueType', 'id', 'ctx', 'type', 'name'];
        return scope === 'akagent' && Object.keys(token).length === names.length && noUnexpectedProperties(token, names)
            && buildNativeFormulaContextReferences(frames, 'akagent').some(item => item.source === 'akAgentInputVariable'
                && names.every(name => text(item.token[name]) !== undefined && exact(token, name, item.token[name]))) && catalogMatch();
    }
    if (token.exprType === 'list_field')
        return (scope === 'datareport' ? nativeDataReportFieldReference(frames, token)
            : nativeFormulaListFieldReference(frames, token, codec)) && catalogMatch();
    if (token.exprType === 'variable_ctx' && contextKind === 'sublist')
        return buildNativeFormulaContextReferences(frames, scope, 'sublist', codec)
            .some(item => item.source === 'sublistField' && ['valueType', 'id', 'ctx', 'name'].every(name => text(item.token[name]) !== undefined)
            && ['type', 'exprType', 'valueType', 'id', 'ctx', 'name'].every(name => exact(token, name, item.token[name]))
            && noProperty(token, 'key', 'prop')) && catalogMatch();
    return catalogMatch();
}
const noUnexpectedProperties = (value, names) => Object.keys(value).every(name => names.includes(name));
