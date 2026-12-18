import { assertJson, deepFreeze, exact, requireValue, text } from '../contracts/values.js';
import { normalizedScopes } from '../resources/index.js';
import { checkIdentity } from './step-record.js';
import { ServicePortalIntentStore } from './service-portal-store.js';
export const SERVICE_PORTAL_COMMANDS = deepFreeze({
    prepare: 'service-portal host-prepare',
    claim: 'service-portal host-claim',
    accept: 'service-portal host-accept',
    status: 'service-portal host-status',
    readback: 'service-portal host-readback',
});
export const SERVICE_PORTAL_COMMAND_INPUTS = deepFreeze({
    [SERVICE_PORTAL_COMMANDS.prepare]: ['identity', 'approvalRef', 'intent'],
    [SERVICE_PORTAL_COMMANDS.claim]: ['identity', 'approvalRef'],
    [SERVICE_PORTAL_COMMANDS.accept]: ['identity', 'approvalRef', 'response'],
    [SERVICE_PORTAL_COMMANDS.status]: ['identity', 'approvalRef'],
    [SERVICE_PORTAL_COMMANDS.readback]: ['identity', 'approvalRef'],
});
export const SERVICE_PORTAL_HOST_ACTIONS = deepFreeze([
    'ServicePortal/Create',
    'ServicePortal/Info/Update',
    'ServicePortal/Groups/Update',
    'ServicePortal/Resources/Update',
    'ServicePortal/Permissions/Update',
    'ServicePortal/LoginAuths/Update',
]);
export class ServicePortalCliAdapter {
    #store;
    #catalog;
    #allowedScopes;
    constructor(directory, host, catalog, allowedScopes) {
        this.#store = new ServicePortalIntentStore(directory, host);
        this.#catalog = catalog;
        this.#allowedScopes = normalizedScopes(allowedScopes);
    }
    async execute(command, raw, signal) {
        const fields = SERVICE_PORTAL_COMMAND_INPUTS[command];
        requireValue(fields, 'ServicePortalCommandUnavailable', 'command');
        assertJson(raw);
        const input = deepFreeze(structuredClone(exact(raw, fields, [], 'input')));
        const identity = input.identity;
        checkIdentity(identity);
        const approvalRef = text(input.approvalRef, 'approvalRef');
        const fixed = { identity, approvalRef };
        switch (command) {
            case SERVICE_PORTAL_COMMANDS.prepare:
                return this.#store.prepare({ ...fixed, catalog: this.#catalog, allowedScopes: this.#allowedScopes,
                    intent: input.intent }, signal);
            case SERVICE_PORTAL_COMMANDS.claim:
                return this.#store.claim({ ...fixed, catalog: this.#catalog, allowedScopes: this.#allowedScopes }, signal);
            case SERVICE_PORTAL_COMMANDS.accept: {
                const response = input.response;
                requireValue(response === null || typeof response === 'object' && !Array.isArray(response), 'InvalidPortalMcpResponse', 'response');
                return this.#store.accept(identity, approvalRef, response);
            }
            case SERVICE_PORTAL_COMMANDS.status:
                return this.#store.status(identity, approvalRef);
            case SERVICE_PORTAL_COMMANDS.readback:
                return this.#store.readback(identity, approvalRef, signal);
            default:
                throw new Error('ServicePortalCommandUnavailable');
        }
    }
}
