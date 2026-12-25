import "./main-part27-standalone-workflow-layout-primitives.js";
import { requireValue, assertJson, NativeJsonDomHashContext, workflowExpressionHtmlEncode, NativeJsonDomNode, workflowGraphElements, requireFixedResource, readNativeWorkflowNodeBuildContract, tryReadNativeJsonDecimal, trimBuilderWhitespace, NativeToolExecutionStatus, normalizeWorkflowAgentInputs } from "./main-part0.js";
import { randomBytes, randomUUID7 } from "./main-part16-standalone-workflow-layout.js";
import { standaloneWorkflowLayoutPrimitives } from "./main-part27-standalone-workflow-layout-primitives.js";
import { decodeStandaloneWorkflowHtml } from "./main-part3.js";
import { arrangeNativeWorkflowGraph, expandNativeWorkflowRejectEndCapacity } from "./main-part26-native-workflow-node-layout.js";


// dist/runtime/standalone-workflow-layout.js
async function layoutStandaloneApprovalWorkflow(body, resources, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(body.childshapes), "WorkflowNodeResultSchemaInvalid", "childshapes");
  assertJson(body.childshapes);
  const hashContext = new NativeJsonDomHashContext(randomBytes(8).readBigUInt64LE());
  const Primitives = standaloneWorkflowLayoutPrimitives(hashContext);
  const Outcomes = {
    RegexServices: { cultureName: "", clock: { tickCount64: function() {
      return BigInt(Math.floor(performance.now()));
    } } },
    RegexTimeoutMilliseconds: 5e3,
    NewGuidString: randomUUID7,
    Expression: {
      HashContext: hashContext,
      InvariantTextContext: null,
      HtmlEncode: function(value) {
        return value === null ? null : workflowExpressionHtmlEncode(value);
      },
      HtmlDecode: function(value) {
        return value === null ? null : decodeStandaloneWorkflowHtml(value);
      },
      Substring: function(value, start, length) {
        return value.slice(start, start + length);
      },
      ConvertToInt32FromBase: function(value, base3) {
        return Number.parseInt(value, base3);
      },
      FormatCurrentCultureInt64: String
    },
    ToDictionaryOrdinal: function(source3, select) {
      return new Map([...source3].map(function(node) {
        return [select(node), node];
      }));
    },
    GetValueOrDefault: function(source3, key, fallback) {
      return key === null ? fallback : source3?.get(key) ?? fallback;
    }
  };
  const graph = NativeJsonDomNode.parse(JSON.stringify({ nodes: body.childshapes }), void 0, {}, hashContext).asObject();
  let elements = new Map(workflowGraphElements(body.childshapes).map(function(node) {
    return [node.id, { Id: node.id, ResourceId: node.resourceid, StencilId: node.stencil.id, ContainerId: null }];
  }));
  for (; ; ) {
    signal?.throwIfAborted();
    const current = { State: { Elements: elements } };
    const result = await arrangeNativeWorkflowGraph(graph, current, { Primitives, Outcomes }, async function(required3) {
      const expanded = await expandNativeWorkflowRejectEndCapacity(graph, current, { Primitives, GuidPrimitives: Outcomes }, required3, async function() {
        const schema = requireFixedResource(resources, "schemas/workflow/node/EndRejectEvent/schema.json", "Schema");
        return readNativeWorkflowNodeBuildContract(schema.content, "EndRejectEvent", {
          HashContext: hashContext,
          TrimStart: function(value) {
            return value.trimStart();
          },
          TryParseInvariantDecimalNumber: function(value) {
            return tryReadNativeJsonDecimal(trimBuilderWhitespace(value)) ?? null;
          },
          TryParseInvariantInt32Integer: function(value) {
            const text6 = trimBuilderWhitespace(value), number = Number(text6);
            return /^[+-]?\d+$/u.test(text6) && number >= -2147483648 && number <= 2147483647 ? number : null;
          },
          TryParseBoolean: function(value) {
            const text6 = trimBuilderWhitespace(value).toLowerCase();
            return text6 === "true" ? true : text6 === "false" ? false : null;
          }
        });
      });
      if (expanded === null)
        return false;
      elements = expanded;
      return true;
    });
    if (result === null)
      continue;
    requireValue(result.Status === NativeToolExecutionStatus.Completed, "WorkflowNodeValidationFailed", JSON.stringify(result.Content));
    signal?.throwIfAborted();
    const { nodes } = JSON.parse(graph.toJsonString());
    normalizeWorkflowAgentInputs(nodes, resources);
    return { ...body, childshapes: nodes };
  }
}
export { layoutStandaloneApprovalWorkflow };
