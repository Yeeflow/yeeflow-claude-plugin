// FormulaToolResources catalog filtering, resource indexing and ranking; full raw elements remain intact.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { lowerNativeUriInvariant } from '../../native-uri-casing.js';
export const nativeFormulaResourcePaths = {
    FunctionIndex: 'schemas/workflow/function/index.json', Catalog: 'schemas/workflow/formula/schema.json',
    SampleIndex: 'samples/workflow/formula/index.json', DefaultSample: 'samples/workflow/formula/default.json',
    ListFieldDefaultSample: 'samples/workflow/formula/list-field-default.json',
};
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
export function nativeFormulaResourceArgument(message, parameter = null) {
    throw new NativeChildRuntimeError('ArgumentException', message + (parameter === null ? '' : ` (Parameter '${parameter}')`), null, parameter);
}
const count = (values) => values === null ? nullReference() : values.length;
const ordinal = (a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1;
const lower = (value, casingContext) => lowerNativeUriInvariant(value, casingContext);
export function getNativeFormulaSnapshotJson(snapshot, path) {
    if (snapshot === null)
        nullReference();
    if (snapshot.Resources === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    let found = null;
    for (const resource of snapshot.Resources) {
        if (resource === null)
            nullReference();
        if (resource.RelativePath !== null && ordinalIgnoreCaseKey(resource.RelativePath) === ordinalIgnoreCaseKey(path)) {
            if (found !== null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
            found = resource;
        }
    }
    if (found === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no matching element');
    return new NativeJsonElement(found.Content).clone();
}
export function nativeFormulaFunctionSupportsScope(functionValue, scope) {
    for (const value of functionValue.getProperty('scope').enumerateArray())
        if (value.getString() === scope)
            return true;
    return false;
}
export function findNativeFormulaFunction(index, name) {
    for (const group of index.getProperty('functionGroups').enumerateObject())
        for (const functionValue of group.value.getProperty('functions').enumerateArray())
            if (functionValue.getProperty('name').getString() === name)
                return functionValue.clone();
    return null;
}
const string = { kind: 'string' }, element = { kind: 'json-element', nullable: true };
const compactType = { kind: 'object', name: 'System.Object', members: [
        { name: 'name', type: string }, { name: 'description', type: string }, { name: 'signature', type: element },
    ] };
const groupType = { kind: 'object', name: 'System.Object', members: [
        { name: 'name', type: string }, { name: 'description', type: string }, { name: 'functions', type: { kind: 'array', element: compactType } },
    ] };
function compact(value) {
    return { name: value.getProperty('name').getString(), description: value.getProperty('description').getString(), signature: value.tryGetProperty('signature')?.clone() ?? null };
}
function functionResult(scope, groups, raw = false) {
    const type = raw ? { ...groupType, members: groupType.members.map(member => member.name === 'functions'
            ? { ...member, type: { kind: 'array', element } } : member) } : groupType;
    return new NativeJsonElement(serializeNativeJson({ scope, groups: groups }, { kind: 'object', name: 'System.Object', members: [{ name: 'scope', type: string }, { name: 'groups', type: { kind: 'array', element: type } }] }));
}
export function filterNativeFormulaFunctionIndex(index, scope) {
    const groups = [];
    for (const group of index.getProperty('functionGroups').enumerateObject()) {
        const description = group.value.getProperty('description').getString(), functions = [];
        for (const value of group.value.getProperty('functions').enumerateArray())
            if (nativeFormulaFunctionSupportsScope(value, scope))
                functions.push(compact(value));
        if (functions.length)
            groups.push({ name: group.name, description, functions });
    }
    return functionResult(scope, groups);
}
export function selectNativeFormulaFunctionIndex(index, scope, functionNames) {
    if (count(functionNames) > 8)
        nativeFormulaResourceArgument('Select no more than eight exact Formula functions.', 'functionNames');
    const requested = new Set(functionNames.filter(value => value !== null && !isBuilderWhitespace(value)).map(value => trimBuilderWhitespace(value)));
    const filtered = filterNativeFormulaFunctionIndex(index, scope), groups = [];
    for (const group of filtered.getProperty('groups').enumerateArray()) {
        const name = group.getProperty('name').getString(), description = group.getProperty('description').getString(), functions = [];
        for (const value of group.getProperty('functions').enumerateArray())
            if (requested.has(value.getProperty('name').getString()))
                functions.push(value.clone());
        if (functions.length)
            groups.push({ name, description, functions });
    }
    return functionResult(scope, groups, true);
}
export function normalizeNativeFormulaSearchTerms(queries, casingContext = null) {
    if (count(queries) > 4)
        nativeFormulaResourceArgument('Provide no more than four Formula resource searches.', 'queries');
    const ignored = new Set(['and', 'for', 'from', 'into', 'the', 'to', 'with']), terms = new Set();
    for (const query of queries)
        if (query !== null && !isBuilderWhitespace(query))
            for (const match of query.matchAll(/[A-Za-z0-9_]+/g)) {
                const term = lower(match[0], casingContext);
                if (term.length > 1 && !ignored.has(term))
                    terms.add(term);
            }
    return [...terms];
}
function scoreText(text, terms, casingContext) {
    if (text === null || isBuilderWhitespace(text))
        return 0;
    const value = lower(text, casingContext);
    return terms.reduce((score, term) => score + (value.includes(term) ? 1 : 0), 0);
}
function scoreExactName(name, terms, casingContext) {
    return name !== null && !isBuilderWhitespace(name) && terms.includes(lower(name, casingContext)) ? 1000 : 0;
}
function scoreMetadata(value, terms, casingContext) {
    const name = value.getProperty('name').getString() ?? '', description = value.getProperty('description').getString() ?? '';
    const signature = value.tryGetProperty('signature')?.getRawText() ?? '';
    return scoreText(`${name} ${description} ${signature}`, terms, casingContext);
}
function scoreAliases(value, terms, casingContext) {
    const aliases = value.tryGetProperty('searchAliases');
    if (aliases?.valueKind !== 'Array')
        return 0;
    const text = [...aliases.enumerateArray()].filter(value => value.valueKind === 'String').map(value => value.getString()).join(' ');
    return scoreText(text, terms, casingContext) * 2;
}
export function searchNativeFormulaFunctionIndex(index, scope, queries, casingContext = null) {
    const terms = normalizeNativeFormulaSearchTerms(queries, casingContext);
    if (!terms.length)
        return functionResult(scope, []);
    const matches = [];
    for (const group of index.getProperty('functionGroups').enumerateObject())
        for (const value of group.value.getProperty('functions').enumerateArray())
            if (nativeFormulaFunctionSupportsScope(value, scope)) {
                const description = group.value.getProperty('description').getString(), cloned = value.clone();
                const score = scoreExactName(value.getProperty('name').getString(), terms, casingContext) + scoreMetadata(value, terms, casingContext) + scoreAliases(value, terms, casingContext) + scoreText(group.name, terms, casingContext);
                if (score > 0)
                    matches.push({ group: group.name, description, value: cloned, score });
            }
    matches.sort((a, b) => b.score - a.score || ordinal(a.value.getProperty('name').getString(), b.value.getProperty('name').getString()));
    const groups = [];
    for (const match of matches.slice(0, 12)) {
        let group = groups.find(group => group.name === match.group && group.description === match.description);
        if (group === undefined) {
            group = { name: match.group, description: match.description, functions: [] };
            groups.push(group);
        }
        group.functions.push(compact(match.value));
    }
    return functionResult(scope, groups);
}
export function selectNativeHighConfidenceFormulaFunctions(index, scope, queries, maxCount = 2, casingContext = null) {
    if (maxCount <= 0)
        return [];
    const terms = normalizeNativeFormulaSearchTerms(queries, casingContext);
    if (!terms.length)
        return [];
    const names = new Map();
    for (const group of index.getProperty('functionGroups').enumerateObject())
        for (const value of group.value.getProperty('functions').enumerateArray())
            if (nativeFormulaFunctionSupportsScope(value, scope)) {
                const name = value.getProperty('name').getString();
                const score = scoreExactName(value.getProperty('name').getString(), terms, casingContext) + scoreMetadata(value, terms, casingContext) + scoreAliases(value, terms, casingContext) + scoreText(group.name, terms, casingContext);
                if (score > 0 && (!names.has(name) || names.get(name).score < score))
                    names.set(name, { name, score });
            }
    const ranked = [...names.values()].sort((a, b) => b.score - a.score || ordinal(a.name, b.name));
    if (!ranked.length)
        return [];
    const minimum = terms.length === 1 ? 3 : Math.max(4, Math.ceil(terms.length * 0.75)), top = ranked[0].score;
    if (top < minimum)
        return [];
    const threshold = Math.max(minimum, Math.ceil(top * 0.75)), competitive = ranked.filter(value => value.score >= threshold).slice(0, maxCount + 1);
    return competitive.length > maxCount ? [] : competitive.map(value => value.name);
}
function stringSet(object, name) {
    const values = object.get(name);
    if (!(values instanceof NativeJsonDomArray))
        return null;
    const result = new Set();
    for (const value of values) {
        const text = value?.getValue('System.String');
        if (text != null)
            result.add(text);
    }
    return result;
}
function contextKindsByScope(object, name) {
    const mappings = object.get(name);
    if (!(mappings instanceof NativeJsonDomObject))
        return null;
    const result = new Map();
    for (const [key, values] of mappings) {
        const set = new Set();
        if (values instanceof NativeJsonDomArray)
            for (const value of values) {
                const text = value?.getValue('System.String');
                if (text != null)
                    set.add(text);
            }
        result.set(key, set);
    }
    return result;
}
const supportsSet = (set, value) => set === null || set.size === 0 || set.has(value);
const supportsContext = (set, value) => supportsSet(set, value) || (value === 'kanban' || value === 'gantt') && set.has('collection');
function filterCatalogNode(node, scope, contextKind, inheritedScopes, inheritedKinds, inheritedExcluded) {
    const scopes = stringSet(node, 'scope') ?? inheritedScopes, kinds = stringSet(node, 'contextKinds') ?? inheritedKinds;
    const excluded = contextKindsByScope(node, 'excludedContextKindsByScope') ?? inheritedExcluded;
    const expression = node.get('type')?.getValue('System.String') === 'expr';
    if (expression)
        return supportsSet(scopes, scope) && supportsContext(kinds, contextKind) && !(excluded?.get(scope)?.has(contextKind) ?? false);
    const properties = node.get('properties');
    if (!(properties instanceof NativeJsonDomObject))
        return supportsSet(scopes, scope) && supportsContext(kinds, contextKind) && !(excluded?.get(scope)?.has(contextKind) ?? false);
    for (const name of [...properties].map(([name]) => name)) {
        const child = properties.get(name);
        if (child instanceof NativeJsonDomObject && !filterCatalogNode(child, scope, contextKind, scopes, kinds, excluded))
            properties.remove(name);
    }
    return properties.count > 0;
}
const parseObject = (value, hash) => (NativeJsonDomNode.parse(value.getRawText(), undefined, {}, hash) ?? nullReference()).asObject();
const toElement = (value) => new NativeJsonElement(value.toJsonString('default'));
export function filterNativeFormulaCatalog(catalog, scope, contextKind, hash) {
    const result = parseObject(catalog, hash), sources = (result.get('variableSources') ?? nullReference()).asObject();
    for (const name of [...sources].map(([name]) => name))
        if (!filterCatalogNode((sources.get(name) ?? nullReference()).asObject(), scope, contextKind, null, null, null))
            sources.remove(name);
    return toElement(result);
}
export function searchNativeFormulaCatalog(catalog, scope, contextKind, sections, hash, includeLiteralsAndOperators = true) {
    if (count(sections) > 8)
        nativeFormulaResourceArgument('Select no more than eight Formula catalog sections.', 'requestedSections');
    const result = parseObject(filterNativeFormulaCatalog(catalog, scope, contextKind, hash), hash), sources = (result.get('variableSources') ?? nullReference()).asObject();
    const requested = new Set(sections.filter(value => value !== null && !isBuilderWhitespace(value)).map(value => ordinalIgnoreCaseKey(trimBuilderWhitespace(value))));
    for (const name of [...sources].map(([name]) => name))
        if (!requested.has(ordinalIgnoreCaseKey(name)))
            sources.remove(name);
    if (!includeLiteralsAndOperators)
        result.remove('literalsAndOperators');
    return toElement(result);
}
export function filterNativeFormulaSampleIndex(index, scope, contextKind, hash) {
    const result = parseObject(index, hash), samples = (result.get('samples') ?? nullReference()).asArray();
    for (let at = samples.count - 1; at >= 0; at--) {
        const value = (samples.getAt(at) ?? nullReference()).asObject();
        if (!supportsSet(stringSet(value, 'scope'), scope) || !supportsContext(stringSet(value, 'contextKinds'), contextKind))
            samples.removeAt(at);
    }
    return toElement(result);
}
export function searchNativeFormulaSampleIndex(index, scope, contextKind, queries, hash, casingContext = null) {
    const filtered = filterNativeFormulaSampleIndex(index, scope, contextKind, hash), terms = normalizeNativeFormulaSearchTerms(queries, casingContext);
    const ranked = [];
    if (terms.length)
        for (const sample of filtered.getProperty('samples').enumerateArray()) {
            const value = sample.clone(), score = scoreText(sample.getRawText(), terms, casingContext);
            if (score > 0)
                ranked.push({ value, score });
        }
    ranked.sort((a, b) => b.score - a.score || ordinal(a.value.getProperty('id').getString(), b.value.getProperty('id').getString()));
    return new NativeJsonElement(serializeNativeJson({ samples: ranked.slice(0, 6).map(value => value.value) }, { kind: 'object', name: 'System.Object', members: [{ name: 'samples', type: { kind: 'array', element } }] }));
}
export function normalizeNativeFormulaResourceNames(values) {
    return [...new Set((values ?? []).filter(value => value !== null && !isBuilderWhitespace(value)).map(value => trimBuilderWhitespace(value)))].sort(ordinal);
}
export function mergeNativeFormulaLoadedResources(current, added) {
    if (current === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'first')", null, 'first');
    return [...new Set([...current, ...added])].sort(ordinal);
}
