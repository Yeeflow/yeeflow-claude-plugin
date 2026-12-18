import { randomUUID } from 'node:crypto';
import { FormMutationError, prepareLocalApprovalWorkflow } from '../../core/index.js';
import { validatePublishedCustomCode } from '../custom-code-compiler.js';
import { ProtocolError, requireValue } from '../../contracts/values.js';
import { readCompleteWorkflowResources } from '../workflow-resource-source.js';
export async function preparePublishedApprovalWorkflow(resourceCatalog, input, signal) {
    const { resources } = await readCompleteWorkflowResources(resourceCatalog, ['workflow', 'control'], signal);
    try {
        return await prepareLocalApprovalWorkflow(input, resources, randomUUID, async (source) => {
            const result = await validatePublishedCustomCode(resourceCatalog, 'component', source, signal);
            requireValue(result.valid && result.compiledCode, 'WorkflowComponentCompilationFailed', result.diagnostics.map(item => item.code + ': ' + item.message).join(', '));
            return result.compiledCode;
        });
    }
    catch (error) {
        if (error instanceof FormMutationError)
            throw new ProtocolError(error.code ?? 'workflow_form_build_failed', error.message);
        throw error;
    }
}
