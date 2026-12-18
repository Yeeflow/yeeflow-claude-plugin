import { product } from './product-profile.js';
export const toolPrefix = `mcp__${product.connector}__`;
export function registeredTool(name) {
    return `${toolPrefix}${name}`;
}
export function logicalTool(name) {
    const appPrefix = `mcp__codex_apps__${product.connector}_`;
    if (name.startsWith(appPrefix))
        return name.slice(appPrefix.length);
    return name.startsWith(toolPrefix) ? name.slice(toolPrefix.length) : name;
}
// Captured declarations are immutable contract evidence, never invocation names.
export function pinnedTool(name) {
    return `mcp__yeeflow_mcp__${name}`;
}
