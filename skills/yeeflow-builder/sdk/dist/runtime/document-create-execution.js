import { canonicalJson, object, requireValue } from '../contracts/values.js';
import { asJson } from './step-record.js';
import { contentHash } from './protocol.js';
import createPins from '../contracts/document-library-create.generated.js';
export const DOCUMENT_CREATE_CONFIRMATION_HASH = contentHash(asJson(createPins));
/** Explicit opt-in is retained in the original fixed request; legacy creates stay blocked. */
export function validateDocumentCreateSubmission(request) {
    const contexts = request?.candidate.input.resources.filter(r => r.relativePath === 'defaults/datalist/document/fixed-read.json') ?? [];
    requireValue(request && contexts.length === 1, 'DocumentSafeCreateUnconfirmed', 'AUTO-010');
    const context = object(JSON.parse(contexts[0].content), 'context'), input = object(context.input, 'input');
    const target = request.candidate.input.target;
    requireValue(input.initializeSystemFields === true && context.createConfirmationHash === DOCUMENT_CREATE_CONFIRMATION_HASH
        && request.candidate.input.objectKind === 'DocumentLibrary' && request.candidate.input.operation === 'Create'
        && target.listType === 16 && target.listId === target.objectId
        && request.binding.adapterBinding === createPins.adapterBinding && request.binding.objectId === 'document.info'
        && request.binding.operation === 'create' && request.binding.toolName === 'appbuilder_list_write'
        && request.validation.schemaHash === contentHash(asJson(createPins.createOperation.InputSchema))
        && canonicalJson(request.arguments) === canonicalJson(asJson({ applicationId: target.applicationId, listId: target.listId,
            input: { Mode: 'Create', Metadata: { Type: 16, Title: input.title, Description: input.description } } })), 'DocumentSafeCreateUnconfirmed', 'AUTO-010');
}
