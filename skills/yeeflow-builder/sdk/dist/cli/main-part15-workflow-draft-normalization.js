import "./main-part14-native-notification.js";
import { parseStandaloneWorkflowFlowHtml } from "./main-part3.js";
import { requireValue, WorkflowNodeContracts, normalizeWorkflowAgentInputs, workflowGraphElements, serializeWorkflowExpression } from "./main-part0.js";


// dist/runtime/workflow-draft-normalization.js
function paragraphDocument(html) {
  const wrapped = html.startsWith("<p>") && html.endsWith("</p>");
  const paragraphs = wrapped ? html.slice(3, -4).split("</p><p>") : [html];
  const content = [];
  for (const paragraph of paragraphs) {
    const children = [];
    for (const [index, line] of paragraph.split(/<br\s*\/?>/iu).entries()) {
      if (index)
        children.push({ type: "lineBreak" });
      const segments = parseStandaloneWorkflowFlowHtml(line);
      if (!segments)
        return void 0;
      for (const segment of segments) {
        if (!segment || typeof segment !== "object" || Array.isArray(segment))
          return void 0;
        if (segment.type === "text")
          children.push(segment);
        else
          children.push({ type: segment.type ? "reference" : "constant", value: segment });
      }
    }
    content.push({ type: "paragraph", children });
  }
  return { type: "document", content };
}
function normalizeApprovalDraft(nodes, resources, submitted = []) {
  requireValue(Array.isArray(submitted), "WorkflowExpressionArtifactInvalid", "emailExpressions");
  const childshapes = structuredClone(nodes), emailExpressions = [...submitted];
  const contracts2 = new WorkflowNodeContracts(resources);
  normalizeWorkflowAgentInputs(childshapes, resources);
  for (const node of workflowGraphElements(childshapes)) {
    let normalizeBody = function(owner, key, path) {
      const html = owner[key];
      if (typeof html !== "string" || !html.trim() || submitted.some(function(item) {
        return item?.nodeId === node.id && item.path === path;
      }))
        return;
      const segments = paragraphDocument(html);
      if (!segments)
        return;
      owner[key] = serializeWorkflowExpression(segments, "email");
      emailExpressions.push({ nodeId: node.id, path, segments });
    };
    const properties2 = node.properties, contract3 = contracts2.get(node.stencil.id).properties;
    if (contract3.from && contract3.html?.emailExpressionPaths.length) {
      const sender = properties2.from;
      if (sender === 0 || sender === "0")
        properties2.from = "";
      else if (typeof sender === "number" && Number.isSafeInteger(sender) && sender > 0)
        properties2.from = String(sender);
    }
    if (contract3.html?.emailExpressionPaths.includes("html"))
      normalizeBody(properties2, "html", "html");
    if (contract3.notifyrules?.emailExpressionPaths.includes("notifyrules[].content") && Array.isArray(properties2.notifyrules)) {
      for (const [index, rule2] of properties2.notifyrules.entries()) {
        if (rule2 && typeof rule2 === "object" && !Array.isArray(rule2) && rule2.actiontype === "1")
          normalizeBody(rule2, "content", "notifyrules[".concat(index, "].content"));
      }
    }
  }
  return { childshapes, emailExpressions };
}
export { normalizeApprovalDraft };
