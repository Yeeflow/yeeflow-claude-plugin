import { isBuilderWhitespace } from '../../../contracts/text.js';
const masks = { approvalForms: 57, dataLists: 15, documentLibraries: 15, formReports: 8, dataReports: 8, aiAgents: 1 };
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonempty = (v) => typeof v === 'string' && !isBuilderWhitespace(v);
function assertAccess(v, message) { if (!v)
    throw new Error(message); }
/** Legacy ordinary-JSON compatibility entry; complete Raw/typed Source consumers use the Native Access APIs. */
export function initializeAkAgentAccessAppResources(input) {
    const settings = structuredClone(input), data = settings.Data;
    assertAccess(object(data), 'Access App Resources requires Settings.Data for the selected application.');
    const appId = typeof data.AppID === 'string' && /^-?\d+$/.test(data.AppID) ? Number(data.AppID) : data.AppID;
    assertAccess(nonempty(data.WorkspaceID) && typeof appId === 'number' && Number.isInteger(appId) && appId >= 0 && appId <= 2147483647 && nonempty(data.ListSetID), 'Access App Resources requires non-empty Data.WorkspaceID/ListSetID and a non-negative AppID.');
    assertAccess(data.Value == null || data.Value === data.ListSetID, "Access App Resources Data.Value must equal the selected application's ListSetID.");
    data.Value = data.ListSetID;
    assertAccess(settings.Inputs == null || Array.isArray(settings.Inputs) && settings.Inputs.length === 0, 'Access App Resources has no input parameters; use Inputs: [].');
    const resources = Object.hasOwn(settings, 'resources') ? settings.resources : {};
    assertAccess(object(resources), 'Access App Resources resources must be an object.');
    assertAccess(Object.keys(resources).every(key => Object.hasOwn(masks, key)), 'Access App Resources contains an unsupported resource category.');
    const checkMask = (key, value) => {
        assertAccess(object(value) && typeof value.permissions === 'number' && Number.isInteger(value.permissions), `Access App Resources ${key} permissions must be an integer.`);
        const permissions = value.permissions;
        assertAccess(permissions >= 0 && permissions <= 2147483647 && (permissions & ~masks[key]) === 0, `Access App Resources ${key} has unsupported permissions ${permissions}; allowed mask is ${masks[key]}.`);
    };
    for (const key of Object.keys(masks)) {
        const config = resources[key];
        if (config == null) {
            resources[key] = null;
            continue;
        }
        assertAccess(object(config), `Access App Resources ${key} must be an object.`);
        assertAccess(!Object.hasOwn(config, 'permissions'), `Access App Resources ${key}.permissions must be inside all or items.`);
        if (config.all != null)
            checkMask(key, config.all);
        const items = config.items;
        assertAccess(items == null || Array.isArray(items), `Access App Resources ${key}.items must be an array.`);
        const ids = new Set();
        for (const item of items ?? []) {
            assertAccess(object(item) && nonempty(item.id) && !ids.has(String(item.id)), `Access App Resources ${key}.items requires non-empty, unique resource IDs.`);
            ids.add(String(item.id));
            checkMask(key, item);
        }
        const all = object(config.all) ? config.all : undefined, preserveAll = all && Object.keys(all).some(k => k !== 'permissions');
        if (all && Number(all.permissions) > 0) {
            assertAccess(!Array.isArray(items) || items.length === 0, `Access App Resources ${key} must select either all or items, not both.`);
            delete config.items;
        }
        else if (Array.isArray(items) && items.length > 0) {
            if (!preserveAll)
                delete config.all;
        }
        else if (!Object.keys(config).some(k => !['all', 'items'].includes(k)) && !preserveAll) {
            resources[key] = null;
            continue;
        }
        if (config.all === null)
            delete config.all;
        if (config.items === null)
            delete config.items;
    }
    settings.resources = resources;
    return settings;
}
export function akAgentAccessAppResourcesIssues(settings) {
    try {
        initializeAkAgentAccessAppResources(settings);
        return [];
    }
    catch (e) {
        return [e instanceof Error ? e.message : String(e)];
    }
}
