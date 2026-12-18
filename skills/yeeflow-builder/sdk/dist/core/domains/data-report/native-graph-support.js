import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Dom, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types, nativeJsonElementDeepEquals } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable as sequence, mapNativeListSequence as select, filterNativeListSequence as where, concatNativeListSequence as concat, singleNativeListSequence as single, anyNativeListSequence as any, allNativeListSequence as all } from '../list/native-definition-projection.js';
import { resolveNativeDataReportMergeOutput } from '../design-plan/native-data-report-merge-output.js';
export class NativeDataReportOutputField {
    Id;
    Name;
    Type;
    Rules;
    Definition;
    constructor(Id, Name, Type, Rules, Definition = new NativeJsonElement()) {
        this.Id = Id;
        this.Name = Name;
        this.Type = Type;
        this.Rules = Rules;
        this.Definition = Definition;
    }
    Inherit(hashContext) {
        const field = new Obj(undefined, undefined, hashContext);
        field.set('id', Value.create(this.Id, Types.string));
        field.set('name', Value.create(this.Name, Types.string));
        field.set('type', Value.create(this.ControlType, Types.string));
        for (const property of ['fieldName', 'source', 'src', 'func', 'value_as']) {
            const value = n(this.Definition).tryGetProperty(property);
            if (value !== undefined)
                field.set(property, Dom.parse(value.getRawText(), undefined, {}, hashContext));
        }
        return field;
    }
    get ControlType() {
        if (this.Type === 'number') {
            const percentage = n(this.Rules).tryGetProperty('percentage');
            if (percentage?.valueKind === 'True')
                return 'percent';
            return 'input_number';
        }
        return this.Type === 'datetime' ? 'datepicker' : this.Type === 'boolean' ? 'switch' : this.Type;
    }
}
export class NativeDataReportPreparedGraph {
    Resource;
    Graph;
    constructor(Resource, Graph) {
        this.Resource = Resource;
        this.Graph = Graph;
    }
}
export class NativeDataReportResolvedGraph {
    OutputFields;
    NodeFields;
    constructor(OutputFields, NodeFields) {
        this.OutputFields = OutputFields;
        this.NodeFields = NodeFields;
    }
}
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
const optional = (node, keys) => { for (const key of keys)
    node = node?.get(key) ?? null; return node; };
const requiredNode = (node, keys) => { for (const key of keys)
    node = n(node).get(key); return node; };
const string = (value) => Value.create(value, Types.string);
/** Every synchronous business member from the complete Source DataReportGraphSupport. */
export class NativeDataReportGraphSupportCore {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    PrepareGraph(resource, schemas, sourceConditionFields, throughNodeId = null) {
        const p = this.Primitives, d = p.Dictionary, root = n(Dom.parse(n(resource).getRawText(), undefined, {}, p.HashContext)).asObject(), shapes = n(root.get('childshapes')).asArray();
        const byId = d.ToOrdinal(select(shapes, shape => p.SerializeToElement(shape)), shape => this.RequiredString(shape, 'id'), shape => shape);
        const indices = d.ToOrdinal(shapes, shape => n(requiredNode(shape, ['id'])).getValue(Types.string), (_shape, index) => index);
        const incoming = d.NewOrdinal();
        for (const flow of sequence(d.Values(byId)))
            if (this.Stencil(flow) === 'SequenceFlow')
                this.Add(incoming, this.RequiredString(flow.getProperty('target'), 'id'), this.RequiredString(flow.getProperty('source'), 'id'));
        const visiting = new Set(), resolved = d.NewOrdinal();
        const prepare = (id) => {
            if (d.ContainsKey(resolved, id))
                return;
            if (visiting.has(id))
                argument('Data Report graph must be acyclic.');
            visiting.add(id);
            const found = d.TryGet(byId, id);
            if (!found.Found)
                argument(`Unknown upstream Data Report component '${id ?? ''}'.`);
            let node = found.Value;
            const index = d.Get(indices, id);
            if (this.Stencil(node) === 'SequenceFlow') {
                schemas.ValidateComponent(node, index);
                visiting.delete(id);
                return;
            }
            const sources = d.GetValueOrDefault(incoming, id) ?? [];
            for (const source of sources)
                prepare(source);
            // Source reads the map fields only after recursively preparing all upstream components.
            const mapFields = this.Stencil(node) === 'map' && sources.length === 1 ? optional(root, ['childshapes', index, 'properties', 'fields']) : null;
            if (mapFields instanceof Arr) {
                const upstream = d.ToOrdinal(n(d.Get(resolved, sources[0])), field => n(field).Id, field => field);
                for (let fieldIndex = 0; fieldIndex < mapFields.count; fieldIndex++) {
                    const selection = mapFields.getAt(fieldIndex);
                    if (!(selection instanceof Obj))
                        continue;
                    const type = selection.get('type');
                    if (type instanceof Value) {
                        const selectedType = type.tryGetValue(Types.string);
                        if (selectedType.success && selectedType.value === 'calculated')
                            continue;
                    }
                    const fieldId = selection.get('id')?.getValue(Types.string);
                    const original = fieldId == null ? null : d.TryGet(upstream, fieldId);
                    if (fieldId == null || !original?.Found)
                        argument(`Component '${id ?? ''}' (${this.Stencil(node)}), /childshapes/${p.FormatCurrentCultureInt32(index)}/properties/fields/${p.FormatCurrentCultureInt32(fieldIndex)}/id: inherited field '${fieldId ?? ''}' is not emitted by its upstream component.`);
                    const inherited = n(original.Value).Inherit(p.HashContext), name = selection.tryGetPropertyValue('name');
                    if (name.found)
                        inherited.set('name', name.value?.deepClone() ?? null);
                    mapFields.setAt(fieldIndex, inherited);
                }
                node = p.SerializeToElement(shapes.getAt(index));
                d.Set(byId, id, node);
            }
            const append = this.Stencil(node) === 'append' ? optional(root, ['childshapes', index, 'properties', 'fields']) : null;
            if (append instanceof Arr) {
                const upstream = sources.map(source => d.Get(resolved, source));
                this.DeriveMappedFieldLineage(append, sources, upstream);
                const inherited = this.ResolveAppendFields(p.SerializeToElement(append), sources, upstream);
                for (let fieldIndex = 0; fieldIndex < append.count; fieldIndex++)
                    n(append.getAt(fieldIndex)).set('type', string(n(n(inherited)[fieldIndex]).ControlType));
                node = p.SerializeToElement(shapes.getAt(index));
                d.Set(byId, id, node);
            }
            else if (this.Stencil(node) === 'group' || this.Stencil(node) === 'distinct') {
                const upstream = sources.map(source => d.Get(resolved, source)), properties = n(requiredNode(root, ['childshapes', index, 'properties'])).asObject();
                if (this.Stencil(node) === 'group') {
                    this.DeriveMappedFieldLineage(n(properties.get('groups')).asArray(), sources, upstream);
                    this.DeriveMappedFieldLineage(n(properties.get('metrics')).asArray(), sources, upstream);
                }
                else
                    this.DeriveMappedFieldLineage(n(properties.get('dimensions')).asArray(), sources, upstream);
                node = p.SerializeToElement(shapes.getAt(index));
                d.Set(byId, id, node);
            }
            schemas.ValidateComponent(node, index);
            this.ResolveNode(id, byId, incoming, new Set(), resolved, sourceConditionFields);
            visiting.delete(id);
        };
        if (throughNodeId !== null) {
            prepare(throughNodeId);
            return new NativeDataReportPreparedGraph(p.SerializeToElement(root), new NativeDataReportResolvedGraph(d.Get(resolved, throughNodeId), resolved));
        }
        for (const id of Array.from(sequence(d.Keys(byId))))
            prepare(id);
        const normalized = p.SerializeToElement(root);
        return new NativeDataReportPreparedGraph(normalized, this.ValidateAndResolveGraph(normalized, schemas, sourceConditionFields));
    }
    ValidateAndResolveGraph(resource, schemas, sourceConditionFields) {
        const d = this.Primitives.Dictionary;
        schemas.ValidateResource(resource);
        const shapes = Array.from(n(resource).getProperty('childshapes').enumerateArray());
        for (const shape of shapes)
            this.RequirePrefix(this.RequiredString(shape, 'id'), 's_', 'Data Report shape');
        const byId = d.ToOrdinal(shapes, shape => this.RequiredString(shape, 'id'), shape => shape), flows = shapes.filter(shape => this.Stencil(shape) === 'SequenceFlow'), nodes = shapes.filter(shape => this.Stencil(shape) !== 'SequenceFlow'), output = single(nodes, node => this.Stencil(node) === 'output');
        const incoming = d.NewOrdinal(), outgoing = d.NewOrdinal();
        for (const flow of flows) {
            const flowId = this.RequiredString(flow, 'id'), source = this.RequiredString(flow.getProperty('source'), 'id'), target = this.RequiredString(flow.getProperty('target'), 'id');
            const sourceNode = d.TryGet(byId, source);
            if (!sourceNode.Found || this.Stencil(sourceNode.Value) === 'SequenceFlow')
                argument(`Sequence Flow '${flowId}' source '${source}' is not a node.`);
            const targetNode = d.TryGet(byId, target);
            if (!targetNode.Found || this.Stencil(targetNode.Value) === 'SequenceFlow')
                argument(`Sequence Flow '${flowId}' target '${target}' is not a node.`);
            if (this.Stencil(sourceNode.Value) === 'input' && this.Stencil(targetNode.Value) === 'output')
                argument(`Data Source '${source}' cannot connect directly to Data output '${target}'; add a transform component between them.`);
            this.Add(incoming, target, source);
            this.Add(outgoing, source, target);
            this.EnsureFlowReference(sourceNode.Value, 'outgoing', flowId);
            this.EnsureFlowReference(targetNode.Value, 'incoming', flowId);
        }
        for (const node of nodes) {
            const id = this.RequiredString(node, 'id'), expectedIncoming = node.getProperty('incoming').getArrayLength(), expectedOutgoing = node.getProperty('outgoing').getArrayLength();
            if ((d.GetValueOrDefault(incoming, id)?.length ?? 0) !== expectedIncoming)
                argument(`Node '${id}' incoming references do not match Sequence Flows.`);
            if ((d.GetValueOrDefault(outgoing, id)?.length ?? 0) !== expectedOutgoing)
                argument(`Node '${id}' outgoing references do not match Sequence Flows.`);
        }
        const visiting = new Set(), resolved = d.NewOrdinal(), outputFields = this.ResolveNode(this.RequiredString(output, 'id'), byId, incoming, visiting, resolved, sourceConditionFields);
        if (n(outputFields).length === 0)
            argument('Data Report output must expose at least one field.');
        if (new Set(n(outputFields).map(field => n(field).Id)).size !== outputFields.length)
            argument('Data Report output field IDs must be unique.');
        const ancestors = this.CollectAncestors(this.RequiredString(output, 'id'), incoming), disconnected = Array.from(where(select(nodes, node => this.RequiredString(node, 'id')), id => !ancestors.has(id)));
        if (disconnected.length > 0)
            argument('Every Data Report node must contribute to Data output. Disconnected: ' + disconnected.join(', '));
        return new NativeDataReportResolvedGraph(outputFields, resolved);
    }
    ValidateSourceSuccessors(resource) {
        const shapes = Array.from(n(resource).getProperty('childshapes').enumerateArray()), d = this.Primitives.Dictionary, byId = d.ToOrdinal(shapes, shape => this.RequiredString(shape, 'id'), shape => shape);
        for (const flow of shapes)
            if (this.Stencil(flow) === 'SequenceFlow') {
                const source = d.Get(byId, this.RequiredString(flow.getProperty('source'), 'id'));
                if (this.Stencil(source) !== 'input')
                    continue;
                const target = d.Get(byId, this.RequiredString(flow.getProperty('target'), 'id')), type = this.Stencil(target);
                if (type === 'filter')
                    argument('Data Source cannot connect directly to Data Filter; put source-field predicates in Data Source conditions.');
                if (type === 'map' && !any(target.getProperty('properties').getProperty('fields').enumerateArray(), field => { const fieldType = field.tryGetProperty('type'); return fieldType?.valueKind === 'String' && fieldType.getString() === 'calculated'; }))
                    argument('Field Settings directly after Data Source must contain at least one calculated field; inherited-only selection is not allowed there.');
            }
    }
    ResolveNode(nodeId, byId, incoming, visiting, resolved, conditionFields) {
        const d = this.Primitives.Dictionary, cached = d.TryGet(resolved, nodeId);
        if (cached.Found)
            return cached.Value;
        if (visiting.has(nodeId))
            argument('Data Report graph must be acyclic.');
        visiting.add(nodeId);
        const node = d.Get(byId, nodeId), stencil = this.Stencil(node), properties = node.getProperty('properties'), sources = d.GetValueOrDefault(incoming, nodeId) ?? [];
        let fields;
        switch (stencil) {
            case 'input':
                fields = this.ReadFields(properties.getProperty('fields'));
                break;
            case 'append':
                fields = this.RequireSources(stencil, sources, 2, 2147483647, () => this.ResolveAppend(properties, sources, byId, incoming, visiting, resolved, conditionFields));
                break;
            case 'group':
                fields = this.RequireSources(stencil, sources, 1, 1, () => this.ReadGroupFields(nodeId, properties));
                break;
            case 'map':
                fields = this.RequireSources(stencil, sources, 1, 1, () => this.ReadFields(properties.getProperty('fields')));
                break;
            case 'join':
                fields = this.RequireSources(stencil, sources, 2, 2, () => this.ResolveMerge(properties, sources, byId, incoming, visiting, resolved, conditionFields));
                break;
            case 'distinct':
                fields = this.RequireSources(stencil, sources, 1, 1, () => this.ResolveDistinct(properties, this.ResolveNode(sources[0], byId, incoming, visiting, resolved, conditionFields)));
                break;
            case 'filter':
            case 'output':
                fields = this.RequireSources(stencil, sources, 1, 1, () => this.ResolveNode(sources[0], byId, incoming, visiting, resolved, conditionFields));
                break;
            default: argument(`Unsupported Data Report stencil '${stencil}'.`);
        }
        this.ValidateNodeSemantics(nodeId, stencil, properties, sources, fields, byId, incoming, visiting, resolved, conditionFields);
        visiting.delete(nodeId);
        d.Set(resolved, nodeId, fields);
        return fields;
    }
    ValidateNodeSemantics(nodeId, stencil, properties, sources, outputFields, byId, incoming, visiting, resolved, conditionFields) {
        if (stencil === 'input') {
            for (const field of properties.getProperty('fields').enumerateArray()) {
                const id = this.RequiredString(field, 'id');
                if (this.RequiredString(field, 'source') !== `${nodeId ?? ''}#${id}`)
                    argument(`Data Source field '${id}' has invalid lineage.`);
            }
            const selected = conditionFields === null ? null : this.Primitives.Dictionary.GetValueOrDefault(conditionFields, nodeId);
            const fieldNames = new Set(selected ?? Array.from(properties.getProperty('fields').enumerateArray(), field => this.RequiredString(field, 'fieldName')));
            this.ValidateConditionFields(properties.getProperty('conditions'), fieldNames, 'Data Source');
            return;
        }
        const upstream = sources.map(source => this.ResolveNode(source, byId, incoming, visiting, resolved, conditionFields)), upstreamIds = new Set();
        for (const fields of upstream)
            for (const field of sequence(fields))
                upstreamIds.add(n(field).Id);
        if (stencil === 'filter') {
            const conditions = properties.getProperty('conditions');
            this.ValidateConditionFields(conditions, upstreamIds, 'Data Filter');
            this.ValidateFormulaFields(conditions, upstreamIds);
            this.ValidateRuntimeFilters(conditions, properties.getProperty('filters'));
        }
        else if (stencil === 'map')
            for (const field of properties.getProperty('fields').enumerateArray()) {
                const id = this.RequiredString(field, 'id'), type = this.RequiredString(field, 'type');
                if (type === 'calculated') {
                    if (this.RequiredString(field, 'source') !== `${nodeId ?? ''}#${id}`)
                        argument(`Field Settings calculated field '${id}' has invalid self lineage.`);
                    this.ValidateFormulaFields(field.getProperty('rules').getProperty('calculated'), upstreamIds);
                }
                else if (!upstreamIds.has(id))
                    argument(`Field Settings inherited field '${id}' is not emitted by its upstream component.`);
            }
        else if (stencil === 'group') {
            const groups = properties.getProperty('groups').enumerateArray(), metrics = properties.getProperty('metrics').enumerateArray();
            for (const field of (function* () { yield* groups; yield* metrics; })()) {
                const id = this.RequiredString(field, 'id');
                if (upstreamIds.has(id))
                    argument(`Group output field '${id}' must use a new generated field ID.`);
                this.ValidateSourceMap(field, sources, upstream, true);
                const sourceFieldId = this.RequiredString(field.getProperty('src'), sources[0]);
                const sourceType = n(single(n(upstream[0]), candidate => n(candidate).Id === sourceFieldId)).ControlType;
                if (this.RequiredString(field, 'type') !== sourceType)
                    argument(`Group output field '${id}' type must match its upstream field type '${sourceType ?? ''}'.`);
            }
        }
        else if (stencil === 'distinct')
            for (const field of properties.getProperty('dimensions').enumerateArray()) {
                const id = this.RequiredString(field, 'id');
                if (!upstreamIds.has(id))
                    argument(`Component '${stencil}' field '${id}' is not emitted by its upstream component.`);
                this.ValidateSourceMap(field, sources, upstream);
            }
        else if (stencil === 'join')
            for (const relation of properties.getProperty('relation').enumerateArray())
                for (let index = 0; index < Math.min(sources.length, upstream.length); index++) {
                    const source = sources[index], value = relation.tryGetProperty(source);
                    if (value?.valueKind !== 'String' || all(upstream[index] ?? null, field => n(field).Id !== value.getString()))
                        argument(`Merge relation does not reference an output field of '${source ?? ''}'.`);
                }
        if (new Set(n(outputFields).map(field => n(field).Id)).size !== outputFields.length)
            argument(`Component '${nodeId ?? ''}' emits duplicate field IDs.`);
    }
    ValidateFormulaFields(value, upstreamIds) {
        if (n(value).valueKind === 'Array')
            for (const item of value.enumerateArray())
                this.ValidateFormulaFields(item, upstreamIds);
        else if (value.valueKind === 'Object') {
            const type = value.tryGetProperty('type');
            if (type?.valueKind === 'String' && type.getString() === 'expr') {
                if (this.RequiredString(value, 'exprType') !== 'list_field')
                    argument('Data Report formulas can reference only immediate-upstream list_field outputs.');
                const id = this.RequiredString(value, 'id');
                if (!n(upstreamIds).has(id))
                    argument(`Data Report formula field '${id}' is not emitted by its upstream component.`);
            }
            for (const property of value.enumerateObject())
                this.ValidateFormulaFields(property.value, upstreamIds);
        }
    }
    ValidateSourceMap(field, sources, upstream, requireEverySource = false) {
        const src = field.tryGetProperty('src');
        if (src?.valueKind !== 'Object')
            argument(`Field '${this.RequiredString(field, 'id')}' requires an upstream source map.`);
        for (let index = 0; index < Math.min(sources.length, upstream.length); index++) {
            const source = sources[index], mapped = src.tryGetProperty(source);
            if (mapped === undefined) {
                if (requireEverySource)
                    argument(`Field '${this.RequiredString(field, 'id')}' is not mapped from '${source ?? ''}'.`);
                continue;
            }
            if (mapped.valueKind !== 'String' || all(upstream[index] ?? null, candidate => n(candidate).Id !== mapped.getString()))
                argument(`Field '${this.RequiredString(field, 'id')}' maps an unknown output of '${source ?? ''}'.`);
        }
        if (any(src.enumerateObject(), mapping => !sources.includes(mapping.name)))
            argument(`Field '${this.RequiredString(field, 'id')}' maps a non-upstream component.`);
    }
    DeriveMappedFieldLineage(fields, sources, upstream) {
        for (const field of n(fields)) {
            if (!(field instanceof Obj))
                continue;
            const sourceMap = field.get('src');
            if (!(sourceMap instanceof Obj))
                continue;
            const mapped = [];
            for (let index = 0; index < Math.min(sources.length, upstream.length); index++) {
                const value = sourceMap.get(sources[index]);
                if (!(value instanceof Value))
                    continue;
                const fieldId = value.tryGetValue(Types.string);
                if (!fieldId.success)
                    continue;
                let candidate = null;
                for (const item of sequence(upstream[index] ?? null))
                    if (n(item).Id === fieldId.value) {
                        candidate = item;
                        break;
                    }
                if (candidate !== null)
                    mapped.push(candidate);
            }
            if (mapped.length === 0)
                continue;
            const sourceValue = field.get('source'), requested = sourceValue instanceof Value ? sourceValue.tryGetValue(Types.string) : null;
            let primary = null;
            for (const candidate of mapped) {
                const lineage = candidate.Definition.tryGetProperty('source');
                if (lineage?.valueKind === 'String' && lineage.getString() === (requested?.success ? requested.value : null)) {
                    primary = candidate;
                    break;
                }
            }
            primary ??= n(mapped[0]);
            const lineage = primary.Definition.tryGetProperty('source');
            if (lineage?.valueKind === 'String')
                field.set('source', string(lineage.getString()));
        }
    }
    ValidateConditionFields(conditions, fields, owner) {
        for (const condition of conditions.enumerateArray()) {
            const children = condition.tryGetProperty('conditions');
            if (children?.valueKind === 'Array' && children.getArrayLength() > 0) {
                this.ValidateConditionFields(children, fields, owner);
                continue;
            }
            const left = this.RequiredString(condition, 'left');
            if (!n(fields).has(left))
                argument(`${owner} condition left '${left}' is not an available field.`);
        }
    }
    ValidateRuntimeFilters(conditions, filters) {
        const leaves = Array.from(where(conditions.enumerateArray(), condition => { const children = condition.tryGetProperty('conditions'); return children?.valueKind !== 'Array' || children.getArrayLength() === 0; }));
        if (leaves.length !== conditions.getArrayLength())
            argument('Grouped Data Filter conditions cannot be projected to runtime filters yet.');
        const runtime = Array.from(filters.enumerateArray());
        if (runtime.length !== leaves.length)
            argument('Data Filter conditions and runtime filters must have the same count.');
        for (let index = 0; index < Math.min(leaves.length, runtime.length); index++) {
            const condition = n(leaves[index]), filter = n(runtime[index]);
            if (this.RequiredString(filter, 'WhereName') !== this.RequiredString(condition, 'left') || this.Primitives.FormatInvariantInt32(this.Primitives.GetInt32(filter.getProperty('Type'))) !== this.RequiredString(condition, 'op') || this.RequiredString(filter, 'Pre') !== this.RequiredString(condition, 'pre'))
                argument('Data Filter runtime filters do not match their editable conditions.');
            const right = condition.tryGetProperty('right'), value = filter.tryGetProperty('Value');
            if ((right !== undefined) !== (value !== undefined) || right !== undefined && !nativeJsonElementDeepEquals(right, n(value)))
                argument('Data Filter runtime filter Value does not match condition.right.');
        }
    }
    ResolveMerge(properties, sources, byId, incoming, visiting, resolved, conditionFields) {
        const dataSort = properties.tryGetProperty('dataSort'), order = dataSort !== undefined ? Array.from(dataSort.enumerateArray(), item => item.getString()) : Array.from(sources);
        if (order.length !== 2 || new Set(order).size !== 2 || any(order, id => !sources.includes(id)))
            argument('Merge dataSort must contain its two incoming node IDs exactly once.');
        const left = this.ResolveNode(order[0], byId, incoming, visiting, resolved, conditionFields), right = this.ResolveNode(order[1], byId, incoming, visiting, resolved, conditionFields), mergedRightIds = new Set(), join = this.RequiredString(properties, 'join');
        for (const relation of properties.getProperty('relation').enumerateArray()) {
            const field = relation.tryGetProperty(order[1]);
            if (field !== undefined)
                mergedRightIds.add(field.getString());
        }
        return resolveNativeDataReportMergeOutput(left, right, join, properties.getProperty('mergeFields').getBoolean(), mergedRightIds, field => n(field).Id, field => n(field).Name, (field, name) => new NativeDataReportOutputField(n(field).Id, name, field.Type, field.Rules, field.Definition), this.Primitives.Merge);
    }
    ResolveDistinct(properties, upstream) {
        const d = this.Primitives.Dictionary, byId = d.ToOrdinal(upstream, field => n(field).Id, field => field), keys = Array.from(properties.getProperty('dimensions').enumerateArray(), field => this.RequiredString(field, 'id'));
        for (const key of keys)
            if (!d.ContainsKey(byId, key))
                argument(`Remove Duplicate dimension '${key}' is not emitted by its upstream component.`);
        return Array.from(this.Primitives.Merge.DistinctByOrdinal(concat(select(keys, key => d.Get(byId, key)), upstream), field => n(field).Id));
    }
    ResolveAppend(properties, sources, byId, incoming, visiting, resolved, conditionFields) {
        const upstream = sources.map(source => this.ResolveNode(source, byId, incoming, visiting, resolved, conditionFields));
        return this.ResolveAppendFields(properties.getProperty('fields'), sources, upstream);
    }
    ResolveAppendFields(fields, sources, upstream) {
        return Array.from(fields.enumerateArray(), field => {
            this.ValidateSourceMap(field, sources, upstream, true);
            const sourceMap = field.getProperty('src');
            const mapped = sources.map((source, index) => { const id = this.RequiredString(sourceMap, source); return n(single(n(upstream[index]), candidate => n(candidate).Id === id)); });
            const controlType = n(mapped[0]).ControlType, mismatch = mapped.findIndex(candidate => candidate.ControlType !== controlType);
            if (mismatch >= 0)
                argument(`Append field '${this.RequiredString(field, 'id')}' maps incompatible upstream types: '${sources[0] ?? ''}#${n(mapped[0]).Id ?? ''}' is '${controlType ?? ''}', '${sources[mismatch] ?? ''}#${n(mapped[mismatch]).Id ?? ''}' is '${n(mapped[mismatch]).ControlType ?? ''}'. Normalize the inputs with Field Settings before appending.`);
            const lineage = this.RequiredString(field, 'source');
            let primary = null;
            for (const candidate of mapped) {
                const source = candidate.Definition.tryGetProperty('source');
                if (source?.valueKind === 'String' && source.getString() === lineage) {
                    primary = candidate;
                    break;
                }
            }
            primary ??= n(mapped[0]);
            return new NativeDataReportOutputField(this.RequiredString(field, 'id'), this.RequiredString(field, 'name'), primary.Type, primary.Rules, field.clone());
        });
    }
    ReadFields(fields) {
        return Array.from(fields.enumerateArray(), field => {
            const id = this.RequiredString(field, 'id');
            this.RequirePrefix(id, 'f_', 'Data Report field');
            let type = this.RequiredString(field, 'type'), rules = this.EmptyObject();
            if (type === 'calculated') {
                const calculatedRules = field.getProperty('rules'), result = calculatedRules.getProperty('calculated_result');
                type = this.RequiredString(result, 'type');
                const attrs = result.tryGetProperty('attrs');
                rules = attrs !== undefined ? attrs.clone() : this.EmptyObject();
            }
            return new NativeDataReportOutputField(id, this.RequiredString(field, 'name'), type, rules, field.clone());
        });
    }
    ReadGroupFields(nodeId, properties) {
        const groups = this.ReadFields(properties.getProperty('groups')), metrics = Array.from(properties.getProperty('metrics').enumerateArray(), field => {
            const id = this.RequiredString(field, 'id');
            this.RequirePrefix(id, 'f_', 'Data Report field');
            const inherited = n(Dom.parse(field.getRawText(), undefined, {}, this.Primitives.HashContext)).asObject();
            inherited.set('source', string(`${nodeId ?? ''}#${id}`));
            return new NativeDataReportOutputField(id, this.RequiredString(field, 'name'), 'input_number', this.EmptyObject(), this.Primitives.SerializeToElement(inherited));
        });
        return [...sequence(groups), ...metrics];
    }
    RequirePrefix(value, prefix, kind) { if (!n(value).startsWith(prefix) || value.length === prefix.length)
        argument(`${kind} ID '${value}' must begin with '${prefix}'.`); }
    RequireSources(stencil, sources, minimum, maximum, resolve) { if (n(sources).length < minimum || sources.length > maximum)
        argument(`Component '${stencil}' has invalid incoming source count.`); return resolve(); }
    CollectAncestors(outputId, incoming) {
        const result = new Set(), pending = [outputId];
        while (pending.length > 0) {
            const id = pending.pop();
            if (result.has(id))
                continue;
            result.add(id);
            for (const source of this.Primitives.Dictionary.GetValueOrDefault(incoming, id) ?? [])
                pending.push(source);
        }
        return result;
    }
    EnsureFlowReference(node, property, flowId) { if (!any(node.getProperty(property).enumerateArray(), item => this.RequiredString(item, 'id') === flowId))
        argument(`Node '${this.RequiredString(node, 'id')}' does not reference Sequence Flow '${flowId}' in ${property}.`); }
    Add(map, key, value) { const d = this.Primitives.Dictionary, found = d.TryGet(map, key); let values = found.Value; if (!found.Found) {
        values = [];
        d.Set(map, key, values);
    } n(values).push(value); }
    Stencil(shape) { return this.RequiredString(n(shape).getProperty('stencil'), 'id'); }
    RequiredString(value, property) { const item = n(value).tryGetProperty(property); if (item?.valueKind === 'String' && !isBuilderWhitespace(item.getString()))
        return item.getString(); return argument(`Required string '${property ?? ''}' is missing.`); }
    EmptyObject() { return this.Primitives.SerializeAnonymousEmptyObjectToElement(); }
}
// Definition, ControlType and Inherit are internal Source members, excluded by the default serializer.
export const nativeDataReportOutputFieldJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportOutputField', constructorParameters: true,
    members: [{ name: 'Id', type: { kind: 'string' } }, { name: 'Name', type: { kind: 'string' } }, { name: 'Type', type: { kind: 'string' } }, { name: 'Rules', type: { kind: 'json-element' } }] };
export const nativeDataReportResolvedGraphJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportGraphSupport+ResolvedGraph', constructorParameters: true,
    members: [{ name: 'OutputFields', type: { kind: 'array', element: nativeDataReportOutputFieldJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } }, { name: 'NodeFields', type: { kind: 'dictionary', value: { kind: 'array', element: nativeDataReportOutputFieldJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, comparer: 'ordinal', collection: 'System.Collections.Generic.IReadOnlyDictionary`2' } }] };
export const nativeDataReportPreparedGraphJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportGraphSupport+PreparedGraph', constructorParameters: true,
    members: [{ name: 'Resource', type: { kind: 'json-element' } }, { name: 'Graph', type: nativeDataReportResolvedGraphJsonType }] };
