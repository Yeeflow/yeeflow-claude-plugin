// Complete WorkflowNodesValidateTool and WorkflowNodeDraftValidation. Their original strict/draft calls share one module.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes, nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, concatNativeListSequence as concat, nativeJsonElementDeepEquals, getNativeWorkflowNodeGraphNodes, findNativeWorkflowNodeGraphElement, readNativeWorkflowNodeStencil as stencil, hasNativeWorkflowGraphReference, enumerateNativeWorkflowSequenceFlows, validateNativeWorkflowLoopListVariableReference, validateNativeWorkflowSequenceDirectReferences, validateNativeWorkflowContentListSelections, descendantsNativeWorkflowValidationElements, isNativeWorkflowLoopBodyOutgoingFlow, validateNativeWorkflowTaskOutcomeFlows, findNativeWorkflowDirectTaskOutcomeRoutingErrors, validateNativeWorkflowSignalEventBranches, validateNativeWorkflowEquivalentNormalEndNodes, validateNativeWorkflowLoopTopology, validateNativeWorkflowLoopBodyConnections, validateNativeWorkflowOrdinaryReachabilityAndRoutingNodes, validateNativeWorkflowRequiredNodeTypes, validateNativeWorkflowNodePropertySchemas, validateNativeWorkflowGenerateDocumentResources, getNativeWorkflowTaskFormReferenceErrors, getNativeWorkflowNodeExecutionConfigurationWarnings, NativeWorkflowNodePositionConflict, NativeWorkflowNodePositionConflictMember, NativeWorkflowNodeValidationMetrics, NativeWorkflowNodeIdentityValidationContent, NativeWorkflowNodeStrictValidationContent, NativeWorkflowNodeDraftValidationContent, serializeNativeWorkflowNodeStrictContent } from '../core/index.js';
import { NativeWorkflowNodeAgentContext, NativeWorkflowNodeAgentRequirements } from './native-workflow-node-context.js';
import { getInitializedNativeWorkflowNodeContext } from './native-workflow-node-expression-artifact.js';
import { loadNativeWorkflowNodeBuildContract } from './native-workflow-node-contract.js';
import { validateNativeWorkflowNodeElementProperties } from './native-workflow-node-element-validation.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
const id = (value) => n(value.get('id')).getValue(nativeJsonDomTypes.string);
const side = (flow, key) => text(flow.get(key)?.get('id') ?? null);
const ordinal = (left, right) => left === right ? 0 : left === null ? -1 : right === null ? 1 : left < right ? -1 : 1;
function argumentError(error, errors, services) {
    if (!services.ExceptionIs(error, 'ArgumentException'))
        throw error;
    errors.push(services.ExceptionMessage(error));
}
export async function validateNativeWorkflowNodeDraftProperties(resourceCatalog, candidate, baseline, services, signal, current = null) {
    const errors = [], type = candidate.getProperty('stencil').getProperty('id').getString(), properties = candidate.tryGetProperty('properties');
    if (properties?.valueKind !== 'Object')
        return ['Node properties must be an object.'];
    const contract = await loadNativeWorkflowNodeBuildContract(resourceCatalog, type, services.ContractPrimitives, signal), changes = new Obj([], undefined, services.JsonDomHashContext), original = baseline?.tryGetProperty('properties');
    for (const property of properties.enumerateObject()) {
        const previous = original?.valueKind === 'Object' ? original.tryGetProperty(property.name) : undefined;
        if (previous !== undefined && nativeJsonElementDeepEquals(previous, property.value))
            continue;
        changes.set(property.name, Node.parse(property.value.getRawText(), undefined, {}, services.JsonDomHashContext));
    }
    if (type === 'Loop' && (changes.containsKey('loopType') || changes.containsKey('loopValue')))
        for (const dependency of ['loopType', 'loopValue']) {
            if (changes.containsKey(dependency))
                continue;
            const value = properties.tryGetProperty(dependency);
            if (value !== undefined)
                changes.set(dependency, Node.parse(value.getRawText(), undefined, {}, services.JsonDomHashContext));
        }
    if (type === 'AI' && (changes.containsKey('type') || changes.containsKey('outputVariables')))
        for (const dependency of ['type', 'outputVariables']) {
            if (changes.containsKey(dependency))
                continue;
            const value = properties.tryGetProperty(dependency);
            if (value !== undefined)
                changes.set(dependency, Node.parse(value.getRawText(), undefined, {}, services.JsonDomHashContext));
        }
    for (const issue of validateNativeWorkflowNodePropertySchemas(type, services.SerializeDefaultNodeToElement(changes), contract, services.PropertyPrimitives, true, true))
        errors.push(issue);
    if (current !== null)
        try {
            validateNativeWorkflowGenerateDocumentResources(type, changes, current.Requirements.Request, services);
            if (type === 'Loop' && (changes.containsKey('loopType') || changes.containsKey('loopValue')))
                validateNativeWorkflowLoopListVariableReference(type, n(Node.parse(properties.getRawText(), undefined, {}, services.JsonDomHashContext)).asObject(), current.Requirements.ContextScope);
            const taskUrl = changes.get('taskurl');
            if (taskUrl instanceof Value) {
                const url = taskUrl.tryGetValue(nativeJsonDomTypes.string);
                if (url.success && !isBuilderWhitespace(url.value ?? ''))
                    for (const issue of getNativeWorkflowTaskFormReferenceErrors(current.Requirements.ContextScope, type, properties, services.DirectContext))
                        errors.push(issue);
            }
        }
        catch (error) {
            argumentError(error, errors, services);
        }
    return errors;
}
export async function validateNativeWorkflowNodeDraftGraph(resourceCatalog, current, services, signal) {
    const errors = [], elements = [], containers = new Map();
    const collect = (nodes, container) => {
        for (const node of n(nodes)) {
            if (!(node instanceof Obj)) {
                errors.push('Graph elements must be objects.');
                continue;
            }
            elements.push(node);
            containers.set(node, container);
            const children = node.get('children');
            if (children instanceof Arr)
                collect(children, text(node.get('id')));
        }
    };
    collect(getNativeWorkflowNodeGraphNodes(n(current.State).Definition, services.JsonDomHashContext), null);
    const baseline = new Map();
    const index = (nodes) => {
        for (const node of where(nodes, value => value instanceof Obj)) {
            const element = node, key = text(element.get('id'));
            if (key !== null)
                baseline.set(key, services.SerializeDefaultNodeToElement(element));
            const children = element.get('children');
            if (children instanceof Arr)
                index(children);
        }
    };
    const before = current.State.DesignerBaseline;
    if (before !== null)
        index(getNativeWorkflowNodeGraphNodes(before, services.JsonDomHashContext));
    const ids = new Set(), byId = new Map();
    for (const element of elements) {
        const key = text(element.get('id'));
        if (isBuilderWhitespace(key ?? '') || ids.has(key))
            errors.push('Graph element identities must be nonempty and unique.');
        else
            ids.add(key);
        if (!isBuilderWhitespace(key ?? '') && !byId.has(key))
            byId.set(key, element);
        if (text(element.get('resourceid')) !== key)
            errors.push(`Element '${key ?? ''}' has conflicting identities.`);
        const value = element.get('stencil')?.get('id'), parsed = value instanceof Value ? value.tryGetValue(nativeJsonDomTypes.string) : null;
        if (!parsed?.success || isBuilderWhitespace(parsed.value ?? ''))
            errors.push(`Element '${key ?? ''}' requires a stencil id.`);
        for (const field of ['incoming', 'outgoing', 'children'])
            if (element.get(field) !== null && !(element.get(field) instanceof Arr))
                errors.push(`Element '${key ?? ''}' ${field} must be an array.`);
    }
    if (errors.length === 0)
        for (const element of elements) {
            const key = id(element), prior = baseline.get(key);
            if (prior !== undefined && !nativeJsonElementDeepEquals(prior.getProperty('stencil'), services.SerializeDefaultNodeToElement(element.get('stencil'))))
                errors.push(`Element '${key}' cannot change stencil during a draft update.`);
            if (stencil(element) === 'SequenceFlow' && (element.get('source')?.get('id') == null || element.get('target')?.get('id') == null))
                errors.push(`SequenceFlow '${key}' requires source and target identities.`);
            for (const field of ['source', 'target']) {
                const reference = element.get(field);
                if (!(reference instanceof Obj))
                    continue;
                const target = text(reference.get('id'));
                if (target === null)
                    continue;
                if (!ids.has(target))
                    errors.push(`Element '${key}' references missing ${field} '${target}'.`);
                else {
                    const targetElement = n(byId.get(target)), loopBodyStart = field === 'source' && containers.get(element) === target && stencil(targetElement) === 'LoopBody';
                    if (!loopBodyStart && containers.get(element) !== containers.get(targetElement))
                        errors.push(`Element '${key}' cannot reference ${field} '${target}' across container boundaries.`);
                }
            }
            for (const field of ['incoming', 'outgoing']) {
                const references = element.get(field);
                if (!(references instanceof Arr))
                    continue;
                for (const reference of where(references, value => value instanceof Obj)) {
                    const target = text(reference.get('id'));
                    if (target === null || !ids.has(target))
                        errors.push(`Element '${key}' contains a dangling ${field} reference.`);
                }
            }
            for (const issue of await validateNativeWorkflowNodeDraftProperties(resourceCatalog, services.SerializeDefaultNodeToElement(element), baseline.get(key) ?? null, services, signal, current))
                errors.push(issue);
        }
    if (n(current.State.PendingFormulaArtifacts).size > 0 || n(current.State.PendingExpressionArtifacts).size > 0)
        errors.push('Apply pending delegated artifacts before saving the draft.');
    const warnings = [];
    for (const element of elements)
        for (const warning of getNativeWorkflowNodeExecutionConfigurationWarnings(element))
            warnings.push(warning);
    if (errors.length === 0) {
        const requirements = current.Requirements, strict = await validateNativeWorkflowNodes(resourceCatalog, new NativeWorkflowNodeAgentContext(current.Execution, new NativeWorkflowNodeAgentRequirements(requirements.Request, requirements.ContextScope, false, requirements.RequiredNodeTypes, requirements.ConsumedVariables), current.State, current.Bindings), services, signal), report = serializeNativeWorkflowNodeStrictContent(strict.Content);
        for (const field of ['errors', 'warnings']) {
            const issues = report.tryGetProperty(field);
            if (issues !== undefined)
                for (const issue of issues.enumerateArray())
                    warnings.push(issue.getString());
        }
    }
    const valid = errors.length === 0;
    return new NativeToolExecutionResult(new NativeWorkflowNodeDraftValidationContent(valid, errors, warnings, valid && warnings.length === 0), null, valid ? NativeToolExecutionStatus.Completed : NativeToolExecutionStatus.Rejected);
}
export async function validateNativeWorkflowNodes(resourceCatalog, current, services, signal) {
    signal?.throwIfAborted();
    if (n(current.Requirements).IsDesignerDraft)
        return await validateNativeWorkflowNodeDraftGraph(resourceCatalog, current, services, signal);
    const all = getNativeWorkflowNodeGraphNodes(current.State.Definition, services.JsonDomHashContext), errors = [], failures = [...concat(current.State.FormulaDelegationFailures, current.State.ExpressionDelegationFailures)]
        .sort(([left], [right]) => ordinal(left, right)), warnings = failures.map(([key, value]) => `Delegation for '${key}' failed with ${n(value).Code ?? ''}: ${n(value).Message ?? ''}`), elements = [...select(all, item => n(item).asObject())], ids = [...select(descendantsNativeWorkflowValidationElements(elements), item => text(n(item).get('id')) ?? '')];
    if (ids.some(value => isBuilderWhitespace(value)))
        errors.push('Every graph element must have a non-empty id.');
    if (new Set(ids).size !== ids.length)
        errors.push('Graph element ids must be unique.');
    for (const element of descendantsNativeWorkflowValidationElements(elements)) {
        const key = text(n(element).get('id')), resourceId = text(n(element).get('resourceid'));
        if (isBuilderWhitespace(resourceId ?? ''))
            errors.push(`Graph element '${key ?? ''}' must have a non-empty resourceid.`);
        else if (key !== resourceId)
            errors.push(`Graph element '${key ?? ''}' must use the same id and resourceid.`);
    }
    if (errors.length > 0)
        return new NativeToolExecutionResult(new NativeWorkflowNodeIdentityValidationContent(false, errors, warnings, []), null, NativeToolExecutionStatus.Rejected);
    const nodes = elements.filter(item => stencil(item) !== 'SequenceFlow'), flows = elements.filter(item => stencil(item) === 'SequenceFlow');
    for (const loop of where(nodes, item => stencil(item) === 'Loop'))
        try {
            validateNativeWorkflowLoopListVariableReference('Loop', loop.get('properties')?.asObject() ?? new Obj([], undefined, services.JsonDomHashContext), current.Requirements.ContextScope);
        }
        catch (error) {
            argumentError(error, errors, services);
        }
    for (const [flow, insideLoopBody] of enumerateNativeWorkflowSequenceFlows(all))
        try {
            const value = flow.get('properties')?.get('conditioninfo');
            validateNativeWorkflowSequenceDirectReferences(value instanceof Arr ? value : new Arr([], undefined, services.JsonDomHashContext), current.Requirements.ContextScope, insideLoopBody);
        }
        catch (error) {
            argumentError(error, errors, services);
        }
    const nodeIds = new Set(nodes.map(id)), flowsById = services.ToDictionaryOrdinal(flows, id), aliases = services.ToDictionaryOrdinalWithValue(nativeListEnumerable(current.State.Elements), pair => n(pair[1]).Id, pair => pair[0]);
    validateNativeWorkflowContentListSelections(nodes, aliases, errors, services);
    if (nodes.length === 0)
        errors.push('The graph must contain at least one workflow node.');
    for (const start of where(nodes, item => stencil(item) === 'StartNoneEvent')) {
        const startId = id(start), alias = services.GetValueOrDefault(aliases, startId, startId);
        if (flows.some(flow => side(flow, 'target') === startId))
            errors.push(`StartNoneEvent '${alias}' must not have incoming SequenceFlows. Recall and resubmission are platform-native behavior and must not be modeled as a connection back to StartNoneEvent.`);
    }
    for (const flow of flows) {
        const flowId = id(flow), source = side(flow, 'source'), target = side(flow, 'target');
        if (source === null || !nodeIds.has(source))
            errors.push(`SequenceFlow '${flowId}' has an invalid source.`);
        else if (!hasNativeWorkflowGraphReference(findNativeWorkflowNodeGraphElement(all, source).get('outgoing')?.asArray() ?? null, flowId))
            errors.push(`SequenceFlow '${flowId}' is missing from its source outgoing references.`);
        if (target === null || !nodeIds.has(target))
            errors.push(`SequenceFlow '${flowId}' has an invalid target.`);
        else if (!hasNativeWorkflowGraphReference(findNativeWorkflowNodeGraphElement(all, target).get('incoming')?.asArray() ?? null, flowId))
            errors.push(`SequenceFlow '${flowId}' is missing from its target incoming references.`);
        const conditions = flow.get('properties')?.get('conditioninfo');
        if (conditions instanceof Arr) {
            const counts = new Map();
            for (const row of where(conditions, item => item instanceof Obj)) {
                const key = text(row.get('key'));
                counts.set(key, (counts.get(key) ?? 0) + 1);
            }
            if ([...counts].some(([key, count]) => isBuilderWhitespace(key ?? '') || count > 1))
                errors.push(`SequenceFlow '${flowId}' condition keys must be nonempty and unique.`);
            for (let index = 0; index < conditions.count; index++) {
                const condition = conditions.get(index);
                if (!(condition instanceof Obj))
                    continue;
                for (const operand of ['left', 'right']) {
                    const value = condition.get(operand);
                    if (!(value instanceof Value))
                        continue;
                    const expression = value.tryGetValue(nativeJsonDomTypes.string);
                    if (expression.success && isBuilderWhitespace(expression.value ?? ''))
                        errors.push(`SequenceFlow '${flowId}' conditioninfo[${services.FormatInt32CurrentCulture(index)}].${operand} must be populated through workflow_nodes_delegate_expression.`);
                }
            }
        }
    }
    const duplicates = [], bySource = new Map();
    for (const flow of flows) {
        const source = side(flow, 'source'), target = side(flow, 'target');
        let targets = bySource.get(source);
        if (targets === undefined) {
            targets = new Map();
            bySource.set(source, targets);
        }
        let group = targets.get(target);
        if (group === undefined) {
            group = { source, target, flows: [] };
            targets.set(target, group);
            duplicates.push(group);
        }
        group.flows.push(flow);
    }
    for (const group of duplicates)
        if (group.source !== null && group.target !== null && group.flows.length > 1) {
            const labels = [...select(select(group.flows, id), key => services.GetValueOrDefault(aliases, key, key))].sort(ordinal);
            errors.push(`SequenceFlows '${labels.join("', '")}' connect the same source and target. Two workflow nodes may have at most one directed SequenceFlow between them.`);
        }
    for (const node of nodes) {
        const nodeId = id(node);
        for (const reference of node.get('incoming')?.asArray() ?? new Arr([], undefined, services.JsonDomHashContext)) {
            const flowId = text(reference?.get('id') ?? null);
            if (flowId === null || !flowsById.has(flowId) || side(n(flowsById.get(flowId)), 'target') !== nodeId)
                errors.push(`Node '${nodeId}' has an invalid incoming reference '${flowId ?? ''}'.`);
        }
        for (const reference of node.get('outgoing')?.asArray() ?? new Arr([], undefined, services.JsonDomHashContext)) {
            const flowId = text(reference?.get('id') ?? null), validRootFlow = flowId !== null && flowsById.has(flowId) && side(n(flowsById.get(flowId)), 'source') === nodeId, validBody = flowId !== null && isNativeWorkflowLoopBodyOutgoingFlow(node, nodeId, flowId);
            if (!validRootFlow && !validBody)
                errors.push(`Node '${nodeId}' has an invalid outgoing reference '${flowId ?? ''}'.`);
        }
    }
    const positions = new Map(), collocated = [];
    for (const node of nodes) {
        const position = node.get('position');
        if (!(position instanceof Obj) || position.get('x') === null || position.get('y') === null) {
            const key = text(node.get('id')) ?? '';
            errors.push(`Node '${services.GetValueOrDefault(aliases, key, key)}' has no position.`);
            continue;
        }
        const x = n(position.get('x')).getValue(nativeJsonDomTypes.double), y = n(position.get('y')).getValue(nativeJsonDomTypes.double);
        let rows = positions.get(x);
        if (rows === undefined) {
            rows = new Map();
            positions.set(x, rows);
        }
        let group = rows.get(y);
        if (group === undefined) {
            group = { x, y, nodes: [] };
            rows.set(y, group);
            collocated.push(group);
        }
        group.nodes.push(node);
    }
    const conflicts = collocated.filter(group => group.nodes.length > 1).sort((left, right) => services.CompareDouble(left.x, right.x) || services.CompareDouble(left.y, right.y))
        .map(group => new NativeWorkflowNodePositionConflict(group.x, group.y, group.nodes.map(node => { const key = id(node); return new NativeWorkflowNodePositionConflictMember(services.GetValueOrDefault(aliases, key, key), key, stencil(node)); }).sort((left, right) => ordinal(left.alias, right.alias))));
    for (const conflict of conflicts)
        errors.push(`Workflow nodes '${conflict.nodes.map(node => node.alias).join("', '")}' share position (${services.FormatDoubleInvariant(conflict.x)}, ${services.FormatDoubleInvariant(conflict.y)}).`);
    validateNativeWorkflowTaskOutcomeFlows(nodes, flows, aliases, errors, services);
    for (const issue of findNativeWorkflowDirectTaskOutcomeRoutingErrors(nodes, flows, aliases, services))
        errors.push(issue);
    validateNativeWorkflowSignalEventBranches(nodes, flows, aliases, errors, services);
    validateNativeWorkflowEquivalentNormalEndNodes(nodes, aliases, errors, services);
    validateNativeWorkflowLoopTopology(nodes, aliases, errors, services);
    validateNativeWorkflowLoopBodyConnections(nodes, flows, aliases, errors, services);
    validateNativeWorkflowOrdinaryReachabilityAndRoutingNodes(nodes, flows, aliases, errors, services);
    validateNativeWorkflowRequiredNodeTypes(nodes, current.Requirements.RequiredNodeTypes, errors);
    for (const element of elements) {
        const key = text(element.get('id')) ?? '', alias = services.GetValueOrDefault(aliases, key, key);
        for (const issue of await validateNativeWorkflowNodeElementProperties(resourceCatalog, current, services.SerializeDefaultNodeToElement(element), alias, services, signal))
            errors.push(issue);
    }
    for (const runId of [...n(current.State.PendingFormulaArtifacts).keys()].sort(ordinal))
        errors.push(`Formula Artifact '${runId}' is pending and must be applied through workflow_nodes_apply_formula before validation can succeed.`);
    for (const runId of [...n(current.State.PendingExpressionArtifacts).keys()].sort(ordinal)) {
        const target = services.GetValueOrDefault(current.State.PendingExpressionTargets, runId, null) ?? 'its delegated target';
        errors.push(`Expression Artifact '${runId}' for '${target}' is pending and must be applied through workflow_nodes_apply_expression before validation can succeed.`);
    }
    for (const target of [...nativeListEnumerable(current.State.RequiredExpressionTargets)].sort(ordinal))
        errors.push(`Workflow expression target '${target ?? ''}' is required and must be populated through workflow_nodes_delegate_expression before validation can succeed.`);
    const valid = errors.length === 0;
    return new NativeToolExecutionResult(new NativeWorkflowNodeStrictValidationContent(valid, errors, warnings, conflicts, new NativeWorkflowNodeValidationMetrics(nodes.length, flows.length)), null, valid ? NativeToolExecutionStatus.Completed : NativeToolExecutionStatus.Rejected);
}
export async function validateNativeWorkflowNodesFromAccessor(resourceCatalog, accessor, contextType, services, signal) {
    return await validateNativeWorkflowNodes(resourceCatalog, getInitializedNativeWorkflowNodeContext(accessor, contextType), services, signal);
}
export class NativeWorkflowNodesValidateTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_validate';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesValidateTool.ToolName; }
    get EventDisplayName() { return 'Validate Workflow Nodes'; }
    get Description() { return 'Validate workflow graph identifiers, references, nested node properties, reachability, and unique node positions.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        return this.bindings.BindHandler(signal => validateNativeWorkflowNodesFromAccessor(this.bindings.GetResourceCatalog(context), this.bindings.GetAgentContext(context), this.bindings.GetNodeContextType(), this.bindings.GetServices(context), signal), [{ Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: false }]);
    }
}
