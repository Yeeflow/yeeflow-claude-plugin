import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import { executeSharedCoreRequest } from './shared-core.js';
const maxMessageBytes = 16 * 1024 * 1024;
/** UTF-8 JSON Lines transport. No credentials, resources, paths or Host operations are selected here. */
export async function runSharedBuilderWorker() {
    const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
    for await (const line of lines) {
        let response;
        let request;
        try {
            if (Buffer.byteLength(line, 'utf8') > maxMessageBytes)
                response = {
                    formatVersion: '1.0', id: null, ok: false, error: { code: 'SharedCoreMessageTooLarge', path: '$' }
                };
            else
                request = JSON.parse(line);
        }
        catch {
            response = { formatVersion: '1.0', id: null, ok: false, error: { code: 'MalformedSharedCoreRequest', path: '$' } };
        }
        if (request !== undefined)
            response = executeSharedCoreRequest(request);
        let text = JSON.stringify(response);
        if (Buffer.byteLength(text, 'utf8') > maxMessageBytes)
            text = JSON.stringify({
                formatVersion: '1.0', id: response.id, ok: false, error: { code: 'SharedCoreMessageTooLarge', path: '$' }
            });
        if (!process.stdout.write(text + '\n'))
            await new Promise(resolve => process.stdout.once('drain', resolve));
    }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
    await runSharedBuilderWorker();
