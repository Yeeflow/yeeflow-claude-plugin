import { object, requireValue } from '../contracts/values.js';
/** Structural children only: do not mistake Collection config, actions or extensions for controls. */
export function controlTreeEntries(value, path = '') {
    if (Array.isArray(value))
        return value.flatMap((v, i) => controlTreeEntries(v, path + '/' + i));
    const node = object(value, path);
    requireValue(node.type === undefined || typeof node.type === 'string' && typeof node.id === 'string', 'InvalidControlIdentity', path);
    const own = typeof node.type === 'string' ? [{ control: node, path }] : [];
    requireValue(node.children === undefined || Array.isArray(node.children), 'InvalidControlChildren', path + '/children');
    return [...own, ...(Array.isArray(node.children) ? controlTreeEntries(node.children, path + '/children') : [])];
}
export function controlTreeNodes(value) {
    return controlTreeEntries(value).map(e => e.control);
}
export function validateControlIds(value) {
    const ids = controlTreeEntries(value).map(e => e.control.id);
    requireValue(new Set(ids).size === ids.length && ids.every(id => typeof id === 'string'
        && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)), 'InvalidControlIds', 'controls');
}
