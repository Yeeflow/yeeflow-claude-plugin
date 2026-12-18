import { isBuilderWhitespace } from '../../../contracts/text.js';
import { requireValue } from '../../../contracts/values.js';
import { codePositionAt } from './document.js';
const application = /\b(?:export\s+class\s+CodeInApplication|export\s+default\s+(?:class\b|\{))/;
const serviceMain = /\bexport\s+async\s+function\s+main\s*\(\s*\{(?=[^}]*\bconnections\b)(?=[^}]*\bparams\b)(?=[^}]*\bmodules\b)[^}]*\}/;
const builtIn = /\b(?:require\s*\(|(?:import|export)\s+.*?\s+from\s*['"](?:fs|path|crypto|http|https|child_process|net|tls|vm)['"]|process\b|global\b|__dirname\b|__filename\b|setTimeout\s*\(|setInterval\s*\()/gs;
const network = /\b(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|\[::1\]|::1|169\.254\.169\.254|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|[\w-]+\.(?:local|internal))\b/gi;
function diagnostic(code, message, text, start = null, end = start) {
    const from = start === null ? null : codePositionAt(text, start, true), to = end === null ? null : codePositionAt(text, end, true);
    return { code, message, severity: 'error', line: from?.line ?? null, character: from?.character ?? null, endLine: to?.line ?? null, endCharacter: to?.character ?? null };
}
const compilerFiles = Object.freeze({ component: 'component.tsx', action: 'action.ts', service: 'service.ts' });
export function checkCustomCode(codeType, code) {
    requireValue(typeof codeType === 'string' && !isBuilderWhitespace(codeType), 'InvalidCustomCodeType', 'codeType');
    requireValue(typeof code === 'string', 'InvalidString', 'code');
    const diagnostics = [];
    if (code.length > 256 * 1024)
        diagnostics.push(diagnostic('CODE_TOO_LARGE', 'Code exceeds the 262144 character validation limit.', code));
    let entry;
    if (codeType === 'component') {
        if (!application.test(code))
            entry = ['COMPONENT_EXPORT', 'Component code must export CodeInApplication or a default CodeInComp object.'];
        else if (!/\brender\s*\(/.test(code))
            entry = ['COMPONENT_RENDER', 'Component code must implement render(context, fieldsValues, readonly).'];
    }
    else if (codeType === 'action') {
        if (!application.test(code))
            entry = ['ACTION_EXPORT', 'Action code must export CodeInApplication or a default CodeInComp object.'];
        else if (!/\bexecute\s*\(/.test(code))
            entry = ['ACTION_EXECUTE', 'Action code must implement execute(context, fieldsValues).'];
    }
    else if (codeType === 'service') {
        if (!serviceMain.test(code))
            entry = ['SERVICE_MAIN', 'Service code must export async main({ connections, params, modules }).'];
    }
    else
        entry = ['CODE_TYPE', `Unsupported custom code type '${codeType}'.`];
    if (entry)
        diagnostics.push(diagnostic(entry[0], entry[1], code, 0));
    if (codeType === 'service')
        for (const [pattern, id, message] of [
            [builtIn, 'SERVICE_SANDBOX', 'Node.js built-ins and globals are unavailable in the ClearScript sandbox.'],
            [network, 'SERVICE_SSRF', 'Private, loopback, metadata, or internal network targets are not allowed.'],
        ]) {
            let count = 0;
            for (const match of code.matchAll(pattern)) {
                if (count++ === 10)
                    break;
                diagnostics.push(diagnostic(id, message, code, match.index, match.index + match[0].length));
            }
        }
    return { diagnostics, fileName: diagnostics.length ? null : compilerFiles[codeType] };
}
export async function validateCustomCode(codeType, code, compiler) {
    const { diagnostics, fileName } = checkCustomCode(codeType, code);
    if (fileName === null)
        return { valid: false, diagnostics, compiledCode: null, compilerVersion: 'not-run' };
    const compilation = await compiler.compile(codeType, code, fileName);
    diagnostics.push(...compilation.diagnostics);
    return { valid: compilation.success && diagnostics.every(d => d.severity !== 'error'), diagnostics, compiledCode: compilation.compiledCode, compilerVersion: compilation.compilerVersion };
}
