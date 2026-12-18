import { requireValue } from '../contracts/values.js';
import { serializeWorkflowExpression, WorkflowNodeContracts, workflowGraphElements } from '../core/index.js';
import { parseStandaloneWorkflowFlowHtml } from './standalone-workflow-artifacts.js';
// Decode only the editor subset we can serialize without losing formatting or references.
function paragraphDocument(html) {
    const wrapped = html.startsWith('<p>') && html.endsWith('</p>');
    const paragraphs = wrapped ? html.slice(3, -4).split('</p><p>') : [html];
    const content = [];
    for (const paragraph of paragraphs) {
        const children = [];
        for (const [index, line] of paragraph.split(/<br\s*\/?>/iu).entries()) {
            if (index)
                children.push({ type: 'lineBreak' });
            const segments = parseStandaloneWorkflowFlowHtml(line);
            if (!segments)
                return undefined;
            for (const segment of segments) {
                if (!segment || typeof segment !== 'object' || Array.isArray(segment))
                    return undefined;
                if (segment.type === 'text')
                    children.push(segment);
                else
                    children.push({ type: segment.type ? 'reference' : 'constant', value: segment });
            }
        }
        content.push({ type: 'paragraph', children });
    }
    return { type: 'document', content };
}
/** Normalize the candidate before validation. Keep the authoritative read intact for drift checks. */
export function normalizeApprovalDraft(nodes, resources, submitted = []) {
    requireValue(Array.isArray(submitted), 'WorkflowExpressionArtifactInvalid', 'emailExpressions');
    const childshapes = structuredClone(nodes), emailExpressions = [...submitted];
    const contracts = new WorkflowNodeContracts(resources);
    for (const node of workflowGraphElements(childshapes)) {
        const properties = node.properties, contract = contracts.get(node.stencil.id).properties;
        if (contract.from && contract.html?.emailExpressionPaths.length) {
            const sender = properties.from;
            if (sender === 0 || sender === '0')
                properties.from = '';
            else if (typeof sender === 'number' && Number.isSafeInteger(sender) && sender > 0)
                properties.from = String(sender);
        }
        function normalizeBody(owner, key, path) {
            const html = owner[key];
            if (typeof html !== 'string' || !html.trim() || submitted.some(item => item?.nodeId === node.id && item.path === path))
                return;
            const segments = paragraphDocument(html);
            if (!segments)
                return;
            owner[key] = serializeWorkflowExpression(segments, 'email');
            emailExpressions.push({ nodeId: node.id, path, segments });
        }
        if (contract.html?.emailExpressionPaths.includes('html'))
            normalizeBody(properties, 'html', 'html');
        if (contract.notifyrules?.emailExpressionPaths.includes('notifyrules[].content') && Array.isArray(properties.notifyrules)) {
            for (const [index, rule] of properties.notifyrules.entries()) {
                if (rule && typeof rule === 'object' && !Array.isArray(rule) && rule.actiontype === '1')
                    normalizeBody(rule, 'content', `notifyrules[${index}].content`);
            }
        }
    }
    return { childshapes, emailExpressions };
}
