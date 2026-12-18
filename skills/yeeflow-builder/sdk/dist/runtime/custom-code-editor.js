import { currentCode, editCustomCode, readCustomCode, readCustomCodeRange, readCustomCodeSymbols, setCustomCode, validateCustomCode } from '../core/index.js';
/** The caller persists state after each successful mutation and restores the same fixed Run snapshot. */
export class CustomCodeEditor {
    session;
    compiler;
    persist;
    constructor(session, compiler, persist) {
        this.session = session;
        this.compiler = compiler;
        this.persist = persist;
    }
    getState() { return this.session; }
    getCode() { return readCustomCode(this.session); }
    getCodeRange(range) { return readCustomCodeRange(this.session, range); }
    getDocumentSymbols(maxSymbols = 100) { return readCustomCodeSymbols(this.session, maxSymbols); }
    async setCode(code, expectedDocumentVersion) {
        const next = setCustomCode(this.session, code, expectedDocumentVersion);
        await this.persist(next);
        this.session = next;
        return { codeType: next.requirements.codeType, language: next.requirements.language, documentVersion: next.state.documentVersion, codeLength: currentCode(next).length };
    }
    async applyEdits(edits, expectedDocumentVersion) {
        const next = editCustomCode(this.session, edits, expectedDocumentVersion);
        if (next.session !== this.session) {
            await this.persist(next.session);
            this.session = next.session;
        }
        return next.result;
    }
    async validateCode() {
        const version = this.session.state.documentVersion;
        const result = await validateCustomCode(this.session.requirements.codeType, currentCode(this.session), this.compiler);
        return { valid: result.valid, documentVersion: version, diagnostics: result.diagnostics, compiledCodeLength: result.compiledCode?.length ?? 0, compilerVersion: result.compilerVersion };
    }
}
