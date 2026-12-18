import { createHash } from 'node:crypto';
import { canonicalJson, sha256 } from '../contracts/values.js';
export function contentHash(value) { return sha256(createHash('sha256').update(canonicalJson(value)).digest('hex')); }
export function bytesHash(value) { return sha256(createHash('sha256').update(value).digest('hex')); }
