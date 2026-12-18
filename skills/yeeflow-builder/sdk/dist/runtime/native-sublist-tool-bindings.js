import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeJsonSerializerError } from '../core/index.js';
import { NativeJsonDomObject as Obj, NativeJsonDomNode as Node, nativeJsonDomTypes } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
/** Original SublistConfigureTool.GetSublist, retaining the full current-definition reader. */
export function getNativeSublistDefinition(context, support) {
    const sublist = support.GetCurrentDefinition(context);
    if (sublist.get('type')?.getValue(nativeJsonDomTypes.string) !== 'list')
        throw new NativeChildRuntimeError('InvalidOperationException', "Sublist Tool requires the current root control to be type 'list'.");
    return sublist;
}
/** The whole Source support is supplied by the same factory; its Catalog must be the captured catalog. */
export function createNativeSublistCapturedSupport(_catalog, bindings) {
    return bindings.Support;
}
export function isNativeSublistException(error, family, primitives) {
    if ((error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError) && (error.exceptionType === family || family === 'ArgumentException' && (error.exceptionType === 'ArgumentNullException' || error.exceptionType === 'ArgumentOutOfRangeException')))
        return true;
    return primitives.ExceptionIs(error, family);
}
