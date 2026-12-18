import { NativeFileHostAdapter } from './native-file-host.js';
export class CodexHostAdapter extends NativeFileHostAdapter {
    constructor(evidence) { super('codex', evidence); }
}
