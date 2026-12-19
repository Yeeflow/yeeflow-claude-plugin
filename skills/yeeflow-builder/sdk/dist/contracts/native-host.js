import { product } from './product-profile.js';
export const isNativeHost = (host) => host === 'codex' || host === 'claude' || host === 'workbuddy';
/** A run can use only the selected product's endpoint for its own environment. */
export function matchesMcpEndpoint(connection) {
    const { environment, endpoint } = connection;
    return (environment === 'uat' || environment === 'production')
        && typeof endpoint === 'string' && endpoint.startsWith('https://') && endpoint === product.endpoints[environment];
}
