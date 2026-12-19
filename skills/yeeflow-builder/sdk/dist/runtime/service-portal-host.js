import { matchesMcpEndpoint } from '../contracts/native-host.js';
import { assertJson, deepFreeze, exact, int64, requireValue, sha256, text } from '../contracts/values.js';
import { PORTAL_SETTINGS_RESOURCE_PATHS } from '../core/index.js';
import { normalizedScopes } from '../resources/index.js';
import { checkIdentity, connectionOf } from './step-record.js';
import { fixedAppEngineScope } from './app-navigation-host.js';
import { contentHash } from './content-hash.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { portalListOperationBits, portalResourceTarget, validateNativePortalGrantMutation } from './portal-section-rules.js';
import { comparePortalWriteReadback, observePortalSummary, observePortalWrite, observeUnknownPortalWrite, portalConnectionHash, portalDomainCheck, portalDashboardRead, portalGrantListRead, portalInfoRead, portalRequestHash, portalSectionRead, portalSummaryRead, prepareNativePortalGrantMutation, preparePortalInfoUpdate, preparePortalInitialize, preparePortalSectionUpdate, validatePortalInitialize } from './uat-service-portal.js';
function hashJson(value) { assertJson(value); return contentHash(value); }
export function portalExecutionScopeHash(scope) { return hashJson(scope); }
export function portalIntentOperation(intent) {
    return intent.kind === 'NativeGrant' ? 'Permissions' : intent.kind === 'Section' ? intent.patch.section : intent.kind;
}
function validateIntent(intent) {
    switch (intent.kind) {
        case 'NativeGrant':
            exact(intent, ['kind', 'appId', 'applicationId', 'portalId', 'grant', 'approved'], [], 'intent');
            validateNativePortalGrantMutation(intent.grant);
            requireValue(Number.isSafeInteger(intent.appId) && intent.appId > 0 && intent.appId <= 2147483647
                && intent.portalId === intent.grant.portalId, 'PortalGrantScopeMismatch', 'intent');
            return int64(intent.applicationId);
        case 'Initialize':
            exact(intent, ['kind', 'input'], [], 'intent');
            return validatePortalInitialize(intent.input);
        case 'Info':
        case 'Section':
            exact(intent, ['kind', 'applicationId', 'portalId', 'approved', 'patch'], [], 'intent');
            requireValue(Number.isSafeInteger(intent.portalId) && intent.portalId > 0, 'InvalidPortalId', 'portalId');
            if (intent.kind === 'Section')
                portalSectionRead(intent.applicationId, intent.patch.section);
            return int64(intent.applicationId);
        default: throw new Error('UnsupportedPortalIntent');
    }
}
async function readScoped(host, scope, request, signal) {
    signal?.throwIfAborted();
    const observation = structuredClone(await host.readAuthorized(scope, request, signal));
    signal?.throwIfAborted();
    requireValue(observation.connectionHash === portalConnectionHash(connectionOf(scope.identity))
        && observation.requestHash === portalRequestHash(request), 'PortalReadBindingMismatch', request.tool);
    return observation;
}
export async function executeApprovedPortalIntent(host, input, signal) {
    validateIntent(input.intent);
    return executePortalIntent(host, input, signal);
}
async function buildPortalExecution(host, input, signal) {
    const identity = deepFreeze(structuredClone(input.identity)), intent = deepFreeze(structuredClone(input.intent));
    const { catalog } = input, resourceScopes = normalizedScopes(input.allowedScopes);
    checkIdentity(identity);
    requireValue(matchesMcpEndpoint(identity), 'PortalHostEnvironmentUnsupported', 'identity');
    const connection = connectionOf(identity), applicationId = validateIntent(intent);
    const operation = portalIntentOperation(intent);
    const authority = await openCurrentResourceAuthority(catalog, signal);
    const scope = deepFreeze({ identity, applicationId, operation, approvalRef: text(input.approvalRef, 'approvalRef'), intentHash: hashJson(intent),
        publicationHash: sha256(authority.release.manifestSha256), declarationHash: sha256(host.verifiedDeclarationHash), resourceScopes });
    await host.authorizePreparation(scope, signal);
    const read = (request) => readScoped(host, scope, request, signal);
    let preparation;
    if (intent.kind === 'Initialize') {
        preparation = preparePortalInitialize(connection, intent.input, await read(portalDomainCheck(applicationId, intent.input.domain, 0)));
    }
    else {
        const summary = await read(portalSummaryRead(applicationId));
        const prior = observePortalSummary(connection, applicationId, summary);
        requireValue(prior.ID === intent.portalId, 'PortalSectionTargetChanged', 'portalId');
        const aligned = { applicationId, portalId: intent.portalId };
        if (intent.kind === 'Info') {
            const info = await read(portalInfoRead(applicationId));
            const groups = intent.patch.DefaultGroupId !== undefined ? await read(portalSectionRead(applicationId, 'Groups')) : undefined;
            const domain = intent.patch.Domain;
            const domainCheck = domain !== undefined && domain !== prior.Domain ? await read(portalDomainCheck(applicationId, domain, aligned.portalId)) : undefined;
            const resources = [];
            if (Object.hasOwn(intent.patch, 'Settings')) {
                for (const path of PORTAL_SETTINGS_RESOURCE_PATHS) {
                    const schema = await authority.read(path, scope.resourceScopes, signal);
                    requireValue(schema.kind === 'Schema', 'PortalSchemaSourceMismatch', path);
                    resources.push({ relativePath: path, content: schema.content, contentHash: schema.contentHash, kind: 'Schema' });
                }
            }
            preparation = preparePortalInfoUpdate(connection, { ...aligned, approved: intent.approved, latest: { summary, info },
                patch: intent.patch, ...(groups ? { groups } : {}), ...(domainCheck ? { domainCheck } : {}) }, resources);
        }
        else if (intent.kind === 'NativeGrant') {
            const evidence = 'dashboardId' in intent.grant
                ? { dashboard: await read(portalDashboardRead(applicationId, intent.grant.dashboardId)) }
                : { list: await read(portalGrantListRead(applicationId, intent.grant.listId)) };
            const groups = await read(portalSectionRead(applicationId, 'Groups'));
            const resources = await read(portalSectionRead(applicationId, 'Resources'));
            const section = await read(portalSectionRead(applicationId, 'Permissions'));
            preparation = prepareNativePortalGrantMutation(connection, intent, intent.grant, intent.approved, { summary, ...evidence, groups, resources, section });
        }
        else {
            const target = portalResourceTarget(intent.patch);
            const evidence = !target ? {} : target.type === 103
                ? { dashboard: await read(portalDashboardRead(applicationId, target.id)) }
                : { list: await read(portalGrantListRead(applicationId, target.id)) };
            const section = await read(portalSectionRead(applicationId, intent.patch.section));
            preparation = preparePortalSectionUpdate(connection, { ...aligned, approved: intent.approved, latest: { summary, section },
                patch: intent.patch, ...evidence });
        }
    }
    signal?.throwIfAborted();
    const checkAuthority = () => requireValue(catalog.lock === authority.release, 'PortalHostAuthorityChanged', 'scope');
    checkAuthority();
    return { execution: deepFreeze({ scope, intent, preparation }), checkAuthority };
}
function validatePreparedPortalIntent(execution) {
    const { scope, intent, preparation } = execution;
    validateIntent(intent);
    checkIdentity(scope.identity);
    requireValue(matchesMcpEndpoint(scope.identity)
        && scope.applicationId === validateIntent(intent) && scope.operation === portalIntentOperation(intent)
        && scope.intentHash === portalApprovedIntentHash(intent) && preparation.connectionHash === portalConnectionHash(connectionOf(scope.identity))
        && preparation.requestHash === portalRequestHash(preparation.request) && preparation.request.arguments.applicationId === scope.applicationId, 'PortalPreparedIntentBindingMismatch', 'execution');
}
export async function prepareApprovedPortalIntent(host, input, signal) {
    validateIntent(input.intent);
    return (await buildPortalExecution(host, input, signal)).execution;
}
export async function claimApprovedPortalIntent(host, execution, signal) {
    const fixed = deepFreeze(structuredClone(execution));
    validatePreparedPortalIntent(fixed);
    signal?.throwIfAborted();
    const claim = deepFreeze(structuredClone(await host.claimAuthorizedWrite(fixed.scope, fixed.preparation, signal)));
    requireValue(claim.scopeHash === portalExecutionScopeHash(fixed.scope), 'PortalHostClaimScopeMismatch', 'claim');
    observeUnknownPortalWrite(fixed.preparation, claim);
    return claim;
}
export function acceptPortalIntentWrite(execution, claim, response) {
    const fixed = deepFreeze(structuredClone(execution));
    validateIntent(fixed.intent);
    checkIdentity(fixed.scope.identity);
    requireValue(matchesMcpEndpoint(fixed.scope.identity) && fixed.scope.applicationId === validateIntent(fixed.intent)
        && fixed.scope.operation === portalIntentOperation(fixed.intent)
        && fixed.scope.intentHash === portalApprovedIntentHash(fixed.intent)
        && fixed.preparation.connectionHash === portalConnectionHash(connectionOf(fixed.scope.identity))
        && fixed.preparation.requestHash === portalRequestHash(fixed.preparation.request)
        && fixed.preparation.request.arguments.applicationId === fixed.scope.applicationId
        && claim.scopeHash === portalExecutionScopeHash(fixed.scope), 'PortalHostReceiptScopeMismatch', 'receipt');
    const unknown = observeUnknownPortalWrite(fixed.preparation, claim);
    if (response === null)
        return deepFreeze({ writeObservation: null, outcome: unknown });
    const writeObservation = deepFreeze({ ...claim, scopeHash: claim.scopeHash, response: structuredClone(response) });
    requireValue(writeObservation.scopeHash === claim.scopeHash, 'PortalHostReceiptScopeMismatch', 'receipt');
    return deepFreeze({ writeObservation, outcome: observePortalWrite(fixed.preparation, claim, writeObservation) });
}
async function executePortalIntent(host, input, signal) {
    const { execution, checkAuthority } = await buildPortalExecution(host, input, signal);
    const { scope, preparation } = execution;
    const claim = await claimApprovedPortalIntent(host, execution, signal);
    const unknown = observeUnknownPortalWrite(preparation, claim);
    let writeObservation = null;
    try {
        signal?.throwIfAborted();
        checkAuthority();
        const observation = writeObservation = deepFreeze(structuredClone(await host.dispatchClaimedWrite(scope, preparation, claim, signal)));
        checkAuthority();
        requireValue(observation.scopeHash === claim.scopeHash, 'PortalHostReceiptScopeMismatch', 'receipt');
        return deepFreeze({ ...execution, writeObservation, outcome: observePortalWrite(preparation, claim, observation) });
    }
    catch {
        return deepFreeze({ ...execution, writeObservation, outcome: unknown });
    }
}
export async function readBackUnknownPortalWrite(host, scope, preparation, unknown, signal) {
    const fixed = deepFreeze(structuredClone({ scope, preparation, unknown }));
    checkIdentity(fixed.scope.identity);
    requireValue(matchesMcpEndpoint(fixed.scope.identity)
        && fixed.scope.applicationId === fixed.preparation.request.arguments.applicationId
        && fixed.scope.operation === (fixed.preparation.request.tool === 'appbuilder_portal_create' ? 'Initialize' : fixed.preparation.request.arguments.section)
        && fixed.preparation.connectionHash === portalConnectionHash(connectionOf(fixed.scope.identity))
        && fixed.unknown.status === 'Unknown' && fixed.unknown.applicationId === fixed.scope.applicationId, 'PortalUnknownReadbackMismatch', 'scope');
    observeUnknownPortalWrite(fixed.preparation, fixed.unknown);
    signal?.throwIfAborted();
    await host.authorizeUnknownReadback(fixed.scope, fixed.preparation, fixed.unknown, signal);
    return readPortalWriteProjection(host, fixed.scope, fixed.preparation, fixed.unknown, signal);
}
export async function verifySavedPortalSection(host, execution, outcome, signal) {
    const { scope, preparation } = execution;
    signal?.throwIfAborted();
    await host.authorizePreparation(scope, signal);
    return readPortalWriteProjection(host, scope, preparation, outcome, signal);
}
async function readPortalWriteProjection(host, scope, preparation, outcome, signal) {
    const { applicationId } = scope;
    const summary = await readScoped(host, scope, portalSummaryRead(applicationId), signal);
    const request = preparation.request;
    const args = request.tool === 'appbuilder_portal_section_write' ? request.arguments : undefined;
    if (args)
        requireValue(observePortalSummary(connectionOf(scope.identity), applicationId, summary).ID === args.portalId, 'PortalSectionTargetChanged', 'portalId');
    const readRequest = args && (args.section === 'Info' ? portalInfoRead(applicationId) : portalSectionRead(applicationId, args.section));
    const section = readRequest && await readScoped(host, scope, readRequest, signal);
    return comparePortalWriteReadback(preparation, outcome, { summary, ...(section ? { section } : {}) });
}
export function portalApprovedIntentHash(value) {
    validateIntent(value);
    return hashJson(value);
}
function nativeGrantIntent(app, input, baseline) {
    const scope = fixedAppEngineScope(app), grant = deepFreeze(structuredClone(input));
    validateNativePortalGrantMutation(grant);
    const { appId, applicationId, identity } = scope, { portalId } = grant;
    const approved = deepFreeze(structuredClone(baseline));
    return { identity, intent: { kind: 'NativeGrant', appId, applicationId, portalId, grant, approved } };
}
export function appPortalGrantApprovalHash(app, input, approved) {
    return hashJson(nativeGrantIntent(app, input, approved).intent);
}
export async function executeApprovedAppPortalGrantMutation(host, app, input, approval, signal) {
    const result = await executePortalIntent(host, { ...approval, ...nativeGrantIntent(app, input, approval.approved) }, signal);
    const outcome = result.outcome.status === 'Saved' ? { ...result.outcome, status: 'SectionAcknowledged' } : result.outcome;
    return deepFreeze({ ...result, outcome });
}
export async function executeApprovedAppPortalGrantReduction(host, app, input, approval, signal) {
    const { applicationId, identity } = fixedAppEngineScope(app);
    exact(input, ['operation', 'portalId', 'grantId', 'listId', 'groupId', 'operationBits'], [], 'grant');
    const { operation, portalId, operationBits } = input;
    requireValue(operation === 'ReduceExistingOperationBits', 'AppPortalDirectGrantOperationUnavailable', 'operation');
    const id = int64(input.grantId, 'grantId'), listId = int64(input.listId, 'listId'), groupId = int64(input.groupId, 'groupId');
    requireValue(Number.isInteger(operationBits) && operationBits > 0 && operationBits <= portalListOperationBits
        && (operationBits & ~portalListOperationBits) === 0, 'InvalidAppPortalGrantOperationBits', 'operationBits');
    const { approved, approvalRef, catalog, allowedScopes } = approval;
    const result = await executeApprovedPortalIntent(host, { identity, approvalRef, catalog, allowedScopes,
        intent: { kind: 'Section', applicationId, portalId, approved,
            patch: { section: 'Permissions', id, listId, groupId, changes: { Perm: operationBits } } } }, signal);
    const outcome = result.outcome.status === 'Saved' ? { ...result.outcome, status: 'SectionAcknowledged' } : result.outcome;
    return deepFreeze({ ...result, outcome });
}
