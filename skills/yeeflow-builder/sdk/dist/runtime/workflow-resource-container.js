import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';
import { ProtocolError, requireValue } from '../contracts/values.js';
export const WORKFLOW_RESOURCE_MARKER = '::brotli::';
const maximum = 2_000_000;
/** Container validation is shared; each workflow domain validates the decoded definition separately. */
export function workflowResourceBytes(encoded, signal) {
    signal?.throwIfAborted();
    requireValue(typeof encoded === 'string' && encoded.length > 0 && encoded.length <= 3_000_000
        && encoded.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(encoded), 'WorkflowNativeEncoding', 'DefResource');
    const bytes = Buffer.from(encoded, 'base64');
    requireValue(bytes.toString('base64') === encoded, 'WorkflowNativeEncoding', 'DefResource');
    return bytes;
}
export function compressMarkedWorkflowResource(text, signal) {
    signal?.throwIfAborted();
    const bytes = Buffer.from(text, 'utf8');
    requireValue(bytes.length <= maximum, 'WorkflowNativeResourceTooLarge', 'DefResource');
    const encoded = Buffer.concat([Buffer.from(WORKFLOW_RESOURCE_MARKER, 'ascii'), brotliCompressSync(bytes)]).toString('base64');
    signal?.throwIfAborted();
    return encoded;
}
export function decompressMarkedWorkflowResource(encoded, signal) {
    const bytes = workflowResourceBytes(encoded, signal), marker = Buffer.from(WORKFLOW_RESOURCE_MARKER, 'ascii');
    requireValue(bytes.subarray(0, marker.length).equals(marker), 'WorkflowNativeMarker', 'DefResource');
    const compressed = bytes.subarray(marker.length);
    // Node's info result reports the bytes consumed, including when it silently ignores a suffix.
    const options = { info: true, maxOutputLength: maximum };
    let decoded;
    try {
        decoded = brotliDecompressSync(compressed, options);
    }
    catch (error) {
        const tooLarge = error.code === 'ERR_BUFFER_TOO_LARGE';
        throw new ProtocolError(tooLarge ? 'WorkflowNativeResourceTooLarge' : 'WorkflowNativeBrotli', 'DefResource');
    }
    requireValue(decoded.engine.bytesWritten === compressed.length, 'WorkflowNativeTrailingBytes', 'DefResource');
    let text;
    try {
        text = new TextDecoder('utf-8', { fatal: true }).decode(decoded.buffer);
    }
    catch {
        throw new ProtocolError('WorkflowNativeUtf8', 'DefResource');
    }
    signal?.throwIfAborted();
    return text;
}
/** Two observed Yeeflow read formats for List and approval workflow components. */
export function readWorkflowResource(encoded, signal) {
    const bytes = workflowResourceBytes(encoded, signal);
    if (bytes.subarray(0, WORKFLOW_RESOURCE_MARKER.length).toString('ascii') === WORKFLOW_RESOURCE_MARKER)
        return { encoding: 'MarkedBrotli', text: decompressMarkedWorkflowResource(encoded, signal) };
    requireValue(bytes.length <= maximum, 'WorkflowNativeResourceTooLarge', 'DefResource');
    let text;
    try {
        text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    }
    catch {
        throw new ProtocolError('WorkflowNativeUtf8', 'DefResource');
    }
    signal?.throwIfAborted();
    return { encoding: 'Base64Utf8Json', text };
}
