import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes as types } from '../../native-json-dom.js';
import { akAgentListFieldValueType } from '../agent-copilot/component-value-types.js';
export class NativeLookupControlFieldError extends NativeChildRuntimeError {
    path;
    constructor(path, message) {
        super('ArgumentException', message);
        this.path = path;
    }
}
const invalid = (path, message) => { throw new NativeLookupControlFieldError(path, message); };
const nonblank = (value) => value !== null && !isBuilderWhitespace(value);
const string = (node) => {
    const read = node instanceof Val ? node.tryGetValue(types.string) : null;
    return read?.success ? read.value : null;
};
const text = (node) => string(node) ?? node?.toString() ?? null;
const boolean = (element) => element?.valueKind === 'True' ? true : element?.valueKind === 'False' ? false : null;
export function nativeLookupControlAttrs(control) {
    const type = string(control.get('type')), attrs = control.get('attrs');
    return (type === 'lookup' || type === 'lookup-list') && attrs instanceof Obj ? attrs : null;
}
export function normalizeNativeLookupListMultiple(control) {
    const attrs = nativeLookupControlAttrs(control), multiple = attrs?.get('multiple');
    if (string(control.get('type')) !== 'lookup-list' || multiple?.getValueKind() !== 'False')
        return false;
    attrs.set('multiple', Val.create(true, types.boolean));
    return true;
}
export function validateNativeLookupControlFilterSource(attrs, original) {
    const filter = attrs.get('listfilter');
    if (filter instanceof Arr && filter.count > 0 && original !== null
        && text(attrs.get('listid')) !== text(original.get('listid')) && Node.deepEquals(filter, original.get('listfilter')))
        invalid('listfilter', 'Clear the existing Lookup filter before changing the source list, then configure the filter against the new source through data_filter_configure.');
}
export function validateNativeLookupControlRebind(control, original, includes) {
    const attrs = nativeLookupControlAttrs(control);
    if (attrs === null || original === null)
        return;
    const previousList = text(original.get('listid'));
    const mappings = attrs.get('addition');
    if (nonblank(previousList) && /[^0]/.test(previousList) && previousList !== text(attrs.get('listid'))) {
        validateNativeLookupControlFilterSource(attrs, original);
        if (!includes('listfield') || !nonblank(string(attrs.get('listfield'))))
            invalid('listfield', 'Specify the display field of the new Lookup source list.');
        const requireSetting = (path, value) => {
            if (value !== null && !(value instanceof Arr && value.count === 0) && (!(value instanceof Val) || nonblank(string(value))) && !includes(path))
                invalid(path.replaceAll('/', '.'), `Specify or clear the Lookup ${path} setting when changing the source list.`);
        };
        requireSetting('list_tooltip_field', attrs.get('list_tooltip_field'));
        for (const sort of ['sort-first', 'sort-second']) {
            const rule = attrs.get(sort);
            if (rule instanceof Obj)
                requireSetting(`${sort}/SortName`, rule.get('SortName'));
        }
        requireSetting('search-fields', attrs.get('search-fields'));
        requireSetting('addition', mappings);
    }
    const previousRecipient = original.get('addition-list');
    if (string(control.get('type')) === 'lookup-list' && previousRecipient !== null
        && text(previousRecipient) !== text(attrs.get('addition-list')) && mappings instanceof Arr
        && [...mappings].some(mapping => mapping instanceof Obj && nonblank(string(mapping.get('RelationName')))) && !includes('addition'))
        invalid('addition', 'Specify or clear the copy mappings when changing the receiving Lookup List variable.');
}
async function readLookupSource(lists, listId, signal) {
    signal?.throwIfAborted();
    try {
        const source = await lists?.GetDataListMetadataAsync(listId, signal);
        return source?.ListId === listId ? source : null;
    }
    catch (error) {
        if (!(error instanceof NativeChildRuntimeError && error.exceptionType === 'NotSupportedException'))
            throw error;
        return null;
    }
}
export async function resolveNativeLookupControlSourceFields(lists, attrs, changed, signal) {
    const sourceChanged = changed === null || ['listid', 'appid', 'listsetid'].some(key => changed.has(key));
    const includes = (key) => sourceChanged || changed?.has(key) === true;
    const references = [];
    function collect(owner, key, path = key) {
        const reference = string(owner.get(key));
        if (nonblank(reference))
            references.push({ reference, path, set: name => owner.set(key, Val.create(name, types.string)) });
    }
    for (const key of ['listfield', 'list_tooltip_field'])
        if (includes(key))
            collect(attrs, key);
    for (const key of ['sort-first', 'sort-second']) {
        const rule = attrs.get(key);
        if (includes(key) && rule instanceof Obj)
            collect(rule, 'SortName', `${key}.SortName`);
    }
    const search = attrs.get('search-fields');
    if (includes('search-fields') && search instanceof Arr) {
        let index = 0;
        for (const item of search) {
            const slot = index++, path = `search-fields[${slot}]`, reference = string(item);
            if (!nonblank(reference))
                invalid(path, 'Each Lookup search field must be a non-empty source field reference.');
            references.push({ reference: reference, path, set: name => search.set(slot, Val.create(name, types.string)) });
        }
    }
    const listId = text(attrs.get('listid')), mappings = attrs.get('addition');
    if (includes('addition') && mappings instanceof Arr && nonblank(listId)) {
        let index = 0;
        for (const mapping of mappings) {
            if (mapping instanceof Obj)
                collect(mapping, 'FieldName', `addition[${index}].FieldName`);
            index++;
        }
    }
    if (references.length === 0)
        return;
    if (!nonblank(listId))
        invalid('listid', 'Specify the source list before configuring Lookup source fields.');
    const source = await readLookupSource(lists, listId, signal)
        ?? invalid('listid', `Cannot verify the fields of Lookup source list '${listId}'.`);
    for (const [key, expected] of [['appid', String(source.AppId)], ['listsetid', source.ListSetId]]) {
        const value = text(attrs.get(key));
        if (value !== null && value !== expected)
            invalid(key, `The ${key} does not match Lookup source list '${source.ListId}'.`);
    }
    const resolved = references.map(({ reference, path, set }) => {
        const names = new Set((source.Fields ?? []).flatMap(field => field !== null && field.FieldName !== null
            && (field.FieldName === reference || field.InternalName === reference) ? [field.FieldName] : []));
        if (names.size !== 1)
            invalid(path, `Field '${reference}' is missing or ambiguous in Lookup source list '${source.ListId}'.`);
        return { set, name: [...names][0] };
    });
    for (const { set, name } of resolved)
        set(name);
}
function sourceValueType(field) {
    const result = field.Type === 'calculated-column' && field.Rules.valueKind === 'Object' ? field.Rules.tryGetProperty('calculated_result') : undefined;
    const type = result?.valueKind === 'Object' ? result.tryGetProperty('type') : undefined;
    const name = type?.valueKind === 'String' ? type.getString() : field.Type;
    return name === 'datetime' && type?.valueKind === 'String' ? 'date' : akAgentListFieldValueType(name);
}
function targetMultiple(field) {
    return boolean(field.ExtensionData?.get('multiple'))
        ?? boolean(field.Value?.valueKind === 'Object' ? field.Value.tryGetProperty('multiple') : undefined)
        ?? (field.Type === 'mutiple-metadata' ? true : ['text', 'number', 'date', 'boolean', 'signature'].includes(field.Type ?? '') ? false : null);
}
export async function validateNativeLookupListBindings(controls, variables, lists, signal) {
    const issues = [];
    if (variables === null)
        return issues;
    const sources = new Map();
    const issue = (Code, Path, Message) => issues.push({ Code, Path, Message, Fragment: null, SchemaPath: null, SuggestedFix: null });
    for (const control of controls) {
        signal?.throwIfAborted();
        if (string(control.get('type')) !== 'lookup-list')
            continue;
        const attrs = nativeLookupControlAttrs(control);
        if (attrs === null)
            continue;
        const recipient = text(attrs.get('addition-list')), mappings = attrs.get('addition');
        const copies = mappings instanceof Arr ? [...mappings].filter((mapping) => mapping instanceof Obj && nonblank(text(mapping.get('RelationName')))) : [];
        if (!nonblank(recipient) && copies.length === 0)
            continue;
        const path = control.getPath() + '.attrs';
        const variable = variables.Basic?.find(item => item !== null && item.Id === recipient && item.Type === 'list');
        const refId = variable?.Value?.valueKind === 'String' ? variable.Value.getString() : null;
        const ref = refId === null ? null : variables.ListReferences?.find(item => item?.Id === refId);
        if (!ref) {
            issue('LOOKUP_LIST_TARGET_INVALID', `${path}.addition-list`, 'Lookup List addition-list must identify an existing Workflow List variable with a listref.');
            continue;
        }
        const listId = text(attrs.get('listid'));
        let source = null;
        if (lists !== null && copies.length > 0 && listId !== null && listId.length > 0) {
            if (!sources.has(listId))
                sources.set(listId, await readLookupSource(lists, listId, signal));
            source = sources.get(listId) ?? null;
            if (source === null) {
                issue('LOOKUP_LIST_SOURCE_INVALID', `${path}.listid`, `Cannot verify the source fields of Lookup List '${listId}'.`);
                continue;
            }
        }
        for (const mapping of copies) {
            const mappingPath = mapping.getPath(), targetId = text(mapping.get('RelationName'));
            const target = ref.Fields?.find(item => item?.Id === targetId);
            if (!target) {
                issue('LOOKUP_LIST_TARGET_FIELD_INVALID', `${mappingPath}.RelationName`, `Field '${targetId}' does not exist in receiving listref '${ref.Id}'.`);
                continue;
            }
            const flag = mapping.get('RelationFieldIsMultiple')?.getValueKind(), multiple = targetMultiple(target);
            if ((flag === 'True' || flag === 'False') && multiple !== null && (flag === 'True') !== multiple)
                issue('LOOKUP_LIST_TARGET_MULTIPLICITY_INVALID', `${mappingPath}.RelationFieldIsMultiple`, `RelationFieldIsMultiple must match receiving field '${target.Id}'.`);
            if (source === null)
                continue;
            const sourceName = text(mapping.get('FieldName')), field = source.Fields?.find(item => item?.FieldName === sourceName);
            if (!field)
                issue('LOOKUP_LIST_SOURCE_FIELD_INVALID', `${mappingPath}.FieldName`, `Field '${sourceName}' does not exist in source list '${source.ListId}'.`);
            else if (sourceValueType(field) !== target.Type)
                issue('LOOKUP_LIST_TARGET_TYPE_INVALID', `${mappingPath}.RelationName`, `Source field '${sourceName}' of type '${field.Type}' is incompatible with receiving field '${target.Id}' of type '${target.Type}'.`);
        }
    }
    return issues;
}
