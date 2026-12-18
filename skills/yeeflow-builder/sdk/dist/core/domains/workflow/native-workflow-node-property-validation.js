// Complete WorkflowNodeGraphJson property, nested Schema, filter and Delay validation methods.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { NativeJsonDomObject as Obj } from '../../native-json-dom.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { allowNativeObjectSchemaAdditionalProperties } from '../../native-object-schema-dom.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { tryNativeListJsonInteger } from '../list/native-layout-context-contract.js';
import { getNativeWorkflowFormulaShapeErrors, resolveNativeWorkflowSchemaPathValues, relaxNativeWorkflowFormulaArrays, relaxNativeWorkflowDraftCompleteness, removeNativeWorkflowCustomSchemaKeywords } from './native-workflow-node-schema-paths.js';
import { nativeWorkflowMaximumDelayDays } from './native-workflow-node-graph-mutations.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
function regex(pattern, primitives, invariant = false) {
    return new NativeRegexMatcher(pattern, invariant ? { ...primitives.RegexServices, cultureName: '' } : primitives.RegexServices, primitives.RegexTimeoutMilliseconds);
}
export function getNativeWorkflowNodeExpressionPaths(contract) {
    const paths = new Set();
    for (const property of n(n(contract).Properties).values()) {
        for (const path of nativeListEnumerable(n(property).FlowExpressionPaths))
            paths.add(path);
        for (const path of nativeListEnumerable(property.EmailExpressionPaths))
            paths.add(path);
    }
    return [...paths];
}
export function getNativeWorkflowRequiredPropertyErrors(type, values, contract) {
    const errors = [];
    for (const name of nativeListEnumerable(n(contract).RequiredProperties))
        if (!n(values).containsKey(name))
            errors.push(`Workflow node '${type}' requires property '${name}'.`);
    return errors;
}
export function validateNativeWorkflowRequiredProperties(type, values, contract) {
    const errors = getNativeWorkflowRequiredPropertyErrors(type, values, contract);
    if (errors.length > 0)
        argument(errors.join('; '));
}
export function validateNativeWorkflowDataFilterOperands(type, values, contract) {
    for (const value of values.enumerateObject()) {
        const property = n(n(contract).Properties).get(value.name);
        if (property === undefined || !n(property).IsDataFilter || value.value.valueKind !== 'Array')
            continue;
        validateNativeWorkflowDataFilterNodes(type, value.name, value.value);
    }
}
export function validateNativeWorkflowDataFilterNodes(type, path, filters) {
    let index = 0;
    for (const filter of filters.enumerateArray()) {
        const filterPath = `${path}[${index++}]`;
        if (filter.valueKind !== 'Object')
            continue;
        const conditions = filter.tryGetProperty('conditions');
        if (conditions?.valueKind === 'Array' && conditions.getArrayLength() > 0) {
            validateNativeWorkflowDataFilterNodes(type, filterPath + '.conditions', conditions);
            continue;
        }
        const opElement = filter.tryGetProperty('op');
        if (opElement?.valueKind !== 'String')
            continue;
        const right = filter.tryGetProperty('right');
        if (right === undefined)
            continue;
        const op = opElement.getString() ?? '', show = filter.tryGetProperty('showCus');
        const showCus = show?.valueKind === 'True' || show?.valueKind === 'False' ? show.getBoolean() : null;
        if (['6', '7', '11', '12'].includes(op)) {
            if (right.valueKind !== 'Null')
                argument(`Workflow node '${type}' data filter '${filterPath}' operator '${op}' does not accept a right operand.`);
            continue;
        }
        if (right.valueKind === 'Array') {
            if (showCus !== false)
                argument(`Workflow node '${type}' data filter '${filterPath}' formula right operand requires showCus=false.`);
            continue;
        }
        if (['String', 'Number', 'True', 'False'].includes(right.valueKind)) {
            if (showCus !== true)
                argument(`Workflow node '${type}' data filter '${filterPath}' static right operand requires showCus=true.`);
            continue;
        }
        argument(`Workflow node '${type}' data filter '${filterPath}' requires a static value, a formula array, or null for a null-check operator.`);
    }
}
export function isNativeWorkflowDirectContentListLiteralFormula(type, path, value, primitives) {
    if (type !== 'ContentList' || path !== 'listdatas[].Data' || value.valueKind !== 'Array' || value.getArrayLength() !== 1)
        return false;
    const token = [...value.enumerateArray()][0];
    if (token.valueKind !== 'Object' || [...token.enumerateObject()].length !== 2)
        return false;
    const tokenType = token.tryGetProperty('type');
    if (tokenType?.valueKind !== 'String')
        return false;
    const literal = token.tryGetProperty('value');
    if (literal === undefined)
        return false;
    switch (tokenType.getString()) {
        case 'str': return literal.valueKind === 'String';
        case 'num': return literal.valueKind === 'Number' || literal.valueKind === 'String' && regex('^-?(?:0|[1-9][0-9]*)(?:\\.[0-9]+)?$', primitives, true).test(literal.getString());
        default: return false;
    }
}
export function isNativeWorkflowDirectWatermarkLiteralFormula(type, path, value, primitives) {
    if (type !== 'AddWatermark' || !regex('^watermarks\\[\\]\\.content[12]\\.value$', primitives, true).test(path) || value.valueKind !== 'Array' || value.getArrayLength() !== 1)
        return false;
    const token = [...value.enumerateArray()][0];
    if (token.valueKind !== 'Object' || [...token.enumerateObject()].length !== 2)
        return false;
    const tokenType = token.tryGetProperty('type');
    return tokenType?.valueKind === 'String' && tokenType.getString() === 'str' && token.tryGetProperty('value')?.valueKind === 'String';
}
export function validateNativeWorkflowContentListUpdateOperators(type, values) {
    if (type !== 'ContentList')
        return;
    const list = values.tryGetProperty('listdatas');
    if (list?.valueKind !== 'Array')
        return;
    const operationNode = values.tryGetProperty('type'), operation = operationNode?.valueKind === 'String' ? operationNode.getString() : null;
    for (const assignment of list.enumerateArray()) {
        if (assignment.valueKind !== 'Object')
            continue;
        const op = assignment.tryGetProperty('Per');
        if (op?.valueKind !== 'String' || op.getString() === '0')
            continue;
        if (operation !== null && operation !== 'edit')
            argument("Workflow node 'ContentList' operators Increase, Decrease, Multiply, and Divide are valid only when property 'type' is 'edit'.");
    }
}
export function nativeWorkflowTaskAssignmentRequiresDelegation(assignment, property) {
    if (property !== 'title' && property !== 'value')
        return false;
    const method = assignment.tryGetProperty('method');
    return method?.valueKind === 'String' && ['expression', 'positionorgexpr', 'positionlocexpr'].includes(method.getString());
}
export function isNativeWorkflowDynamicPositionTitleStem(assignment, property, value, primitives) {
    if (property !== 'title')
        return false;
    const type = assignment.tryGetProperty('type');
    if (type === undefined || type.getString() !== 'position')
        return false;
    const method = assignment.tryGetProperty('method');
    return method !== undefined && ['positionorgexpr', 'positionlocexpr'].includes(method.getString()) && ordinalIgnoreCaseKey(value).startsWith(ordinalIgnoreCaseKey('Job position: '))
        && !ordinalIgnoreCaseKey(value).includes(ordinalIgnoreCaseKey('<input')) && !regex('(?i)\\s+By\\s+(?:department|location)\\b', primitives).test(value);
}
export function validateNativeWorkflowNodeProperties(type, values, contract, primitives, allowDeterministicTaskOutcomeExpressions = false, draft = false) {
    // Source keeps this parameter for callers; no branch consumes it.
    void allowDeterministicTaskOutcomeExpressions;
    if (values.valueKind !== 'Object')
        argument(`Properties for workflow node '${type}' must be an object.`);
    for (const value of values.enumerateObject()) {
        const property = n(n(contract).Properties).get(value.name);
        if (property === undefined)
            continue;
        const kind = n(property).ValueType;
        const valid = kind === 'string' || kind === 'enum' ? value.value.valueKind === 'String' : kind === 'boolean' ? ['True', 'False'].includes(value.value.valueKind)
            : kind === 'number' ? value.value.valueKind === 'Number' : kind === 'array' ? value.value.valueKind === 'Array' : kind === 'object' ? value.value.valueKind === 'Object' : true;
        if (!valid)
            argument(`Workflow node '${type}' property '${value.name}' must be a ${kind} value.`);
        if (n(property.EnumValues).length > 0 && ![...nativeListEnumerable(property.EnumValues)].includes(value.value.getString()))
            argument(`Workflow node '${type}' property '${value.name}' must be one of: ${property.EnumValues.join(', ')}.`);
    }
    const schemaErrors = validateNativeWorkflowNodePropertySchemas(type, values, contract, primitives, true, draft);
    if (schemaErrors.length > 0)
        argument(schemaErrors.join('; '));
    const formulaErrors = getNativeWorkflowFormulaShapeErrors(type, values, contract, primitives);
    if (formulaErrors.length > 0)
        argument(formulaErrors.join('; '));
    validateNativeWorkflowDataFilterOperands(type, values, contract);
    validateNativeWorkflowContentListUpdateOperators(type, values);
    for (const property of n(n(contract).Properties).values())
        for (const path of nativeListEnumerable(n(property).FormulaPaths))
            for (const value of resolveNativeWorkflowSchemaPathValues(values, path, primitives))
                if (value.valueKind === 'Array' && value.getArrayLength() > 0
                    && !isNativeWorkflowDirectContentListLiteralFormula(type, path, value, primitives) && !isNativeWorkflowDirectWatermarkLiteralFormula(type, path, value, primitives))
                    argument(`Workflow node '${type}' formula path '${path}' must be populated through workflow_nodes_delegate_formula.`);
    for (const path of getNativeWorkflowNodeExpressionPaths(contract)) {
        if (path === 'notifyrules[].content' && values.tryGetProperty('notifyrules')?.valueKind === 'Array')
            continue;
        const match = regex('^usertaskassignment\\[\\]\\.(?<property>title|value)$', primitives).match(path);
        if (!match.success)
            continue;
        const property = n(match.groups.find(group => group.name === 'property')).value, assignments = values.tryGetProperty('usertaskassignment');
        if (assignments?.valueKind !== 'Array')
            continue;
        for (const assignment of assignments.enumerateArray()) {
            if (assignment.valueKind !== 'Object' || !nativeWorkflowTaskAssignmentRequiresDelegation(assignment, property))
                continue;
            const expression = assignment.tryGetProperty(property);
            if (expression?.valueKind === 'String' && (expression.getString()?.length ?? 0) > 0 && !isNativeWorkflowDynamicPositionTitleStem(assignment, property, expression.getString(), primitives))
                argument(`Workflow node '${type}' expression path '${path}' must be populated through workflow_nodes_delegate_expression.`);
        }
    }
}
export function validateNativeWorkflowNodePropertySchemas(type, values, contract, primitives, allowFormulaPlaceholders, draft = false) {
    const errors = [];
    if (type === 'AI' && values.tryGetProperty('outputVariables') !== undefined) {
        const aiType = values.tryGetProperty('type');
        if (aiType !== undefined && (aiType.valueKind !== 'String' || aiType.getString() !== 'agent'))
            errors.push("Workflow node 'AI' property 'outputVariables' is valid only when property 'type' is 'agent'.");
    }
    if (!draft && type === 'Delay')
        validateNativeWorkflowDelaySpecificTarget(values, primitives.DateTime.Now(), errors, primitives.DateTime);
    for (const value of values.enumerateObject()) {
        const property = n(n(contract).Properties).get(value.name);
        if (property === undefined)
            continue;
        const schema = n(n(property).ValidationSchema).deepClone().asObject();
        allowNativeObjectSchemaAdditionalProperties(schema);
        if (allowFormulaPlaceholders)
            relaxNativeWorkflowFormulaArrays(schema);
        removeNativeWorkflowCustomSchemaKeywords(schema);
        if (draft)
            relaxNativeWorkflowDraftCompleteness(schema);
        const result = compileNativeJsonSchemaRaw(schema.toJsonString()).evaluateListText(value.value.getRawText());
        if (result.valid)
            continue;
        const messages = new Set();
        for (const detail of result.diagnostics)
            for (const message of Object.values(detail.errors))
                messages.add(message);
        errors.push(`Workflow node '${type}' property '${value.name}' is invalid: ` + ([...messages].join('; ') || 'value does not match its nested Schema.'));
    }
    const source = values.tryGetProperty('loopValue'), configured = source?.valueKind === 'Object' ? source.tryGetProperty('value') : undefined;
    const hasSource = configured !== undefined && (configured.valueKind === 'String' ? !isBuilderWhitespace(configured.getString() ?? '') : configured.valueKind === 'Array' ? configured.getArrayLength() > 0 : !['Null', 'Undefined'].includes(configured.valueKind));
    const loopType = (!draft || hasSource) && type === 'Loop' ? values.tryGetProperty('loopType') : undefined;
    if (loopType?.valueKind === 'String') {
        const loopValue = source?.valueKind === 'Object' ? source : undefined;
        if (loopType.getString() === 'list') {
            const prefix = loopValue?.tryGetProperty('prefix'), variable = loopValue?.tryGetProperty('value');
            if (!(loopValue !== undefined && prefix?.valueKind === 'String' && prefix.getString() === '__variables_' && loopValue.tryGetProperty('type') === undefined
                && variable?.valueKind === 'String' && !isBuilderWhitespace(variable.getString() ?? '')))
                errors.push("Workflow node 'Loop' with loopType 'list' requires loopValue.prefix '__variables_' and a non-empty Workflow list-variable ID string in loopValue.value; loopValue.type and Formula expressions are not supported.");
        }
        else if (loopType.getString() === 'number' || loopType.getString() === 'values') {
            const sourceType = loopValue?.tryGetProperty('type'), integer = sourceType?.valueKind === 'Number' ? tryNativeListJsonInteger(sourceType, 'System.Int32') : null;
            if (!(loopValue !== undefined && loopValue.tryGetProperty('prefix') === undefined && integer === 2 && loopValue.tryGetProperty('value')?.valueKind === 'Array'))
                errors.push(`Workflow node 'Loop' with loopType '${loopType.getString()}' requires loopValue.type 2 and a Yeeflow Calculation expression array in loopValue.value.`);
        }
    }
    return errors;
}
function delayTargetText(values) {
    const type = values.tryGetProperty('type');
    if (type?.valueKind !== 'String' || type.getString() !== 'until')
        return null;
    const until = values.tryGetProperty('until');
    if (until?.valueKind !== 'Object')
        return null;
    const sub = until.tryGetProperty('subType');
    if (sub?.valueKind !== 'String' || sub.getString() !== 'specific')
        return null;
    const specific = until.tryGetProperty('specific');
    if (specific?.valueKind !== 'Object')
        return null;
    const date = specific.tryGetProperty('date');
    if (date?.valueKind !== 'String')
        return null;
    const time = specific.tryGetProperty('time');
    if (time?.valueKind !== 'String')
        return null;
    return [date.getString() ?? '', time.getString() ?? ''];
}
export function validateNativeWorkflowDelaySpecificTarget(values, serverNow, errors, primitives) {
    const texts = delayTargetText(values);
    if (texts === null || isBuilderWhitespace(texts[0]) || isBuilderWhitespace(texts[1]))
        return;
    const requested = texts[0] + ' ' + texts[1], target = primitives.TryParseInvariantAllowWhiteSpaces(requested);
    if (target === null) {
        n(errors).push("Workflow node 'Delay' specific target must contain a valid date and time in properties.until.specific.date and properties.until.specific.time.");
        return;
    }
    if (primitives.Compare(target, primitives.AddDays(serverNow, nativeWorkflowMaximumDelayDays)) > 0)
        n(errors).push(`Workflow node 'Delay' specific target '${requested}' exceeds the maximum delay of ${nativeWorkflowMaximumDelayDays} days from the current server date/time.`);
}
/** Entire Source rejection business, before the Runtime constructs the unique ToolExecutionResult. */
export function getNativeWorkflowDelayLimitRejection(alias, type, values, serverNow, primitives) {
    if (type !== 'Delay')
        return null;
    const texts = delayTargetText(values);
    if (texts === null)
        return null;
    const requestedTarget = texts[0] + ' ' + texts[1], target = primitives.TryParseInvariantAllowWhiteSpaces(requestedTarget);
    if (target === null)
        return null;
    const latest = primitives.AddDays(serverNow, nativeWorkflowMaximumDelayDays);
    if (primitives.Compare(target, latest) <= 0)
        return null;
    return { Code: 'delay_target_exceeds_maximum', Message: `Workflow node 'Delay' specific target '${requestedTarget}' exceeds the maximum delay of ${nativeWorkflowMaximumDelayDays} days from the current server date/time. A replacement date/time is required from the user before the node graph can continue.`,
        Details: { alias, requestedTarget, maximumDays: nativeWorkflowMaximumDelayDays, latestAllowedTarget: primitives.FormatInvariant(latest, 'yyyy-MM-dd HH:mm:ss'), inputRequired: true, retryable: false } };
}
