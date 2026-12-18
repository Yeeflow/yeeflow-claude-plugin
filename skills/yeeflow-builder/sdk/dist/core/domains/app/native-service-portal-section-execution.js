import { NativeJsonDomNode, NativeJsonDomObject } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Entire original ServicePortalSectionExecution.BasicInput. Default typed Node serialization remains the sole actual primitive. */
export function nativeServicePortalBasicInput(input, hashContext, defaultSerialization) {
    const parsed = NativeJsonDomNode.parse(input.getRawText(), undefined, {}, hashContext);
    if (!(parsed instanceof NativeJsonDomObject))
        return input;
    parsed.remove('PortalUser');
    const portal = parsed.get('Portal');
    if (portal instanceof NativeJsonDomObject) {
        portal.remove('Groups');
        portal.remove('Resource');
    }
    return defaultSerialization.SerializeDefaultNodeToElement(parsed);
}
/** Complete original LegacyInputs: ordered initializer reads finish before default serialization begins. */
export function nativeServicePortalLegacyInputs(input, hashContext, primitives) {
    const requests = primitives.CreateOrdinalElementDictionary();
    if (input === null || input.valueKind !== 'Object')
        return requests;
    const node = NativeJsonDomNode.parse(input.getRawText(), undefined, {}, hashContext);
    const entries = [
        ['groups', node?.get('Portal')?.get('Groups') ?? null],
        ['resources', node?.get('Portal')?.get('Resource') ?? null],
        ['user-view', node?.get('PortalUser')?.get('LayoutView') ?? null],
    ];
    for (const [key, value] of entries)
        if (value !== null)
            requests.Set(key, primitives.SerializeDefaultNodeToElement(value));
    return requests;
}
/** Complete AppliedInput over the sole public Portal State DTO view; state identity is retained by its owner. */
export function nativeServicePortalAppliedInput(state, section, hashContext, primitives) {
    const input = n(n(state).SectionInputs).get(section);
    if (input !== undefined)
        return input;
    if (state.PortalConfiguration === null)
        return null;
    const legacy = state.InitializationInput;
    if (legacy === null)
        return null;
    const prior = nativeServicePortalLegacyInputs(legacy, hashContext, primitives).TryGetValue(section);
    return prior.found ? prior.value : null;
}
