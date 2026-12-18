import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDocument, NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject } from '../../native-json-node.js';
import { isNativeDataFilterOperator, nativeDataFilterRequiresRightOperand } from '../../native-data-filter-operators.js';
import { AkAgentInitializationError } from './initialization.js';
function invalid(message) { throw new AkAgentInitializationError('agent_component_source_binding_invalid', message); }
const providerNodes = { object: value => value instanceof Map ? value : undefined,
    array: value => Array.isArray(value) ? value : undefined,
    scalar: value => value != null && !(value instanceof Map) && !Array.isArray(value), nil: value => value == null,
    string: value => typeof value === 'string' ? value : undefined, boolean: value => typeof value === 'boolean' ? value : undefined };
const nativeNodes = { object: value => nativeNodeObject(value ?? null),
    array: value => Array.isArray(value) ? value : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : undefined,
    scalar: value => value instanceof NativeJsonElement && ['String', 'Number', 'True', 'False'].includes(value.valueKind),
    nil: value => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null',
    string: value => value instanceof NativeJsonElement && value.valueKind === 'String' ? value.getString() : undefined,
    boolean: value => value instanceof NativeJsonElement && (value.valueKind === 'True' || value.valueKind === 'False') ? value.valueKind === 'True' : undefined };
function isEncodedArray(text) {
    const document = new NativeJsonDocument(text);
    try {
        return document.rootElement.valueKind === 'Array';
    }
    finally {
        document.dispose();
    }
}
/** Complete original Query Items editor contract; its operands differ from general DataFilter node mappings. */
export function validateCompleteAkAgentQueryItemsFilters(filters, fieldNames) {
    validateFilters(filters, fieldNames, providerNodes);
}
/** Full Native JsonNode arrays preserve raw children until the original property is accessed. */
export function validateCompleteNativeAkAgentQueryItemsFilters(filters, fieldNames) {
    validateFilters(filters, fieldNames, nativeNodes);
}
function validateFilters(filters, fieldNames, access) {
    const keys = new Set();
    const required = (node, name) => {
        const value = access.string(node.get(name));
        if (value === undefined || isBuilderWhitespace(value))
            invalid(`Filter ${name} must be a non-empty string.`);
        return value;
    };
    const visit = (nodes, depth) => {
        if (nodes.length > 50)
            invalid('A filter level supports at most 50 conditions.');
        for (const node of nodes) {
            const filter = access.object(node);
            if (!filter)
                invalid('Filter entries must be objects.');
            const key = required(filter, 'key');
            if (keys.has(key))
                invalid('Filter keys must be unique.');
            keys.add(key);
            if (!['and', 'or'].includes(required(filter, 'pre')))
                invalid("Filter pre must be 'and' or 'or'.");
            const children = access.array(filter.get('conditions'));
            if (children?.length) {
                if (depth > 0)
                    invalid('Filter groups support only one nesting level.');
                if (filter.has('left') || filter.has('op'))
                    invalid('A filter group cannot also be a leaf condition.');
                visit(children, depth + 1);
                continue;
            }
            const field = required(filter, 'left');
            if (!fieldNames.has(field))
                invalid(`Filter field '${field}' is not a FieldName in the selected list.`);
            const op = required(filter, 'op');
            if (!isNativeDataFilterOperator(op))
                invalid(`Unsupported filter operator '${op}'.`);
            const right = filter.get('right');
            if (!nativeDataFilterRequiresRightOperand(op)) {
                if (!access.nil(right))
                    invalid(`Operator '${op}' does not accept a right operand.`);
                continue;
            }
            const mode = filter.get('showCus');
            if (!access.scalar(mode))
                invalid('A filter right operand requires showCus.');
            if (access.string(mode) === '2') {
                const ai = access.object(right);
                if (!ai)
                    invalid('AI filter values require right.Label and right.Desc.');
                required(ai, 'Label');
                required(ai, 'Desc');
            }
            else if (access.boolean(mode) !== undefined) {
                if (access.boolean(mode)) {
                    if (!access.scalar(right))
                        invalid('Static filter right operands must be serialized scalar values.');
                    if (op === '9' || op === '17') {
                        const encoded = access.string(right);
                        if (encoded === undefined || !isEncodedArray(encoded))
                            invalid('IN/NOT IN require a JSON-encoded array string.');
                    }
                    if (op === '16') {
                        const bounds = access.string(right)?.split('~') ?? [];
                        if (bounds.length !== 2 || bounds.some(value => isBuilderWhitespace(value)))
                            invalid('BETWEEN requires a serialized start~end value.');
                    }
                }
                else {
                    const expression = access.array(right);
                    if (op === '16' || !expression?.length || expression.some(token => !access.scalar(access.object(token)?.get('type'))))
                        invalid('Dynamic filter values require non-empty WorkflowFormulaAgent tokens; BETWEEN does not support expressions.');
                }
            }
            else
                invalid("Filter showCus must be true, false, or '2'.");
        }
    };
    visit(filters, 0);
}
