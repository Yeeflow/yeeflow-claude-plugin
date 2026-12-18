import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeFormDomNode, nativeFormDomView, nativeFormFind, nativeFormTryString } from './native-node.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
export function readNativeFormRequiredString(control, name, description = 'Form object') {
    if (control === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const node = control.get(name);
    const result = node instanceof NativeJsonDomValue ? node.tryGetValue(nativeJsonDomTypes.string) : null;
    return result?.success && typeof result.value === 'string' && !isBuilderWhitespace(result.value)
        ? result.value : invalidData(`${description} must contain a non-empty ${name}.`);
}
/** Complete FormGetControlsTool.ProjectControl, retaining label/navigation JSON and physical children. */
export function projectNativeFormControl(control) {
    const id = readNativeFormRequiredString(control, 'id'), type = readNativeFormRequiredString(control, 'type');
    const result = new NativeJsonDomObject(undefined, undefined, control.hashContext);
    result.set('id', NativeJsonDomValue.create(id, nativeJsonDomTypes.string));
    result.set('type', NativeJsonDomValue.create(type, nativeJsonDomTypes.string));
    result.set('label', control.get('label')?.deepClone() ?? null);
    result.set('nv_label', control.get('nv_label')?.deepClone() ?? null);
    const children = new NativeJsonDomArray();
    const source = control.get('children');
    if (source instanceof NativeJsonDomArray) {
        for (const child of source) {
            if (!(child instanceof NativeJsonDomObject))
                invalidData(`Control '${id}' contains a non-object child.`);
            children.add(projectNativeFormControl(child));
        }
    }
    result.set('children', children);
    return result;
}
/** Complete FormGetControlsTool.ProjectRoots: malformed children fail at their original projection point. */
export function projectNativeFormRoots(root) {
    const result = new NativeJsonDomArray();
    for (const child of root.asArray()) {
        if (!(child instanceof NativeJsonDomObject))
            invalidData('Every form child must be a control object.');
        result.add(projectNativeFormControl(child));
    }
    return result;
}
/** Complete FormGetControlsTool.ProjectSummary. */
export function projectNativeFormControlSummary(control) {
    const result = new NativeJsonDomObject(undefined, undefined, control.hashContext);
    result.set('id', NativeJsonDomValue.create(readNativeFormRequiredString(control, 'id'), nativeJsonDomTypes.string));
    result.set('type', NativeJsonDomValue.create(readNativeFormRequiredString(control, 'type'), nativeJsonDomTypes.string));
    for (const name of ['label', 'nv_label', 'binding'])
        result.set(name, control.get(name)?.deepClone() ?? null);
    return result;
}
/** Complete FormGetControlsTool.ProjectSummaryTree. */
export function projectNativeFormControlSummaryTree(control) {
    const result = projectNativeFormControlSummary(control), source = control.get('children');
    if (source instanceof NativeJsonDomArray) {
        const children = new NativeJsonDomArray();
        for (const child of source) {
            if (!(child instanceof NativeJsonDomObject))
                invalidData(`Control '${readNativeFormRequiredString(control, 'id')}' contains a non-object child.`);
            children.add(projectNativeFormControlSummaryTree(child));
        }
        result.set('children', children);
    }
    return result;
}
/** Complete FormGetControlsTool.ProjectControlDetails, including both recursiveChildren branches. */
export function projectNativeFormControlDetails(control, recursiveChildren = false) {
    const result = new NativeJsonDomObject(undefined, undefined, control.hashContext);
    for (const [name, value] of control)
        if (name !== 'children')
            result.set(name, value?.deepClone() ?? null);
    const children = new NativeJsonDomArray(), source = control.get('children');
    if (source instanceof NativeJsonDomArray) {
        for (const child of source) {
            if (!(child instanceof NativeJsonDomObject))
                invalidData(`Control '${readNativeFormRequiredString(control, 'id')}' contains a non-object child.`);
            children.add(recursiveChildren ? projectNativeFormControlSummaryTree(child) : projectNativeFormControlSummary(child));
        }
    }
    result.set('children', children);
    return result;
}
/** Original workflow header traversal and chained JsonNode indexers. */
export function updateNativeWorkflowFormHeadingTitles(formDefinition, name, description) {
    const root = nativeFormDomView(formDefinition);
    for (const [label, value] of [['page_title_text', name], ['page_title_description', description]]) {
        const match = nativeFormFind(root, control => nativeFormTryString(control.get('nv_label')) === label);
        const heading = match === undefined ? null : nativeFormDomNode(match);
        const title = heading?.get('attrs')?.get('headc')?.get('title');
        if (title instanceof NativeJsonDomObject)
            title.set('value', NativeJsonDomValue.create(value, nativeJsonDomTypes.string));
    }
}
function findPublicFormControl(node, label) {
    if (node instanceof NativeJsonDomObject && node.get('nv_label')?.getValue(nativeJsonDomTypes.string) === label)
        return node;
    if (node instanceof NativeJsonDomObject) {
        for (const [, child] of node) {
            const result = findPublicFormControl(child, label);
            if (result !== null)
                return result;
        }
    }
    else if (node instanceof NativeJsonDomArray) {
        for (const child of node) {
            const result = findPublicFormControl(child, label);
            if (result !== null)
                return result;
        }
    }
    return null;
}
/** Public Form's original all-property traversal and title.value/headc.value fallback. */
export function setNativePublicFormHeadingValue(definition, label, value) {
    const control = findPublicFormControl(definition.get('children'), label);
    const attrs = control?.get('attrs');
    if (!(attrs instanceof NativeJsonDomObject))
        return;
    const headc = attrs.get('headc');
    if (!(headc instanceof NativeJsonDomObject))
        return;
    const title = headc.get('title');
    (title instanceof NativeJsonDomObject ? title : headc).set('value', NativeJsonDomValue.create(value, nativeJsonDomTypes.string));
}
export function readNativeDataListFormOptionalString(control, name) {
    if (control === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const node = control.get(name);
    const value = node instanceof NativeJsonDomValue ? node.tryGetValue(nativeJsonDomTypes.string) : null;
    return value?.success ? value.value : null;
}
export function readNativeDataListFormOptionalBoolean(control, name) {
    if (control === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const node = control.get(name);
    const value = node instanceof NativeJsonDomValue ? node.tryGetValue(nativeJsonDomTypes.boolean) : null;
    return value?.success ? value.value : null;
}
/** Complete DataListFormSupport.Summarize and its two optional scalar readers, without raw-number conversion. */
export function summarizeNativeDataListForm(node) {
    if (node instanceof NativeJsonDomArray)
        return [...node].map(summarizeNativeDataListForm);
    if (!(node instanceof NativeJsonDomObject) || !node.containsKey('type'))
        return {};
    // C# evaluates the anonymous members in declaration order; children are read last.
    const id = readNativeDataListFormOptionalString(node, 'id'), type = readNativeDataListFormOptionalString(node, 'type'), label = node.get('label')?.deepClone() ?? null;
    const nv_label = readNativeDataListFormOptionalString(node, 'nv_label'), binding = readNativeDataListFormOptionalString(node, 'binding'), fieldID = readNativeDataListFormOptionalString(node, 'fieldID');
    const isSystem = readNativeDataListFormOptionalBoolean(node, 'isSystem'), children = node.get('children');
    return { id, type, label, nv_label, binding, fieldID, isSystem,
        children: children instanceof NativeJsonDomArray ? [...children].map(summarizeNativeDataListForm) : [] };
}
