import { assertJson, requireValue } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
const authorities = new WeakMap();
/** Only the dedicated draft adapter can issue the ephemeral authority in a trusted host scope. */
export async function withWorkflowDraftEditAuthority(input, use) {
    assertJson(input);
    const authority = Object.freeze({});
    authorities.set(authority, contentHash(input));
    try {
        return await use(authority);
    }
    finally {
        authorities.delete(authority);
    }
}
export function assertWorkflowDraftEditAuthority(input, authority) {
    assertJson(input);
    requireValue(authority && authorities.get(authority) === contentHash(input), 'WorkflowExecutionAuthorityRequired', 'draftEdit');
}
