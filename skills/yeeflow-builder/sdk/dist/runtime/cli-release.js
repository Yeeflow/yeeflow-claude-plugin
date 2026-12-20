import { formAuthoring } from './form-compose.js';
import { product } from '../contracts/product-profile.js';
import { logicalTool } from '../contracts/tool-names.js';
import { isNativeHost } from '../contracts/native-host.js';
import { readFile, lstat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { object, requireValue, deepFreeze, exact, text, sha256, SDK_VERSION, PROTOCOL_VERSION } from '../contracts/index.js';
import { canonicalReleaseJson, resourceDigest } from './resource-release.js';
import { LocalResourceCatalog } from './resource-catalog.js';
import { createResourceSnapshot } from './resource-snapshot.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { builderDesignPlanCapabilities } from './builder-design-plan-host.js';
import { verifyPublishedObjectRoutes } from './object-routes-release.js';
const verifiedReleases = new WeakMap();
const verifiedPackageRoots = new WeakMap();
const currentCatalogs = new WeakMap();
const publishedObjectRoutes = new WeakMap();
export function cliObjectPlanPublication(release) {
    if (!release?.commands.includes('plan create'))
        return;
    const routes = publishedObjectRoutes.get(release), manifestHash = verifiedReleases.get(release);
    requireValue(routes && manifestHash, 'ObjectPlanPublicationRequired', 'objectRoutes');
    return { routes, manifestHash };
}
/** Root belongs to the verified publication and is never accepted from serialized business input. */
export function cliReleaseRoot(release) {
    const root = verifiedPackageRoots.get(release);
    requireValue(root, 'VerifiedPluginPublicationRequired', 'release');
    return root;
}
export function selectAppEnvironment(configuration, environment) {
    requireValue(['uat', 'production'].includes(environment), 'AppPublicationConfigurationMismatch', 'environment');
    const root = exact(configuration, ['formatVersion', 'environments'], [], 'appEnvironment');
    requireValue(root.formatVersion === 'T18-AppEnvironment-1.0', 'AppPublicationConfigurationMismatch', 'formatVersion');
    const environments = exact(root.environments, [], ['uat', 'production'], 'environments');
    for (const value of Object.values(environments)) {
        const parameters = exact(value, ['appId'], [], 'parameters');
        requireValue(typeof parameters.appId === 'number' && Number.isInteger(parameters.appId) && parameters.appId > 0 && parameters.appId <= 999, 'AppPublicationConfigurationMismatch', 'appId');
    }
    return environments[environment] === undefined ? undefined : deepFreeze(structuredClone(environments[environment]));
}
export function captureAppPluginPublication(release) {
    const manifestHash = verifiedReleases.get(release);
    requireValue(manifestHash && release.appEnvironment, 'AppPublicationRequired', 'verifiedPluginRelease/appEnvironment');
    text(release.pluginVersion, 'pluginVersion');
    return deepFreeze({ kind: 'AppPluginPublication', formatVersion: '1.0', environment: release.environment, endpoint: release.endpoint,
        host: release.host, pluginVersion: release.pluginVersion, sdkVersion: release.sdkVersion, protocolVersion: release.protocolVersion,
        manifestHash, configurationHash: release.appEnvironment.sourceHash, parameters: structuredClone(release.appEnvironment.parameters) });
}
export async function loadCliRelease(packageRoot) {
    const metadata = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8'));
    if (metadata.sharedBuilderRelease !== true)
        return undefined;
    const bytes = await readFile(join(packageRoot, 'release.manifest.json'), 'utf8');
    const lock = JSON.parse(await readFile(join(packageRoot, 'release.lock.json'), 'utf8'));
    requireValue(lock.formatVersion === 'plugin-release-1.0' && resourceDigest(bytes) === lock.manifestSha256, 'ReleaseManifestMismatch', 'release');
    const manifest = JSON.parse(bytes);
    requireValue(manifest.formatVersion === 'plugin-release-1.0' && manifest.sdkVersion === SDK_VERSION
        && manifest.protocolVersion === PROTOCOL_VERSION && isNativeHost(manifest.host)
        && (manifest.product === undefined ? 'yeeflow' : manifest.product) === product.id && manifest.connector === product.connector, 'ReleaseVersionMismatch', 'release');
    requireValue(['production', 'uat'].includes(manifest.environment)
        && manifest.endpoint === product.endpoints[manifest.environment], 'ReleaseEnvironmentMismatch', 'release');
    requireValue(Array.isArray(manifest.commands) && Array.isArray(manifest.contractHashes), 'InvalidReleasePolicy', 'release');
    requireValue(metadata.version === manifest.sdkVersion && canonicalReleaseJson(manifest) === bytes, 'ReleaseVersionMismatch', 'release');
    if (manifest.appEnvironment !== undefined) {
        const declaration = exact(manifest.appEnvironment, ['sourcePath', 'sourceHash', 'parameters'], [], 'appEnvironment');
        requireValue(declaration.sourcePath === 'config/app-environment.json', 'AppPublicationConfigurationMismatch', 'sourcePath');
        const configuration = await readFile(join(packageRoot, declaration.sourcePath), 'utf8');
        const parameters = selectAppEnvironment(JSON.parse(configuration), manifest.environment);
        requireValue(resourceDigest(configuration) === declaration.sourceHash && parameters
            && canonicalReleaseJson(parameters) === canonicalReleaseJson(declaration.parameters), 'AppPublicationConfigurationMismatch', 'parameters/sourceHash');
    }
    const release = deepFreeze(manifest);
    const resources = release.components?.resources;
    requireValue(resources && !Object.hasOwn(resources, 'catalogBundles') && Array.isArray(resources.bundles), 'CurrentResourcePublicationRequired', 'resources');
    const catalog = new LocalResourceCatalog(currentResourceSource(release, resolve(packageRoot)));
    const authority = await openCurrentResourceAuthority(catalog);
    const inventory = authority.manifest.sourceInventory;
    const current = resources.current;
    requireValue(inventory.files === current.files && inventory.agents === current.agents
        && authority.manifest.source.selectedContentSha256 === current.selectedContentSha256, 'CurrentResourcePublicationMismatch', 'resources');
    const agentTypes = new Set(authority.manifest.agents.map(agent => agent.agentType));
    const currentLock = canonicalReleaseJson(authority.release);
    for (const bundle of resources.bundles) {
        requireValue(agentTypes.delete(bundle.agentType) && /^[A-Za-z][A-Za-z0-9_-]*$/.test(bundle.agentType)
            && canonicalReleaseJson(bundle.release) === currentLock
            && bundle.profile.relativePath === `host-profiles/${release.host}/current/${bundle.agentType}.md`
            && Number.isSafeInteger(bundle.profile.length) && bundle.profile.length > 0, 'CurrentResourceProfileMismatch', 'resources');
        sha256(bundle.profile.contentHash, bundle.profile.relativePath);
    }
    requireValue(agentTypes.size === 0, 'CurrentResourceProfileMismatch', 'resources');
    const routes = await verifyPublishedObjectRoutes(packageRoot, release.components.objectRoutes, release.environment, current.release.resourceVersion);
    if (routes)
        publishedObjectRoutes.set(release, deepFreeze(routes));
    currentCatalogs.set(release, catalog);
    verifiedReleases.set(release, resourceDigest(bytes));
    verifiedPackageRoots.set(release, resolve(packageRoot));
    return release;
}
function currentResourceSource(release, root) {
    const current = release.components?.resources?.current;
    requireValue(current?.source === 'resources', 'CurrentResourcePublicationRequired', 'resources');
    requireValue(/^(?:uat|production)-[a-f0-9]{64}$/.test(current.release?.resourceVersion), 'ReleaseVersionMismatch', 'resources');
    requireValue(current.release.resourceVersion.startsWith(release.environment + '-')
        && (release.environment !== 'production' || release.components.resources.productionBinding === true), 'ReleaseEnvironmentMismatch', 'resources');
    return { releaseDirectory: join(root, 'resources', current.release.resourceVersion), lock: current.release };
}
/** Select only the complete publication in this installed, verified package. */
export function currentCliResourceSource(release) { return currentResourceSource(release, cliReleaseRoot(release)); }
export function currentCliResourceCatalog(release) {
    const catalog = currentCatalogs.get(release);
    requireValue(catalog, 'VerifiedPluginPublicationRequired', 'release');
    return catalog;
}
export async function currentCliResourceSnapshot(release, agentType, signal) {
    const catalog = currentCliResourceCatalog(release), profileRoot = cliReleaseRoot(release);
    const { releaseDirectory } = currentCliResourceSource(release);
    const bundle = release.components.resources.bundles.find(entry => entry.agentType === agentType);
    requireValue(bundle, 'CurrentResourceProfileMismatch', agentType);
    const { ref } = await createResourceSnapshot(catalog, agentType, { root: profileRoot, relativePath: bundle.profile.relativePath }, signal);
    requireValue(canonicalReleaseJson(ref.profile) === canonicalReleaseJson(bundle.profile), 'CurrentResourceProfileMismatch', agentType);
    return { ref, releaseDirectory, profileRoot };
}
/** Restore, handoff and response handling keep the same execution snapshot. */
export function isNewResourcePreparation(command) {
    if (['resources', 'resources snapshot-create', 'list write prepare', 'list write claim', 'service-portal host-prepare', 'service-portal host-claim'].includes(command))
        return true;
    const [domain, action] = command.split(' ');
    if (domain === 'builder')
        return action === 'profile' || action === 'validate-custom-code' || action === 'control-styles';
    if (/^(?:store-)?prepare(?:-|$)/.test(action ?? '') || action === 'bind-reads' || action === 'baseline-prepare')
        return true;
    return ['run init', 'list init', 'list attach-defaults', 'list initialize-children', 'list fields', 'list form',
        'workflow store-lifecycle-initialize', 'workflow initialize-definition', 'workflow validate-formula', 'workflow compile-expression'].includes(command);
}
function resourceSources(input) {
    const found = [];
    // Baseline/read evidence and previously prepared requests are not resource selections.
    for (const [name, value] of Object.entries(input))
        if (name.endsWith('Source') && value && typeof value === 'object') {
            const source = value;
            if (source.releaseDirectory !== undefined && source.lock !== undefined)
                found.push({ releaseDirectory: source.releaseDirectory, lock: source.lock });
        }
    const snapshots = input.snapshots ?? (input.snapshot ? [input.snapshot] : []);
    if (Array.isArray(snapshots))
        for (const value of snapshots) {
            const source = value;
            if (source?.ref?.release)
                found.push({ ...(source.releaseDirectory ? { releaseDirectory: source.releaseDirectory } : {}), lock: source.ref.release });
        }
    return found;
}
/** Resource freshness belongs to new preparation, not reads of one immutable execution. */
export async function verifyCliPreparationResources(release, command, input, projectRoot, signal) {
    if (!isNewResourcePreparation(command))
        return;
    const sources = resourceSources(input);
    let catalog;
    if (release) {
        catalog = currentCliResourceCatalog(release);
        const current = release.components.resources.current;
        for (const source of sources)
            requireValue(canonicalReleaseJson(source.lock) === canonicalReleaseJson(current.release), 'ResourcePublicationOutOfDate', 'new preparation');
        await openCurrentResourceAuthority(catalog, signal);
    }
    const resourceRoot = join(projectRoot, 'resources');
    try {
        requireValue((await lstat(resourceRoot)).isDirectory(), 'InvalidResourceSourceRoot', 'resources');
    }
    catch (error) {
        if (error.code === 'ENOENT')
            return;
        throw error;
    }
    // A workspace with the Builder resource root has stronger byte/inventory checks.
    // Installed plugins without that source root are bound to the verified release revision.
    if (catalog)
        await catalog.verifyCurrentSource(resourceRoot, signal);
    else
        for (const source of sources) {
            requireValue(source.releaseDirectory, 'ResourceReleaseDirectoryRequired', 'resources');
            await new LocalResourceCatalog({ releaseDirectory: source.releaseDirectory, lock: source.lock }).verifyCurrentSource(resourceRoot, signal);
        }
}
/** Check every known connection boundary before logging, touching a Run, or returning a handoff. */
export function assertCliRelease(release, command, input) {
    if (release.product !== undefined) {
        requireValue(release.product === product.id && release.connector === product.connector
            && release.endpoint === product.endpoints[release.environment], 'ReleaseConnectionMismatch', 'product');
    }
    requireValue(release.commands.includes(command), 'ReleaseCapabilityUnavailable', 'command');
    const connections = [input.identity, ...Object.entries(input).filter(([key]) => key.endsWith('Connection')).map(([, value]) => value)];
    const host = input.host === undefined ? undefined : object(input.host, 'host');
    if (host) {
        requireValue(host.connector === release.connector && host.pluginIdentity === product.plugins[release.host], 'ReleaseConnectionMismatch', 'host');
        connections.push(host.connection);
    }
    requireValue(input.environment === undefined || input.environment === release.environment, 'ReleaseEnvironmentMismatch', 'input');
    for (const value of connections)
        if (value !== undefined) {
            const connection = object(value, 'connection');
            requireValue(connection.environment === release.environment && connection.endpoint === release.endpoint
                && connection.host === release.host && typeof connection.connectionIdentity === 'string' && connection.connectionIdentity.length > 0, 'ReleaseConnectionMismatch', 'connection');
        }
    for (const value of [host?.binding, input.fixedRequest === undefined ? undefined : object(input.fixedRequest, 'fixedRequest').binding])
        if (value !== undefined) {
            const binding = object(value, 'binding');
            requireValue(binding.environment === release.environment && binding.host === release.host
                && release.contractHashes.includes(String(binding.contractHash)), 'ReleaseContractMismatch', 'binding');
        }
    for (const key of ['snapshot', 'snapshots'])
        if (input[key] !== undefined) {
            const values = key === 'snapshots' ? input[key] : [input[key]];
            requireValue(Array.isArray(values), 'InvalidReleaseSnapshot', key);
            for (const value of values) {
                const ref = object(object(value, key).ref, 'ref');
                const resource = object(ref.release, 'release');
                const publication = release.components.resources;
                requireValue((release.environment === 'uat' || publication.productionBinding === true) && String(resource.resourceVersion).startsWith(release.environment + '-'), 'ReleaseEnvironmentMismatch', key);
                requireValue(canonicalReleaseJson(publication.current.release) === canonicalReleaseJson(resource)
                    && publication.bundles.some(bundle => bundle.agentType === ref.agentType
                        && canonicalReleaseJson(bundle.profile) === canonicalReleaseJson(ref.profile)), 'ReleaseSnapshotMismatch', key);
            }
        }
}
export function cliReleaseStatus(release, designPlanTransport, availableHostTools) {
    if (!release)
        return { status: 'Unsupported', error: { code: 'UnboundDevelopmentPackage' },
            builderPlanning: builderDesignPlanCapabilities(designPlanTransport) };
    const customServiceRoute = publishedObjectRoutes.get(release)?.routes.find(route => route.object === 'Custom Service');
    const permissionRoute = publishedObjectRoutes.get(release)?.routes.find(route => route.object === 'Component permissions')?.operations.update;
    const available = availableHostTools && new Set(availableHostTools.map(logicalTool));
    const planning = cliObjectPlanPublication(release);
    const permissionTools = permissionRoute?.requiredHostTools;
    const designerTools = ['form_get_actions', 'form_upsert_action'];
    const formDefinitionSave = release.hostActions?.find(action => action.id === 'Form/Update');
    const canCompose = release.commands.includes(formAuthoring.command);
    const formActionAuthoring = {
        compose: canCompose ? formAuthoring : null,
        designerProfile: 'ListFormAgent',
        requiresBuilderFormContext: !canCompose,
        designerTools,
        submitConfirmation: formDefinitionSave?.path.prepare.includes('form prepare-update') && release.commands.includes('form prepare-update')
            ? { command: 'form prepare-update', input: 'formUpdateInput.submitConfirmation', fields: ['actionId', 'question'],
                listType: 1, requiresBuilderFormContext: false, requiresUnboundOnSubmit: true } : null,
        registeredSdkCommands: [...designerTools, formAuthoring.command].filter(name => release.commands.includes(name)),
        hostToolInventory: available ? 'Reported' : 'NotProvided',
        ...(available ? { missingHostTools: designerTools.filter(name => !available.has(name)) } : {}),
        definitionSave: formDefinitionSave ? { actionId: formDefinitionSave.id, toolName: formDefinitionSave.toolName,
            prepareCommands: formDefinitionSave.path.prepare } : null,
        recordSubmissionVerified: false,
    };
    const directMcpOperations = Object.fromEntries([
        ['publicFormShareLink', 'public_form_manage', ['Get', 'CreateLink']],
        ['applicationGroupMemberImport', 'data_import', ['Template', 'Preview', 'Submit']],
        ['applicationGroupMembers', 'appbuilder_group_members_manage', ['Query', 'Add', 'Remove', 'Update']],
        ['servicePortalUsers', 'service_portal_users_manage', ['Create', 'Update', 'Invite', 'SendInvitation', 'DeleteBatch']],
        ['scheduledWorkflowManagement', 'appbuilder_workflow_manage', ['GetStatus', 'Enable', 'Disable']],
        ['approvalWorkflowManagement', 'appbuilder_workflow_manage', ['ExportTemplate', 'GetStatus', 'Enable', 'Disable']],
        ['workflowApplications', 'workflow_applications_list', ['List']],
        ['workflowDelegationQuery', 'workflow_delegations_query', ['List', 'Get']],
        ['workflowDelegationManagement', 'workflow_delegations_manage', ['Create', 'Update', 'Delete', 'Enable', 'Disable']],
        ['workflowTaskQuery', 'workflow_tasks_query', ['List', 'Get', 'Claimable', 'Active']],
        ['workflowTaskManagement', 'workflow_tasks_manage', ['Claim', 'CancelClaim', 'Recall', 'Transfer', 'AdminTransfer', 'Endorse', 'Remind']],
        ['workflowMyRequests', 'workflow_my_requests_list', ['List']],
        ['workflowMyRequestManagement', 'workflow_my_requests_manage', ['Withdraw', 'Cancel']],
        ['workflowDraftQuery', 'workflow_drafts_query', ['List', 'Get', 'Fields']],
        ['workflowDraftManagement', 'workflow_drafts_manage', ['Create', 'Update', 'Delete', 'Submit']],
    ].map(([operation, toolName, actions]) => [operation, {
            toolName, actions, ...(operation === 'applicationGroupMemberImport' ? { targetType: 'ApplicationGroupMembers' } : {}),
            ...(available ? { toolAvailable: available.has(toolName) } : {}),
        }]));
    const customServiceOperations = {};
    for (const [operation, { requiredHostTools, hostDependency }] of Object.entries(customServiceRoute?.operations ?? {})) {
        if (requiredHostTools)
            customServiceOperations[operation] = { requiredHostTools,
                ...(available ? { missingHostTools: requiredHostTools.filter(name => !available.has(name)) } : {}) };
        else if (hostDependency)
            customServiceOperations[operation] = { hostDependency };
    }
    return { status: 'Ready', release,
        ...(release.formatVersion === 'plugin-release-1.0' ? { formActionAuthoring, directMcpOperations } : {}),
        ...(Object.keys(customServiceOperations).length ? { customService: { operations: customServiceOperations } } : {}),
        ...(permissionTools && planning ? { componentPermissions: { authorizationSource: 'ApprovedObjectPlan',
                requiredHostTools: permissionTools,
                ...(available ? { missingHostTools: permissionTools.filter(name => !available.has(name)) } : {}) } }
            : permissionRoute ? { componentPermissions: { hostDependency: permissionRoute.hostDependency ?? 'Approved object-plan publication' } } : {}),
        ...(planning ? { objectPlanning: { approval: ['reviewed', 'direct'],
                commands: ['plan create', 'plan show', 'plan approve', 'plan start', 'plan next', 'plan prepare', 'plan prepare-list-next'].filter(command => release.commands.includes(command)) } } : {}),
        ...(verifiedReleases.has(release) ? { builderPlanning: builderDesignPlanCapabilities(designPlanTransport) } : {}) };
}
