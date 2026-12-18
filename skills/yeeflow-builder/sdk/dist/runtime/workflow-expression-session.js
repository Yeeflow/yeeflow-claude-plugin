import { assertJson, canonicalJson, deepFreeze, exact, requireValue } from '../contracts/values.js';
import { WorkflowExpressionSubmitValidator } from '../core/index.js';
import { readCompleteWorkflowExpressionResources } from './workflow-resource-source.js';
import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
export async function prepareWorkflowExpressionToolSession(catalog, identity, frames, intent, store, snapshots, signal) {
    assertJson(identity);
    assertJson(frames);
    assertJson(intent);
    const captured = deepFreeze(structuredClone({ identity, frames, intent }));
    const original = await snapshots.read(captured.identity, signal);
    requireValue(original !== null, 'ExpressionResourceSnapshotRequired', 'snapshot');
    const source = deepFreeze(structuredClone(original));
    assertResourceReleaseIdentity(source.release);
    requireValue(same(source.release, catalog.lock), 'MixedResourceRelease', 'snapshot');
    const current = await readCompleteWorkflowExpressionResources(catalog, signal);
    requireValue(same(current, source), 'ExpressionResourceSnapshotMismatch', 'snapshot');
    signal?.throwIfAborted();
    return { source, session: new WorkflowExpressionToolSession(source.resources, captured.identity, captured.frames, captured.intent, store) };
}
const same = (left, right) => {
    assertJson(left);
    assertJson(right);
    return canonicalJson(left) === canonicalJson(right);
};
/** Expression tool invocation over an existing trusted context, without allocating an Agent Run or saving a Workflow. */
export class WorkflowExpressionToolSession {
    store;
    validator;
    identity;
    frames;
    intent;
    constructor(resources, identity, frames, intent, store) {
        this.store = store;
        assertJson(identity);
        assertJson(frames);
        assertJson(intent);
        exact(identity, ['tenantId', 'planId', 'runId'], [], 'identity');
        for (const id of Object.values(identity))
            requireValue(typeof id === 'string' && /^-?\d+$/.test(id)
                && BigInt(id) >= -9223372036854775808n && BigInt(id) <= 9223372036854775807n, 'ExpressionContextIdentityInvalid', 'identity');
        this.identity = deepFreeze(structuredClone(identity));
        this.frames = deepFreeze(structuredClone(frames));
        this.intent = deepFreeze(structuredClone(intent));
        this.validator = new WorkflowExpressionSubmitValidator(resources);
    }
    async submit(segments, expressionMode, signal) {
        signal?.throwIfAborted();
        assertJson(segments);
        const submitted = deepFreeze(structuredClone(segments));
        const current = structuredClone(await this.store.read(this.identity, signal));
        signal?.throwIfAborted();
        requireValue(same(current.identity, this.identity) && Number.isSafeInteger(current.version)
            && current.version >= 0 && current.version < Number.MAX_SAFE_INTEGER, 'ExpressionContextMismatch', 'context');
        const state = structuredClone(current.state);
        assertJson(current.state);
        const result = this.validator.evaluate(submitted, expressionMode, this.intent, this.frames);
        if (!result.accepted)
            return result;
        state.Definition = result.html;
        state.IsSubmitted = true;
        delete state.InitialDefinition;
        signal?.throwIfAborted();
        const saved = await this.store.tryUpdateState(this.identity, current.version, structuredClone(state), signal);
        requireValue(saved !== null, 'ExpressionContextVersionConflict', 'context');
        requireValue(same(saved.identity, this.identity) && saved.version === current.version + 1
            && same(saved.state, state), 'ExpressionContextSaveMismatch', 'context');
        return { accepted: true, version: saved.version };
    }
}
