import { hasDashboardSourceExtension } from '../contracts/dashboard-page.js';
import { assertJson, canonicalJson, deepFreeze, int64, object, ProtocolError, requireValue, text } from '../contracts/values.js';
import { validateReflectionCarrierShape } from './native-carrier.js';
function carrierJson(value, path) {
    try {
        const parsed = JSON.parse(value);
        assertJson(parsed);
        return parsed;
    }
    catch (error) {
        if (error instanceof ProtocolError)
            throw error;
        throw new ProtocolError('DashboardJsonInvalid', path);
    }
}
function pageJson(value, path) { return object(carrierJson(value, path), path); }
export function requireDashboardCarrierSourceExtension(carrier) {
    requireValue(typeof carrier.Ext2 === 'string', 'DashboardSourceExtensionRequired', 'Ext2');
    const extension = carrierJson(carrier.Ext2, 'Ext2');
    requireValue(typeof extension === 'object' && hasDashboardSourceExtension(extension), 'DashboardSourceExtensionRequired', 'Ext2');
}
/** Read/write drift is projected for validation only. Null strings and Type="103" stay on the wire unchanged. */
export function validateDashboardCarrier(carrier, schema) {
    assertJson(carrier);
    object(carrier, 'carrier');
    int64(carrier.ListID);
    int64(carrier.LayoutID);
    requireValue([103, '103'].includes(carrier.Type) && typeof carrier.Title === 'string' && typeof carrier.IsDefault === 'boolean'
        && typeof carrier.IsItemPerm === 'boolean' && Array.isArray(carrier.LayoutInResources), 'DashboardCarrierInvalid', 'carrier');
    const projection = structuredClone(carrier), ignored = [];
    if (projection.Type === '103') {
        projection.Type = 103;
        ignored.push('/Type');
    }
    for (const k of ['LayoutView', 'Ext1', 'Ext2', 'Ext3', 'Perms'])
        if (projection[k] === null) {
            delete projection[k];
            ignored.push('/' + k);
        }
    validateReflectionCarrierShape(projection, schema, '', 'Dashboard');
    const ids = new Set();
    for (const r of carrier.LayoutInResources) {
        object(r, 'LayoutInResources');
        int64(r.ID);
        requireValue(r.RefId === carrier.LayoutID && !ids.has(r.ID) && typeof r.Resource === 'string', 'DashboardResourceOwnershipInvalid', 'LayoutInResources');
        ids.add(r.ID);
        const page = pageJson(r.Resource, 'Resource');
        requireValue(page.ver === 2 && Array.isArray(page.children) && typeof page.title === 'string', 'DashboardResourceRootInvalid', 'Resource');
        requireValue(page.pagetype === undefined && page.childshapes === undefined && page.listInfo === undefined, 'DashboardResourceRootMixed', 'Resource');
    }
    const primary = carrier.LayoutInResources.filter(r => r.ID === carrier.LayoutID);
    requireValue(primary.length === 1 || typeof carrier.LayoutView === 'string', 'DashboardPrimaryResourceMissing', 'carrier');
    if (typeof carrier.LayoutView === 'string') {
        const page = pageJson(carrier.LayoutView, 'LayoutView');
        requireValue(page.ver === 2 && Array.isArray(page.children)
            && page.pagetype === undefined && page.childshapes === undefined, 'DashboardResourceRootMixed', 'LayoutView');
        requireValue(primary.length === 0 || canonicalJson(pageJson(primary[0].Resource, 'Resource')) === canonicalJson(page), 'DashboardAmbiguousRoot', 'LayoutView');
    }
    return ignored;
}
/** Representation Codec, independent of domain validation and submission authority. */
export function decodeDashboardCarrier(value, schema) {
    const carrier = object(value, 'carrier');
    validateDashboardCarrier(carrier, schema);
    return deepFreeze(structuredClone(carrier));
}
export function encodeDashboardCarrier(carrier, schema) {
    validateDashboardCarrier(carrier, schema);
    return deepFreeze(structuredClone(carrier));
}
/** A readable historical carrier is not necessarily safe to submit. */
export function validateDashboardWriteCarrier(carrier, schema) {
    validateDashboardCarrier(carrier, schema);
    requireDashboardCarrierSourceExtension(carrier);
    requireValue(carrier.LayoutView === null && carrier.LayoutInResources.some(r => r.ID === carrier.LayoutID), 'DashboardWriteResourceRequired', 'LayoutInResources');
}
export function renameDashboardCarrier(carrier, title, schema) {
    validateDashboardCarrier(carrier, schema);
    requireDashboardCarrierSourceExtension(carrier);
    const value = { ...structuredClone(carrier), Title: text(title, 'Title') };
    return encodeDashboardCarrier(value, schema);
}
const same = (a, b) => {
    if (a === b)
        return true;
    if (a === undefined || b === undefined)
        return false;
    assertJson(a);
    assertJson(b);
    return canonicalJson(a) === canonicalJson(b);
};
/** Complete representation conversion. Runtime must hard-validate the candidate before calling this codec. */
export function encodeDashboardCandidate(candidate, schema, baseline) {
    requireValue(candidate.kind === 'DashboardPageCandidate' && ['Create', 'Update'].includes(candidate.operation) && candidate.definition.Type === 103, 'DashboardCandidateInvalid', 'candidate');
    const d = candidate.definition;
    assertJson(d);
    const resource = JSON.stringify(d.LayoutView);
    if (candidate.operation === 'Create') {
        const resources = structuredClone(d.LayoutInResources), primary = resources.find(item => item.ID === d.LayoutID);
        if (primary)
            requireValue(same(pageJson(primary.Resource, 'Resource'), d.LayoutView), 'DashboardAmbiguousRoot', 'Resource');
        else
            resources.unshift({ ID: d.LayoutID, RefId: d.LayoutID, Resource: resource });
        const carrier = { ...structuredClone(d), LayoutView: null, Ext2: JSON.stringify(d.Ext2), LayoutInResources: resources };
        validateDashboardWriteCarrier(carrier, schema);
        return encodeDashboardCarrier(carrier, schema);
    }
    requireValue(baseline && candidate.baseline, 'DashboardUpdateBaselineRequired', 'candidate');
    const carrier = structuredClone(decodeDashboardCarrier(baseline, schema)), before = candidate.baseline.definition;
    requireDashboardCarrierSourceExtension(carrier);
    const primary = carrier.LayoutInResources.filter(item => item.ID === carrier.LayoutID);
    const page = pageJson(typeof carrier.LayoutView === 'string' ? carrier.LayoutView : primary[0].Resource, 'LayoutView');
    requireValue(d.ListID === before.ListID && d.LayoutID === before.LayoutID && d.Type === before.Type, 'DashboardIdentityChanged', 'definition');
    for (const [key, value] of Object.entries(before)) {
        let native = carrier[key];
        if (key === 'Type')
            native = Number(carrier.Type);
        else if (key === 'LayoutView')
            native = page;
        // Keep the original wire value. Domain baselines may represent it as a JSON object.
        else if (key === 'Ext2' && typeof value !== 'string')
            native = carrierJson(carrier.Ext2, 'Ext2');
        else if (key === 'LayoutInResources' && !before.LayoutInResources.some(item => item.ID === carrier.LayoutID))
            native = carrier.LayoutInResources.filter(item => item.ID !== carrier.LayoutID);
        requireValue(native !== undefined && same(native, value), 'DashboardNativeBaselineMismatch', '/' + key);
        requireValue(Object.hasOwn(d, key), 'DashboardPropertyRemovalNotExpressible', '/' + key);
    }
    for (const [key, value] of Object.entries(d)) {
        if (key === 'LayoutView' || key === 'LayoutInResources' || same(before[key], value))
            continue;
        carrier[key] = key === 'Ext2' && !(typeof before.Ext2 === 'string' && typeof value === 'string') ? JSON.stringify(value) : structuredClone(value);
    }
    if (!same(before.LayoutInResources, d.LayoutInResources)) {
        carrier.LayoutInResources = structuredClone(d.LayoutInResources);
        const replacement = carrier.LayoutInResources.find(item => item.ID === carrier.LayoutID);
        if (replacement)
            requireValue(same(pageJson(replacement.Resource, 'Resource'), d.LayoutView), 'DashboardAmbiguousRoot', 'Resource');
        else
            carrier.LayoutInResources.unshift(...primary);
    }
    if (!same(before.LayoutView, d.LayoutView)) {
        for (const item of carrier.LayoutInResources)
            if (item.ID === carrier.LayoutID)
                item.Resource = resource;
    }
    carrier.LayoutView = null;
    validateDashboardWriteCarrier(carrier, schema);
    return encodeDashboardCarrier(carrier, schema);
}
