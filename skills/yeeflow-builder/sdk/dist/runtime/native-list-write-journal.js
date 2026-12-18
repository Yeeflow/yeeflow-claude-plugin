import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { canonicalJson, deepFreeze, requireValue, text } from '../contracts/values.js';
import { contentHash } from './protocol.js';
import { atomicReplace, errorCode, LocalWriter, privateDirectory, readPrivate } from './step-file.js';
import { asJson, checkIdentity, same } from './step-record.js';
export class NativeListWriteJournal {
    directory;
    writer;
    constructor(directory) {
        this.directory = directory;
        this.writer = new LocalWriter(directory);
    }
    static async open(directory) { return new NativeListWriteJournal(await privateDirectory(directory)); }
    path(identity, stepKey) {
        checkIdentity(identity);
        return join(this.directory, `${contentHash(asJson({ runId: identity.runId, stepKey: text(stepKey, 'stepKey') }))}.json`);
    }
    async read(path) {
        try {
            const entry = JSON.parse(await readPrivate(path));
            requireValue(entry.claim && Object.hasOwn(entry, 'outcome') && this.path(entry.claim.binding.identity, entry.claim.binding.stepKey) === path, 'InvalidListWriteJournalEntry', 'journal');
            return deepFreeze(entry);
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return null;
            throw error;
        }
    }
    async claim(binding) {
        const fixed = deepFreeze(structuredClone(binding));
        const path = this.path(fixed.identity, fixed.stepKey);
        return this.writer.withWriter(async () => {
            if (await this.read(path))
                return null;
            const claim = deepFreeze({ binding: fixed, actionRef: randomUUID() });
            await atomicReplace(path, canonicalJson(asJson({ claim, outcome: null })));
            return claim;
        });
    }
    async finish(claim, response, result) {
        const fixed = deepFreeze(structuredClone({ claim, outcome: { response, result } }));
        const path = this.path(fixed.claim.binding.identity, fixed.claim.binding.stepKey);
        await this.writer.withWriter(async () => {
            const prior = await this.read(path);
            requireValue(prior && same(prior.claim, fixed.claim), 'ListWriteClaimMismatch', 'journal');
            if (prior.outcome) {
                requireValue(same(prior.outcome, fixed.outcome), 'ListWriteJournalOutcomeMismatch', 'journal');
                return;
            }
            await atomicReplace(path, canonicalJson(asJson(fixed)));
        });
    }
    async inspect(claim) {
        const fixed = deepFreeze(structuredClone(claim));
        const entry = await this.inspectStep(fixed.binding.identity, fixed.binding.stepKey);
        requireValue(entry && same(entry.claim, fixed), 'ListWriteClaimMismatch', 'journal');
        return entry;
    }
    async inspectStep(identity, stepKey) {
        const fixed = deepFreeze(structuredClone(identity));
        const entry = await this.read(this.path(fixed, stepKey));
        requireValue(!entry || same(entry.claim.binding.identity, fixed), 'ListWriteClaimMismatch', 'journal');
        return entry;
    }
}
