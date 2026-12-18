import { assertJson, requireValue } from '../../../contracts/values.js';
import { calculationMatchesCatalogReference } from './calculation.js';
import { nativeRecord } from '../../json-schema-value.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
const record = (value) => nativeRecord(value);
const rows = (value) => Array.isArray(value) ? value.filter(record) : [];
const text = (value) => typeof value === 'string' && !isBuilderWhitespace(value) ? value : undefined;
const named = (value, ...keys) => keys.map(key => text(value[key])).find(value => value !== undefined);
const typed = (value, name) => value[name];
const obj = (value) => record(value) ? value : {};
const firstProperty = (value, primary, alias) => Object.hasOwn(value, primary) ? value[primary] : value[alias];
const exactStrings = (reference, expected) => Object.entries(expected).every(([key, value]) => value !== undefined && reference[key] === value);
const variableName = (value) => value?.startsWith('Workflow Variables:') ? value : 'Workflow Variables:' + (value ?? '');
function lastMatching(frames, predicate) {
    for (let i = frames.length - 1; i >= 0; i--)
        if (predicate(frames[i]))
            return frames[i];
    return undefined;
}
const last = (frames, kind) => lastMatching(frames, frame => frame.kind === kind);
const data = (frames, kind) => obj(last(frames, kind)?.data);
export function formulaWorkflowVariables(frames) {
    return obj(typed(data(frames, 'workflow'), 'Variables'));
}
/** GetRequired intentionally uses the first Workflow frame; current token normalization uses the last. */
export function requiredFormulaWorkflowVariables(frames) {
    const first = frames.find(frame => frame.kind === 'workflow');
    return obj(obj(first?.data).Variables);
}
const variables = (frames, kind) => obj(typed(data(frames, kind), 'Variables'));
const variableRows = (value, name) => rows(typed(value, name));
const fieldScopes = new Set(['list.field', 'list.form', 'list.workflow', 'list.workflow.form']);
const controls = new Map([['workflow.form.control.collection', 'collection'], ['workflow.form.control.list', 'sublist'], ['workflow.form.control.kanban', 'kanban'], ['workflow.form.control.gantt', 'gantt']]);
/** Business surface is derived from the trusted frame chain, independently of generated Formula tokens. */
export function resolveFormulaScope(frames) {
    assertJson(frames);
    return resolveFormulaScopeValues(frames);
}
/** Frames have already been converted by the original owner DTO reader; raw value members remain native. */
export function resolveFormulaScopeValues(frames, workflowTypeOverride) {
    const workflow = data(frames, 'workflow'), workflowType = workflowTypeOverride === undefined
        ? Object.hasOwn(workflow, 'WorkflowType') ? workflow.WorkflowType : workflow.workflowType : workflowTypeOverride;
    const nonWorkflowForm = frames.some(frame => ['dashboard', 'datalist.form'].includes(frame.kind));
    for (const frame of [...frames].reverse()) {
        const kind = frame.kind;
        if (nonWorkflowForm && (kind === 'workflow.form.control' || kind.startsWith('workflow.form.control.')))
            continue;
        if (['workflow.formula', 'workflow.control.schema', 'workflow.control.style-parent', 'workflow.node.references'].includes(kind))
            continue;
        const parts = kind.split('.').filter(Boolean), first = parts[0];
        if (first === 'datareport')
            return 'datareport';
        if (['akagent', 'copilot'].includes(first ?? ''))
            return 'akagent';
        if (first === 'datalist')
            return parts[1] === 'form' ? 'list.form' : 'list.field';
        if (first === 'list')
            return parts[1] === 'form' ? 'list.form' : parts[1] === 'workflow' ? 'list.workflow' : 'list.field';
        if (first === 'dashboard')
            return 'dashboard';
        if (first === 'workflow')
            return workflowType === 1 ? parts[1] === 'form' ? 'list.workflow.form' : 'list.workflow' : parts[1] === 'form' ? 'workflow.form' : 'workflow';
    }
    return workflowType === 1 ? 'list.workflow' : 'workflow';
}
export function resolveFormulaContextKind(frames) {
    const invocation = data(frames, 'workflow.formula.invocation');
    if (invocation.formulaSurface === 'approval-log-row')
        return 'approval-log-row';
    const action = lastMatching(frames, frame => ['workflow.form.action', 'datalist.form.action'].includes(frame.kind));
    if (action)
        return obj(action.data).type === 'coll' ? 'collection' : obj(action.data).type === 'list' ? 'sublist' : 'general';
    const control = lastMatching(frames, frame => controls.has(frame.kind));
    return control ? controls.get(control.kind) : 'general';
}
function ruleObject(field) {
    const value = firstProperty(field, 'Rules', 'rules');
    if (record(value))
        return value;
    if (typeof value !== 'string' || isBuilderWhitespace(value))
        return undefined;
    try {
        const parsed = JSON.parse(value);
        return record(parsed) ? parsed : undefined;
    }
    catch (error) {
        if (!(error instanceof SyntaxError))
            throw error;
        return undefined;
    }
}
export function buildFormulaContextReferences(frames, scope = resolveFormulaScope(frames), contextKind = resolveFormulaContextKind(frames)) {
    const references = [], addSublist = (ctx, id, name, valueType) => references.push({ source: 'sublistField', token: { type: 'expr', exprType: 'variable_ctx', valueType, id, ctx, name: 'Current object:' + name } });
    if (scope === 'datareport') {
        for (const field of rows(typed(data(frames, 'datareport.component-output'), 'fields'))) {
            const id = text(typed(field, 'id')), name = text(typed(field, 'name')), valueType = text(typed(field, 'valueType'));
            if (id && name && valueType)
                references.push({ source: 'dataReportField', valueType, token: { id, exprType: 'list_field', type: 'expr', name } });
        }
        return references;
    }
    if (scope === 'akagent') {
        const frame = data(frames, 'akagent'), declaredDraft = firstProperty(frame, 'Draft', 'draft'), draft = record(declaredDraft) ? declaredDraft : frame;
        for (const variable of rows(firstProperty(draft, 'InputVariables', 'inputVariables')))
            if (text(variable.id) && ['text', 'number', 'boolean', 'date', 'file', 'img', 'richtext'].includes(String(variable.type)))
                references.push({ source: 'akAgentInputVariable', token: { exprType: 'agent_ctx', valueType: variable.type, id: variable.id, ctx: 'agent_input', type: 'expr', name: 'Input variables:' + variable.id } });
        return references;
    }
    const fields = rows(data(frames, 'datalist').fields);
    if (contextKind === 'sublist') {
        if (scope === 'list.form') {
            for (const field of fields)
                if (field.Type === 'list' && text(field.FieldName))
                    for (const variable of rows(ruleObject(field)?.['list-variables']))
                        if (text(variable.id) && text(variable.name) && text(variable.type))
                            addSublist(field.FieldName, variable.id, variable.name, variable.type);
        }
        else if (['workflow.form', 'list.workflow.form'].includes(scope)) {
            const vars = formulaWorkflowVariables(frames), lists = variableRows(vars, 'listref');
            for (const variable of variableRows(vars, 'basic'))
                if (typed(variable, 'type') === 'list' && text(typed(variable, 'value'))) {
                    const matches = lists.filter(list => typed(list, 'id') === typed(variable, 'value'));
                    if (matches.length === 1)
                        for (const field of variableRows(matches[0], 'fields'))
                            addSublist(String(typed(variable, 'id')), String(typed(field, 'id')), String(typed(field, 'name')), String(typed(field, 'type')));
                }
        }
    }
    if (!fieldScopes.has(scope))
        return references;
    for (const field of fields)
        if (['Type', 'FieldName', 'InternalName', 'DisplayName'].every(name => text(field[name]))) {
            const token = { type: 'expr', exprType: 'list_field', valueType: field.Type, prop: field.FieldName, id: field.InternalName, name: 'List Fields:' + field.DisplayName };
            if (isListFieldReference(frames, token))
                references.push({ source: 'listField', token });
        }
    return references;
}
function currentField(frames, reference) {
    const frame = data(frames, 'datalist.field'), target = frame.targetField;
    const candidate = record(target) ? target : frame;
    const full = ['Type', 'DisplayName', 'FieldID', 'FieldName', 'FieldType', 'InternalName'].every(name => typed(candidate, name) !== undefined);
    const fieldName = full ? text(typed(candidate, 'FieldName')) : text(firstProperty(frame, 'fieldName', 'FieldName'));
    const internalName = full ? text(typed(candidate, 'InternalName')) : text(firstProperty(frame, 'internalName', 'InternalName'));
    const fieldId = full ? text(typed(candidate, 'FieldID')) : text(firstProperty(frame, 'fieldId', 'FieldID'));
    return !!(fieldName && reference.prop === fieldName || internalName && reference.id === internalName || fieldId && reference.id === fieldId);
}
function isListFieldReference(frames, reference) {
    if (currentField(frames, reference) || Object.hasOwn(reference, 'key') || Object.hasOwn(reference, 'ctx'))
        return false;
    return rows(data(frames, 'datalist').fields).some(field => ['Type', 'FieldName', 'InternalName', 'DisplayName'].every(name => text(field[name]))
        && exactStrings(reference, { type: 'expr', exprType: 'list_field', valueType: text(field.Type), prop: text(field.FieldName), id: text(field.InternalName), name: 'List Fields:' + field.DisplayName }));
}
function nodeReference(frames, reference) {
    const allowed = { event: ['SignalEvent'], loop: ['Loop'], loop_ctx: ['Loop'], datalist: ['ContentList'], task: ['CandidateTask', 'MultiAssignmentTask'] };
    const types = allowed[String(reference.exprType)];
    if (!types)
        return true;
    const frame = last(frames, 'workflow.node.references');
    if (!frame)
        return true;
    const value = obj(frame.data), id = text(reference.id), requireName = reference.exprType !== 'loop_ctx';
    if (!id || requireName && !text(reference.name))
        return false;
    return rows(firstProperty(value, 'Nodes', 'nodes')).some(node => {
        const nodeId = named(node, 'Id', 'id'), name = named(node, 'Name', 'name'), type = named(node, 'Type', 'type');
        return !!(nodeId && name && type && types.includes(type) && id === nodeId && (!requireName || String(reference.name).startsWith(name + ':')));
    });
}
function contextId(reference, vars, name, prefix) {
    return variableRows(vars, name).some(variable => exactStrings(reference, { type: 'expr', exprType: 'variable', valueType: 'string', id: prefix + typed(variable, 'id'), name: text(typed(variable, 'id')) }) && !Object.hasOwn(reference, 'key') && !Object.hasOwn(reference, 'ctx'));
}
function workflowVariable(frames, reference) {
    requireValue(last(frames, 'workflow'), 'WorkflowFormulaContextMissing', 'frames');
    const vars = requiredFormulaWorkflowVariables(frames), basic = variableRows(vars, 'basic'), lists = variableRows(vars, 'listref');
    const matches = (variable, type) => exactStrings(reference, { type: 'expr', exprType: 'variable', valueType: type, id: text(typed(variable, 'id')), name: variableName(text(typed(variable, 'name'))) }) && !Object.hasOwn(reference, 'key') && !Object.hasOwn(reference, 'ctx');
    return basic.some(variable => matches(variable, String(typed(variable, 'type'))))
        || lists.some(list => !basic.some(variable => typed(variable, 'type') === 'list' && typed(variable, 'value') === typed(list, 'id')) && matches(list, 'list'))
        || contextId(reference, vars, 'tempVars', '__temp_');
}
/** FormulaToolResources.IsReferenceValid: authoritative context metadata plus the exact Catalog templates. */
export function isFormulaReferenceValid(frames, catalog, reference, scope = resolveFormulaScope(frames), contextKind = resolveFormulaContextKind(frames)) {
    if (!record(reference) || typeof reference.exprType !== 'string' || !nodeReference(frames, reference))
        return false;
    const matchesCatalog = () => calculationMatchesCatalogReference(catalog, reference, scope, contextKind), id = text(reference.id);
    if (reference.exprType === 'variable') {
        if (scope === 'dashboard' || scope === 'list.form' && (id?.startsWith('__temp_') || id?.startsWith('__filter_'))) {
            const vars = variables(frames, scope === 'dashboard' ? 'dashboard' : 'datalist.form');
            return (contextId(reference, vars, 'tempVars', '__temp_') || contextId(reference, vars, 'filter', '__filter_')) && matchesCatalog();
        }
        if (scope === 'workflow.form' && id?.startsWith('__filter_'))
            return contextId(reference, requiredFormulaWorkflowVariables(frames), 'filter', '__filter_') && matchesCatalog();
        if (['list.form', 'list.workflow.form'].includes(scope) && (id?.startsWith('__filter_') || id?.startsWith('__temp_')))
            return matchesCatalog();
        return workflowVariable(frames, reference);
    }
    if (reference.exprType === 'agent_ctx')
        return scope === 'akagent' && Object.keys(reference).length === 6
            && Object.keys(reference).every(name => ['exprType', 'valueType', 'id', 'ctx', 'type', 'name'].includes(name))
            && buildFormulaContextReferences(frames, scope).some(item => exactStrings(reference, item.token)) && matchesCatalog();
    if (reference.exprType === 'list_field') {
        const contextMatch = scope === 'datareport' ? Object.keys(reference).length === 4
            && Object.keys(reference).every(name => ['id', 'exprType', 'type', 'name'].includes(name))
            && buildFormulaContextReferences(frames, scope).some(item => exactStrings(reference, item.token)) : isListFieldReference(frames, reference);
        return contextMatch && matchesCatalog();
    }
    if (reference.exprType === 'variable_ctx' && contextKind === 'sublist')
        return !Object.hasOwn(reference, 'key') && !Object.hasOwn(reference, 'prop')
            && buildFormulaContextReferences(frames, scope, contextKind).filter(item => item.source === 'sublistField')
                .some(item => Object.values(item.token).every(value => typeof value === 'string' && !isBuilderWhitespace(value)) && exactStrings(reference, item.token)) && matchesCatalog();
    return matchesCatalog();
}
