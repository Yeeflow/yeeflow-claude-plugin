import { deepFreeze, requireValue } from '../contracts/values.js';
import { readControlSchemaBehavior } from '../core/index.js';
import { canonicalReleaseJson, resourceDigest } from './resource-release.js';
export function readBuilderControlSchemaBehavior(document) {
    if (document.kind === 'Schema' && /^schemas\/control\/.+\/schema\.json$/.test(document.relativePath))
        return readControlSchemaBehavior(JSON.parse(document.content));
    return undefined;
}
/** A new complete profile keeps the original Provider text and declared scopes. */
export async function buildBuilderInstructionProfile(resourceCatalog, agentType, signal) {
    const release = deepFreeze(structuredClone(resourceCatalog.lock));
    const unchanged = () => requireValue(canonicalReleaseJson(resourceCatalog.lock) === canonicalReleaseJson(release), 'ProfileReleaseMismatch', 'profile');
    const publication = await resourceCatalog.getReleaseManifest(signal);
    unchanged();
    requireValue(publication.sourceInventory?.agents === publication.agents.length, 'CompleteBuilderResourcePublicationRequired', 'profile');
    const instruction = await resourceCatalog.resolveInstruction(agentType, signal);
    unchanged();
    requireValue(instruction.binding, 'MissingProfileBinding', agentType);
    const snapshot = await resourceCatalog.resolveBuilderSnapshot(agentType, signal);
    unchanged();
    signal?.throwIfAborted();
    const schemas = { plan: snapshot.planSchemaJson, output: snapshot.outputSchemaJson, result: snapshot.resultSchemaJson };
    return deepFreeze({ content: snapshot.instructions, stateBackedContent: snapshot.stateBackedInstructions,
        manifest: { formatVersion: 'builder-profile-1.0', agentType, release, snapshotId: snapshot.snapshotId,
            contentHash: resourceDigest(snapshot.instructions), length: Buffer.byteLength(snapshot.instructions),
            stateBackedContentHash: resourceDigest(snapshot.stateBackedInstructions), stateBackedLength: Buffer.byteLength(snapshot.stateBackedInstructions),
            binding: instruction.binding, allowedScopes: instruction.allowedScopes,
            schemaHashes: Object.fromEntries(Object.entries(schemas).map(([role, content]) => [role, content === null ? null : resourceDigest(content)])),
            resourceHashes: snapshot.resources.map(resource => ({ relativePath: resource.relativePath, kind: resource.kind, contentHash: resource.contentHash })) } });
}
