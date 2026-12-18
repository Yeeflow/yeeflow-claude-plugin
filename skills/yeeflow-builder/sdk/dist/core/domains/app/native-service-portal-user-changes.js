import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { createNativeDataListDefinition } from '../list/native-definition.js';
import { nativeListObject as n, nativeListEnumerable as source, anyNativeListSequence as any } from '../list/native-definition-projection.js';
export function nativeServicePortalUserDefinition(users) {
    const list = n(users).List;
    if (list === null || list.Type !== 128)
        throw new NativeChildRuntimeError('InvalidDataException', 'The native PortalUser list is unavailable.');
    return createNativeDataListDefinition(list, { Fields: users.Fields, Layouts: users.Layouts, Forms: users.Forms });
}
/** Full original ValidateFormOrder; existing and newly approved form aliases participate in the same ordered set. */
export function validateNativeServicePortalFormOrder(forms, users, userContract, primitives) {
    if (n(forms).length === 0)
        return;
    let list = users?.List ?? { ListId: 'planning', Title: 'PortalUser', LayoutView: primitives.SerializeDefaultEmptyObjectToElement(),
        AdditionalProperties: new Map(), IsBreakInherit: null, Description: '', Status: 1, Flags: 1, Type: 1, IsVerRecord: false, HasComment: false, IsItemPerm: true };
    const existing = users === null ? new Set() : new Set(Array.from(source(users.Forms), form => n(form).LayoutId));
    for (const value of forms) {
        const form = n(value), id = form.FormId ?? 'ref:' + (form.Key ?? '');
        if (form.FormId !== null && form.FormId !== 'default' && !existing.has(id))
            throw new NativeChildRuntimeError('InvalidDataException', "The PortalUser form '" + id + "' was already deleted in this plan.");
        if (form.Operation === 'copy')
            existing.add('ref:' + (form.Key ?? ''));
        else if (form.Operation === 'upsert') {
            existing.add(id);
            list = userContract.BindForm(list, id, form.Bindings);
        }
        else {
            if (list.LayoutView.valueKind === 'Object' && any(['add', 'edit', 'view'], action => {
                const binding = list.LayoutView.tryGetProperty(action);
                return binding !== undefined && binding.valueKind === 'String' && binding.getString() === id;
            }))
                throw new NativeChildRuntimeError('InvalidDataException', "Rebind PortalUser form '" + id + "' before deleting it.");
            existing.delete(id);
        }
    }
}
