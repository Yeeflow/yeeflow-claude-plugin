import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomValue as Value, nativeJsonDomTypes as Types, NativeDomainDesignerAddress, NativeDomainDesignerOperationState, nativeJsonElementDeepEquals, nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, singleNativeListSequence as single, allNativeListSequence as all } from '../core/index.js';
import { NativeScopedDesignerDraftDomain } from './native-designer-draft-domain.js';
import { NativeDomainDesignerEditTool, NativeDomainDesignerOperation } from './native-designer-edit-tool.js';
import { NativeDataReportDesignerChatAgentContext, createNativeDataReportDesignerContextType } from './native-data-report-designer-context.js';
import { NativeDataReportDesignerBaseline } from './native-data-report-designer-baseline.js';
import { resolveNativeDataReportDelegationChildResources } from './native-data-report-delegation-tool.js';
import { NativeAgentContextAccessorRuntime } from './native-context-accessor.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalid(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
/** Entire original DataReportDesignerDomain, including every graph/node editing and validation override. */
export class NativeDataReportDesignerDomain extends NativeScopedDesignerDraftDomain {
    Bindings;
    nodeId;
    constructor(Bindings, nodeId = null) {
        super(createNativeDataReportDesignerContextType(Bindings.Context));
        this.Bindings = Bindings;
        this.nodeId = nodeId;
    }
    get RootAgentType() { return 'DataReportDesignerChatAgent'; }
    get ChildAgentType() { return this.nodeId === null ? 'DataReportAgent' : 'DataReportNodePropertyAgent'; }
    ForNode(targetNodeId) { return targetNodeId === null ? this : new NativeDataReportDesignerDomain(this.Bindings, targetNodeId); }
    get Kind() { return 'dataReport'; }
    get EditToolName() { return 'datareport_designer_edit'; }
    ChildResources(context) { return this.nodeId === null ? resolveNativeDataReportDelegationChildResources(this.Bindings.GetDelegationBindings(context)) : null; }
    Target(context) { return new NativeDomainDesignerAddress(this.Kind, n(this.Scope(context)).ReportID); }
    ChildInitialDefinition(definition) { return this.nodeId === null ? this.Bindings.Primitives.SerializeDefaultObjectToElement({ designerDataReportBaseline: definition }) : this.ReadNode(definition); }
    CheckBaseline(context, definition) { this.Bindings.Baseline.ReadResource(definition, n(this.Scope(context)).ReportID); }
    ChildInput(context, definition, requirement) {
        return this.nodeId === null ? this.Bindings.Primitives.SerializeDefaultObject({ operation: 'update', reportId: n(this.Scope(context)).ReportID, requirement, designerDraft: true }) : this.Bindings.Primitives.SerializeDefaultObject({ requirement, node: this.ReadNode(definition) });
    }
    ReadNode(definition) {
        const b = this.Bindings, graph = b.Baseline.IsResource(definition) ? definition : b.Baseline.ReadResource(definition, definition.getProperty('datareport').getProperty('ID').getString());
        const matches = [...where(graph.getProperty('childshapes').enumerateArray(), node => node.getProperty('id').getString() === this.nodeId)];
        if (matches.length !== 1 || matches[0].getProperty('stencil').getProperty('id').getString() === 'SequenceFlow')
            argument('The target must identify one existing Data Report node.');
        return matches[0];
    }
    MaterializeCandidate(baseline, artifact) {
        if (this.nodeId === null)
            return artifact;
        const original = this.ReadNode(baseline).getProperty('properties');
        if (artifact.getProperty('targetNodeId').getString() !== this.nodeId)
            argument('The property result does not match the target node.');
        const properties = artifact.getProperty('properties');
        return nativeJsonElementDeepEquals(original, properties) ? baseline : this.ReplaceProperties(baseline, properties);
    }
    ReplaceProperties(baseline, properties) {
        const b = this.Bindings, p = b.Primitives, candidate = n(Node.parse(baseline.getRawText(), undefined, {}, p.HashContext)).asObject(), resourceOnly = b.Baseline.IsResource(baseline);
        const graph = resourceOnly ? candidate : n(Node.parse(n(n(candidate.get('datareport')).get('Resource')).getValue('System.String'), undefined, {}, p.HashContext)).asObject();
        const target = n(single(n(graph.get('childshapes')).asArray(), node => n(n(node).get('id')).getValue('System.String') === this.nodeId));
        target.set('properties', Node.parse(properties.getRawText(), undefined, {}, p.HashContext));
        if (!resourceOnly)
            n(candidate.get('datareport')).set('Resource', Value.create(graph.toJsonString(), Types.string));
        return p.SerializeDefaultObjectToElement(candidate);
    }
    async PrepareChildInputAsync(context, definition, requirement, impact, ct) {
        const b = this.Bindings, p = b.Primitives, d = p.Dictionary;
        if (this.nodeId === null)
            return impact === null ? this.ChildInput(context, definition, requirement) : p.SerializeDefaultObject({ operation: 'update', reportId: n(this.Scope(context)).ReportID, requirement, designerDraft: true, targetNodeId: impact.TargetNodeId, affectedDownstreamNodeIds: impact.AffectedNodes });
        const node = this.ReadNode(definition), graph = b.Baseline.ReadResource(definition, n(this.Scope(context)).ReportID), lists = d.NewOrdinal();
        const sourceFields = await this.ReadSourceFieldsAsync(context, graph, lists, ct), resolved = await b.Graph.PrepareGraphAsync(graph, context.ResourceCatalog, ct, sourceFields), stencil = node.getProperty('stencil').getProperty('id').getString();
        const factory = context, schema = await factory.ResourceCatalog.GetAsync(b.Schema.ComponentPath(stencil), factory.AllowedResourceScopes, ct) ?? invalid(`The Data Report schema for '${stencil ?? ''}' is unavailable.`);
        const componentSchema = new NativeJsonElement(schema.Content), inputs = select(where(this.Connections(graph), flow => flow.Target === this.nodeId), flow => ({ flowId: flow.Id, sourceNodeId: flow.Source,
            fields: select(d.Get(n(resolved.Graph).NodeFields, flow.Source), field => ({ Id: n(field).Id, Name: field.Name, Type: field.Type, Rules: field.Rules, controlType: field.ControlType })) }));
        const sourceListFields = stencil === 'input' ? d.Get(lists, node.getProperty('properties').getProperty('listId').getString()).Fields : null;
        return p.SerializeDefaultObject({ requirement, node, inputs, sourceListFields, componentSchema });
    }
    async ValidateChildChangesAsync(context, child, baseline, candidate, ct) {
        const original = this.ReadNode(baseline), stencil = original.getProperty('stencil').getProperty('id').getString();
        if (stencil !== 'input' && stencil !== 'filter')
            return;
        const before = original.getProperty('properties'), after = this.ReadNode(candidate).getProperty('properties');
        if (this.SameProperty(before, after, 'conditions') && this.SameProperty(before, after, 'filters'))
            return;
        const factory = context, store = factory.AgentContextStore ?? invalid('Filter edits require a persisted child Agent context.');
        const childContext = await NativeAgentContextAccessorRuntime.LoadAsync(child.Task, store, factory.ContextRegistry, this.Bindings.ContextAccessorHost, ct), compiled = childContext.GetRequired(this.Bindings.NodeContextType).NodePropertyState;
        const conditions = compiled.CompiledConditions;
        let proposed;
        if (conditions === null || (proposed = after.tryGetProperty('conditions')) === undefined || !nativeJsonElementDeepEquals(conditions, proposed))
            argument('Filter changes must match the result of datareport_edit_node_filter.');
        if (stencil === 'filter') {
            const filters = compiled.CompiledFilters, runtime = filters === null ? undefined : after.tryGetProperty('filters');
            if (filters === null || runtime === undefined || !nativeJsonElementDeepEquals(filters, runtime))
                argument('Filter changes must match the result of datareport_edit_node_filter.');
        }
    }
    SameProperty(before, after, name) {
        const previous = before.tryGetProperty(name);
        if (previous === undefined)
            return after.tryGetProperty(name) === undefined;
        const value = after.tryGetProperty(name);
        return value !== undefined && nativeJsonElementDeepEquals(previous, value);
    }
    async AssessNodeEditAsync(context, baseline, candidate, ct) {
        const b = this.Bindings, p = b.Primitives, d = p.Dictionary, before = b.Baseline.ReadResource(baseline, n(this.Scope(context)).ReportID), after = b.Baseline.ReadResource(candidate, n(this.Scope(context)).ReportID), lists = d.NewOrdinal();
        const beforeFields = await this.ReadSourceFieldsAsync(context, before, lists, ct), afterFields = await this.ReadSourceFieldsAsync(context, after, lists, ct);
        const original = await b.Graph.PrepareGraphAsync(before, context.ResourceCatalog, ct, beforeFields, this.nodeId), updated = await b.Graph.PrepareGraphAsync(after, context.ResourceCatalog, ct, afterFields, this.nodeId);
        const normalizedProperties = this.ReadNode(updated.Resource).getProperty('properties'), originalProperties = this.ReadNode(baseline).getProperty('properties'), requestedProperties = this.ReadNode(candidate).getProperty('properties'), merged = n(Node.parse(originalProperties.getRawText(), undefined, {}, p.HashContext)).asObject();
        for (const property of originalProperties.enumerateObject())
            if (requestedProperties.tryGetProperty(property.name) === undefined)
                merged.remove(property.name);
        for (const property of requestedProperties.enumerateObject()) {
            const value = originalProperties.tryGetProperty(property.name);
            if (value === undefined || !nativeJsonElementDeepEquals(value, property.value))
                merged.set(property.name, Node.parse(normalizedProperties.getProperty(property.name).getRawText(), undefined, {}, p.HashContext));
        }
        const normalizedCandidate = this.ReplaceProperties(baseline, p.SerializeDefaultObjectToElement(merged));
        if (this.SameInputContract(original.Graph, updated.Graph))
            return { Candidate: normalizedCandidate, AffectedNodes: [] };
        const edges = p.ToLookupOrdinal(this.Connections(before), flow => flow.Source, flow => flow.Target), visited = new Set([this.nodeId]), pending = p.NewQueue();
        pending.Enqueue(this.nodeId);
        for (let source = pending.TryDequeue(); source.Found; source = pending.TryDequeue())
            for (const target of edges.Get(source.Value))
                if (!visited.has(target)) {
                    visited.add(target);
                    pending.Enqueue(target);
                }
        visited.delete(this.nodeId);
        return { Candidate: normalizedCandidate, AffectedNodes: [...visited] };
    }
    SameInputContract(before, after) {
        const b = this.Bindings;
        return b.Baseline.SameOutput(b.Baseline.OutputFields(before), b.Baseline.OutputFields(after)) && all(b.Primitives.Zip(n(before).OutputFields, n(after).OutputFields), pair => all(['fieldName', 'source', 'src'], property => {
            const first = this.ReadLineage(pair.First, property);
            if (first === null)
                return this.ReadLineage(pair.Second, property) === null;
            const second = this.ReadLineage(pair.Second, property);
            return second !== null && nativeJsonElementDeepEquals(first, second);
        }));
    }
    ReadLineage(field, property) { return n(field).Definition.valueKind === 'Object' ? field.Definition.tryGetProperty(property) ?? null : null; }
    Connections(graph) {
        return select(where(graph.getProperty('childshapes').enumerateArray(), shape => shape.getProperty('stencil').getProperty('id').getString() === 'SequenceFlow'), flow => ({ Id: flow.getProperty('id').getString(), Source: flow.getProperty('source').getProperty('id').getString(), Target: flow.getProperty('target').getProperty('id').getString() }));
    }
    async ValidateAsync(context, baseline, candidate, ct) {
        const b = this.Bindings, d = b.Primitives.Dictionary;
        b.Baseline.ValidatePreservedMetadata(baseline, candidate, n(this.Scope(context)).ReportID);
        const graph = b.Baseline.ReadResource(candidate, n(this.Scope(context)).ReportID), lists = d.NewOrdinal(), sourceFields = await this.ReadSourceFieldsAsync(context, graph, lists, ct), prepared = await b.Graph.PrepareGraphAsync(graph, context.ResourceCatalog, ct, sourceFields);
        if (!b.Baseline.IsResource(baseline)) {
            const originalGraph = b.Baseline.ReadResource(baseline, n(this.Scope(context)).ReportID), originalFields = await this.ReadSourceFieldsAsync(context, originalGraph, lists, ct), originalPrepared = await b.Graph.PrepareGraphAsync(originalGraph, context.ResourceCatalog, ct, originalFields);
            if (!b.Baseline.SameOutput(b.Baseline.OutputFields(originalPrepared.Graph), b.Baseline.OutputFields(prepared.Graph)))
                argument('This designer cannot change backing fields. Keep the existing output fields unchanged.');
        }
        return NativeToolExecutionResult.Ok();
    }
    async ReadSourceFieldsAsync(context, graph, lists, ct) {
        const p = this.Bindings.Primitives, d = p.Dictionary, fieldsByNode = d.NewOrdinal();
        for (const node of where(graph.getProperty('childshapes').enumerateArray(), node => node.getProperty('stencil').getProperty('id').getString() === 'input')) {
            const properties = node.getProperty('properties'), nodeId = node.getProperty('id').getString(), listId = properties.getProperty('listId').getString(), found = d.TryGet(lists, listId);
            let list = found.Value;
            if (!found.Found) {
                list = await (context.HostServices.DataLists ?? argument('The host must provide Data List metadata to validate the report draft.')).GetDataListMetadataAsync(listId, ct) ?? argument(`Source List '${listId ?? ''}' was not found.`);
                d.Add(lists, listId, list);
            }
            if (n(list).ListId !== listId || list.AppId !== p.GetInt32(properties.getProperty('appId')) || list.ListSetId !== properties.getProperty('listSetId').getString())
                argument(`Data Source '${nodeId ?? ''}' does not match its authoritative List identity.`);
            for (const selected of properties.getProperty('fields').enumerateArray()) {
                const field = p.SingleOrDefault(n(list).Fields, field => n(field).FieldName === selected.getProperty('fieldName').getString());
                if (field === null || field.Type !== selected.getProperty('type').getString())
                    argument(`Data Source '${nodeId ?? ''}' selects an unknown field or a different authoritative field type.`);
            }
            d.Add(fieldsByNode, nodeId, [...select(n(list).Fields, field => n(field).FieldName)]);
        }
        return fieldsByNode;
    }
}
export const nativeDataReportDesignerEditParameters = [{ Name: 'requirement', ClrType: 'System.String', Description: null, Optional: false }, { Name: 'nodeId', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null }];
/** Complete original edit wrapper; the actual sole generic base owns the continuation/policy/client operation. */
export class NativeDataReportDesignerEditTool extends NativeDomainDesignerEditTool {
    editorBindings;
    DomainBindings;
    constructor(platform, editorBindings, DomainBindings) {
        super(platform, new NativeDataReportDesignerDomain(DomainBindings), editorBindings);
        this.editorBindings = editorBindings;
        this.DomainBindings = DomainBindings;
    }
    get EventDisplayName() { return 'Edit Data Report Draft'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(factory) {
        const context = this.editorBindings.GetFactoryContext(factory);
        return this.editorBindings.BindNodeRequirementHandler((requirement, nodeId = null) => requirement === null || isBuilderWhitespace(requirement) || nodeId !== null && isBuilderWhitespace(nodeId)
            ? NativeToolExecutionResult.Reject('INVALID_ARGUMENT', 'Provide a requirement and, for a node edit, a nonempty nodeId.')
            : NativeDomainDesignerOperation.Read(new NativeDomainDesignerOperationState(new NativeDataReportDesignerDomain(this.DomainBindings).Target(context), requirement, { NodeId: nodeId })), nativeDataReportDesignerEditParameters);
    }
}
