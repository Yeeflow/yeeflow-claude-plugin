import { readNativeWorkflowDefinitionJson, writeNativeWorkflowDefinitionJson, createNativeWorkflowDefinitionCodec } from '../core/index.js';
/** The actual attribute-selected WorkflowDefinitionJsonConverter, using its complete single Core Read/Write implementation. */
export function createNativeWorkflowDefinitionJsonConverterType(hashContext) {
    return { kind: 'parse-value-converter', name: 'Akmii.AIBuilder.Engine.Context.WorkflowDefinitionJson', valueType: 'reference', handleNull: false,
        writerOperations: { serializeMembers: ['Variables', 'PageUrls', 'Nodes'], directMembers: ['WorkflowType', 'Graphver'] },
        converter: {
            Read: (root, options) => readNativeWorkflowDefinitionJson(root, options, hashContext),
            Write: (value, options) => writeNativeWorkflowDefinitionJson(value, options),
        } };
}
/** Full enclosing WorkflowDefinition codec with the real nested custom-converter descriptor, including nullable dispatch. */
export function createNativeWorkflowDefinitionCodecWithConverter(hashContext) {
    return createNativeWorkflowDefinitionCodec(createNativeWorkflowDefinitionJsonConverterType(hashContext));
}
