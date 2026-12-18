import { randomBytes, randomUUID } from 'node:crypto';
import { requireFixedResource } from '../contracts/fixed-resources.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { assertJson, requireValue } from '../contracts/values.js';
import { NativeJsonDomHashContext, NativeJsonDomNode, readNativeWorkflowNodeBuildContract, tryReadNativeJsonDecimal, workflowExpressionHtmlEncode, workflowGraphElements } from '../core/index.js';
import { arrangeNativeWorkflowGraph, expandNativeWorkflowRejectEndCapacity } from './native-workflow-node-layout.js';
import { decodeStandaloneWorkflowHtml } from './standalone-workflow-artifacts.js';
import { standaloneWorkflowLayoutPrimitives } from './standalone-workflow-layout-primitives.js';
/** Apply Builder layout to a new standalone graph before it is validated and retained. */
export async function layoutStandaloneApprovalWorkflow(body, resources, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(body.childshapes), 'WorkflowNodeResultSchemaInvalid', 'childshapes');
    assertJson(body.childshapes);
    const hashContext = new NativeJsonDomHashContext(randomBytes(8).readBigUInt64LE());
    const Primitives = standaloneWorkflowLayoutPrimitives(hashContext);
    const Outcomes = {
        RegexServices: { cultureName: '', clock: { tickCount64: () => BigInt(Math.floor(performance.now())) } },
        RegexTimeoutMilliseconds: 5000,
        NewGuidString: randomUUID,
        Expression: { HashContext: hashContext, InvariantTextContext: null,
            HtmlEncode: value => value === null ? null : workflowExpressionHtmlEncode(value),
            HtmlDecode: value => value === null ? null : decodeStandaloneWorkflowHtml(value),
            Substring: (value, start, length) => value.slice(start, start + length),
            ConvertToInt32FromBase: (value, base) => Number.parseInt(value, base),
            FormatCurrentCultureInt64: String },
        ToDictionaryOrdinal: (source, select) => new Map([...source].map(node => [select(node), node])),
        GetValueOrDefault: (source, key, fallback) => key === null ? fallback : source?.get(key) ?? fallback,
    };
    const graph = NativeJsonDomNode.parse(JSON.stringify({ nodes: body.childshapes }), undefined, {}, hashContext).asObject();
    let elements = new Map(workflowGraphElements(body.childshapes).map(node => [node.id, { Id: node.id, ResourceId: node.resourceid, StencilId: node.stencil.id, ContainerId: null }]));
    for (;;) {
        signal?.throwIfAborted();
        const current = { State: { Elements: elements } };
        const result = await arrangeNativeWorkflowGraph(graph, current, { Primitives, Outcomes }, async (required) => {
            const expanded = await expandNativeWorkflowRejectEndCapacity(graph, current, { Primitives, GuidPrimitives: Outcomes }, required, async () => {
                const schema = requireFixedResource(resources, 'schemas/workflow/node/EndRejectEvent/schema.json', 'Schema');
                return readNativeWorkflowNodeBuildContract(schema.content, 'EndRejectEvent', {
                    HashContext: hashContext, TrimStart: value => value.trimStart(),
                    TryParseInvariantDecimalNumber: value => tryReadNativeJsonDecimal(trimBuilderWhitespace(value)) ?? null,
                    TryParseInvariantInt32Integer: value => {
                        const text = trimBuilderWhitespace(value), number = Number(text);
                        return /^[+-]?\d+$/u.test(text) && number >= -2147483648 && number <= 2147483647 ? number : null;
                    },
                    TryParseBoolean: value => {
                        const text = trimBuilderWhitespace(value).toLowerCase();
                        return text === 'true' ? true : text === 'false' ? false : null;
                    },
                });
            });
            if (expanded === null)
                return false;
            elements = expanded;
            return true;
        });
        if (result === null)
            continue;
        requireValue(result.Status === NativeToolExecutionStatus.Completed, 'WorkflowNodeValidationFailed', JSON.stringify(result.Content));
        signal?.throwIfAborted();
        const { nodes } = JSON.parse(graph.toJsonString());
        return { ...body, childshapes: nodes };
    }
}
