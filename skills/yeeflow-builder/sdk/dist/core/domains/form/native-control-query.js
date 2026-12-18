import { NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue } from '../../native-json-dom.js';
import { nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeFormDomView, nativeFormDomNode, nativeFormFindById } from './native-node.js';
import { NativeJsonDomNode } from '../../native-json-dom.js';
import { projectNativeFormRoots, projectNativeFormControlDetails, projectNativeFormControlSummary, projectNativeFormControlSummaryTree, readNativeDataListFormOptionalString } from './native-init-support.js';
export { readNativeFormRequiredString } from './native-init-support.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** Original FormDefinitionSupport.Read(JsonElement, owner), retaining the default reader boundary. */
export function readNativeFormDefinition(stateDefinition, owner, hashContext) {
    const definition = NativeJsonDomNode.parse(stateDefinition.getRawText(), undefined, {}, hashContext)?.asObject()
        ?? invalidData(`${owner} definition must contain a JSON object.`);
    const formRoot = resolveNativeFormRoot(definition, owner);
    const controls = formRoot.get('children')?.asArray() ?? invalidData(`${owner} definition must contain a children array.`);
    return { Definition: definition, FormRoot: formRoot, Controls: controls };
}
/** Complete original FormDefinitionSupport.ResolveRoot; only the declared object/array shapes qualify. */
export function resolveNativeFormRoot(definition, owner = 'Form') {
    if (definition === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const formDef = definition.get('formDef');
    if (formDef instanceof NativeJsonDomObject)
        return formDef;
    const formdef = definition.get('formdef');
    if (formdef instanceof NativeJsonDomObject)
        return formdef;
    if (definition.get('children') instanceof NativeJsonDomArray)
        return definition;
    return invalidData(`${owner} definition must contain a formDef/formdef object or a root children array.`);
}
/** Complete original FormDefinitionSupport.Find, using the canonical walker and actual root parent. */
export function findNativeFormControlLocation(definition, controlId) {
    const formRoot = resolveNativeFormRoot(definition);
    const controls = formRoot.get('children')?.asArray() ?? invalidData('Form definition must contain a children array.');
    return nativeFormFindById(nativeFormDomView(controls), controlId, nativeFormDomView(formRoot));
}
/** Original FormDefinitionSupport.FindIn and FindRequired retain the canonical location's actual parent/siblings. */
export function findNativeFormControlIn(root, controlId, rootParent = null) {
    return nativeFormFindById(nativeFormDomView(root), controlId, rootParent === null ? undefined : nativeFormDomView(rootParent));
}
export function findNativeFormRequiredControl(controls, formRoot, controlId) {
    return findNativeFormControlIn(controls, controlId, formRoot) ?? invalidOperation(`Form control '${controlId}' was not found.`);
}
export function readNativeFormParentId(parent, formRoot) {
    const parentId = parent === null ? null : readNativeDataListFormOptionalString(parent, 'id');
    if (parentId !== null && !isBuilderWhitespace(parentId))
        return parentId;
    const formId = readNativeDataListFormOptionalString(formRoot, 'id');
    return formId !== null && !isBuilderWhitespace(formId) ? formId : 'formdef';
}
/** Entire original FindReferences/VisitReferences; paths intentionally retain original property spellings. */
export function findNativeFormReferences(definition, target, targetId) {
    const references = [];
    function visit(node, path) {
        if (node === target)
            return;
        if (node instanceof NativeJsonDomObject) {
            for (const [name, value] of node) {
                const childPath = `${path}/${name}`;
                if (name !== 'id' && value instanceof NativeJsonDomValue) {
                    const text = value.tryGetValue(nativeJsonDomTypes.string);
                    if (text.success && text.value === targetId)
                        references.push(childPath);
                }
                visit(value, childPath);
            }
        }
        else if (node instanceof NativeJsonDomArray)
            for (let index = 0; index < node.count; index++)
                visit(node.getAt(index), `${path}/${index}`);
    }
    visit(definition, '$');
    return [...new Set(references)];
}
const hasText = (value) => value != null && !isBuilderWhitespace(value);
function matchesString(control, name, expected) {
    if (!hasText(expected))
        return true;
    const value = control.get(name);
    if (!(value instanceof NativeJsonDomValue))
        return false;
    const result = value.tryGetValue(nativeJsonDomTypes.string);
    return result.success && result.value === expected;
}
function matches(control, query) {
    return matchesString(control, 'binding', query.binding) && matchesString(control, 'nv_label', query.nvLabel)
        && matchesString(control, 'label', query.label) && matchesString(control, 'type', query.controlType);
}
function searchControl(result, control, query) {
    if (matches(control, query))
        result.add(projectNativeFormControlSummary(control));
    const children = control.get('children');
    if (!(children instanceof NativeJsonDomArray))
        return;
    for (const node of children) {
        if (!(node instanceof NativeJsonDomObject))
            invalidData('Every form child must be a control object.');
        searchControl(result, node, query);
    }
}
function search(controls, query) {
    const result = new NativeJsonDomArray();
    for (const node of controls) {
        if (!(node instanceof NativeJsonDomObject))
            invalidData('Every form child must be a control object.');
        searchControl(result, node, query);
    }
    return result;
}
function isId(value, expected) {
    const id = value.get('id');
    if (!(id instanceof NativeJsonDomValue))
        return false;
    const result = id.tryGetValue(nativeJsonDomTypes.string);
    return result.success && result.value === expected;
}
/** Complete original FormGetControlsTool query/search dispatch. Runtime supplies the actual Context type result. */
export function getNativeFormControls(definition, query = {}, controlContext = false) {
    if (controlContext) {
        const hasSearch = hasText(query.binding) || hasText(query.nvLabel) || hasText(query.label) || hasText(query.controlType);
        if (hasText(query.controlId) && hasSearch)
            argument('controlId cannot be combined with search criteria.');
        if (hasText(query.controlId)) {
            const found = nativeFormFindById(nativeFormDomView(definition), query.controlId);
            const control = found === undefined ? invalidOperation(`Control '${query.controlId}' was not found in the current definition.`)
                : nativeFormDomNode(found.control).asObject();
            return projectNativeFormControlDetails(control);
        }
        return hasSearch ? search(new NativeJsonDomArray([definition]), query) : projectNativeFormControlSummaryTree(definition);
    }
    const root = resolveNativeFormRoot(definition), controls = root.get('children')?.asArray() ?? invalidData('Form definition must contain a children array.');
    const hasControlId = hasText(query.controlId) && !(isId(definition, query.controlId) || isId(root, query.controlId));
    const hasSearch = hasText(query.binding) || hasText(query.nvLabel) || hasText(query.label) || hasText(query.controlType);
    if (hasControlId && hasSearch)
        argument('controlId cannot be combined with binding, nvLabel, label, or controlType.');
    if (hasControlId) {
        const location = findNativeFormControlLocation(definition, query.controlId)
            ?? invalidOperation(`Control '${query.controlId}' was not found in the current definition.`);
        return projectNativeFormControlDetails(nativeFormDomNode(location.control).asObject());
    }
    return hasSearch ? search(controls, query) : projectNativeFormRoots(controls);
}
