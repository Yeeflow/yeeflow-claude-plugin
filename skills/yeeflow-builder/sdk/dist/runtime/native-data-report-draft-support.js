import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as JsonNode, NativeJsonDomValue as Value, nativeJsonDomTypes as Types, nativeJsonElementDeepEquals, nativeDataListMetadataJsonTypes, nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, filterNativeListSequence as where, singleNativeListSequence as single, anyNativeListSequence as any, allNativeListSequence as all, NativeDataReportGraphDraft, NativeDataReportDraftNode, NativeDataReportDraftField, NativeDataReportDraftOperation, NativeDataReportDraftSupportCore, nativeDataReportDraftStateError as invalid } from '../core/index.js';
import { NativeDataReportAgentContextRuntime, getNativeDataReportBaselineResource, bindNativeDataReportStateInterface } from './native-data-report-agent-context.js';
import { isBuilderWhitespace as importedBlank } from '../contracts/text.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Entire Source context/state/IO members; no private context store or mutation protocol is introduced. */
export class NativeDataReportDraftSupport {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Baseline(agent) { return getNativeDataReportBaselineResource(agent.DataReportState, agent.Bindings.DesignerBaseline); }
    WithState(current, initializer) {
        const operations = current.Bindings.State;
        return bindNativeDataReportStateInterface(operations.WithRecord(current.State, initializer), operations, current.Bindings.DesignerBaseline);
    }
    EnsureCanAuthor(accessor) {
        const agent = accessor.GetRequired(this.Bindings.ContextType), operation = agent.Requirements.Operation;
        if (operation !== null && operation !== 'create' && operation !== 'update')
            argument('Data Report operation must be create or update.');
        if (agent.Requirements.Operation === 'update' && !agent.DataReportState.IsEditingExisting)
            argument('Call datareport_load with the trusted reportId before preparing an update.');
        if (agent.DataReportState.FinalizedDraftId !== null || agent.DataReportState.Definition !== null && !agent.DataReportState.IsEditingExisting)
            argument('This Data Report definition has already been finalized.');
        if (agent.Requirements.Operation === 'create' && agent.DataReportState.Definition !== null)
            argument('A create operation cannot reuse an existing report.');
    }
    RequiredDraft(accessor) {
        return accessor.GetRequired(this.Bindings.ContextType).DataReportState.Draft ?? argument('Call datareport_prepare_graph before delegating component work.');
    }
    async PrepareAsync(context, resource, sourceFilterNodeIds, cancellationToken) {
        const b = this.Bindings, core = b.Core, p = core.Primitives, d = p.Dictionary, agent = context.AgentContext.GetRequired(b.ContextType);
        let normalized = b.Layout.Apply(resource, this.Baseline(agent)).Resource;
        b.Graph.Core.ValidateSourceSuccessors(normalized);
        const draftId = p.ToHexString(p.Sha256HashData(p.Utf8GetBytes(normalized.getRawText() + p.SerializeDefault(p.OrderOrdinal(sourceFilterNodeIds), { kind: 'array', element: { kind: 'string' }, collection: 'System.Linq.IOrderedEnumerable`1' }))));
        const registered = agent.DataReportState.Draft;
        if (registered !== null) {
            if (registered.DraftId !== draftId)
                argument('The graph is frozen. Do not replace its components, fields or mappings after registration.');
            return registered;
        }
        const existingResource = this.Baseline(agent), generator = context.IdGenerator, nextStringId = generator.NextStringId;
        const identities = b.Identity.Normalize(normalized, existingResource, () => nextStringId.call(generator), true);
        normalized = identities.Resource;
        sourceFilterNodeIds = [...select(sourceFilterNodeIds, id => p.GetValueOrDefaultWithDefault(identities.Replacements, id, id))];
        let shapes = [...normalized.getProperty('childshapes').enumerateArray()];
        const sourceFields = d.NewOrdinal();
        const lists = d.ToOrdinal(p.DistinctByDefault(select(agent.Requirements.SourceLists, resource => n(resource).GetData(nativeDataListMetadataJsonTypes.DataListMetadata, b.ExternalSerialization)
            ?? invalidData('The verified report source has no Data List metadata.')), list => list.ListId), list => list.ListId, list => list);
        const sourceRoot = n(JsonNode.parse(normalized.getRawText(), undefined, {}, p.HashContext)).asObject();
        for (const [sourceIndex, shape] of shapes.entries()) {
            if (core.Stencil(shape) !== 'input')
                continue;
            const properties = shape.getProperty('properties'), listId = properties.getProperty('listId').getString(), found = d.TryGet(lists, listId);
            let list = found.Value;
            if (!found.Found) {
                const service = context.HostServices.DataLists ?? argument('The host must provide Data List metadata to prepare a graph.');
                list = await service.GetDataListMetadataAsync(listId, cancellationToken) ?? argument(`Source List '${listId ?? ''}' was not found.`);
                d.Add(lists, listId, list);
            }
            if (n(list).ListId !== listId || list.AppId !== p.GetInt32(properties.getProperty('appId')) || list.ListSetId !== properties.getProperty('listSetId').getString())
                argument(`Data Source '${core.Id(shape) ?? ''}' does not match its authoritative List identity.`);
            let fieldIndex = 0;
            for (const field of properties.getProperty('fields').enumerateArray()) {
                const location = `Data Source '${core.Id(shape) ?? ''}' (${properties.getProperty('name').getString() ?? ''}), field '${core.Id(field) ?? ''}', /childshapes/${p.FormatInt32CurrentCulture(sourceIndex)}/properties/fields/${p.FormatInt32CurrentCulture(fieldIndex)}`;
                const fieldName = field.tryGetProperty('fieldName');
                if (fieldName === undefined || fieldName.valueKind !== 'String' || importedBlank(fieldName.getString()))
                    argument(location + '/fieldName: supply an authoritative List fieldName.');
                const original = p.SingleOrDefault(n(list).Fields, candidate => n(candidate).FieldName === fieldName.getString()) ?? argument(`${location}/fieldName: unknown List field '${fieldName.getString() ?? ''}'.`);
                const fieldType = field.tryGetProperty('type');
                if (fieldType === undefined) {
                    const authored = n(n(n(n(sourceRoot.get('childshapes')).get(sourceIndex)).get('properties')).get('fields'));
                    n(authored.get(fieldIndex)).set('type', Value.create(original.Type, Types.string));
                }
                else if (fieldType.valueKind !== 'String' || original.Type !== fieldType.getString())
                    argument(`${location}/type: List field '${original.FieldName ?? ''}' must use authoritative type '${original.Type ?? ''}'.`);
                fieldIndex++;
            }
            d.Add(sourceFields, core.Id(shape), n(list).Fields);
        }
        normalized = p.SerializeDefaultToElement(sourceRoot, { kind: 'object', name: 'System.Text.Json.Nodes.JsonObject', members: [] });
        const conditionFields = d.ToOrdinal(sourceFields, pair => pair[0], pair => [...select(pair[1], field => n(field).FieldName)]);
        const prepared = await b.Graph.PrepareGraphAsync(normalized, context.ResourceCatalog, cancellationToken, conditionFields);
        normalized = prepared.Resource;
        const graph = prepared.Graph;
        shapes = [...normalized.getProperty('childshapes').enumerateArray()];
        if ([...p.DistinctOrdinal(sourceFilterNodeIds)].length !== n(sourceFilterNodeIds).length || any(sourceFilterNodeIds, id => !d.ContainsKey(sourceFields, id)))
            argument('sourceFilterNodeIds must contain unique Data Source node IDs from this graph.');
        let existing = d.NewOrdinal();
        const baselineResource = this.Baseline(agent);
        if (baselineResource !== null) {
            const document = new NativeJsonDocument(baselineResource);
            try {
                existing = d.ToOrdinal(document.rootElement.getProperty('childshapes').enumerateArray(), shape => core.Id(shape), shape => shape.clone());
            }
            finally {
                document.dispose();
            }
        }
        const operations = [], nodes = [];
        for (const shape of where(shapes, shape => core.Stencil(shape) !== 'SequenceFlow')) {
            const id = core.Id(shape), stencil = core.Stencil(shape), properties = shape.getProperty('properties');
            const inputs = [...select(where(shapes, flow => core.Stencil(flow) === 'SequenceFlow' && core.Id(flow.getProperty('target')) === id), flow => core.Id(flow.getProperty('source')))];
            nodes.push(new NativeDataReportDraftNode(id, stencil, inputs, [...select(d.Get(n(graph).NodeFields, id), field => new NativeDataReportDraftField(n(field).Id, field.Name, field.ControlType, field.Rules))], d.GetValueOrDefault(sourceFields, id) ?? []));
            if (stencil === 'input' || stencil === 'filter') {
                const conditions = properties.getProperty('conditions'), old = d.TryGet(existing, id), unchanged = old.Found && core.Stencil(old.Value) === stencil && nativeJsonElementDeepEquals(conditions, old.Value.getProperty('properties').getProperty('conditions'));
                if (conditions.getArrayLength() > 0 && !unchanged)
                    argument(`Leave new conditions for '${id ?? ''}' empty and delegate them after graph registration.`);
                const isNewFilter = stencil === 'filter' && conditions.getArrayLength() === 0 && !unchanged;
                if (isNewFilter || p.ContainsOrdinal(sourceFilterNodeIds, id))
                    operations.push(new NativeDataReportDraftOperation(id, 'filter'));
            }
            if (stencil !== 'map')
                continue;
            for (const field of where(properties.getProperty('fields').enumerateArray(), field => field.getProperty('type').getString() === 'calculated')) {
                const formula = field.getProperty('rules').getProperty('calculated'), old = d.TryGet(existing, id);
                const oldField = old.Found && core.Stencil(old.Value) === 'map' ? p.SingleOrDefaultValue(where(old.Value.getProperty('properties').getProperty('fields').enumerateArray(), candidate => core.Id(candidate) === core.Id(field) && candidate.getProperty('type').getString() === 'calculated')) : null;
                if (formula.getArrayLength() === 0 && oldField === null)
                    operations.push(new NativeDataReportDraftOperation(id, 'formula', core.Id(field)));
                else if (oldField === null || !nativeJsonElementDeepEquals(field.getProperty('rules'), oldField.getProperty('rules')))
                    argument(`Leave new formula '${core.Id(field) ?? ''}' empty and delegate it after graph registration.`);
            }
        }
        const draft = p.InitializeRecord(new NativeDataReportGraphDraft(draftId, normalized, nodes, operations), () => ({ ResourceHash: core.HashResource(normalized), BaselineResourceHash: (() => { const baseline = this.Baseline(agent); return baseline === null ? null : core.HashResource(baseline); })() }));
        await context.AgentContext.UpdateStateAsync(b.ContextType, current => this.WithState(current, () => ({ Draft: draft })), cancellationToken);
        return draft;
    }
    async BindChildAsync(accessor, draftId, targetKey, runId, requirementHash, cancellationToken) {
        const b = this.Bindings, p = b.Core.Primitives;
        await accessor.UpdateStateAsync(b.ContextType, current => {
            const draft = current.DataReportState.Draft ?? invalid('The Data Report draft was lost while creating a child.');
            if (draft.DraftId !== draftId)
                invalid('The Data Report draft changed during delegation.');
            return this.WithState(current, () => ({ Draft: p.WithRecord(draft, () => ({ Operations: [...select(draft.Operations, operation => n(operation).TargetKey === targetKey ? p.WithRecord(operation, () => ({ ChildRunId: runId, RequirementHash: requirementHash })) : operation)] })) }));
        }, cancellationToken);
    }
    async EnsureOperationAsync(accessor, nodeId, fieldId, kind, mode, cancellationToken) {
        const b = this.Bindings, core = b.Core, p = core.Primitives;
        let registered = null;
        await accessor.UpdateStateAsync(b.ContextType, current => {
            const draft = current.DataReportState.Draft ?? argument('Prepare the existing Data Report before modifying a component.');
            core.ValidateIntegrity(draft);
            const node = p.SingleOrDefault(draft.Nodes, node => n(node).NodeId === nodeId) ?? argument(`Unknown draft component '${nodeId ?? ''}'.`);
            if (kind === 'filter' && node.Stencil !== 'input' && node.Stencil !== 'filter')
                argument('Filter changes require a Data Source or Data Filter component.');
            if (kind === 'formula') {
                if (node.Stencil !== 'map' || fieldId === null || all(node.Fields, field => n(field).Id !== fieldId))
                    argument('Formula changes require an existing calculated Field Settings field.');
                const field = single(core.FindNode(draft.Resource, nodeId).getProperty('properties').getProperty('fields').enumerateArray(), item => core.Id(item) === fieldId);
                if (field.getProperty('type').getString() !== 'calculated')
                    argument(`Field '${fieldId ?? ''}' is not calculated.`);
            }
            const existing = p.SingleOrDefault(draft.Operations, operation => n(operation).NodeId === nodeId && operation.FieldId === fieldId);
            if (existing !== null) {
                if (existing.Kind !== kind)
                    argument('The target is already registered with different mutation semantics.');
                registered = existing.ChildRunId === null && existing.AppliedContentHash === null ? p.WithRecord(existing, () => ({ Mode: mode })) : existing;
                return registered === existing ? current.State : this.WithState(current, () => ({ Draft: p.WithRecord(draft, () => ({ Operations: [...select(draft.Operations, operation => n(operation).TargetKey === existing.TargetKey ? registered : operation)] })) }));
            }
            registered = new NativeDataReportDraftOperation(nodeId, kind, fieldId, null, null, null, mode);
            return this.WithState(current, () => ({ Draft: p.WithRecord(draft, () => ({ Operations: [...source(draft.Operations), registered] })) }));
        }, cancellationToken);
        return registered;
    }
    async ApplyAsync(accessor, artifact, expectedTargetKey, cancellationToken) {
        const b = this.Bindings, core = b.Core, p = core.Primitives, draft = accessor.GetRequired(b.ContextType).DataReportState.Draft;
        if (draft === null)
            return [expectedTargetKey ?? 'legacy', false];
        const operation = p.SingleOrDefault(draft.Operations, item => n(item).ChildRunId === artifact.RunId) ?? argument('The child artifact is not bound to a registered Data Report operation.');
        if (expectedTargetKey !== null && expectedTargetKey !== operation.TargetKey)
            argument('The child artifact target does not match its registered component/field.');
        const hash = p.ToHexString(p.Sha256HashData(p.Utf8GetBytes(artifact.Content))), applied = operation.AppliedContentHash;
        if (applied !== null) {
            if (applied !== hash)
                argument('An already applied child artifact cannot be replaced.');
            return [operation.TargetKey, false];
        }
        let formulaValue = null, conditionsValue = null, filtersValue = null;
        if (operation.Kind === 'formula') {
            if (artifact.ArtifactType !== 'workflow-formula-expression')
                argument('Expected a Formula artifact.');
            const document = new NativeJsonDocument(artifact.Content);
            try {
                const formula = document.rootElement;
                if (formula.valueKind !== 'Array' || formula.getArrayLength() === 0)
                    argument('Formula artifact must contain a non-empty token array.');
                b.Graph.Core.ValidateFormulaFields(formula, new Set(select(core.UpstreamFields(draft, operation.NodeId), field => n(field).Id)));
                formulaValue = formula.clone();
            }
            finally {
                document.dispose();
            }
        }
        else {
            if (artifact.ArtifactType !== 'data-filter-plan')
                argument('Expected a Filter Plan artifact.');
            const literalOnly = n(single(draft.Nodes, node => n(node).NodeId === operation.NodeId)).Stencil === 'filter', currentConditions = core.FindNode(draft.Resource, operation.NodeId).getProperty('properties').getProperty('conditions');
            [conditionsValue, filtersValue] = b.FilterPlanning.Compile(artifact.Content, currentConditions, operation.Mode, literalOnly, core.FilterFields(draft, operation.NodeId));
        }
        let stateChanged = false;
        await accessor.UpdateStateAsync(b.ContextType, current => {
            const latest = n(current.DataReportState.Draft);
            if (latest.DraftId !== draft.DraftId)
                invalid('Data Report draft changed while applying a child artifact.');
            const target = n(single(latest.Operations, item => n(item).TargetKey === operation.TargetKey)), appliedHash = target.AppliedContentHash;
            if (appliedHash !== null) {
                if (appliedHash !== hash)
                    argument('An already applied child artifact cannot be replaced.');
                return current.State;
            }
            const resource = n(JsonNode.parse(latest.Resource.getRawText(), undefined, {}, p.HashContext)).asObject();
            const properties = n(n(single(select(n(resource.get('childshapes')).asArray(), node => n(node).asObject()), node => n(node.get('id')).getValue('System.String') === operation.NodeId)).get('properties')).asObject();
            if (formulaValue !== null) {
                const field = single(select(n(properties.get('fields')).asArray(), field => n(field).asObject()), field => n(field.get('id')).getValue('System.String') === operation.FieldId);
                n(field.get('rules')).set('calculated', JsonNode.parse(formulaValue.getRawText(), undefined, {}, p.HashContext));
            }
            else {
                properties.set('conditions', JsonNode.parse(n(conditionsValue).getRawText(), undefined, {}, p.HashContext));
                if (filtersValue !== null)
                    properties.set('filters', JsonNode.parse(filtersValue.getRawText(), undefined, {}, p.HashContext));
            }
            stateChanged = true;
            const updatedResource = p.SerializeDefaultToElement(resource, { kind: 'object', name: 'System.Text.Json.Nodes.JsonObject', members: [] });
            return this.WithState(current, () => ({ Draft: p.WithRecord(latest, () => ({ Resource: updatedResource, ResourceHash: core.HashResource(updatedResource), Operations: [...select(latest.Operations, item => n(item).TargetKey === operation.TargetKey ? p.WithRecord(item, () => ({ AppliedContentHash: hash })) : item)] })) }));
        }, cancellationToken);
        return [operation.TargetKey, stateChanged];
    }
}
