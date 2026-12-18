import { deepFreeze, object, ProtocolError, requireValue } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { applyCodeEdits, codeLineLengths, getCodeRange, getCodeDocumentSymbols } from './document.js';
const blank = (code) => code == null || code.trim().length === 0;
export function resolveCustomCode(codeType, code, resources) {
    return blank(code) ? requireFixedResource(resources, `samples/custom-code/${codeType === 'component' ? 'component.tsx' : codeType + '.ts'}`, 'Sample').content : code;
}
export function createCustomCodeSession(agent, input, resources, initialDefinition, restored) {
    const requestedType = agent === 'FrontendCustomCodeAgent' ? input.codeType ?? 'component' : 'service';
    requireValue(requestedType === 'component' || requestedType === 'action' || requestedType === 'service', 'CustomCodeTypeInvalid', 'codeType');
    const codeType = requestedType;
    requireValue(agent === 'FrontendCustomCodeAgent' ? codeType !== 'service' : input.codeType == null || input.codeType === 'service', 'CustomCodeTypeInvalid', 'codeType');
    requireValue(input.code == null || typeof input.code === 'string', 'CustomCodeInputInvalid', 'code');
    const initialCode = initialDefinition && !blank(initialDefinition.code) ? initialDefinition.code : resolveCustomCode(codeType, input.code, resources);
    const requirements = { codeType, initialCode, language: codeType === 'component' ? 'typescriptreact' : 'typescript',
        isNewDocument: blank(input.code) && (!initialDefinition || blank(initialDefinition.code)) };
    let state = { code: null, documentVersion: 0, definition: null };
    if (initialDefinition) {
        object(initialDefinition, 'InitialDefinition');
        requireValue(typeof initialDefinition.code === 'string', 'CustomCodeInitialDefinitionInvalid', 'code');
        const version = initialDefinition.documentVersion;
        state = { code: initialDefinition.code, documentVersion: Number.isInteger(version) && version >= 0 && version <= 2147483647 ? version : 0,
            definition: structuredClone(initialDefinition) };
    }
    if (restored) {
        requireValue(Number.isInteger(restored.documentVersion) && restored.documentVersion >= 0 && restored.documentVersion <= 2147483647
            && (restored.code === null || typeof restored.code === 'string'), 'CustomCodeStateInvalid', 'state');
        state = structuredClone(restored);
    }
    return deepFreeze({ requirements, state, resources: structuredClone(resources) });
}
export function currentCode(session) { return blank(session.state.code) ? session.requirements.initialCode : session.state.code; }
export function readCustomCode(session) {
    const code = currentCode(session), lineLengths = codeLineLengths(code);
    return { codeType: session.requirements.codeType, language: session.requirements.language, documentVersion: session.state.documentVersion, code, lineCount: lineLengths.length, lineLengths };
}
export function customCodeInstructions(session) {
    const r = session.requirements, v = session.state.documentVersion;
    const instructions = `Trusted custom-code editor profile:\n- codeType: ${r.codeType}\n- language: ${r.language}\n- documentVersion: ${v}\n`
        + (r.isNewDocument && v === 0 && blank(session.state.code)
            ? '- this is a new document; the canonical template is included below and is already the current document at version 0. Do not call getCode just to initialize the template.\n<canonical-template>\n' + r.initialCode + '\n</canonical-template>'
            : 'The existing document contents are intentionally withheld from context. Read them with getCode before editing.');
    if (r.codeType !== 'component')
        return instructions;
    const prefix = 'samples/custom-code/components/';
    const index = JSON.parse(requireFixedResource(session.resources, prefix + 'index.json', 'Sample').content);
    const sections = [instructions, 'Trusted component render-body snippets for this run. Match the task to the closest '
            + 'component type and use only that snippet as the implementation starting point. '
            + 'Insert it inside the canonical CodeInApplication render method or a class component '
            + 'returned from that entry point; do not treat it as a complete module. '
            + "Replace example text and data with the task's real values. Do not copy demo URLs, "
            + 'object IDs, or placeholder records into final code. Declare inputParameters only '
            + 'when the task needs configurable inputs. Preserve unrelated existing code.'];
    for (const sample of index.samples) {
        const path = prefix + sample.file, source = requireFixedResource(session.resources, path, 'Sample').content;
        sections.push(`### ${sample.componentType}\n${sample.description}\nResource: ${path}\n\u0060\u0060\u0060tsx\n${source}\n\u0060\u0060\u0060`);
    }
    return sections.join('\n\n');
}
/** Model projection only: durable input/history and editor tool results keep their bytes. */
export function projectFrontendCustomCodeMessages(messages) {
    const index = messages.findIndex(m => m.role === 'user');
    if (index < 0)
        return messages;
    let changed = false;
    const contents = messages[index].contents.map(content => {
        if (content.type !== 'text' || typeof content.text !== 'string')
            return content;
        try {
            const input = JSON.parse(content.text);
            if (input === null || Array.isArray(input) || typeof input !== 'object' || typeof input.code !== 'string')
                return content;
            delete input.code;
            changed = true;
            return { ...content, text: JSON.stringify(input) };
        }
        catch {
            return content;
        }
    });
    if (!changed)
        return messages;
    const projected = messages.slice();
    projected[index] = { ...messages[index], contents };
    return projected;
}
function verifyVersion(session, version) {
    requireValue(version == null || version === session.state.documentVersion, 'CustomCodeStaleVersion', `Document version ${version} is stale; current version is ${session.state.documentVersion}.`);
}
export function setCustomCode(session, code, expectedDocumentVersion) {
    requireValue(typeof code === 'string', 'CustomCodeInputInvalid', 'code');
    verifyVersion(session, expectedDocumentVersion);
    requireValue(session.state.documentVersion < 2147483647, 'CustomCodeVersionOverflow', 'documentVersion');
    code = resolveCustomCode(session.requirements.codeType, code, session.resources);
    const documentVersion = session.state.documentVersion + 1;
    return deepFreeze({ ...session, state: { code, documentVersion, definition: { codeType: session.requirements.codeType, language: session.requirements.language, code, documentVersion } } });
}
function editingError(session, error) {
    const lineLengths = codeLineLengths(currentCode(session));
    return { success: false, errorCode: error.code, message: error.path, documentVersion: session.state.documentVersion, lineCount: lineLengths.length, lineLengths };
}
export function readCustomCodeRange(session, range) {
    try {
        return { success: true, documentVersion: session.state.documentVersion, range, code: getCodeRange(currentCode(session), range) };
    }
    catch (e) {
        if (e instanceof ProtocolError)
            return editingError(session, e);
        throw e;
    }
}
export function editCustomCode(session, edits, expectedDocumentVersion) {
    verifyVersion(session, expectedDocumentVersion);
    try {
        const next = setCustomCode(session, applyCodeEdits(currentCode(session), edits), expectedDocumentVersion);
        return { session: next, result: { codeType: next.requirements.codeType, language: next.requirements.language, documentVersion: next.state.documentVersion, codeLength: currentCode(next).length } };
    }
    catch (e) {
        if (e instanceof ProtocolError && ['INVALID_RANGE', 'INVALID_EDITS'].includes(e.code))
            return { session, result: editingError(session, e) };
        throw e;
    }
}
export function readCustomCodeSymbols(session, maxSymbols = 100) { return { documentVersion: session.state.documentVersion, symbols: getCodeDocumentSymbols(currentCode(session), maxSymbols) }; }
