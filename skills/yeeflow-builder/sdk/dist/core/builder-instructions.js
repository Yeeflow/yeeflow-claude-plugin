import { requireValue } from '../contracts/values.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { isBuilderWhitespace } from '../contracts/text.js';
const paragraph = '\r\n\r\n';
/** Native Provider rendering; the caller supplies its resolved immutable documents and schema text. */
export function buildBuilderInstructions(binding, documents, outputSchemaJson) {
    const source = new Map(documents.map(document => [ordinalIgnoreCaseKey(document.relativePath), document.content]));
    const get = (path) => {
        const value = source.get(ordinalIgnoreCaseKey(path));
        requireValue(value !== undefined, 'MissingInstructionDocument', path);
        return value;
    };
    const outputContract = outputSchemaJson === null
        ? '# Output Contract\n\nRespond directly to the user in natural language. Do not return JSON, an outcome envelope, or protocol fields.'
        : get('prompts/common/output-contract.md').replaceAll('{{OUTPUT_SCHEMA}}', () => outputSchemaJson);
    let outputProtocol = outputSchemaJson === null
        ? '# User-facing Response\n\nYour response is the visible main-chat reply. Write only natural language suitable for the user and allow it to stream normally. Use authorized Tools for internal control state; never describe Tool payloads or runtime protocol fields in the reply.'
        : get('prompts/common/output-protocol.md');
    let stateProtocol = outputProtocol;
    if (outputSchemaJson !== null) {
        outputProtocol += paragraph + get('prompts/common/completion-result.md');
        stateProtocol += paragraph + get('prompts/common/completion-state.md');
    }
    let authoritative = binding.instructionResourcePaths.map(get).join(paragraph);
    const summary = source.get(ordinalIgnoreCaseKey('prompts/capabilities/control-behavior.generated.md'));
    if (summary !== undefined)
        authoritative += paragraph + summary;
    let instructions = get(binding.instructionPath);
    if (binding.preloadedResourcePaths.length && binding.toolNames.includes('get_builder_resource'))
        instructions += paragraph + '## Preloaded resource paths' + paragraph
            + 'These exact resource-relative paths are included in this execution snapshot. '
            + 'Use authorized resource tools to read their content when needed; do not guess alternative paths.'
            + paragraph + [...new Set(binding.preloadedResourcePaths)].map(path => '- `' + path + '`').join('\n');
    const todos = source.get(ordinalIgnoreCaseKey('prompts/capabilities/todos.md'));
    if (todos !== undefined)
        instructions += paragraph + todos;
    if (!isBuilderWhitespace(authoritative))
        instructions += paragraph + '## Preloaded authoritative resources' + paragraph + authoritative;
    const render = (contract, protocol) => get('prompts/common/main-instructions.md')
        .replaceAll('{{COMMON_CORE_POLICY}}', () => binding.includeSharedExecutionInstructions === false ? '' : get('prompts/common/core-policy.md'))
        .replaceAll('{{UNIFIED_OUTPUT_PROTOCOL}}', () => protocol)
        .replaceAll('{{EXECUTION_SOP}}', () => binding.includeSharedExecutionInstructions === false ? '' : get('prompts/common/execution-sop.md'))
        .replaceAll('{{AGENT_ROLE}}', () => binding.role)
        .replaceAll('{{AGENT_INSTRUCTION}}', () => instructions)
        .replaceAll('{{RUN_CONTEXT}}', () => 'Runtime identity, task input, dependencies, and authorized resources are supplied by AIContextProviders.')
        .replaceAll('{{OUTPUT_CONTRACT}}', () => contract);
    const normal = render(outputContract, outputProtocol);
    return { instructions: normal, stateBackedInstructions: outputSchemaJson === null ? normal
            : render(get('prompts/common/output-contract.md').replaceAll('{{OUTPUT_SCHEMA}}', () => outputSchemaJson), stateProtocol) };
}
