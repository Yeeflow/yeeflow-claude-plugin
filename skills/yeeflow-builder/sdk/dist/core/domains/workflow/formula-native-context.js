import { ProtocolError } from '../../../contracts/values.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { deserializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { readNativeValue } from '../../json-schema-value.js';
import { resolveFormulaScopeValues } from './formula-context.js';
export class NativeFormulaContextError extends Error {
    exceptionType;
    nativeMessage;
    constructor(exceptionType, message) {
        super(message);
        this.exceptionType = exceptionType;
        this.nativeMessage = message;
    }
}
export function formulaNullReference() {
    throw new NativeFormulaContextError('NullReferenceException', 'Object reference not set to an instance of an object.');
}
const ns = 'Akmii.AIBuilder.Engine.Context.', string = { kind: 'string' }, int = { kind: 'int32' };
const raw = { kind: 'json-element', nullable: true };
const strings = (names) => names.map(name => ({ name, type: string }));
const variable = { kind: 'object', name: ns + 'AIWorkflowVariableContext', constructorParameters: true, extensionData: 'ExtensionData', members: [...['Id', 'Name', 'Type'].map(name => ({ name, jsonName: name.toLowerCase(), type: string })), { name: 'Value', jsonName: 'value', type: raw }] };
const list = { kind: 'object', name: ns + 'AIWorkflowListReferenceContext', constructorParameters: true, extensionData: 'ExtensionData', members: [
        { name: 'Id', jsonName: 'id', type: string }, { name: 'Name', jsonName: 'name', type: string },
        { name: 'Fields', jsonName: 'fields', type: { kind: 'array', element: variable } },
    ] };
const id = { kind: 'object', name: ns + 'AIWorkflowIdReferenceContext', constructorParameters: true, extensionData: 'ExtensionData', members: [{ name: 'Id', jsonName: 'id', type: string }] };
const variables = { kind: 'object', name: ns + 'AIWorkflowVariablesContext', constructorParameters: true, extensionData: 'ExtensionData', members: [
        { name: 'Basic', jsonName: 'basic', type: { kind: 'array', element: variable } },
        { name: 'ListReferences', jsonName: 'listref', type: { kind: 'array', element: list } },
        { name: 'Filters', jsonName: 'filter', type: { kind: 'array', element: id } },
        { name: 'TemporaryVariables', jsonName: 'tempVars', type: { kind: 'array', element: id } },
    ] };
/** The complete owning Workflow DTO metadata is also used by Definition/initialization codecs. */
export const nativeWorkflowVariableJsonType = variable;
export const nativeWorkflowListReferenceJsonType = list;
export const nativeWorkflowIdReferenceJsonType = id;
export const nativeWorkflowVariablesJsonType = variables;
const page = { kind: 'object', name: ns + 'AIWorkflowPageContext', constructorParameters: true, members: [...strings(['Id', 'Name', 'Title']), { name: 'Type', type: int }, { name: 'PageType', type: int }] };
const node = { kind: 'object', name: ns + 'AIWorkflowNodeContext', constructorParameters: true, members: [...strings(['Id', 'Type', 'Name']), ...strings(['SourceNodeId', 'TargetNodeId']).map(member => ({ ...member, constructorParameter: false }))] };
const workflow = { kind: 'object', name: ns + 'AIWorkflowContextFrame', constructorParameters: true, members: [
        ...strings(['Key', 'Name', 'Description']), { name: 'WorkflowType', type: int }, { name: 'Variables', type: variables }, { name: 'Id', type: string },
        { name: 'Pages', type: { kind: 'array', element: page }, defaultValue: [], constructorParameter: false },
        { name: 'Nodes', type: { kind: 'array', element: node }, defaultValue: [], constructorParameter: false },
    ] };
export const nativeFormulaWorkflowFrameJsonType = workflow;
const invocation = { kind: 'object', name: ns + 'AIWorkflowFormulaInvocationContextFrame', constructorParameters: true, members: [
        { name: 'NodeType', jsonName: 'nodeType', type: string }, { name: 'Path', jsonName: 'path', type: string },
        { name: 'FormulaSurface', jsonName: 'formulaSurface', type: string },
    ] };
export const nativeDataReportFormulaFieldContextJsonType = { kind: 'object', name: ns + 'AIDataReportFormulaFieldContext', constructorParameters: true, members: ['Id', 'Name', 'ValueType'].map(name => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string })) };
const report = { kind: 'object', name: ns + 'AIDataReportFormulaContextFrame', members: [
        { name: 'Fields', jsonName: 'fields', type: { kind: 'array', element: nativeDataReportFormulaFieldContextJsonType }, defaultValue: [] },
    ] };
const referenceId = (name) => ({ kind: 'object', name: ns + name, constructorParameters: true,
    members: [{ name: 'Id', jsonName: 'id', type: string }] });
const action = (name) => ({ kind: 'object', name: ns + name, constructorParameters: true,
    members: ['Id', 'Name'].map(name => ({ name, jsonName: name.toLowerCase(), type: string })) });
const formVariables = (name, idType) => ({ kind: 'object', name: ns + name,
    constructorParameters: true, members: [
        { name: 'TempVars', jsonName: 'tempVars', type: { kind: 'array', element: idType } },
        { name: 'Filter', jsonName: 'filter', type: { kind: 'array', element: idType } },
    ] });
const listForm = { kind: 'object', name: ns + 'AIListFormContextFrame', constructorParameters: true, members: [
        { name: 'Variables', type: formVariables('AIListFormVariablesContext', referenceId('AIListFormIdReferenceContext')) },
        { name: 'Actions', type: { kind: 'array', element: action('AIListFormActionContext') } },
    ] };
const filterSource = { kind: 'object', name: ns + 'AIDashboardFilterSourceContext', constructorParameters: true,
    members: ['AppId', 'ListId', 'ListSetId'].map(name => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string })) };
const filterBinding = { kind: 'object', name: ns + 'AIDashboardFilterBindingContext', constructorParameters: true, members: [
        ...['FilterVariableId', 'FieldName', 'Operator'].map(name => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string })),
        { name: 'Source', jsonName: 'source', type: filterSource },
    ] };
const sortingOption = { kind: 'object', name: ns + 'AIDashboardSortingOptionContext', constructorParameters: true,
    members: ['Value', 'FieldName', 'Order'].map(name => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string })) };
const sortingBinding = { kind: 'object', name: ns + 'AIDashboardSortingBindingContext', constructorParameters: true, members: [
        { name: 'FilterVariableId', jsonName: 'filterVariableId', type: string }, { name: 'Source', jsonName: 'source', type: filterSource },
        { name: 'Options', jsonName: 'options', type: { kind: 'array', element: sortingOption } },
    ] };
const dashboard = { kind: 'object', name: ns + 'AIDashboardContextFrame', constructorParameters: true, members: [
        { name: 'Variables', type: formVariables('AIDashboardVariablesContext', referenceId('AIDashboardIdReferenceContext')) },
        { name: 'Actions', type: { kind: 'array', element: action('AIDashboardActionContext') } },
        { name: 'FilterBindings', type: { kind: 'array', element: filterBinding } },
        { name: 'SortingBindings', type: { kind: 'array', element: sortingBinding } },
    ] };
export const nativeFormulaDashboardFrameValue = (value) => ({ value: value, type: dashboard });
export const nativeFormulaDashboardFilterBindingJsonType = filterBinding;
const sourceData = new WeakMap();
const sourceFrames = new WeakMap();
/** Original raw frame data, retained for the shared owner codec; this is not a host capability. */
export function nativeFormulaFrameData(frame) {
    if (sourceFrames.has(frame)) {
        const source = sourceFrames.get(frame);
        return source === null ? formulaNullReference() : source.Data;
    }
    return sourceData.get(frame) ?? null;
}
/** Full original GetData DTOs, preserving raw JsonElement/extension dictionaries without a JSON.parse projection. */
export const readNativeFormulaWorkflowFrame = (frame) => frame.Data === null ? null : deserializeNativeJson(frame.Data.getRawText(), workflow, 'context');
export const readNativeFormulaDashboardFrame = (frame) => frame.Data === null ? null : deserializeNativeJson(frame.Data.getRawText(), dashboard, 'context');
export const readNativeFormulaListFormFrame = (frame) => frame.Data === null ? null : deserializeNativeJson(frame.Data.getRawText(), listForm, 'context');
/** Both Workflow frame producers use this one complete owned DTO descriptor. */
export const nativeFormulaWorkflowFrameValue = (value) => ({ value: value, type: workflow });
/** Reference callers decode only the owner selected by their original First/Last operations. No Submit normalization runs here. */
export function createNativeFormulaReferenceFrames(source) {
    if (source === null)
        throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
    return source.map(frame => {
        const entry = {};
        const current = () => frame === null ? formulaNullReference() : frame;
        Object.defineProperties(entry, {
            kind: { enumerable: true, get: () => current().Kind }, objectKey: { enumerable: true, get: () => current().ObjectKey },
            data: { enumerable: true, get: () => {
                    const selected = current(), data = selected.Data;
                    if (data === null)
                        return undefined;
                    const type = selected.Kind === 'workflow' ? workflow : selected.Kind === 'dashboard' ? dashboard
                        : selected.Kind === 'datalist.form' ? listForm : selected.Kind === 'datareport.component-output' ? report : null;
                    return type === null ? readNativeValue(data.getRawText()) : model(deserializeNativeJson(data.getRawText(), type, 'context'), type);
                } },
        });
        sourceFrames.set(entry, frame);
        return entry;
    });
}
/** Complete owning frame metadata is shared by the reader and actual producers. */
export function nativeFormulaListFieldContextFrameJsonType(fieldType) {
    return { kind: 'object', name: ns + 'AIListFieldContextFrame', members: [
            { name: 'Intent', jsonName: 'intent', type: { kind: 'json-element' }, required: true },
            { name: 'TargetField', jsonName: 'targetField', type: fieldType },
        ] };
}
/** Sole AIListFieldContextFrame.TryGetTargetField algorithm reads the original frame Data. */
export function readNativeListFieldTargetField(data, codec) {
    if (data?.valueKind !== 'Object')
        return null;
    if (!codec)
        throw new ProtocolError('WorkflowDependencyIncomplete', 'Formula.NativeDataListFieldDefinitionCodec');
    if (data.tryGetProperty('targetField') !== undefined) {
        const frameType = nativeFormulaListFieldContextFrameJsonType(codec.jsonType);
        const result = deserializeNativeJson(data.getRawText(), frameType, 'context');
        return codec.normalize(result?.TargetField);
    }
    try {
        return codec.normalize(deserializeNativeJson(data.getRawText(), codec.jsonType, 'context'));
    }
    catch (error) {
        if (!(error instanceof NativeJsonSerializerError) || error.exceptionType !== 'JsonException')
            throw error;
        return null;
    }
}
/** Existing Formula API forwards the same Data and codec to the owning complete reader. */
export function nativeFormulaTargetField(frame, codec) {
    return readNativeListFieldTargetField(frame === undefined ? null : nativeFormulaFrameData(frame), codec);
}
export function nativeFormulaExpectedResultType(frames, codec) {
    const frame = [...frames].reverse().find(frame => frame.kind === 'datalist.field');
    const field = nativeFormulaTargetField(frame, codec), data = frame === undefined ? null : nativeFormulaFrameData(frame);
    const rules = field?.Rules ?? (data?.valueKind === 'Object' ? data.tryGetProperty('rules') ?? data.tryGetProperty('Rules') : undefined);
    const result = rules?.valueKind === 'Object' ? rules.tryGetProperty('calculated_result') : undefined;
    const type = result?.valueKind === 'Object' ? result.tryGetProperty('type') : undefined;
    const value = type?.valueKind === 'String' ? type.getString() : null;
    return value !== null && !isBuilderWhitespace(value) ? value : null;
}
/** Instructions consume only the last target field, without executing Workflow variable-normalization reads. */
export function nativeFormulaExpectedResultTypeFromFrames(frames, codec) {
    if (frames === null)
        throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
    const field = [...frames].reverse().find(frame => frame === null ? formulaNullReference() : frame.Kind === 'datalist.field');
    if (field === undefined)
        return null;
    const view = { kind: field.Kind, objectKey: field.ObjectKey };
    sourceData.set(view, field.Data);
    return nativeFormulaExpectedResultType([view], codec);
}
/** Projects the declared DTO members, retaining JsonElement/extension values in the shared native value model. */
function model(value, type) {
    if (value instanceof NativeJsonElement)
        return readNativeValue(value.getRawText());
    if (value === null || typeof value !== 'object')
        return value;
    if (type.kind === 'array')
        return value.map(item => model(item, type.element));
    if (type.kind !== 'object')
        throw new TypeError('Invalid native Formula DTO model.');
    const record = value;
    const entries = type.members.map(member => [member.jsonName ?? member.name, model(record[member.name], member.type)]);
    if (type.extensionData && record[type.extensionData] instanceof Map)
        for (const [key, item] of record[type.extensionData])
            entries.push([key, model(item, raw)]);
    return Object.fromEntries(entries);
}
export function nativeFormulaWorkflowName(value) {
    if (value === null)
        throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'contextName')");
    if (isBuilderWhitespace(value))
        throw new NativeFormulaContextError('ArgumentException', "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'contextName')");
    return value.startsWith('Workflow Variables:') ? value : 'Workflow Variables:' + value;
}
export function prepareNativeFormulaFrames(source) {
    if (source === null || source.some(frame => frame === null))
        formulaNullReference();
    const lastWorkflow = [...source].reverse().find(frame => frame.Kind === 'workflow');
    let lastData;
    if (lastWorkflow?.Data !== null && lastWorkflow?.Data !== undefined) {
        const parsed = deserializeNativeJson(lastWorkflow.Data.getRawText(), workflow, 'context');
        lastData = model(parsed, workflow);
        if (lastData !== null) {
            const vars = lastData.Variables;
            if (vars === null)
                formulaNullReference();
            if (vars.basic === null)
                throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
            const basic = vars.basic, counts = new Map();
            for (const item of basic) {
                if (item === null)
                    formulaNullReference();
                counts.set(item.id, (counts.get(item.id) ?? 0) + 1);
            }
            if (counts.get(null) === 1)
                throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
            if (vars.listref === null)
                throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
            if (vars.listref.some(item => item === null))
                formulaNullReference();
        }
    }
    const frames = source.map(frame => {
        let data = frame.Data === null ? undefined : readNativeValue(frame.Data.getRawText());
        if (frame === lastWorkflow)
            data = lastData;
        const entry = { kind: frame.Kind, objectKey: frame.ObjectKey };
        sourceData.set(entry, frame.Data);
        if (data !== undefined)
            entry.data = data;
        if (frame.Kind === 'workflow.formula.invocation' && frame.Data !== null)
            Object.defineProperty(entry, 'data', { enumerable: true, get: () => model(deserializeNativeJson(frame.Data.getRawText(), invocation, 'context'), invocation) });
        if (frame.Kind === 'datareport.component-output' && frame.Data !== null)
            Object.defineProperty(entry, 'data', { enumerable: true, get: () => model(deserializeNativeJson(frame.Data.getRawText(), report, 'context'), report) });
        if (frame.Kind === 'workflow' && frame !== lastWorkflow && frame.Data !== null)
            Object.defineProperty(entry, 'data', { enumerable: true, get: () => model(deserializeNativeJson(frame.Data.getRawText(), workflow, 'context'), workflow) });
        if (frame.Kind === 'dashboard' && frame.Data !== null)
            Object.defineProperty(entry, 'data', { enumerable: true, get: () => model(deserializeNativeJson(frame.Data.getRawText(), dashboard, 'context'), dashboard) });
        if (frame.Kind === 'datalist.form' && frame.Data !== null)
            Object.defineProperty(entry, 'data', { enumerable: true, get: () => model(deserializeNativeJson(frame.Data.getRawText(), listForm, 'context'), listForm) });
        return entry;
    });
    return frames;
}
export function resolveNativeFormulaScope(frames, source) {
    if (frames.some(frame => frame.kind === null))
        formulaNullReference();
    const data = [...source].reverse().find(frame => frame.Kind === 'workflow')?.Data;
    let workflowType = null;
    if (data?.valueKind === 'Object') {
        const type = data.tryGetProperty('WorkflowType') ?? data.tryGetProperty('workflowType');
        if (type?.valueKind === 'Number') {
            try {
                workflowType = deserializeNativeJson(type.getRawText(), int, 'context');
            }
            catch (error) {
                if (!(error instanceof NativeJsonSerializerError))
                    throw error;
            }
        }
    }
    return resolveFormulaScopeValues(frames, workflowType);
}
function requiredWorkflowVariables(frames) {
    const value = frames.find(frame => frame.kind === 'workflow')?.data;
    if (value === undefined || value === null)
        throw new NativeFormulaContextError('AIExecutionStateException', 'Workflow Context Scope must contain a typed workflow Frame.');
    const vars = value.Variables;
    if (vars === null)
        formulaNullReference();
    return vars;
}
function sequence(value) {
    if (value === null)
        throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
    return value;
}
const any = (value, predicate) => sequence(value).some(predicate);
const member = (value, key) => value === null ? formulaNullReference() : value[key];
const exact = (reference, key, expected) => typeof reference[key] === 'string' && reference[key] === expected;
export function nativeFormulaFormVariableReference(frames, reference, kind) {
    const data = [...frames].reverse().find(frame => frame.kind === kind)?.data;
    if (data === null || data === undefined)
        return false;
    const vars = member(data, 'Variables');
    const match = (prefix, id) => exact(reference, 'type', 'expr') && exact(reference, 'exprType', 'variable')
        && exact(reference, 'valueType', 'string') && exact(reference, 'id', prefix + (id ?? '')) && exact(reference, 'name', id)
        && !Object.hasOwn(reference, 'key') && !Object.hasOwn(reference, 'ctx');
    return any(member(vars, 'tempVars'), variable => match('__temp_', member(variable, 'id')))
        || any(member(vars, 'filter'), variable => match('__filter_', member(variable, 'id')));
}
/** IsWorkflowVariableReference consumes the first owner and preserves each LINQ short circuit. */
export function nativeWorkflowVariableReference(frames, reference) {
    const vars = requiredWorkflowVariables(frames), noPlacement = () => !Object.hasOwn(reference, 'key') && !Object.hasOwn(reference, 'ctx');
    return any(vars.basic, variable => exact(reference, 'valueType', member(variable, 'type')) && exact(reference, 'id', member(variable, 'id'))
        && exact(reference, 'name', nativeFormulaWorkflowName(member(variable, 'name'))) && noPlacement())
        || any(vars.listref, variable => !any(vars.basic, binding => member(binding, 'type') === 'list'
            && typeof member(binding, 'value') === 'string' && member(binding, 'value') === member(variable, 'id'))
            && exact(reference, 'valueType', 'list') && exact(reference, 'id', member(variable, 'id'))
            && exact(reference, 'name', nativeFormulaWorkflowName(member(variable, 'name'))) && noPlacement())
        || any(vars.tempVars, variable => exact(reference, 'valueType', 'string')
            && exact(reference, 'id', '__temp_' + (member(variable, 'id') ?? '')) && exact(reference, 'name', member(variable, 'id')) && noPlacement());
}
export function nativeWorkflowFilterReference(frames, reference) {
    let vars;
    try {
        vars = requiredWorkflowVariables(frames);
    }
    catch (error) {
        if (error instanceof NativeJsonSerializerError || error instanceof NativeFormulaContextError && error.exceptionType === 'AIExecutionStateException')
            return false;
        throw error;
    }
    return any(vars.filter, variable => exact(reference, 'valueType', 'string')
        && exact(reference, 'id', '__filter_' + (member(variable, 'id') ?? '')) && exact(reference, 'name', member(variable, 'id'))
        && !Object.hasOwn(reference, 'key') && !Object.hasOwn(reference, 'ctx'));
}
export function nativeWorkflowVariableIssue(frames, id) {
    const vars = requiredWorkflowVariables(frames);
    const variable = sequence(vars.basic).find(variable => member(variable, 'id') === id);
    const display = (value) => value === null ? '' : String(value);
    if (variable) {
        return `Workflow variable '${id}' exists. Reference it exactly as type=expr, exprType=variable, valueType=${display(variable.type)}, id=${display(variable.id)}, name=${nativeFormulaWorkflowName(variable.name)}; do not use the ID as its display name.`;
    }
    const binding = sequence(vars.basic).find(variable => member(variable, 'type') === 'list' && typeof member(variable, 'value') === 'string'
        && member(variable, 'value') === id);
    if (!binding)
        return undefined;
    return `Listref '${id}' is bound to Workflow list variable '${display(binding.id)}'. Reference the list value exactly as type=expr, exprType=variable, valueType=list, id=${display(binding.id)}, name=${nativeFormulaWorkflowName(binding.name)}; use the listref only to resolve its field IDs and types.`;
}
/** Original DataReport owner is deserialized before the token's exact property-set guard. */
export function nativeDataReportFieldReference(frames, reference) {
    const value = [...frames].reverse().find(frame => frame.kind === 'datareport.component-output')?.data;
    if (value === undefined || value === null)
        return false;
    const allowed = ['id', 'exprType', 'type', 'name'];
    if (Object.keys(reference).length !== allowed.length || Object.keys(reference).some(key => !allowed.includes(key)))
        return false;
    return any(value.fields, field => {
        const id = member(field, 'id'), name = member(field, 'name'), type = member(field, 'valueType');
        return typeof id === 'string' && !isBuilderWhitespace(id) && typeof name === 'string' && !isBuilderWhitespace(name)
            && typeof type === 'string' && !isBuilderWhitespace(type) && exact(reference, 'id', id)
            && exact(reference, 'exprType', 'list_field') && exact(reference, 'type', 'expr') && exact(reference, 'name', name);
    });
}
