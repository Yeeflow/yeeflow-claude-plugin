// The workflow compiler emits a single input with a "$" followed by a JSON object.
function attributes(html) {
    const tag = /^<input\s+([^<>]+?)\s*\/?>$/i.exec(html.trim());
    if (!tag)
        return;
    const attrs = new Map();
    const token = /([-\w]+)="([^"]*)"(?:\s+|$)/y;
    while (token.lastIndex < tag[1].length) {
        const match = token.exec(tag[1]);
        if (!match || attrs.has(match[1]))
            return;
        attrs.set(match[1], match[2].replaceAll('&quot;', '"').replaceAll('&#39;', "'")
            .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'));
    }
    return attrs;
}
export function matchesTaskOutcome(left, right, taskId, expected) {
    const data = attributes(left)?.get('data'), constant = attributes(right);
    if (!data?.startsWith('$') || constant?.get('data') !== expected || constant.get('value') !== 'Task outcome:' + expected)
        return false;
    try {
        const ref = JSON.parse(data.slice(1));
        return ref?.type === 'task' && ref.param?.defid === taskId && ref.prop === 'Outcome';
    }
    catch {
        return false;
    }
}
