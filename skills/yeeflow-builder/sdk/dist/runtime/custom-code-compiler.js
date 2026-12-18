import vm from 'node:vm';
import { contentDigest } from '../contracts/content-digest.js';
import { exact, requireValue } from '../contracts/values.js';
import { validateCustomCode } from '../core/index.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
export function validatePublishedCustomCode(catalog, codeType, code, signal) {
    signal?.throwIfAborted();
    return validateCustomCode(codeType, code, { async compile(selectedType, source, fileName) {
            const authority = await openCurrentResourceAuthority(catalog, signal);
            const resources = await Promise.all(['babel.min.js', 'babel-manifest.json'].map(async (file) => {
                const { relativePath, kind, content, contentHash } = await authority.read('custom-code-compiler/' + file, ['custom-code-compiler'], signal);
                return { relativePath, kind, content, contentHash };
            }));
            signal?.throwIfAborted();
            return createSnapshotCustomCodeCompiler(resources).compile(selectedType, source, fileName);
        } });
}
/** Fixed snapshot Babel bytes are loaded once. Generated user code is compiled, never executed. */
export function createSnapshotCustomCodeCompiler(resources) {
    const selected = new Map();
    for (const file of ['babel.min.js', 'babel-manifest.json']) {
        const path = 'custom-code-compiler/' + file, matches = resources.filter(r => r.relativePath === path);
        requireValue(matches.length === 1, 'MissingFixedResource', path);
        const resource = matches[0];
        exact(resource, ['relativePath', 'content', 'contentHash', 'kind'], [], path);
        requireValue(resource.kind === 'Sdk' && typeof resource.content === 'string' && contentDigest(resource.content) === resource.contentHash, 'ResourceHashMismatch', path);
        selected.set(path, resource);
    }
    const manifest = JSON.parse(selected.get('custom-code-compiler/babel-manifest.json').content);
    const source = selected.get('custom-code-compiler/babel.min.js');
    requireValue(source.contentHash === manifest.sha256, 'CustomCodeCompilerHashMismatch', source.relativePath);
    const context = vm.createContext({});
    new vm.Script(source.content, { filename: 'babel.min.js' }).runInContext(context);
    const babel = context.Babel;
    requireValue(babel.version === manifest.version, 'CustomCodeCompilerVersionMismatch', 'version');
    return { async compile(codeType, code, filename) {
            try {
                const presets = codeType === 'component'
                    ? [['env', { modules: 'commonjs' }], ['typescript', { allExtensions: true, isTSX: true }], ['react', { runtime: 'classic' }]]
                    : [['env', { modules: 'commonjs' }], 'typescript'];
                if (!['component', 'action', 'service'].includes(codeType))
                    throw new Error('Unsupported custom code type: ' + codeType);
                const compiledCode = babel.transform(code, { sourceType: 'module', presets, filename, comments: false, minified: false }).code ?? '';
                new vm.Script(compiledCode, { filename });
                return { success: true, compiledCode, diagnostics: [], compilerVersion: babel.version };
            }
            catch (e) {
                const message = e instanceof Error ? e.message : String(e), location = /\((\d+):(\d+)\)/.exec(message);
                const line = location ? Math.max(0, Number(location[1]) - 1) : null, character = location ? Number(location[2]) : null;
                return { success: false, compiledCode: null, compilerVersion: 'babel-standalone', diagnostics: [{ code: 'BABEL_TRANSFORM', message, severity: 'error', line, character, endLine: line, endCharacter: character }] };
            }
        } };
}
