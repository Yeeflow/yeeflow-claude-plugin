import { assertJson, canonicalJson, exact, object, ProtocolError, requireValue, text } from '../../../contracts/values.js';
import { parseNativeGuid } from '../../../contracts/native-guid.js';
import { nativeFilterBoolean, nativeFilterFiniteNumber } from './native-filter-scalars.js';
import { filterNumericTypes as numeric, filterDateTypes as dates, filterScalarTextTypes as scalarText, filterReferenceTypes as references, filterFieldOperatorCapabilities, filterStaticValueCategory } from './filter-field-capabilities.js';
import { FilterSourceError } from './filter-source-error.js';
import { nativeDataFilterOperatorDefinitions, nativeDataFilterRequiresRightOperand } from '../../native-data-filter-operators.js';
import { parseNativeInvariantDate } from './native-date.js';
import { buildRelativeDateFilterOperand, isRelativeDateFilterOperand } from './relative-date-filter.js';
const operandKeys = ['value', 'formulaRef', 'relativeDate'];
const leafKeys = ['fieldName', 'operator', ...operandKeys];
const names = ['Eq', 'Leq', 'Geq', 'Gt', 'Lt', 'Neq', 'IsNull', 'IsNotNull', 'StartsWith', 'In', 'Contains', 'Me', 'ContainsMe', '', 'EndsWith', '', 'Between', 'NotIn', 'NotContains'];
const semantic = new Map(nativeDataFilterOperatorDefinitions.map(definition => [definition.code, definition.label.toLowerCase()]));
export function filterOperator(value) {
    const name = text(value, 'operator').toLowerCase();
    const index = names.findIndex((v, i) => v && (v.toLowerCase() === name || semantic.get(String(i)) === name || String(i) === name));
    requireValue(index >= 0, 'UnsupportedOperator', 'operator');
    return String(index);
}
/** Guid.TryParse accepts D/N/B/P/X; comparison uses parsed identity without rewriting persisted spelling. */
export function filterKey(value) {
    requireValue(typeof value === 'string', 'InvalidFilterKey', 'key');
    const normalized = parseNativeGuid(value);
    requireValue(normalized !== null, 'InvalidFilterKey', 'key');
    return normalized.replaceAll('-', '');
}
function sourceFilterKey(value, keys, path, sourceMessage) {
    let identity;
    try {
        identity = filterKey(value);
    }
    catch (error) {
        if (error instanceof ProtocolError && error.code === 'InvalidFilterKey')
            throw new FilterSourceError(error.code, error.path, sourceMessage);
        throw error;
    }
    if (keys.has(identity))
        throw new FilterSourceError('DuplicateFilterKey', path, sourceMessage);
    keys.add(identity);
}
function normalizeType(type) { const v = type.toLowerCase(); return v === 'user' || v === 'identity' ? 'identity-picker' : v; }
export function effectiveFilterType(field) {
    if (field.fieldName === 'ListDataID')
        return 'input_number';
    if (field.type !== 'calculated-column')
        return normalizeType(field.type);
    const rules = field.rules && typeof field.rules === 'object' && !Array.isArray(field.rules) ? field.rules : {};
    const calculated = rules.calculated_result;
    const result = calculated && typeof calculated === 'object' && !Array.isArray(calculated) ? calculated.type : undefined;
    requireValue(typeof result === 'string' && result && result !== 'calculated-column', 'MissingCalculatedType', 'fields/type');
    return normalizeType(result);
}
export function allowedFilterOperators(field) {
    const type = effectiveFilterType(field), rules = field.rules && typeof field.rules === 'object' && !Array.isArray(field.rules) ? field.rules : {};
    const operators = filterFieldOperatorCapabilities(field.fieldName, type, rules.multiple === true, rules.encrypt === true);
    requireValue(operators, 'UnknownFieldType', 'fields/type');
    return [...operators];
}
function dateParts(value, environment, sourceMessage, node) {
    requireValue(environment?.context, 'DependencyIncomplete', 'nativeDateContext');
    const raw = node ? environment.resolveRawRight?.(node) : undefined;
    requireValue(typeof value !== 'number' || raw !== undefined, 'DependencyIncomplete', 'nativeDateRightToken');
    const parsed = parseNativeInvariantDate(typeof value === 'string' ? raw ?? value : raw ?? JSON.stringify(value), environment);
    if (!parsed)
        throw new FilterSourceError('InvalidDate', 'right', sourceMessage);
    return parsed;
}
function orderedDates(start, end, environment) {
    const message = 'Between requires an ordered date/time interval start~end.';
    const a = dateParts(start, environment, message), b = dateParts(end, environment, message);
    if (BigInt(a.ticks) > BigInt(b.ticks))
        throw new FilterSourceError('ReversedDateInterval', 'right', message);
}
/** NumberStyles.Float consumes ASCII whitespace before allowing only trailing NULs. */
function finiteNumericOperand(value) {
    return nativeFilterFiniteNumber(typeof value === 'string' ? value : JSON.stringify(value));
}
/** Boolean.TryParse trims Char.IsWhiteSpace and NUL independently of NumberStyles.Float. */
function booleanOperand(value) {
    if (typeof value === 'boolean')
        return true;
    if (typeof value !== 'string')
        return false;
    return nativeFilterBoolean(value);
}
function fieldFor(node, fields) {
    const matches = fields.filter(f => f.fieldName === node.left);
    requireValue(matches.length === 1, matches.length ? 'AmbiguousField' : 'FieldNotFound', 'left');
    return matches[0];
}
function category(field) {
    const result = filterStaticValueCategory(effectiveFilterType(field));
    requireValue(result, 'StaticTypeNotMigrated', 'fields/type');
    return result;
}
function checkRelativeDateComparison(field, op) {
    const type = effectiveFilterType(field);
    requireValue(dates.includes(type) && type !== 'time' && ['0', '1', '2', '3', '4', '5'].includes(op), 'RelativeDateComparisonUnsupported', 'relativeDate');
}
function setValue(node, input, fields) {
    requireValue(input.formulaRef === undefined || input.formulaRef === null, 'FormulaNotMigrated', 'formulaRef');
    const relative = Object.hasOwn(input, 'relativeDate');
    if (!nativeDataFilterRequiresRightOperand(node.op)) {
        requireValue(!Object.hasOwn(input, 'value') && !relative, 'OperandForbidden', 'value');
        node.right = null;
        delete node.showCus;
        return;
    }
    if (relative) {
        requireValue(!Object.hasOwn(input, 'value'), 'ConflictingFilterOperands', 'relativeDate');
        checkRelativeDateComparison(fieldFor(node, fields), node.op);
        exact(input.relativeDate, ['daysFromToday'], [], 'relativeDate');
        node.right = buildRelativeDateFilterOperand(input.relativeDate.daysFromToday);
        node.showCus = false;
        return;
    }
    requireValue(Object.hasOwn(input, 'value'), 'MissingStaticValue', 'value');
    const value = input.value;
    const kind = category(fieldFor(node, fields));
    const checkScalar = (v) => requireValue(kind === 'number' ? typeof v === 'number' && Number.isFinite(v)
        : kind === 'boolean' ? typeof v === 'boolean' : typeof v === 'string', 'StaticTypeMismatch', 'value');
    if (node.op === '9' || node.op === '17') {
        requireValue(Array.isArray(value), 'ArrayOperandRequired', 'value');
        value.forEach(checkScalar);
        node.right = JSON.stringify(value);
    }
    else if (node.op === '16') {
        const interval = object(value, 'value');
        requireValue(typeof interval.start === 'string' && typeof interval.end === 'string', 'InvalidInterval', 'value');
        node.right = interval.start + '~' + interval.end;
    }
    else {
        checkScalar(value);
        node.right = typeof value === 'boolean' ? String(value) : value;
    }
    node.showCus = true;
}
function enumerate(nodes) {
    return nodes.flatMap(node => { object(node, 'filter'); return [{ node, list: nodes }, ...(Array.isArray(node.conditions) ? node.conditions.map(child => ({ node: child, list: node.conditions, group: node.key })) : [])]; });
}
function group(node) { return Array.isArray(node.conditions) && node.conditions.length > 0; }
function matches(node, owner, index, match) {
    exact(match, [], ['key', 'left', 'op', 'right', 'groupKey', 'index', 'pre'], 'match');
    for (const key of ['key', 'left', 'op', 'groupKey', 'pre'])
        if (Object.hasOwn(match, key))
            requireValue(typeof match[key] === 'string', 'InvalidMatchType', 'match/' + key);
    if (Object.hasOwn(match, 'index'))
        requireValue(Number.isInteger(match.index), 'InvalidMatchType', 'match/index');
    return Object.keys(match).length > 0 && !(match.key === undefined && ['left', 'op', 'right'].some(k => Object.hasOwn(match, k)) && group(node))
        && (match.key === undefined || node.key === match.key) && (match.left === undefined || node.left === match.left)
        && (match.op === undefined || node.op === filterOperator(match.op)) && (match.groupKey === undefined || owner === match.groupKey)
        && (match.index === undefined || index === match.index) && (match.pre === undefined || node.pre === match.pre)
        && (!Object.hasOwn(match, 'right') || canonicalJson(node.right ?? null) === canonicalJson(match.right));
}
export function mutateFilter(current, plan, mode, fields, fixedKeys, rightReplacements, normalizeCurrent, normalizeSourceCurrent) {
    assertJson(plan);
    exact(plan, ['operation'], ['conditions', 'changes', 'unresolved'], 'plan');
    requireValue(Array.isArray(plan.unresolved ?? []) && (plan.unresolved ?? []).length === 0, 'UnresolvedPlan', 'plan.unresolved');
    requireValue(Array.isArray(plan.conditions ?? []) && Array.isArray(plan.changes ?? []), 'InvalidPlanArray', 'plan');
    const normalized = normalizeSourceCurrent?.(), sourceCurrent = normalized?.nodes ?? current;
    requireValue(sourceCurrent === undefined || sourceCurrent === null || Array.isArray(sourceCurrent), 'InvalidCurrentFilter', 'filter');
    const nodes = structuredClone((sourceCurrent ?? [])), allocatedKeys = [...normalized?.allocatedKeys ?? []], identities = new Set();
    const nextKey = () => {
        const key = fixedKeys[allocatedKeys.length];
        requireValue(key, 'FixedKeysExhausted', 'fixedKeys');
        const id = filterKey(key);
        requireValue(!identities.has(id), 'DuplicateFilterKey', 'fixedKeys');
        identities.add(id);
        allocatedKeys.push(key);
        return key;
    };
    // Check existing identities before replacement/deletion; malformed identities are never silently discarded.
    for (const item of enumerate(nodes)) {
        object(item.node, 'filter');
        if (item.node.key === undefined || item.node.key === null || item.node.key === '')
            continue;
        sourceFilterKey(item.node.key, identities, 'filter.key', 'Existing Filter keys must be unique UUIDs.');
    }
    for (const item of enumerate(nodes))
        if (!item.node.key)
            item.node.key = nextKey();
    normalizeCurrent?.();
    const originalGroups = new Set(nodes.filter(group).map(n => n.key));
    const operation = plan.operation === 'add' ? 'append' : plan.operation;
    const expected = mode === 'modify' ? 'update' : mode === 'auto' ? plan.operation : mode;
    requireValue(mode === 'auto' || operation === expected || (mode === 'modify' && ['move', 'updateGroup'].includes(operation))
        || (operation === 'clear' && ['delete', 'replace', 'modify'].includes(mode)), 'ModeConflict', 'mode');
    const build = (inputs, depth) => {
        requireValue(inputs.length <= 50, 'FilterSizeSchema', 'conditions');
        return inputs.map(input => {
            exact(input, [], [...leafKeys, 'pre', 'conditions'], 'condition');
            const node = { key: nextKey(), pre: Object.hasOwn(input, 'pre') ? input.pre : 'and', right: null };
            if (input.conditions !== undefined && input.conditions !== null) {
                requireValue(Array.isArray(input.conditions) && depth === 0 && input.conditions.length > 0, 'InvalidGroup', 'conditions');
                requireValue(!leafKeys.some(key => Object.hasOwn(input, key)), 'GroupHasOperands', 'conditions');
                node.conditions = build(input.conditions, depth + 1);
            }
            else {
                node.left = input.fieldName ?? '';
                node.op = filterOperator(input.operator);
                setValue(node, input, fields);
                rightReplacements?.add(node.key);
            }
            return node;
        });
    };
    if (operation === 'create')
        requireValue(nodes.length === 0, 'FilterExists', 'filter');
    if (['create', 'replace', 'append'].includes(operation)) {
        const added = build(plan.conditions ?? [], 0);
        if (operation !== 'append')
            nodes.length = 0;
        nodes.push(...added);
    }
    else if (operation === 'clear')
        nodes.length = 0;
    else {
        requireValue(['update', 'delete', 'move', 'updateGroup'].includes(operation), 'UnsupportedPlanOperation', 'operation');
        requireValue((plan.changes ?? []).length > 0, 'MissingChanges', 'changes');
        for (const change of plan.changes) {
            exact(change, ['match'], ['set', 'all', 'index', 'groupKey'], 'change');
            if (Object.hasOwn(change, 'all'))
                requireValue(typeof change.all === 'boolean', 'InvalidChangeType', 'change/all');
            if (Object.hasOwn(change, 'groupKey'))
                requireValue(typeof change.groupKey === 'string', 'InvalidChangeType', 'change/groupKey');
            const found = enumerate(nodes).filter(item => matches(item.node, item.group, item.list.indexOf(item.node), change.match));
            requireValue(found.length > 0, 'NoFilterMatch', 'match');
            requireValue(found.length === 1 || (operation === 'delete' && change.all === true), 'AmbiguousFilterMatch', 'match');
            for (const item of found) {
                if (operation === 'delete') {
                    item.list.splice(item.list.indexOf(item.node), 1);
                    continue;
                }
                if (operation === 'move') {
                    const dest = change.groupKey === undefined ? nodes : nodes.find(n => n.key === change.groupKey && group(n))?.conditions;
                    requireValue(dest && (!group(item.node) || dest === nodes), 'InvalidDestinationGroup', 'groupKey');
                    item.list.splice(item.list.indexOf(item.node), 1);
                    requireValue(Number.isInteger(change.index) && change.index >= 0 && change.index <= dest.length, 'InvalidMoveIndex', 'index');
                    dest.splice(change.index, 0, item.node);
                    continue;
                }
                const set = exact(change.set, [], group(item.node) ? ['pre'] : [...leafKeys, 'pre'], 'set');
                requireValue(group(item.node) === (operation === 'updateGroup'), 'GroupOperationMismatch', 'operation');
                if (Object.hasOwn(set, 'pre'))
                    item.node.pre = text(set.pre, 'pre');
                if (group(item.node))
                    continue;
                if (Object.hasOwn(set, 'fieldName'))
                    item.node.left = text(set.fieldName, 'fieldName');
                if (Object.hasOwn(set, 'operator'))
                    item.node.op = filterOperator(set.operator);
                if (!nativeDataFilterRequiresRightOperand(item.node.op) || operandKeys.some(key => Object.hasOwn(set, key))) {
                    setValue(item.node, change.set, fields);
                    rightReplacements?.add(item.node.key);
                }
            }
            for (let i = nodes.length - 1; i >= 0; i--)
                if (Array.isArray(nodes[i].conditions) && nodes[i].conditions.length === 0 && originalGroups.has(nodes[i].key))
                    nodes.splice(i, 1);
        }
    }
    return { nodes, allocatedKeys };
}
export function resolveFilterMetadata(nodes, current, fields) {
    const old = Array.isArray(current) ? enumerate(current).filter(item => !group(item.node)).map(item => item.node) : [];
    for (const { node } of enumerate(nodes)) {
        if (group(node) || old.some(prior => ['key', 'left', 'op', 'showCus', 'right'].every(k => canonicalJson(prior[k] ?? null) === canonicalJson(node[k] ?? null))))
            continue;
        const field = fieldFor(node, fields), type = effectiveFilterType(field);
        if (!['metadata', 'mutiple-metadata'].includes(type) || node.showCus !== true || typeof node.right !== 'string')
            continue;
        const metadata = field.metadata;
        requireValue(metadata, 'MetadataOptionsUnavailable', 'fields.metadata');
        const rules = object(field.rules, 'rules');
        requireValue(metadata.source === rules.source && metadata.categoryId === rules.categoryId, 'MetadataBindingMismatch', 'fields.metadata');
        const resolve = (v) => {
            const byId = metadata.items.find(item => item.id === v);
            if (byId)
                return byId.id;
            const found = metadata.items.filter(item => item.name === v || item.code === v);
            requireValue(found.length === 1, found.length ? 'AmbiguousMetadataOption' : 'MetadataOptionNotFound', 'right');
            return found[0].id;
        };
        node.right = ['9', '17'].includes(node.op) ? JSON.stringify(JSON.parse(node.right).map(resolve)) : resolve(node.right);
    }
}
/** One domain traversal, after mutation and metadata resolution. Schema structure is checked separately in the same validation stage. */
export function validateFilterDomain(nodes, fields, dateEnvironment, allowRelativeDate = false) {
    const keys = new Set();
    for (const { node, group: owner } of enumerate(nodes)) {
        sourceFilterKey(node.key, keys, 'key', 'Filter keys must be unique UUIDs.');
        if (group(node)) {
            requireValue(owner === undefined, 'NestedGroup', 'conditions');
            continue;
        }
        requireValue(typeof node.left === 'string' && node.left.trim(), 'MissingFilterField', 'left');
        const op = filterOperator(node.op);
        const field = fieldFor(node, fields), type = effectiveFilterType(field);
        requireValue(allowedFilterOperators(field).includes(node.op), 'OperatorFieldMismatch', 'op');
        if (!nativeDataFilterRequiresRightOperand(op)) {
            requireValue(node.right === undefined || node.right === null, 'OperandForbidden', 'right');
            continue;
        }
        if (node.showCus === false) {
            requireValue(allowRelativeDate && isRelativeDateFilterOperand(node.right), 'FormulaNotMigrated', 'showCus');
            checkRelativeDateComparison(field, op);
            continue;
        }
        requireValue(node.showCus === true && Object.hasOwn(node, 'right') && node.right !== null, 'MissingStaticValue', 'right');
        if (['8', '10', '14', '18'].includes(op))
            requireValue(typeof node.right === 'string', 'StringOperandRequired', 'right');
        if (op === '9' || op === '17') {
            requireValue(typeof node.right === 'string', 'ArrayStringRequired', 'right');
            let values;
            try {
                values = JSON.parse(node.right);
            }
            catch {
                requireValue(false, 'InvalidArrayString', 'right');
            }
            requireValue(Array.isArray(values), 'ArrayStringRequired', 'right');
            for (const value of values)
                requireValue(scalarText.includes(type) || references.includes(type) ? typeof value === 'string'
                    : numeric.includes(type) ? typeof value === 'number' && Number.isFinite(value) : true, 'CollectionTypeMismatch', 'right');
        }
        else if (op === '16') {
            if (typeof node.right !== 'string' || node.right.split('~').length !== 2)
                throw new FilterSourceError('InvalidInterval', 'right', 'Between requires an ordered date/time interval start~end.');
            const parts = node.right.split('~');
            orderedDates(parts[0], parts[1], dateEnvironment);
        }
        else if (numeric.includes(type)) {
            if (!finiteNumericOperand(node.right))
                throw new FilterSourceError('InvalidNumber', 'right', `Invalid operand for field '${field.fieldName}' of type '${field.type}'.`);
        }
        else if (dates.includes(type))
            dateParts(node.right, dateEnvironment, `Invalid operand for field '${field.fieldName}' of type '${field.type}'.`, node);
        else if (['boolean', 'bool', 'switch'].includes(type)) {
            if (!booleanOperand(node.right))
                throw new FilterSourceError('InvalidBoolean', 'right', `Invalid operand for field '${field.fieldName}' of type '${field.type}'.`);
        }
        else if (scalarText.includes(type) || references.includes(type))
            requireValue(typeof node.right === 'string', 'StringOperandRequired', 'right');
    }
}
