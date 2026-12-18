import { createNativeDataListDefinition, nativeListObject as n } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
export async function readNativeListFieldProjection(resources, listId, ct) {
    const info = await n(resources).GetListInfoAsync(listId, ct);
    if (info === null)
        return null;
    if (info.ListId !== listId)
        throw new NativeChildRuntimeError('InvalidDataException', 'The host returned another Data List.');
    const fields = await resources.GetFieldsAsync(listId, ct);
    if (fields === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The authoritative field collection is unavailable.');
    return createNativeDataListDefinition(info, { Fields: fields });
}
