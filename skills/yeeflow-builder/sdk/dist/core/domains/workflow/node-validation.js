import { ProtocolError } from '../../../contracts/values.js';
import { WorkflowNodeContracts } from './node-contract.js';
import { workflowNodeSemanticErrors } from './node-semantics.js';
import { workflowLoopVariableReferenceErrors, workflowDirectFlowReferenceErrors, workflowScopedSequenceFlows } from './node-references.js';
import { evaluateWorkflowTopology, workflowGraphElements } from './topology.js';
const ordinal = (a, b) => a < b ? -1 : a > b ? 1 : 0;
export function workflowPositionConflicts(nodes, aliases = {}) {
    const positions = new Map();
    for (const node of nodes)
        if (node.stencil.id !== 'SequenceFlow' && node.position?.x !== undefined && node.position.y !== undefined) {
            const { x, y } = node.position, key = JSON.stringify([x, y]);
            if (!positions.has(key))
                positions.set(key, { x, y, nodes: [] });
            positions.get(key).nodes.push({ alias: aliases[node.id] ?? node.id, id: node.id, type: node.stencil.id });
        }
    return [...positions.values()].filter(item => item.nodes.length > 1).sort((a, b) => a.x - b.x || a.y - b.y)
        .map(item => ({ ...item, nodes: item.nodes.sort((a, b) => ordinal(a.alias, b.alias)) }));
}
/** Composed finalized NodeAgent stages. Delay's runtime date parser, Designer draft repair,
 * and artifact application still require their separate validators; this is not the workflow save boundary. */
export function evaluateWorkflowNodeFinalStages(elements, resources, context, state = {}, onNodeIssue) {
    const aliases = state.aliasesById ?? {}, formulaFailures = state.formulaFailures ?? {}, expressionFailures = state.expressionFailures ?? {};
    const warnings = [...Object.entries(formulaFailures), ...Object.entries(expressionFailures)]
        .sort(([a], [b]) => ordinal(a, b)).map(([target, failure]) => `Delegation for '${target}' failed with ${failure.code}: ${failure.message}`);
    const topology = evaluateWorkflowTopology(elements, aliases, state.requiredNodeTypes), descendants = workflowGraphElements(elements);
    if (descendants.some(node => !node.id?.trim() || !node.resourceid?.trim() || node.id !== node.resourceid)
        || new Set(descendants.map(node => node.id)).size !== descendants.length)
        return { valid: false, errors: topology.errors, warnings, positionConflicts: [] };
    const nodes = elements.filter(node => node.stencil.id !== 'SequenceFlow'), flows = elements.filter(node => node.stencil.id === 'SequenceFlow');
    const contracts = new WorkflowNodeContracts(resources);
    const errors = nodes.flatMap(node => workflowLoopVariableReferenceErrors(node.stencil.id, node.properties, context?.variables));
    for (const flow of workflowScopedSequenceFlows(elements))
        errors.push(...workflowDirectFlowReferenceErrors(flow.node.properties.conditioninfo ?? [], context?.variables, flow.insideLoopBody, context?.workflowType, context?.owningListFields));
    for (const node of nodes.filter(node => node.stencil.id === 'ContentList' && ['edit', 'remove'].includes(String(node.properties.type))))
        if (!Array.isArray(node.properties.wheres) || !node.properties.wheres.length)
            errors.push(`ContentList '${aliases[node.id] ?? node.id}' with operation '${node.properties.type}' requires at least one wheres condition configured through data_filter_configure.`);
    errors.push(...topology.errors);
    for (const [nodeIndex, node] of elements.entries()) {
        const addNodeError = (hint, path = '') => {
            errors.push(hint);
            onNodeIssue?.({ nodeIndex, nodeId: node.id, nodeType: node.stencil.id, path: `/childshapes/${nodeIndex}${path}`, hint }, errors.length - 1);
        };
        const alias = aliases[node.id] ?? node.id;
        let contract;
        try {
            contract = contracts.get(node.stencil.id);
        }
        catch (error) {
            if (!(error instanceof ProtocolError) || error.code !== 'MissingWorkflowResource')
                throw error;
            addNodeError(`Element '${alias}' could not load Schema '${node.stencil.id}': Schema for workflow node '${node.stencil.id}' was not found.`);
            continue;
        }
        const properties = Object.fromEntries(Object.entries(node.properties).filter(([name]) => Object.hasOwn(contract.properties, name)));
        const result = contracts.evaluate(node.stencil.id, properties, {
            allowFormulaPlaceholders: Object.keys(formulaFailures).some(target => target.startsWith(alias + ':')),
            onIssue: (hint, path) => addNodeError(`Element '${alias}': ${hint}`, '/properties' + path),
        });
        for (const path of result.emptyFormulaPaths)
            if (!Object.hasOwn(formulaFailures, `${alias}:${path}`))
                addNodeError(`Element '${alias}': formula path '${path.replace(/\[\d+\]/g, '[]')}' must be populated through workflow_nodes_delegate_formula.`, '/properties' + path.replace(/\[(\d+)\]/g, '.$1').split('.').map(segment => '/' + segment).join(''));
        for (const hint of workflowNodeSemanticErrors(node, contract, alias, context, state.requiredExpressionTargets ?? context?.requiredExpressionTargets ?? []))
            addNodeError(hint);
    }
    for (const run of [...state.pendingFormulaArtifacts ?? []].sort(ordinal))
        errors.push(`Formula Artifact '${run}' is pending and must be applied through workflow_nodes_apply_formula before validation can succeed.`);
    for (const run of [...state.pendingExpressionArtifacts ?? []].sort(ordinal))
        errors.push(`Expression Artifact '${run}' for '${state.pendingExpressionTargets?.[run] ?? 'its delegated target'}' is pending and must be applied through workflow_nodes_apply_expression before validation can succeed.`);
    for (const target of [...state.requiredExpressionTargets ?? []].sort(ordinal))
        errors.push(`Workflow expression target '${target}' is required and must be populated through workflow_nodes_delegate_expression before validation can succeed.`);
    return { valid: errors.length === 0, errors, warnings, positionConflicts: workflowPositionConflicts(elements, aliases), metrics: { nodeCount: nodes.length, sequenceFlowCount: flows.length } };
}
