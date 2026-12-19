import { matchesMcpEndpoint } from '../contracts/native-host.js';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { assertJson, deepFreeze, exact, object, requireValue, sha256 } from '../contracts/values.js';
import { checkIdentity, connectionOf, contentHash, currentCliResourceCatalog, portalConnectionHash, portalExecutionScopeHash, previewPortalMenuAccess, portalInfoRead, portalSectionRead, portalSummaryRead, portalRequestHash, same, ServicePortalCliAdapter, SERVICE_PORTAL_COMMANDS, SERVICE_PORTAL_COMMAND_INPUTS } from '../runtime/index.js';
const portalToolDeclarations = Object.freeze({
    appbuilder_component_get: 'cfa5fb3a3c5e6239ca8188d6f7b050082e9a4ff7d6c02c8e84dc9f99fd2e61e6',
    appbuilder_list_metadata_get: '64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe',
    // UAT MCP declaration with the required string type parameter (Bug 26271).
    appbuilder_portal_create: '5ebe10cd562ef709aa9f2c484cb432c7776a474174eda1ab920cada3ac8e6d9e',
    appbuilder_portal_domain_check: 'bb1109f3115cc1e9f3ac68f8e087ae7e41fe9a2b268bcf3dd753ded799e15f25',
    appbuilder_portal_section_get: 'e1236c8b09a45f8872d82ffd202a64e118bbc1c6f4506e35339f8b76f6fa3a75',
    appbuilder_portal_section_write: '56858efbd452892a0d7861637dff6a6308dacb0ce37586f70eb15fc95a8c0956',
    appbuilder_portal_summary_get: '6d9383efc717722cd81c978268a8223d6a94eae054a6976eff47659dbd25c3ac'
});
const contracts = 'service-portal host-contracts';
const commands = SERVICE_PORTAL_COMMANDS;
const inputs = SERVICE_PORTAL_COMMAND_INPUTS;
export const SERVICE_PORTAL_LIFECYCLE_INPUTS = {
    ...inputs,
    [contracts]: [],
    [commands.prepare]: [...inputs[commands.prepare], 'portalReads'],
    [commands.claim]: [...inputs[commands.claim], 'portalReads', 'approvedRequestHash'],
    [commands.accept]: [...inputs[commands.accept], 'requestHash', 'actionRef'],
    [commands.readback]: [...inputs[commands.readback], 'portalReads']
};
export async function executeServicePortalLifecycle(command, raw, openStore, release, signal) {
    requireValue(Object.hasOwn(SERVICE_PORTAL_LIFECYCLE_INPUTS, command) && release && matchesMcpEndpoint(release), 'ServicePortalPublicationRequired', 'release');
    assertJson(raw);
    const keys = SERVICE_PORTAL_LIFECYCLE_INPUTS[command];
    const input = deepFreeze(structuredClone(exact(raw, keys, ['directory'], 'input')));
    if (command === contracts)
        return { status: 'Ready', declarations: portalToolDeclarations };
    const identity = input.identity;
    checkIdentity(identity);
    const runStore = await openStore(input.directory), run = await runStore.loadRun(identity.runId);
    requireValue(same(run.identity, identity), 'PortalRunScopeMismatch', 'identity');
    const evidence = input.portalReads ?? [];
    requireValue(Array.isArray(evidence), 'PortalOriginalReadsRequired', 'portalReads');
    const reads = evidence.map((entry, index) => exact(entry, ['request', 'response'], [], 'portalReads/' + index));
    const catalog = currentCliResourceCatalog(release);
    const { allowedScopes } = await catalog.resolveInstruction('ServicePortalAgent', command === commands.accept ? undefined : signal);
    const observation = (request) => {
        const matches = reads.filter(read => same(read.request, request));
        requireValue(matches.length === 1, 'PortalOriginalReadMissingOrAmbiguous', request.tool);
        return { requestHash: portalRequestHash(request), connectionHash: portalConnectionHash(connectionOf(identity)),
            response: object(matches[0].response, 'response') };
    };
    const host = {
        verifiedDeclarationHash: contentHash(portalToolDeclarations),
        async authorizePreparation(scope) {
            const current = await runStore.loadRun(identity.runId);
            requireValue(!current.cancelled && same(current.identity, scope.identity)
                && current.steps.some(step => 'applicationId' in step.definition.target && step.definition.target.applicationId === scope.applicationId), 'PortalRunScopeMismatch', 'applicationId');
        },
        async readAuthorized(scope, request) {
            requireValue(scope.applicationId === request.arguments.applicationId, 'PortalRunScopeMismatch', 'applicationId');
            return observation(request);
        },
        async claimAuthorizedWrite(scope, preparation) {
            requireValue(command === commands.claim && preparation.requestHash === sha256(input.approvedRequestHash, 'approvedRequestHash'), 'PortalExplicitApprovalMismatch', 'approvedRequestHash');
            return { actionRef: randomUUID(), requestHash: preparation.requestHash, connectionHash: preparation.connectionHash,
                scopeHash: portalExecutionScopeHash(scope) };
        },
        async authorizeUnknownReadback(scope) {
            requireValue(command === commands.readback && same(scope.identity, identity), 'PortalReadbackScopeMismatch', 'identity');
        }
    };
    const adapter = new ServicePortalCliAdapter(join(runStore.directory, 'service-portal'), host, catalog, allowedScopes);
    const base = { identity, approvalRef: input.approvalRef };
    if (command === commands.claim) {
        const result = await adapter.execute(command, base, signal);
        requireValue(result && 'request' in result, 'PortalIntentNotClaimable', 'approvalRef');
        return { ...result, status: 'Ready', nativeInvocation: { toolName: result.request.tool, arguments: result.request.arguments } };
    }
    if (command === commands.accept) {
        const stored = await adapter.execute(commands.status, base);
        requireValue(stored && 'claim' in stored && stored.claim?.actionRef === input.actionRef
            && stored.claim?.requestHash === sha256(input.requestHash, 'requestHash'), 'PortalHostReceiptScopeMismatch', 'actionRef');
        const accepted = await adapter.execute(command, { ...base, response: input.response });
        requireValue(accepted && 'outcome' in accepted && accepted.outcome, 'PortalIntentReceiptNotExpected', 'response');
        return { status: accepted.outcome.status, record: accepted };
    }
    // Bind the approval baseline once. Claim reconstructs from fresh evidence and the stored intent.
    let intent = input.intent;
    if (command === commands.prepare) {
        const rawIntent = object(intent, 'intent');
        if (rawIntent.kind !== 'Initialize' && !Object.hasOwn(rawIntent, 'approved')) {
            const app = rawIntent.applicationId;
            const summary = observation(portalSummaryRead(app));
            if (rawIntent.kind === 'Info') {
                intent = { ...rawIntent, approved: { summary, info: observation(portalInfoRead(app)) } };
            }
            else if (rawIntent.kind === 'Section' || rawIntent.kind === 'NativeGrant') {
                const section = rawIntent.kind === 'NativeGrant' ? 'Permissions'
                    : object(rawIntent.patch, 'patch').section;
                intent = { ...rawIntent, approved: { summary, section: observation(portalSectionRead(app, section)) } };
            }
        }
    }
    const result = await adapter.execute(command, command === commands.prepare ? { ...base, intent } : base, signal);
    if (command === commands.prepare && result && 'execution' in result) {
        const warnings = previewPortalMenuAccess(connectionOf(identity), result.execution.preparation, observation);
        if (warnings?.length)
            return { ...result, warnings };
    }
    return result ? { ...result } : { status: 'NotPrepared' };
}
