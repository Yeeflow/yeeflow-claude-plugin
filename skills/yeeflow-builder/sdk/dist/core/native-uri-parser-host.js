const marker = Symbol('NativeUriHost');
const owned = new WeakMap();
export class NativeUriHostDependencyError extends Error {
    service;
    constructor(service) {
        super('The original URI host service is unavailable: ' + service);
        this.service = service;
        this.name = 'NativeUriHostDependencyError';
    }
}
/** Called by code-side host integration. Serialized capabilities or observed facts cannot supply functions or ownership.
 * This factory alone does not prove any original native binding is implemented.
 */
export function createNativeUriHost(services) {
    const keys = ['isWindows', 'normalizeFormC', 'lowerInvariant', 'lowerInvariantChar', 'idnGetAscii', 'idnGetUnicode'];
    const captured = {};
    const capture = (key) => {
        const method = services[key];
        if (method === undefined)
            return;
        if (typeof method !== 'function')
            throw new NativeUriHostDependencyError(key);
        captured[key] = method.bind(services);
    };
    for (const key of keys)
        capture(key);
    const nativeServices = Object.freeze({ [marker]: true });
    owned.set(nativeServices, Object.freeze(captured));
    return nativeServices;
}
export function requireNativeUriHostService(nativeServices, key) {
    const services = nativeServices === null ? undefined : owned.get(nativeServices);
    if (!services)
        throw new NativeUriHostDependencyError('ownedHost');
    const method = services[key];
    if (typeof method !== 'function')
        throw new NativeUriHostDependencyError(key);
    return method.bind(services);
}
