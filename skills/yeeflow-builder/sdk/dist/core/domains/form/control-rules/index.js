import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../../contracts/text.js';
import { canonicalJson, exact, int64, object, requireValue } from '../../../../contracts/values.js';
import { readTargetControlBehavior } from '../../../control-behavior.js';
import { canonicalFormControlType } from '../legacy.js';
import { serializeControlRuleStyle } from './style.js';
const display = 'control_display', validation = 'control_validation';
const actionName = 'style_regulation_action', colorName = 'style_regulation_action_color';
const actionParameters = {
    hidden: 'none', show: 'none', readonly: 'none', editable: 'none',
    set_background: 'color', set_border_color: 'color', set_font_color: 'color', style_class: 'style', dynamic_icon: 'icon',
};
const persisted = (action) => action === 'style_class' || action === 'dynamic_icon' ? action : `style_regulation_action_${action}`;
const actionKinds = Object.keys(actionParameters);
const jsonObject = (value, path) => object(value, path);
const nonblank = (value, path) => {
    requireValue(typeof value === 'string' && !isBuilderWhitespace(value), 'ControlRuleTextRequired', path);
    return trimBuilderWhitespace(value);
};
function visit(node, consume, parent, depth = 0) {
    requireValue(depth <= 32, 'ControlRuleTreeDepthExceeded', 'children');
    consume(node, parent);
    if (node.children == null)
        return;
    requireValue(Array.isArray(node.children), 'ControlRuleChildrenInvalid', 'children');
    for (const child of node.children)
        if (child !== null)
            visit(jsonObject(child, 'children'), consume, node, depth + 1);
}
function sublistFields(root) {
    const fields = jsonObject(root.attrs, 'attrs')['list-fields'];
    requireValue(Array.isArray(fields), 'ControlRuleSublistFieldsInvalid', 'attrs/list-fields');
    return fields.filter(field => field !== null).map(field => jsonObject(field, 'attrs/list-fields'));
}
function sublistEditor(root, key) {
    const matches = sublistFields(root).filter(field => field.id === key);
    requireValue(matches.length === 1, 'ControlRuleSublistFieldUnavailable', key);
    return jsonObject(matches[0].control, 'attrs/list-fields/control');
}
export function locateControlRuleTarget(value, selector, sublist) {
    const root = jsonObject(value, 'definition');
    requireValue(!sublist || root.type === 'list', 'ControlRuleSublistRequired', 'definition/type');
    const matches = [];
    if ('field' in selector) {
        requireValue(sublist, 'ControlRuleSublistRequired', 'field');
        matches.push({ node: sublistEditor(root, nonblank(selector.field, 'field')) });
    }
    else {
        const id = nonblank(selector.controlId, 'controlId');
        visit(root, (node, parent) => { if (node.id === id)
            matches.push({ node, ...(parent ? { parent } : {}) }); });
        if (!matches.length && sublist)
            for (const field of sublistFields(root)) {
                if (field.control == null)
                    continue;
                const editor = jsonObject(field.control, 'attrs/list-fields/control');
                if (editor.id === id)
                    matches.push({ node: editor });
            }
    }
    requireValue(matches.length === 1, 'ControlRuleTargetUnavailable', 'controlId');
    const { node, parent } = matches[0];
    const type = nonblank(node.type, 'control/type'), id = nonblank(node.id, 'control/id');
    requireValue(/^[a-zA-Z0-9_-]+$/.test(type), 'ControlRuleTypeInvalid', 'control/type');
    requireValue(type !== 'toggle-panel' || parent?.type === 'toggle', 'ControlRuleInlineOwnerInvalid', 'control/type');
    const attrs = jsonObject(node.attrs, 'control/attrs');
    if (sublist && attrs.list_field === true)
        requireValue(attrs.list_control_id === root.id, 'ControlRuleSublistOwnerMismatch', 'control/attrs/list_control_id');
    const field = 'field' in selector ? trimBuilderWhitespace(selector.field)
        : sublist && attrs.list_field === true ? nonblank(node.binding, 'control/binding') : undefined;
    const ownerType = type === 'toggle-panel' ? 'toggle' : canonicalFormControlType(type);
    return { root, node, attrs, id, type, ownerType, ...(field === undefined ? {} : { field }) };
}
function behavior(target, schema) {
    const document = jsonObject(schema, 'schema');
    requireValue(Array.isArray(document.control_types) && document.control_types.includes(target.ownerType), 'ControlRuleSchemaMissingDeclaration', target.ownerType);
    const configuration = jsonObject(document.configurations, 'schema/configurations');
    return {
        configuration,
        capabilities: readTargetControlBehavior(schema, canonicalFormControlType(target.type), target.ownerType),
    };
}
export function controlValidationSchemaRef(target, schema) {
    const { configuration, capabilities } = behavior(target, schema);
    requireValue(capabilities?.customValidation, 'ControlRuleValidationUnsupported', target.type);
    const attrs = jsonObject(configuration.attrs, 'schema/attrs');
    const properties = jsonObject(attrs.properties, 'schema/attrs/properties');
    const ref = jsonObject(properties[validation], 'schema/attrs/control_validation').schemaRef;
    if (ref === undefined)
        return undefined;
    requireValue(typeof ref === 'string' && /^schemas\/control\/shared\/[a-zA-Z0-9_-]+\.json$/u.test(ref), 'ControlRuleValidationSchemaRefInvalid', 'schemaRef');
    return ref;
}
function ruleArray(attrs, key) {
    const rules = attrs[key];
    if (rules == null)
        return [];
    requireValue(Array.isArray(rules), 'ControlRuleCollectionInvalid', key);
    return rules;
}
export function readControlRules(target, schema) {
    const { capabilities } = behavior(target, schema);
    requireValue(capabilities, 'ControlRuleSchemaMissingDeclaration', target.ownerType);
    return { controlId: target.id, controlType: target.type, schemaOwnerType: target.ownerType, ...capabilities,
        displayRules: structuredClone(ruleArray(target.attrs, display)), validationRules: structuredClone(ruleArray(target.attrs, validation)) };
}
function setRules(target, key, rules, validate) {
    const forOwner = (id) => rules.map(rule => rule === null ? null : { ...jsonObject(structuredClone(rule), key), controlId: id });
    if (validate && target.field !== undefined)
        rules = forOwner(target.id);
    validate?.(rules, target.id);
    target.attrs[key] = rules;
    if (target.field === undefined)
        return;
    const field = target.field;
    const assign = (node) => {
        const id = nonblank(node.id, 'control/id');
        if (node === target.node)
            return;
        if (validate)
            requireValue(node.type === target.type, 'ControlRuleSublistCopyTypeMismatch', id);
        const copyRules = forOwner(id);
        validate?.(copyRules, id);
        jsonObject(node.attrs, 'control/attrs')[key] = copyRules;
    };
    assign(sublistEditor(target.root, field));
    visit(target.root, node => {
        if (node.binding !== field || node.attrs == null)
            return;
        const attrs = jsonObject(node.attrs, 'control/attrs');
        if (attrs.list_field === true && attrs.list_control_id === target.root.id)
            assign(node);
    });
}
function buildAction(edit, allowed, previous, createId) {
    const attrs = previous === undefined ? undefined : jsonObject(previous.attrs, 'actions/attrs');
    const kind = edit.action ?? actionKinds.find(action => persisted(action) === attrs?.[actionName]);
    requireValue(kind && allowed.includes(kind) && Object.hasOwn(actionParameters, kind), 'ControlRuleActionUnsupported', 'action');
    const parameter = actionParameters[kind];
    const existing = attrs?.[actionName] === persisted(kind) ? attrs : undefined;
    requireValue((edit.color === undefined || parameter === 'color') && (edit.actionStyle === undefined || parameter === 'style')
        && (edit.iconType === undefined || parameter === 'icon'), 'ControlRuleActionParameterInvalid', 'action');
    const color = parameter === 'color' ? edit.color ?? existing?.[colorName] ?? null : null;
    const style = parameter === 'style' ? edit.actionStyle === undefined ? existing?.action_style ?? null : serializeControlRuleStyle(edit.actionStyle) : null;
    const icon = parameter === 'icon' ? edit.iconType === undefined ? existing?.icon_type ?? null : nonblank(edit.iconType, 'iconType') : null;
    if (parameter === 'color')
        requireValue(typeof color === 'string' && ['red', 'yellow', 'blue', 'black'].includes(color), 'ControlRuleColorInvalid', 'color');
    if (parameter === 'style')
        nonblank(style, 'actionStyle');
    if (parameter === 'icon')
        nonblank(icon, 'iconType');
    const id = previous?.id == null ? createId() : nonblank(previous.id, 'actions/id');
    return { id, type: 1, attrs: { [actionName]: persisted(kind), [colorName]: color, action_style: style, icon_type: icon } };
}
function existingActionAttrs(rule) {
    const action = rule.actions;
    if (action === null || Array.isArray(action) || typeof action !== 'object' || typeof action.id !== 'string')
        return undefined;
    const attrs = action.attrs;
    return attrs !== null && !Array.isArray(attrs) && typeof attrs === 'object' ? attrs : undefined;
}
function stateCondition(rule) {
    const action = existingActionAttrs(rule)?.[actionName];
    const family = action === persisted('show') || action === persisted('hidden') ? 'visibility'
        : action === persisted('editable') || action === persisted('readonly') ? 'editability' : null;
    let negated = action === persisted('hidden') || action === persisted('readonly'), expression = rule.formulas;
    while (Array.isArray(expression) && expression.length === 1) {
        const token = expression[0];
        if (token === null || Array.isArray(token) || typeof token !== 'object' || token.type !== 'func' || token.func !== 'not'
            || !Array.isArray(token.params) || token.params.length !== 1 || !Array.isArray(token.params[0]))
            break;
        expression = token.params[0];
        negated = !negated;
    }
    return { family, expression, negated };
}
function equivalent(left, right) {
    const prior = stateCondition(left), next = stateCondition(right);
    const leftAttrs = existingActionAttrs(left), rightAttrs = existingActionAttrs(right);
    if (!leftAttrs || !rightAttrs || left.formulas === undefined || right.formulas === undefined)
        return false;
    return (prior.family !== null && prior.family === next.family && prior.negated === next.negated
        && canonicalJson(prior.expression) === canonicalJson(next.expression))
        || (canonicalJson(left.formulas) === canonicalJson(right.formulas)
            && canonicalJson(leftAttrs) === canonicalJson(rightAttrs));
}
function ruleIndex(rules, id) {
    const matches = rules.flatMap((rule, index) => rule.id === id ? [index] : []);
    requireValue(matches.length === 1, 'ControlRuleIdUnavailable', id);
    return matches[0];
}
export function editDynamicDisplayRule(target, schema, edit, formula, createId) {
    exact(edit, ['operation', 'controlId'], ['ruleId', 'formulaArtifactRunId', 'action', 'color', 'actionStyle', 'iconType',
        'insertBeforeRuleId', 'insertAfterRuleId', 'deleted'], 'dynamicDisplayEdit');
    requireValue(edit.operation === 'create' || edit.operation === 'update', 'ControlRuleOperationInvalid', 'operation');
    requireValue(edit.deleted === undefined || typeof edit.deleted === 'boolean', 'ControlRuleOperationInvalid', 'deleted');
    const allowed = behavior(target, schema).capabilities?.allowedDynamicDisplayActions;
    requireValue(allowed?.length, 'ControlRuleDisplayUnsupported', target.type);
    const before = edit.insertBeforeRuleId === undefined ? undefined : nonblank(edit.insertBeforeRuleId, 'insertBeforeRuleId');
    const after = edit.insertAfterRuleId === undefined ? undefined : nonblank(edit.insertAfterRuleId, 'insertAfterRuleId');
    requireValue(!(before && after), 'ControlRulePositionAmbiguous', 'position');
    const rules = ruleArray(target.attrs, display).filter(rule => rule !== null).map(rule => jsonObject(rule, display));
    const create = edit.operation === 'create';
    const hasAction = [edit.action, edit.color, edit.actionStyle, edit.iconType].some(value => value !== undefined);
    const artifact = edit.formulaArtifactRunId === undefined ? undefined : int64(edit.formulaArtifactRunId);
    if (create)
        requireValue(!edit.deleted && edit.ruleId === undefined && artifact && edit.action, 'ControlRuleCreateInvalid', 'edit');
    else
        requireValue(edit.ruleId !== undefined && (edit.deleted || artifact || hasAction || before || after), 'ControlRuleUpdateInvalid', 'edit');
    const index = create ? -1 : ruleIndex(rules, nonblank(edit.ruleId, 'ruleId'));
    const original = rules[index];
    requireValue(original === undefined || original.controlId === target.id, 'ControlRuleOwnerMismatch', 'ruleId');
    if (edit.deleted) {
        requireValue(!artifact && !hasAction && !before && !after, 'ControlRuleDeleteWithChanges', 'edit');
        rules.splice(index, 1);
        setRules(target, display, rules);
        return { controlId: target.id, ruleId: original.id, updated: true, deleted: true };
    }
    const action = hasAction ? buildAction(edit, allowed, original ? jsonObject(original.actions, 'actions') : undefined, createId)
        : jsonObject(original?.actions, 'actions');
    const next = { ...original, id: original?.id ?? createId(), controlId: target.id,
        formulas: artifact === undefined ? original.formulas : formula(artifact, 'boolean'), actions: action };
    requireValue(Array.isArray(next.formulas) && next.formulas.length > 0, 'ControlRuleFormulaTypeInvalid', 'formulas');
    const actionId = nonblank(action.id, 'actions/id');
    const only = rules.length === 1 ? rules[0] : undefined;
    if (create && !before && !after && only?.controlId === target.id && typeof only.id === 'string' && equivalent(only, next)) {
        const prior = jsonObject(only.actions, 'actions'), priorAttrs = jsonObject(prior.attrs, 'actions/attrs');
        const incoming = jsonObject(action.attrs, 'actions/attrs')[actionName];
        const prefer = (incoming === persisted('show') || incoming === persisted('editable')) && incoming !== priorAttrs[actionName];
        if (prefer) {
            only.formulas = next.formulas;
            priorAttrs[actionName] = incoming;
        }
        setRules(target, display, rules);
        return { controlId: target.id, ruleId: only.id, actionId: prior.id, index: 0, created: false, reused: true, updated: prefer, formulaArtifactRunId: artifact };
    }
    if (original)
        rules.splice(index, 1);
    const position = before ? ruleIndex(rules, before) : after ? ruleIndex(rules, after) + 1 : create ? rules.length : index;
    rules.splice(position, 0, next);
    setRules(target, display, rules);
    return { controlId: target.id, ruleId: next.id, actionId, index: position, formulaArtifactRunId: artifact ?? null,
        ...(create ? { created: true } : { updated: true, deleted: false }) };
}
export function appendControlValidationRule(target, schema, edit, formula, createId, validate) {
    exact(edit, ['field' in edit ? 'field' : 'controlId', 'failureFormulaArtifactRunId', 'errorFormulaArtifactRunId'], [], 'validationEdit');
    nonblank(target.node.binding, 'control/binding');
    requireValue(behavior(target, schema).capabilities?.customValidation, 'ControlRuleValidationUnsupported', target.type);
    const failure = int64(edit.failureFormulaArtifactRunId), error = int64(edit.errorFormulaArtifactRunId);
    requireValue(failure !== error, 'ControlRuleArtifactsMustDiffer', 'edit');
    const rules = [...ruleArray(target.attrs, validation)], validationId = createId();
    rules.push({ id: validationId, controlId: target.id, formulas: formula(failure, 'boolean'), error: formula(error, 'string') });
    setRules(target, validation, rules, validate);
    return { applied: true, controlId: target.id, validationId, failureFormulaArtifactRunId: failure, errorFormulaArtifactRunId: error, validationCount: rules.length };
}
