import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as types } from '../../native-json-dom.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeDataFilterOperatorDefinitions, isNativeDataFilterOperator, nativeDataFilterRequiresRightOperand } from '../../native-data-filter-operators.js';
import { NativeFilterNullReferenceError } from './filter-source-error.js';
import { NativeFilterHostException } from './native-filter-metadata-context.js';
const codes = new Map(nativeDataFilterOperatorDefinitions.map(({ label, code }) => [label, code]));
const argument = (message) => { throw new NativeJsonValueError('ArgumentException', message); };
const invalidData = (message) => { throw new NativeFilterHostException('System.IO.InvalidDataException', message); };
const nonnull = (value) => { if (value === null)
    throw new NativeFilterNullReferenceError(); return value; };
function nonempty(value, name) {
    if (value.valueKind !== 'String' || isBuilderWhitespace(value.getString()))
        argument(`${name} must be a non-empty string.`);
    return trimBuilderWhitespace(value.getString());
}
function required(source, name) {
    const value = source.tryGetProperty(name);
    return value === undefined ? argument(`${name} is required.`) : nonempty(value, name);
}
function logic(source, name) { const value = required(source, name); return value === 'and' || value === 'or' ? value : argument(`${name} must be 'and' or 'or'.`); }
function parseLeaf(node) {
    const field = required(node, 'field'), requestedOperator = required(node, 'operator'), op = codes.get(requestedOperator) ?? requestedOperator;
    if (!isNativeDataFilterOperator(op))
        argument(`Unsupported Data Filter operator '${requestedOperator}'.`);
    const value = node.tryGetProperty('staticValue'), formulaValue = node.tryGetProperty('formulaRequirement'), label = node.tryGetProperty('aiLabel'), description = node.tryGetProperty('aiDescription'), aiLabel = label === undefined ? null : nonempty(label, 'aiLabel'), aiDescription = description === undefined ? null : nonempty(description, 'aiDescription'), operandKinds = (value === undefined ? 0 : 1) + (formulaValue === undefined ? 0 : 1) + (aiLabel !== null || aiDescription !== null ? 1 : 0);
    if (operandKinds > 1)
        argument('A Data Filter leaf must use one right-operand mode: staticValue, formulaRequirement, or aiLabel/aiDescription.');
    if ((aiLabel === null) !== (aiDescription === null))
        argument('aiLabel and aiDescription must be supplied together.');
    return { Kind: 'Leaf', Field: field, Operator: op, StaticValue: value?.clone() ?? null, FormulaRequirement: formulaValue === undefined ? null : nonempty(formulaValue, 'formulaRequirement'), AiLabel: aiLabel, AiDescription: aiDescription };
}
function parseNode(node) {
    if (node.valueKind !== 'Object')
        argument('Each Data Filter node must be an object.');
    const conditions = node.tryGetProperty('conditions'), isGroup = conditions !== undefined, hasLeafParts = node.tryGetProperty('field') !== undefined || node.tryGetProperty('operator') !== undefined;
    if (isGroup === hasLeafParts)
        argument('Each Data Filter node must be exactly one leaf or one group.');
    if (isGroup) {
        if (conditions.valueKind !== 'Array' || conditions.getArrayLength() === 0)
            argument('A Data Filter group requires non-empty conditions.');
        if (conditions.getArrayLength() > 50)
            argument('A Data Filter group cannot contain more than 50 conditions.');
        // Source evaluates every leaf before it reads the group logic.
        const leaves = [...conditions.enumerateArray()].map(parseLeaf);
        return { Kind: 'Group', Logic: logic(node, 'logic'), Conditions: leaves };
    }
    return parseLeaf(node);
}
export function parseNativeDataFilterConfiguration(source) {
    if (source === null || source.valueKind !== 'Object')
        argument('data_filter_configure requires a configuration object.');
    const selected = nonnull(source), rootLogic = logic(selected, 'logic'), filters = selected.tryGetProperty('filters');
    if (filters?.valueKind !== 'Array')
        argument('configuration.filters must be an array.');
    if (filters.getArrayLength() > 50)
        argument('configuration.filters cannot contain more than 50 nodes.');
    return { Logic: rootLogic, Filters: [...filters.enumerateArray()].map(parseNode) };
}
const text = (value, hash) => Value.create(value, types.string, undefined, hash);
export function serializeNativeDataFilterStaticValue(op, value, controlType, hash) {
    if (op === '9' || op === '17') {
        if (value.valueKind !== 'Array')
            argument('IN and NOT IN filters require staticValue to be an array.');
        return nonnull(text(value.getRawText(), hash));
    }
    if (op === '16') {
        const start = value.valueKind === 'Object' ? value.tryGetProperty('start') : undefined, end = value.valueKind === 'Object' ? value.tryGetProperty('end') : undefined;
        if (start?.valueKind !== 'String' || end?.valueKind !== 'String' || isBuilderWhitespace(start.getString()) || isBuilderWhitespace(end.getString()))
            argument('BETWEEN filters require staticValue { start, end } with non-empty string values.');
        return nonnull(text(start.getString() + '~' + end.getString(), hash));
    }
    if (['Array', 'Object', 'Null'].includes(value.valueKind))
        argument('A static Data Filter right operand must be a scalar except for IN, NOT IN, and BETWEEN.');
    if (value.valueKind === 'True' || value.valueKind === 'False')
        return nonnull(text(value.valueKind === 'True' ? 'true' : 'false', hash));
    if (controlType === 'data-list') {
        const serialized = value.valueKind === 'String' ? value.getString() : value.valueKind === 'Number' ? value.getRawText() : argument('A Data List static Data Filter right operand must be a scalar.');
        return nonnull(text(serialized, hash));
    }
    return nonnull(Node.parse(value.getRawText(), undefined, {}, hash));
}
export function buildNativeDataFilterConfiguration(nodes, rootLogic, controlType, depth, formulas, hash, newGuid, aiComponentMode = false) {
    if (depth > 1)
        argument('Data Filter groups cannot be nested more than one level for UI compatibility.');
    const filters = new Arr(undefined, undefined, hash);
    for (let index = 0; index < nodes.length; index++) {
        const node = nodes[index], pre = index === 0 ? 'and' : rootLogic;
        if (node.Kind === 'Group') {
            if (depth !== 0)
                argument('A Data Filter group can contain only leaf conditions.');
            const group = new Obj(undefined, undefined, hash);
            group.set('key', text(newGuid(), hash));
            group.set('pre', text(pre, hash));
            group.set('conditions', buildNativeDataFilterConfiguration(node.Conditions, node.Logic, controlType, depth + 1, formulas, hash, newGuid, aiComponentMode));
            filters.add(group);
            continue;
        }
        if (node.Kind !== 'Leaf')
            invalidData('Unknown Data Filter request node.');
        const key = newGuid(), leaf = new Obj(undefined, undefined, hash);
        leaf.set('key', text(key, hash));
        leaf.set('pre', text(pre, hash));
        leaf.set('left', text(node.Field, hash));
        leaf.set('op', text(node.Operator, hash));
        if (!nativeDataFilterRequiresRightOperand(node.Operator)) {
            if (node.StaticValue !== null || node.FormulaRequirement !== null || node.AiLabel !== null)
                argument(`Operator '${node.Operator}' does not accept a right operand.`);
            leaf.set('right', null);
        }
        else if (node.AiLabel !== null || node.AiDescription !== null) {
            if (!aiComponentMode)
                argument('aiLabel and aiDescription are supported only for AIAgent Query Items filters.');
            if (node.AiLabel === null || node.AiDescription === null || node.StaticValue !== null || node.FormulaRequirement !== null)
                argument('AI-generated right operands require aiLabel and aiDescription only.');
            const right = new Obj(undefined, undefined, hash);
            right.set('Label', text(node.AiLabel, hash));
            right.set('Desc', text(node.AiDescription, hash));
            leaf.set('right', right);
            leaf.set('showCus', text('2', hash));
        }
        else if (node.FormulaRequirement !== null) {
            if (node.Operator === '16')
                argument('Between does not support formulas.');
            leaf.set('right', new Arr(undefined, undefined, hash));
            leaf.set('showCus', Value.create(false, types.boolean, undefined, hash));
            formulas.push({ Key: key, Field: node.Field, Operator: node.Operator, Requirement: node.FormulaRequirement });
        }
        else {
            if (node.StaticValue === null)
                argument(`Operator '${node.Operator}' requires staticValue or formulaRequirement.`);
            leaf.set('right', serializeNativeDataFilterStaticValue(node.Operator, nonnull(node.StaticValue), controlType, hash));
            leaf.set('showCus', Value.create(true, types.boolean, undefined, hash));
        }
        filters.add(leaf);
    }
    return filters;
}
export function* getNativeDataFilterRequestedFields(nodes) {
    for (const node of nodes)
        if (node.Kind === 'Leaf')
            yield node.Field;
        else if (node.Kind === 'Group')
            yield* getNativeDataFilterRequestedFields(node.Conditions);
}
export function nativeDataFilterPlanningInput(node, pre, hash) {
    const result = new Obj(undefined, undefined, hash);
    result.set('pre', text(pre, hash));
    if (node.Kind === 'Leaf') {
        // Original Filter JsonOptions omit CLR null, while an explicit JsonElement Null remains a value.
        result.remove('pre');
        result.set('fieldName', text(node.Field, hash));
        result.set('operator', text(node.Operator, hash));
        if (node.StaticValue !== null)
            result.set('value', Node.parse(node.StaticValue.getRawText(), undefined, {}, hash));
        if (node.FormulaRequirement !== null)
            result.set('formulaRequirement', text(node.FormulaRequirement, hash));
        result.set('pre', text(pre, hash));
    }
    else if (node.Kind === 'Group')
        result.set('conditions', new Arr(node.Conditions.map((leaf, index) => nativeDataFilterPlanningInput(leaf, index === 0 ? 'and' : node.Logic, hash)), undefined, hash));
    else
        invalidData('Unknown filter request node.');
    return result;
}
export function getNativeDataFilterTargetPath(target) {
    const segments = [target.Property];
    let node = target.Parent;
    while (node.parent !== null) {
        const parent = node.parent;
        const segment = parent instanceof Arr ? String(parent.indexOf(node)) : [...parent.asObject()].find(([, value]) => value === node)?.[0];
        if (segment === undefined)
            throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains no matching element');
        segments.push(segment);
        node = parent;
    }
    return '/' + segments.reverse().map(segment => segment.replaceAll('~', '~0').replaceAll('/', '~1')).join('/');
}
export function findNativeDataFilterLeafByKey(nodes, key) {
    for (const raw of nodes) {
        if (!(raw instanceof Obj))
            continue;
        if (raw.get('key')?.getValue('System.String') === key && raw.containsKey('left'))
            return raw;
        const conditions = raw.get('conditions');
        if (conditions instanceof Arr) {
            const found = findNativeDataFilterLeafByKey(conditions, key);
            if (found !== null)
                return found;
        }
    }
    return null;
}
export function readNativeDataFilterControlString(control, name) {
    const value = control.get(name), result = value instanceof Value ? value.tryGetValue('System.String') : null;
    return result?.success && !isBuilderWhitespace(result.value) ? result.value : invalidData(`Data Filter control must contain non-empty '${name}'.`);
}
export function ensureNativeDataFilterDataSource(control, controlType) {
    const attrs = control.get('attrs')?.asObject() ?? invalidData('A Data Filter control must contain attrs.'), listId = controlType === 'lookup' ? attrs.get('listid')?.getValue('System.String') : attrs.get('data')?.get('list')?.get('ListID')?.getValue('System.String');
    if (listId == null || isBuilderWhitespace(listId))
        throw new NativeJsonValueError('InvalidOperationException', `${controlType} requires a data-source ListID before configuring Data Filters.`);
}
export function applyNativeDataFilterControl(control, controlType, filters) {
    const attrs = control.get('attrs')?.asObject() ?? invalidData('A Data Filter control must contain attrs.');
    if (controlType === 'lookup') {
        attrs.set('listfilter', filters);
        return;
    }
    const data = attrs.get('data')?.asObject() ?? invalidData(`${controlType} must contain attrs.data.`);
    data.set('filter', filters);
}
export const buildNativeDataFilterFormulaTask = (formula) => 'Build only the expression-editor formula used as a Data Filter right operand. '
    + 'The parent tool already owns the left field and comparison operator; do not reference, infer, '
    + 'or request metadata for them. Construct the formula solely from the following requirement and '
    + 'the inherited trusted workflow context: ' + formula.Requirement;
