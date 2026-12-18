import { exact, object, requireValue } from '../../../../contracts/values.js';
function project(value, path, strings, scalars = []) {
    const result = {};
    const source = object(value, path);
    for (const key of [...strings, ...scalars]) {
        const entry = source[key];
        if (entry == null)
            continue;
        requireValue(typeof entry === 'string' || (scalars.includes(key) && typeof entry === 'number' && Number.isFinite(entry)), 'ControlRuleStyleValueInvalid', path + '/' + key);
        result[key] = entry;
    }
    return result;
}
function edges(value, path) {
    const sides = ['top', 'right', 'bottom', 'left'];
    exact(value, [], sides, path);
    return project(value, path, [], sides);
}
function unit(value, path) {
    requireValue(typeof value === 'string', 'ControlRuleStyleValueInvalid', path);
    return value;
}
function devices(value, path, slot) {
    const projectSlot = (entry, index) => entry == null ? null : slot(entry, `${path}/${index}`);
    if (Array.isArray(value)) {
        requireValue(value.length >= 2 && value.length <= 4 && value[0] === null, 'ControlRuleStyleDeviceSlotsInvalid', path);
        return value.map(projectSlot);
    }
    if (value !== null && typeof value === 'object' && ['1', '2', '3'].some(key => Object.hasOwn(value, key))) {
        const map = exact(value, [], ['1', '2', '3'], path);
        return Array.from({ length: Math.max(...Object.keys(map).map(Number)) + 1 }, (_, index) => projectSlot(map[index], index));
    }
    return [null, slot(value, path + '/1')];
}
function border(value, path) {
    const slots = ['width', 'widthu', 'radius', 'radiusUnit'];
    const source = exact(value, [], ['type', 'color', ...slots, 'boxShadow'], path);
    const result = project(source, path, ['type', 'color']);
    if (result.type !== undefined)
        requireValue(['99', '0', '1', '2', '3', '4', '5'].includes(result.type), 'ControlRuleStyleBorderInvalid', path + '/type');
    for (const key of slots)
        if (source[key] != null)
            result[key] = devices(source[key], path + '/' + key, key === 'width' || key === 'radius' ? edges : unit);
    if (source.boxShadow != null) {
        const shadow = path + '/boxShadow', scalars = ['x', 'y', 'blur', 'spread'];
        exact(source.boxShadow, [], ['color', ...scalars, 'position'], shadow);
        result.boxShadow = project(source.boxShadow, shadow, ['color', 'position'], scalars);
    }
    return result;
}
function state(value, path) {
    const source = exact(value, [], ['color', 'bgcolor', 'border'], path);
    return { ...project(source, path, ['color', 'bgcolor']), ...(source.border == null ? {} : { border: border(source.border, path + '/border') }) };
}
export function serializeControlRuleStyle(value) {
    const style = exact(value, ['normal'], ['hover'], 'actionStyle');
    return JSON.stringify({ normal: state(style.normal, 'actionStyle/normal'),
        ...(style.hover == null ? {} : { hover: state(style.hover, 'actionStyle/hover') }) });
}
