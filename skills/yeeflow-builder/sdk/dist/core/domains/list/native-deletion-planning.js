import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable } from './native-definition-projection.js';
import { NativeDataListDeletionKind as Kind, nativeDataListDeletionTargetEquals } from './native-deletion-contracts.js';
import { isProtectedNativeDataListField } from './native-definition-validation.js';
import { singleNativeDataListField } from './native-default-view-fields.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
export const nativeListInvariantId = (id) => id.toString();
/** Complete original direct-child target validation; no deleting, baseline read or plan approval is performed here. */
export function validateNativeListDeletionTargets(baseline, targets) {
    const values = n(targets);
    if (values.length === 0 || values.length > 100 || values.some(target => target === null || isBuilderWhitespace(target.Id ?? ''))
        || values.filter((value, index) => values.findIndex(other => nativeDataListDeletionTargetEquals(value, other)) === index).length !== values.length)
        invalid('Provide unique, exact direct-child deletion identities.');
    for (const value of values) {
        const target = n(value);
        if (![Kind.Field, Kind.View, Kind.Form, Kind.Notification, Kind.Workflow, Kind.PublicForm].includes(target.Kind))
            invalid("Deletion kind must be 0 field, 1 view, 2 form, 3 notification, 4 workflow or 5 Public Form; it is not the object's platform Type.");
        const current = n(baseline), count = target.Kind === Kind.Field ? [...nativeListEnumerable(current.Fields)].filter(field => n(field).FieldId === target.Id).length
            : target.Kind === Kind.View ? [...nativeListEnumerable(current.Layouts)].filter(view => n(view).LayoutId === target.Id).length
                : target.Kind === Kind.Form ? [...nativeListEnumerable(current.Forms)].filter(form => n(form).LayoutId === target.Id).length
                    : target.Kind === Kind.Notification ? [...nativeListEnumerable(current.Notifications)].filter(notification => nativeListInvariantId(n(notification).ID) === target.Id).length
                        : target.Kind === Kind.Workflow ? [...nativeListEnumerable(current.Workflows)].filter(workflow => n(workflow).Id === target.Id).length
                            : [...nativeListEnumerable(current.PublicForms)].filter(form => nativeListInvariantId(n(form).ID) === target.Id).length;
        if (count !== 1)
            invalid(`Deletion target ${Kind[target.Kind]} '${target.Id ?? ''}' does not uniquely identify an existing direct child.`);
        if (target.Kind === Kind.Field) {
            const field = singleNativeDataListField(current.Fields, field => field.FieldId === target.Id, true);
            if (field.IsSystem || isProtectedNativeDataListField(field, n(current.ListInfo).Type))
                invalid(`System field '${target.Id ?? ''}' cannot be deleted.`);
        }
    }
}
