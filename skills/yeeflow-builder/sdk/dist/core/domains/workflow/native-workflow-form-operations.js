// Complete WorkflowFormNames/DefinitionInitializer, CopyForm private methods and DeleteForm reference traversal.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeWorkflowDefinitionValue } from './native-workflow-definitions.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { nativeFormDomView, nativeFormDomNode, nativeFormTraverse, NativeFormTreeVisitAction, serializeNativeFormDefinition } from '../form/native-node.js';
function n(value) {
    if (value == null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return value;
}
function enumerable(value) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return value;
}
export function getRequiredNativeWorkflowDefinition(definition) {
    if (definition !== null)
        return definition;
    throw new NativeChildRuntimeError('AIExecutionStateException', 'Workflow definition must be initialized by workflow_initialize before child artifacts are applied.', 'AI_EXECUTION_INVALID_STATE');
}
export function getNativeWorkflowDefinitionBody(definition) { return n(n(definition).DefinitionJson); }
export function findNativeWorkflowFormsByName(definition, type, title, primitives) {
    return enumerable(getNativeWorkflowDefinitionBody(definition).PageUrls).filter(form => {
        if (primitives.Json.GetInt32(form.getProperty('type')) !== type)
            return false;
        const value = form.getProperty('title').getString();
        return (value === null ? null : trimBuilderWhitespace(value)) === trimBuilderWhitespace(n(title));
    });
}
export function nativeWorkflowFormNameConflict(matches) {
    return 'Multiple Forms have this type and name. Use an explicit existing Form ID: ' + enumerable(matches).map(form => form.getProperty('id').getString() ?? '').join(', ');
}
function referencesNativeWorkflowFormAction(attrs, propertyName, actionId) {
    const value = attrs.get(propertyName);
    if (!(value instanceof Value))
        return false;
    const read = value.tryGetValue(nativeJsonDomTypes.string);
    return read.success && read.value === actionId;
}
export function isNativeWorkflowFormActionReferenced(formDefinition, actionId) {
    const formAction = formDefinition.get('formAction');
    if (formAction instanceof Obj)
        for (const [, value] of formAction) {
            if (!(value instanceof Value))
                continue;
            const read = value.tryGetValue(nativeJsonDomTypes.string);
            if (read.success && read.value === actionId)
                return true;
        }
    let referenced = false;
    nativeFormTraverse(nativeFormDomView(formDefinition.get('children') ?? null), control => {
        const physical = n(nativeFormDomNode(control)).asObject(), attrs = physical.get('attrs');
        referenced = attrs instanceof Obj && (referencesNativeWorkflowFormAction(attrs, 'control_event_rule', actionId)
            || referencesNativeWorkflowFormAction(attrs, 'input_change_action', actionId) || referencesNativeWorkflowFormAction(attrs, 'control_action', actionId));
        return { action: referenced ? NativeFormTreeVisitAction.Stop : NativeFormTreeVisitAction.Continue };
    });
    return referenced;
}
export function removeNativeWorkflowRequestSubmitAction(copiedForm) {
    const formDefinition = copiedForm.get('formdef');
    if (!(formDefinition instanceof Obj))
        return;
    const formAction = formDefinition.get('formAction');
    if (!(formAction instanceof Obj))
        return;
    const submitValue = formAction.get('onSubmit');
    if (!(submitValue instanceof Value))
        return;
    const read = submitValue.tryGetValue(nativeJsonDomTypes.string);
    if (!read.success)
        return;
    const submitActionId = read.value;
    formAction.remove('onSubmit');
    if (submitActionId === null || isBuilderWhitespace(submitActionId) || isNativeWorkflowFormActionReferenced(formDefinition, submitActionId))
        return;
    const actions = formDefinition.get('actions');
    if (!(actions instanceof Arr))
        return;
    for (let index = actions.count - 1; index >= 0; index--) {
        const action = actions.get(index);
        if (action instanceof Obj && action.get('id')?.getValue(nativeJsonDomTypes.string) === submitActionId)
            actions.removeAt(index);
    }
}
export function copyNativeWorkflowFormWithNewId(source, formName, formType, isRequestForm, primitives) {
    const node = Node.parse(source.getRawText(), undefined, {}, primitives.JsonDomHashContext);
    if (node === null)
        throw new NativeChildRuntimeError('AIExecutionStateException', 'The source Workflow Form could not be serialized.', 'AI_EXECUTION_INVALID_STATE');
    const copied = node.asObject(), scalar = (value) => Value.create(value, typeof value === 'string' ? nativeJsonDomTypes.string : typeof value === 'boolean' ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.int32, undefined, primitives.JsonDomHashContext);
    copied.set('id', scalar(primitives.NewGuidString()));
    copied.set('type', scalar(formType));
    copied.set('title', scalar(formName));
    n(copied.get('formdef')).asObject().set('title', scalar(formName));
    n(copied.get('formdef')).asObject().set('pagetype', scalar(formType));
    if (isRequestForm) {
        removeNativeWorkflowRequestSubmitAction(copied);
        nativeFormTraverse(nativeFormDomView(copied.get('formdef')?.get('children') ?? null), control => {
            n(nativeFormDomNode(control)).asObject().set('readonly', scalar(true));
            return { action: NativeFormTreeVisitAction.Continue };
        });
    }
    return new NativeJsonElement(serializeNativeFormDefinition(nativeFormDomView(copied)), { maxDepth: 224 });
}
export function* findNativeWorkflowFormStringValue(value, expected, path) {
    switch (value.valueKind) {
        case 'Object':
            for (const property of value.enumerateObject())
                yield* findNativeWorkflowFormStringValue(property.value, expected, path + '.' + property.name);
            break;
        case 'Array': {
            let index = 0;
            for (const item of value.enumerateArray()) {
                yield* findNativeWorkflowFormStringValue(item, expected, `${path}[${index}]`);
                index++;
            }
            break;
        }
        case 'String':
            if (value.getString() === expected)
                yield path;
            break;
    }
}
export function* findNativeWorkflowFormReferences(definition, formId) {
    const arrayType = { kind: 'array', element: { kind: 'json-element' } };
    const nodes = new NativeJsonElement(serializeNativeJson(getNativeWorkflowDefinitionBody(definition).Nodes, arrayType, 'context'), { maxDepth: 224 });
    yield* findNativeWorkflowFormStringValue(nodes, formId, '$.definitionJson.childshapes');
    const otherForms = enumerable(getNativeWorkflowDefinitionBody(definition).PageUrls).filter(form => form.getProperty('id').getString() !== formId);
    const forms = new NativeJsonElement(serializeNativeJson(otherForms, arrayType, 'context'), { maxDepth: 224 });
    yield* findNativeWorkflowFormStringValue(forms, formId, '$.definitionJson.pageurls');
}
