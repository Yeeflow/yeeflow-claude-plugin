// Complete DirectFormulaTool.cs DirectFormulaBuilder; all public payloads retain the unique NativeJsonElement.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeDirectFormulaBuildError } from '../../../contracts/native-direct-formula.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { nativeFormulaWorkflowName } from './formula-native-context.js';
export const nativeDirectFormulaSourceSchemaPath = 'schemas/workflow/formula/direct-source.schema.json';
export const nativeDirectFormulaResourceScopes = Object.freeze(['workflow']);
export const nativeDirectFormulaCatalogPath = 'schemas/workflow/formula/schema.json';
const referenceType = { kind: 'object', name: 'System.Object', members: ['type', 'exprType', 'valueType', 'prop', 'id', 'name'].map(name => ({ name, type: { kind: 'string', nullable: true } })) };
const literalType = { kind: 'object', name: 'System.Object', members: [{ name: 'type', type: { kind: 'string' } }, { name: 'value', type: { kind: 'string', nullable: true } }] };
function token(value, boolean = false) {
    const members = (boolean ? { ...literalType, members: [literalType.members[0], { name: 'value', type: { kind: 'boolean' } }] } : ('value' in value ? literalType : referenceType)).members.filter(member => Object.hasOwn(value, member.name));
    return new NativeJsonElement(serializeNativeJson(value, { kind: 'object', name: 'System.Object', members }, 'default'));
}
function notNull(value) {
    if (value === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return value;
}
function sequence(value) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return value;
}
function lastFrame(scope, kind) {
    return [...sequence(notNull(scope).Frames)].reverse().find(frame => notNull(frame).Kind === kind);
}
const errorType = (error) => error instanceof Error && 'exceptionType' in error && typeof error.exceptionType === 'string' ? error.exceptionType.replace(/^System\./, '') : null;
const sourceNotFound = (source, id) => new NativeDirectFormulaBuildError('direct_formula_source_not_found', `${source} '${id}' is not present in the inherited trusted Context.`);
const sourceAmbiguous = (source, id) => new NativeDirectFormulaBuildError('direct_formula_source_ambiguous', `${source} '${id}' appears more than once in the inherited trusted Context.`);
const sourceNotAllowed = (source, id, scope, contextKind) => new NativeDirectFormulaBuildError('direct_formula_source_not_allowed', `${source} '${id}' is not available for Formula scope '${scope}' and context '${contextKind}'.`);
function readRequiredString(source, propertyName) {
    const value = source.tryGetProperty(propertyName), text = value?.valueKind === 'String' ? value.getString() : null;
    if (text === null || isBuilderWhitespace(text))
        throw new NativeDirectFormulaBuildError('direct_formula_source_invalid', `Direct Formula source property '${propertyName}' must be a non-empty string.`);
    return text;
}
const tryGetProperty = (source, first, second) => source.tryGetProperty(first) ?? source.tryGetProperty(second);
function tryReadString(source, first, second) {
    const property = tryGetProperty(source, first, second), value = property?.valueKind === 'String' ? property.getString() : null;
    return value === null || isBuilderWhitespace(value) ? null : value;
}
export class NativeDirectFormulaBuilder {
    contextOperations;
    static SourceSchemaPath = nativeDirectFormulaSourceSchemaPath;
    static ResourceScopes = nativeDirectFormulaResourceScopes;
    constructor(contextOperations) {
        this.contextOperations = contextOperations;
    }
    Build(source, contextScope, catalog, scope, contextKind) {
        const kind = readRequiredString(source, 'kind');
        let built;
        switch (kind) {
            case 'string':
                built = token({ type: 'str', value: source.getProperty('value').getString() });
                break;
            case 'number':
                built = this.BuildNumberToken(source.getProperty('value'));
                break;
            case 'boolean':
                built = token({ type: 'bool', value: source.getProperty('value').getBoolean() }, true);
                break;
            case 'empty':
                built = token({ type: 'str', value: '' });
                break;
            case 'workflowVariable':
                built = this.BuildWorkflowVariable(contextScope, catalog, scope, contextKind, readRequiredString(source, 'id'), false);
                break;
            case 'workflowListVariable':
                built = this.BuildWorkflowVariable(contextScope, catalog, scope, contextKind, readRequiredString(source, 'id'), true);
                break;
            case 'temporaryVariable':
                built = this.BuildContextVariable(contextScope, scope, contextKind, catalog, readRequiredString(source, 'id'), true);
                break;
            case 'filterVariable':
                built = this.BuildContextVariable(contextScope, scope, contextKind, catalog, readRequiredString(source, 'id'), false);
                break;
            case 'listField':
                built = this.BuildListField(contextScope, scope, contextKind, catalog, readRequiredString(source, 'fieldId'));
                break;
            default: throw new NativeDirectFormulaBuildError('direct_formula_source_invalid', `Direct Formula source kind '${kind}' is not supported.`);
        }
        return new NativeJsonElement(serializeNativeJson([built], { kind: 'array', element: { kind: 'json-element' }, clrArray: true }, 'default'));
    }
    BuildNumberToken(value) {
        if (value.valueKind === 'Number')
            return token({ type: 'num', value: value.getRawText() });
        if (value.valueKind === 'String')
            return token({ type: 'num', value: value.getString() });
        throw new NativeDirectFormulaBuildError('direct_formula_source_invalid', 'A direct number source requires a JSON number or canonical decimal string.');
    }
    BuildWorkflowVariable(contextScope, catalog, scope, contextKind, id, requireList) {
        let workflow;
        try {
            workflow = this.contextOperations.GetRequiredWorkflowFrame(contextScope);
        }
        catch (error) {
            if (['AIExecutionStateException', 'JsonException', 'JsonReaderException'].includes(errorType(error) ?? ''))
                throw new NativeDirectFormulaBuildError('direct_formula_context_unavailable', 'The inherited Context does not contain authoritative Workflow variables.');
            throw error;
        }
        const matches = sequence(notNull(workflow.Variables).Basic).filter(variable => notNull(variable).Id === id), source = requireList ? 'Workflow list variable' : 'Workflow variable';
        if (matches.length === 0)
            throw sourceNotFound(source, id);
        if (matches.length > 1)
            throw sourceAmbiguous(source, id);
        const variable = notNull(matches[0]), isList = variable.Type === 'list';
        if (isList !== requireList)
            throw new NativeDirectFormulaBuildError('direct_formula_source_type_mismatch', `Workflow variable '${id}' has type '${variable.Type ?? ''}', but source kind requires a ${requireList ? 'list' : 'non-list'} variable.`);
        const built = token({ type: 'expr', exprType: 'variable', valueType: variable.Type, id: variable.Id, name: nativeFormulaWorkflowName(variable.Name) });
        if (!nativeDirectFormulaMatchesCatalogReference(catalog, built, scope, contextKind))
            throw sourceNotAllowed(source, id, scope, contextKind);
        return built;
    }
    BuildContextVariable(contextScope, scope, contextKind, catalog, id, temporary) {
        const available = this.ReadContextVariableIds(contextScope, scope, temporary), matches = available.filter(candidate => candidate === id).length, source = temporary ? 'Temporary variable' : 'Filter variable';
        if (matches === 0)
            throw sourceNotFound(source, id);
        if (matches > 1)
            throw sourceAmbiguous(source, id);
        const built = token({ type: 'expr', exprType: 'variable', valueType: 'string', id: (temporary ? '__temp_' : '__filter_') + id, name: id });
        if (!nativeDirectFormulaMatchesCatalogReference(catalog, built, scope, contextKind))
            throw sourceNotAllowed(source, id, scope, contextKind);
        return built;
    }
    ReadContextVariableIds(contextScope, scope, temporary) {
        if (scope === 'dashboard') {
            const frame = lastFrame(contextScope, 'dashboard'), dashboard = frame === undefined ? null : this.contextOperations.GetDashboardFrameData(frame);
            if (dashboard === null)
                return [];
            const variables = notNull(dashboard.Variables);
            return sequence(temporary ? variables.TempVars : variables.Filter).map(item => notNull(item).Id);
        }
        if (scope === 'list.form') {
            const frame = lastFrame(contextScope, 'datalist.form'), listForm = frame === undefined ? null : this.contextOperations.GetListFormFrameData(frame);
            if (listForm === null)
                return [];
            const variables = notNull(listForm.Variables);
            return sequence(temporary ? variables.TempVars : variables.Filter).map(item => notNull(item).Id);
        }
        const frame = lastFrame(contextScope, 'workflow'), workflow = frame === undefined ? null : this.contextOperations.GetWorkflowFrameData(frame);
        if (workflow === null)
            return [];
        const variables = notNull(workflow.Variables);
        return sequence(temporary ? variables.TemporaryVariables : variables.Filters).map(item => notNull(item).Id);
    }
    BuildListField(contextScope, scope, contextKind, catalog, fieldId) {
        if (scope === 'datareport')
            return this.BuildDataReportField(contextScope, scope, contextKind, catalog, fieldId);
        const data = lastFrame(contextScope, 'datalist')?.Data, fields = data?.valueKind === 'Object' ? tryGetProperty(data, 'fields', 'Fields') : undefined;
        if (fields?.valueKind !== 'Array')
            throw new NativeDirectFormulaBuildError('direct_formula_context_unavailable', 'The inherited Context does not contain authoritative Data List fields.');
        const matches = [...fields.enumerateArray()].filter(field => field.valueKind === 'Object' && tryReadString(field, 'FieldID', 'fieldId') === fieldId).map(field => field.clone());
        if (matches.length === 0)
            throw sourceNotFound('List field', fieldId);
        if (matches.length > 1)
            throw sourceAmbiguous('List field', fieldId);
        const field = matches[0];
        const requiredMetadata = (first, second) => {
            const value = tryReadString(field, first, second);
            if (value === null)
                throw new NativeDirectFormulaBuildError('direct_formula_context_invalid', `List field '${fieldId}' is missing Type, FieldName, InternalName, or DisplayName metadata.`);
            return value;
        };
        // Original || chain stops reading later metadata as soon as one field is missing or blank.
        const valueType = requiredMetadata('Type', 'type'), fieldName = requiredMetadata('FieldName', 'fieldName'), internalName = requiredMetadata('InternalName', 'internalName'), displayName = requiredMetadata('DisplayName', 'displayName');
        const built = token({ type: 'expr', exprType: 'list_field', valueType, prop: fieldName, id: internalName, name: 'List Fields:' + displayName });
        if (!this.contextOperations.IsListFieldReference(contextScope, built) || !nativeDirectFormulaMatchesCatalogReference(catalog, built, scope, contextKind))
            throw sourceNotAllowed('List field', fieldId, scope, contextKind);
        return built;
    }
    BuildDataReportField(contextScope, scope, contextKind, catalog, fieldId) {
        const references = this.contextOperations.BuildContextReferences(contextScope, scope, contextKind);
        const matches = [...references.enumerateArray()].map(reference => reference.getProperty('token')).filter(built => built.getProperty('id').getString() === fieldId);
        if (matches.length === 0)
            throw sourceNotFound('Data Report component-output field', fieldId);
        if (matches.length > 1)
            throw sourceAmbiguous('Data Report component-output field', fieldId);
        const built = matches[0];
        if (!nativeDirectFormulaMatchesCatalogReference(catalog, built, scope, contextKind))
            throw sourceNotAllowed('Data Report component-output field', fieldId, scope, contextKind);
        return built;
    }
}
/** Raw original FormulaToolResources.MatchesCatalogReference and all recursive template helpers. */
export function nativeDirectFormulaMatchesCatalogReference(catalog, reference, scope, contextKind = 'general') {
    return containsMatching(catalog.getProperty('variableSources'), reference, scope, null, null, null, contextKind);
}
function stringSet(element, key) {
    const values = element.tryGetProperty(key);
    if (values?.valueKind !== 'Array')
        return null;
    return new Set([...values.enumerateArray()].filter(item => item.valueKind === 'String').map(item => item.getString()));
}
function excludedKinds(element) {
    const mappings = element.tryGetProperty('excludedContextKindsByScope');
    if (mappings?.valueKind !== 'Object')
        return null;
    const result = new Map();
    for (const property of mappings.enumerateObject()) {
        const name = property.name;
        const values = new Set([...property.value.enumerateArray()].filter(item => item.valueKind === 'String').map(item => item.getString()));
        if (result.has(name))
            throw new NativeChildRuntimeError('ArgumentException', `An item with the same key has already been added. Key: ${name}`);
        result.set(name, values);
    }
    return result;
}
function containsMatching(element, reference, scope, scopes, kinds, excluded, contextKind) {
    if (element.valueKind !== 'Object')
        return false;
    const effectiveScopes = stringSet(element, 'scope') ?? scopes, effectiveKinds = stringSet(element, 'contextKinds') ?? kinds, effectiveExcluded = excludedKinds(element) ?? excluded;
    if (element.tryGetProperty('type')?.valueKind === 'String' && element.getProperty('type').getString() === 'expr'
        && (effectiveScopes === null || effectiveScopes.size === 0 || effectiveScopes.has(scope))
        && (effectiveKinds === null || effectiveKinds.size === 0 || effectiveKinds.has(contextKind) || ['kanban', 'gantt'].includes(contextKind) && effectiveKinds.has('collection'))
        && !effectiveExcluded?.get(scope)?.has(contextKind) && matchesTemplate(element, reference))
        return true;
    for (const property of element.enumerateObject())
        if (property.value.valueKind === 'Object' && containsMatching(property.value, reference, scope, effectiveScopes, effectiveKinds, effectiveExcluded, contextKind))
            return true;
    return false;
}
function matchesTemplate(template, reference) {
    const replacements = new Map();
    for (const field of ['type', 'exprType', 'valueType', 'id', 'name', 'key', 'ctx', 'prop']) {
        const expected = template.tryGetProperty(field), actual = reference.tryGetProperty(field);
        if ((expected !== undefined) !== (actual !== undefined))
            return false;
        if (expected === undefined)
            continue;
        if (expected.valueKind !== 'String' || actual.valueKind !== 'String' || !matchesTemplateValue(expected.getString(), actual.getString(), replacements))
            return false;
    }
    return true;
}
function matchesTemplateValue(template, actual, replacements) {
    const placeholders = [...template.matchAll(/\{\{([A-Za-z][A-Za-z0-9]*)\}\}/g)];
    if (placeholders.length === 0)
        return template === actual;
    const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let pattern = '^', offset = 0;
    for (const placeholder of placeholders) {
        pattern += escape(template.slice(offset, placeholder.index)) + '([^\n]+?)';
        offset = placeholder.index + placeholder[0].length;
    }
    // .NET Regex dot excludes LF only, and $ also permits the position immediately before a final LF.
    const match = new RegExp(pattern + escape(template.slice(offset)) + '(?=(?:\n)?(?![\\s\\S]))').exec(actual);
    if (match === null)
        return false;
    for (let index = 0; index < placeholders.length; index++) {
        const name = placeholders[index][1], value = match[index + 1];
        if (replacements.has(name) && replacements.get(name) !== value)
            return false;
        replacements.set(name, value);
    }
    return true;
}
