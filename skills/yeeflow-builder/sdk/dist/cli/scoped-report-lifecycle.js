import { matchesMcpEndpoint } from '../contracts/native-host.js';
import { registeredTool } from '../contracts/tool-names.js';
import { join } from 'node:path';
import { assertJson, deepFreeze, exact, object, requireValue, sha256 } from '../contracts/values.js';
import { checkPlannedUpdate, asJson, checkIdentity, connectionOf, currentCliResourceCatalog, FileScopedReportSaveStore, observeScopedReportSaveResponse, same, SCOPED_REPORT_READ_CONTRACTS, ScopedReportPreparation, ScopedReportSaveCoordinator } from '../runtime/index.js';
const commands = {
    dashboard: 'report-designer prepare-dashboard',
    formReport: 'report-designer prepare-form-report',
    dataReport: 'report-designer prepare-data-report',
    dataReportCreate: 'report-designer prepare-data-report-create',
    claim: 'report-designer claim',
    accept: 'report-designer accept',
    verifyDataReport: 'report-designer verify-data-report'
};
const preparationKeys = ['identity', 'revision', 'reportInput', 'reportReads'];
export const SCOPED_REPORT_LIFECYCLE_INPUTS = {
    [commands.dashboard]: [...preparationKeys, 'stepKey'],
    [commands.formReport]: [...preparationKeys, 'stepKey'],
    [commands.dataReport]: [...preparationKeys, 'stepKey'],
    [commands.dataReportCreate]: [...preparationKeys, 'stepKey'],
    [commands.claim]: [...preparationKeys, 'objectKind', 'requestHash', 'stepKey', 'operation'],
    [commands.accept]: ['identity', 'revision', 'reportRequest', 'action', 'response'],
    [commands.verifyDataReport]: ['identity', 'revision', 'binding', 'requestHash', 'reportRead'],
};
export async function executeScopedReportLifecycle(command, raw, openStore, release, signal, plan) {
    requireValue(Object.hasOwn(SCOPED_REPORT_LIFECYCLE_INPUTS, command) && release && matchesMcpEndpoint(release), 'ScopedReportPublicationRequired', 'release');
    assertJson(raw);
    const keys = SCOPED_REPORT_LIFECYCLE_INPUTS[command];
    const optional = ['stepKey', 'operation'];
    const input = deepFreeze(structuredClone(exact(raw, keys.filter(key => !optional.includes(key)), ['directory', ...keys.filter(key => optional.includes(key))], 'input')));
    const identity = input.identity, revision = input.revision;
    checkIdentity(identity);
    requireValue(Number.isSafeInteger(revision) && revision > 0, 'ScopedReportRunMismatch', 'revision');
    const runStore = await openStore(input.directory), run = await runStore.loadRun(identity.runId);
    requireValue(same(run.identity, identity), 'ScopedReportRunMismatch', 'identity');
    const store = new FileScopedReportSaveStore(join(runStore.directory, 'scoped-report-saves'));
    if (command === commands.verifyDataReport)
        return store.verifyDataReport(asJson(identity), revision, input.binding, sha256(input.requestHash), input.reportRead);
    if (command === commands.accept) {
        const request = object(input.reportRequest, 'reportRequest');
        const action = asJson(input.action), response = object(input.response, 'response');
        const outcome = observeScopedReportSaveResponse(request, action, response);
        return { ...await store.accept(asJson(identity), revision, request.binding, request.requestHash, action, outcome) };
    }
    signal?.throwIfAborted();
    requireValue(!run.cancelled && run.revision === revision, 'ScopedReportRunMismatch', 'revision');
    requireValue(Array.isArray(input.reportReads), 'ScopedReportOriginalReadsRequired', 'reportReads');
    const evidence = input.reportReads.map((entry, index) => exact(entry, ['call', 'response'], [], 'reportReads/' + index));
    const scoped = new ScopedReportPreparation(runStore, {
        connection: connectionOf(identity),
        declarations: SCOPED_REPORT_READ_CONTRACTS,
        async read(call) {
            const results = evidence.filter(entry => same(entry.call, call));
            requireValue(results.length === 1, 'ScopedReportOriginalReadMissingOrAmbiguous', call.tool);
            return object(results[0].response, 'response');
        }
    });
    const approvedHash = command === commands.claim ? sha256(input.requestHash, 'requestHash') : undefined;
    const coordinator = new ScopedReportSaveCoordinator(scoped, {
        async prepare(identityValue, preparedRevision, request) {
            requireValue(input.stepKey === undefined || request.binding.stepKey === input.stepKey, 'ScopedReportRunTargetMismatch', 'stepKey');
            if (plan) {
                checkPlannedUpdate(plan, asJson(object(request.request, 'request').detail));
                const operation = request.actionId === 'DataReport/CreateGraph' ? 'Create' : 'Update';
                requireValue(same(plan.identity, identity) && plan.step.stepKey === request.binding.stepKey && plan.step.objectKind === request.object
                    && plan.step.operation === operation && same(plan.step.target, request.target)
                    && request.registeredToolName === registeredTool(plan.toolName), 'ObjectPlanPreparationMismatch', 'step');
            }
            if (approvedHash) {
                requireValue(request.requestHash === approvedHash, 'ScopedReportApprovedRequestChanged', 'requestHash');
                return store.assertPrepared(identityValue, preparedRevision, request);
            }
            return store.prepare(identityValue, preparedRevision, request);
        },
        claimOnce: store.claimOnce.bind(store),
        accept: store.accept.bind(store)
    });
    const kind = command === commands.claim ? input.objectKind : command === commands.dashboard ? 'Dashboard'
        : command === commands.formReport ? 'FormReport' : 'DataReport';
    const profiles = { Dashboard: 'DashboardDesignerChatAgent', FormReport: 'FormReportAgent', DataReport: 'DataReportDesignerChatAgent' };
    requireValue(typeof kind === 'string' && Object.hasOwn(profiles, kind), 'ScopedReportPreparationKindMismatch', 'objectKind');
    const operation = command === commands.dataReportCreate ? 'Create' : input.operation ?? 'Update';
    requireValue(operation === 'Update' || operation === 'Create' && kind === 'DataReport', 'ScopedReportPreparationKindMismatch', 'operation');
    if (operation === 'Create')
        requireValue(release.hostActions?.some(action => action.id === 'DataReport/CreateGraph'
            && action.path.prepare.includes(commands.dataReportCreate)), 'ScopedReportCreateActionUnavailable', 'release');
    const catalog = currentCliResourceCatalog(release);
    const { allowedScopes } = await catalog.resolveInstruction(profiles[kind], signal);
    const prepared = kind === 'Dashboard'
        ? await coordinator.prepareDashboard(identity, revision, catalog, input.reportInput, allowedScopes, signal)
        : kind === 'FormReport'
            ? await coordinator.prepareFormReport(identity, revision, catalog, input.reportInput, allowedScopes, signal)
            : operation === 'Create'
                ? await coordinator.prepareDataReportCreate(identity, revision, catalog, input.reportInput, allowedScopes, signal)
                : await coordinator.prepareDataReport(identity, revision, catalog, input.reportInput, allowedScopes, signal);
    if (!approvedHash)
        return { status: 'Prepared', request: prepared.request, requestHash: prepared.requestHash };
    const claim = await coordinator.claim(asJson(identity), revision, prepared, signal);
    return { status: 'Ready', ...claim, nativeInvocation: claim.call };
}
