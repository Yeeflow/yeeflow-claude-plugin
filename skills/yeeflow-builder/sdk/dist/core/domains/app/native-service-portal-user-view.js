import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { nativeServicePortalUserFieldChangeJsonType } from '../design-plan/native-service-portal-sections.js';
import { applyViewQueryChanges } from '../list/view-query-changes.js';
import { resolveNativeDataListLayoutFieldName } from '../list/native-field-references.js';
import { createNativeDataListViewDescriptor } from '../list/native-default-view-fields.js';
/** Exact ServicePortalUserChanges.Fields member; typed deserialization uses the sole complete seven-field DTO metadata. */
export function readNativeServicePortalUserFieldChanges(sections) {
    const fields = n(sections).UserFields;
    return fields === null ? [] : deserializeNativeJson(fields.getRawText(), { kind: 'array', element: nativeServicePortalUserFieldChangeJsonType }, 'context') ?? [];
}
/** Entire ServicePortalUserViewSection.ApplyPatch; descriptor model binding remains the one full UserContract. */
export function applyNativeServicePortalUserViewPatch(users, layoutView, sections, creating, contract) {
    const invalid = () => { throw new NativeChildRuntimeError('InvalidDataException', 'The native PortalUser fields and single Type 0 view are required.'); };
    if (n(users).get('List')?.get('Type')?.getValue(nativeJsonDomTypes.int32) !== 128)
        invalid();
    const fields = users.get('Fields');
    if (!(fields instanceof NativeJsonDomArray))
        invalid();
    const layouts = users.get('Layouts');
    if (!(layouts instanceof NativeJsonDomArray) || layouts.count !== 1)
        invalid();
    if (layouts.getAt(0)?.get('Type')?.getValue(nativeJsonDomTypes.int32) !== 0)
        invalid();
    const patch = n(NativeJsonDomNode.parse(layoutView.getRawText(), undefined, {}, contract.HashContext)).asObject();
    const additions = new Set(sections === null ? [] : readNativeServicePortalUserFieldChanges(sections).filter(field => n(field).FieldName === null).map(field => n(field).InternalName));
    const resolveReference = (value) => {
        if (!value.startsWith('ref:'))
            return value;
        const internalName = value.slice(4);
        const candidates = (function* () { for (const field of fields)
            if (field instanceof NativeJsonDomObject)
                yield field; })();
        const field = additions.has(internalName)
            ? contract.Primitives.SingleOrDefault(candidates, item => (item.get('InternalName')?.getValue(nativeJsonDomTypes.string) ?? null) === internalName) : null;
        return field?.get('FieldName')?.getValue(nativeJsonDomTypes.string)
            ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', `PortalUser view reference '${value}' must identify an approved new field.`); })();
    };
    const queryChanges = patch.get('queryChanges');
    if (patch.containsKey('queryChanges')) {
        if (patch.containsKey('query'))
            throw new NativeChildRuntimeError('ArgumentException', 'Use either queryChanges or query.');
        const current = layouts.getAt(0)?.get('LayoutView');
        if (!(current instanceof NativeJsonDomObject))
            throw new NativeChildRuntimeError('InvalidDataException', 'PortalUser has no editable view.');
        const typed = n(contract.Primitives.DeserializeFields(fields)).filter(field => field !== null);
        const saved = current.get('query');
        if (current.containsKey('query') && !(saved instanceof NativeJsonDomArray))
            throw new NativeChildRuntimeError('ArgumentException', 'The existing query must be an array.');
        const create = (field) => {
            const descriptor = createNativeDataListViewDescriptor(field, true, contract.HashContext);
            const original = contract.Primitives.SingleOrDefault(fields, item => item instanceof NativeJsonDomObject && item.get('FieldName')?.getValue(nativeJsonDomTypes.string) === field.FieldName);
            descriptor.set('InternalName', original?.get('InternalName')?.deepClone() ?? null);
            descriptor.set('Rules', original?.get('Rules')?.deepClone() ?? null);
            return descriptor;
        };
        const result = applyViewQueryChanges(queryChanges === null ? null : JSON.parse(queryChanges.toJsonString()), saved instanceof NativeJsonDomArray ? [...saved] : undefined, 128, typed, name => resolveNativeDataListLayoutFieldName(resolveReference(name), typed, false), create, item => item instanceof NativeJsonDomObject ? item.get('FieldName')?.getValue(nativeJsonDomTypes.string) : undefined, item => n(item).deepClone(), message => { throw new NativeChildRuntimeError('ArgumentException', message); });
        const array = new NativeJsonDomArray(undefined, undefined, contract.HashContext);
        for (const item of result)
            array.add(item);
        current.set('query', array);
        patch.remove('queryChanges');
    }
    for (const [, descriptors] of patch)
        if (descriptors instanceof NativeJsonDomArray)
            for (const descriptor of descriptors)
                if (descriptor instanceof NativeJsonDomObject) {
                    const value = descriptor.get('FieldName')?.getValue(nativeJsonDomTypes.string);
                    if (value == null || !value.startsWith('ref:'))
                        continue;
                    descriptor.set('FieldName', NativeJsonDomValue.create(resolveReference(value), nativeJsonDomTypes.string));
                }
    const changes = new NativeJsonDomObject(undefined, undefined, contract.HashContext);
    changes.set('LayoutView', patch);
    contract.Apply(users, changes, creating);
}
