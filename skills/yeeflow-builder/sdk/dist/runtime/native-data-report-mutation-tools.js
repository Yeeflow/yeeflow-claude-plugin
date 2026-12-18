import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, filterNativeListSequence as where, singleNativeListSequence as single, anyNativeListSequence as any, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types, nativeDataListMetadataJsonTypes, NativeDataReportGraphDraft, NativeDataReportDraftMutation, NativeDataReportDraftNode, NativeDataReportDraftField, NativeDataReportDraftOperation } from '../core/index.js';
import { NativeDataReportAgentContextRuntime, getNativeDataReportBaselineResource, bindNativeDataReportStateInterface } from './native-data-report-agent-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
export class NativeDataReportMutationResult {
    Draft;
    Aliases;
    constructor(Draft, Aliases) {
        this.Draft = Draft;
        this.Aliases = Aliases;
    }
}
export class NativeDataReportSourceFieldSelection {
    Alias;
    Metadata;
    constructor(Alias, Metadata) {
        this.Alias = Alias;
        this.Metadata = Metadata;
    }
}
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalid(message) { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); }
function addSet(values, value) { if (values.has(value))
    return false; values.add(value); return true; }
/** Entire DataReportMutationTools.cs: trusted update, all eight mutations and every original private helper. */
export class NativeDataReportMutationHandlers {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Baseline(agent) { return getNativeDataReportBaselineResource(agent.DataReportState, agent.Bindings.DesignerBaseline); }
    WithState(current, initializer) {
        const operations = current.Bindings.State;
        return bindNativeDataReportStateInterface(operations.WithRecord(current.State, initializer), operations, current.Bindings.DesignerBaseline);
    }
    async PrepareUpdateAsync(cancellationToken) {
        const b = this.Bindings, context = b.Factory;
        try {
            b.DraftSupport.EnsureCanAuthor(context.AgentContext);
            const agent = context.AgentContext.GetRequired(b.ContextType);
            if (!agent.DataReportState.IsEditingExisting || this.Baseline(agent) === null)
                argument('Load the existing Data Report before preparing an update.');
            const draft = await b.DraftSupport.PrepareAsync(context, this.Parse(this.Baseline(agent)), [], cancellationToken);
            if (agent.Requirements.IsDesignerDraft && agent.DataReportState.DesignerBaseline !== null && agent.DataReportState.DesignerPreparedResource === null)
                await context.AgentContext.UpdateStateAsync(b.ContextType, current => this.WithState(current, () => ({ DesignerPreparedResource: draft.Resource.clone(),
                    DesignerOutputFields: n(single(draft.Nodes, node => n(node).Stencil === 'output')).Fields })), cancellationToken);
            return NativeToolExecutionResult.Ok(b.DraftSupport.Bindings.Core.Describe(draft));
        }
        catch (error) {
            if (!['ArgumentException', 'InvalidOperationException', 'JsonException', 'JsonSchemaException', 'KeyNotFoundException'].some(family => b.ExceptionIs(error, family)))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_update_baseline_invalid', b.ExceptionMessage(error));
        }
    }
    Parse(value) { const document = new NativeJsonDocument(value); try {
        return document.rootElement.clone();
    }
    finally {
        document.dispose();
    } }
    async ExecuteAsync(operations, cancellationToken) {
        const b = this.Bindings, context = b.Factory, core = b.DraftSupport.Bindings.Core;
        try {
            b.DraftSupport.EnsureCanAuthor(context.AgentContext);
            const agent = context.AgentContext.GetRequired(b.ContextType);
            if (!agent.DataReportState.IsEditingExisting || this.Baseline(agent) === null)
                argument('Graph mutation is available only for a loaded Data Report update.');
            const draft = b.DraftSupport.RequiredDraft(context.AgentContext);
            core.ValidateIntegrity(draft);
            if (draft.BaselineResourceHash === null || draft.BaselineResourceHash !== core.HashResource(this.Baseline(agent)))
                invalid('The loaded Data Report baseline changed after update preparation.');
            if (n(draft.Operations).length > 0)
                argument('Apply every graph mutation in one batch before registering or delegating filter and formula changes.');
            if (operations.valueKind !== 'Array' || operations.getArrayLength() === 0)
                argument('operations must be a non-empty array.');
            const result = await this.ApplyAsync(draft, operations, cancellationToken);
            await context.AgentContext.UpdateStateAsync(b.ContextType, current => this.WithState(current, () => ({ Draft: result.Draft })), cancellationToken);
            return NativeToolExecutionResult.Ok({ mutated: true, aliases: result.Aliases, draft: core.Describe(result.Draft) });
        }
        catch (error) {
            if (!['ArgumentException', 'InvalidOperationException', 'JsonException', 'JsonSchemaException', 'KeyNotFoundException', 'AIExecutionStateException'].some(family => b.ExceptionIs(error, family)))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_graph_mutation_invalid', b.ExceptionMessage(error));
        }
    }
    async ApplyAsync(draft, operations, cancellationToken) {
        const b = this.Bindings, context = b.Factory, core = b.DraftSupport.Bindings.Core, p = core.Primitives, m = b.Primitives, d = m.Dictionary;
        const root = n(Node.parse(draft.Resource.getRawText(), undefined, {}, p.HashContext)).asObject(), shapes = n(root.get('childshapes')).asArray();
        const aliases = d.NewOrdinal(), mutations = m.CopyList(draft.Mutations);
        const reservedIds = new Set(m.SelectMany(draft.Nodes, node => m.Append(select(n(node).Fields, field => n(field).Id), node.NodeId)));
        let sourceFields = d.ToOrdinal(where(draft.Nodes, node => n(node).Stencil === 'input'), node => n(node).NodeId, node => n(node).SourceFields), generated = 0;
        for (const operation of operations.enumerateArray()) {
            const kind = this.RequiredString(operation, 'kind');
            switch (kind) {
                case 'updateNode': {
                    const nodeId = this.Resolve(this.RequiredString(operation, 'nodeId'), aliases), node = this.RequiredComponent(shapes, nodeId);
                    const changes = this.ResolveAliases(this.RequiredObject(operation, 'properties'), aliases).asObject();
                    this.ValidatePropertyMutation(draft, node, changes);
                    const properties = n(node.get('properties')).asObject();
                    for (const [name, value] of changes)
                        properties.set(name, value?.deepClone() ?? null);
                    mutations.push(new NativeDataReportDraftMutation(kind, nodeId, [...select(changes, item => item[0])]));
                    break;
                }
                case 'renameField': {
                    this.EnsureOnlyProperties(operation, 'renameField', ['kind', 'nodeId', 'fieldId', 'name']);
                    const nodeId = this.Resolve(this.RequiredString(operation, 'nodeId'), aliases), node = this.RequiredComponent(shapes, nodeId);
                    if (this.Stencil(node) !== 'map')
                        argument('renameField is available only for a Field Settings component.');
                    const fieldId = this.RequiredString(operation, 'fieldId'), name = this.RequiredString(operation, 'name'), fields = node.get('properties')?.get('fields');
                    const matches = fields === null || fields === undefined ? [] : [...where(this.OfObjects(fields.asArray()), field => this.Id(field) === fieldId)];
                    if (matches.length !== 1)
                        argument(`Unknown Field Settings field '${fieldId}' in component '${nodeId ?? ''}'.`);
                    matches[0].set('name', this.String(name));
                    mutations.push(new NativeDataReportDraftMutation(kind, nodeId, [`fields[${fieldId}].name`]));
                    break;
                }
                case 'removeField': {
                    this.EnsureOnlyProperties(operation, 'removeField', ['kind', 'nodeId', 'fieldId']);
                    const nodeId = this.Resolve(this.RequiredString(operation, 'nodeId'), aliases), node = this.RequiredComponent(shapes, nodeId), value = node.get('properties')?.get('fields');
                    const fields = value instanceof Arr ? value : argument('removeField is available only for a component with an explicit fields collection.');
                    const fieldId = this.RequiredString(operation, 'fieldId'), matches = [...where(this.OfObjects(fields), field => this.Id(field) === fieldId)];
                    if (matches.length !== 1)
                        argument(`Unknown field '${fieldId}' in component '${nodeId ?? ''}'.`);
                    if (fields.count === 1)
                        argument(`Component '${nodeId ?? ''}' must retain at least one field.`);
                    fields.remove(matches[0]);
                    mutations.push(new NativeDataReportDraftMutation(kind, nodeId, [`fields[${fieldId}]`]));
                    break;
                }
                case 'addDataSource': {
                    this.EnsureOnlyProperties(operation, 'addDataSource', ['kind', 'alias', 'listId', 'fields', 'name', 'description']);
                    const alias = this.RequiredAvailableAlias(operation, reservedIds, aliases);
                    if (!this.IsLogicalAlias(alias, 's_'))
                        argument("addDataSource node alias must begin with 's_'.");
                    d.Add(aliases, alias, alias);
                    const listId = this.RequiredString(operation, 'listId'), list = await this.ResolveListAsync(listId, cancellationToken);
                    const selections = this.RequiredSourceFields(operation, list, reservedIds, aliases);
                    const fields = new Arr([...select(selections, selection => { const field = this.Object(); field.set('id', this.String(selection.Alias)); field.set('fieldName', this.String(n(selection.Metadata).FieldName)); field.set('name', this.String(n(selection.Metadata).DisplayName)); field.set('type', this.String(n(selection.Metadata).Type)); return field; })], undefined, p.HashContext);
                    const node = this.Object();
                    node.set('id', this.String(alias));
                    const stencil = this.Object();
                    stencil.set('id', this.String('input'));
                    node.set('stencil', stencil);
                    const properties = this.Object();
                    properties.set('name', this.String(this.OptionalString(operation, 'name') ?? list.Title));
                    properties.set('desc', this.String(this.OptionalString(operation, 'description') ?? ''));
                    properties.set('appId', Value.create(list.AppId, Types.int32));
                    properties.set('listSetId', this.String(list.ListSetId));
                    properties.set('listId', this.String(list.ListId));
                    properties.set('fields', fields);
                    properties.set('conditions', this.Array());
                    node.set('properties', properties);
                    node.set('incoming', this.Array());
                    node.set('outgoing', this.Array());
                    shapes.add(node);
                    for (const selection of selections)
                        d.Add(aliases, selection.Alias, selection.Alias);
                    d.Add(sourceFields, alias, list.Fields);
                    mutations.push(new NativeDataReportDraftMutation(kind, alias, ['name', 'desc', 'appId', 'listSetId', 'listId', 'fields']));
                    break;
                }
                case 'addNode': {
                    const alias = this.RequiredAvailableAlias(operation, reservedIds, aliases), stencil = this.RequiredString(operation, 'stencil');
                    generated = m.IncrementInt32(generated);
                    const provisionalId = `s_mutation_${p.FormatInt32CurrentCulture(generated)}`;
                    const properties = this.ResolveAliases(this.RequiredObject(operation, 'properties'), aliases).asObject();
                    this.ValidateNewNode(stencil, properties);
                    const node = this.Object();
                    node.set('id', this.String(provisionalId));
                    const stencilNode = this.Object();
                    stencilNode.set('id', this.String(stencil));
                    node.set('stencil', stencilNode);
                    node.set('properties', properties);
                    node.set('incoming', this.Array());
                    node.set('outgoing', this.Array());
                    shapes.add(node);
                    d.Add(aliases, alias, provisionalId);
                    mutations.push(new NativeDataReportDraftMutation(kind, alias, [...select(properties, item => item[0])]));
                    break;
                }
                case 'removeNode': {
                    const nodeId = this.Resolve(this.RequiredString(operation, 'nodeId'), aliases), node = this.RequiredComponent(shapes, nodeId);
                    if (this.Stencil(node) === 'output')
                        argument('The Data Output component cannot be removed; update or replace its upstream topology instead.');
                    for (const flow of [...where(where(this.OfObjects(shapes), flow => this.IsFlow(flow)), flow => this.Id(n(flow.get('source')).asObject()) === nodeId || this.Id(n(flow.get('target')).asObject()) === nodeId)])
                        shapes.remove(flow);
                    shapes.remove(node);
                    mutations.push(new NativeDataReportDraftMutation(kind, nodeId, []));
                    break;
                }
                case 'connect': {
                    const sourceId = this.Resolve(this.RequiredString(operation, 'sourceNodeId'), aliases), targetId = this.Resolve(this.RequiredString(operation, 'targetNodeId'), aliases);
                    this.RequiredComponent(shapes, sourceId);
                    this.RequiredComponent(shapes, targetId);
                    if (any(where(this.OfObjects(shapes), flow => this.IsFlow(flow)), flow => this.Id(n(flow.get('source')).asObject()) === sourceId && this.Id(n(flow.get('target')).asObject()) === targetId))
                        argument(`A connection from '${sourceId ?? ''}' to '${targetId ?? ''}' already exists.`);
                    generated = m.IncrementInt32(generated);
                    const provisionalId = `s_mutation_${p.FormatInt32CurrentCulture(generated)}`, node = this.Object();
                    node.set('id', this.String(provisionalId));
                    const stencil = this.Object();
                    stencil.set('id', this.String('SequenceFlow'));
                    node.set('stencil', stencil);
                    const properties = this.Object();
                    properties.set('name', this.String(this.OptionalString(operation, 'name') ?? 'next'));
                    properties.set('desc', this.String(this.OptionalString(operation, 'description') ?? ''));
                    properties.set('linetype', this.String('rounded'));
                    node.set('properties', properties);
                    const sourceNode = this.Object();
                    sourceNode.set('id', this.String(sourceId));
                    node.set('source', sourceNode);
                    const targetNode = this.Object();
                    targetNode.set('id', this.String(targetId));
                    node.set('target', targetNode);
                    shapes.add(node);
                    mutations.push(new NativeDataReportDraftMutation(kind, `${sourceId ?? ''}->${targetId ?? ''}`, []));
                    break;
                }
                case 'disconnect': {
                    const connectionId = this.Resolve(this.RequiredString(operation, 'connectionId'), aliases), found = this.Find(shapes, connectionId), flow = found !== null && this.IsFlow(found) ? found : argument(`Unknown Sequence Flow '${connectionId ?? ''}'.`);
                    shapes.remove(flow);
                    mutations.push(new NativeDataReportDraftMutation(kind, connectionId, []));
                    break;
                }
                default: argument(`Unsupported Data Report mutation '${kind}'.`);
            }
        }
        this.RebuildReferences(shapes);
        const logical = p.SerializeDefaultToElement(root, { kind: 'object', name: 'System.Text.Json.Nodes.JsonObject', members: [] });
        const previous = draft.Resource.getRawText(), generator = context.IdGenerator, nextStringId = generator.NextStringId;
        const identity = b.Identity.Normalize(logical, previous, () => nextStringId.call(generator), true);
        for (const alias of [...aliases.keys()])
            d.Set(aliases, alias, p.GetValueOrDefaultWithDefault(identity.Replacements, d.Get(aliases, alias), d.Get(aliases, alias)));
        sourceFields = d.ToOrdinal(sourceFields, pair => p.GetValueOrDefaultWithDefault(identity.Replacements, pair[0], pair[0]), pair => pair[1]);
        const layout = b.Layout.Apply(identity.Resource, draft.Resource.getRawText());
        b.Graph.Core.ValidateSourceSuccessors(layout.Resource);
        const conditionFields = d.ToOrdinal(where(sourceFields, pair => any(layout.Resource.getProperty('childshapes').enumerateArray(), shape => this.Id(shape) === pair[0])), pair => pair[0], pair => [...select(pair[1], field => n(field).FieldName)]);
        const prepared = await b.Graph.PrepareGraphAsync(layout.Resource, context.ResourceCatalog, cancellationToken, conditionFields);
        const preparedShapes = [...prepared.Resource.getProperty('childshapes').enumerateArray()];
        const nodes = [...select(where(preparedShapes, shape => this.Stencil(shape) !== 'SequenceFlow'), shape => {
                const id = this.Id(shape), inputs = [...select(where(preparedShapes, flow => this.Stencil(flow) === 'SequenceFlow' && this.Id(flow.getProperty('target')) === id), flow => this.Id(flow.getProperty('source')))];
                return new NativeDataReportDraftNode(id, this.Stencil(shape), inputs, [...select(d.Get(n(prepared.Graph).NodeFields, id), field => new NativeDataReportDraftField(n(field).Id, field.Name, field.ControlType, field.Rules))], d.GetValueOrDefault(sourceFields, id) ?? []);
            })];
        const pending = this.FindNewDelegations(draft.Resource, prepared.Resource), resourceHash = core.HashResource(prepared.Resource);
        const updated = p.InitializeRecord(new NativeDataReportGraphDraft(resourceHash, prepared.Resource, nodes, pending), () => ({ ResourceHash: resourceHash, BaselineResourceHash: draft.BaselineResourceHash, Mutations: mutations }));
        return new NativeDataReportMutationResult(updated, aliases);
    }
    EnsureOnlyProperties(operation, kind, allowed) {
        const allowedNames = new Set(allowed), unsupported = [...select(where(operation.enumerateObject(), item => !allowedNames.has(item.name)), item => item.name)];
        if (unsupported.length > 0)
            argument(`${kind} accepts only ${allowed.slice(1).join(', ')}; remove '${unsupported.join("', '")}'.`);
    }
    FindNewDelegations(previous, current) {
        const d = this.Bindings.Primitives.Dictionary, oldNodes = d.ToOrdinal(where(previous.getProperty('childshapes').enumerateArray(), shape => this.Stencil(shape) !== 'SequenceFlow'), shape => this.Id(shape), shape => shape), operations = [];
        for (const node of where(current.getProperty('childshapes').enumerateArray(), shape => this.Stencil(shape) !== 'SequenceFlow')) {
            const id = this.Id(node), stencil = this.Stencil(node), properties = node.getProperty('properties');
            if (stencil === 'filter' && properties.getProperty('conditions').getArrayLength() === 0 && !d.ContainsKey(oldNodes, id))
                operations.push(new NativeDataReportDraftOperation(id, 'filter'));
            if (stencil !== 'map')
                continue;
            const old = d.TryGet(oldNodes, id), oldFields = old.Found ? new Set(select(old.Value.getProperty('properties').getProperty('fields').enumerateArray(), field => this.Id(field))) : new Set();
            for (const field of where(properties.getProperty('fields').enumerateArray(), field => field.getProperty('type').getString() === 'calculated' && field.getProperty('rules').getProperty('calculated').getArrayLength() === 0 && !oldFields.has(this.Id(field))))
                operations.push(new NativeDataReportDraftOperation(id, 'formula', this.Id(field)));
        }
        return operations;
    }
    ValidatePropertyMutation(draft, node, changes) {
        const stencil = this.Stencil(node);
        if (changes.containsKey('conditions') || changes.containsKey('filters'))
            argument('Change filters through datareport_plan_filter so existing condition identities can be preserved.');
        if (stencil === 'input' && any(changes, change => change[0] === 'appId' || change[0] === 'listSetId' || change[0] === 'listId'))
            argument('Changing a Data Source identity requires an explicit source-replacement operation, which is not supported by in-place update.');
        if (stencil === 'input') {
            const sourceFields = changes.get('fields');
            if (sourceFields instanceof Arr)
                this.ValidateSourceFieldChanges(draft, this.Id(node), sourceFields);
        }
        if (stencil === 'map') {
            const fields = changes.get('fields');
            if (fields instanceof Arr)
                this.ValidateFormulaChanges(n(n(node.get('properties')).get('fields')).asArray(), fields);
        }
    }
    ValidateSourceFieldChanges(draft, nodeId, fields) {
        const b = this.Bindings, p = b.DraftSupport.Bindings.Core.Primitives, d = b.Primitives.Dictionary, sourceNode = n(single(draft.Nodes, node => n(node).NodeId === nodeId));
        if (fields.count === 0)
            argument('A Data Source must retain at least one selected field.');
        const existing = d.ToOrdinal(this.OfObjects(n(n(n(Node.parse(b.DraftSupport.Bindings.Core.FindNode(draft.Resource, nodeId).getRawText(), undefined, {}, p.HashContext)).get('properties')).get('fields')).asArray()), field => n(field.get('fieldName')).getValue('System.String'), field => field);
        const ids = new Set(), names = new Set();
        let provisionalId = 0;
        for (const field of this.OfObjects(fields)) {
            const fieldNameValue = field.get('fieldName'), fieldNameResult = fieldNameValue instanceof Value ? fieldNameValue.tryGetValue('System.String') : null;
            if (fieldNameResult === null || !fieldNameResult.success || fieldNameResult.value === null || isBuilderWhitespace(fieldNameResult.value))
                argument('Every Data Source selected field requires an authoritative fieldName.');
            const fieldName = fieldNameResult.value;
            if (!addSet(names, fieldName))
                argument(`Data Source fieldName '${fieldName}' is selected more than once.`);
            const metadata = p.SingleOrDefault(sourceNode.SourceFields, item => n(item).FieldName === fieldName) ?? argument(`Data Source fieldName '${fieldName}' is not present in the loaded List metadata.`);
            const prior = d.TryGet(existing, fieldName);
            let id;
            if (prior.Found)
                id = this.Id(prior.Value);
            else {
                provisionalId = b.Primitives.IncrementInt32(provisionalId);
                id = `f_mutation_source_${p.FormatInt32CurrentCulture(provisionalId)}`;
            }
            if (!addSet(ids, id))
                argument(`Data Source field ID '${id ?? ''}' is duplicated.`);
            field.set('id', this.String(id));
            field.set('name', this.String(metadata.DisplayName));
            field.set('type', this.String(metadata.Type));
        }
        if (fields.count !== ids.size)
            argument('Every Data Source selected field must be an object.');
    }
    ValidateFormulaChanges(existingFields, changedFields) {
        const d = this.Bindings.Primitives.Dictionary, existing = d.ToOrdinal(this.OfObjects(existingFields), field => this.Id(field), field => field);
        for (const field of where(this.OfObjects(changedFields), field => field.get('type')?.getValue('System.String') === 'calculated')) {
            const formula = field.get('rules')?.get('calculated') ?? null, prior = d.TryGet(existing, this.Id(field));
            if (prior.Found && !Node.deepEquals(formula, prior.Value.get('rules')?.get('calculated') ?? null))
                argument(`Change calculated field '${this.Id(field) ?? ''}' through datareport_build_formula.`);
            if (!d.ContainsKey(existing, this.Id(field)) && formula instanceof Arr && formula.count > 0)
                argument(`Leave new calculated field '${this.Id(field) ?? ''}' formula empty and delegate it after mutation.`);
        }
    }
    ResolveAliases(node, aliases, referenceContext = false) {
        const d = this.Bindings.Primitives.Dictionary, p = this.Bindings.DraftSupport.Bindings.Core.Primitives;
        if (node instanceof Obj) {
            const resolved = this.Object();
            for (const [key, value] of node) {
                const resolvedKey = referenceContext ? p.GetValueOrDefaultWithDefault(aliases, key, key) : key;
                if (resolved.containsKey(resolvedKey))
                    argument(`Alias resolution produces duplicate property '${resolvedKey ?? ''}'.`);
                const childReferenceContext = referenceContext || key === 'dataSort' || key === 'relation' || key === 'src' || key === 'id';
                resolved.set(resolvedKey, value === null ? null : this.ResolveAliases(value, aliases, childReferenceContext));
            }
            return resolved;
        }
        if (node instanceof Arr)
            return new Arr([...select(node, value => value === null ? null : this.ResolveAliases(value, aliases, referenceContext))], undefined, p.HashContext);
        if (referenceContext && node instanceof Value) {
            const text = node.tryGetValue('System.String');
            if (text.success && text.value !== null) {
                const replacement = d.TryGet(aliases, text.value);
                if (replacement.Found)
                    return n(this.String(replacement.Value));
            }
        }
        return node.deepClone();
    }
    RequiredAvailableAlias(operation, reservedIds, aliases) {
        const alias = this.RequiredString(operation, 'alias');
        if (this.Bindings.Primitives.Dictionary.ContainsKey(aliases, alias) || reservedIds.has(alias))
            argument(`Data Report mutation alias '${alias}' is duplicated.`);
        return alias;
    }
    IsLogicalAlias(alias, prefix) {
        if (!alias.startsWith(prefix) || alias.length <= prefix.length)
            return false;
        for (let index = prefix.length; index < alias.length; index++) {
            const character = alias.charCodeAt(index);
            if (!(character >= 65 && character <= 90 || character >= 97 && character <= 122 || character >= 48 && character <= 57 || character === 95))
                return false;
        }
        return true;
    }
    async ResolveListAsync(listId, cancellationToken) {
        const b = this.Bindings, context = b.Factory, agent = context.AgentContext.GetRequired(b.ContextType), p = b.DraftSupport.Bindings.Core.Primitives;
        let list = p.SingleOrDefaultValue(p.DistinctByDefault(where(select(agent.Requirements.SourceLists, item => n(item).GetData(nativeDataListMetadataJsonTypes.DataListMetadata, b.DraftSupport.Bindings.ExternalSerialization)), item => item?.ListId === listId), item => n(item).ListId));
        if (list === null)
            list = await (context.HostServices.DataLists ?? argument('The host must provide Data List metadata to add a Data Source.')).GetDataListMetadataAsync(listId, cancellationToken);
        if (list === null)
            argument(`Source List '${listId}' was not found.`);
        if (list.ListId !== listId)
            argument(`Source List '${listId}' returned mismatched authoritative identity '${list.ListId ?? ''}'.`);
        return list;
    }
    RequiredSourceFields(operation, list, reservedIds, aliases) {
        const fields = operation.tryGetProperty('fields');
        if (fields === undefined || fields.valueKind !== 'Array' || fields.getArrayLength() === 0)
            argument("addDataSource requires a non-empty 'fields' array.");
        const fieldNames = new Set(), selections = [];
        for (const field of fields.enumerateArray()) {
            if (field.valueKind !== 'Object' || any(field.enumerateObject(), item => item.name !== 'fieldName' && item.name !== 'alias'))
                argument('Each addDataSource field accepts only fieldName and alias.');
            const fieldName = this.RequiredString(field, 'fieldName');
            if (!addSet(fieldNames, fieldName))
                argument(`Data Source fieldName '${fieldName}' is selected more than once.`);
            const alias = this.RequiredAvailableAlias(field, reservedIds, aliases);
            if (!this.IsLogicalAlias(alias, 'f_'))
                argument("addDataSource field alias must begin with 'f_'.");
            if (any(selections, selection => selection.Alias === alias))
                argument(`Data Report mutation alias '${alias}' is duplicated.`);
            const metadata = this.Bindings.DraftSupport.Bindings.Core.Primitives.SingleOrDefault(list.Fields, candidate => n(candidate).FieldName === fieldName) ?? argument(`Data Source fieldName '${fieldName}' is not present in authoritative List '${list.ListId ?? ''}' metadata.`);
            selections.push(new NativeDataReportSourceFieldSelection(alias, metadata));
        }
        return selections;
    }
    ValidateNewNode(stencil, properties) {
        if (stencil === 'filter') {
            const conditions = properties.get('conditions');
            if (!(conditions instanceof Arr && conditions.count === 0))
                argument('A new Data Filter must use empty conditions and filters before delegation.');
            const filters = properties.get('filters');
            if (!(filters instanceof Arr && filters.count === 0))
                argument('A new Data Filter must use empty conditions and filters before delegation.');
        }
        if (stencil === 'map') {
            const fields = properties.get('fields');
            if (fields instanceof Arr)
                for (const field of where(this.OfObjects(fields), field => field.get('type')?.getValue('System.String') === 'calculated')) {
                    const formula = field.get('rules')?.get('calculated');
                    if (!(formula instanceof Arr && formula.count === 0))
                        argument('A new calculated field must use an empty formula before delegation.');
                }
        }
    }
    RebuildReferences(shapes) {
        const components = [...where(this.OfObjects(shapes), shape => !this.IsFlow(shape))];
        for (const component of components) {
            component.set('incoming', this.Array());
            component.set('outgoing', this.Array());
        }
        const d = this.Bindings.Primitives.Dictionary, byId = d.ToOrdinal(components, component => this.Id(component), component => component);
        for (const flow of where(this.OfObjects(shapes), shape => this.IsFlow(shape))) {
            const flowId = this.Id(flow), sourceId = this.Id(n(flow.get('source')).asObject()), targetId = this.Id(n(flow.get('target')).asObject()), sourceNode = d.TryGet(byId, sourceId), target = sourceNode.Found ? d.TryGet(byId, targetId) : null;
            if (!sourceNode.Found || !target?.Found)
                argument(`Sequence Flow '${flowId ?? ''}' references a removed component.`);
            const outgoing = n(sourceNode.Value.get('outgoing')).asArray(), outgoingReference = this.Object();
            outgoingReference.set('id', this.String(flowId));
            outgoing.add(outgoingReference);
            const incoming = n(target.Value.get('incoming')).asArray(), incomingReference = this.Object();
            incomingReference.set('id', this.String(flowId));
            incoming.add(incomingReference);
        }
    }
    RequiredComponent(shapes, id) { const node = this.Find(shapes, id); return node !== null && !this.IsFlow(node) ? node : argument(`Unknown Data Report component '${id ?? ''}'.`); }
    Find(shapes, id) { return this.Bindings.DraftSupport.Bindings.Core.Primitives.SingleOrDefault(this.OfObjects(shapes), shape => this.Id(shape) === id); }
    Resolve(value, aliases) { return this.Bindings.DraftSupport.Bindings.Core.Primitives.GetValueOrDefaultWithDefault(aliases, value, value); }
    RequiredObject(value, property) { const item = value.tryGetProperty(property); return item !== undefined && item.valueKind === 'Object' ? n(Node.parse(item.getRawText(), undefined, {}, this.Bindings.DraftSupport.Bindings.Core.Primitives.HashContext)).asObject() : argument(`Mutation '${this.RequiredString(value, 'kind')}' requires object '${property}'.`); }
    RequiredString(value, property) { const item = value.tryGetProperty(property); return item !== undefined && item.valueKind === 'String' && !isBuilderWhitespace(item.getString()) ? trimBuilderWhitespace(item.getString()) : argument(`Mutation requires non-empty '${property}'.`); }
    OptionalString(value, property) { const item = value.tryGetProperty(property); return item !== undefined && item.valueKind === 'String' ? item.getString() : null; }
    Id(value) { return value instanceof NativeJsonElement ? value.getProperty('id').getString() : n(value.get('id')).getValue('System.String'); }
    Stencil(value) { return value instanceof NativeJsonElement ? this.Id(value.getProperty('stencil')) : this.Id(n(value.get('stencil')).asObject()); }
    IsFlow(value) { return this.Stencil(value) === 'SequenceFlow'; }
    OfObjects(values) { const items = source(values); return (function* () { for (const item of items)
        if (item instanceof Obj)
            yield item; })(); }
    Object() { return new Obj([], undefined, this.Bindings.DraftSupport.Bindings.Core.Primitives.HashContext); }
    Array() { return new Arr([], undefined, this.Bindings.DraftSupport.Bindings.Core.Primitives.HashContext); }
    String(value) { return Value.create(value, Types.string); }
}
export const nativeDataReportPrepareUpdateParameters = [{ Name: 'token', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: false }];
export const nativeDataReportMutationParameters = [{ Name: 'operations', ClrType: 'System.Text.Json.JsonElement', Description: 'Ordered domain mutation operations. References may use existing IDs or aliases introduced by an earlier addDataSource/addNode in this batch.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export const nativeDataReportMutationInputSchemaJson = `{
  "type":"object","additionalProperties":false,"required":["operations"],
  "properties":{"operations":{"type":"array","minItems":1,"maxItems":50,"items":{
    "type":"object","additionalProperties":false,"required":["kind"],
    "properties":{
      "kind":{"type":"string","enum":["updateNode","renameField","removeField","addDataSource","addNode","removeNode","connect","disconnect"]},
      "nodeId":{"type":"string","minLength":1},"fieldId":{"type":"string","minLength":1},"alias":{"type":"string","minLength":1},
      "listId":{"type":"string","pattern":"^[1-9][0-9]*$"},
      "fields":{"type":"array","minItems":1,"items":{"type":"object","additionalProperties":false,"required":["fieldName","alias"],"properties":{"fieldName":{"type":"string","minLength":1},"alias":{"type":"string","pattern":"^f_[A-Za-z0-9_]+$"}}}},
      "stencil":{"type":"string","enum":["join","append","group","map","filter","distinct"]},"properties":{"type":"object","minProperties":1},
      "sourceNodeId":{"type":"string","minLength":1},"targetNodeId":{"type":"string","minLength":1},"connectionId":{"type":"string","minLength":1},"name":{"type":"string"},"description":{"type":"string"}
    },
    "allOf":[
      {"if":{"properties":{"kind":{"const":"renameField"}}},"then":{"required":["nodeId","fieldId","name"]}},
      {"if":{"properties":{"kind":{"const":"removeField"}}},"then":{"required":["nodeId","fieldId"]}},
      {"if":{"properties":{"kind":{"const":"addDataSource"}}},"then":{"required":["alias","listId","fields"],"properties":{"alias":{"pattern":"^s_[A-Za-z0-9_]+$"}}}}
    ]
  }}}
}`;
export class NativeDataReportPrepareUpdateTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_prepare_update';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportPrepareUpdateTool.ToolName; }
    get EventDisplayName() { return 'Prepare Data Report Update'; }
    get Description() { return 'Clone and validate the loaded Data Report graph as the trusted update baseline. Call after datareport_load. No Resource argument is accepted. The returned node and field IDs are the only valid mutation targets.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    get StrictFunctionCalling() { return true; }
    get InputSchemaJson() { return '{"type":"object","properties":{},"additionalProperties":false}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportMutationHandlers(this.Operations.GetExecutionBindings(context)), 'PrepareUpdateAsync', nativeDataReportPrepareUpdateParameters); }
}
export class NativeDataReportMutateGraphTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_mutate_graph';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportMutateGraphTool.ToolName; }
    get EventDisplayName() { return 'Modify Data Report Graph'; }
    get Description() { return "Apply approved in-place changes to the prepared existing graph. Supported operations are updateNode, renameField, removeField, addDataSource, addNode, removeNode, connect and disconnect. addDataSource reads authoritative List metadata and creates selected source fields from fieldName/alias pairs. renameField changes only one Field Settings field display name. removeField removes one field from a component's explicit fields collection. Both preserve every untargeted field, including its type, lineage, formula and position. updateNode merges only supplied component properties and replaces a supplied array property as a whole. Add non-source transform nodes with addNode. Later operations in the same batch may reference node and field aliases introduced by addDataSource, or node aliases introduced by addNode. IDs, source identity, source-field metadata, topology references, positions and connector vertices are Tool-owned. Filters and calculated expressions must be changed through their dedicated Tools."; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    get InputSchemaJson() { return nativeDataReportMutationInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportMutationHandlers(this.Operations.GetExecutionBindings(context)), 'ExecuteAsync', nativeDataReportMutationParameters); }
}
