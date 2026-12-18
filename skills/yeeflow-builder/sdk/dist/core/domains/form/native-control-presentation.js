import { NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
function requiredControl(control) {
    if (control === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return control;
}
function commonAttributes(control) {
    control = requiredControl(control);
    const currentAttrs = control.get('attrs');
    const attrs = currentAttrs instanceof NativeJsonDomObject ? currentAttrs : new NativeJsonDomObject(undefined, undefined, control.hashContext);
    control.set('attrs', attrs);
    const currentCommon = attrs.get('common');
    const common = currentCommon instanceof NativeJsonDomObject ? currentCommon : new NativeJsonDomObject(undefined, undefined, attrs.hashContext);
    attrs.set('common', common);
    return { Attrs: attrs, Common: common };
}
/** Original FormControlBuildSupport.ApplyPresentationDefaults, including replacement and null-only margin defaults. */
export function applyNativeFormControlPresentationDefaults(control, placeholder = null, nvLabel = null) {
    const { Attrs: attrs, Common: common } = commonAttributes(control);
    if (common.get('margin') === null)
        common.set('margin', new NativeJsonDomArray([null, new NativeJsonDomObject(['top', 'right', 'bottom', 'left'].map(name => [name, NativeJsonDomValue.create(0, nativeJsonDomTypes.int32)]), undefined, common.hashContext)]));
    if (placeholder !== null)
        attrs.set('placeholder', NativeJsonDomValue.create(placeholder, nativeJsonDomTypes.string));
    if (nvLabel !== null)
        control.set('nv_label', NativeJsonDomValue.create(nvLabel, nativeJsonDomTypes.string));
}
export function setNativeFormControlOneRow(control, preserveDesktopPosition = false) {
    const { Common: common } = commonAttributes(control);
    const currentGrid = common.get('grid');
    const grid = currentGrid instanceof NativeJsonDomObject ? currentGrid : new NativeJsonDomObject(undefined, undefined, common.hashContext);
    common.set('grid', grid);
    const currentPosition = grid.get('position');
    const position = currentPosition instanceof NativeJsonDomArray ? currentPosition : new NativeJsonDomArray();
    while (position.count < 2)
        position.add(null);
    if (!preserveDesktopPosition || position.getAt(1) == null)
        position.setAt(1, new NativeJsonDomObject([
            ['type', NativeJsonDomValue.create('2', nativeJsonDomTypes.string)],
            ['cStart', NativeJsonDomValue.create(1, nativeJsonDomTypes.int32)],
            ['cEnd', NativeJsonDomValue.create(-1, nativeJsonDomTypes.int32)],
        ], undefined, grid.hashContext));
    grid.set('position', position);
}
/** Complete original SetColumnSpan preserves existing grid, placement slots and per-device objects. */
export function setNativeFormControlColumnSpan(control, columnSpan) {
    if (columnSpan <= 0)
        throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'columnSpan')", null, 'columnSpan');
    const { Common: common } = commonAttributes(control);
    const currentGrid = common.get('grid');
    const grid = currentGrid instanceof NativeJsonDomObject ? currentGrid : new NativeJsonDomObject(undefined, undefined, common.hashContext);
    common.set('grid', grid);
    const existing = grid.get('position');
    const position = existing instanceof NativeJsonDomArray ? existing : new NativeJsonDomArray([null, new NativeJsonDomObject(undefined, undefined, grid.hashContext), null, new NativeJsonDomObject(undefined, undefined, grid.hashContext)]);
    while (position.count < 4)
        position.add(null);
    if (!(existing instanceof NativeJsonDomArray))
        grid.set('position', position);
    const currentPc = position.getAt(1);
    const pc = currentPc instanceof NativeJsonDomObject ? currentPc : new NativeJsonDomObject(undefined, undefined, grid.hashContext);
    if (!(currentPc instanceof NativeJsonDomObject))
        position.setAt(1, pc);
    const currentMobile = position.getAt(3);
    const mobile = currentMobile instanceof NativeJsonDomObject ? currentMobile : new NativeJsonDomObject(undefined, undefined, grid.hashContext);
    if (!(currentMobile instanceof NativeJsonDomObject))
        position.setAt(3, mobile);
    pc.set('cSpan', NativeJsonDomValue.create(columnSpan, nativeJsonDomTypes.int32));
    mobile.set('cSpan', NativeJsonDomValue.create(1, nativeJsonDomTypes.int32));
}
