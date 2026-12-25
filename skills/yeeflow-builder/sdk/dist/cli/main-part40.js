import "./main-part39-native-workflow-node-expression-tools.js";
import { NativeJsonElement, NativeChildRuntimeError, NativeDesignPlanBaselineContextCore, emptyNativeContextScope, nativeListObject, mapNativeListSequence, NativeAkAgentBaselineComponent, NativeAkAgentBaselineDirectory, NativeDesignPlanBaselineFrame, nativeDesignPlanJsonPolicy, nativeFormulaWorkflowFrameValue } from "./main-part0.js";
import { appendNativeContextFrame, createNativeContextFrame } from "./main-part18-native-context-scope.js";
import { withNativeWorkflowConnectionEndpoints } from "./main-part19-native-workflow-scope.js";
import { createNativeListFrame } from "./main-part38.js";


// dist/runtime/native-notification-add.js
var emptyReceiver = new NativeJsonElement('{"Identities":[],"ListDefs":[]}');
var parameter = function(Name, ClrType, Description) {
  return { Name, ClrType, Description, Optional: true, ...Name !== "cancellationToken" ? { DefaultValue: null } : {} };
};
var nativeNotificationAddParameters = [
  parameter("rules", "System.Nullable<System.Text.Json.JsonElement>", "Legacy Rules: use Rules.Rules and Rules.Conditions; condition rows belong to add_condition."),
  parameter("receiver", "System.Nullable<System.Text.Json.JsonElement>", "Legacy normal-reminder Receiver. Type 2 requires explicit Identities and empty ListDefs; omit for workflow triggers."),
  parameter("name", "System.String", "Legacy reminder title."),
  parameter("sendType", "System.Nullable<System.Int32>", "Legacy delivery channel."),
  parameter("type", "System.Nullable<System.Int32>", "Legacy trigger type."),
  parameter("from", "System.String", "Legacy sender: empty/default, 0/system default, or an exact MailSetting ID confirmed through get_mail_settings in this execution chain."),
  parameter("subject", "System.String", "Legacy subject expression HTML."),
  parameter("content", "System.String", "Legacy email expression HTML."),
  parameter("status", "System.Nullable<System.Int32>", "Legacy status: 0 disabled, 1 enabled."),
  parameter("categoryId", "System.String", "Reserved workflow mapping ID as the exact decimal string returned by list_add_workflow_mapping; omit for normal reminders."),
  parameter("notification", "System.Nullable<System.Text.Json.JsonElement>", "Preferred native reminder object. Omit ID; do not combine with legacy parameters."),
  parameter("notifications", "System.Nullable<System.Text.Json.JsonElement>", "Complete native reminder objects to create atomically. Omit IDs; each item may be a normal reminder or workflow trigger."),
  parameter("reminders", "System.Nullable<System.Text.Json.JsonElement>", "Compact reminder specs: title/name (optional), type (defaults to 1), subject and content (required for normal reminders), receiver (required for normal reminders), categoryId (reserved workflow mapping ID as a decimal string; omit for normal reminders), and ruleSettings (only the type-specific settings object, not the outer Rules wrapper). The tool generates IDs, default title, Conditions, RunAsUser, and fixed delivery/status properties."),
  parameter("cancellationToken", "System.Threading.CancellationToken", null)
];

// dist/runtime/native-notification-tools.js
var description = function(Name, ClrType, Description, Optional) {
  return { Name, ClrType, Description, Optional, ...Optional && Name !== "cancellationToken" ? { DefaultValue: null } : {} };
};
var nativeNotificationUpdateParameters = [
  description("notificationId", "System.String", "Trusted existing reminder ID.", false),
  description("name", "System.String", "Optional replacement reminder name.", true),
  description("sendType", "System.Nullable<System.Int32>", "Optional replacement delivery channel. Workflow triggers always retain SendType 16.", true),
  description("receiver", "System.Nullable<System.Text.Json.JsonElement>", "Optional complete replacement Receiver object for a normal reminder.", true),
  description("ruleSettings", "System.Nullable<System.Text.Json.JsonElement>", "Optional complete replacement for Rules.Rules. Use ruleSettingsChanges for a partial edit.", true),
  description("from", "System.String", "Optional sender: empty for the default, 0 for the system default, or the exact MailSetting ID confirmed by get_mail_settings in this execution chain. Omit to preserve the existing sender; never pass a name or Connection ID.", true),
  description("status", "System.Nullable<System.Int32>", "Optional replacement status: 0 disabled or 1 enabled.", true),
  description("runAsUser", "System.String", "Workflow triggers only: CreatedBy, ModifiedBy, or the exact InternalName of an identity-picker field in this List.", true),
  description("ruleSettingsChanges", "System.Nullable<System.Text.Json.JsonElement>", "Optional changes to top-level properties in Rules.Rules. Omitted settings are preserved.", true),
  description("cancellationToken", "System.Threading.CancellationToken", null, true)
];
var intentType2 = { kind: "object", name: "System.Object", members: ["expressionMode", "requirement"].map(function(name) {
  return { name, type: { kind: "string" } };
}) };
var nativeNotificationDelegateParameters = [
  description("notificationId", "System.String", null, false),
  description("path", "System.String", null, false),
  description("task", "System.String", "One precise expression-editor requirement.", false),
  description("cancellationToken", "System.Threading.CancellationToken", null, true)
];

// dist/runtime/native-design-plan-baseline-context.js
var invalid = function(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
};
var NativeDesignPlanBaselineContext = class {
  Baselines;
  Primitives;
  static FrameKind = NativeDesignPlanBaselineContextCore.FrameKind;
  constructor(Baselines, Primitives) {
    this.Baselines = Baselines;
    this.Primitives = Primitives;
  }
  async BuildAsync(context2, tree, node, ct) {
    const baseline = await this.Baselines.ResolveAsync(context2, tree, node, ct);
    if (baseline === null)
      return emptyNativeContextScope;
    return this.CreateScope(nativeListObject(node.Contract).Baseline, baseline.Definition);
  }
  CreateScope(reference2, definition) {
    const p = this.Primitives;
    let agentDirectory = null;
    if (nativeListObject(nativeListObject(reference2).ResourceRef).Kind === "akagent") {
      const agent = p.Deserialize(definition, p.AgentType, "context") ?? invalid("The Agent planning baseline is invalid.");
      const id2 = p.FormatInt64Invariant(agent.ID), name = agent.Name, type3 = agent.Type;
      let index = 0;
      const components = Array.from(mapNativeListSequence(agent.Components, function(value) {
        const currentIndex = index++;
        return new NativeAkAgentBaselineComponent("/Components/" + p.FormatCurrentCultureInt32(currentIndex), p.FormatInt64Invariant(nativeListObject(value).ID), value.Name, value.Type, value.SubType);
      }));
      agentDirectory = new NativeAkAgentBaselineDirectory(id2, name, type3, components);
    }
    const objectKey = nativeListObject(reference2.ResourceRef).Id, frame2 = new NativeDesignPlanBaselineFrame(reference2, NativeDesignPlanBaselineContextCore.Members(definition, ""), agentDirectory);
    let scope2 = appendNativeContextFrame(emptyNativeContextScope, createNativeContextFrame(NativeDesignPlanBaselineContextCore.FrameKind, objectKey, { value: frame2, type: p.FrameJsonType }));
    if (nativeListObject(reference2.ResourceRef).Kind === "workflow") {
      const workflow = p.Deserialize(definition, p.WorkflowType, nativeDesignPlanJsonPolicy) ?? invalid("The Workflow planning baseline is invalid.");
      const objectKey2 = workflow.Key, key = workflow.Key, name = workflow.Name, description2 = workflow.Description, type3 = workflow.WorkflowType, variables = nativeListObject(workflow.DefinitionJson).Variables, id2 = workflow.Id;
      const pages = Array.from(mapNativeListSequence(nativeListObject(workflow.DefinitionJson).PageUrls, function(page) {
        return {
          Id: NativeDesignPlanBaselineContextCore.Text(page, "id") ?? invalid("The baseline form ID is missing."),
          Type: NativeDesignPlanBaselineContextCore.Number(page, "type", p),
          Name: NativeDesignPlanBaselineContextCore.Text(page, "name"),
          Title: NativeDesignPlanBaselineContextCore.Text(page, "title") ?? "",
          PageType: NativeDesignPlanBaselineContextCore.Number(page, "pagetype", p)
        };
      }));
      const nodes = Array.from(mapNativeListSequence(nativeListObject(workflow.DefinitionJson).Nodes, function(node) {
        const id3 = NativeDesignPlanBaselineContextCore.Text(node, "id") ?? NativeDesignPlanBaselineContextCore.Text(node, "resourceid") ?? invalid("The baseline node ID is missing.");
        const stencil = node.tryGetProperty("stencil"), type4 = stencil === void 0 ? "" : NativeDesignPlanBaselineContextCore.Text(stencil, "id") ?? "";
        const properties2 = node.tryGetProperty("properties"), name2 = properties2 === void 0 ? null : NativeDesignPlanBaselineContextCore.NodeName(properties2);
        return withNativeWorkflowConnectionEndpoints({ Id: id3, Type: type4, Name: name2, SourceNodeId: null, TargetNodeId: null }, node);
      }));
      const value = {
        Key: key,
        Name: name,
        Description: description2,
        WorkflowType: type3,
        Variables: variables,
        Id: id2,
        Pages: pages,
        Nodes: nodes
      };
      scope2 = appendNativeContextFrame(scope2, createNativeContextFrame("workflow", objectKey2, nativeFormulaWorkflowFrameValue(value)));
    } else if (nativeListObject(reference2.ResourceRef).Kind === "datalist") {
      const list = p.Deserialize(definition, p.ListType, nativeDesignPlanJsonPolicy) ?? invalid("The Data List planning baseline is invalid.");
      scope2 = appendNativeContextFrame(scope2, createNativeListFrame(list));
    }
    return scope2;
  }
};
