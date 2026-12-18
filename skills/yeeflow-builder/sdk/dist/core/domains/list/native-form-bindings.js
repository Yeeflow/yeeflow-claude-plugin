import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from './native-definition-projection.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** Entire original DataListFormBindings.cs; trusted primitive values are not revalidated as arbitrary JSON. */
export class NativeDataListFormBindings {
    static Apply(display, action, formId, openType, modalSize, allowCurrent = true) {
        if (action !== 'add' && action !== 'edit' && action !== 'view')
            argument('Form bindings support add, edit and view only.');
        if (formId !== null && isBuilderWhitespace(formId))
            argument('Form LayoutID must be non-empty.');
        if (openType !== null && !['current', 'modal', 'slide', 'new'].includes(openType) || !allowCurrent && openType === 'current')
            argument('Invalid form opentype.');
        if (modalSize !== null && (modalSize < -1 || modalSize > 3))
            argument('Invalid form modalsize.');
        if (formId !== null)
            n(display).set(action, NativeJsonDomValue.create(formId, nativeJsonDomTypes.string));
        if (openType !== null)
            this.Options(display, 'opentype').set(action, NativeJsonDomValue.create(openType, nativeJsonDomTypes.string));
        if (modalSize !== null)
            this.Options(display, 'modalsize').set(action, NativeJsonDomValue.create(modalSize, nativeJsonDomTypes.int32));
    }
    static Options(display, name) {
        const current = n(display).get(name);
        if (current === null) {
            const options = new NativeJsonDomObject(undefined, undefined, display.hashContext);
            display.set(name, options);
            return options;
        }
        return current instanceof NativeJsonDomObject ? current : argument(`Existing LayoutView.${name} must be an object.`);
    }
    static ValidateRequired(layout) {
        if (layout.valueKind !== 'Object')
            throw new NativeChildRuntimeError('AIExecutionStateException', 'listInfo.LayoutView must be a JSON object.', 'AI_EXECUTION_INVALID_STATE');
        for (const name of ['add', 'edit', 'view']) {
            const view = layout.tryGetProperty(name);
            if (view === undefined || view.valueKind !== 'String' || isBuilderWhitespace(view.getString() ?? ''))
                throw new NativeChildRuntimeError('AIExecutionStateException', `listInfo.LayoutView.${name} must be a non-empty string.`, 'AI_EXECUTION_INVALID_STATE');
        }
    }
}
