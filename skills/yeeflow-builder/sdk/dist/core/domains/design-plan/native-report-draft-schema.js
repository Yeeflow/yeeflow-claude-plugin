import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
const literal = (value) => Value.create(value, typeof value === 'string' ? nativeJsonDomTypes.string : typeof value === 'number' ? nativeJsonDomTypes.int32 : nativeJsonDomTypes.boolean);
const object = (entries, context) => new Obj(entries, undefined, context);
const array = (values, context) => new Arr(values.map(literal), undefined, context);
/** Exact Source FirstOrDefault then Remove; nullable elements and invalid GetValue types preserve original behavior. */
function removeFirstRequirement(required, key) {
    for (const item of required)
        if ((item === null ? null : item.getValue('System.String')) === key) {
            if (item !== null)
                required.remove(item);
            return;
        }
}
/** Whole original FormReportPlanCompletion.ConfigureDraftSchema. */
export function configureNativeFormReportDraftSchema(draftSchema, enabled, context) {
    const properties = n(draftSchema.get('properties')).asObject();
    if (enabled) {
        const name = properties.get('formReportName');
        if (name instanceof Obj) {
            name.set('type', literal('string'));
            name.set('minLength', literal(1));
            name.set('maxLength', literal(200));
        }
        const keys = properties.get('formReportFieldKeys');
        if (keys instanceof Obj) {
            keys.set('type', literal('array'));
            keys.set('minItems', literal(1));
            keys.set('items', object([['type', literal('string')], ['minLength', literal(1)]], context));
        }
        const names = properties.get('formReportFieldNames');
        if (names instanceof Obj) {
            names.set('type', literal('array'));
            names.set('minItems', literal(1));
            names.set('items', object([['type', literal('string')], ['minLength', literal(1)], ['maxLength', literal(200)]], context));
        }
        const views = properties.get('formReportViews');
        if (views instanceof Obj) {
            views.set('type', literal('array'));
            views.set('items', object([
                ['type', literal('object')], ['additionalProperties', literal(false)], ['required', array(['type', 'title', 'imageFieldKey'], context)],
                ['properties', object([
                        ['type', object([['type', literal('integer')], ['enum', array([0, 100, 102, 105, 998, 999], context)]], context)],
                        ['title', object([['type', literal('string')], ['minLength', literal(1)]], context)],
                        ['imageFieldKey', object([['type', array(['string', 'null'], context)]], context)],
                    ], context)],
            ], context));
        }
        return;
    }
    const keys = ['formReportName', 'formReportFieldKeys', 'formReportFieldNames', 'formReportViews'];
    for (const key of keys)
        properties.remove(key);
    const required = draftSchema.get('required');
    if (!(required instanceof Arr))
        return;
    for (const key of keys)
        removeFirstRequirement(required, key);
}
/** Whole original recursive CloseFlowObjects; object children are captured before recursion/mutation. */
function closeFlowObjects(node, context) {
    if (node instanceof Obj) {
        const children = [...node].map(([, value]) => value);
        for (const child of children)
            closeFlowObjects(child, context);
        const properties = node.get('properties');
        if (properties instanceof Obj) {
            node.set('additionalProperties', literal(false));
            node.set('required', array([...properties].map(([key]) => key), context));
        }
    }
    else if (node instanceof Arr)
        for (const child of node)
            closeFlowObjects(child, context);
}
/** Whole original DataReportPlanCompletion.ConfigureDraftSchema, including precise JSON mutations and removal order. */
export function configureNativeDataReportDraftSchema(draftSchema, enabled, context) {
    const properties = n(draftSchema.get('properties')).asObject();
    if (enabled) {
        const name = properties.get('dataReportName');
        if (name instanceof Obj) {
            name.set('type', literal('string'));
            name.set('minLength', literal(1));
            name.set('maxLength', literal(200));
        }
        const flow = properties.get('dataReportFlow');
        if (flow instanceof Obj) {
            flow.set('type', literal('object'));
            closeFlowObjects(flow, context);
            const components = n(n(flow.get('properties')).get('components')).asObject();
            components.set('minItems', literal(1));
            components.set('maxItems', literal(100));
            const component = n(n(components.get('items')).get('properties'));
            n(component.get('type')).set('enum', array(['input', 'join', 'append', 'group', 'map', 'filter', 'distinct', 'output'], context));
            n(n(n(component.get('join')).get('properties')).get('kind')).set('enum', array(['left', 'inner', 'right', 'full'], context));
            n(component.get('fields')).set('minItems', literal(1));
            n(component.get('fields')).set('maxItems', literal(250));
            n(component.get('groupKeys')).set('minItems', literal(1));
            n(component.get('groupKeys')).set('maxItems', literal(5));
        }
        return;
    }
    properties.remove('dataReportName');
    properties.remove('dataReportFlow');
    const required = draftSchema.get('required');
    if (!(required instanceof Arr))
        return;
    for (const key of ['dataReportName', 'dataReportFlow'])
        removeFirstRequirement(required, key);
}
