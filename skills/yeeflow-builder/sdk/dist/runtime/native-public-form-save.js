import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeFormTraverse, NativeFormTreeVisitAction } from '../core/index.js';
const stringValue = (value) => value instanceof NativeJsonElement && value.valueKind === 'String' ? value.getString() : null;
function fixedTitles(form) {
    const titles = new Map();
    if (form?.Resource.valueKind !== 'Object')
        return titles;
    nativeFormTraverse(form.Resource, control => {
        const field = control.get('fieldID');
        const fieldId = field instanceof NativeJsonElement && field.valueKind === 'Number' ? field.getRawText() : stringValue(field);
        const id = stringValue(control.get('id')), title = stringValue(control.get('label_cus')), formula = control.get('label_var');
        const hasFormula = formula instanceof NativeJsonElement && formula.valueKind === 'Array' && formula.getArrayLength() > 0;
        if (fieldId && !isBuilderWhitespace(fieldId) && fieldId !== '0' && id && !isBuilderWhitespace(id)
            && title && !isBuilderWhitespace(title) && !hasFormula && !titles.has(id))
            titles.set(id, title);
        return { action: NativeFormTreeVisitAction.Continue };
    });
    return titles;
}
export async function writeNativePublicForm(form, current, write, read) {
    const previous = fixedTitles(current);
    const changed = [...fixedTitles(form)].filter(([id, title]) => previous.get(id) !== title);
    await write();
    if (!changed.length)
        return;
    const saved = await read(), titles = fixedTitles(saved?.ID === form.ID ? saved : null);
    for (const [id, title] of changed)
        if (titles.get(id) !== title)
            throw new NativeChildRuntimeError('InvalidDataException', `Public Form '${form.ID}' field control '${id}' did not return the requested canvas title after saving.`);
}
