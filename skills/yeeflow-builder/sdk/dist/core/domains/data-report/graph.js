import { canonicalJson } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema } from '../../json-schema.js';
import { DataReportValidationError } from './errors.js';
const files = { input: 'datasource', join: 'merge', append: 'append', group: 'group-by',
    filter: 'data-filter', map: 'field-settings', distinct: 'remove-duplicate', output: 'data-output', SequenceFlow: 'sequence-flow' };
export const DATA_REPORT_GRAPH_REQUIREMENTS = ['schemas/datareport/resource.schema.json', 'schemas/data-filter/schema.json',
    ...Object.values(files).map(file => `schemas/datareport/components/${file}.schema.json`)];
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const json = (value) => value;
const fail = (message) => { throw new DataReportValidationError(message); };
function text(value, key) {
    return object(value) && typeof value[key] === 'string' && value[key].trim() ? value[key] : fail(`Required string '${key}' is missing.`);
}
function prefix(value, start, kind) { if (!value.startsWith(start) || value.length === start.length)
    fail(`${kind} ID '${value}' must begin with '${start}'.`); }
export function dataReportControlType(field) {
    return field.type === 'number' ? object(field.rules) && field.rules.percentage === true ? 'percent' : 'input_number'
        : field.type === 'datetime' ? 'datepicker' : field.type === 'boolean' ? 'switch' : field.type;
}
function readFields(fields) {
    return fields.map(field => {
        const id = text(field, 'id');
        prefix(id, 'f_', 'Data Report field');
        let type = text(field, 'type'), rules = {};
        if (type === 'calculated') {
            type = text(field.rules.calculated_result, 'type');
            rules = structuredClone(field.rules.calculated_result.attrs ?? {});
        }
        return { id, name: text(field, 'name'), type, rules, definition: structuredClone(field) };
    });
}
function inherit(field) {
    const result = { id: field.id, name: field.name, type: dataReportControlType(field) };
    for (const key of ['fieldName', 'source', 'src', 'func', 'value_as'])
        if (Object.hasOwn(field.definition, key))
            result[key] = structuredClone(field.definition[key]);
    return result;
}
/** Resources are supplied by the fixed authorized execution snapshot; this code never reads files. */
function graphSchemas(resources) {
    const base = 'https://schemas.yeeflow.com/ai-builder/', schemas = {};
    function clean(value) {
        if (object(value)) {
            delete value.isFormula;
            for (const child of Object.values(value))
                clean(child);
        }
        else if (Array.isArray(value))
            for (const child of value)
                clean(child);
    }
    for (const path of DATA_REPORT_GRAPH_REQUIREMENTS) {
        const schema = JSON.parse(requireFixedResource(resources, path, 'Schema').content);
        schema.$id ??= base + path.slice(8);
        clean(schema);
        schemas[base + path.slice(8)] = schema;
    }
    const compiled = new Map();
    const evaluate = (path, value) => {
        const uri = base + path, references = { ...schemas };
        delete references[uri];
        if (!compiled.has(uri))
            compiled.set(uri, compileJsonSchema(schemas[uri], { references }));
        return compiled.get(uri).evaluate(json(value));
    };
    function describe(result, value, prefix, skipComponentItems = false) {
        return result.issues.flatMap(issue => {
            if (skipComponentItems && issue.path.startsWith('/childshapes/') || issue.schemaPath.includes('/if/') || ['properties', 'items', 'oneOf', 'anyOf', 'allOf', 'if', 'then'].includes(issue.keyword))
                return [];
            let fieldContext = '';
            const parts = issue.path.split('/'), shape = value;
            if (parts[1] === 'properties' && ['fields', 'groups', 'metrics', 'dimensions'].includes(parts[2] ?? '') && /^\d+$/.test(parts[3] ?? '')) {
                const fields = shape.properties?.[parts[2]], field = fields?.[Number(parts[3])];
                if (field) {
                    if (shape.stencil?.id === 'map' && issue.schemaPath.includes(field.type === 'calculated' ? '/oneOf/1/' : '/oneOf/0/'))
                        return [];
                    fieldContext = `, field '${field.id ?? ''}' (${field.name ?? ''})`;
                }
            }
            const owner = prefix ? `component '${shape.id ?? ''}' (${shape.properties?.name ?? ''}, ${shape.stencil?.id ?? ''})` : 'Resource';
            return [`${owner}${fieldContext}, ${prefix}${issue.path} [${issue.keyword}]: ${issue.message}`];
        });
    }
    function componentIssues(value, index) {
        const prefix = `/childshapes/${index}`, file = files[value.stencil?.id];
        if (!file)
            return [`${prefix}/stencil/id: unknown component type '${value.stencil?.id ?? ''}'.`];
        return describe(evaluate(`datareport/components/${file}.schema.json`, value), value, prefix);
    }
    const reject = (issues) => fail('Data Report Resource does not match its Schema: ' + [...new Set(issues)].slice(0, 20).join('; '));
    return { resource: (value) => {
            const result = evaluate('datareport/resource.schema.json', value);
            if (result.valid)
                return;
            const issues = [...(Array.isArray(value.childshapes) ? value.childshapes.flatMap(componentIssues) : []), ...describe(result, value, '', true)];
            reject(issues.length ? issues : describe(result, value, ''));
        }, component: (value, index) => { const issues = componentIssues(value, index); if (issues.length)
            reject(issues); } };
}
function conditionFields(conditions, fields, owner) {
    for (const condition of conditions) {
        if (object(condition) && Array.isArray(condition.conditions) && condition.conditions.length) {
            conditionFields(condition.conditions, fields, owner);
            continue;
        }
        const left = text(condition, 'left');
        if (!fields.has(left))
            fail(`${owner} condition left '${left}' is not an available field.`);
    }
}
export function validateDataReportFormulaFields(value, upstreamIds) {
    if (Array.isArray(value))
        for (const child of value)
            validateDataReportFormulaFields(child, upstreamIds);
    else if (object(value)) {
        if (value.type === 'expr') {
            if (text(value, 'exprType') !== 'list_field')
                fail('Data Report formulas can reference only immediate-upstream list_field outputs.');
            const id = text(value, 'id');
            if (!upstreamIds.has(id))
                fail(`Data Report formula field '${id}' is not emitted by its upstream component.`);
        }
        for (const child of Object.values(value))
            validateDataReportFormulaFields(child, upstreamIds);
    }
}
function sourceMap(field, sources, upstream, requireEvery = false) {
    if (!object(field.src))
        fail(`Field '${text(field, 'id')}' requires an upstream source map.`);
    for (const [index, source] of sources.entries()) {
        if (!Object.hasOwn(field.src, source)) {
            if (requireEvery)
                fail(`Field '${text(field, 'id')}' is not mapped from '${source}'.`);
            continue;
        }
        if (typeof field.src[source] !== 'string' || !upstream[index].some(f => f.id === field.src[source]))
            fail(`Field '${text(field, 'id')}' maps an unknown output of '${source}'.`);
    }
    if (Object.keys(field.src).some(source => !sources.includes(source)))
        fail(`Field '${text(field, 'id')}' maps a non-upstream component.`);
}
function deriveLineage(fields, sources, upstream) {
    for (const field of fields) {
        if (!object(field.src))
            continue;
        const mapped = sources.flatMap((source, index) => upstream[index].filter(f => f.id === field.src[source]));
        if (!mapped.length)
            continue;
        const primary = mapped.find(f => typeof f.definition.source === 'string' && f.definition.source === field.source) ?? mapped[0];
        if (typeof primary.definition.source === 'string')
            field.source = primary.definition.source;
    }
}
function appendFields(fields, sources, upstream) {
    return fields.map(field => {
        sourceMap(field, sources, upstream, true);
        const mapped = sources.map((source, index) => upstream[index].find(f => f.id === text(field.src, source)));
        const type = dataReportControlType(mapped[0]), mismatch = mapped.findIndex(f => dataReportControlType(f) !== type);
        if (mismatch >= 0)
            fail(`Append field '${text(field, 'id')}' maps incompatible upstream types: '${sources[0]}#${mapped[0].id}' is '${type}', '${sources[mismatch]}#${mapped[mismatch].id}' is '${dataReportControlType(mapped[mismatch])}'. Normalize the inputs with Field Settings before appending.`);
        const lineage = text(field, 'source'), primary = mapped.find(f => f.definition.source === lineage) ?? mapped[0];
        return { id: text(field, 'id'), name: text(field, 'name'), type: primary.type, rules: structuredClone(primary.rules), definition: structuredClone(field) };
    });
}
function runtimeFilters(conditions, filters) {
    if (conditions.some(c => object(c) && Array.isArray(c.conditions) && c.conditions.length))
        fail('Grouped Data Filter conditions cannot be projected to runtime filters yet.');
    if (conditions.length !== filters.length)
        fail('Data Filter conditions and runtime filters must have the same count.');
    for (const [index, condition] of conditions.entries()) {
        const filter = filters[index];
        if (text(filter, 'WhereName') !== text(condition, 'left') || !object(filter) || !Number.isInteger(filter.Type) || String(filter.Type) !== text(condition, 'op') || text(filter, 'Pre') !== text(condition, 'pre'))
            fail('Data Filter runtime filters do not match their editable conditions.');
        if (!object(condition) || !object(filter))
            return fail("Required string 'left' is missing.");
        if (Object.hasOwn(condition, 'right') !== Object.hasOwn(filter, 'Value') || Object.hasOwn(condition, 'right') && canonicalJson(condition.right) !== canonicalJson(filter.Value))
            fail('Data Filter runtime filter Value does not match condition.right.');
    }
}
class GraphResolver {
    graph;
    sourceConditionFields;
    byId = new Map();
    incoming = new Map();
    resolved = new Map();
    visiting = new Set();
    constructor(graph, sourceConditionFields) {
        this.graph = graph;
        this.sourceConditionFields = sourceConditionFields;
        for (const shape of graph.childshapes) {
            const id = text(shape, 'id');
            if (this.byId.has(id))
                fail(`An item with the same key has already been added. Key: ${id}`);
            this.byId.set(id, shape);
        }
        for (const shape of graph.childshapes)
            if (shape.stencil.id === 'SequenceFlow') {
                const id = text(shape.target, 'id');
                this.incoming.set(id, [...(this.incoming.get(id) ?? []), text(shape.source, 'id')]);
            }
    }
    resolve(id) {
        if (this.resolved.has(id))
            return this.resolved.get(id);
        if (this.visiting.has(id))
            fail('Data Report graph must be acyclic.');
        this.visiting.add(id);
        const node = this.byId.get(id);
        if (!node)
            fail(`Unknown upstream Data Report component '${id}'.`);
        const type = node.stencil.id, p = node.properties, sources = this.incoming.get(id) ?? [];
        const count = (min, max) => { if (sources.length < min || sources.length > max)
            fail(`Component '${type}' has invalid incoming source count.`); };
        let fields;
        switch (type) {
            case 'input':
                fields = readFields(p.fields);
                break;
            case 'map':
                count(1, 1);
                fields = readFields(p.fields);
                break;
            case 'group':
                count(1, 1);
                fields = [...readFields(p.groups), ...p.metrics.map(field => {
                        prefix(text(field, 'id'), 'f_', 'Data Report field');
                        return { id: field.id, name: text(field, 'name'), type: 'input_number', rules: {}, definition: { ...structuredClone(field), source: id + '#' + field.id } };
                    })];
                break;
            case 'append':
                count(2, Infinity);
                fields = appendFields(p.fields, sources, sources.map(source => this.resolve(source)));
                break;
            case 'filter':
            case 'output':
                count(1, 1);
                fields = this.resolve(sources[0]);
                break;
            case 'distinct': {
                count(1, 1);
                const upstream = this.resolve(sources[0]);
                const keys = p.dimensions.map(f => text(f, 'id'));
                for (const key of keys)
                    if (!upstream.some(f => f.id === key))
                        fail(`Remove Duplicate dimension '${key}' is not emitted by its upstream component.`);
                fields = [...keys.map(key => upstream.find(f => f.id === key)), ...upstream].filter((f, i, a) => a.findIndex(v => v.id === f.id) === i);
                break;
            }
            case 'join': {
                count(2, 2);
                const order = p.dataSort ?? sources;
                if (order.length !== 2 || new Set(order).size !== 2 || order.some(source => !sources.includes(source)))
                    fail('Merge dataSort must contain its two incoming node IDs exactly once.');
                const rightKeys = new Set(p.relation.map(r => r[order[1]])), left = this.resolve(order[0]), right = this.resolve(order[1]);
                fields = [...left, ...right.filter(f => !p.mergeFields || !rightKeys.has(f.id))].filter((f, i, a) => a.findIndex(v => v.id === f.id) === i);
                if (p.join === 'inner' || p.join === 'right' || p.join === 'full' && p.mergeFields) {
                    const names = new Set();
                    fields = fields.map(f => {
                        let name = f.name;
                        for (let suffix = 1; names.has(name); suffix++)
                            name = f.name + '_' + suffix;
                        names.add(name);
                        return { ...f, name };
                    });
                }
                break;
            }
            default: return fail(`Unsupported Data Report stencil '${type}'.`);
        }
        if (type === 'input') {
            for (const field of p.fields)
                if (text(field, 'source') !== `${id}#${text(field, 'id')}`)
                    fail(`Data Source field '${field.id}' has invalid lineage.`);
            conditionFields(p.conditions, new Set(this.sourceConditionFields?.[id] ?? p.fields.map(f => text(f, 'fieldName'))), 'Data Source');
        }
        else {
            const upstream = sources.map(source => this.resolve(source)), upstreamIds = new Set(upstream.flat().map(f => f.id));
            if (type === 'filter') {
                conditionFields(p.conditions, upstreamIds, 'Data Filter');
                validateDataReportFormulaFields(p.conditions, upstreamIds);
                runtimeFilters(p.conditions, p.filters);
            }
            else if (type === 'map')
                for (const field of p.fields) {
                    if (field.type === 'calculated') {
                        if (text(field, 'source') !== `${id}#${text(field, 'id')}`)
                            fail(`Field Settings calculated field '${field.id}' has invalid self lineage.`);
                        validateDataReportFormulaFields(field.rules.calculated, upstreamIds);
                    }
                    else if (!upstreamIds.has(field.id))
                        fail(`Field Settings inherited field '${field.id}' is not emitted by its upstream component.`);
                }
            else if (type === 'group')
                for (const field of [...p.groups, ...p.metrics]) {
                    if (upstreamIds.has(field.id))
                        fail(`Group output field '${field.id}' must use a new generated field ID.`);
                    sourceMap(field, sources, upstream, true);
                    const sourceType = dataReportControlType(upstream[0].find(f => f.id === text(field.src, sources[0])));
                    if (text(field, 'type') !== sourceType)
                        fail(`Group output field '${field.id}' type must match its upstream field type '${sourceType}'.`);
                }
            else if (type === 'distinct')
                for (const field of p.dimensions) {
                    if (!upstreamIds.has(field.id))
                        fail(`Component '${type}' field '${field.id}' is not emitted by its upstream component.`);
                    sourceMap(field, sources, upstream);
                }
            else if (type === 'join')
                for (const relation of p.relation)
                    for (const [index, source] of sources.entries())
                        if (typeof relation[source] !== 'string' || !upstream[index].some(f => f.id === relation[source]))
                            fail(`Merge relation does not reference an output field of '${source}'.`);
            if (new Set(fields.map(f => f.id)).size !== fields.length)
                fail(`Component '${id}' emits duplicate field IDs.`);
        }
        this.visiting.delete(id);
        this.resolved.set(id, fields);
        return fields;
    }
}
function resolveGraph(graph, schemas, sourceConditionFields) {
    schemas.resource(graph);
    const resolver = new GraphResolver(graph, sourceConditionFields), outgoing = new Map();
    for (const shape of graph.childshapes)
        prefix(text(shape, 'id'), 's_', 'Data Report shape');
    const nodes = graph.childshapes.filter(s => s.stencil.id !== 'SequenceFlow'), output = nodes.filter(s => s.stencil.id === 'output');
    for (const flow of graph.childshapes.filter(s => s.stencil.id === 'SequenceFlow')) {
        const source = text(flow.source, 'id'), target = text(flow.target, 'id'), sourceNode = resolver.byId.get(source), targetNode = resolver.byId.get(target);
        if (!sourceNode || sourceNode.stencil.id === 'SequenceFlow')
            fail(`Sequence Flow '${flow.id}' source '${source}' is not a node.`);
        if (!targetNode || targetNode.stencil.id === 'SequenceFlow')
            fail(`Sequence Flow '${flow.id}' target '${target}' is not a node.`);
        if (sourceNode.stencil.id === 'input' && targetNode.stencil.id === 'output')
            fail(`Data Source '${source}' cannot connect directly to Data output '${target}'; add a transform component between them.`);
        outgoing.set(source, [...(outgoing.get(source) ?? []), target]);
        for (const [node, property] of [[sourceNode, 'outgoing'], [targetNode, 'incoming']])
            if (!node[property].some(ref => text(ref, 'id') === flow.id))
                fail(`Node '${node.id}' does not reference Sequence Flow '${flow.id}' in ${property}.`);
    }
    for (const node of nodes) {
        if ((resolver.incoming.get(node.id)?.length ?? 0) !== node.incoming.length)
            fail(`Node '${node.id}' incoming references do not match Sequence Flows.`);
        if ((outgoing.get(node.id)?.length ?? 0) !== node.outgoing.length)
            fail(`Node '${node.id}' outgoing references do not match Sequence Flows.`);
    }
    const outputFields = resolver.resolve(output[0].id);
    if (!outputFields.length)
        fail('Data Report output must expose at least one field.');
    if (new Set(outputFields.map(f => f.id)).size !== outputFields.length)
        fail('Data Report output field IDs must be unique.');
    const ancestors = new Set(), pending = [output[0].id];
    while (pending.length) {
        const id = pending.pop();
        if (ancestors.has(id))
            continue;
        ancestors.add(id);
        pending.push(...(resolver.incoming.get(id) ?? []));
    }
    const disconnected = nodes.filter(node => !ancestors.has(node.id)).map(node => node.id);
    if (disconnected.length)
        fail('Every Data Report node must contribute to Data output. Disconnected: ' + disconnected.join(', '));
    return { outputFields: structuredClone(outputFields), nodeFields: Object.fromEntries(resolver.resolved) };
}
export function validateCompleteDataReportGraph(graph, resources, sourceConditionFields) {
    return resolveGraph(graph, graphSchemas(resources), sourceConditionFields);
}
/** Derives inherited fields and lineage before hard validation, including partial upstream previews. */
export function prepareCompleteDataReportGraph(input, resources, sourceConditionFields, throughNodeId) {
    const resource = structuredClone(input), schemas = graphSchemas(resources), resolver = new GraphResolver(resource, sourceConditionFields), visiting = new Set();
    const prepare = (id) => {
        if (resolver.resolved.has(id))
            return;
        if (visiting.has(id))
            fail('Data Report graph must be acyclic.');
        visiting.add(id);
        const node = resolver.byId.get(id);
        if (!node)
            fail(`Unknown upstream Data Report component '${id}'.`);
        const index = resource.childshapes.indexOf(node);
        if (node.stencil.id === 'SequenceFlow') {
            schemas.component(node, index);
            visiting.delete(id);
            return;
        }
        const sources = resolver.incoming.get(id) ?? [];
        for (const source of sources)
            prepare(source);
        const p = node.properties, type = node.stencil.id;
        if (type === 'map' && sources.length === 1 && Array.isArray(p.fields)) {
            const upstream = resolver.resolved.get(sources[0]);
            p.fields = p.fields.map((field, fieldIndex) => {
                if (field.type === 'calculated')
                    return field;
                const original = upstream.find(f => f.id === field.id);
                if (!original)
                    fail(`Component '${id}' (${type}), /childshapes/${index}/properties/fields/${fieldIndex}/id: inherited field '${field.id}' is not emitted by its upstream component.`);
                const inherited = inherit(original);
                if (Object.hasOwn(field, 'name'))
                    inherited.name = field.name;
                return inherited;
            });
        }
        if (type === 'append' && Array.isArray(p.fields)) {
            const upstream = sources.map(source => resolver.resolved.get(source));
            deriveLineage(p.fields, sources, upstream);
            const inherited = appendFields(p.fields, sources, upstream);
            p.fields.forEach((field, index) => { field.type = dataReportControlType(inherited[index]); });
        }
        else if (type === 'group' || type === 'distinct') {
            const upstream = sources.map(source => resolver.resolved.get(source));
            for (const fields of type === 'group' ? [p.groups, p.metrics] : [p.dimensions])
                deriveLineage(fields, sources, upstream);
        }
        schemas.component(node, index);
        resolver.resolve(id);
        visiting.delete(id);
    };
    if (throughNodeId !== undefined) {
        prepare(throughNodeId);
        return { resource, graph: { outputFields: structuredClone(resolver.resolved.get(throughNodeId)), nodeFields: Object.fromEntries(resolver.resolved) } };
    }
    for (const id of resolver.byId.keys())
        prepare(id);
    return { resource, graph: resolveGraph(resource, schemas, sourceConditionFields) };
}
export function validateDataReportSourceSuccessors(graph) {
    const byId = new Map(graph.childshapes.map(shape => [shape.id, shape]));
    for (const flow of graph.childshapes.filter(shape => shape.stencil.id === 'SequenceFlow')) {
        const source = byId.get(text(flow.source, 'id')), target = byId.get(text(flow.target, 'id'));
        if (source.stencil.id !== 'input')
            continue;
        if (target.stencil.id === 'filter')
            fail('Data Source cannot connect directly to Data Filter; put source-field predicates in Data Source conditions.');
        if (target.stencil.id === 'map' && !target.properties.fields.some(f => f.type === 'calculated'))
            fail('Field Settings directly after Data Source must contain at least one calculated field; inherited-only selection is not allowed there.');
    }
}
