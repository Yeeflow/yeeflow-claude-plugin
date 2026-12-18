import { requireFixedResource } from '../contracts/fixed-resources.js';
import { assertJson, canonicalJson } from '../contracts/values.js';
import { buildWorkflowExpressionCatalog, enumerateWorkflowEmailReferences, serializeWorkflowExpression, WORKFLOW_EXPRESSION_RESOURCES, WorkflowExpressionSubmitValidator, WorkflowFormulaValidator, WorkflowNodeContracts, workflowDocumentReferenceErrors, workflowGraphElements, workflowNodeSemanticErrors, workflowPathValues } from '../core/index.js';
import { parseStandaloneWorkflowFlowHtml } from './standalone-workflow-artifacts.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const obj = (value) => record(value) ? value : {};
const rows = (value) => Array.isArray(value) ? value.filter(record) : [];
const scalarText = (value) => typeof value === 'string' ? value : '';
const actionTypes = {
    task: ['CandidateTask', 'MultiAssignmentTask'], event: ['SignalEvent'], loop: ['Loop'], datalist: ['ContentList'],
};
const entitySchemas = {
    user: 'UserSchema', location: 'LocationSchema', costcenter: 'CostCenterSchema',
};
const fixedDateTime = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})(?::(\d{2}))?$/u;
function dateTime(value) {
    const match = fixedDateTime.exec(value);
    if (!match || match[1] === '0000')
        return undefined;
    const [, year, month, day, hour, minute, second = '00'] = match;
    const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}.000Z`;
    const time = Date.parse(iso);
    return Number.isFinite(time) && new Date(time).toISOString() === iso ? time : undefined;
}
function delayErrors(node) {
    const until = obj(node.properties.until);
    if (node.stencil.id !== 'Delay' || node.properties.type !== 'until' || until.subType !== 'specific')
        return [];
    const specific = obj(until.specific);
    const target = dateTime(`${scalarText(specific.date).trim()} ${scalarText(specific.time).trim()}`);
    if (target === undefined)
        return ['Delay specific target requires a valid yyyy-MM-dd date and HH:mm[:ss] time.'];
    return target > Date.now() + 1000 * 24 * 60 * 60 * 1000 ? ['Delay specific target exceeds the maximum of 1000 days.'] : [];
}
function formulaValidator(resources) {
    const schema = (path) => requireFixedResource(resources, path, 'Schema');
    const functionSchemas = resources.filter(resource => /^schemas\/workflow\/function\/[^/]+\/schema\.json$/u.test(resource.relativePath));
    return { validator: new WorkflowFormulaValidator({ resultSchema: schema('agents/workflow-agent/formula-agent/schemas/result.schema.json'),
            catalog: schema('schemas/workflow/formula/schema.json'), functionIndex: schema('schemas/workflow/function/index.json'), functionSchemas }),
        loadedFunctions: functionSchemas.map(resource => resource.relativePath.split('/')[3]) };
}
function expressionPaths(node) {
    const rules = rows(node.properties.notifyrules);
    return new Map([
        ...rows(node.properties.usertaskassignment).map((row, index) => [`usertaskassignment[${index}]`, row]),
        ...rules.flatMap((rule, index) => rows(rule.to).map((row, recipient) => [`notifyrules[${index}].to[${recipient}]`, row])),
    ]);
}
function assignmentExpressionErrors(path, value, assignments) {
    const match = /^(.*)\.(value|title)$/u.exec(path);
    const assignment = match && assignments.get(match[1]);
    if (!assignment)
        return undefined;
    const dynamic = ['expression', 'positionorgexpr', 'positionlocexpr'].includes(String(assignment.method));
    if (!dynamic)
        return /[<>]/u.test(value) ? ['Fixed assignee value and title must be plain text.'] : [];
    if (match[2] === 'value')
        return undefined;
    const expression = scalarText(assignment.value);
    if (assignment.type === 'user')
        return value === `User: ${expression}` ? [] : ['User assignment title must match the applied expression.'];
    const suffix = ` By ${assignment.method === 'positionorgexpr' ? 'department' : 'location'} ${expression}`;
    const stem = value.slice(0, -suffix.length);
    return value.endsWith(suffix) && /^Job position: [^<>]+$/iu.test(stem) ? [] : ['Position assignment title must match the applied expression and position.'];
}
function isAutomaticTaskOutcome(node, path) {
    const match = /^notifyrules\[(\d+)\]\.content$/u.exec(path);
    return !!match && rows(node.properties.notifyrules)[Number(match[1])]?.actiontype === '0';
}
function listActionErrors(node) {
    if (node.stencil.id !== 'ContentList')
        return [];
    const { type, listdatas, wheres } = node.properties;
    const errors = [];
    if ((type === 'add' || type === 'edit') && !rows(listdatas).length)
        errors.push(`ContentList '${type}' requires at least one listdatas field assignment.`);
    if (type === 'add' && rows(listdatas).some(field => field.Per !== '0'))
        errors.push("ContentList 'add' must use Per '0' for every field assignment.");
    if ((type === 'edit' || type === 'remove') && !rows(wheres).length)
        errors.push(`ContentList '${type}' requires a nonempty wheres filter.`);
    return errors;
}
function sourceOutcomeErrors(node, source) {
    if (node.stencil.id !== 'SequenceFlow')
        return [];
    const errors = [];
    for (const [index, condition] of rows(node.properties.conditioninfo).entries()) {
        if (typeof condition.left !== 'string')
            continue;
        const left = parseStandaloneWorkflowFlowHtml(condition.left);
        if (!left || !left.some(item => obj(item).type === 'task' && obj(item).prop === 'Outcome'))
            continue;
        const taskType = source?.properties.tasktype ?? source?.properties['tasktype '];
        const expected = taskType === 'approve' ? ['Approved', 'Rejected'] : taskType === 'complete' ? ['Completed'] : [];
        const sourceName = source?.properties.name;
        const label = typeof sourceName === 'string' ? sourceName.trim() : source?.stencil.id;
        const right = typeof condition.right === 'string' ? parseStandaloneWorkflowFlowHtml(condition.right) : undefined;
        const outcome = right?.length === 1 ? scalarText(obj(right[0]).value) : '';
        const sourceKnown = source && actionTypes.task.includes(source.stencil.id);
        if (!sourceKnown || condition.op !== 's.=' || condition.group !== 'string' || !expected.includes(outcome)
            || condition.left !== serializeWorkflowExpression([{ type: 'task', param: { defid: source.id }, prop: 'Outcome', label: `${label}:Outcome` }])
            || condition.right !== serializeWorkflowExpression([{ value: outcome, label: `Task outcome:${outcome}` }]))
            errors.push(`conditioninfo[${index}] must compare the source task's Outcome to a compatible task outcome constant.`);
    }
    return errors;
}
function directConditionErrors(node, context) {
    if (node.stencil.id !== 'SequenceFlow')
        return [];
    const errors = [];
    for (const [index, condition] of rows(node.properties.conditioninfo).entries()) {
        const left = obj(condition.left), ref = obj(left.value);
        if (left.type === 1 && (ref.exprType !== 'variable'
            || !context.workflow.variables.basic.some(variable => variable.id === ref.id && variable.type === ref.valueType)))
            errors.push(`conditioninfo[${index}].left must use a confirmed variable id and valueType for a direct Approval Workflow reference.`);
    }
    return errors;
}
const referenceMembers = new Set(['type', 'param', 'prop', 'label']);
function unverifiedExpressionReferences(segments, catalog, nodes, context, isUserAssignee) {
    const possible = [
        ...catalog.sources.map(entry => ({ entry, schema: undefined })),
        ...Object.entries(catalog.derivedPropertySchemas).flatMap(([schema, entries]) => entries.map(entry => ({ entry, schema }))),
    ];
    // Groups are resolved in the approved plan. A standalone user assignment carries that group's ID and label.
    const groupTemplate = isUserAssignee && segments.length === 1
        ? catalog.sources.find(entry => entry.path === 'UserGroup.AllUsers') : undefined;
    const groupLabelSuffix = scalarText(groupTemplate?.template.label).match(/^\{\{refName\}\}(.+)$/u)?.[1];
    function prove(reference, nested = false) {
        const type = String(reference.type), param = obj(reference.param);
        const source = typeof param.defid === 'string' ? nodes.get(param.defid) : undefined;
        const sourceName = source && Object.hasOwn(actionTypes, type) && actionTypes[type].includes(source.stencil.id)
            ? scalarText(source.properties.name).trim() : '';
        const variable = type === 'variable' && context.workflow.variables.basic.find(item => item.id === param.id);
        const labelText = scalarText(reference.label);
        const hasGroupLabelSuffix = !!groupLabelSuffix && labelText.endsWith(groupLabelSuffix);
        const groupName = !nested && type === 'usergroup' && groupTemplate
            ? (hasGroupLabelSuffix ? labelText.slice(0, -groupLabelSuffix.length) : labelText).trim() : '';
        const rootEvidence = [];
        const match = (template, actual) => {
            if (template === '{{rootReference}}') {
                const proved = record(actual) && prove(actual, true);
                if (!proved)
                    return false;
                rootEvidence.push(proved);
                return true;
            }
            if (template === '{{defid}}')
                return !!sourceName && actual === param.defid;
            if (template === '{{id}}')
                return groupName ? typeof actual === 'string' && /^[0-9]*[1-9][0-9]*$/u.test(actual)
                    : !!variable && actual === variable.id;
            if (!record(template))
                return template === actual;
            return record(actual) && Object.keys(template).length === Object.keys(actual).length
                && Object.entries(template).every(([key, value]) => match(value, actual[key]));
        };
        for (const { entry, schema } of possible) {
            if (entry.template.type !== reference.type)
                continue;
            if (groupName && entry !== groupTemplate)
                continue;
            rootEvidence.length = 0;
            const templateWire = Object.fromEntries(Object.entries(entry.template).filter(([name]) => referenceMembers.has(name) && name !== 'label'));
            const referenceWire = Object.fromEntries(Object.entries(reference).filter(([name]) => name !== 'label'));
            if (!match(templateWire, referenceWire) || (schema !== undefined && (!rootEvidence.length || rootEvidence.some(root => root.derives !== schema))))
                continue;
            const refName = groupName || rootEvidence[0]?.label || sourceName || (variable ? variable.name.replace(/^Workflow Variables:/u, '') : '');
            const label = groupName && !hasGroupLabelSuffix ? groupName : scalarText(entry.template.label).replaceAll('{{refName}}', () => refName);
            if (!label || label.includes('{{') || !nested && reference.label !== label)
                continue;
            const derives = entry.derivedPropertySchema ?? (variable && Object.hasOwn(entitySchemas, variable.type) ? entitySchemas[variable.type] : undefined);
            return { label, ...(derives ? { derives } : {}) };
        }
        return undefined;
    }
    return segments.filter(reference => Object.hasOwn(reference, 'type') && reference.type !== 'text' && !prove(reference))
        .map(reference => `Expression '${scalarText(reference.label)}' does not match the Workflow Context or an authorized Expression template.`);
}
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
// Opaque Designer HTML has no submission artifact. Only additions preserve all prior bindings.
function preservesExpressionContext(before, after, nodes) {
    function retained(old, current, matches = same) {
        const byId = new Map(current.map(item => [item.id, item]));
        return old.every(item => {
            const next = byId.get(item.id);
            return next !== undefined && matches(item, next);
        });
    }
    const a = before.variables, b = after.variables;
    return retained(a.basic, b.basic) && retained(a.filter, b.filter) && retained(a.tempVars, b.tempVars)
        && retained(a.listref, b.listref, ({ fields, ...list }, { fields: next, ...updated }) => same(list, updated) && retained(fields, next))
        && workflowGraphElements(before.childshapes).every(node => {
            const next = nodes.get(node.id);
            return next?.stencil.id === node.stencil.id && next.properties.name === node.properties.name;
        });
}
/** Re-run deterministic property and child-value checks against the retained graph and the release resources. */
export function createStandaloneWorkflowNodeValidation(expressions = [], baseline) {
    const originals = new Map(workflowGraphElements(baseline?.childshapes ?? []).map(node => [node.id, node]));
    const emailExpressions = structuredClone(expressions);
    return {
        validateNodeArtifacts(body, context, sources) {
            const nodes = workflowGraphElements(body.childshapes), nodeById = new Map(nodes.map(node => [node.id, node]));
            const reuse = baseline && preservesExpressionContext(baseline, body, nodeById);
            const contracts = new WorkflowNodeContracts(sources.resources), errors = [];
            const topLevel = new Set(body.childshapes.map(node => node.id));
            const variables = body.variables;
            assertJson(variables);
            const frames = [{ kind: 'workflow', data: { WorkflowType: body.workflowType, Variables: variables } }, {
                    kind: 'workflow.node.references', data: { Nodes: nodes.map(node => ({ Id: node.id, Name: scalarText(node.properties.name), Type: node.stencil.id })) },
                }];
            let formula;
            let expressionValidator;
            const expressionResources = sources.resources.filter(resource => WORKFLOW_EXPRESSION_RESOURCES.some(([path]) => path === resource.relativePath));
            const expressionCatalogs = new Map();
            const usedEmailExpressions = new Set();
            for (const node of nodes) {
                const original = reuse && originals.get(node.id);
                const unchanged = (path, value) => {
                    if (!original || original.properties.isenabledemail !== node.properties.isenabledemail
                        || isAutomaticTaskOutcome(original, value.path))
                        return false;
                    return workflowPathValues(original.properties, path).some(item => item.path === value.path && item.value === value.value);
                };
                const contract = contracts.get(node.stencil.id), alias = context.state.aliasesById[node.id] ?? node.id;
                const add = (issues, path) => errors.push(...issues.map(issue => `Element '${alias}'${path ? ` ${path}` : ''}: ${issue}`));
                if (!topLevel.has(node.id)) {
                    const properties = contracts.evaluate(node.stencil.id, node.properties);
                    add(properties.errors);
                    add(properties.emptyFormulaPaths.map(path => `Formula path '${path}' must be populated.`));
                    errors.push(...workflowNodeSemanticErrors(node, contract, alias, context.workflow));
                    add(delayErrors(node));
                }
                add(workflowDocumentReferenceErrors(node.stencil.id, node.properties, ''));
                add(listActionErrors(node));
                add(sourceOutcomeErrors(node, node.source && nodeById.get(node.source.id)));
                add(directConditionErrors(node, context));
                const assignments = expressionPaths(node);
                const expressionFrames = [frames[0], { kind: 'workflow.node.expression-owner', data: { Type: node.stencil.id } }];
                const properties = Object.values(contract.properties);
                const verifyReferences = (segments, isUserAssignee = false) => {
                    let catalog = expressionCatalogs.get(node.stencil.id);
                    if (!catalog) {
                        catalog = buildWorkflowExpressionCatalog(expressionResources, 'workflow', node.stencil.id);
                        expressionCatalogs.set(node.stencil.id, catalog);
                    }
                    return unverifiedExpressionReferences(segments, catalog, nodeById, context, isUserAssignee);
                };
                for (const path of new Set(properties.flatMap(property => property.formulaPaths))) {
                    for (const value of workflowPathValues(node.properties, path)) {
                        if (!Array.isArray(value.value) || !value.value.length)
                            continue;
                        formula ??= formulaValidator(sources.resources);
                        add(formula.validator.validate(value.value, frames, { loadedFunctions: formula.loadedFunctions, intent: '' }).map(issue => issue.message), value.path);
                    }
                }
                for (const path of new Set(properties.flatMap(property => property.flowExpressionPaths))) {
                    for (const value of workflowPathValues(node.properties, path)) {
                        if (typeof value.value !== 'string' || !value.value.length)
                            continue;
                        const assignmentErrors = assignmentExpressionErrors(value.path, value.value, assignments);
                        if (assignmentErrors) {
                            add(assignmentErrors, value.path);
                            continue;
                        }
                        if (isAutomaticTaskOutcome(node, value.path))
                            continue;
                        const segments = parseStandaloneWorkflowFlowHtml(value.value);
                        // Designer formatting may differ from the canonical Flow serializer. Never
                        // apply this fallback to assignments, conditions or newly supplied values.
                        if (!segments && ['to', 'cc', 'subject'].includes(path) && contract.properties.html?.emailExpressionPaths.length
                            && unchanged(path, value))
                            continue;
                        if (!segments) {
                            add(['Expected a canonical Workflow Expression.'], value.path);
                            continue;
                        }
                        expressionValidator ??= new WorkflowExpressionSubmitValidator(expressionResources);
                        const evaluated = expressionValidator.evaluate(segments, 'flow', { expressionMode: 'flow' }, expressionFrames);
                        if (!evaluated.accepted)
                            add(evaluated.issues.map(issue => issue.message), value.path);
                        const assignment = value.path.endsWith('.value') ? assignments.get(value.path.slice(0, -'.value'.length)) : undefined;
                        const isUserAssignee = assignment?.type === 'user' && assignment.method === 'expression';
                        add(verifyReferences(rows(segments), isUserAssignee), value.path);
                    }
                }
                for (const path of new Set(properties.flatMap(property => property.emailExpressionPaths))) {
                    for (const value of workflowPathValues(node.properties, path)) {
                        if (typeof value.value !== 'string' || !value.value.length || isAutomaticTaskOutcome(node, value.path))
                            continue;
                        const matches = emailExpressions.filter(input => input.nodeId === node.id && input.path === value.path);
                        if (!matches.length && unchanged(path, value))
                            continue;
                        if (matches.length !== 1) {
                            add(['Email Expression requires exactly one submitted structured expression for this target.'], value.path);
                            continue;
                        }
                        const input = matches[0];
                        usedEmailExpressions.add(input);
                        expressionValidator ??= new WorkflowExpressionSubmitValidator(expressionResources);
                        const evaluated = expressionValidator.evaluate(input.segments, 'email', { expressionMode: 'email' }, expressionFrames);
                        if (!evaluated.accepted)
                            add(evaluated.issues.map(issue => issue.message), value.path);
                        else if (evaluated.html !== value.value)
                            add(['Email Expression HTML does not match the validated segments.'], value.path);
                        add(verifyReferences(Array.isArray(input.segments) ? rows(input.segments) : enumerateWorkflowEmailReferences(input.segments)), value.path);
                    }
                }
            }
            for (const expression of emailExpressions.filter(input => !usedEmailExpressions.has(input)))
                errors.push(`Email Expression target '${expression.nodeId}:${expression.path}' was not found.`);
            return errors;
        },
        validateDelaySpecificTarget: delayErrors,
    };
}
export const standaloneWorkflowNodeValidation = createStandaloneWorkflowNodeValidation();
