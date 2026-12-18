import { requireValue } from '../contracts/values.js';
import { encodeUatView, encodeUatViewCreate } from '../adapters/index.js';
import { contentHash, fixRequest } from './protocol.js';
import { asJson, same } from './step-record.js';
import { viewRawFilterOutputPath } from './view-date-context.js';
/** Codec/fixed transport only. Callers establish the read association; T07 constructs and validates the definition. */
export function fixPreparedViewCreate(view, input, binding, snapshots, rulesHash) {
    const { artifactHash, ...material } = view;
    requireValue(view.kind === 'PreparedView' && view.policy === 'ProductStrict' && view.validationPasses === 1 && view.rulesHash === rulesHash
        && view.inputHash === contentHash(asJson(input)) && artifactHash === contentHash(asJson(material))
        && view.candidateHash === contentHash(asJson(view.candidate.input.definition)) && same(view.resourceSnapshotHashes, snapshots)
        && view.candidate.input.objectKind === 'View' && view.candidate.input.operation === 'Create' && same(view.candidate.input.target, input.target)
        && view.candidate.input.baseline === undefined && view.candidate.baselineEvidence === undefined, 'FixedArtifactMismatch', 'create');
    const args = { applicationId: input.target.applicationId, listId: input.target.listId, kind: 'View', input: { Mode: 'Create', ObjectId: input.target.objectId,
            Definition: { Layout: encodeUatViewCreate(view.candidate.input.definition, input.target, input.isDefault ?? (input.layout !== undefined && input.layout.context.viewIndex.length === 0)) } } };
    return fixRequest({ candidate: view.candidate, validation: { candidateHash: contentHash(asJson(view.candidate)), encodedArgumentsHash: contentHash(args),
            schemaHash: view.schemas[1].contentHash, policy: view.policy, checkedPaths: view.diffPaths }, binding, arguments: args, resourceSnapshotHash: contentHash(view.resourceSnapshotHashes) });
}
export function fixPreparedViewUpdate(view, decoded, binding) {
    const { artifactHash, ...material } = view;
    requireValue(view.kind === 'PreparedView' && view.validationPasses === 1 && view.policy === 'ProductChangeScopedCompatibility'
        && artifactHash === contentHash(asJson(material)) && view.candidateHash === contentHash(asJson(view.candidate.input.definition)), 'FixedArtifactMismatch', 'view');
    const paths = view.candidate.input.changedPaths;
    requireValue(paths.length === 1 && paths[0].startsWith('/LayoutView/'), 'ChangeOutsideScope', 'changedPaths');
    const outputs = view.schemas.filter(resource => resource.relativePath === viewRawFilterOutputPath);
    requireValue(outputs.length <= 1, 'FixedArtifactMismatch', 'filterOutput');
    const args = { applicationId: decoded.target.applicationId, listId: decoded.target.listId, kind: 'View', input: { Mode: 'Update', ObjectId: decoded.target.objectId,
            Definition: { Layout: encodeUatView(decoded, view.candidate.input.definition, paths[0], outputs[0]?.content) } } };
    return fixRequest({ candidate: view.candidate, validation: { candidateHash: contentHash(asJson(view.candidate)), encodedArgumentsHash: contentHash(args),
            schemaHash: view.schemas[0].contentHash, policy: view.policy, checkedPaths: paths }, binding, arguments: args, resourceSnapshotHash: contentHash(view.resourceSnapshotHashes) });
}
