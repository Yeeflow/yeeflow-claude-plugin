import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, mapNativeListSequence as select, concatNativeListSequence as concat } from '../list/native-definition-projection.js';
/** Entire Source result record, retaining the complete Resource and original replacement dictionary. */
export class NativeDataReportGraphIdentityResult {
    Resource;
    Replacements;
    constructor(Resource, Replacements) {
        this.Resource = Resource;
        this.Replacements = Replacements;
    }
}
export const nativeDataReportGraphIdentityResultJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportGraphIdentity+Result', constructorParameters: true, members: [
        { name: 'Resource', type: { kind: 'json-element' } }, { name: 'Replacements', type: { kind: 'dictionary', value: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyDictionary`2' } },
    ] };
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidOperationException', message); };
/** All original Normalize/Allocate/Map/Replace/RewriteMap/Conditions/Formula/IsNumericId/Shapes/Id/Fields bodies. */
export class NativeDataReportGraphIdentity {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Normalize(resource, existingResource, nextId, deriveInheritedFields = false) {
        const p = this.Primitives, d = p.Dictionary, root = n(Node.parse(resource.getRawText(), undefined, {}, p.HashContext)).asObject(), shapes = this.Shapes(root);
        const previous = existingResource === null ? [] : this.Shapes(n(Node.parse(existingResource, undefined, {}, p.HashContext)).asObject());
        const existingShapes = new Set(select(previous, this.Id)), existingFields = new Set(select(this.AllFields(previous), this.Id)), replacements = d.NewOrdinal();
        const reserved = new Set(concat(concat(concat(select(shapes, this.Id), select(this.AllFields(shapes), this.Id)), existingShapes), existingFields));
        const allocate = (id, prefix, existing) => {
            if (!n(id).startsWith(prefix) || id.length === prefix.length)
                argument(`Data Report ID '${id ?? ''}' must begin with '${prefix}'.`);
            if (existing.has(id) || d.ContainsKey(replacements, id))
                return;
            for (let attempt = 0; attempt < 100; attempt++) {
                const generated = prefix + (n(nextId)() ?? '');
                if (!this.IsNumericId(generated, prefix))
                    invalid('The ID generator must produce decimal digits for Data Report component IDs.');
                if (reserved.has(generated))
                    continue;
                reserved.add(generated);
                d.Add(replacements, id, generated);
                return;
            }
            invalid('The ID generator could not allocate a unique Data Report component ID.');
        };
        const map = (id) => { const found = d.TryGet(replacements, id); return found.Found ? found.Value : id; };
        const string = (value) => Value.create(value, nativeJsonDomTypes.string);
        const replace = (value, property) => {
            const token = n(value).get(property);
            if (token instanceof Value) {
                const id = token.tryGetValue('System.String');
                if (id.success)
                    value.set(property, string(map(id.value)));
            }
        };
        const rewriteMap = (value) => {
            const rewritten = new Obj([], undefined, p.HashContext);
            for (const [key, field] of n(value))
                rewritten.set(map(key), string(map(n(field).getValue('System.String'))));
            return rewritten;
        };
        const rewriteFormula = (value) => {
            if (value instanceof Arr)
                for (const token of value)
                    rewriteFormula(token);
            else if (value instanceof Obj) {
                const type = value.get('type');
                if ((type === null ? null : type.getValue('System.String')) === 'expr') {
                    const exprType = value.get('exprType');
                    if ((exprType === null ? null : exprType.getValue('System.String')) === 'list_field')
                        replace(value, 'id');
                }
                rewriteFormula(value.get('params'));
            }
        };
        const rewriteConditions = (value) => {
            if (!(value instanceof Arr))
                return;
            for (const item of value)
                if (item instanceof Obj) {
                    replace(item, 'left');
                    rewriteFormula(item.get('right'));
                    rewriteConditions(item.get('conditions'));
                }
        };
        for (const shape of shapes)
            allocate(this.Id(shape), 's_', existingShapes);
        for (const field of this.AllFields(shapes))
            allocate(this.Id(field), 'f_', existingFields);
        for (const shape of shapes) {
            replace(shape, 'id');
            for (const references of ['incoming', 'outgoing']) {
                const refs = shape.get(references);
                if (refs instanceof Arr)
                    for (const reference of refs)
                        if (reference instanceof Obj)
                            replace(reference, 'id');
            }
            const stencil = n(n(shape.get('stencil')).get('id')).getValue('System.String');
            if (stencil === 'SequenceFlow') {
                replace(n(shape.get('source')).asObject(), 'id');
                replace(n(shape.get('target')).asObject(), 'id');
                continue;
            }
            const properties = shape.get('properties');
            if (!(properties instanceof Obj))
                continue;
            for (const field of this.Fields(shape)) {
                replace(field, 'id');
                if (deriveInheritedFields && stencil === 'map') {
                    const fieldType = field.get('type'), type = fieldType instanceof Value ? fieldType.tryGetValue('System.String') : null;
                    if (!(type?.success && type.value === 'calculated'))
                        continue;
                }
                const lineage = field.get('source');
                if (lineage instanceof Value) {
                    const parts = n(lineage.getValue('System.String')).split('#');
                    if (parts.length === 2)
                        field.set('source', string((map(parts[0]) ?? '') + '#' + (map(parts[1]) ?? '')));
                }
                const sourceMap = field.get('src');
                if (sourceMap instanceof Obj)
                    field.set('src', rewriteMap(sourceMap));
                const rules = field.get('rules');
                rewriteFormula(rules === null ? null : rules.get('calculated'));
            }
            const order = properties.get('dataSort');
            if (order instanceof Arr)
                for (let index = 0; index < order.count; index++)
                    order.setAt(index, string(map(n(order.getAt(index)).getValue('System.String'))));
            const relations = properties.get('relation');
            if (relations instanceof Arr)
                for (let index = 0; index < relations.count; index++)
                    relations.setAt(index, rewriteMap(n(relations.getAt(index)).asObject()));
            if (stencil === 'filter') {
                rewriteConditions(properties.get('conditions'));
                const filters = properties.get('filters');
                if (filters instanceof Arr)
                    for (const filter of filters)
                        if (filter instanceof Obj) {
                            replace(filter, 'WhereName');
                            rewriteFormula(filter.get('Value'));
                        }
            }
        }
        return new NativeDataReportGraphIdentityResult(p.SerializeDefaultToElement(root), replacements);
    }
    IsNumericId(id, prefix) {
        if (!n(id).startsWith(prefix) || id.length <= prefix.length)
            return false;
        for (let index = prefix.length; index < id.length; index++) {
            const digit = id.charCodeAt(index);
            if (digit < 48 || digit > 57)
                return false;
        }
        return true;
    }
    Shapes(root) { return [...select(n(n(root).get('childshapes')).asArray(), node => n(node).asObject())]; }
    Id(value) { return n(n(value).get('id')).getValue('System.String'); }
    *AllFields(shapes) { for (const shape of shapes)
        yield* this.Fields(shape); }
    *Fields(shape) {
        const properties = n(shape).get('properties');
        if (!(properties instanceof Obj))
            return;
        for (const key of ['fields', 'groups', 'metrics', 'dimensions']) {
            const fields = properties.get(key);
            if (fields instanceof Arr)
                for (const field of fields)
                    if (field instanceof Obj)
                        yield field;
        }
    }
}
