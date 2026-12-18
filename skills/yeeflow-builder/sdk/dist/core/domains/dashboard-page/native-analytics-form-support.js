import { NativeJsonDomNode, NativeJsonDomObject as ObjectNode, NativeJsonDomArray as ArrayNode, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeFormFindById, nativeFormDomView, nativeFormDomNode } from '../form/native-node.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Entire original AnalyticsFormSupport.Find; analytics reads the top-level children without ResolveRoot. */
export function findNativeAnalyticsFormControl(definition, controlId) {
    const location = nativeFormFindById(nativeFormDomView(n(definition).get('children')), controlId);
    return location === undefined ? null : n(nativeFormDomNode(location.control)).asObject();
}
export function readNativeAnalyticsFormExtension(definition, controlId) {
    const extensions = n(definition).get('exts');
    if (!(extensions instanceof ArrayNode))
        return null;
    for (const extension of extensions)
        if (extension instanceof ObjectNode && (extension.get('i')?.getValue(nativeJsonDomTypes.string) ?? null) === controlId)
            return extension.deepClone().asObject();
    return null;
}
export function attachNativeAnalyticsFormExtension(control, extension) {
    if (extension !== null) {
        const cloned = extension.deepClone();
        n(control).set('exts', cloned);
    }
}
/** Full original reverse-remove/lowest original index insertion, including existing-array identity and clone timing. */
export function replaceNativeAnalyticsFormExtension(definition, controlId, extension) {
    const current = n(definition).get('exts'), extensions = current instanceof ArrayNode ? current : new ArrayNode();
    definition.set('exts', extensions);
    let firstMatch = -1;
    for (let index = extensions.count - 1; index >= 0; index--) {
        const candidate = extensions.getAt(index);
        if (!(candidate instanceof ObjectNode) || (candidate.get('i')?.getValue(nativeJsonDomTypes.string) ?? null) !== controlId)
            continue;
        firstMatch = index;
        extensions.removeAt(index);
    }
    const replacement = n(extension).deepClone().asObject();
    if (firstMatch < 0 || firstMatch > extensions.count)
        extensions.add(replacement);
    else
        extensions.insert(firstMatch, replacement);
}
export function replaceNativeAnalyticsFormControl(definition, controlId, replacement) {
    const location = nativeFormFindById(nativeFormDomView(n(definition).get('children')), controlId);
    if (location?.siblings === undefined || location.index < 0)
        throw new NativeChildRuntimeError('InvalidOperationException', `Form control '${controlId ?? ''}' was not found.`);
    n(nativeFormDomNode(location.siblings)).asArray().setAt(location.index, replacement);
}
/** Complete original object-valued Summarize: six nullable control properties, recursive children, scalar/other object empty result. */
export function summarizeNativeAnalyticsForm(node) {
    if (node instanceof ArrayNode)
        return [...node].map(summarizeNativeAnalyticsForm);
    if (node instanceof ObjectNode && node.containsKey('type'))
        return {
            id: node.get('id')?.getValue(nativeJsonDomTypes.string) ?? null,
            type: node.get('type')?.getValue(nativeJsonDomTypes.string) ?? null,
            label: node.get('label')?.getValue(nativeJsonDomTypes.string) ?? null,
            binding: node.get('binding')?.getValue(nativeJsonDomTypes.string) ?? null,
            fieldID: node.get('fieldID')?.getValue(nativeJsonDomTypes.string) ?? null,
            nv_label: node.get('nv_label')?.getValue(nativeJsonDomTypes.string) ?? null,
            children: (() => { const children = node.get('children'); return children instanceof ArrayNode ? [...children].map(summarizeNativeAnalyticsForm) : []; })(),
        };
    return {};
}
