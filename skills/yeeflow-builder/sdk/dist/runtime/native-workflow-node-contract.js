import { NativeChildRuntimeError } from './native-child-errors.js';
import { nativeListObject as n, readNativeWorkflowNodeBuildContract } from '../core/index.js';
/** Entire Source LoadContractAsync Catalog branch, with its exact authorized scope and errors. */
export async function loadNativeWorkflowNodeBuildContract(catalog, type, primitives, signal) {
    const document = await n(catalog).GetAsync(`schemas/workflow/node/${type ?? ''}/schema.json`, ['workflow/node'], signal);
    if (document === null)
        throw new NativeChildRuntimeError('InvalidOperationException', `Schema for workflow node '${type ?? ''}' was not found.`);
    return readNativeWorkflowNodeBuildContract(document.Content, type, primitives);
}
