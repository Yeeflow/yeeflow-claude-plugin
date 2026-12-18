import { assertJson } from '../../../contracts/values.js';
import { nativeRecord } from '../../json-schema-value.js';
const record = (v) => nativeRecord(v);
const variableName = (name) => name.startsWith('Workflow Variables:') ? name : 'Workflow Variables:' + name;
/** FormulaSubmitExpressionTool normalization preserves scalar lexical numbers from JSONParse. */
export function normalizeWorkflowCalculation(expression, variables) {
    assertJson(expression);
    function normalize(node) {
        if (Array.isArray(node))
            return node.map(normalize);
        if (!record(node))
            return node;
        const token = Object.fromEntries(Object.entries(node).map(([name, value]) => [name, normalize(value)]));
        if (token.type !== 'func' || !Array.isArray(token.params))
            return token;
        const literal = (v) => Array.isArray(v) && v.length === 1 && record(v[0]) && v[0].type === 'str' && typeof v[0].value === 'string' ? v[0] : undefined;
        const source = literal(token.params[0]);
        if (String(token.func).toLowerCase() === 'split' && token.params.length === 2 && source) {
            const delimiter = literal(token.params[1]);
            if (delimiter && typeof delimiter.value === 'string' && delimiter.value && !source.value.includes(delimiter.value))
                return structuredClone(source);
        }
        if (String(token.func).toLowerCase() === 'jsonparse' && token.params.length === 1 && source) {
            try {
                const values = JSON.parse(source.value);
                if (Array.isArray(values) && values.length === 1) {
                    const value = values[0];
                    if (typeof value === 'string')
                        return { type: 'str', value };
                    if (typeof value === 'boolean')
                        return { type: 'bool', value };
                    if (typeof value === 'number')
                        return { type: 'num', value: source.value.trim().slice(1, -1).trim() };
                }
            }
            catch (error) {
                if (!(error instanceof SyntaxError))
                    throw error;
            }
        }
        return token;
    }
    const normalized = normalize(expression);
    if (variables) {
        const unique = variables.basic.filter(v => variables.basic.filter(other => other.id === v.id).length === 1), listref = new Set(variables.listref.map(v => v.id));
        function visit(node) {
            if (Array.isArray(node)) {
                node.forEach(visit);
                return;
            }
            if (!record(node))
                return;
            const variable = unique.find(v => v.id === node.id);
            if (node.type === 'expr' && node.exprType === 'variable' && variable && !listref.has(variable.id)) {
                node.valueType = variable.type;
                node.name = variableName(variable.name);
            }
            if (Array.isArray(node.params))
                visit(node.params);
        }
        visit(normalized);
    }
    return normalized;
}
/** Full infix/parenthesis and function-parameter collection order stage; no evaluation occurs. */
export function validateCalculationTokenOrder(expression, path = '$', allowOperatorlessCollection = false) {
    if (!Array.isArray(expression) || !expression.length)
        return [];
    const issue = (location, message) => [{ code: 'EXPRESSION_TOKEN_ORDER_INVALID', path: location, message }];
    const parameters = (token, location) => {
        if (!record(token) || token.type !== 'func' || !Array.isArray(token.params))
            return [];
        for (let i = 0; i < token.params.length; i++)
            if (Array.isArray(token.params[i])) {
                const errors = validateCalculationTokenOrder(token.params[i], `${location}.params[${i}]`, true);
                if (errors.length)
                    return errors;
            }
        return [];
    };
    if (allowOperatorlessCollection && !expression.some(token => record(token) && token.type === 'op')) {
        for (let i = 0; i < expression.length; i++) {
            const errors = parameters(expression[i], `${path}[${i}]`);
            if (errors.length)
                return errors;
        }
        return [];
    }
    let expectsOperand = true, depth = 0;
    for (let i = 0; i < expression.length; i++) {
        const token = expression[i], location = `${path}[${i}]`;
        if (!record(token))
            continue; // The preceding result-Schema stage rejects malformed tokens.
        if (token.type !== 'op') {
            if (!expectsOperand)
                return issue(location, 'Expected an operator after the preceding operand, but found another operand. Binary expressions must use infix order: left operand, operator, right operand.');
            expectsOperand = false;
            const errors = parameters(token, location);
            if (errors.length)
                return errors;
        }
        else if (token.op === '(') {
            if (!expectsOperand)
                return issue(location, "Expected an operator after the preceding operand, but found '('. Implicit multiplication is not supported.");
            depth++;
        }
        else if (token.op === ')') {
            if (expectsOperand)
                return issue(location, 'A closing parenthesis must follow an operand or another closing parenthesis.');
            if (!depth)
                return issue(location, 'Closing parenthesis has no matching opening parenthesis.');
            depth--;
        }
        else {
            if (expectsOperand)
                return issue(location, 'A binary operator must follow a left operand. Formula arrays use infix order: left operand, operator, right operand.');
            expectsOperand = true;
        }
    }
    if (expectsOperand)
        return issue(`${path}[${expression.length - 1}]`, 'Expression cannot end with a binary operator or an opening parenthesis; a right operand is required.');
    return depth ? issue(path, 'Expression contains an opening parenthesis without a matching closing parenthesis.') : [];
}
function templateValue(template, actual, substitutions) {
    const placeholders = [...template.matchAll(/\{\{([A-Za-z][A-Za-z0-9]*)\}\}/g)];
    if (!placeholders.length)
        return template === actual;
    const escape = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let pattern = '^', offset = 0;
    for (const match of placeholders) {
        pattern += escape(template.slice(offset, match.index)) + '(.+?)';
        offset = match.index + match[0].length;
    }
    const values = new RegExp(pattern + escape(template.slice(offset)) + '$').exec(actual);
    if (!values)
        return false;
    for (let i = 0; i < placeholders.length; i++) {
        const key = placeholders[i][1], value = values[i + 1];
        if (substitutions.has(key) && substitutions.get(key) !== value)
            return false;
        substitutions.set(key, value);
    }
    return true;
}
/** FormulaToolResources.MatchesCatalogReference, with scope and context exclusions inherited from real Catalog nodes. */
export function calculationMatchesCatalogReference(catalog, reference, scope, contextKind = 'general') {
    if (!record(catalog) || !record(reference))
        return false;
    const submitted = reference;
    const strings = (v) => Array.isArray(v) ? v.filter((s) => typeof s === 'string') : undefined;
    function visit(node, scopes, kinds, excluded) {
        if (!record(node))
            return false;
        const currentScopes = strings(node.scope) ?? scopes, currentKinds = strings(node.contextKinds) ?? kinds, currentExcluded = record(node.excludedContextKindsByScope) ? node.excludedContextKindsByScope : excluded;
        if (node.type === 'expr' && (!currentScopes?.length || currentScopes.includes(scope))
            && (!currentKinds?.length || currentKinds.includes(contextKind) || ['kanban', 'gantt'].includes(contextKind) && currentKinds.includes('collection'))
            && !strings(currentExcluded?.[scope])?.includes(contextKind)) {
            const replacements = new Map();
            const fields = ['type', 'exprType', 'valueType', 'id', 'name', 'key', 'ctx', 'prop'];
            if (fields.every(field => {
                if (Object.hasOwn(node, field) !== Object.hasOwn(submitted, field))
                    return false;
                if (!Object.hasOwn(node, field))
                    return true;
                return typeof node[field] === 'string' && typeof submitted[field] === 'string' && templateValue(node[field], submitted[field], replacements);
            }))
                return true;
        }
        return Object.values(node).some(child => record(child) && visit(child, currentScopes, currentKinds, currentExcluded));
    }
    return visit(catalog.variableSources);
}
export function calculationFunctionTokens(expression) {
    if (!Array.isArray(expression))
        return [];
    return expression.flatMap(token => record(token) && token.type === 'func'
        ? [token, ...(Array.isArray(token.params) ? token.params.flatMap(calculationFunctionTokens) : [])] : []);
}
/** Function schemas remain Catalog inputs; this stage covers every indexed signature, including raw selector enums. */
export function validateCalculationFunctionSignatures(expression, schemas) {
    const issues = [];
    for (const token of calculationFunctionTokens(expression)) {
        const name = String(token.func), schema = schemas[name];
        if (!record(schema) || !Array.isArray(schema.params) || !Array.isArray(token.params))
            continue;
        const definitions = schema.params, args = token.params, required = definitions.filter(p => !record(p) || p.optional !== true).length;
        if (args.length < required || args.length > definitions.length) {
            issues.push({ code: 'FUNCTION_PARAMETER_COUNT_INVALID', path: '$', message: `Function '${name}' requires ${required} to ${definitions.length} parameters but received ${args.length}.` });
            continue;
        }
        args.forEach((arg, index) => {
            const definition = definitions[index];
            if (!record(definition) || !Array.isArray(definition.enum))
                return;
            const allowed = definition.enum, rawString = allowed.length > 0 && allowed.every(v => typeof v === 'string');
            if (rawString && typeof arg !== 'string')
                issues.push({ code: 'FUNCTION_PARAMETER_ENUM_INVALID', path: '$', message: `Function '${name}' parameter ${index + 1} must be a raw enum string; do not wrap it in a literal token or expression array.` });
            else if (typeof arg === 'string' && !allowed.some(v => v === arg || record(v) && v.key === arg))
                issues.push({ code: 'FUNCTION_PARAMETER_ENUM_INVALID', path: '$', message: `Function '${name}' parameter ${index + 1} does not allow value '${arg}'.` });
        });
    }
    return issues;
}
