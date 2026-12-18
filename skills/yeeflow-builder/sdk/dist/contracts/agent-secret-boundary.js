import { assertJson, requireValue } from './values.js';
/** Refuse secret material before creating candidates, carriers, receipts or diagnostic outputs. */
export function assertAkAgentSecretFree(value, path = '$') {
    assertJson(value);
    if (typeof value === 'string') {
        requireValue(!/(?:Bearer\s+[A-Za-z0-9._~-]+|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk-[A-Za-z0-9_-]{12,}|https?:\/\/[^\s/]+:[^\s/]+@)/i.test(value), 'AkAgentSecretRejected', path);
        if (/^\s*[\[{]/.test(value)) {
            let parsed;
            try {
                parsed = JSON.parse(value);
            }
            catch {
                return;
            }
            assertAkAgentSecretFree(parsed, path + '/json');
        }
    }
    else if (Array.isArray(value))
        value.forEach((v, i) => assertAkAgentSecretFree(v, path + '/' + i));
    else if (value && typeof value === 'object')
        for (const [k, v] of Object.entries(value)) {
            const normalized = k.replace(/[^a-z0-9]/gi, '').toLowerCase();
            requireValue(!/(secret|password|passwd|token|apikey|privatekey)$/.test(normalized)
                && !['authorization', 'credential', 'credentials'].includes(normalized), 'AkAgentSecretRejected', path);
            assertAkAgentSecretFree(v, path + '/' + k);
        }
}
