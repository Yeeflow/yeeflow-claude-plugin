import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable, mapNativeListSequence, anyNativeListSequence } from '../list/native-definition-projection.js';
import { createNativeWorkflowBuildGuideSchema } from './native-workflow-node-schema-paths.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
const promptKnownTypes = new Set(['StartNoneEvent', 'EndNoneEvent', 'EndRejectEvent', 'CandidateTask', 'MultiAssignmentTask', 'InclusiveGateway', 'Connector', 'SetVariableTask', 'MailTask', 'Delay', 'SequenceFlow']);
export const isNativeWorkflowCommonNodeType = (type) => promptKnownTypes.has(type);
const ordinal = (left, right) => left === right ? 0 : left === null ? -1 : right === null ? 1 : left < right ? -1 : 1;
function orderById(values) {
    return [...nativeListEnumerable(values)].map((value, index) => ({ value: n(value), key: n(value).Id, index }))
        .sort((left, right) => ordinal(left.key, right.key) || left.index - right.index).map(item => item.value);
}
export function buildNativeWorkflowQueryDataResultBindings(workflow, primitives) {
    const hash = primitives.JsonDomHashContext, listTargets = new Arr([], undefined, hash), variables = n(n(workflow).Variables);
    const listReferences = primitives.ToDictionaryOrdinal(nativeListEnumerable(variables.ListReferences), reference => n(reference).Id);
    const basic = (function* () { for (const variable of nativeListEnumerable(variables.Basic))
        if (n(variable).Type === 'list')
            yield variable; })();
    const text = (value) => Value.create(value, nativeJsonDomTypes.string, undefined, hash);
    for (const variable of orderById(basic)) {
        const value = variable.Value;
        if (value === null || value.valueKind !== 'String' || isBuilderWhitespace(value.getString() ?? '') || !listReferences.has(value.getString()))
            continue;
        const listReference = listReferences.get(value.getString()), fieldMapTargets = new Arr([], undefined, hash);
        for (const field of orderById(n(listReference).Fields))
            fieldMapTargets.add(new Obj([['id', text(field.Id)], ['name', text(field.Name)], ['type', text(field.Type)]], undefined, hash));
        listTargets.add(new Obj([['listName', text(variable.Id)], ['variableName', text(variable.Name)], ['variableType', text(variable.Type)],
            ['listrefId', text(n(listReference).Id)], ['fieldMapTargets', fieldMapTargets]], undefined, hash));
    }
    return new Obj([['listTargets', listTargets]], undefined, hash);
}
export class NativeWorkflowNodeBuildGuideProperty {
    name;
    required;
    valueType;
    enumValues;
    formulaPaths;
    formulaPlaceholder;
    flowExpressionPaths;
    emailExpressionPaths;
    description;
    schema;
    constructor(name, required, valueType, enumValues, formulaPaths, formulaPlaceholder, flowExpressionPaths, emailExpressionPaths, description, schema) {
        this.name = name;
        this.required = required;
        this.valueType = valueType;
        this.enumValues = enumValues;
        this.formulaPaths = formulaPaths;
        this.formulaPlaceholder = formulaPlaceholder;
        this.flowExpressionPaths = flowExpressionPaths;
        this.emailExpressionPaths = emailExpressionPaths;
        this.description = description;
        this.schema = schema;
    }
}
/** Select stays lazy: Source does not evaluate the property schemas until the result is serialized. */
export function projectNativeWorkflowBuildGuideProperties(contract) {
    return mapNativeListSequence(contract.Properties, ([name, property]) => new NativeWorkflowNodeBuildGuideProperty(name, anyNativeListSequence(contract.RequiredProperties, required => required === name), n(property).ValueType, n(property).EnumValues, n(property).FormulaPaths, n(n(property).FormulaPaths).length > 0 ? 'Set each exact formula path itself to []; do not wrap that array in {type:2,value:[]} unless the parent Schema explicitly defines the wrapper.' : null, n(property).FlowExpressionPaths, n(property).EmailExpressionPaths, n(n(property).Description).length <= 240 ? n(property).Description : n(property).Description.slice(0, 240), createNativeWorkflowBuildGuideSchema(n(property).ValidationSchema)));
}
export class NativeWorkflowNodeBuildGuide {
    type;
    teachingSamples;
    properties;
    constructor(type, teachingSamples, properties) {
        this.type = type;
        this.teachingSamples = teachingSamples;
        this.properties = properties;
    }
}
export class NativeWorkflowNodeBuildGuideContent {
    complete;
    commonTypesCovered;
    extendedDiscoveryRequired;
    guides;
    queryDataResultBindings;
    unknownTypes;
    supportedTypes;
    constructor(complete, commonTypesCovered, extendedDiscoveryRequired, guides, queryDataResultBindings, unknownTypes, supportedTypes) {
        this.complete = complete;
        this.commonTypesCovered = commonTypesCovered;
        this.extendedDiscoveryRequired = extendedDiscoveryRequired;
        this.guides = guides;
        this.queryDataResultBindings = queryDataResultBindings;
        this.unknownTypes = unknownTypes;
        this.supportedTypes = supportedTypes;
    }
}
