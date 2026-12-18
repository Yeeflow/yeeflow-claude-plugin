import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { compileNativeJsonSchema } from '../../json-schema.js';
/** Original Initialize Tool Schema stage. The host supplies its original generated input Schema;
 * this metadata projection does not initialize variables or issue a Workflow context. */
export function evaluateWorkflowMetadataInitialization(input, inputSchema, current = null) {
    if (current)
        return { metadata: { ...current }, stateChanged: false, error: {
                code: 'workflow_already_initialized', message: `Workflow '${current.key}' is already initialized.`, details: { key: current.key }
            } };
    const result = compileNativeJsonSchema(inputSchema).evaluateHierarchy(input);
    if (!result.valid) {
        // JsonSchema.Net OutputFormat.List retains failed evaluations, including empty-error reference parents.
        const queue = [result], issues = [];
        for (let i = 0; i < queue.length; i++) {
            const detail = queue[i];
            queue.push(...detail.details);
            if (!detail.valid)
                issues.push(`${detail.path} [${detail.evaluationPath}]`);
        }
        return { metadata: null, stateChanged: false, error: { code: 'workflow_initialization_invalid',
                message: 'Workflow initialization input does not match the authoritative Schema.', details: { issues: [...new Set(issues)].slice(0, 20) } } };
    }
    const workflow = input.workflow;
    return { metadata: { key: workflow.key, name: workflow.name, description: workflow.description }, error: null, stateChanged: true };
}
/** Original SetMetadata handler stage. Its advertised Schema is not re-evaluated by the handler. */
export function applyWorkflowMetadata(current, patch) {
    if (!current)
        return { metadata: null, stateChanged: false, error: { code: 'workflow_not_initialized',
                message: 'Initialize the Workflow before updating its metadata.' } };
    const name = patch.name == null ? current.name : trimBuilderWhitespace(patch.name);
    if (patch.name != null && !name)
        return { metadata: { ...current }, stateChanged: false, error: {
                code: 'workflow_name_invalid', message: 'Workflow name cannot be empty or whitespace.'
            } };
    const description = patch.description == null ? current.description : trimBuilderWhitespace(patch.description);
    return { metadata: { key: current.key, name, description }, error: null,
        stateChanged: name !== current.name || description !== current.description };
}
/** Delegation's already-finalized metadata gate. Keep original text; initialization limits and setter trimming do not apply. */
export function getAlreadyFinalizedWorkflowMetadataError(metadata) {
    return metadata.key == null || isBuilderWhitespace(metadata.key) || metadata.name == null || isBuilderWhitespace(metadata.name)
        ? { code: 'workflow_definition_invalid', message: 'WorkflowAgent returned a definition with missing or invalid workflow metadata.' } : null;
}
