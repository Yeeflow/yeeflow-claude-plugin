import { product } from '../contracts/product-profile.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { nativeJsonNodeDeepEquals, preparePortalSettings, verifyPortalBasicPatch } from '../core/index.js';
import { isMcpPermissionDenied, parseMcpBody } from '../adapters/index.js';
import { contentHash } from './content-hash.js';
import { checkConnection } from './step-record.js';
import { portalMenuWarnings, validateDefaultGroup, comparePortalSectionRows, portalResourceTarget, validateNativePortalGrantMutation, prepareNativePortalGrantArguments, preparePortalSectionArguments } from './portal-section-rules.js';
const infoFields = ['Name', 'Domain', 'Description', 'Type', 'IconUrl', 'LogoUrl', 'Settings', 'Flag', 'Status', 'DefaultGroupId'];
const sameDomain = (left, right) => left.toLowerCase() === right.toLowerCase();
const matchesCreatedDomain = (savedDomain, requestedPrefix) => sameDomain(savedDomain, requestedPrefix) || sameDomain(savedDomain, `${requestedPrefix}.eportal.${product.id}.cn`);
const json = (value) => { assertJson(value); return value; };
const nonblank = (value) => typeof value === 'string' && value.trim().length > 0;
const nullableText = (value) => value === null || typeof value === 'string';
const int32 = (value) => typeof value === 'number' && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
function portalIdentity(value) {
    requireValue(typeof value === 'number' && Number.isSafeInteger(value) && value > 0, 'InvalidPortalId', 'portalId');
}
export function portalSummaryRead(applicationId) {
    return deepFreeze({ tool: 'appbuilder_portal_summary_get', arguments: { applicationId: int64(applicationId) } });
}
export function portalInfoRead(applicationId) {
    return deepFreeze({ tool: 'appbuilder_portal_section_get', arguments: { applicationId: int64(applicationId), section: 'Info' } });
}
export function portalSectionRead(applicationId, section) {
    requireValue(['Groups', 'Resources', 'Permissions', 'LoginAuths'].includes(section), 'UnsupportedPortalSection', 'section');
    return deepFreeze({ tool: 'appbuilder_portal_section_get', arguments: { applicationId: int64(applicationId), section } });
}
export function portalDashboardRead(applicationId, componentId) {
    return deepFreeze({ tool: 'appbuilder_component_get', arguments: { applicationId: int64(applicationId), componentType: 'Dashboard', componentId: int64(componentId) } });
}
export function portalGrantListRead(applicationId, listId) {
    return deepFreeze({ tool: 'appbuilder_list_metadata_get', arguments: { applicationId: int64(applicationId), listId: int64(listId) } });
}
export function portalDomainCheck(applicationId, domain, portalId) {
    if (portalId !== 0)
        portalIdentity(portalId);
    requireValue(typeof domain === 'string' && /^[A-Za-z0-9][A-Za-z0-9-]{2,10}[A-Za-z0-9](?![\s\S])/.test(domain), 'InvalidPortalPlatformDomain', 'domain');
    return deepFreeze({ tool: 'appbuilder_portal_domain_check', arguments: { applicationId: int64(applicationId), domain, portalId } });
}
export function portalRequestHash(request) {
    return contentHash(json(request));
}
export function portalConnectionHash(connection) {
    checkConnection(connection);
    return contentHash(json(connection));
}
function parsePortalBody(response) {
    const body = parseMcpBody(response);
    const raw = response.content?.find(part => part.type === 'text')?.text;
    if (raw !== undefined) {
        requireValue(nativeJsonNodeDeepEquals(new NativeJsonElement(raw), new NativeJsonElement(JSON.stringify(body))), 'PortalMcpContentPrecisionLoss', 'content');
    }
    return object(body, 'response');
}
function read(connectionHash, request, observation) {
    requireValue(observation.connectionHash === connectionHash && observation.requestHash === portalRequestHash(request), 'PortalReadBindingMismatch', request.tool);
    requireValue(!isMcpPermissionDenied(observation.response), 'PermissionDenied', request.tool);
    return parsePortalBody(observation.response);
}
function requireDomainCheck(connectionHash, applicationId, domain, portalId, observation) {
    const result = read(connectionHash, portalDomainCheck(applicationId, domain, portalId), observation);
    requireValue(result.Valid === true && result.ValidForCreation === (portalId === 0) && result.PortalId === portalId
        && typeof result.Domain === 'string' && sameDomain(result.Domain, domain), 'PortalDomainCheckNotConfirmed', 'domain');
}
function decodeSummary(value) {
    const result = exact(value, ['ID', 'Name', 'Domain', 'Url', 'Type', 'Status'], [], 'Portal');
    const { ID, Name, Domain, Url, Type, Status } = result;
    portalIdentity(ID);
    requireValue(nonblank(Name) && nonblank(Domain) && nullableText(Url) && int32(Type) && int32(Status), 'InvalidPortalSummary', 'Portal');
    return { ID, Name, Domain, Url, Type, Status };
}
export function observePortalSummary(connection, applicationId, observation) {
    return deepFreeze(decodeSummary(read(portalConnectionHash(connection), portalSummaryRead(applicationId), observation)));
}
function decodeInfo(connectionHash, applicationId, portalId, reads) {
    const summary = decodeSummary(read(connectionHash, portalSummaryRead(applicationId), reads.summary));
    const result = read(connectionHash, portalInfoRead(applicationId), reads.info);
    const sections = ['Groups', 'Resources', 'Permissions', 'LoginAuths'];
    exact(result, ['Info'], sections, 'section');
    requireValue(sections.every(section => result[section] == null), 'UnexpectedPortalSection', 'section');
    const info = exact(result.Info, infoFields, [], 'Info');
    const { Name, Domain, Type, Status } = summary;
    requireValue(summary.ID === portalId && Name === info.Name && Domain === info.Domain
        && Type === info.Type && Status === info.Status, 'PortalInfoTargetChanged', 'Info');
    const { Description, IconUrl, LogoUrl, Flag } = info;
    requireValue(nullableText(Description) && nullableText(IconUrl) && nullableText(LogoUrl)
        && nullableText(info.Settings) && int32(Flag), 'InvalidPortalInfo', 'Info');
    const DefaultGroupId = info.DefaultGroupId === '0' ? '0' : int64(info.DefaultGroupId, 'Info.DefaultGroupId');
    const Settings = info.Settings ?? '{}';
    requireValue(new NativeJsonElement(Settings).valueKind === 'Object', 'PortalSettingsObjectRequired', 'Info.Settings');
    return { Name, Domain, Description, Type, IconUrl, LogoUrl, Settings, Flag, Status, DefaultGroupId };
}
function prepared(connectionHash, request) {
    return deepFreeze({ status: 'OfflineHardValidated', connectionHash, request, requestHash: portalRequestHash(request) });
}
export function validatePortalInitialize(input) {
    exact(input, ['applicationId', 'name', 'domain', 'type'], ['description'], 'initialize');
    requireValue(nonblank(input.name) && (!Object.hasOwn(input, 'description') || typeof input.description === 'string'), 'InvalidPortalInitialize', 'initialize');
    requireValue(input.type === '1' || input.type === '2' || input.type === '3', 'InvalidPortalType', 'initialize.type');
    return int64(input.applicationId);
}
export function preparePortalInitialize(connection, input, domainCheck) {
    const connectionHash = portalConnectionHash(connection);
    const applicationId = validatePortalInitialize(input);
    requireDomainCheck(connectionHash, applicationId, input.domain, 0, domainCheck);
    return prepared(connectionHash, { tool: 'appbuilder_portal_create', arguments: structuredClone(input) });
}
function parseEditableSettings(raw) {
    const parsed = json(JSON.parse(raw));
    requireValue(nativeJsonNodeDeepEquals(new NativeJsonElement(raw), new NativeJsonElement(JSON.stringify(parsed))), 'PortalSettingsPrecisionLoss', 'Info.Settings');
    return object(parsed, 'Info.Settings');
}
export function preparePortalInfoUpdate(connection, input, resources) {
    const connectionHash = portalConnectionHash(connection);
    exact(input, ['applicationId', 'portalId', 'approved', 'latest', 'patch'], ['domainCheck', 'groups'], 'update');
    portalIdentity(input.portalId);
    const approved = decodeInfo(connectionHash, input.applicationId, input.portalId, input.approved);
    const latest = decodeInfo(connectionHash, input.applicationId, input.portalId, input.latest);
    const patch = structuredClone(input.patch);
    exact(patch, [], ['Name', 'Domain', 'Description', 'Settings', 'Status', 'DefaultGroupId'], 'patch');
    if (Object.hasOwn(patch, 'DefaultGroupId')) {
        const id = int64(patch.DefaultGroupId, 'DefaultGroupId');
        requireValue(input.groups, 'PortalGroupReadRequired', 'Groups');
        validateDefaultGroup(readSection(connectionHash, input.applicationId, input.portalId, 'Groups', { summary: input.latest.summary, section: input.groups }), id);
    }
    requireValue(!Object.hasOwn(patch, 'Status') || patch.Status === 0 || patch.Status === 1, 'InvalidPortalStatus', 'patch.Status');
    json(patch);
    const { Settings, ...basic } = patch;
    requireValue(Object.keys(patch).length > 0 && (!Object.hasOwn(basic, 'Name') || nonblank(basic.Name))
        && (!Object.hasOwn(basic, 'Domain') || nonblank(basic.Domain)) && (!Object.hasOwn(basic, 'Description') || nullableText(basic.Description)), 'InvalidPortalInfoPatch', 'patch');
    verifyPortalBasicPatch({ ...approved, Settings: {} }, { ...latest, Settings: {} }, basic);
    if (basic.Domain !== undefined && basic.Domain !== latest.Domain) {
        requireValue(input.domainCheck !== undefined, 'PortalDomainCheckRequired', 'patch.Domain');
        requireDomainCheck(connectionHash, input.applicationId, basic.Domain, input.portalId, input.domainCheck);
    }
    const info = { ...latest, ...basic };
    if (Settings !== undefined) {
        const next = preparePortalSettings({ ...approved, Settings: parseEditableSettings(approved.Settings) }, { ...latest, Settings: parseEditableSettings(latest.Settings) }, Settings, resources);
        const serialized = JSON.stringify(next.Settings);
        if (!nativeJsonNodeDeepEquals(new NativeJsonElement(latest.Settings), new NativeJsonElement(serialized)))
            info.Settings = serialized;
    }
    return prepared(connectionHash, { tool: 'appbuilder_portal_section_write', arguments: { applicationId: input.applicationId, portalId: input.portalId, section: 'Info', input: { Info: info } } });
}
function readSection(connectionHash, applicationId, portalId, section, sources) {
    const summary = decodeSummary(read(connectionHash, portalSummaryRead(applicationId), sources.summary));
    requireValue(summary.ID === portalId, 'PortalSectionTargetChanged', section);
    const result = read(connectionHash, portalSectionRead(applicationId, section), sources.section);
    requireValue(['Info', 'Groups', 'Resources', 'Permissions', 'LoginAuths']
        .every(name => name === section || result[name] == null), 'UnexpectedPortalSectionRead', section);
    return result[section];
}
export function previewPortalMenuAccess(connection, preparation, observe) {
    const args = preparation.request.arguments;
    if (!('section' in args) || args.section !== 'Resources')
        return;
    const menu = args.input.Resources.find(row => row.Type === 'menus' && row.Category === 'portal');
    if (!menu?.Content)
        return;
    const section = (name) => readSection(portalConnectionHash(connection), args.applicationId, args.portalId, name, { summary: observe(portalSummaryRead(args.applicationId)),
        section: observe(portalSectionRead(args.applicationId, name)) });
    try {
        return portalMenuWarnings(menu.Content, section('Groups'), section('Permissions'));
    }
    catch {
        return [{ code: 'PortalMenuAccessUnverified' }];
    }
}
function readDashboardMetadata(connectionHash, applicationId, id, observation) {
    requireValue(observation, 'PortalDashboardMetadataRequired', 'Resources');
    const envelope = read(connectionHash, portalDashboardRead(applicationId, id), observation);
    requireValue(envelope.Status === 0, 'AppPortalDashboardReadFailed', 'dashboard');
    const metadata = object(envelope.Data, 'dashboard/Data');
    requireValue(metadata.ListID === applicationId && metadata.LayoutID === id
        && (metadata.Type === 103 || metadata.Type === '103') && nonblank(metadata.Title), 'AppPortalDashboardScopeMismatch', 'dashboard');
    return metadata;
}
export function preparePortalSectionUpdate(connection, input) {
    const connectionHash = portalConnectionHash(connection);
    exact(input, ['applicationId', 'portalId', 'approved', 'latest', 'patch'], ['list', 'dashboard'], 'update');
    portalIdentity(input.portalId);
    const { applicationId, portalId, patch, approved, latest } = input;
    const target = portalResourceTarget(patch);
    let metadata;
    if (target?.type === 103) {
        metadata = readDashboardMetadata(connectionHash, applicationId, target.id, input.dashboard);
    }
    else if (target) {
        const listId = target.id;
        requireValue(input.list, 'PortalListMetadataRequired', 'Resources');
        const envelope = read(connectionHash, portalGrantListRead(applicationId, listId), input.list);
        requireValue(envelope.Status === 0, 'AppPortalListReadFailed', 'list');
        metadata = object(envelope.Data, 'list/Data');
        requireValue(metadata.ListSetId === applicationId && metadata.ListId === listId && metadata.Type === target.type
            && nullableText(metadata.Title), 'AppPortalListScopeMismatch', 'list');
    }
    const readBoundSection = (sources) => readSection(connectionHash, applicationId, portalId, patch.section, sources);
    return prepared(connectionHash, { tool: 'appbuilder_portal_section_write',
        arguments: preparePortalSectionArguments(applicationId, portalId, patch, readBoundSection(approved), readBoundSection(latest), metadata) });
}
export function prepareNativePortalGrantMutation(connection, target, grant, approved, latest) {
    const connectionHash = portalConnectionHash(connection), { applicationId, appId } = target, { portalId } = grant;
    const { id, type } = validateNativePortalGrantMutation(grant);
    let objectIndex;
    if (type === 103) {
        readDashboardMetadata(connectionHash, applicationId, id, latest.dashboard);
    }
    else {
        requireValue(latest.list, 'PortalListMetadataRequired', 'Resources');
        const envelope = read(connectionHash, portalGrantListRead(applicationId, id), latest.list);
        requireValue(envelope.Status === 0, 'AppPortalListReadFailed', 'list');
        const metadata = object(envelope.Data, 'list/Data');
        requireValue(metadata.ListSetId === applicationId && metadata.AppId === appId && metadata.ListId === id && metadata.Type === type, 'AppPortalListScopeMismatch', 'list');
        objectIndex = metadata.ObjectIndex;
    }
    const readBound = (section, sources) => readSection(connectionHash, applicationId, portalId, section, sources);
    const args = prepareNativePortalGrantArguments(applicationId, grant, {
        objectIndex,
        groups: readBound('Groups', { summary: latest.summary, section: latest.groups }),
        resources: readBound('Resources', { summary: latest.summary, section: latest.resources }),
        approved: readBound('Permissions', approved), latest: readBound('Permissions', latest),
    });
    return prepared(connectionHash, { tool: 'appbuilder_portal_section_write', arguments: args });
}
function actionScope(preparation, action) {
    const { request, requestHash, connectionHash } = preparation;
    sha256(connectionHash, 'connectionHash');
    const actionRef = text(action.actionRef, 'actionRef');
    requireValue(requestHash === portalRequestHash(request) && requestHash === action.requestHash
        && connectionHash === action.connectionHash, 'PortalWriteBindingMismatch', 'action');
    return { applicationId: request.arguments.applicationId, actionRef, connectionHash, requestHash, automaticReadback: false, automaticReplay: false };
}
export function observeUnknownPortalWrite(preparation, action) {
    return deepFreeze({ ...actionScope(preparation, action), status: 'Unknown' });
}
export function observePortalWrite(preparation, action, observation) {
    const { request } = preparation;
    const scope = actionScope(preparation, action);
    requireValue(scope.requestHash === observation.requestHash && scope.connectionHash === observation.connectionHash && scope.actionRef === observation.actionRef, 'PortalWriteBindingMismatch', 'observation');
    if (isMcpPermissionDenied(observation.response))
        return deepFreeze({ ...scope, status: 'PermissionDenied' });
    const unknown = () => observeUnknownPortalWrite(preparation, action);
    try {
        const body = parsePortalBody(observation.response);
        if (request.tool === 'appbuilder_portal_section_write' && body.Status === 'Saved' && body.Section === request.arguments.section
            && body.PortalId === request.arguments.portalId)
            return deepFreeze({ ...scope, status: 'Saved', portalId: request.arguments.portalId, section: request.arguments.section });
        if (request.tool === 'appbuilder_portal_create' && body.Status === 'Created') {
            const portal = decodeSummary(body.Portal);
            if (portal.Name === request.arguments.name && matchesCreatedDomain(portal.Domain, request.arguments.domain)
                && portal.Type === Number(request.arguments.type))
                return deepFreeze({ ...scope, status: 'Created', portal, portalUserListId: null });
        }
    }
    catch {
        return unknown();
    }
    return unknown();
}
export function comparePortalWriteReadback(preparation, outcome, reads) {
    const scope = actionScope(preparation, outcome);
    const { request } = preparation;
    requireValue(outcome.applicationId === scope.applicationId && (outcome.status === 'Unknown'
        || outcome.status === 'Saved' && request.tool === 'appbuilder_portal_section_write'
            && outcome.portalId === request.arguments.portalId && outcome.section === request.arguments.section), 'PortalUnknownReadbackMismatch', 'action');
    if (request.tool === 'appbuilder_portal_create') {
        const portal = decodeSummary(read(scope.connectionHash, portalSummaryRead(scope.applicationId), reads.summary));
        return deepFreeze({ ...scope, status: 'ObservedOnly', portal, matchingNameAndDomain: portal.Name === request.arguments.name
                && matchesCreatedDomain(portal.Domain, request.arguments.domain), matchingType: portal.Type === Number(request.arguments.type), portalUserListId: null });
    }
    const target = request.arguments;
    requireValue(reads.section, 'PortalReadbackSectionRequired', target.section);
    let matched;
    if (target.section === 'Info') {
        const expected = target.input.Info;
        const actual = decodeInfo(scope.connectionHash, scope.applicationId, target.portalId, { summary: reads.summary, info: reads.section });
        matched = infoFields.every(name => name === 'Domain' ? sameDomain(actual.Domain, expected.Domain)
            : name === 'Settings' ? nativeJsonNodeDeepEquals(new NativeJsonElement(actual.Settings), new NativeJsonElement(expected.Settings))
                : actual[name] === expected[name]);
    }
    else {
        matched = comparePortalSectionRows(target, readSection(scope.connectionHash, scope.applicationId, target.portalId, target.section, { summary: reads.summary, section: reads.section }));
    }
    return deepFreeze({ ...scope, status: matched ? 'MatchesVisibleProjection' : 'Mismatch',
        portalId: target.portalId, section: target.section });
}
