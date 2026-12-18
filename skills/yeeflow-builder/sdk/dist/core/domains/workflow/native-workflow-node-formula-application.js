import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message + " (Parameter 'path')", null, 'path'); };
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
function value(node, type) { if (!(node instanceof Value))
    return null; const result = node.tryGetValue(nativeJsonDomTypes[type]); return result.success ? result.value : null; }
const group = (match, name) => match.groups.find(item => item.name === name);
const match = (path, pattern, primitives) => new NativeRegexMatcher(pattern, primitives.RegexServices, primitives.RegexTimeoutMilliseconds).match(path);
function arrayObject(values, path, name, primitives) {
    // Source's NumberStyles.None input is guaranteed ASCII digits by each matching pattern.
    const index = primitives.TryParseInvariantInt32Integer(group(path, name).value);
    if (index === null || index >= values.count)
        return null;
    const object = values.getAt(index);
    return object instanceof Obj ? object : null;
}
/** Entire original ResolveFormulaOwner; unlike Expression, a new final property is allowed. */
export function resolveNativeWorkflowNodeFormulaOwner(properties, path, primitives) {
    const segments = path.split('.').map(trimBuilderWhitespace).filter(item => item.length > 0);
    if (segments.length === 0)
        argument('Formula path cannot be empty.');
    let current = properties;
    for (let index = 0; index < segments.length; index++) {
        const part = segments[index], parsed = match(part, '^(?<name>[A-Za-z_][A-Za-z0-9_-]*)(?:\\[(?<index>[0-9]+)\\])?$', primitives);
        if (!parsed.success)
            argument(`Formula path segment '${part}' is invalid.`);
        const name = group(parsed, 'name').value, indexed = group(parsed, 'index');
        if (index === segments.length - 1 && !indexed.success) {
            if (!(current instanceof Obj))
                argument(`Formula path owner for '${path}' is not an object.`);
            return [current, name];
        }
        const child = current instanceof Obj ? current.get(name) : null;
        if (child === null)
            argument(`Formula path '${path}' does not exist at '${name}'.`);
        if (indexed.success) {
            if (!(child instanceof Arr))
                argument(`Formula path '${path}' expects '${name}' to be an array.`);
            const array = child, at = primitives.ParseInvariantInt32Integer(indexed.value);
            const indexedValue = at >= array.count ? null : array.getAt(at);
            if (indexedValue === null)
                argument(`Formula path '${path}' index ${primitives.FormatCurrentCultureInt64(BigInt(at))} is out of range.`);
            current = indexedValue;
        }
        else
            current = child;
    }
    return argument(`Formula path '${path}' must end with an object property.`);
}
/** All original ResolveExpectedValueType branches and their short-circuit/read order. */
export function resolveNativeWorkflowNodeFormulaExpectedType(nodeType, properties, path, primitives) {
    const matches = (pattern) => match(path, pattern, primitives);
    const aiInput = matches('^inputVariables\\[(?<index>[0-9]+)\\]\\.value\\.value$');
    if (nodeType === 'AI' && aiInput.success && value(properties.get('type'), 'string') === 'agent') {
        const inputs = properties.get('inputVariables'), input = inputs instanceof Arr ? arrayObject(inputs, aiInput, 'index', primitives) : null;
        if (input !== null) {
            const typeNode = input.get('type');
            if (typeNode instanceof Value) {
                const type = typeNode.tryGetValue(nativeJsonDomTypes.string), mapping = type.success ? input.get('value') : null;
                if (mapping instanceof Obj) {
                    const mode = value(mapping.get('type'), 'int32');
                    if ((mode === 1 || mode === 2) && mapping.get('value') instanceof Arr)
                        return ['file', 'text', 'richtext', 'number', 'boolean', 'date'].includes(type.value) ? type.value : null;
                }
            }
        }
    }
    const invoke = matches('^params\\[(?<index>[0-9]+)\\]\\.value\\.value$');
    if (nodeType === 'InvokeCode' && invoke.success) {
        const parameters = properties.get('params'), parameter = parameters instanceof Arr ? arrayObject(parameters, invoke, 'index', primitives) : null, formula = parameter?.get('value');
        if (formula instanceof Obj && value(formula.get('type'), 'int32') === 2 && formula.get('value') instanceof Arr) {
            const type = text(parameter.get('type'));
            return ['text', 'number', 'boolean', 'date', 'file', 'img', 'richtext'].includes(type ?? '') ? type : null;
        }
    }
    if (nodeType === 'StartWorkflowTask' && path === 'itemids.value' && value(properties.get('workflowtype'), 'string') === '2' && value(properties.get('itemtype'), 'string') === '2') {
        const ids = properties.get('itemids');
        if (ids instanceof Obj && value(ids.get('type'), 'int32') === 2 && ids.get('value') instanceof Arr)
            return 'inferred-from-requirement';
    }
    const formulaOwner = () => { try {
        return resolveNativeWorkflowNodeFormulaOwner(properties, path, primitives)[0];
    }
    catch (error) {
        if (!(error instanceof NativeChildRuntimeError) || error.exceptionType !== 'ArgumentException')
            throw error;
        return null;
    } };
    if (nodeType === 'AI' && matches('^file\\[[0-9]+\\]\\.value$').success) {
        const owner = formulaOwner();
        return owner !== null && value(owner.get('type'), 'int32') === 2 && owner.get('value') instanceof Arr ? 'file' : null;
    }
    if ((nodeType === 'AI' || nodeType === 'AzureOpenAI') && path === 'image.value' && text(properties.get('type')) === 'img') {
        const image = properties.get('image');
        if (image instanceof Obj && value(image.get('type'), 'int32') === 2 && image.get('value') instanceof Arr)
            return 'img';
    }
    if ((nodeType === 'AI' || nodeType === 'AzureOpenAI') && (path === 'user.value' || path === 'assistant.value')) {
        const prompt = properties.get(path.split('.', 2)[0]);
        if (prompt instanceof Obj) {
            const type = prompt.get('type');
            if (type instanceof Value && prompt.get('value') instanceof Arr && (nodeType === 'AzureOpenAI' || path === 'user.value' ? value(type, 'int32') === 2 : value(type, 'string') === '2'))
                return 'text';
        }
    }
    if ((nodeType === 'ConvertToPdf' || nodeType === 'AddWatermark') && path === 'outputFileName.value') {
        const file = properties.get('outputFileName');
        if (file instanceof Obj && value(file.get('type'), 'int32') === 2 && file.get('value') instanceof Arr)
            return 'text';
    }
    if (nodeType === 'GenerateDocument' && path === 'generateFileName.value') {
        const file = properties.get('generateFileName');
        if (file instanceof Obj && value(file.get('type'), 'int32') === 2 && file.get('value') instanceof Arr)
            return 'text';
    }
    if (nodeType === 'AddWatermark' && matches('^watermarks\\[[0-9]+\\]\\.content[12]\\.value$').success) {
        const owner = formulaOwner();
        return owner !== null && value(owner.get('type'), 'int32') === 2 && owner.get('value') instanceof Arr ? 'text' : null;
    }
    const template = matches('^templateFiles\\[(?<template>[0-9]+)\\]\\.fields\\[(?<field>[0-9]+)\\](?:\\.subFields\\[(?<subField>[0-9]+)\\])?\\.value\\.value$');
    if (nodeType === 'GenerateDocument' && template.success) {
        const files = properties.get('templateFiles'), file = files instanceof Arr ? arrayObject(files, template, 'template', primitives) : null, fields = file?.get('fields'), field = fields instanceof Arr ? arrayObject(fields, template, 'field', primitives) : null;
        if (field !== null) {
            const nested = group(template, 'subField').success, subfields = nested ? field.get('subFields') : null, target = nested ? subfields instanceof Arr ? arrayObject(subfields, template, 'subField', primitives) : null : field, formula = target?.get('value');
            if (!(formula instanceof Obj) || value(formula.get('type'), 'int32') !== 2 || !(formula.get('value') instanceof Arr))
                return null;
            const type = text(target.get('type'));
            return type === 'Text' || type === 'RichText' ? 'text' : type === 'Picture' ? 'img' : type === 'CheckBox' ? 'boolean' : type === 'Table' && !nested ? 'list' : null;
        }
    }
    if (nodeType === 'QueryData' && matches('^filters\\[[0-9]+\\]\\.right$').success || nodeType === 'ContentList' && matches('^wheres\\[[0-9]+\\]\\.right$').success || nodeType === 'ContentList' && matches('^listdatas\\[[0-9]+\\]\\.Data$').success)
        return 'inferred-from-requirement';
    if (nodeType === 'Loop' && path === 'loopValue.value') {
        const loop = properties.get('loopValue');
        if (loop instanceof Obj && value(loop.get('type'), 'int32') === 2 && loop.get('value') instanceof Arr) {
            const type = text(properties.get('loopType'));
            return type === 'number' ? 'number' : type === 'values' ? 'array' : null;
        }
    }
    const conditionType = (condition, general) => {
        const type = text(condition.get('group'));
        switch (type) {
            case 'string': return 'text';
            case 'number': return 'number';
            case 'boolean': return 'boolean';
            case 'datetime': return 'datetime';
            case 'general': if (general) {
                const op = text(condition.get('op'));
                if (op === 'isNull' || op === 'isNotNull')
                    return 'inferred-from-requirement';
            }
        }
        return null;
    };
    const start = matches('^(?<collection>terminate-conditions|revoke-conditions)\\[(?<index>[0-9]+)\\]\\.(?:left|right)\\.value$');
    if (nodeType === 'StartNoneEvent' && start.success) {
        const values = properties.get(group(start, 'collection').value);
        if (values instanceof Arr) {
            const index = primitives.ParseInvariantInt32Integer(group(start, 'index').value);
            if (index < values.count) {
                const condition = values.getAt(index);
                if (condition instanceof Obj)
                    return conditionType(condition, false);
            }
        }
    }
    const loopCondition = matches('^(?<collection>continueCondition|breakCondition)\\[(?<index>[0-9]+)\\]\\.(?:left|right)\\.value$');
    if (nodeType === 'Loop' && loopCondition.success) {
        const values = properties.get(group(loopCondition, 'collection').value);
        if (values instanceof Arr) {
            const index = primitives.ParseInvariantInt32Integer(group(loopCondition, 'index').value);
            if (index < values.count) {
                const condition = values.getAt(index);
                if (condition instanceof Obj)
                    return conditionType(condition, false);
            }
        }
    }
    const delay = matches('^condition\\.conditions\\[(?<index>[0-9]+)\\]\\.(?:left|right)\\.value$');
    if (nodeType === 'Delay' && delay.success) {
        const container = properties.get('condition'), values = container instanceof Obj ? container.get('conditions') : null;
        if (values instanceof Arr) {
            const index = primitives.ParseInvariantInt32Integer(group(delay, 'index').value);
            if (index < values.count) {
                const condition = values.getAt(index);
                if (condition instanceof Obj)
                    return conditionType(condition, true);
            }
        }
    }
    const sequence = matches('^conditioninfo\\[(?<index>[0-9]+)\\]\\.(?:left|right)\\.value$');
    if (nodeType === 'SequenceFlow' && sequence.success) {
        const values = properties.get('conditioninfo');
        if (values instanceof Arr) {
            const index = primitives.ParseInvariantInt32Integer(group(sequence, 'index').value);
            if (index < values.count) {
                const condition = values.getAt(index);
                if (condition instanceof Obj)
                    return conditionType(condition, true);
            }
        }
    }
    const variable = matches('^variablesetting\\[(?<index>[0-9]+)\\]\\.value$');
    if (variable.success) {
        const settings = properties.get('variablesetting');
        if (settings instanceof Arr) {
            const index = primitives.ParseInvariantInt32Integer(group(variable, 'index').value);
            if (index < settings.count) {
                const setting = settings.getAt(index), type = setting instanceof Obj ? value(setting.get('type'), 'string') : null;
                if (typeof type === 'string' && !isBuilderWhitespace(type))
                    return type;
            }
        }
    }
    return null;
}
/** Original CreateInvocationFrame's full selection; caller uses Root's existing owning DTO metadata. */
export function isNativeWorkflowApprovalLogRowFormula(nodeType, properties, path, primitives) {
    if (nodeType !== 'GenerateDocument')
        return false;
    const parsed = match(path, '^templateFiles\\[(?<template>[0-9]+)\\]\\.fields\\[(?<field>[0-9]+)\\]\\.subFields\\[(?<subField>[0-9]+)\\]\\.value\\.value$', primitives);
    if (!parsed.success)
        return false;
    const files = properties.get('templateFiles'), file = files instanceof Arr ? arrayObject(files, parsed, 'template', primitives) : null, fields = file?.get('fields'), field = fields instanceof Arr ? arrayObject(fields, parsed, 'field', primitives) : null;
    if (field === null || text(field.get('type')) !== 'Table')
        return false;
    const source = field.get('value');
    return source instanceof Obj && text(source.get('prefix')) === '__instance_' && text(source.get('value')) === 'ApprovalLogs';
}
/** Entire original FormulaConstantMatchesDirectValue. */
export function nativeWorkflowFormulaConstantMatchesDirectValue(tokenNode, direct, primitives) {
    if (!(tokenNode instanceof Obj))
        return false;
    const type = text(tokenNode.get('type'));
    if (type === null)
        return false;
    const value = tokenNode.get('value');
    if (value === null)
        return false;
    const string = value.toString();
    switch (type) {
        case 'num': {
            const token = primitives.TryParseInvariantDecimalNumber(string);
            if (token === null)
                return false;
            const other = primitives.TryParseInvariantDecimalNumber(direct.toString());
            return other !== null && primitives.DecimalEquals(token, other);
        }
        case 'str': return direct instanceof Value && string === direct.toString();
        case 'bool': {
            const token = primitives.TryParseBoolean(string);
            if (token === null)
                return false;
            const other = primitives.TryParseBoolean(direct.toString());
            return other !== null && token === other;
        }
        default: return false;
    }
}
/** Entire original ExtractSequenceFlowLeftOperand, preserving lazy property failures and clones. */
export function extractNativeWorkflowSequenceFlowLeftOperand(properties, path, expression, primitives) {
    const parsed = match(path, '^conditioninfo\\[(?<index>[0-9]+)\\]\\.left\\.value$', primitives);
    if (!parsed.success)
        return [expression, false];
    const index = primitives.ParseInvariantInt32Integer(group(parsed, 'index').value), conditions = properties.get('conditioninfo');
    if (!(conditions instanceof Arr) || index >= conditions.count)
        return [expression, false];
    const condition = conditions.getAt(index);
    if (!(condition instanceof Obj))
        return [expression, false];
    const op = condition.get('op');
    if (!(op instanceof Value))
        return [expression, false];
    const read = op.tryGetValue(nativeJsonDomTypes.string);
    if (!read.success)
        return [expression, false];
    const operator = read.value;
    const right = condition.get('right');
    if (!(right instanceof Obj) || right.get('type')?.getValue(nativeJsonDomTypes.int32) !== 0)
        return [expression, false];
    const direct = right.get('value');
    if (direct === null)
        return [expression, false];
    const comparison = n(operator).includes('.') ? operator.slice(operator.indexOf('.') + 1) : operator;
    for (let at = 1; at < expression.count - 1; at++) {
        const token = expression.getAt(at);
        if (!(token instanceof Obj) || text(token.get('type')) !== 'op' || text(token.get('op')) !== comparison || at !== expression.count - 2 || !nativeWorkflowFormulaConstantMatchesDirectValue(expression.getAt(at + 1), direct, primitives))
            continue;
        const operand = new Arr([], undefined, primitives.HashContext);
        for (let before = 0; before < at; before++)
            operand.add(expression.getAt(before)?.deepClone() ?? null);
        return [operand, true];
    }
    return [expression, false];
}
