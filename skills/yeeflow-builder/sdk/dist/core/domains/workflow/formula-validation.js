import { assertJson, deepFreeze, object, requireValue } from '../../../contracts/values.js';
import { validateResourceContents } from '../../../contracts/fixed-resources.js';
import { compileNativeJsonSchema, compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { getNativeSchemaListDetails } from '../../json-schema-diagnostics.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { nativeRecord, readNativeValue } from '../../json-schema-value.js';
import { normalizeNativeWorkflowFormula, validateWorkflowFormulaUniqueProperties } from './formula-normalization.js';
import { parseNativeJson } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { getNativeFormulaSnapshotJson, nativeFormulaResourcePaths, findNativeFormulaFunction, nativeFormulaFunctionSupportsScope } from './native-formula-resources.js';
import { prepareNativeFormulaFrames, resolveNativeFormulaScope, nativeWorkflowVariableIssue, nativeFormulaWorkflowName, formulaNullReference, NativeFormulaContextError } from './formula-native-context.js';
import { isNativeFormulaReferenceValid } from './formula-native-references.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { validateCalculationTokenOrder, validateCalculationFunctionSignatures } from './calculation.js';
import { formulaWorkflowVariables, requiredFormulaWorkflowVariables, isFormulaReferenceValid, resolveFormulaScope, resolveFormulaContextKind } from './formula-context.js';
const record = (value) => nativeRecord(value);
const text = (value) => typeof value === 'string' ? value : undefined;
const rows = (value) => Array.isArray(value) ? value.filter(record) : [];
const blank = (value) => value === undefined || isBuilderWhitespace(value);
const typed = (value, name) => value[name];
const variableName = (name) => name.startsWith('Workflow Variables:') ? name : 'Workflow Variables:' + name;
function walk(expression, visit) {
    for (const token of rows(expression)) {
        visit(token);
        if (token.type === 'func' && Array.isArray(token.params))
            token.params.forEach(parameter => walk(parameter, visit));
    }
}
const collectionField = (token) => token.type === 'expr' && token.exprType === 'variable_ctx' && token.ctx === '__ctx_coll'
    && token.id !== 'ListDataID' && typeof token.name === 'string' && token.name.startsWith('Collection item:');
function collectionAuthorized(token, state) {
    const id = text(token.id), valueType = text(token.valueType), name = text(token.name);
    if (blank(id) || blank(valueType) || blank(name))
        return false;
    if (state.intent.includes(id) && state.intent.includes(valueType) && state.intent.includes(name.slice('Collection item:'.length)))
        return true;
    let found = false;
    if (state.existingFormula)
        walk(state.existingFormula, candidate => {
            if (collectionField(candidate) && ['id', 'valueType', 'name'].every(field => candidate[field] === token[field]))
                found = true;
        });
    return found;
}
function variableIssue(frames, scope, id, native = false) {
    if (blank(id) || ['dashboard', 'list.form'].includes(scope))
        return undefined;
    if (native)
        return nativeWorkflowVariableIssue(frames, id);
    const vars = requiredFormulaWorkflowVariables(frames), basic = rows(typed(vars, 'basic')), variable = basic.find(variable => typed(variable, 'id') === id);
    if (variable)
        return `Workflow variable '${id}' exists. Reference it exactly as type=expr, exprType=variable, valueType=${typed(variable, 'type')}, id=${typed(variable, 'id')}, name=${variableName(String(typed(variable, 'name')))}; do not use the ID as its display name.`;
    const binding = basic.find(variable => typed(variable, 'type') === 'list' && typed(variable, 'value') === id);
    return binding ? `Listref '${id}' is bound to Workflow list variable '${typed(binding, 'id')}'. Reference the list value exactly as type=expr, exprType=variable, valueType=list, id=${typed(binding, 'id')}, name=${variableName(String(typed(binding, 'name')))}; use the listref only to resolve its field IDs and types.` : undefined;
}
function listFieldIssue(frames, scope, token) {
    if (!['list.field', 'list.form', 'list.workflow', 'list.workflow.form'].includes(scope))
        return undefined;
    let frame;
    for (const candidate of frames)
        if (candidate.kind === 'datalist')
            frame = candidate;
    const fields = rows(record(frame?.data) ? frame.data.fields : undefined).filter(field => ['Type', 'FieldName', 'InternalName', 'DisplayName'].every(name => !blank(text(field[name]))));
    const matches = fields.filter(field => ['id', 'prop'].some(name => !blank(text(token[name])) && ['FieldID', 'FieldName', 'InternalName'].some(fieldName => token[name] === field[fieldName]))
        || !blank(text(token.name)) && [field.DisplayName, 'List Fields:' + field.DisplayName].includes(token.name));
    if (matches.length !== 1)
        return undefined;
    const field = matches[0];
    return `List field '${field.DisplayName}' exists (FieldID=${text(field.FieldID) ?? ''}). Reference it exactly as type=expr, exprType=list_field, valueType=${field.Type}, prop=${field.FieldName}, id=${field.InternalName}, name=List Fields:${field.DisplayName}; use FieldName as prop and InternalName as id, and never use FieldID as the Formula id.`;
}
export function validateWorkflowFormulaFunctionSemantics(expression, path = '$') {
    if (!Array.isArray(expression))
        return [];
    for (let i = 0; i < expression.length; i++) {
        const token = expression[i];
        if (!record(token) || token.type !== 'func' || !Array.isArray(token.params))
            continue;
        const source = token.params[0], reference = Array.isArray(source) && source.length === 1 ? source[0] : undefined;
        if (token.func === 'getAttr' && record(reference) && reference.type === 'expr' && reference.exprType === 'variable' && reference.valueType === 'lookup')
            return [{ code: 'LOOKUP_FIELD_REQUIRES_LIST_LOOKUP', path: `${path}[${i}].params[0]`, message: 'A Workflow lookup variable identifies a selected Data List record; it is not a generic object. Use listLookup with the trusted lookup list identity, selected-record filter, exact source field metadata, and required default value. Do not use getAttr to read a field from a lookup variable.' }];
        for (let j = 0; j < token.params.length; j++) {
            const issues = validateWorkflowFormulaFunctionSemantics(token.params[j], `${path}[${i}].params[${j}]`);
            if (issues.length)
                return issues;
        }
    }
    return [];
}
/** Typed-JSON stages of FormulaSubmitExpressionTool.ValidateAsync. Raw JSON duplicate-key validation precedes this API. */
export class WorkflowFormulaValidator {
    targetFieldCodec;
    schema;
    rawSchema;
    catalog;
    functions;
    operators;
    functionSchemas;
    constructor(snapshot, targetFieldCodec) {
        this.targetFieldCodec = targetFieldCodec;
        validateResourceContents([snapshot.resultSchema, snapshot.catalog, snapshot.functionIndex, ...snapshot.functionSchemas]);
        requireValue(snapshot.resultSchema.relativePath === 'agents/workflow-agent/formula-agent/schemas/result.schema.json'
            && snapshot.catalog.relativePath === 'schemas/workflow/formula/schema.json'
            && snapshot.functionIndex.relativePath === 'schemas/workflow/function/index.json'
            && [snapshot.resultSchema, snapshot.catalog, snapshot.functionIndex, ...snapshot.functionSchemas].every(resource => resource.kind === 'Schema'), 'FormulaSnapshotBindingMismatch', 'snapshot');
        this.schema = compileNativeJsonSchema(JSON.parse(snapshot.resultSchema.content));
        this.rawSchema = compileNativeJsonSchemaRaw(snapshot.resultSchema.content);
        this.catalog = deepFreeze(JSON.parse(snapshot.catalog.content));
        const index = deepFreeze(object(JSON.parse(snapshot.functionIndex.content), 'functionIndex'));
        const functions = new Map();
        for (const group of Object.values(object(index.functionGroups, 'functionGroups'))) {
            for (const definition of rows(record(group) ? group.functions : undefined)) {
                const name = text(definition.name);
                if (name && !functions.has(name))
                    functions.set(name, definition);
            }
        }
        this.functions = functions;
        this.operators = new Set(rows(record(this.catalog) ? objOperators(this.catalog) : undefined).map(item => String(item.op)));
        this.functionSchemas = deepFreeze(Object.fromEntries(snapshot.functionSchemas.map(resource => {
            const path = /^schemas\/workflow\/function\/([^/]+)\/schema.json$/.exec(resource.relativePath);
            requireValue(path, 'FormulaFunctionSchemaBindingMismatch', resource.relativePath);
            return [path[1], JSON.parse(resource.content)];
        })));
    }
    validate(expression, frames, state) {
        assertJson(expression);
        assertJson(frames);
        assertJson(state);
        const schema = this.schema.evaluateList(expression);
        if (!schema.valid)
            return [{ code: 'EXPRESSION_SCHEMA_INVALID', path: '$', message: schema.diagnostics.flatMap(detail => Object.values(detail.errors)).join('; ') }];
        return this.validateSemantics(expression, frames, state, resolveFormulaScope(frames));
    }
    /** Native Submit stages; target fields consume the shared complete DataListFieldDefinition codec. */
    evaluateNativeSubmission(expression, frames, state) {
        const singletons = normalizeNativeWorkflowFormula(expression, []);
        if (!singletons.accepted)
            return singletons;
        const parsedFrames = prepareNativeFormulaFrames(frames);
        const normalized = normalizeNativeWorkflowFormula(singletons.definition, parsedFrames);
        if (!normalized.accepted)
            return normalized;
        const shape = JSON.parse(this.rawSchema.evaluateListJson(normalized.definition.getRawText()));
        if (!shape.valid)
            return { accepted: false, issues: [{ code: 'EXPRESSION_SCHEMA_INVALID', path: '$',
                        message: shape.diagnostics.flatMap(detail => Object.values(detail.errors)).join('; ') }] };
        const expressionValues = readNativeValue(normalized.definition.getRawText());
        const order = validateCalculationTokenOrder(expressionValues);
        if (order.length)
            return { accepted: false, issues: order };
        const scope = resolveNativeFormulaScope(parsedFrames, frames);
        const semanticState = { ...state, existingFormula: state.existingFormula === null ? undefined : readNativeValue(state.existingFormula.getRawText()) };
        const issues = this.validateSemantics(expressionValues, parsedFrames, semanticState, scope, true);
        return issues.length ? { accepted: false, issues } : normalized;
    }
    validateSemantics(expression, frames, state, scope, native = false) {
        if (!native) {
            const order = validateCalculationTokenOrder(expression);
            if (order.length)
                return order;
        }
        const contextKind = resolveFormulaContextKind(frames), issues = [];
        const vars = rows(typed(formulaWorkflowVariables(frames), 'basic'));
        const basic = new Map();
        const duplicates = new Set();
        for (const variable of vars) {
            const id = typed(variable, 'id');
            if (basic.has(id))
                duplicates.add(id);
            else
                basic.set(id, variable);
        }
        for (const id of duplicates)
            basic.delete(id);
        const add = (code, message) => issues.push({ code, path: '$', message });
        const display = (value) => native ? value ?? '' : value;
        walk(expression, token => {
            const id = text(token.id), exprType = text(token.exprType), variable = basic.get(id);
            if (token.type === 'expr' && exprType !== 'variable' && variable)
                add('WORKFLOW_VARIABLE_KIND_MISMATCH', `Workflow variable '${id}' exists and must be referenced as type=expr, exprType=variable, valueType=${display(typed(variable, 'type'))}, id=${display(typed(variable, 'id'))}, name=${native ? nativeFormulaWorkflowName(variable.name) : variableName(String(typed(variable, 'name')))}; do not reinterpret its valueType '${display(typed(variable, 'type'))}' as exprType '${exprType ?? ''}'.`);
            else if (collectionField(token) && !collectionAuthorized(token, state))
                add('COLLECTION_ITEM_FIELD_NOT_AUTHORIZED', `Collection item field references must be backed by exact field metadata from the current Formula intent or preserved unchanged from ExistingFormula. No matching evidence was found for id='${id ?? ''}', name='${text(token.name) ?? ''}', valueType='${text(token.valueType) ?? ''}'. The caller must provide the exact id, name, and valueType; do not invent field identifiers or infer missing metadata.`);
            else if (token.type === 'expr' && !this.referenceValid(frames, token, scope, contextKind, native)) {
                const variableMessage = exprType === 'variable' ? variableIssue(frames, scope, id, native) : undefined;
                const fieldMessage = exprType === 'list_field' ? listFieldIssue(frames, scope, token) : undefined;
                add(variableMessage ? 'VARIABLE_NOT_AVAILABLE' : fieldMessage ? 'LIST_FIELD_REFERENCE_MISMATCH' : exprType === 'variable' ? 'VARIABLE_NOT_AVAILABLE' : 'REFERENCE_SCHEMA_NOT_MATCHED', variableMessage ?? fieldMessage ?? (exprType === 'variable' ? `Workflow variable '${id ?? ''}' is not available in the inherited Workflow Context.` : `Reference '${id ?? ''}' does not match an element template available for Formula scope '${scope}' and context '${contextKind}'.`));
            }
            else if (token.type === 'op' && !this.operators.has(String(token.op)))
                add('OPERATOR_NOT_AVAILABLE', `Operator '${token.op}' is not available in the Formula Catalog.`);
            else if (token.type === 'func') {
                const name = String(token.func), functionDefinition = this.functions.get(name);
                if (!functionDefinition)
                    add('FUNCTION_NOT_INDEXED', `Function '${name}' is not present in the authoritative index.`);
                else if (!Array.isArray(functionDefinition.scope) || !functionDefinition.scope.includes(scope))
                    add('FUNCTION_SCOPE_NOT_SUPPORTED', `Function '${name}' does not support scope '${scope}'.`);
                if (state.loadedFunctions === null)
                    formulaNullReference();
                if (!state.loadedFunctions.includes(name))
                    add('FUNCTION_RESOURCE_NOT_LOADED', `Call formula_get_resources for function '${name}' before submitting it.`);
            }
        });
        if (issues.length)
            return issues;
        const semantics = validateWorkflowFormulaFunctionSemantics(expression);
        return semantics.length ? semantics : validateCalculationFunctionSignatures(expression, this.functionSchemas);
    }
    referenceValid(frames, token, scope, contextKind, native) {
        if (native)
            return isNativeFormulaReferenceValid(frames, this.catalog, token, scope, contextKind, this.targetFieldCodec);
        return isFormulaReferenceValid(frames, this.catalog, token, scope, contextKind);
    }
}
function objOperators(catalog) {
    const literals = catalog.literalsAndOperators;
    return record(literals) && record(literals.properties) && record(literals.properties.operators) ? literals.properties.operators.enum : undefined;
}
/** Raw stages of the original asynchronous Handler. They do not load or normalize an expression. */
export function validateNativeFormulaUniqueProperties(expression) {
    return validateWorkflowFormulaUniqueProperties(parseNativeJson(expression.getRawText()));
}
export function validateNativeFormulaResultSchema(expression, schemaJson) {
    if (schemaJson === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Formula Agent resource snapshot has no result Schema.');
    const result = compileNativeJsonSchemaRaw(schemaJson).evaluateHierarchyText(expression.getRawText());
    return result.valid ? [] : [{ code: 'EXPRESSION_SCHEMA_INVALID', path: '$',
            message: getNativeSchemaListDetails(result).filter(detail => !detail.valid && Object.keys(detail.errors).length > 0)
                .flatMap(detail => Object.values(detail.errors)).join('; ') }];
}
function nativeString(element, name) {
    const value = element.tryGetProperty(name);
    return value?.valueKind === 'String' ? value.getString() : null;
}
function nativeCollectionField(token) {
    return nativeString(token, 'type') === 'expr' && nativeString(token, 'exprType') === 'variable_ctx'
        && nativeString(token, 'ctx') === '__ctx_coll' && nativeString(token, 'id') !== 'ListDataID'
        && nativeString(token, 'name')?.startsWith('Collection item:') === true;
}
function nativeCollectionAuthorized(token, state) {
    const id = nativeString(token, 'id'), valueType = nativeString(token, 'valueType'), name = nativeString(token, 'name');
    if (id === null || isBuilderWhitespace(id) || valueType === null || isBuilderWhitespace(valueType) || name === null || isBuilderWhitespace(name))
        return false;
    let intent = state.TaskInput;
    if (intent === null || isBuilderWhitespace(intent)) {
        const delegation = state.DelegationInput;
        intent = delegation.valueKind === 'String' ? delegation.getString() ?? ''
            : delegation.valueKind === 'Object' || delegation.valueKind === 'Array' ? delegation.getRawText() : '';
    }
    if (intent.includes(id) && intent.includes(valueType) && intent.includes(name.slice('Collection item:'.length)))
        return true;
    const existingFormula = state.ExistingFormula;
    if (existingFormula === null)
        return false;
    let found = false;
    walkNativeFormulaTokens(existingFormula, candidate => {
        if (!found && nativeCollectionField(candidate) && ['id', 'valueType', 'name'].every(key => nativeString(token, key) === nativeString(candidate, key)))
            found = true;
    });
    return found;
}
function walkNativeFormulaTokens(expression, visit) {
    if (expression.valueKind !== 'Array')
        return;
    for (const token of expression.enumerateArray()) {
        if (token.valueKind !== 'Object')
            continue;
        visit(token);
        if (token.tryGetProperty('type')?.getString() === 'func') {
            const parameters = token.tryGetProperty('params');
            if (parameters !== undefined)
                for (const parameter of parameters.enumerateArray())
                    walkNativeFormulaTokens(parameter, visit);
        }
    }
}
/** Source EnumerateFunctionTokens yields a function before traversing each of its parameters. */
export function* enumerateNativeFormulaFunctionTokens(expression) {
    if (expression.valueKind !== 'Array')
        return;
    for (const token of expression.enumerateArray()) {
        if (token.valueKind !== 'Object' || token.tryGetProperty('type')?.getString() !== 'func')
            continue;
        yield token;
        for (const parameter of token.getProperty('params').enumerateArray())
            yield* enumerateNativeFormulaFunctionTokens(parameter);
    }
}
export function validateNativeFormulaTokens(expression, index, snapshot, frames, scope, contextKind, state, targetFieldCodec) {
    const catalogElement = getNativeFormulaSnapshotJson(snapshot, nativeFormulaResourcePaths.Catalog);
    const operators = new Set([...catalogElement.getProperty('literalsAndOperators').getProperty('properties').getProperty('operators')
            .getProperty('enum').enumerateArray()].map(item => item.getProperty('op').getString()));
    const referenceFrames = typeof frames === 'function' ? frames() : frames;
    const workflow = [...referenceFrames].reverse().find(frame => frame.kind === 'workflow')?.data;
    const basic = new Map(), duplicates = new Set();
    if (workflow !== undefined && workflow !== null) {
        const variables = workflow.Variables;
        if (variables === null)
            formulaNullReference();
        const values = variables.basic;
        if (values === null)
            throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
        for (const variable of values) {
            if (variable === null)
                formulaNullReference();
            const id = variable.id;
            if (basic.has(id))
                duplicates.add(id);
            else
                basic.set(id, variable);
        }
        for (const id of duplicates)
            basic.delete(id);
        if (basic.has(null))
            throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
    }
    const issues = [], add = (code, message) => issues.push({ code, path: '$', message });
    walkNativeFormulaTokens(expression, token => {
        const typeElement = token.tryGetProperty('type');
        if (typeElement === undefined)
            return;
        const type = typeElement.getString(), exprType = token.tryGetProperty('exprType')?.getString() ?? null, id = token.tryGetProperty('id')?.getString() ?? null;
        const variable = id === null ? undefined : basic.get(id);
        if (type === 'expr' && exprType !== 'variable' && variable !== undefined) {
            add('WORKFLOW_VARIABLE_KIND_MISMATCH', `Workflow variable '${id}' exists and must be referenced as type=expr, exprType=variable, valueType=${variable.type ?? ''}, id=${variable.id ?? ''}, name=${nativeFormulaWorkflowName(variable.name)}; do not reinterpret its valueType '${variable.type ?? ''}' as exprType '${exprType ?? ''}'.`);
        }
        else if (nativeCollectionField(token) && !nativeCollectionAuthorized(token, state)) {
            add('COLLECTION_ITEM_FIELD_NOT_AUTHORIZED', `Collection item field references must be backed by exact field metadata from the current Formula intent or preserved unchanged from ExistingFormula. No matching evidence was found for id='${id ?? ''}', name='${nativeString(token, 'name') ?? ''}', valueType='${nativeString(token, 'valueType') ?? ''}'. The caller must provide the exact id, name, and valueType; do not invent field identifiers or infer missing metadata.`);
        }
        else if (type === 'expr' && !isNativeFormulaReferenceValid(referenceFrames, readNativeValue(catalogElement.getRawText()), readNativeValue(token.getRawText()), scope, contextKind, targetFieldCodec)) {
            const variableMessage = exprType === 'variable' && id !== null && !isBuilderWhitespace(id) && scope !== 'dashboard' && scope !== 'list.form'
                ? nativeWorkflowVariableIssue(referenceFrames, id) : undefined;
            const fieldMessage = exprType === 'list_field' ? listFieldIssue(referenceFrames, scope, readNativeValue(token.getRawText())) : undefined;
            add(variableMessage !== undefined ? 'VARIABLE_NOT_AVAILABLE' : fieldMessage !== undefined ? 'LIST_FIELD_REFERENCE_MISMATCH' : exprType === 'variable' ? 'VARIABLE_NOT_AVAILABLE' : 'REFERENCE_SCHEMA_NOT_MATCHED', variableMessage ?? fieldMessage ?? (exprType === 'variable' ? `Workflow variable '${id ?? ''}' is not available in the inherited Workflow Context.` : `Reference '${id ?? ''}' does not match an element template available for Formula scope '${scope}' and context '${contextKind}'.`));
        }
        else if (type === 'op') {
            const op = token.getProperty('op').getString();
            if (op === null || !operators.has(op))
                add('OPERATOR_NOT_AVAILABLE', `Operator '${op ?? ''}' is not available in the Formula Catalog.`);
        }
        else if (type === 'func') {
            const name = token.getProperty('func').getString(), indexed = findNativeFormulaFunction(index, name);
            if (indexed === null)
                add('FUNCTION_NOT_INDEXED', `Function '${name ?? ''}' is not present in the authoritative index.`);
            else if (!nativeFormulaFunctionSupportsScope(indexed, scope))
                add('FUNCTION_SCOPE_NOT_SUPPORTED', `Function '${name ?? ''}' does not support scope '${scope}'.`);
            const loadedFunctions = state.LoadedFunctions;
            if (loadedFunctions === null)
                throw new NativeFormulaContextError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
            if (!loadedFunctions.includes(name))
                add('FUNCTION_RESOURCE_NOT_LOADED', `Call formula_get_resources for function '${name ?? ''}' before submitting it.`);
        }
    });
    return issues;
}
/** One raw function/schema pair; the Runtime owns the original per-invocation asynchronous cache. */
export function validateNativeFormulaFunctionSignature(token, schema) {
    const definitions = schema.tryGetProperty('params');
    if (definitions === undefined || definitions.valueKind !== 'Array')
        return [];
    const parameters = [...definitions.enumerateArray()], args = [...token.getProperty('params').enumerateArray()];
    const required = parameters.filter(parameter => parameter.tryGetProperty('optional')?.valueKind !== 'True').length;
    const name = token.getProperty('func').getString() ?? '', issues = [];
    if (args.length < required || args.length > parameters.length)
        return [{ code: 'FUNCTION_PARAMETER_COUNT_INVALID', path: '$',
                message: `Function '${name}' requires ${required} to ${parameters.length} parameters but received ${args.length}.` }];
    for (let index = 0; index < args.length; index++) {
        const allowed = parameters[index].tryGetProperty('enum');
        if (allowed === undefined)
            continue;
        const argument = args[index];
        const requiresRawString = allowed.valueKind === 'Array' && allowed.getArrayLength() > 0 && [...allowed.enumerateArray()].every(item => item.valueKind === 'String');
        if (requiresRawString && argument.valueKind !== 'String') {
            issues.push({ code: 'FUNCTION_PARAMETER_ENUM_INVALID', path: '$', message: `Function '${name}' parameter ${index + 1} must be a raw enum string; do not wrap it in a literal token or expression array.` });
            continue;
        }
        if (argument.valueKind !== 'String')
            continue;
        const value = argument.getString();
        if (![...allowed.enumerateArray()].some(item => item.valueKind === 'String' ? item.getString() === value
            : item.valueKind === 'Object' && item.tryGetProperty('key')?.valueKind === 'String' && item.getProperty('key').getString() === value))
            issues.push({ code: 'FUNCTION_PARAMETER_ENUM_INVALID', path: '$', message: `Function '${name}' parameter ${index + 1} does not allow value '${value ?? ''}'.` });
    }
    return issues;
}
export function validateNativeFormulaTokenOrder(expression) {
    return validateCalculationTokenOrder(readNativeValue(expression.getRawText()));
}
export function validateNativeFormulaFunctionSemantics(expression) {
    return validateWorkflowFormulaFunctionSemantics(readNativeValue(expression.getRawText()));
}
