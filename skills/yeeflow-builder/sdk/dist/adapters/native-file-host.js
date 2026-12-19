import { matchesMcpEndpoint } from '../contracts/native-host.js';
import { product } from '../contracts/product-profile.js';
import { deepFreeze, exact, requireValue } from '../contracts/values.js';
export class NativeFileHostAdapter {
    evidence;
    pluginIdentity;
    constructor(host, evidence) {
        this.pluginIdentity = product.plugins[host];
        if (evidence) {
            exact(evidence, ['mode', 'pluginIdentity', 'connector', 'connection', 'binding', 'capabilities'], [], 'host');
            requireValue(evidence.mode === 'offline-simulation' && evidence.pluginIdentity === this.pluginIdentity && evidence.connector === product.connector
                && matchesMcpEndpoint(evidence.connection) && evidence.binding.environment === evidence.connection.environment && evidence.connection.host === host && evidence.binding.host === host, 'UntrustedHostEvidence', 'host');
            exact(evidence.capabilities, ['fileRead', 'fileWrite', 'execution', 'confirmation', 'cancellation'], [], 'capabilities');
            requireValue(Object.values(evidence.capabilities).every(value => typeof value === 'boolean'), 'InvalidHostCapabilities', 'host');
            this.evidence = deepFreeze(structuredClone(evidence));
        }
    }
    capabilities() {
        return { pluginIdentity: this.pluginIdentity, connector: product.connector, authentication: 'host-managed',
            liveAdapter: 'unsupported', namespace: 'unavailable', connectionSelection: 'unavailable',
            hostTools: this.evidence?.capabilities ?? 'unavailable', execution: this.evidence ? 'offline-simulation' : 'unsupported' };
    }
    requireHandoff(write) {
        const evidence = this.evidence;
        requireValue(evidence, 'TrustedHostUnavailable', 'host');
        requireValue(evidence.capabilities.fileRead && evidence.capabilities.fileWrite && evidence.capabilities.execution
            && (!write || evidence.capabilities.confirmation && evidence.capabilities.cancellation), 'RequiredHostCapabilityUnavailable', 'host');
        return evidence;
    }
}
