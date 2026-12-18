import { FormMutationError } from './mutation-primitives.js';
/** Native JsonNode.GetValue<string> semantics shared by the original Form consumers. */
export function nativeFormNodeString(value) {
    if (value == null)
        return null;
    if (typeof value === 'string')
        return value;
    if (typeof value === 'object')
        throw new FormMutationError("The node must be of type 'JsonValue'.");
    const kind = typeof value === 'number' ? 'Number' : value ? 'True' : 'False';
    throw new FormMutationError(`An element of type '${kind}' cannot be converted to a 'System.String'.`);
}
