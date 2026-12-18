import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable as sequence } from '../list/native-definition-projection.js';
export const nativeDataReportGraphSchemaBase = 'https://schemas.yeeflow.com/ai-builder/';
/** Entire original static ComponentFiles in original insertion order, with original case-sensitive keys. */
export const nativeDataReportGraphComponentFiles = new Map([
    ['input', 'datasource'], ['join', 'merge'], ['append', 'append'], ['group', 'group-by'], ['filter', 'data-filter'],
    ['map', 'field-settings'], ['distinct', 'remove-duplicate'], ['output', 'data-output'], ['SequenceFlow', 'sequence-flow'],
]);
/** Complete Source diagnostic/annotation members; no leaf-error projection replaces the original List result. */
export class NativeDataReportGraphSchema {
    Root;
    Components;
    Primitives;
    constructor(Root, Components, Primitives) {
        this.Root = Root;
        this.Components = Components;
        this.Primitives = Primitives;
    }
    ComponentPath(stencil) { return 'schemas/datareport/components/' + this.Primitives.Dictionary.Get(nativeDataReportGraphComponentFiles, stencil) + '.schema.json'; }
    ValidateResource(resource) {
        const validation = this.Evaluate(this.Root, resource);
        if (this.Primitives.IsValid(validation))
            return;
        const issues = [], shapes = n(resource).tryGetProperty('childshapes');
        if (shapes?.valueKind === 'Array') {
            let index = 0;
            for (const shape of shapes.enumerateArray())
                issues.push(...this.ComponentIssues(shape, index++));
        }
        issues.push(...this.Describe(validation, resource, '', true));
        this.Throw(issues.length > 0 ? issues : this.Describe(validation, resource, ''));
    }
    ValidateComponent(shape, index) { const issues = Array.from(this.ComponentIssues(shape, index)); if (issues.length > 0)
        this.Throw(issues); }
    ComponentIssues(shape, index) {
        const prefix = '/childshapes/' + this.Primitives.FormatCurrentCultureInt32(index), stencil = this.Text(shape, ['stencil', 'id']);
        const found = stencil === null ? null : this.Primitives.TryGetComponent(this.Components, stencil);
        if (stencil === null || !found?.Found)
            return [`${prefix}/stencil/id: unknown component type '${stencil ?? ''}'.`];
        const validation = this.Evaluate(found.Value, shape);
        return this.Primitives.IsValid(validation) ? [] : this.Describe(validation, shape, prefix);
    }
    Evaluate(schema, value) { return this.Primitives.Evaluate(schema, value, { OutputFormat: 'List' }); }
    *Describe(validation, value, prefix, skipComponentItems = false) {
        const p = this.Primitives;
        for (const detail of p.Details(validation) ?? []) {
            if (p.IsValid(detail))
                continue;
            if (p.Errors(detail) === null)
                continue;
            const pointer = p.InstanceLocationToString(detail), evaluation = p.EvaluationPathToString(detail);
            if (skipComponentItems && pointer.startsWith('/childshapes/') || evaluation.includes('/if/'))
                continue;
            let fieldContext = '';
            const segments = pointer.split('/');
            if (segments.length >= 4 && segments[1] === 'properties' && ['fields', 'groups', 'metrics', 'dimensions'].includes(n(segments[2]))) {
                const parsed = p.TryParseInt32CurrentCultureInteger(n(segments[3]));
                if (parsed.Success) {
                    const properties = value.tryGetProperty('properties'), fields = properties === undefined ? undefined : properties.tryGetProperty(n(segments[2]));
                    if (fields?.valueKind === 'Array' && parsed.Value < fields.getArrayLength()) {
                        // Source has no nonnegative guard: a negative parsed index reaches the actual Element indexer.
                        const field = p.GetArrayItem(fields, parsed.Value);
                        if (this.Text(value, ['stencil', 'id']) === 'map') {
                            const excludedBranch = this.Text(field, ['type']) === 'calculated' ? '/oneOf/1/' : '/oneOf/0/';
                            if (evaluation.includes(excludedBranch))
                                continue;
                        }
                        fieldContext = `, field '${this.Text(field, ['id']) ?? ''}' (${this.Text(field, ['name']) ?? ''})`;
                    }
                }
            }
            const owner = prefix.length === 0 ? 'Resource' : `component '${this.Text(value, ['id']) ?? ''}' (${this.Text(value, ['properties', 'name']) ?? ''}, ${this.Text(value, ['stencil', 'id']) ?? ''})`;
            for (const [keyword, message] of sequence(p.Errors(detail))) {
                if (keyword === 'properties' || keyword === 'items' || keyword === 'oneOf' || keyword === 'anyOf' || keyword === 'allOf' || keyword === 'if' || keyword === 'then')
                    continue;
                yield `${owner}${fieldContext}, ${prefix}${pointer} [${keyword ?? ''}]: ${message ?? ''}`;
            }
        }
    }
    Text(value, path) {
        for (const part of path) {
            if (n(value).valueKind !== 'Object')
                return null;
            const child = value.tryGetProperty(part);
            if (child === undefined)
                return null;
            value = child;
        }
        return value.valueKind === 'String' ? value.getString() : null;
    }
    Throw(issues) {
        const seen = new Set(), selected = [];
        for (const issue of sequence(issues)) {
            if (seen.has(issue))
                continue;
            seen.add(issue);
            selected.push(issue);
            if (selected.length === 20)
                break;
        }
        throw new NativeChildRuntimeError('ArgumentException', 'Data Report Resource does not match its Schema: ' + selected.join('; '));
    }
    static RemoveAuthoringAnnotations(node) {
        if (node instanceof Obj) {
            node.remove('isFormula');
            for (const [, child] of Array.from(node))
                this.RemoveAuthoringAnnotations(child);
        }
        else if (node instanceof Arr)
            for (const child of node)
                this.RemoveAuthoringAnnotations(child);
    }
}
