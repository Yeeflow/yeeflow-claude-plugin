import { NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any, allNativeListSequence as all, singleNativeListSequence as single, validateAllNativeDataListLayouts, validateCompleteNativeFormReportViewFields, validateCompleteNativeReportViewResults } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); };
export function validateDataReportItemPermission(value) {
    if (value !== true)
        invalid('Data Report backing List IsItemPerm must be enabled.');
}
/** Entire Source Continuation validation, metadata-condition resolver, recursive condition enumeration and LayoutView preservation. */
export class NativeDataReportDelegationDefinitionValidator {
    Fields;
    Graph;
    Backing;
    Primitives;
    ViewOperations;
    constructor(Fields, Graph, Backing, Primitives, ViewOperations) {
        this.Fields = Fields;
        this.Graph = Graph;
        this.Backing = Backing;
        this.Primitives = Primitives;
        this.ViewOperations = ViewOperations;
    }
    async ValidateDefinitionAsync(definition, planNode, catalog, dataLists, isCreate, baselineLayoutView, cancellationToken, applicationCategory = null) {
        const reportId = n(n(definition).DataReport).Id;
        validateCompleteNativeReportViewResults(n(n(planNode).Contract).ReportViews, definition.Views, definition.Fields, this.ViewOperations, applicationCategory);
        if (isBuilderWhitespace(reportId ?? '') || !all(reportId, character => character >= '0' && character <= '9') || reportId !== n(definition.ListInfo).ListId)
            invalid('Data Report ID and backing ListID must be the same non-empty numeric value.');
        if (n(definition.ListInfo).Type !== 64 || n(definition.ListInfo).Status !== 1 || n(definition.ListInfo).Flags !== 1
            || n(definition.ListInfo).IsVerRecord || n(definition.ListInfo).HasComment)
            invalid('Data Report backing List metadata is invalid.');
        validateDataReportItemPermission(n(definition.ListInfo).IsItemPerm);
        const plannedName = n(planNode.Contract).DataReportName;
        if (n(definition.ListInfo).Title !== (plannedName === null ? null : trimBuilderWhitespace(plannedName)))
            invalid('The returned Data Report name does not match the approved plan.');
        this.ValidateLayoutView(n(definition.ListInfo).LayoutView, isCreate, baselineLayoutView);
        const resource = new NativeJsonDocument(n(definition.DataReport).Resource);
        try {
            const sourceConditionFields = await this.ResolveSourceConditionFieldsAsync(resource.rootElement, dataLists, cancellationToken);
            const outputFields = await this.Graph.ValidateAndResolveOutputAsync(resource.rootElement, catalog, cancellationToken, sourceConditionFields), flow = n(planNode.Contract).DataReportFlow;
            if (flow !== null && !this.Primitives.SequenceEqualOrdinal(select(outputFields, field => n(field).Name), select(n(single(flow.Components, node => n(node).Type === 'output')).Fields, field => n(field).Name)))
                invalid('Data Report output columns/order do not match the approved field flow. Preserve the planned Field Settings projection before saving.');
            const approvedLists = [...this.Primitives.OrderOrdinal(select(where(n(planNode.Contract).ResourceRefs, reference => n(reference).Kind === 'datalist'), reference => n(reference).Id))];
            const actualLists = [...this.Primitives.OrderOrdinal(this.Primitives.DistinctOrdinal(select(where(resource.rootElement.getProperty('childshapes').enumerateArray(), shape => shape.getProperty('stencil').getProperty('id').getString() === 'input'), shape => shape.getProperty('properties').getProperty('listId').getString())))];
            if (!this.Primitives.SequenceEqualOrdinal(approvedLists, actualLists))
                invalid('Data Report Data Sources do not match the approved Data List references.');
            await this.Fields.ValidateFieldsAsync(definition.Fields, 64, catalog, cancellationToken);
            validateAllNativeDataListLayouts(definition.Views, 64);
            for (const view of source(definition.Views))
                validateCompleteNativeFormReportViewFields(n(view), definition.Fields);
            this.Backing.Validate(definition.Fields, outputFields, isCreate);
        }
        finally {
            resource.dispose();
        }
    }
    async ResolveSourceConditionFieldsAsync(resource, dataLists, cancellationToken) {
        const childShapes = resource.tryGetProperty('childshapes');
        if (childShapes === undefined || childShapes.valueKind !== 'Array')
            return null;
        const sources = [...where(childShapes.enumerateArray(), shape => {
                const stencil = shape.tryGetProperty('stencil');
                if (stencil === undefined || stencil.valueKind !== 'Object')
                    return false;
                const stencilId = stencil.tryGetProperty('id');
                return stencilId !== undefined && stencilId.valueKind === 'String' && stencilId.getString() === 'input';
            })];
        const requiringMetadata = [...where(sources, source => {
                const properties = source.tryGetProperty('properties');
                if (properties === undefined || properties.valueKind !== 'Object')
                    return false;
                const fields = properties.tryGetProperty('fields');
                if (fields === undefined || fields.valueKind !== 'Array')
                    return false;
                const conditions = properties.tryGetProperty('conditions');
                if (conditions === undefined || conditions.valueKind !== 'Array')
                    return false;
                const selected = this.Primitives.ToOrdinalStringSet(select(where(fields.enumerateArray(), field => {
                    if (field.valueKind !== 'Object')
                        return false;
                    const name = field.tryGetProperty('fieldName');
                    return name !== undefined && name.valueKind === 'String';
                }), field => field.getProperty('fieldName').getString()));
                return any(this.ConditionFields(conditions), field => !this.Primitives.Contains(selected, field));
            })];
        if (requiringMetadata.length === 0)
            return null;
        const service = dataLists ?? invalid('Authoritative Data List metadata is required to validate unprojected Data Source condition fields.');
        const p = this.Primitives, lists = p.NewOrdinalDictionary(), fieldsByNode = p.NewOrdinalDictionary();
        for (const source of requiringMetadata) {
            const properties = source.getProperty('properties'), nodeId = source.getProperty('id').getString(), listId = properties.getProperty('listId').getString();
            const lookup = p.TryGetValue(lists, listId);
            let list = lookup.value;
            if (!lookup.found) {
                try {
                    list = await service.GetDataListMetadataAsync(listId, cancellationToken) ?? invalid(`Source List '${listId ?? ''}' was not found.`);
                }
                catch (error) {
                    if (error instanceof NativeChildRuntimeError && error.exceptionType === 'NotSupportedException' || p.ExceptionIs(error, 'NotSupportedException')) {
                        const failure = new NativeChildRuntimeError('ArgumentException', 'The host cannot validate unprojected Data Source condition fields.');
                        failure.cause = error;
                        throw failure;
                    }
                    throw error;
                }
                p.Add(lists, listId, list);
            }
            if (n(list).ListId !== listId)
                invalid(`Source List '${listId ?? ''}' returned mismatched authoritative identity '${n(list).ListId ?? ''}'.`);
            p.Add(fieldsByNode, nodeId, [...select(n(list).Fields, field => n(field).FieldName)]);
        }
        return fieldsByNode;
    }
    *ConditionFields(conditions) {
        if (conditions.valueKind !== 'Array')
            return;
        for (const condition of conditions.enumerateArray()) {
            if (condition.valueKind !== 'Object')
                continue;
            const nested = condition.tryGetProperty('conditions');
            if (nested !== undefined && nested.valueKind === 'Array' && nested.getArrayLength() > 0)
                yield* this.ConditionFields(nested);
            else {
                const left = condition.tryGetProperty('left');
                if (left !== undefined && left.valueKind === 'String' && !isBuilderWhitespace(left.getString() ?? ''))
                    yield left.getString();
            }
        }
    }
    ValidateLayoutView(layoutView, isCreate, baselineLayoutView) {
        if (layoutView.valueKind !== 'Object')
            invalid('Data Report backing List LayoutView is invalid.');
        const properties = [...layoutView.enumerateObject()], isPublish = layoutView.tryGetProperty('IsPublish'), hasIsPublish = isPublish !== undefined, expectedPropertyCount = hasIsPublish ? 3 : 2;
        let isViewDetail, isExport;
        if (properties.length !== expectedPropertyCount || any(properties, property => !['isViewDetail', 'isExport', 'IsPublish'].includes(property.name))
            || (isViewDetail = layoutView.tryGetProperty('isViewDetail')) === undefined || isViewDetail.valueKind !== 'True'
            || (isExport = layoutView.tryGetProperty('isExport')) === undefined || isExport.valueKind !== 'True'
            || hasIsPublish && !['True', 'False'].includes(isPublish.valueKind) || isCreate && hasIsPublish)
            invalid('Data Report backing List LayoutView is invalid.');
        if (isCreate)
            return;
        if (baselineLayoutView === null || baselineLayoutView.valueKind !== 'Object')
            invalid('The existing Data Report backing List LayoutView is invalid.');
        const baselineIsPublish = baselineLayoutView.tryGetProperty('IsPublish'), baselineHasIsPublish = baselineIsPublish !== undefined;
        if (baselineHasIsPublish && !['True', 'False'].includes(baselineIsPublish.valueKind))
            invalid('The existing Data Report backing List IsPublish state is invalid.');
        if (hasIsPublish !== baselineHasIsPublish || hasIsPublish && isPublish.getBoolean() !== baselineIsPublish.getBoolean())
            invalid('Data Report backing List LayoutView.IsPublish must be preserved unchanged during update.');
    }
}
