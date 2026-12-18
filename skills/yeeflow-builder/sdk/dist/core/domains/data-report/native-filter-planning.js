import { NativeJsonElement, NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { nativeDataListMetadataJsonTypes } from '../../data-list-metadata-json.js';
import { nativeFilterJsonOptions } from '../list/native-filter-json.js';
import { nativeFilterPlanArtifactJsonType } from '../list/native-filter-configure.js';
import { validateNativeFilterLiteralPlan, validateNativeFilterLiteralConditions } from '../list/native-filter-literal-operands.js';
import { nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { permissionBlank } from '../permissions/text.js';
import { nativeJsonElementDeepEquals } from '../../native-json-dom.js';
export class NativeDataReportFilterContinuationState {
    Target;
    Fields;
    NodeId;
    constructor(Target, Fields, NodeId = null) {
        this.Target = Target;
        this.Fields = Fields;
        this.NodeId = NodeId;
    }
}
export class NativeDataReportFilterField {
    Metadata;
    constructor(Metadata) {
        this.Metadata = Metadata;
    }
}
export const nativeDataReportFilterContinuationStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportFilterPlanningTool+FilterContinuationState', constructorParameters: true, members: [
        { name: 'Target', type: { kind: 'string' } }, { name: 'Fields', type: { kind: 'array', element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: 'System.Collections.Generic.IReadOnlyList`1' } }, { name: 'NodeId', type: { kind: 'string' }, defaultValue: null },
    ] };
export const nativeDataReportFilterFieldJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportFilterPlanningTool+DataReportFilterField', constructorParameters: true, members: [
        { name: 'Metadata', type: nativeDataListMetadataJsonTypes.DataListFieldMetadata },
    ] };
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** Entire Compile/Projection/AuthoredOperands/RuntimeFilter/ParseFields/RequiredString Source bodies. */
export class NativeDataReportFilterPlanningCore {
    Primitives;
    Mutation;
    Graph;
    constructor(Primitives, Mutation, Graph) {
        this.Primitives = Primitives;
        this.Mutation = Mutation;
        this.Graph = Graph;
    }
    Compile(content, current, mode, literalOnly, fields) {
        const planned = deserializeNativeJson(content, nativeFilterPlanArtifactJsonType, nativeFilterJsonOptions);
        if (planned === null)
            argument('Filter Planning Agent returned an invalid artifact.');
        if (literalOnly)
            validateNativeFilterLiteralPlan(planned);
        const conditions = this.Mutation.Apply(current, planned.Plan, mode, 'datareport', planned.Formulas, fields);
        this.Mutation.ValidateOutput(conditions);
        if (!literalOnly)
            return [conditions, null];
        this.Graph.ValidateFormulaFields(conditions, new Set(select(fields, field => n(field).FieldName)));
        return [conditions, this.ProjectRuntimeFilters(conditions)];
    }
    ProjectRuntimeFilters(conditions) {
        validateNativeFilterLiteralConditions(conditions);
        const nodes = [...conditions.enumerateArray()];
        if (any(nodes, node => { const nested = node.tryGetProperty('conditions'); return nested !== undefined && nested.valueKind === 'Array' && nested.getArrayLength() > 0; }))
            argument('Grouped Data Filter conditions cannot yet be projected to the runtime filters array. Use an equivalent flat condition set.');
        return this.Primitives.SerializeDefaultObjectToElement([...select(nodes, node => this.ToRuntimeFilter(node))]);
    }
    ValidateAuthoredOperands(resource, baselineResource) {
        const baseline = baselineResource === null ? null : new NativeJsonDocument(baselineResource);
        try {
            const prior = baseline === null ? null : this.Primitives.Dictionary.ToDefault(where(baseline.rootElement.getProperty('childshapes').enumerateArray(), node => node.getProperty('stencil').getProperty('id').getString() === 'filter'), node => node.getProperty('id').getString(), node => node.getProperty('properties').getProperty('conditions'));
            for (const node of where(resource.getProperty('childshapes').enumerateArray(), node => node.getProperty('stencil').getProperty('id').getString() === 'filter')) {
                const id = node.getProperty('id').getString(), conditions = node.getProperty('properties').getProperty('conditions'), previous = prior === null ? null : this.Primitives.Dictionary.TryGet(prior, id);
                if (previous?.Found && nativeJsonElementDeepEquals(previous.Value, conditions))
                    continue;
                try {
                    validateNativeFilterLiteralConditions(conditions);
                }
                catch (error) {
                    if (!this.Primitives.ExceptionIs(error, 'ArgumentException'))
                        throw error;
                    throw this.Primitives.ArgumentException(`Data Filter '${id ?? ''}': ${this.Primitives.ExceptionMessage(error)}`, error);
                }
            }
        }
        finally {
            baseline?.dispose();
        }
    }
    ToRuntimeFilter(condition) {
        const whereName = condition.getProperty('left').getString(), type = this.Primitives.ParseInt32Invariant(condition.getProperty('op').getString()), pre = condition.getProperty('pre').getString();
        const filter = this.Primitives.Dictionary.NewDefault();
        filter.set('WhereName', whereName);
        filter.set('Type', type);
        filter.set('Pre', pre);
        const right = condition.tryGetProperty('right');
        if (right !== undefined)
            filter.set('Value', right.clone());
        return filter;
    }
    ParseFields(fields) {
        if (fields.valueKind !== 'Array' || fields.getArrayLength() === 0)
            argument('At least one selectable filter field is required.');
        const ids = new Set();
        return [...select(fields.enumerateArray(), field => {
                const id = this.RequiredString(field, 'id');
                if (ids.has(id))
                    argument(`Duplicate filter field ID '${id ?? ''}'.`);
                ids.add(id);
                const type = this.RequiredString(field, 'type'), value = field.tryGetProperty('rules'), rules = value !== undefined && value.valueKind === 'Object' ? value.clone() : this.Primitives.SerializeDefaultObjectToElement({});
                const metadata = { FieldID: id, FieldName: id, InternalName: id, Type: type, DisplayName: this.RequiredString(field, 'name'), IsUnique: false, IsSystem: false, ReadOnly: false, Rules: rules, DefaultValue: null };
                return new NativeDataReportFilterField(metadata);
            })];
    }
    RequiredString(source, property) {
        if (source.valueKind === 'Object') {
            const value = source.tryGetProperty(property);
            if (value !== undefined && value.valueKind === 'String' && !permissionBlank(value.getString()))
                return value.getString();
        }
        return argument(`Each filter field requires non-empty '${property}'.`);
    }
}
