import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../core/index.js';
/** Entire original ResolveAsync: terminal authorized contracts, object snapshots and live array traversal. */
export async function resolveNativeControlSchemaReferences(node, resourceCatalog, allowedResourceScopes, cancellationToken, hashContext) {
    if (node instanceof Obj) {
        const reference = node.get('schemaRef');
        if (reference instanceof Val) {
            const path = reference.getValue(nativeJsonDomTypes.string);
            if (path === null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            if (!path.startsWith('schemas/control/shared/') || path.includes('..') || path.includes('\\'))
                throw new NativeChildRuntimeError('InvalidDataException', `Invalid shared control schema reference '${path}'.`);
            if (resourceCatalog === null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            const document = await resourceCatalog.GetAsync(path, allowedResourceScopes, cancellationToken);
            if (document === null)
                throw new NativeChildRuntimeError('InvalidDataException', `Shared control schema '${path}' is unavailable.`);
            const schema = Node.parse(document.Content, undefined, {}, hashContext)?.asObject();
            if (schema == null)
                throw new NativeChildRuntimeError('InvalidDataException', `Shared control schema '${path}' must be an object.`);
            node.set('validationSchema', schema);
        }
        for (const [name, child] of [...node])
            if (name !== 'validationSchema' && child !== null)
                await resolveNativeControlSchemaReferences(child, resourceCatalog, allowedResourceScopes, cancellationToken, hashContext);
    }
    else if (node instanceof Arr)
        for (const child of node)
            if (child !== null)
                await resolveNativeControlSchemaReferences(child, resourceCatalog, allowedResourceScopes, cancellationToken, hashContext);
}
