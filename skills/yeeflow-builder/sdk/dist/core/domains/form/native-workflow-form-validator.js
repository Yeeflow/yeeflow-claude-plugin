import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { NativeFormJsonPointer } from './native-json-pointer.js';
import { tryParseNativeCurrentCultureInt32 } from '../../native-current-culture-int32.js';
import { nativeAIJsonStorageOptions } from '../../native-ai-json-options.js';
import { evaluateNativeEmbeddedSchema } from '../../embedded-schema-native.js';
export class NativeWorkflowFormValidationResult {
    Issues;
    constructor(Issues) {
        this.Issues = Issues;
    }
    get IsValid() { return n(this.Issues).length === 0; }
}
export const nativeWorkflowFormValidationIssueJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowFormValidationIssue', constructorParameters: true, members: [
        { name: 'Code', jsonName: 'code', type: { kind: 'string' } }, { name: 'Path', jsonName: 'path', type: { kind: 'string' } },
        { name: 'Message', jsonName: 'message', type: { kind: 'string' } }, { name: 'Fragment', jsonName: 'fragment', type: { kind: 'json-element', nullable: true } },
        { name: 'SchemaPath', jsonName: 'schemaPath', type: { kind: 'string' } }, { name: 'SuggestedFix', jsonName: 'suggestedFix', type: { kind: 'string' } },
    ] };
export function nativeWorkflowFormJsonPath(path, property) { return `${path ?? ''}['${n(property).replace(/'/g, "\\'")}']`; }
/** Entire original pointer/dot/bracket location parser. Segment spellings remain unchanged after Int32 classification. */
export function parseNativeWorkflowFormLocationSegments(location) {
    if (location === '' || location === '#' || location === '$')
        return [];
    if (n(location).startsWith('#'))
        location = location.slice(1);
    if (location.startsWith('/'))
        return location.split('/').filter(segment => segment.length > 0).map(segment => segment.replace(/~1/g, '/').replace(/~0/g, '~'));
    const segments = [];
    let index = location.startsWith('$') ? 1 : 0;
    while (index < location.length) {
        if (location[index] === '.') {
            const start = ++index;
            while (index < location.length && location[index] !== '.' && location[index] !== '[')
                index++;
            if (index > start)
                segments.push(location.slice(start, index));
            continue;
        }
        if (location[index] === '[') {
            const end = location.indexOf(']', index + 1);
            if (end < 0)
                break;
            let segment = trimBuilderWhitespace(location.slice(index + 1, end));
            if (segment.length >= 2 && segment[0] === "'" && segment.at(-1) === "'")
                segment = segment.slice(1, -1).replace(/\\'/g, "'");
            segments.push(segment);
            index = end + 1;
            continue;
        }
        index++;
    }
    return segments;
}
export function appendNativeWorkflowFormJsonPointer(path, pointer, currentCulture) {
    if (pointer === null || pointer.length === 0)
        return path;
    return (path ?? '') + parseNativeWorkflowFormLocationSegments(pointer).map(segment => tryParseNativeCurrentCultureInt32(segment, currentCulture) !== null
        ? `[${segment}]` : nativeWorkflowFormJsonPath('', segment)).join('');
}
/** Full original compact property validator. The sole embedded Schema implementation is called without another Schema evaluator. */
export class NativeWorkflowFormPropertyValidator {
    Operations;
    constructor(Operations) {
        this.Operations = Operations;
    }
    Error(code, path, message, fragment = null, schemaPath = null, suggestedFix = null) {
        return { Code: code, Path: path, Message: message, Fragment: fragment === null ? null : this.Operations.SerializeDefinitionNodeToElement(fragment, nativeAIJsonStorageOptions), SchemaPath: schemaPath, SuggestedFix: suggestedFix };
    }
    ValidateDocumentProperties(value, definitions, path, issues) {
        for (const [propertyName, propertyValue] of n(value)) {
            const definition = n(definitions).get(propertyName);
            if (!(definition instanceof Obj) || propertyValue === null)
                continue;
            this.ValidateDefinition(propertyValue, definition, nativeWorkflowFormJsonPath(path, propertyName), issues);
        }
    }
    ValidateProperty(value, definition, path) {
        const issues = [];
        if (value !== null)
            this.ValidateDefinition(value, definition, path, issues);
        return issues;
    }
    TryValidateEmbeddedSchema(schemaText, value) {
        return evaluateNativeEmbeddedSchema(schemaText, value, { hashContext: this.Operations.JsonDomHashContext });
    }
    AppendEmbeddedDiagnostic(issues, diagnostic, path, value) {
        issues.push(this.Error(diagnostic.code, appendNativeWorkflowFormJsonPointer(path, diagnostic.instancePointer, this.Operations.CurrentCulture), diagnostic.message, NativeFormJsonPointer.Get(value, diagnostic.instancePointer, this.Operations.CurrentCulture) ?? value, diagnostic.schemaPointer, diagnostic.suggestedFix));
    }
    ValidateDefinition(value, definition, path, issues) {
        if (n(definition).get('validateDeviceSlots')?.getValue(nativeJsonDomTypes.boolean) === true) {
            let slots;
            if (value instanceof Arr && value.count >= 2 && value.count <= 4 && value.getAt(0) === null) {
                slots = (function* () { let index = 0; for (const item of value) {
                    if (index++ === 0)
                        continue;
                    yield [`[${index - 1}]`, item];
                } })();
            }
            else if (value instanceof Obj && value.count > 0 && [...value].every(([key]) => key === '1' || key === '2' || key === '3')) {
                slots = (function* () { for (const [key, item] of value)
                    yield [`['${key}']`, item]; })();
            }
            else {
                issues.push(this.Error('DEVICE_VALUE_INVALID', path, 'Expected [null, desktopValue, tabletValue, mobileValue] or a device map keyed by 1, 2, 3.', value));
                return;
            }
            for (const [slot, item] of slots) {
                if (item === null)
                    continue;
                const slotPath = (path ?? '') + slot, slotSchema = definition.get('responsiveValueSchema');
                if (slotSchema instanceof Obj)
                    for (const diagnostic of this.TryValidateEmbeddedSchema(slotSchema.toJsonString(), item))
                        this.AppendEmbeddedDiagnostic(issues, diagnostic, slotPath, item);
                else
                    this.ValidateScalar(item, n(definition.get('valueType')).getValue(nativeJsonDomTypes.string), definition, slotPath, issues);
            }
            return;
        }
        const properties = definition.get('properties');
        if (properties instanceof Obj) {
            if (!(value instanceof Obj)) {
                issues.push(this.Error('VALUE_TYPE_INVALID', path, 'Expected an object.', value));
                return;
            }
            const required = definition.get('required');
            if (required instanceof Arr)
                for (const name of required) {
                    const key = name instanceof Val ? name.tryGetValue(nativeJsonDomTypes.string) : null;
                    if (key?.success && key.value !== null && value.get(key.value) === null)
                        issues.push(this.Error('PROPERTY_REQUIRED', nativeWorkflowFormJsonPath(path, key.value), 'Required setting is missing.', value));
                }
            this.ValidateDocumentProperties(value, properties, path, issues);
            return;
        }
        const valueType = definition.get('valueType')?.getValue(nativeJsonDomTypes.string);
        if (valueType == null || isBuilderWhitespace(valueType)) {
            issues.push(this.Error('SCHEMA_PROPERTY_INVALID', path, 'A property definition must specify properties or valueType.', value));
            return;
        }
        if (definition.get('allowDevice')?.getValue(nativeJsonDomTypes.boolean) === true && value instanceof Arr) {
            if (ordinalIgnoreCaseKey(valueType) === 'ARRAY')
                return;
            for (let index = 0; index < value.count; index++) {
                const item = value.getAt(index);
                if (item !== null)
                    this.ValidateScalar(item, valueType, definition, `${path}[${index}]`, issues);
            }
            return;
        }
        this.ValidateScalar(value, valueType, definition, path, issues);
        if (definition.get('validateItems')?.getValue(nativeJsonDomTypes.boolean) === true) {
            const itemDefinition = definition.get('items');
            if (itemDefinition instanceof Obj && value instanceof Arr)
                for (let index = 0; index < value.count; index++) {
                    const item = value.getAt(index);
                    if (item !== null)
                        this.ValidateDefinition(item, itemDefinition, `${path}[${index}]`, issues);
                    else
                        issues.push(this.Error('VALUE_TYPE_INVALID', `${path}[${index}]`, 'Expected a setting object.'));
                }
        }
    }
    ValidateScalar(value, valueType, definition, path, issues) {
        if (definition.get('isFormulaVars')?.getValue(nativeJsonDomTypes.boolean) === true && value instanceof Obj) {
            let validReference = true;
            for (const key of ['exprType', 'valueType', 'id', 'type', 'name']) {
                const node = value.get(key), text = node instanceof Val ? node.tryGetValue(nativeJsonDomTypes.string) : null;
                if (!text?.success || text.value === null || isBuilderWhitespace(text.value)) {
                    validReference = false;
                    break;
                }
            }
            validReference = validReference && n(value.get('type')).getValue(nativeJsonDomTypes.string) === 'expr'
                && ['variable', 'list_field', 'application', 'simple'].includes(n(value.get('exprType')).getValue(nativeJsonDomTypes.string));
            if (!validReference) {
                issues.push(this.Error('FORMULA_VARIABLE_INVALID', path, 'Expected a complete variable, List field, context, instance, or static reference object.', value));
                return;
            }
            if (valueType === 'string')
                return;
        }
        const alternatives = definition.get('acceptedValueTypes');
        let matches;
        if (alternatives instanceof Arr) {
            matches = false;
            for (const type of alternatives) {
                const name = type instanceof Val ? type.tryGetValue(nativeJsonDomTypes.string) : null;
                if (name?.success && name.value !== null && (name.value === 'string' ? value.getValueKind() === 'String' : this.MatchesValueType(value, name.value))) {
                    matches = true;
                    break;
                }
            }
        }
        else
            matches = this.MatchesValueType(value, valueType);
        if (!matches) {
            issues.push(this.Error('VALUE_TYPE_INVALID', path, `Expected '${valueType ?? ''}' but found '${value.getValueKind().toLowerCase()}'.`, value));
            return;
        }
        if (ordinalIgnoreCaseKey(n(valueType)) === 'ENUM') {
            const enumValues = definition.get('enum');
            if (enumValues instanceof Obj) {
                const text = value.toJsonString();
                let start = 0, end = text.length;
                while (start < end && text[start] === '"')
                    start++;
                while (end > start && text[end - 1] === '"')
                    end--;
                const actual = text.slice(start, end);
                if (!this.MatchesEnumValue(enumValues, actual))
                    issues.push(this.Error('ENUM_VALUE_INVALID', path, `Value '${actual}' is not one of the documented enum values.`, value));
            }
        }
        const schemaText = definition.get('validationSchema')?.toJsonString() ?? definition.get('description')?.getValue(nativeJsonDomTypes.string);
        if (schemaText !== null && schemaText !== undefined && trimBuilderWhitespace(schemaText).startsWith('{')) {
            const embeddedIssues = this.TryValidateEmbeddedSchema(schemaText, value);
            if (embeddedIssues.length > 0)
                for (const diagnostic of embeddedIssues) {
                    // The scalar Source pass resolves the fragment before formatting its path; device slots format the path first.
                    const fragment = NativeFormJsonPointer.Get(value, diagnostic.instancePointer, this.Operations.CurrentCulture);
                    issues.push(this.Error(diagnostic.code, appendNativeWorkflowFormJsonPointer(path, diagnostic.instancePointer, this.Operations.CurrentCulture), diagnostic.message, fragment ?? value, diagnostic.schemaPointer, diagnostic.suggestedFix));
                }
        }
    }
    MatchesEnumValue(enumValues, actual) {
        return enumValues.containsKey(actual) || enumValues.containsKey('{LayoutID}') && actual.length > 0 && !/[^0-9]/.test(actual);
    }
    MatchesValueType(value, valueType) {
        switch (this.Operations.ToLowerInvariant(n(valueType))) {
            case 'string': return value instanceof Val && ['String', 'Number'].includes(value.getValueKind());
            case 'number': return value instanceof Val && value.getValueKind() === 'Number';
            case 'boolean': return value instanceof Val && ['True', 'False'].includes(value.getValueKind());
            case 'array': return value instanceof Arr;
            case 'object': return value instanceof Obj;
            case 'enum': return value instanceof Val && ['String', 'Number'].includes(value.getValueKind());
            default: return false;
        }
    }
}
/** Original static ValidateProperty entry shares the full owning property validator. */
export function validateNativeWorkflowFormPropertyIssues(value, definition, path, operations) {
    return new NativeWorkflowFormPropertyValidator(operations).ValidateProperty(value, definition, path);
}
