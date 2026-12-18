import revision from '../contracts/uat-view-revision.generated.js';
import { deepFreeze } from '../contracts/values.js';
import createSource from '../contracts/view-create-source.generated.js';
import { contentHash } from './protocol.js';
import { VIEW_RULES_HASH } from './view-source.generated.js';
import native from '../contracts/native-view.generated.js';
/** Explicit immutable contract selection. No latest lookup or original Run migration. */
export const UAT_VIEW_REVISION_20261106 = deepFreeze(revision);
export const VIEW_CREATE_REVISION_20261106_RULES_HASH = contentHash({
    create: createSource.rulesHash, filter: VIEW_RULES_HASH,
    contract: revision.operations.create.operationHash, revision: revision.snapshotHash,
});
export function usesUatViewRevision20261106(binding) {
    return binding.adapterBinding === revision.adapterBinding;
}
export function createPreparationRevision(binding) {
    return usesUatViewRevision20261106(binding) || binding.adapterBinding === native.adapterBinding ? revision.snapshotHash : undefined;
}
