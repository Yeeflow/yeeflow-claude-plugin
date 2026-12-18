import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { canonicalJson, exact, object, requireValue, sha256 } from '../../contracts/values.js';
import { bytesHash } from '../content-hash.js';
import { canonicalLocalPath } from '../local-path.js';
import { errorCode, readPrivate, retainFile } from '../step-file.js';
/** Exercise local persistence across launches without touching a business Run or accepting host evidence. */
export async function probeWorkBuddyWorkspace(input, projectRoot, manifestHash) {
    const { phase } = object(input, 'workspaceProbe');
    requireValue(phase === 'start' || phase === 'verify', 'WorkBuddyWorkspaceProbePhaseInvalid', 'phase');
    const data = exact(input, phase === 'start' ? ['phase'] : ['phase', 'probeId'], [], 'workspaceProbe');
    const probeId = phase === 'start' ? randomBytes(32).toString('hex') : sha256(data.probeId, 'probeId');
    const directory = join(projectRoot, '.ai-builder', 'shared-builder', 'workbuddy-probes');
    const path = join(directory, `${probeId}.json`);
    const record = canonicalJson({ formatVersion: 'workbuddy-workspace-probe-1.0', probeId, manifestHash, workspaceHash: bytesHash(projectRoot) });
    if (phase === 'start')
        await retainFile(path, record);
    else {
        try {
            requireValue(await canonicalLocalPath(directory) === directory, 'StorePathEscape', 'directory');
            requireValue(await readPrivate(path) === record, 'WorkBuddyWorkspaceProbeMismatch', 'probeId');
        }
        catch (error) {
            requireValue(errorCode(error) !== 'ENOENT', 'WorkBuddyWorkspaceProbeMissing', 'probeId');
            throw error;
        }
    }
    return { probeId, phase, evidence: 'local-workspace-only', persistence: phase === 'start' ? 'Recorded' : 'Verified' };
}
