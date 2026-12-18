import { NativeJsonDomObject as ObjectNode, NativeJsonDomArray as ArrayNode, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
/** Full original DashboardFormValidateTool.ValidateVariableReferences; IDs retain their original untrimmed ordinal values. */
export function validateNativeDashboardVariableReferences(definition, property, errors) {
    if (n(definition).get(property) === null)
        return;
    const variables = definition.get(property);
    if (!(variables instanceof ArrayNode)) {
        errors.push(`$['${property}'] must be an array or null.`);
        return;
    }
    const ids = new Set();
    for (const node of variables) {
        const id = node instanceof ObjectNode ? node.get('id')?.getValue(nativeJsonDomTypes.string) ?? null : null;
        if (id === null || isBuilderWhitespace(id) || ids.has(id))
            errors.push(`$['${property}'] contains a missing or duplicate id.`);
        else
            ids.add(id);
    }
}
