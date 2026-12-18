import { contentDigest } from '../contracts/content-digest.js';
import { builderOrdinalCase } from './ordinal.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { parseProviderJson as parse, serializeProviderJsonNode as serialize } from '../contracts/provider-json.js';
function visit(node, action) {
    if (node instanceof Map) {
        if (action(node) === false)
            return;
        for (const child of [...node.values()])
            visit(child, action);
    }
    else if (Array.isArray(node))
        for (const child of node)
            visit(child, action);
}
function object(node, path) {
    if (node === null)
        throw new Error(`Schema '${path}' is empty.`);
    if (!(node instanceof Map))
        throw new Error("The node must be of type 'JsonObject'.");
    return node;
}
function pathFrom(source, reference) {
    if (/^[a-z][a-z\d+.-]*:/i.test(reference) || reference.startsWith('/') || reference.startsWith('\\\\'))
        throw new Error(`Schema '${source}' references unsupported absolute URI '${reference}'.`);
    const parts = source.split('/').slice(0, -1);
    for (const part of reference.split('/')) {
        if (part === '..') {
            if (!parts.length || parts.at(-1) === '..')
                parts.push('..');
            else
                parts.pop();
        }
        else if (part !== '.' && part !== '')
            parts.push(part);
    }
    const path = parts.join('/').replace(/\\/g, '/');
    if (path.split('/').some(part => part === '..' || part === '.' || part === ''))
        throw new Error(`Resource path '${path}' is invalid.`);
    return path;
}
/** Exact Provider projection stage; validation and Host response-format policy remain separate. */
export function projectProviderSchema(sourcePath, documents) {
    const requestedPath = sourcePath;
    if (isBuilderWhitespace(sourcePath))
        throw new Error("The value cannot be an empty string or composed entirely of whitespace. (Parameter 'path')");
    sourcePath = sourcePath.replace(/\\/g, '/').replace(/^\/+/, '');
    if (sourcePath.split('/').some(part => part === '' || part === '.' || part === '..'))
        throw new Error(`Resource path '${requestedPath}' is invalid.`);
    const sources = new Map(documents.map(document => [builderOrdinalCase(document.relativePath), document.content]));
    const paths = new Map();
    const read = (path) => { const content = sources.get(builderOrdinalCase(path)); if (content === undefined)
        throw new Error(`AI Builder resource '${path}' was not found.`); paths.set(builderOrdinalCase(path), path); return object(parse(content), path); };
    const root = read(sourcePath), bundled = new Map();
    const expand = (node, source) => {
        if (node instanceof Map)
            for (const [key, value] of [...node]) {
                if (key === '$ref' && typeof value === 'string' && !isBuilderWhitespace(value) && !value.startsWith('#')) {
                    const index = value.indexOf('#'), path = index < 0 ? value : value.slice(0, index), fragment = index < 0 ? '' : value.slice(index);
                    if (isBuilderWhitespace(path) || fragment !== '' && fragment !== '#' && !fragment.startsWith('#/'))
                        throw new Error(`Schema reference '${value}' is not supported.`);
                    const resolved = pathFrom(source, path), identity = builderOrdinalCase(resolved);
                    let bundleKey = bundled.get(identity);
                    if (!bundleKey) {
                        bundleKey = 'external_' + contentDigest(resolved).slice(0, 12);
                        bundled.set(identity, bundleKey);
                        const external = read(resolved);
                        external.delete('$schema');
                        external.delete('$id');
                        visit(external, obj => {
                            const ref = obj.get('$ref');
                            if (typeof ref !== 'string' || isBuilderWhitespace(ref) || !ref.startsWith('#'))
                                return;
                            if (ref !== '#' && !ref.startsWith('#/'))
                                throw new Error(`Schema reference '${ref}' uses an unsupported local anchor.`);
                            obj.set('$ref', '#/$defs/' + bundleKey + (ref === '#' ? '' : ref.slice(1)));
                        });
                        expand(external, resolved);
                        let definitions = root.get('$defs');
                        if (!(definitions instanceof Map)) {
                            definitions = new Map();
                            root.set('$defs', definitions);
                        }
                        definitions.set(bundleKey, external);
                    }
                    node.set(key, '#/$defs/' + bundleKey + (fragment.length > 1 ? fragment.slice(1) : ''));
                }
                else
                    expand(value, source);
            }
        else if (Array.isArray(node))
            for (const child of node)
                expand(child, source);
    };
    expand(root, sourcePath);
    root.delete('$schema');
    root.delete('$id');
    visit(root, obj => {
        if (!obj.has('$ref'))
            return;
        for (const keyword of ['$schema', '$id', '$comment', 'title', 'description', 'default', 'examples', 'deprecated', 'readOnly', 'writeOnly'])
            obj.delete(keyword);
        const siblings = [...obj.keys()].filter(key => key !== '$ref');
        if (siblings.length)
            throw new Error('A response-format $ref cannot have validation siblings: ' + siblings.join(', '));
        return false;
    });
    return { schemaJson: serialize(root), resourcePaths: [...paths.values()] };
}
export function serializeProviderJson(content) { return serialize(parse(content)); }
