import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { compileNativeJsonSchemaRaw, getNativeSchemaListDetails, serializeNativeJson, deserializeNativeJson, nativeListObject as n, nativeListEnumerable, nativeFormulaWorkflowFrameJsonType, normalizeNativeWorkflowExpressionMode, getNativeExpressionSnapshotJson, getNativeExpressionSchema, nativeExpressionResourcePaths, buildNativeExpressionCompactCatalog, nativeExpressionReferenceKey, nativeExpressionCurrentTaskLabels, enumerateNativeExpressionRichTextReferences, serializeNativeWorkflowExpression } from '../core/index.js';
import { NativeWorkflowExpressionAgentContext, NativeWorkflowExpressionState, tryGetNativeWorkflowNodeExpressionOwner } from './native-expression-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { nativeChildNotNull } from './native-child-errors.js';
const text = { kind: 'string' };
const variableReferenceType = { kind: 'object', name: 'System.Object', members: [
        { name: 'type', type: text }, { name: 'param', type: { kind: 'object', name: 'System.Object', members: [{ name: 'id', type: text }] } }, { name: 'label', type: text },
    ] };
const fieldReferenceType = { kind: 'object', name: 'System.Object', members: ['type', 'prop', 'label'].map(name => ({ name, type: text })) };
function issue(issues, code, message, path = '$') { issues.push({ code, path, message }); }
function tryString(source, first, second) {
    if (source.valueKind !== 'Object')
        return null;
    const value = source.tryGetProperty(first) ?? source.tryGetProperty(second);
    if (value?.valueKind !== 'String')
        return null;
    const string = value.getString();
    return string === null || isBuilderWhitespace(string) ? null : string;
}
function* listFrameFields(scope) {
    for (const frame of nativeListEnumerable(n(scope).Frames))
        if (n(frame).Kind === 'datalist') {
            const data = frame.Data;
            if (data == null || data.valueKind !== 'Object')
                continue;
            const fields = data.tryGetProperty('fields') ?? data.tryGetProperty('Fields');
            if (fields?.valueKind === 'Array')
                yield* fields.enumerateArray();
        }
}
/** Complete original Handler, including every reference whitelist and recursive validation method. */
export class NativeExpressionSubmitHandler {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    number(value) { return this.Context.FormatCurrentCultureInt64(BigInt(value)); }
    async ExecuteAsync(segments, expressionMode = null, signal) {
        const expression = this.Context.AgentContext.GetRequired(this.Context.ContextType);
        let mode, authoritative;
        const argument = (error) => error instanceof NativeChildRuntimeError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType) || this.Context.ExceptionIs(error, 'ArgumentException');
        try {
            mode = normalizeNativeWorkflowExpressionMode(expressionMode, this.Context.InvariantTextContext);
        }
        catch (error) {
            if (!argument(error))
                throw error;
            return new NativeToolExecutionResult({ accepted: false, issues: [{ code: 'EXPRESSION_MODE_INVALID', path: '$.expressionMode', message: error.message }] });
        }
        try {
            authoritative = expression.Requirements.AuthoritativeExpressionMode;
        }
        catch (error) {
            if (!argument(error))
                throw error;
            return new NativeToolExecutionResult({ accepted: false, issues: [{ code: 'EXPRESSION_INTENT_MODE_INVALID', path: '$.intent.expressionMode', message: error.message }] });
        }
        if (authoritative !== null && authoritative !== mode)
            return new NativeToolExecutionResult({ accepted: false, issues: [{ code: 'EXPRESSION_MODE_MISMATCH', path: '$.expressionMode', message: `Submitted expressionMode '${mode}' does not match the authoritative intent mode '${authoritative}'.` }] });
        const issues = [];
        this.ValidateCatalogMetadataLeaks(segments, '$', false, false, issues);
        if (issues.length === 0)
            this.ValidateSchema(segments, mode, issues);
        if (issues.length === 0 && mode === 'email')
            this.ValidateEmailStructure(segments, issues);
        if (issues.length === 0)
            this.ValidateReferences(segments, expression, mode, issues);
        if (issues.length > 0)
            return new NativeToolExecutionResult({ accepted: false, issues });
        const html = serializeNativeWorkflowExpression(segments, this.Context, mode);
        await this.Context.AgentContext.UpdateStateAsync(this.Context.ContextType, current => new NativeWorkflowExpressionState({ ...current.State,
            Definition: new NativeJsonElement(serializeNativeJson(html, text, 'default')), IsSubmitted: true }), signal);
        return new NativeToolExecutionResult({ accepted: true, version: this.Context.AgentContext.Current.Version });
    }
    ValidateCatalogMetadataLeaks(value, path, nested, referenceParam, issues) {
        if (value.valueKind === 'Array') {
            let index = 0;
            for (const item of value.enumerateArray()) {
                this.ValidateCatalogMetadataLeaks(item, `${path}[${this.number(index)}]`, false, false, issues);
                index++;
            }
            return;
        }
        if (value.valueKind !== 'Object')
            return;
        if (nested && value.tryGetProperty('label') !== undefined)
            issue(issues, 'NESTED_REFERENCE_LABEL_NOT_ALLOWED', 'Nested reference values under param.id must omit label. Keep label only on the outer expression segment and use the catalog nestedReferenceTemplate for the nested value.', path + '.label');
        for (const property of value.enumerateObject()) {
            const childPath = path + '.' + property.name;
            if (['derivedProperties', 'derivedPropertySchema', 'nestedReferenceTemplate', 'segmentTemplate'].includes(property.name))
                issue(issues, 'CATALOG_METADATA_NOT_ALLOWED', `'${property.name}' is Expression Catalog metadata and must not be submitted as part of an expression segment.`, childPath);
            this.ValidateCatalogMetadataLeaks(property.value, childPath, referenceParam && property.name === 'id' && property.value.valueKind === 'Object', property.name === 'param' && property.value.valueKind === 'Object', issues);
        }
    }
    ValidateSchema(segments, mode, issues) {
        const schema = getNativeExpressionSnapshotJson(this.Context.ResourceSnapshot, mode === 'email' ? nativeExpressionResourcePaths.EmailExpressionSchema : nativeExpressionResourcePaths.ExpressionSchema);
        const result = compileNativeJsonSchemaRaw(schema.getRawText()).evaluateHierarchyText(segments.getRawText());
        if (result.valid)
            return;
        const messages = [];
        for (const detail of getNativeSchemaListDetails(result))
            if (!detail.valid && Object.keys(detail.errors).length > 0)
                messages.push(...Object.values(detail.errors));
        issue(issues, 'EXPRESSION_SCHEMA_INVALID', messages.join('; '));
    }
    ValidateReferences(segments, expression, mode, issues) {
        const variables = this.BuildWorkflowVariableWhitelist(expression), userIds = this.BuildWorkflowUserVariableWhitelist(expression), fields = this.BuildListFieldDefinitions(expression.Requirements.ContextScope), fieldKeys = this.BuildListFieldWhitelist(expression.Requirements.ContextScope), fixed = this.BuildFixedReferenceWhitelist(expression.Requirements.Scope), allowedTypes = this.BuildAllowedReferenceTypes(expression.Requirements.Scope), constants = this.BuildAllowedConstantWhitelist(expression.Requirements.Scope);
        const references = mode === 'email' ? enumerateNativeExpressionRichTextReferences(segments) : segments.enumerateArray();
        for (const segment of references) {
            const typeElement = segment.valueKind === 'Object' ? segment.tryGetProperty('type') : undefined;
            if (segment.valueKind !== 'Object' || typeElement === undefined) {
                if (segment.valueKind === 'Object') {
                    const value = segment.tryGetProperty('value'), label = segment.tryGetProperty('label');
                    if (value !== undefined && label !== undefined && !constants.has((value.getString() ?? '') + '\u001f' + (label.getString() ?? '')))
                        issue(issues, 'REFERENCE_NOT_AVAILABLE', `Expression constant '${label.getString() ?? ''}' is not available for scope '${expression.Requirements.Scope}'.`);
                }
                continue;
            }
            const type = typeElement.getString();
            if (type === null || type === 'text')
                continue;
            this.ValidateNestedWorkflowVariable(segment, userIds, issues);
            this.ValidateNestedListFieldReference(segment, fields, issues);
            this.ValidateTaskReferences(segment, expression.Requirements.ContextScope, false, issues);
            const key = nativeExpressionReferenceKey(segment, this.Context), available = allowedTypes.has(type) && (type === 'variable' ? variables.has(key) : ['application', 'instance', 'list'].includes(type) ? fixed.has(key) : type === 'listitem' ? fieldKeys.has(key) : true);
            if (!available)
                issue(issues, 'REFERENCE_NOT_AVAILABLE', `Expression reference '${segment.getProperty('label').getString() ?? ''}' does not match the current Workflow Variables or a fixed Expression Context element.`);
        }
    }
    ValidateTaskReferences(reference, scope, nested, issues) {
        if (reference.valueKind !== 'Object')
            return;
        const type = reference.tryGetProperty('type');
        if (type !== undefined && type.getString() === 'task') {
            const param = reference.tryGetProperty('param'), hasParam = param?.valueKind === 'Object';
            if (!hasParam || param.tryGetProperty('defid')?.valueKind !== 'String')
                this.ValidateCurrentTaskReference(reference, scope, nested, hasParam, issues);
        }
        const param = reference.tryGetProperty('param'), id = param?.valueKind === 'Object' ? param.tryGetProperty('id') : undefined;
        if (id?.valueKind === 'Object')
            this.ValidateTaskReferences(id, scope, true, issues);
    }
    ValidateCurrentTaskReference(reference, scope, nested, hasParam, issues) {
        const owner = tryGetNativeWorkflowNodeExpressionOwner(scope);
        if (owner === null || owner.Type !== 'MultiAssignmentTask' && owner.Type !== 'CandidateTask') {
            issue(issues, 'CURRENT_TASK_CONTEXT_NOT_AVAILABLE', 'Current Task Context is available only for expressions owned by a MultiAssignmentTask or CandidateTask node.');
            return;
        }
        if (hasParam) {
            issue(issues, 'CURRENT_TASK_CONTEXT_PARAM_NOT_ALLOWED', "Current Task Context must omit param and defid; use type 'task' with one supported prop.");
            return;
        }
        const property = reference.tryGetProperty('prop'), prop = property?.valueKind === 'String' ? property.getString() : null, expected = prop === null ? undefined : nativeExpressionCurrentTaskLabels.get(prop);
        if (prop === null || expected === undefined) {
            issue(issues, 'CURRENT_TASK_CONTEXT_PROPERTY_NOT_AVAILABLE', `Current Task Context property '${prop ?? ''}' is not supported. Allowed properties are AssigneeID, DueDate, TaskID, Name, and TaskURL.`);
            return;
        }
        if (nested && prop !== 'AssigneeID') {
            issue(issues, 'CURRENT_TASK_CONTEXT_NESTED_PROPERTY_NOT_AVAILABLE', 'Only Current Task Context AssigneeID is a User reference that may be nested under another expression property.');
            return;
        }
        if (!nested) {
            const label = reference.tryGetProperty('label');
            if (label === undefined || label.getString() !== expected)
                issue(issues, 'CURRENT_TASK_CONTEXT_LABEL_INVALID', `Current Task Context property '${prop}' must use label '${expected}'.`);
        }
    }
    ValidateEmailStructure(document, issues) {
        for (const block of document.getProperty('content').enumerateArray()) {
            if (block.getProperty('type').getString() !== 'table')
                continue;
            const count = block.getProperty('columns').getArrayLength();
            let index = 0;
            for (const row of block.getProperty('rows').enumerateArray()) {
                const cells = row.getProperty('cells').getArrayLength();
                if (cells !== count)
                    issue(issues, 'EMAIL_TABLE_COLUMN_MISMATCH', `Email table row ${this.number(index)} has ${this.number(cells)} cells but the table defines ${this.number(count)} columns.`, `$.content.table.rows[${this.number(index)}].cells`);
                index++;
            }
        }
    }
    BuildAllowedReferenceTypes(scope) {
        const catalog = this.BuildScopedCatalog(scope), sources = catalog.getProperty('sources');
        sources.getArrayLength();
        const derived = catalog.getProperty('userDerivedProperties');
        derived.getArrayLength();
        const schemas = catalog.tryGetProperty('derivedPropertySchemas');
        const templates = function* () { yield* sources.enumerateArray(); yield* derived.enumerateArray(); if (schemas !== undefined)
            for (const property of schemas.enumerateObject())
                yield* property.value.enumerateArray(); };
        const result = new Set();
        for (const item of templates()) {
            const template = item.getProperty('template');
            if (template.tryGetProperty('type') !== undefined)
                result.add(template.getProperty('type').getString());
        }
        return result;
    }
    BuildAllowedConstantWhitelist(scope) {
        const result = new Set(), catalog = this.BuildScopedCatalog(scope);
        for (const item of catalog.getProperty('sources').enumerateArray()) {
            const template = item.getProperty('template'), value = template.tryGetProperty('value');
            if (value?.valueKind !== 'String')
                continue;
            const label = template.tryGetProperty('label');
            if (label?.valueKind === 'String' && !template.getRawText().includes('{{'))
                result.add((template.getProperty('value').getString() ?? '') + '\u001f' + (template.getProperty('label').getString() ?? ''));
        }
        return result;
    }
    ValidateNestedWorkflowVariable(reference, userIds, issues) {
        const param = reference.tryGetProperty('param'), id = param?.valueKind === 'Object' ? param.tryGetProperty('id') : undefined;
        if (id?.valueKind !== 'Object')
            return;
        const type = id.tryGetProperty('type');
        if (type !== undefined && type.getString() === 'variable') {
            const param = id.tryGetProperty('param'), identifier = param?.valueKind === 'Object' ? param.tryGetProperty('id') : undefined, variableId = identifier?.valueKind === 'String' ? identifier.getString() : null;
            if (variableId === null || !userIds.has(variableId))
                issue(issues, 'REFERENCE_NOT_AVAILABLE', `Nested user Workflow Variable '${variableId ?? ''}' is not available as a user-type variable in the inherited Workflow Context.`);
        }
        this.ValidateNestedWorkflowVariable(id, userIds, issues);
    }
    ValidateNestedListFieldReference(reference, fields, issues) {
        if (!this.ContainsReferenceType(reference, 'listitem'))
            return;
        const result = this.TryResolveListFieldReference(reference, fields);
        if (result.resolution === null) {
            issue(issues, 'LIST_FIELD_REFERENCE_INVALID', result.error);
            return;
        }
        const label = reference.tryGetProperty('label'), actual = label?.valueKind === 'String' ? label.getString() : null;
        if (actual !== result.resolution.Label)
            issue(issues, 'LIST_FIELD_REFERENCE_INVALID', `List field reference label must be '${result.resolution.Label}', but was '${actual ?? ''}'.`);
    }
    ContainsReferenceType(reference, expected) {
        if (reference.valueKind !== 'Object')
            return false;
        const type = reference.tryGetProperty('type');
        if (type !== undefined && type.getString() === expected)
            return true;
        const param = reference.tryGetProperty('param'), id = param?.valueKind === 'Object' ? param.tryGetProperty('id') : undefined;
        return id !== undefined && this.ContainsReferenceType(id, expected);
    }
    TryResolveListFieldReference(reference, fields) {
        const failure = (error) => ({ resolution: null, error });
        const typeElement = reference.tryGetProperty('type');
        if (typeElement?.valueKind !== 'String')
            return failure('Nested List field reference is missing its type.');
        const type = typeElement.getString();
        if (type === 'listitem') {
            const prop = reference.tryGetProperty('prop');
            if (prop?.valueKind !== 'String')
                return failure('Nested List field reference is missing its InternalName prop.');
            const name = prop.getString();
            let field = null;
            for (const item of fields)
                if (n(item).InternalName === name) {
                    field = item;
                    break;
                }
            if (field === null)
                return failure(`List field InternalName '${name}' is not available in the inherited Data List Context.`);
            return { resolution: { EntityType: this.GetListFieldEntityType(field.Type), Label: 'List field:' + field.DisplayName, RootField: field }, error: null };
        }
        const param = reference.tryGetProperty('param'), id = param?.valueKind === 'Object' ? param.tryGetProperty('id') : undefined;
        if (id?.valueKind !== 'Object')
            return failure(`List field derived reference '${type}' is missing a valid nested param.id.`);
        const source = this.TryResolveListFieldReference(id, fields);
        if (source.resolution === null)
            return source;
        const valid = source.resolution;
        if (valid.EntityType !== type)
            return failure(valid.EntityType === null ? `List field path '${valid.Label}' is a terminal value and cannot be expanded.` : `List field path '${valid.Label}' exposes '${valid.EntityType}' properties, not '${type}'.`);
        const property = reference.tryGetProperty('prop'), prop = property?.valueKind === 'String' ? property.getString() : '', derived = this.TryResolveDerivedProperty(type, prop);
        if (derived === null)
            return failure(`Property '${prop}' is not available for List field derived type '${type}'.`);
        if (type === 'metadata') {
            const expected = valid.RootField.CategoryId, category = param.tryGetProperty('categoryId'), actual = category?.valueKind === 'String' ? category.getString() : null;
            if (isBuilderWhitespace(expected ?? '') || actual !== expected)
                return failure(`Metadata List field '${valid.RootField.InternalName}' must use its Context Rules.categoryId '${expected ?? ''}'.`);
        }
        return { resolution: { EntityType: derived[0], Label: valid.Label + ':' + derived[1], RootField: valid.RootField }, error: null };
    }
    TryResolveDerivedProperty(type, prop) {
        switch (type) {
            case 'user':
                switch (prop) {
                    case 'OrganizationID': return ['org', 'Department'];
                    case 'Email': return [null, 'Email'];
                    case 'JobGrade': return [null, 'Job grade'];
                    case 'LineManager': return ['user', 'Line Manager'];
                    case 'LocationID': return ['loc', 'Location'];
                    case 'Name': return [null, 'Name'];
                }
                break;
            case 'org':
                switch (prop) {
                    case 'Manager': return ['user', 'Manager'];
                    case 'Name': return [null, 'Name'];
                    case 'Parent': return ['org', 'The superior department'];
                }
                break;
            case 'loc':
                switch (prop) {
                    case 'Addresses': return [null, 'Address'];
                    case 'LocationManger': return ['user', 'Location Management'];
                    case 'LocationNum': return [null, 'Location Number'];
                    case 'Location': return [null, 'Name'];
                    case 'PhoneNumber': return [null, 'Phone'];
                }
                break;
            case 'metadata':
                switch (prop) {
                    case 'Code': return [null, 'Code'];
                    case 'Ext': return [null, 'Extension'];
                    case '': return [null, 'Id'];
                    case 'Name': return [null, 'Name'];
                }
                break;
            case 'costcenter':
                switch (prop) {
                    case 'OrgID': return [null, 'Department'];
                    case 'Managers': return [null, 'Manager'];
                    case 'Name': return [null, 'Name'];
                    case 'Code': return [null, 'Number'];
                    case 'Status': return [null, 'Status'];
                }
                break;
        }
        return null;
    }
    GetListFieldEntityType(type) { switch (type) {
        case 'identity-picker': return 'user';
        case 'location-picker': return 'loc';
        case 'metadata': return 'metadata';
        case 'organization-picker': return 'org';
        case 'cost-center-picker': return 'costcenter';
        default: return null;
    } }
    TryGetWorkflowContext(scope) {
        let selected = null;
        const frames = n(scope).Frames;
        nativeChildNotNull(frames, 'source');
        // LastOrDefault's original reverse enumeration; do not deserialize an earlier nonmatching frame.
        for (let index = n(frames).length - 1; index >= 0; index--) {
            const frame = n(frames[index]);
            if (frame.Kind === 'workflow') {
                selected = frame;
                break;
            }
        }
        return selected?.Data?.valueKind === 'Object' ? deserializeNativeJson(selected.Data.getRawText(), nativeFormulaWorkflowFrameJsonType, 'context') : null;
    }
    BuildWorkflowVariableWhitelist(expression) {
        const workflow = this.TryGetWorkflowContext(expression.Requirements.ContextScope), result = new Set();
        if (workflow?.Variables == null)
            return result;
        for (const variable of nativeListEnumerable(workflow.Variables.Basic)) {
            const source = n(variable), id = source.Id, label = this.BuildWorkflowVariableLabel(source.Name);
            result.add(nativeExpressionReferenceKey(new NativeJsonElement(serializeNativeJson({ type: 'variable', param: { id }, label }, variableReferenceType, 'default')), this.Context));
        }
        return result;
    }
    BuildWorkflowUserVariableWhitelist(expression) {
        const workflow = this.TryGetWorkflowContext(expression.Requirements.ContextScope), result = new Set();
        if (workflow?.Variables == null)
            return result;
        for (const variable of nativeListEnumerable(workflow.Variables.Basic))
            if (n(variable).Type === 'user')
                result.add(variable.Id);
        return result;
    }
    BuildListFieldDefinitions(scope) {
        const result = [];
        for (const field of listFrameFields(scope)) {
            const name = tryString(field, 'InternalName', 'internalName');
            if (name === null)
                continue;
            const display = tryString(field, 'DisplayName', 'displayName');
            if (display === null)
                continue;
            const type = tryString(field, 'Type', 'type');
            if (type === null)
                continue;
            const rules = field.tryGetProperty('Rules') ?? field.tryGetProperty('rules'), category = rules?.valueKind === 'Object' ? rules.tryGetProperty('categoryId') ?? rules.tryGetProperty('CategoryId') : undefined;
            result.push({ InternalName: name, DisplayName: display, Type: type, CategoryId: category?.valueKind === 'String' ? category.getString() : null });
        }
        return result;
    }
    BuildListFieldWhitelist(scope) {
        const result = new Set();
        for (const field of listFrameFields(scope)) {
            const name = tryString(field, 'InternalName', 'internalName');
            if (name === null)
                continue;
            const display = tryString(field, 'DisplayName', 'displayName');
            if (display === null)
                continue;
            result.add(nativeExpressionReferenceKey(new NativeJsonElement(serializeNativeJson({ type: 'listitem', prop: name, label: 'List field:' + display }, fieldReferenceType, 'default')), this.Context));
        }
        return result;
    }
    BuildFixedReferenceWhitelist(scope) {
        const result = new Set(), catalog = this.BuildScopedCatalog(scope);
        for (const source of catalog.getProperty('sources').enumerateArray()) {
            const value = source.getProperty('template');
            if (value.tryGetProperty('type') === undefined)
                continue;
            const label = value.tryGetProperty('label');
            if (label === undefined || value.getRawText().includes('{{') || label.getString() === null)
                continue;
            result.add(nativeExpressionReferenceKey(value, this.Context));
        }
        return result;
    }
    BuildScopedCatalog(scope) {
        return buildNativeExpressionCompactCatalog(getNativeExpressionSchema(this.Context.ResourceSnapshot), this.Context, scope, tryGetNativeWorkflowNodeExpressionOwner(this.Context.AgentContext.GetRequired(this.Context.ContextType).Requirements.ContextScope)?.Type ?? null);
    }
    BuildWorkflowVariableLabel(name) { const prefix = 'Workflow Variables:'; return n(name).startsWith(prefix) ? name : prefix + name; }
}
export const nativeExpressionSubmitParameters = [
    { Name: 'segments', ClrType: 'System.Text.Json.JsonElement', Description: 'The complete definition: a non-empty segment array in flow mode, or a rich-text document object in email mode.', Optional: false },
    { Name: 'expressionMode', ClrType: 'System.String', Description: "Final serialization mode. Use 'email' only when the intent explicitly targets isEmailExpr or an email body; otherwise use 'flow'.", Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeExpressionSubmitTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'expression_submit';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeExpressionSubmitTool.ToolName; }
    get EventDisplayName() { return 'Submit Expression'; }
    get Description() { return 'Validate and persist one complete workflow Expression definition. Flow mode accepts the legacy segment array. Email mode accepts a rich-text document with paragraphs, lists, tables, marks, and structured references. Select email only for an explicitly requested isEmailExpr or email body; recipient Email fields, to, cc, and subject remain flow.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { const handler = new NativeExpressionSubmitHandler(this.bindings.GetExecutionBindings(context)); return this.bindings.BindHandler((segments, mode, signal) => handler.ExecuteAsync(segments, mode, signal), nativeExpressionSubmitParameters); }
}
