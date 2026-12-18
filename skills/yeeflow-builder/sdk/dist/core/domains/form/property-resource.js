import { parseProviderJson } from '../../../contracts/provider-json.js';
/** Reuse the ordered Provider parser for Schema metadata, including numeric enum keys. */
export function readFormPropertyResource(content) {
    const orders = new WeakMap();
    function materialize(node) {
        if (node instanceof Map) {
            const value = Object.fromEntries([...node].map(([key, child]) => [key, materialize(child)]));
            orders.set(value, [...node.keys()]);
            return value;
        }
        if (Array.isArray(node))
            return node.map(materialize);
        return node && typeof node === 'object' ? Number(node.number) : node;
    }
    return { value: materialize(parseProviderJson(content)), keys: value => orders.get(value) ?? Object.keys(value) };
}
