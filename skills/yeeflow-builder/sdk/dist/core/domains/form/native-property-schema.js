import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { NativeFormJsonPointer as Pointer } from './native-json-pointer.js';
import { readNativeControlSchemaMarkers } from './native-control-schema-references.js';
export const nativeFormPropertySchemaDiscoveryInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"properties\": {\n    \"paths\": {\n      \"type\": \"array\",\n      \"maxItems\": 5,\n      \"items\": { \"type\": \"string\", \"minLength\": 1 },\n      \"description\": \"Optional JSON Pointer paths returned by a previous call. Omit to enumerate every root property in the selected schema.\"\n    },\n    \"depth\": {\n      \"type\": \"integer\",\n      \"minimum\": 1,\n      \"maximum\": 3,\n      \"default\": 2,\n      \"description\": \"How many nested group levels to include below each returned property.\"\n    }\n  }\n}";
export const nativeFormPropertyChangeJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Form.FormSetPropertiesTool+FormPropertyChange', constructorParameters: true, members: [
        { name: 'Path', type: { kind: 'string' } },
        { name: 'Value', type: { kind: 'json-element', nullable: true } },
        { name: 'Requirement', type: { kind: 'string' } },
        { name: 'AgentType', type: { kind: 'string' }, defaultValue: null },
        { name: 'FormulaDirectSource', type: { kind: 'json-element', nullable: true }, defaultValue: null },
        { name: 'IsDirectFormula', type: { kind: 'boolean' }, defaultValue: false },
    ],
};
export const nativeFormPropertyContinuationStateJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Form.FormSetPropertiesTool+FormPropertyContinuationState', constructorParameters: true,
    members: [{ name: 'Changes', type: { kind: 'array', element: nativeFormPropertyChangeJsonType } }],
};
export function readNativeFormPropertyContinuationState(value) {
    return deserializeNativeJson(value.getRawText(), nativeFormPropertyContinuationStateJsonType, 'context');
}
function argument(message, parameter) {
    throw new NativeChildRuntimeError('ArgumentException', message + (parameter === undefined ? '' : ` (Parameter '${parameter}')`), null, parameter ?? null);
}
function readOptionalString(node) {
    if (!(node instanceof Val))
        return null;
    const value = node.tryGetValue(nativeJsonDomTypes.string);
    return value.success ? value.value : null;
}
/** Every pure Source member of FormPropertySchema. The Runtime subclass supplies both original LoadAsync overloads. */
export class NativeFormPropertySchemaCore {
    static SchemaDiscoveryInputSchema = nativeFormPropertySchemaDiscoveryInputSchemaJson;
    static BuildOverview(schema, depth = 2) {
        const root = this.GetRootDefinitions(schema), result = new Arr(undefined, undefined, schema.hashContext);
        for (const [name, definition] of root)
            if (definition instanceof Obj)
                result.add(this.ToGuideEntry(Pointer.Combine('', name), definition, depth));
        return result;
    }
    static BuildChildren(schema, paths, depth = 1) {
        const result = new Arr(undefined, undefined, schema?.hashContext);
        for (const path of n(paths)) {
            const group = this.ResolveDefinition(schema, path), children = group.get('properties');
            if (!(children instanceof Obj)) {
                result.add(this.ToGuideEntry(path, group, depth));
                continue;
            }
            for (const [name, child] of children)
                if (child instanceof Obj)
                    result.add(this.ToGuideEntry(Pointer.Combine(path, name), child, Math.max(0, (depth - 1) | 0)));
        }
        return result;
    }
    static GetPropertyDefinition(schema, path) { return this.ResolveDefinition(schema, path); }
    static ReadCurrentValues(schema, definition, paths, currentCulture) {
        const result = new Arr(undefined, undefined, definition?.hashContext), seen = new Set();
        for (const path of n(paths)) {
            if (path === null || isBuilderWhitespace(path))
                argument('Form property paths must be non-empty.', 'paths');
            if (seen.has(path))
                argument(`Duplicate form property path '${path}'.`, 'paths');
            seen.add(path);
            const property = this.ResolveDefinition(schema, path);
            if (property.get('properties') instanceof Obj)
                argument(`Form property path '${path}' is a group. Use a leaf path returned by form_get_schema.`, 'paths');
            const value = Pointer.Get(definition, path, currentCulture), entry = new Obj(undefined, undefined, result.hashContext);
            entry.set('path', Val.create(path, nativeJsonDomTypes.string, undefined, entry.hashContext));
            entry.set('exists', Val.create(value !== null, nativeJsonDomTypes.boolean, undefined, entry.hashContext));
            entry.set('value', value?.deepClone() ?? null);
            result.add(entry);
        }
        return result;
    }
    static GetAgentType(change, definition) {
        const isFormula = n(definition).get('isFormula')?.getValue(nativeJsonDomTypes.boolean) === true;
        const isCode = definition.get('isCode')?.getValue(nativeJsonDomTypes.boolean) === true;
        if (isFormula === isCode)
            argument(`Form property '${n(change).Path ?? ''}' must declare exactly one of isFormula or isCode.`);
        const requirement = n(change).Requirement;
        if (requirement === null || isBuilderWhitespace(requirement))
            argument(`Form property '${change.Path ?? ''}' requires a non-empty Agent requirement.`);
        return isCode ? 'FrontendCustomCodeAgent' : 'WorkflowFormulaAgent';
    }
    static ToGuideEntry(path, definition, nestedDepth = 0) {
        const entry = new Obj(undefined, undefined, definition?.hashContext);
        entry.set('path', Val.create(path, nativeJsonDomTypes.string, undefined, entry.hashContext));
        const children = n(definition).get('properties');
        if (children instanceof Obj) {
            entry.set('kind', Val.create('group', nativeJsonDomTypes.string, undefined, entry.hashContext));
            const childPaths = new Arr(undefined, undefined, entry.hashContext);
            for (const [key] of children)
                childPaths.add(Val.create(Pointer.Combine(path, key), nativeJsonDomTypes.string, undefined, entry.hashContext));
            entry.set('childPaths', childPaths);
            if (nestedDepth > 0) {
                const childEntries = new Arr(undefined, undefined, entry.hashContext);
                for (const [name, child] of children)
                    if (child instanceof Obj)
                        childEntries.add(this.ToGuideEntry(Pointer.Combine(path, name), child, nestedDepth - 1));
                entry.set('children', childEntries);
            }
            return entry;
        }
        entry.set('kind', Val.create('property', nativeJsonDomTypes.string, undefined, entry.hashContext));
        const optionalString = (name) => readOptionalString(definition.get(name));
        if (!isBuilderWhitespace(optionalString('valueType') ?? ''))
            entry.set('type', Val.create(optionalString('valueType'), nativeJsonDomTypes.string, undefined, entry.hashContext));
        if (definition.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) === true)
            entry.set('isFormula', Val.create(true, nativeJsonDomTypes.boolean, undefined, entry.hashContext));
        if (definition.get('isCode')?.getValue(nativeJsonDomTypes.boolean) === true)
            entry.set('isCode', Val.create(true, nativeJsonDomTypes.boolean, undefined, entry.hashContext));
        for (const [key, marker] of readNativeControlSchemaMarkers(definition))
            entry.set(key, marker?.deepClone() ?? null);
        if (!isBuilderWhitespace(optionalString('description') ?? ''))
            entry.set('description', Val.create(optionalString('description'), nativeJsonDomTypes.string, undefined, entry.hashContext));
        if (definition.get('allowDevice')?.getValue(nativeJsonDomTypes.boolean) === true)
            entry.set('allowDevice', Val.create(true, nativeJsonDomTypes.boolean, undefined, entry.hashContext));
        const values = definition.get('enum');
        if (values !== null)
            entry.set('allowedValues', values.deepClone());
        for (const contract of ['validateDeviceSlots', 'responsiveValueSchema', 'validationSchema', 'acceptedValueTypes', 'items', 'validateItems']) {
            const value = definition.get(contract);
            if (value !== null)
                entry.set(contract, value.deepClone());
        }
        return entry;
    }
    static ResolveDefinition(schema, pointer) {
        const segments = Pointer.Parse(pointer);
        let current = this.GetRootDefinitions(schema);
        for (const segment of segments) {
            const properties = current.get('properties')?.asObject(), next = current.get(segment) ?? properties?.get(segment);
            current = next?.asObject() ?? argument(`Unknown form property path '${pointer ?? ''}'.`, 'pointer');
        }
        return current;
    }
    static GetRootDefinitions(schema) {
        const root = n(schema).get('configurations')?.asObject() ?? schema.get('properties')?.asObject();
        if (root === undefined)
            throw new NativeChildRuntimeError('InvalidDataException', 'Form schema must contain configurations or properties.');
        return root;
    }
}
