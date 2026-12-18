import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, nativeListObject as n, nativeListEnumerable, isNativeListFieldReplacementReady, singleNativeDataListField, findNativeListDefinitionReference, anyNativeListSequence, filterNativeListSequence } from '../core/index.js';
import { NativeDataListFormSupport } from './native-datalist-form-support.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
export function nativeListReplacementText(node, key) { return node instanceof Obj ? node.get(key)?.toString() ?? null : null; }
export function isNativeListReplacementColumn(node, name) {
    if (node instanceof Val) {
        const text = node.tryGetValue(nativeJsonDomTypes.string);
        return text.success && text.value === name;
    }
    return nativeListReplacementText(node, 'FieldName') === name || nativeListReplacementText(node, 'SortName') === name;
}
export function containsNativeListReplacementControl(node, id) {
    return node instanceof Obj ? nativeListReplacementText(node, 'id') === id || anyNativeListSequence(node, ([, value]) => containsNativeListReplacementControl(value, id)) : node instanceof Arr && anyNativeListSequence(node, value => containsNativeListReplacementControl(value, id));
}
function singleOrDefault(values, predicate) {
    let result = null, found = false;
    for (const value of nativeListEnumerable(values)) {
        if (!predicate(value))
            continue;
        if (found)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
        result = value;
        found = true;
    }
    return result;
}
/** Complete original restoration business; the sole full FormSupport supplies field-to-control conversion. */
export class NativeListFieldReplacementSupport {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    RestoreReferences(baseline, candidate, plan) {
        if (!isNativeListFieldReplacementReady(baseline, candidate, plan))
            invalid('Prepare every approved replacement field and required formula before deleting old fields.');
        const mappings = (n(plan).FieldReplacements ?? []).map(value => {
            const mapping = n(value);
            return {
                Old: singleNativeDataListField(n(baseline).Fields, field => field.FieldId === mapping.OldFieldId, true), New: singleNativeDataListField(n(candidate).Fields, field => field.InternalName === mapping.NewInternalName, true),
            };
        });
        if (mappings.length === 0)
            return candidate;
        const root = n(this.Services.SerializeContextDefinitionToNode(candidate)).asObject(), original = n(this.Services.SerializeContextDefinitionToNode(baseline)).asObject();
        for (const section of ['views', 'forms', 'publicForms']) {
            const idKey = section === 'publicForms' ? 'ID' : 'LayoutID';
            for (const oldOwner of n(original.get(section)).asArray()) {
                const owner = singleOrDefault(n(root.get(section)).asArray(), value => nativeListReplacementText(value, idKey) === nativeListReplacementText(oldOwner, idKey));
                if (owner === null)
                    continue;
                if (section === 'views') {
                    for (const settings of ['LayoutView', 'Ext1']) {
                        const oldSettings = oldOwner?.get(settings);
                        if (!(oldSettings instanceof Obj))
                            continue;
                        const newSettings = owner.get(settings);
                        if (!(newSettings instanceof Obj))
                            continue;
                        for (const [property, value] of oldSettings) {
                            const current = ['layout', 'query', 'sort', 'Sort', 'OtherField'].includes(property) && value instanceof Arr ? newSettings.get(property) : null;
                            if (value instanceof Arr && current instanceof Arr) {
                                for (let index = 0; index < value.count; index++) {
                                    const old = value.getAt(index);
                                    for (const mapping of mappings) {
                                        if (!isNativeListReplacementColumn(old, mapping.Old.FieldName))
                                            continue;
                                        if (anyNativeListSequence(current, item => isNativeListReplacementColumn(item, mapping.New.FieldName)))
                                            break;
                                        let rebound = old?.deepClone() ?? null;
                                        if (rebound instanceof Obj) {
                                            for (const key of ['FieldName', 'SortName'])
                                                if (nativeListReplacementText(rebound, key) === mapping.Old.FieldName)
                                                    rebound.set(key, Val.create(mapping.New.FieldName, nativeJsonDomTypes.string));
                                            if (nativeListReplacementText(rebound, 'FieldID') === mapping.Old.FieldId)
                                                rebound.set('FieldID', Val.create(mapping.New.FieldId, nativeJsonDomTypes.string));
                                        }
                                        else
                                            rebound = Val.create(mapping.New.FieldName, nativeJsonDomTypes.string);
                                        current.insert(Math.min(index, current.count), rebound);
                                    }
                                }
                            }
                            else if (['TitleField', 'SummaryField', 'ImageField', 'CoverField', 'CategoryField', 'ColorClass', 'TaskNameField', 'StartDateField', 'EndDateField', 'ProgressField', 'ParentField'].includes(property) && value instanceof Val) {
                                const name = value.tryGetValue(nativeJsonDomTypes.string);
                                if (name.success)
                                    for (const mapping of mappings)
                                        if (name.value === mapping.Old.FieldName && !newSettings.containsKey(property))
                                            newSettings.set(property, Val.create(mapping.New.FieldName, nativeJsonDomTypes.string));
                            }
                        }
                    }
                }
                else
                    this.RestoreControls(oldOwner?.get(section === 'forms' ? 'LayoutView' : 'Resource') ?? null, owner.get(section === 'forms' ? 'LayoutView' : 'Resource'), mappings);
            }
        }
        return this.Services.DeserializeContextDefinitionFromNode(root);
    }
    RestoreControls(before, after, mappings) {
        const oldChildren = before?.get('children');
        if (!(oldChildren instanceof Arr))
            return;
        const children = after?.get('children');
        if (!(children instanceof Arr))
            return invalid("The replacement control's original container is unavailable.");
        for (let index = 0; index < oldChildren.count; index++) {
            const old = oldChildren.getAt(index), retained = singleOrDefault(children, value => nativeListReplacementText(value, 'id') === nativeListReplacementText(old, 'id'));
            const mapping = singleOrDefault(mappings, value => nativeListReplacementText(old, 'binding') === value.Old.FieldName || nativeListReplacementText(old, 'fieldID') === value.Old.FieldId);
            if (mapping !== null) {
                if (retained !== null) {
                    if (nativeListReplacementText(retained, 'binding') !== mapping.New.FieldName || nativeListReplacementText(retained, 'fieldID') !== mapping.New.FieldId)
                        invalid('A restored control must retain the approved replacement binding.');
                    continue;
                }
                const control = n(old).deepClone().asObject(), configured = this.Services.FormSupport.ConvertFieldToControl(mapping.New);
                for (const key of ['binding', 'fieldID', 'type', 'isFilter', 'isUnique', 'isSystem', 'status'])
                    control.set(key, configured.get(key)?.deepClone() ?? null);
                if (nativeListReplacementText(control, 'nv_label') === 'field_' + (mapping.Old.FieldName ?? ''))
                    control.set('nv_label', configured.get('nv_label')?.deepClone() ?? null);
                if (mapping.Old.Type !== mapping.New.Type) {
                    control.set('attrs', configured.get('attrs')?.deepClone() ?? null);
                    control.remove('value');
                }
                if (mapping.New.Type === 'autonumber') {
                    control.set('readonly', Val.create(true, nativeJsonDomTypes.boolean));
                    control.get('attrs')?.asObject().remove('required');
                }
                children.insert(Math.min(index, children.count), control);
            }
            else if (retained !== null)
                this.RestoreControls(old, retained, mappings);
            else if (findNativeListDefinitionReference(old, new Set(mappings.flatMap(value => [value.Old.FieldName, value.Old.FieldId])), '', this.Services.Regex) !== null)
                invalid("The replacement control's original container was removed.");
        }
    }
    RestoredControlIds(baseline, candidate, plan) {
        const ids = new Set(), replacements = n(plan).FieldReplacements;
        if (replacements === null || replacements.length === 0)
            return ids;
        const restored = this.RestoreReferences(baseline, candidate, plan), nodes = this.Services.SerializeContextDefinitionToNode(restored);
        for (const value of filterNativeListSequence(plan.Changes, change => n(change).Description === 'form control bound to deleted field')) {
            const change = n(value), property = change.Before.tryGetProperty('id'), id = property?.getString() ?? null;
            if (id !== null && containsNativeListReplacementControl(nodes, id))
                ids.add(id);
        }
        return ids;
    }
}
