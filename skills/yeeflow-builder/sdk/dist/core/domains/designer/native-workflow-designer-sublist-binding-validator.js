import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
const text = (value, property) => { const item = value.valueKind === 'Object' ? value.tryGetProperty(property) : undefined; return item?.valueKind === 'String' ? item.getString() : null; };
export function validateNativeDesignerSublistBindings(definition, variables) {
    const issues = [];
    const visit = (control) => {
        if (control.valueKind === 'Array') {
            for (const child of control.enumerateArray())
                visit(child);
            return;
        }
        if (control.valueKind !== 'Object')
            return;
        if (text(control, 'type') === 'list') {
            const binding = text(control, 'binding');
            let variable = null;
            for (const item of nativeListEnumerable(n(variables).Basic))
                if (n(item).Id === binding && item.Type === 'list') {
                    variable = item;
                    break;
                }
            const value = variable === null ? null : n(variable).Value, referenceId = value?.valueKind === 'String' ? value.getString() : null;
            let list = null;
            for (const item of nativeListEnumerable(variables.ListReferences))
                if (n(item).Id === referenceId) {
                    list = item;
                    break;
                }
            if (list === null)
                issues.push(`Sublist '${text(control, 'id') ?? ''}' must bind an existing list variable and listref.`);
            else {
                const attrs = control.tryGetProperty('attrs');
                if (attrs?.valueKind === 'Object')
                    for (const property of ['list-fields', 'list-variables']) {
                        const fields = attrs.tryGetProperty(property);
                        if (fields?.valueKind === 'Array')
                            for (const field of fields.enumerateArray()) {
                                let declared = null;
                                for (const item of nativeListEnumerable(list.Fields))
                                    if (n(item).Id === text(field, 'id')) {
                                        declared = item;
                                        break;
                                    }
                                if (declared === null || declared.Type !== text(field, 'type'))
                                    issues.push(`Sublist field '${text(field, 'id') ?? ''}' must match a field and type in listref '${list.Id ?? ''}'.`);
                            }
                    }
            }
        }
        const form = control.tryGetProperty('formdef');
        if (form !== undefined)
            visit(form);
        const children = control.tryGetProperty('children');
        if (children !== undefined)
            visit(children);
    };
    visit(definition);
    return issues;
}
