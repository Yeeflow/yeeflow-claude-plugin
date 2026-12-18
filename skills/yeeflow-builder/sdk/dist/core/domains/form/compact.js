import { assertJson, object, ProtocolError, requireValue } from '../../../contracts/values.js';
import { validateResourceContents } from '../../../contracts/fixed-resources.js';
import { evaluateEmbeddedSchema } from '../../embedded-schema.js';
import { canonicalFormControlType, prepareLegacyFormControlForValidation } from './legacy.js';
import { normalizeNewFormDefinition, validateFormControlStructure } from './structure.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonblank = (value) => typeof value === 'string' && !!value.trim();
const jsonPath = (path, key) => `${path}['${key.replace(/'/g, "\\'")}']`;
const error = (code, path, message, fragment = undefined, schemaPath = null, suggestedFix = null) => ({ code, path, message, fragment: fragment === undefined ? null : structuredClone(fragment), schemaPath, suggestedFix });
function stringValue(value) {
    requireValue(value === undefined || value === null || typeof value === 'string', 'InvalidCompactSchemaString', 'schema');
    return typeof value === 'string' ? value : undefined;
}
function flag(value) {
    requireValue(value === undefined || value === null || typeof value === 'boolean', 'InvalidCompactSchemaBoolean', 'schema');
    return value === true;
}
function matches(value, type) {
    switch (type.toLowerCase()) {
        case 'string': return typeof value === 'string' || typeof value === 'number';
        case 'number': return typeof value === 'number';
        case 'boolean': return typeof value === 'boolean';
        case 'array': return Array.isArray(value);
        case 'object': return record(value);
        case 'enum': return typeof value === 'string' || typeof value === 'number';
        default: return false;
    }
}
function at(value, pointer) {
    let current = value;
    for (const key of pointer.split('/').slice(1).map(part => part.replace(/~1/g, '/').replace(/~0/g, '~'))) {
        if (!record(current) && !Array.isArray(current))
            return undefined;
        current = Array.isArray(current) ? current[Number(key)] : current[key];
    }
    return current;
}
function appendPointer(path, pointer) {
    const segments = pointer.replace(/^#/, '').split('/').slice(1).filter(Boolean)
        .map(part => part.replace(/~1/g, '/').replace(/~0/g, '~'));
    return path + segments.map(key => /^[+-]?\d+$/.test(key.trim()) && Number(key) >= -2147483648 && Number(key) <= 2147483647
        ? `[${key}]` : jsonPath('', key)).join('');
}
function embedded(schemaText, value, path) {
    return evaluateEmbeddedSchema(schemaText, value).map(issue => error(issue.code, appendPointer(path, issue.instancePointer), issue.message, at(value, issue.instancePointer) ?? value, issue.schemaPointer, issue.suggestedFix));
}
function scalar(value, type, definition, path, issues) {
    if (flag(definition.isFormulaVars) && record(value)) {
        const valid = ['exprType', 'valueType', 'id', 'type', 'name'].every(key => nonblank(value[key]))
            && value.type === 'expr' && ['variable', 'list_field', 'application', 'simple'].includes(String(value.exprType));
        if (!valid) {
            issues.push(error('FORMULA_VARIABLE_INVALID', path, 'Expected a complete variable, List field, context, instance, or static reference object.', value));
            return;
        }
        if (type === 'string')
            return;
    }
    const alternatives = definition.acceptedValueTypes;
    const valid = Array.isArray(alternatives) ? alternatives.some(name => typeof name === 'string'
        && (name === 'string' ? typeof value === 'string' : matches(value, name))) : matches(value, type);
    if (!valid) {
        const kind = Array.isArray(value) ? 'array' : record(value) ? 'object' : typeof value === 'boolean' ? String(value) : typeof value;
        issues.push(error('VALUE_TYPE_INVALID', path, `Expected '${type}' but found '${kind}'.`, value));
        return;
    }
    if (type.toLowerCase() === 'enum' && record(definition.enum)) {
        const actual = JSON.stringify(value).replace(/^"+|"+$/g, '');
        if (!Object.hasOwn(definition.enum, actual) && !(Object.hasOwn(definition.enum, '{LayoutID}') && /^[0-9]+$/.test(actual)))
            issues.push(error('ENUM_VALUE_INVALID', path, `Value '${actual}' is not one of the documented enum values.`, value));
    }
    const schemaText = definition.validationSchema !== undefined && definition.validationSchema !== null
        ? JSON.stringify(definition.validationSchema) : stringValue(definition.description);
    if (schemaText?.trimStart().startsWith('{'))
        issues.push(...embedded(schemaText, value, path));
}
function documentProperties(value, definitions, path, issues) {
    for (const [key, item] of Object.entries(value)) {
        const definition = definitions[key];
        if (record(definition) && item !== null)
            validateDefinition(item, definition, jsonPath(path, key), issues);
    }
}
function validateDefinition(value, definition, path, issues) {
    if (flag(definition.validateDeviceSlots)) {
        let slots;
        if (Array.isArray(value) && value.length >= 2 && value.length <= 4 && value[0] === null)
            slots = value.slice(1).map((item, index) => [`[${index + 1}]`, item]);
        else if (record(value) && Object.keys(value).length > 0 && Object.keys(value).every(key => ['1', '2', '3'].includes(key)))
            slots = Object.entries(value).map(([key, item]) => [`['${key}']`, item]);
        else {
            issues.push(error('DEVICE_VALUE_INVALID', path, 'Expected [null, desktopValue, tabletValue, mobileValue] or a device map keyed by 1, 2, 3.', value));
            return;
        }
        for (const [slot, item] of slots) {
            if (item === null)
                continue;
            if (record(definition.responsiveValueSchema))
                issues.push(...embedded(JSON.stringify(definition.responsiveValueSchema), item, path + slot));
            else
                scalar(item, stringValue(definition.valueType), definition, path + slot, issues);
        }
        return;
    }
    if (record(definition.properties)) {
        if (!record(value)) {
            issues.push(error('VALUE_TYPE_INVALID', path, 'Expected an object.', value));
            return;
        }
        if (Array.isArray(definition.required))
            for (const key of definition.required)
                if (typeof key === 'string' && (value[key] === undefined || value[key] === null))
                    issues.push(error('PROPERTY_REQUIRED', jsonPath(path, key), 'Required setting is missing.', value));
        documentProperties(value, definition.properties, path, issues);
        return;
    }
    const type = stringValue(definition.valueType);
    if (!nonblank(type)) {
        issues.push(error('SCHEMA_PROPERTY_INVALID', path, 'A property definition must specify properties or valueType.', value));
        return;
    }
    if (flag(definition.allowDevice) && Array.isArray(value)) {
        if (type.toLowerCase() !== 'array')
            value.forEach((item, index) => { if (item !== null)
                scalar(item, type, definition, `${path}[${index}]`, issues); });
        return;
    }
    scalar(value, type, definition, path, issues);
    if (flag(definition.validateItems) && record(definition.items) && Array.isArray(value)) {
        const itemDefinition = definition.items;
        value.forEach((item, index) => item !== null ? validateDefinition(item, itemDefinition, `${path}[${index}]`, issues)
            : issues.push(error('VALUE_TYPE_INVALID', `${path}[${index}]`, 'Expected a setting object.')));
    }
}
function schemaReader(source) {
    const resources = structuredClone(source.resources);
    validateResourceContents(resources);
    const index = new Map(resources.map(resource => [resource.relativePath.toLowerCase(), resource]));
    requireValue(index.size === resources.length, 'AmbiguousControlResourcePath', 'resources');
    function read(path) {
        const resource = index.get(path.toLowerCase());
        if (!resource)
            return undefined;
        requireValue(resource.kind === 'Schema', 'FixedResourceKindMismatch', resource.relativePath);
        return JSON.parse(resource.content);
    }
    function resolve(node) {
        if (Array.isArray(node)) {
            node.forEach(resolve);
            return;
        }
        if (!record(node))
            return;
        if (node.schemaRef !== undefined && node.schemaRef !== null && !record(node.schemaRef) && !Array.isArray(node.schemaRef)) {
            const path = stringValue(node.schemaRef);
            requireValue(path.startsWith('schemas/control/shared/') && !path.includes('..') && !path.includes('\\'), 'InvalidSharedControlSchemaReference', path);
            const schema = read(path);
            requireValue(record(schema), 'UnavailableSharedControlSchema', path);
            node.validationSchema = schema;
        }
        for (const [key, child] of Object.entries(node))
            if (key !== 'validationSchema' && child !== null)
                resolve(child);
    }
    return { read, resolve };
}
function controls(nodes, path, issues, reader, signal) {
    nodes.forEach((node, index) => {
        signal?.throwIfAborted();
        const location = `${path}[${index}]`;
        if (!record(node)) {
            issues.push(error('CONTROL_MUST_BE_OBJECT', location, 'A Form control must be a JSON object.', node));
            return;
        }
        const type = node.type;
        if (!nonblank(type))
            issues.push(error('CONTROL_TYPE_REQUIRED', jsonPath(location, 'type'), 'A Form control must contain a non-empty type.', node));
        else {
            const canonical = canonicalFormControlType(type), schemaPath = `schemas/control/${canonical}/schema.json`;
            let schema;
            try {
                schema = reader.read(schemaPath);
            }
            catch (exception) {
                if (!(exception instanceof SyntaxError))
                    throw exception;
                issues.push(error('CONTROL_SCHEMA_INVALID', location, exception.message, node));
            }
            if (schema !== undefined) {
                if (!record(schema))
                    issues.push(error('CONTROL_SCHEMA_INVALID', location, 'The control schema must be a JSON object.', node));
                else {
                    reader.resolve(schema);
                    if (Array.isArray(schema.control_types) && !schema.control_types.some(item => stringValue(item)?.toLowerCase() === canonical.toLowerCase()))
                        issues.push(error('CONTROL_TYPE_MISMATCH', jsonPath(location, 'type'), `Control type '${type}' is not supported by schema '${schemaPath}'.`, type));
                    if (record(schema.configurations)) {
                        let compatible = true;
                        try {
                            documentProperties(prepareLegacyFormControlForValidation(node, schema.configurations), schema.configurations, location, issues);
                        }
                        catch (exception) {
                            if (!(exception instanceof ProtocolError) || exception.code !== 'CONTROL_LEGACY_INVALID')
                                throw exception;
                            issues.push(error('CONTROL_LEGACY_INVALID', location, exception.path, node));
                            compatible = false;
                        }
                        if (compatible && Array.isArray(node.children) && node.children.length > 0 && schema.configurations.children == null)
                            issues.push(error('CONTROL_CHILDREN_UNSUPPORTED', jsonPath(location, 'children'), `Control type '${type}' does not support children.`));
                    }
                }
            }
        }
        if (Array.isArray(node.children))
            controls(node.children, jsonPath(location, 'children'), issues, reader, signal);
        else if (node.children !== undefined && node.children !== null)
            issues.push(error('CONTROL_CHILDREN_MUST_BE_ARRAY', jsonPath(location, 'children'), 'A control children property must be an array.', node.children));
    });
}
/** Complete compact property/control traversal; unknown native properties are deliberately ignored. */
export function validateCompactWorkflowForm(value, source, isNew = false, signal) {
    signal?.throwIfAborted();
    assertJson(value);
    const issues = [];
    if (!record(value))
        return { valid: false, issues: [error('FORM_MUST_BE_OBJECT', '$', 'The Form definition must be a JSON object.')] };
    const form = normalizeNewFormDefinition(value, isNew), reader = schemaReader(source);
    let schema;
    try {
        schema = reader.read('schemas/workflow/form/schema.json');
    }
    catch (exception) {
        if (!(exception instanceof SyntaxError))
            throw exception;
        return { valid: false, issues: [error('FORM_SCHEMA_INVALID', '$', exception.message)] };
    }
    if (schema === undefined)
        return { valid: false, issues: [error('FORM_SCHEMA_NOT_FOUND', '$', "Workflow Form schema 'schemas/workflow/form/schema.json' was not found.")] };
    if (!record(schema) || !record(schema.configurations))
        return { valid: false, issues: [error('FORM_SCHEMA_INVALID', '$', !record(schema) ? 'The Form schema must be a JSON object.' : 'The Form schema must contain a configurations object.')] };
    documentProperties(form, schema.configurations, '$', issues);
    if (record(form.formdef)) {
        if (Array.isArray(form.formdef.children))
            controls(form.formdef.children, '$.formdef.children', issues, reader, signal);
        else if (form.formdef.children !== undefined && form.formdef.children !== null)
            issues.push(error('FORM_CHILDREN_MUST_BE_ARRAY', '$.formdef.children', 'The Form definition children property must be an array.', form.formdef.children));
    }
    signal?.throwIfAborted();
    return { valid: issues.length === 0, issues };
}
export function validateCompactFormProperty(value, definition, path) {
    assertJson(value);
    assertJson(definition);
    const issues = [];
    if (value !== null)
        validateDefinition(value, object(definition, 'definition'), path, issues);
    return { valid: issues.length === 0, issues };
}
export function validateCompactControlSubtree(value, source, signal) {
    signal?.throwIfAborted();
    assertJson(value);
    const issues = validateFormControlStructure([value], '$', true).map(message => error('CONTROL_STRUCTURE_INVALID', '$', message));
    controls([structuredClone(value)], '$', issues, schemaReader(source), signal);
    return { valid: issues.length === 0, issues };
}
