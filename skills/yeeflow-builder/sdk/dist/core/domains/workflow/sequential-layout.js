import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { requireValue } from '../../../contracts/values.js';
const cardsPerRow = 5;
const columnStep = 350;
const cardWidth = 210;
const specialNodes = new Set(['InclusiveGateway', 'Connector', 'EndRejectEvent', 'Loop', 'LoopBody', 'LoopBreak', 'SignalEvent']);
function labelGap(flow) {
    const { documentation, name } = flow.properties ?? {};
    const label = (typeof documentation === 'string' && trimBuilderWhitespace(documentation))
        || (typeof name === 'string' ? trimBuilderWhitespace(name) : '');
    let width = 0;
    for (let index = 0; index < label.length; index++)
        width += label.charCodeAt(index) <= 0x7f ? 6 : 12;
    return label ? Math.min(266, width + 24) : 0;
}
function columnOf(index) {
    const offset = index % cardsPerRow;
    return Math.floor(index / cardsPerRow) % 2 === 0 ? offset : cardsPerRow - 1 - offset;
}
export function withSequentialApprovalLayoutIfMissing(body) {
    if (!Array.isArray(body.childshapes) || body.childshapes.some(element => !element?.stencil?.id))
        return body;
    const nodes = body.childshapes.filter(element => element.stencil.id !== 'SequenceFlow');
    if (!nodes.length || nodes.some(node => Object.hasOwn(node, 'position')))
        return body;
    const flows = body.childshapes.filter(element => element.stencil.id === 'SequenceFlow');
    const starts = nodes.filter(node => node.stencil.id === 'StartNoneEvent');
    const byId = new Map(nodes.map(node => [node.id, node]));
    const outgoing = new Map();
    const code = 'WorkflowAutomaticLayoutUnsupported';
    requireValue(starts.length === 1 && flows.length === nodes.length - 1 && byId.size === nodes.length
        && nodes.every(node => typeof node.id === 'string' && !!node.id && !specialNodes.has(node.stencil.id)
            && !Object.hasOwn(node, 'size') && !Object.hasOwn(node, 'bounds') && !Object.hasOwn(node, 'children')), code, 'childshapes: provide positions for graphs other than a single chain of standard cards');
    for (const flow of flows) {
        const source = flow.source?.id, target = flow.target?.id;
        requireValue(typeof source === 'string' && byId.has(source) && typeof target === 'string' && byId.has(target)
            && !outgoing.has(source) && !flow.vertices?.length, code, `childshapes/${flow.id}: invalid endpoints, branching, or explicit routing`);
        outgoing.set(source, flow);
    }
    const ordered = [], visited = new Set();
    let current = starts[0];
    while (current) {
        requireValue(!visited.has(current.id), code, `childshapes/${current.id}: cyclic path`);
        ordered.push(current);
        visited.add(current.id);
        const next = outgoing.get(current.id)?.target?.id;
        current = next === undefined ? undefined : byId.get(next);
    }
    requireValue(ordered.length === nodes.length && ordered.at(-1)?.stencil.id === 'EndNoneEvent', code, 'childshapes: path must reach every card and terminate at a normal end');
    const gaps = Array.from({ length: cardsPerRow - 1 }, () => columnStep - cardWidth);
    for (const [index, node] of ordered.entries()) {
        const flow = outgoing.get(node.id);
        if (!flow || (index + 1) % cardsPerRow === 0)
            continue;
        const boundary = Math.min(columnOf(index), columnOf(index + 1));
        gaps[boundary] = Math.max(gaps[boundary], labelGap(flow));
    }
    const columns = [100];
    for (const gap of gaps)
        columns.push(columns.at(-1) + cardWidth + gap);
    const positions = new Map(ordered.map((node, index) => [node.id, {
            x: columns[columnOf(index)], y: 400 + Math.floor(index / cardsPerRow) * 215,
        }]));
    return { ...body, childshapes: body.childshapes.map(element => {
            const position = element.stencil.id === 'SequenceFlow' ? undefined : positions.get(element.id);
            return position ? { ...element, position } : element;
        }) };
}
