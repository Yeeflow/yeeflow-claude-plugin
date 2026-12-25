import "./chunk-HJVRP5CM-part32.js";
import { assertJson, canonicalJson, requireValue, object, exact, int64, text, parseNativeGuidExact, listWorkflowCaseLabel, deepFreeze, DOCUMENT_SAMPLE_PATH, ProtocolError, parseNativeGuid, NATIVE_LAYOUT_SOURCES, nativeLayoutTypes, nativeLayoutResources, isFieldWriteAcknowledgement, isBuilderWhitespace, sha256, isNativeGuid, trimBuilderWhitespace, NativeJsonParseError } from "./chunk-HJVRP5CM-part27.js";
import { contentDigest, requireFixedResources, assertResourceReleaseIdentity, checkedComponentPermissionExecutionInput, validateResourceContents, requireFixedResource, NativeJsonElement, NativeJsonDocument, nativeRecord, readNativeValue } from "./chunk-HJVRP5CM-part28.js";
import { validateConfirmedFields, notificationDateFields, validateDateSettings, compileNotificationConditions, normalizeListNotificationCreationRules, decodeNotificationConditions, validateListFlowMappings, validateListNotifications, validateCompletedListWorkflowAssociations, validateWorkflowForms, WorkflowGraphValidationError, listWorkflowInitialLayout, checkedFormReportExecutionInput, checkedWorkflowExecutionInput, NativeJsonDomArray, NativeJsonDomObject, NativeJsonDomNode, NativeJsonDomValue, nativeJsonDomTypes } from "./chunk-HJVRP5CM-part32.js";
import { validateWorkflowVariables, evaluateWorkflowNodeFinalStages, workflowIdentifier, checkedDashboardExecutionInput, checkedDataReportExecutionInput, deserializeNativeJson, serializeNativeJson, readNativeJsonDateTimeOffsetToken, writeNativeJsonDateTimeOffset, NativeJsonSerializerError } from "./chunk-HJVRP5CM-part31.js";
import { checkAppExecutionTarget, checkedAkAgentNativeSaveInput, checkedAkAgentExecutionInput, checkedAppExecutionInput, FilterSourceError, nativeJsonNodeDeepEquals, nativeNodeObject, cloneNativeJsonNode, writeNativeJsonNode, filterKey, mutateFilter, resolveFilterMetadata, validateFilterDomain } from "./chunk-HJVRP5CM-part30.js";
import { diffViewPaths, nextFieldIndex } from "./chunk-HJVRP5CM-part29.js";


// dist/core/domains/list/workflow-bundle.js
var LIST_WORKFLOW_NAME = "T15 UAT List Workflow";
var LIST_WORKFLOW_DESCRIPTION = "UAT offline candidate only. Do not save, publish or start.";
var LIST_WORKFLOW_RESOURCE_PATHS = [
  "schemas/datalist/listflowmapping/schema.json",
  "samples/datalist/listflowmapping/new-item.json",
  "schemas/datalist/notification/schema.json",
  "samples/datalist/notification/workflow-item-added.json",
  "samples/datalist/notification/workflow-item-changed.json",
  "samples/datalist/notification/workflow-date-field.json",
  "schemas/workflow/variables/schema.json",
  ...["StartNoneEvent", "EndNoneEvent", "SequenceFlow"].flatMap(function(type2) {
    return [
      "schemas/workflow/node/".concat(type2, "/schema.json"),
      "samples/workflow/node/".concat(type2, "/").concat(type2 === "EndNoneEvent" ? "without-email" : "default", ".json")
    ];
  })
];
var json4 = function(v) {
  assertJson(v);
  return v;
};
var same12 = function(a, b) {
  return canonicalJson(json4(a)) === canonicalJson(json4(b));
};
var nodeSample = function(type2) {
  return "samples/workflow/node/".concat(type2, "/").concat(type2 === "EndNoneEvent" ? "without-email" : "default", ".json");
};
function resource3(resources3, path) {
  const matches6 = resources3.filter(function(r) {
    return r.relativePath === path;
  });
  requireValue(matches6.length === 1, "MissingBundleResource", path);
  const value = matches6[0];
  requireValue(contentDigest(value.content) === value.contentHash, "BundleResourceHashMismatch", path);
  return object(JSON.parse(value.content), path);
}
function sources(resources3) {
  requireFixedResources(resources3, LIST_WORKFLOW_RESOURCE_PATHS.map(function(path) {
    return [path, path.startsWith("schemas/") ? "Schema" : "Sample"];
  }));
}
function target(t) {
  exact(t, ["applicationId", "listId", "objectId", "listType", "workflowId", "key"], [], "target");
  for (const id10 of [t.applicationId, t.listId, t.objectId, t.workflowId])
    int64(id10);
  requireValue([1, 16].includes(t.listType) && t.applicationId !== t.listId && /^[A-Za-z0-9_-]{1,100}$/.test(t.key), "BundleOutsideScope", "target");
  const identities = [t.objectId, t.workflowId];
  requireValue(new Set(identities).size === identities.length && identities.every(function(id10) {
    return ![String(t.applicationId), String(t.listId)].includes(id10);
  }), "BundleIdentityCollision", "target");
}
function fields(values3, listId) {
  validateConfirmedFields(values3.filter(function(v) {
    return v.proof !== "ListMetadata";
  }), listId);
  const ids = /* @__PURE__ */ new Set(), names3 = /* @__PURE__ */ new Set();
  for (const { field: field3, proof } of values3) {
    if (proof === "ListMetadata") {
      requireValue((field3.ListID === listId || field3.IsSystem === true && field3.ListID === "0") && typeof field3.FieldID === "string" && field3.FieldID.length > 0, "BundleHostFieldMismatch", "FieldID/ListID");
      text(field3.Type, "Type");
      text(field3.InternalName, "InternalName");
    }
    requireValue(!ids.has(field3.FieldID) && !names3.has(field3.InternalName), "BundleHostFieldMismatch", "duplicate field");
    ids.add(field3.FieldID);
    names3.add(field3.InternalName);
  }
  return [...values3];
}
function triggerSettings(spec, bound, replay = false) {
  requireValue([1, 3, 4].includes(spec.type), "BundleTriggerTypeInvalid", "Type");
  requireValue(spec.type === 3 === (spec.date !== void 0), "BundleTriggerSettingsMismatch", "date");
  const resolve2 = function(id10) {
    const found = bound.filter(function(f) {
      return f.field.FieldID === id10;
    });
    requireValue(found.length === 1, "BundleTriggerFieldUnresolved", id10);
    return found[0].field;
  };
  let settings3 = {};
  if (spec.type === 1)
    requireValue(spec.fieldIds === void 0, "BundleTriggerSettingsMismatch", "fieldIds");
  else if (spec.type === 3) {
    const date3 = spec.date;
    exact(date3, ["fieldId", "direction", "days"], ["time", "check"], "date");
    requireValue(spec.fieldIds === void 0, "BundleTriggerSettingsMismatch", "fieldIds");
    const field3 = resolve2(date3.fieldId);
    const eligible = (replay || field3.Type === "date") && field3.FieldType === "Datetime" ? [field3.InternalName] : notificationDateFields([field3]);
    requireValue(eligible.length === 1, "BundleTriggerSettingsMismatch", "date.fieldId");
    settings3 = {
      Duedate: field3.InternalName,
      Type: date3.direction,
      Day: date3.days,
      ...date3.check !== void 0 && { IsCheck: date3.check },
      ...date3.time !== void 0 && { Time: date3.time }
    };
    const legacyClock = replay && field3.FieldType === "Datetime" && date3.check === false && !!date3.time;
    validateDateSettings(legacyClock ? { ...settings3, IsCheck: true } : settings3, eligible);
  } else if (spec.fieldIds === null) {
    settings3 = { Type: 1, Fields: null };
  } else {
    requireValue(Array.isArray(spec.fieldIds) && spec.fieldIds.length > 0 && new Set(spec.fieldIds).size === spec.fieldIds.length, "BundleTriggerFieldsRequired", "fieldIds");
    settings3 = { Type: 2, Fields: spec.fieldIds.map(function(id10) {
      const field3 = resolve2(id10);
      requireValue(replay || field3.Type !== "flowstatus", "BundleTriggerSettingsMismatch", "fieldIds");
      return field3.InternalName;
    }) };
  }
  return settings3;
}
function validateInitiator(name, bound) {
  requireValue(name === "CreatedBy" || name === "ModifiedBy" || bound.some(function({ field: field3 }) {
    return field3.Type === "identity-picker" && field3.InternalName === name;
  }), "BundleTriggerInitiatorInvalid", "RunAsUser");
}
function compileConditions(conditions, bound) {
  const rows5 = compileNotificationConditions(conditions, bound.map(function(b) {
    return b.field;
  }));
  return rows5.length ? { Type: 2, Data: rows5 } : { Type: 1, Data: "" };
}
function prepareListWorkflowTrigger(spec, t, bound, replay = false) {
  exact(spec, ["id", "title", "type", "conditions"], ["fieldIds", "date", "runAsUser", "status"], "trigger");
  int64(spec.id);
  text(spec.title, "title");
  const settings3 = triggerSettings(spec, bound, replay);
  if (spec.runAsUser !== void 0)
    validateInitiator(spec.runAsUser, bound);
  requireValue(spec.status === void 0 || spec.status === 0 || spec.status === 1, "InvalidNotificationStatus", "status");
  const normalized2 = normalizeListNotificationCreationRules({ Rules: settings3, ...spec.runAsUser !== void 0 && { RunAsUser: spec.runAsUser } }, true, spec.type);
  requireValue(normalized2.normalized, "BundleTriggerSettingsMismatch", "Rules");
  return {
    ID: spec.id,
    CategoryID: t.objectId,
    ListID: t.listId,
    Title: spec.title,
    SendType: 16,
    Type: spec.type,
    From: "",
    Subject: "",
    Content: "",
    Status: spec.status ?? 1,
    Rules: {
      Rules: normalized2.rules.Rules,
      Conditions: compileConditions(spec.conditions, bound),
      RunAsUser: normalized2.rules.RunAsUser
    }
  };
}
function readConditions(value, bound) {
  const conditions = exact(value.Rules.Conditions, ["Type", "Data"], [], "Conditions");
  if (conditions.Type === 1 && conditions.Data === "")
    return [];
  requireValue(conditions.Type === 2 && Array.isArray(conditions.Data) && conditions.Data.length > 0, "BundleConditionsUnavailable", "Conditions");
  return decodeNotificationConditions(conditions.Data, bound.map(function(b) {
    return b.field;
  }));
}
function readSettings(value, bound) {
  const settings3 = object(value.Rules.Rules, "Rules.Rules");
  const fieldIds = value.Type === 4 ? (function() {
    if (settings3.Type === 1 && settings3.Fields === null)
      return null;
    requireValue(settings3.Type === 2 && Array.isArray(settings3.Fields), "BundleTriggerSettingsMismatch", "Fields");
    return settings3.Fields.map(function(name) {
      const f = bound.filter(function(b) {
        return b.field.InternalName === name;
      });
      requireValue(f.length === 1, "BundleTriggerFieldUnresolved", "Fields");
      return f[0].field.FieldID;
    });
  })() : void 0;
  const date3 = value.Type === 3 ? (function() {
    const matching = bound.filter(function(entry) {
      return entry.field.InternalName === settings3.Duedate;
    });
    requireValue(matching.length === 1, "BundleTriggerFieldUnresolved", "Rules.Duedate");
    return {
      fieldId: matching[0].field.FieldID,
      direction: settings3.Type,
      days: settings3.Day,
      ...settings3.Time !== void 0 && { time: settings3.Time },
      ...settings3.IsCheck !== void 0 && { check: settings3.IsCheck }
    };
  })() : void 0;
  return { type: value.Type, ...fieldIds !== void 0 && { fieldIds }, ...date3 ? { date: date3 } : {} };
}
function triggerSpec(value, bound) {
  return {
    id: value.ID,
    title: value.Title,
    status: value.Status,
    runAsUser: value.Rules.RunAsUser,
    conditions: readConditions(value, bound),
    ...readSettings(value, bound)
  };
}
function replaceListWorkflowConditions(value, target6, bound, conditions) {
  requireValue(value.CategoryID === target6.objectId && value.ListID === target6.listId, "DanglingBundleTrigger", "CategoryID/ListID");
  return compileConditions(conditions, bound);
}
function editListWorkflowTrigger(value, bound, patch) {
  exact(patch, [], ["title", "status", "fieldIds", "date", "runAsUser", "conditions"], "triggerEdit");
  const next = structuredClone(value);
  if (patch.title !== void 0)
    next.Title = text(patch.title, "title");
  if (patch.status !== void 0)
    next.Status = patch.status;
  if (patch.runAsUser !== void 0)
    next.Rules.RunAsUser = patch.runAsUser;
  if (patch.conditions !== void 0)
    next.Rules.Conditions = compileConditions(patch.conditions, bound);
  if (patch.fieldIds !== void 0 || patch.date !== void 0) {
    const settings3 = triggerSettings({ ...patch, type: value.Type }, bound);
    const retained = { ...next.Rules.Rules };
    for (const key2 of value.Type === 3 ? ["Duedate", "Day", "Type", "IsCheck", "Time"] : ["Type", "Fields"])
      delete retained[key2];
    next.Rules.Rules = { ...retained, ...settings3 };
  }
  return next;
}
function validateTrigger(value, t, bound, prior) {
  int64(value.ID);
  requireValue(value.CategoryID === t.objectId && value.ListID === t.listId, "DanglingBundleTrigger", "CategoryID/ListID");
  requireValue(value.SendType === 16 && value.From === "" && value.Subject === "" && value.Content === "" && !Object.hasOwn(value, "Receiver"), "BundleTriggerMismatch", "trigger");
  if (!prior) {
    const expected2 = prepareListWorkflowTrigger(triggerSpec(value, bound), t, bound, true);
    requireValue(same12(value.Rules, expected2.Rules), "BundleTriggerMismatch", "Rules");
    return;
  }
  requireValue(prior.Type === value.Type, "BundleTriggerTypeInvalid", "Type");
  const expected = structuredClone(prior.Rules);
  if (value.Rules.RunAsUser !== prior.Rules.RunAsUser) {
    validateInitiator(value.Rules.RunAsUser, bound);
    expected.RunAsUser = value.Rules.RunAsUser;
  }
  if (!same12(value.Rules.Conditions ?? null, prior.Rules.Conditions ?? null))
    expected.Conditions = compileConditions(readConditions(value, bound), bound);
  if (!same12(value.Rules.Rules, prior.Rules.Rules)) {
    const { type: _type, ...patch } = readSettings(value, bound);
    expected.Rules = editListWorkflowTrigger(prior, bound, patch).Rules.Rules;
  }
  requireValue(same12(value.Rules, expected), "BundleTriggerMismatch", "Rules");
}
function designerValidationNodes(nodes2, baseline) {
  const prior = new Map(baseline.map(function(node2) {
    return [node2.id, node2];
  }));
  return nodes2.map(function(node2) {
    const old = prior.get(node2.id);
    if (!["SetVariableTask", "QueryData"].includes(node2.stencil.id) || !old || old.stencil.id !== node2.stencil.id || !same12(old.properties, node2.properties))
      return node2;
    const properties2 = structuredClone(node2.properties);
    if (node2.stencil.id === "SetVariableTask" && properties2.data === null)
      delete properties2.data;
    if (node2.stencil.id === "QueryData") {
      if (Array.isArray(properties2.sorts) && !properties2.sorts.length)
        delete properties2.sorts;
      const result2 = properties2.result;
      if (result2 && typeof result2 === "object" && !Array.isArray(result2)) {
        for (const key2 of ["pageIndex", "pageSize"]) {
          const value = result2[key2];
          if (typeof value === "number" && Number.isSafeInteger(value))
            result2[key2] = { type: 0, value };
        }
      }
    }
    return { ...node2, properties: properties2 };
  });
}
function validateListWorkflowBundle(bundle, t, values3, resources3, preserved) {
  assertJson(bundle);
  target(t);
  sources(resources3);
  const bound = fields(values3, t.listId);
  exact(bundle, ["Workflow", "Mapping", "Triggers"], [], "bundle");
  const w = bundle.Workflow, m = bundle.Mapping, body = w.definitionJson;
  requireValue(w.id === t.workflowId && w.key === t.key && w.workflowType === 1 && body.workflowType === 1 && body.graphver === 2, "BundleWorkflowIdentityMismatch", "Workflow");
  requireValue(typeof w.Name === "string" && w.Name.trim().length > 0 && typeof w.Description === "string", "BundleWorkflowOutsideScope", "Name/Description");
  requireValue(m.ID === t.objectId && m.ListID === t.listId, "DanglingBundleMapping", "Mapping");
  requireValue(Array.isArray(bundle.Triggers), "BundleCompleteTriggersRequired", "Triggers");
  validateListFlowMappings([m], [w]);
  validateListNotifications(bundle.Triggers, [m]);
  validateCompletedListWorkflowAssociations([m], [w], bundle.Triggers);
  const variables6 = preserved ? structuredClone(body.variables) : body.variables;
  if (preserved && Array.isArray(variables6?.basic) && Array.isArray(preserved.Workflow.definitionJson.variables.basic)) {
    const prior = new Map(preserved.Workflow.definitionJson.variables.basic.map(function(v) {
      return [v?.id, v];
    }));
    for (const v of variables6.basic) {
      const old = prior.get(v?.id);
      if (v?.type === "number" && v.value === 0 && old?.type === "number" && old.value === 0)
        v.value = null;
    }
  }
  validateWorkflowVariables(variables6, false, resources3);
  requireValue(Array.isArray(body.pageurls) && Array.isArray(body.childshapes), "BundleDefinitionInvalid", "pageurls/childshapes");
  const existing = new Map(preserved?.Workflow.definitionJson.pageurls.map(function(form3) {
    return [form3.id, form3];
  }));
  const seen = /* @__PURE__ */ new Set();
  const changed3 = body.pageurls.filter(function(form3) {
    object(form3, "pageurls");
    const id10 = parseNativeGuidExact(text(form3.id, "pageurls.id"), "D");
    requireValue(id10 && id10 !== "00000000-0000-0000-0000-000000000000", "InvalidWorkflowFormId", form3.id);
    requireValue(!seen.has(id10), "DuplicateWorkflowForm", form3.id);
    seen.add(id10);
    requireValue(form3.type === 2 || form3.type === 5, "InvalidWorkflowFormType", form3.id);
    const prior = existing.get(form3.id);
    existing.delete(form3.id);
    if (prior && same12(form3, prior))
      return false;
    requireValue(!prior || prior.type === form3.type, "InvalidWorkflowFormType", form3.id);
    requireValue(object(form3.formdef, "formdef").pagetype === form3.type, "InvalidWorkflowFormType", form3.id);
    return true;
  });
  requireValue(!existing.size, "BundleFormRemovalUnsupported", "pageurls");
  const owningListFields = bound.map(function(item3) {
    return item3.field;
  });
  if (changed3.length)
    validateWorkflowForms(changed3, variables6, true, { resources: resources3 }, 1, owningListFields);
  const pages = body.pageurls.map(function({ id: id10, type: type2 }) {
    return { id: id10, type: type2 };
  });
  const nodes2 = preserved ? designerValidationNodes(body.childshapes, preserved.Workflow.definitionJson.childshapes) : body.childshapes;
  const issues = /* @__PURE__ */ new Map();
  const graph = evaluateWorkflowNodeFinalStages(nodes2, resources3, { workflowType: 1, variables: variables6, pages, owningListFields }, {}, function(issue3, index2) {
    return issues.set(index2, issue3);
  });
  if (!preserved)
    requireValue(graph.valid, "WorkflowNodeValidationFailed", graph.errors.join("; "));
  if (!graph.valid)
    throw new WorkflowGraphValidationError("WorkflowNodeValidationFailed", graph.errors.map(function(hint, index2) {
      return issues.get(index2) ?? { path: "/childshapes", hint };
    }), "The graph failed Builder node validation.");
  for (const node2 of body.childshapes) {
    if (node2.position || node2.stencil.id !== "SequenceFlow")
      requireValue(node2.position && Number.isFinite(node2.position.x) && Number.isFinite(node2.position.y), "BundlePositionInvalid", node2.id);
  }
  const events = body.childshapes.filter(function(node2) {
    return node2.stencil.id !== "SequenceFlow";
  });
  for (let i = 0; i < events.length; i++)
    for (let j = i + 1; j < events.length; j++)
      requireValue(Math.hypot(events[i].position.x - events[j].position.x, events[i].position.y - events[j].position.y) >= listWorkflowInitialLayout.eventDiameter, "BundleEventsOverlap", "childshapes.position");
  const ids = [t.objectId, t.workflowId, ...bound.map(function(f) {
    return f.field.FieldID;
  })], titles = /* @__PURE__ */ new Set();
  for (const value of bundle.Triggers) {
    requireValue(!ids.includes(value.ID) && ![String(t.applicationId), String(t.listId)].includes(value.ID), "BundleTriggerIdentityCollision", "ID");
    ids.push(value.ID);
    const name = text(value.Title, "Title").trim().toLowerCase();
    requireValue(name.length > 0 && !titles.has(name), "BundleTriggerTitleCollision", "Title");
    titles.add(name);
    const prior = preserved?.Triggers.find(function(item3) {
      return item3.ID === value.ID;
    });
    validateTrigger(value, t, bound, prior);
  }
}
function prepareListWorkflowBundle(input2, mode = "create") {
  exact(input2, ["target", "fields", "triggers", "resources"], ["nodeIds", "name", "description", "definitionJson", "mapping"], "input");
  target(input2.target);
  sources(input2.resources);
  if (input2.mapping)
    exact(input2.mapping, ["title", "setting"], ["description"], "mapping");
  const bound = fields(input2.fields, input2.target.listId);
  requireValue(input2.definitionJson === void 0 ? input2.nodeIds !== void 0 : input2.nodeIds === void 0, "AmbiguousBundleConstruction", "input");
  if (input2.nodeIds)
    requireValue(input2.nodeIds.length === 3 && new Set(input2.nodeIds).size === 3, "BundleNodeIdentityCollision", "nodeIds");
  const nodes2 = input2.definitionJson ? structuredClone(input2.definitionJson.childshapes) : ["StartNoneEvent", "EndNoneEvent", "SequenceFlow"].map(function(type2, i) {
    workflowIdentifier(input2.nodeIds[i], "nodeIds");
    const node2 = structuredClone(resource3(input2.resources, nodeSample(type2)));
    node2.id = input2.nodeIds[i];
    node2.resourceid = node2.id;
    if (type2 === "StartNoneEvent" || type2 === "EndNoneEvent")
      node2.position = { ...listWorkflowInitialLayout[type2] };
    for (const key2 of ["incoming", "outgoing", "source", "target"])
      delete node2[key2];
    return node2;
  });
  const ref = function(n) {
    return { id: n.id, resourceid: n.resourceid };
  };
  if (!input2.definitionJson) {
    nodes2[0].outgoing = [ref(nodes2[2])];
    nodes2[1].incoming = [ref(nodes2[2])];
    nodes2[2].source = ref(nodes2[0]);
    nodes2[2].target = ref(nodes2[1]);
  }
  const label = listWorkflowCaseLabel(input2.target.key);
  const mapping2 = resource3(input2.resources, "samples/datalist/listflowmapping/new-item.json");
  const definition = {
    Workflow: {
      id: input2.target.workflowId,
      key: input2.target.key,
      Name: input2.name ?? label?.name ?? LIST_WORKFLOW_NAME,
      Description: input2.description ?? label?.description ?? LIST_WORKFLOW_DESCRIPTION,
      workflowType: 1,
      definitionJson: input2.definitionJson ? structuredClone(input2.definitionJson) : { variables: { basic: [], listref: [], filter: [], tempVars: [] }, pageurls: [], childshapes: nodes2, workflowType: 1, graphver: 2 }
    },
    Mapping: {
      ID: input2.target.objectId,
      ListID: input2.target.listId,
      Title: input2.mapping?.title ?? input2.name ?? label?.name ?? LIST_WORKFLOW_NAME,
      Description: input2.mapping?.description ?? input2.description ?? label?.description ?? LIST_WORKFLOW_DESCRIPTION,
      DefKey: input2.target.key,
      Setting: input2.mapping?.setting ?? text(mapping2.Setting, "Mapping.Setting")
    },
    Triggers: input2.triggers.map(function(spec) {
      return prepareListWorkflowTrigger(spec, input2.target, bound, mode === "restore");
    })
  };
  validateListWorkflowBundle(definition, input2.target, input2.fields, input2.resources);
  return deepFreeze({
    kind: "ListWorkflowBundleCandidate",
    operation: "Create",
    target: structuredClone(input2.target),
    definition,
    fields: structuredClone(input2.fields),
    resources: structuredClone(input2.resources),
    ...input2.name === void 0 && input2.description === void 0 && input2.definitionJson === void 0 && input2.mapping === void 0 ? {} : { creation: {
      ...input2.name === void 0 ? {} : { name: input2.name },
      ...input2.description === void 0 ? {} : { description: input2.description },
      ...input2.definitionJson === void 0 ? {} : { definitionJson: structuredClone(input2.definitionJson) },
      ...input2.mapping === void 0 ? {} : { mapping: structuredClone(input2.mapping) }
    } },
    diff: [{ path: "/WorkflowBundle", after: json4(definition) }]
  });
}
function rebuildListWorkflowBundleCreate(prepared) {
  validateListWorkflowBundle(prepared.definition, prepared.target, prepared.fields, prepared.resources);
  const bound = fields(prepared.fields, prepared.target.listId);
  return prepareListWorkflowBundle({
    target: prepared.target,
    fields: prepared.fields,
    resources: prepared.resources,
    ...prepared.creation,
    ...prepared.creation?.definitionJson ? {} : { nodeIds: prepared.definition.Workflow.definitionJson.childshapes.map(function(node2) {
      return node2.id;
    }) },
    triggers: prepared.definition.Triggers.map(function(value) {
      return triggerSpec(value, bound);
    })
  }, "restore");
}
function prepareListWorkflowBundleUpdate(t, baseline, values3, resources3, triggerId, title) {
  validateListWorkflowBundle(baseline, t, values3, resources3);
  const definition = structuredClone(baseline), index2 = definition.Triggers.findIndex(function(v) {
    return v.ID === triggerId;
  });
  requireValue(index2 >= 0 && baseline.Triggers[index2].Title !== title, "BundleTriggerUpdateUnresolved", "triggerId/title");
  text(title, "title");
  definition.Triggers[index2].Title = title;
  validateListWorkflowBundle(definition, t, values3, resources3);
  return deepFreeze({
    kind: "ListWorkflowBundleCandidate",
    operation: "Update",
    target: structuredClone(t),
    definition,
    baseline: structuredClone(baseline),
    fields: structuredClone(values3),
    resources: structuredClone(resources3),
    diff: [{ path: "/Triggers/" + index2 + "/Title", before: baseline.Triggers[index2].Title, after: title }]
  });
}

// dist/core/domains/list/workflow-execution.js
var LIST_WORKFLOW_STORE_PATHS = LIST_WORKFLOW_RESOURCE_PATHS;
function listWorkflowLogicalTarget(target6) {
  const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...logical } = target6;
  return logical;
}
function checkListWorkflowExecutionTarget(target6, operation) {
  exact(target6, ["kind", "workspaceId", "appId", "applicationId", "listId", "objectId", "listType", "workflowId", "key"], [], "target");
  requireValue(target6.kind === "ListWorkflow" && ["Create", "Update"].includes(operation) && [1, 16].includes(target6.listType), "BundleStoreOperationOutsideScope", "target");
  text(target6.workspaceId, "workspaceId");
  text(target6.key, "key");
  for (const id10 of [target6.applicationId, target6.listId, target6.objectId, target6.workflowId])
    int64(id10);
  requireValue(Number.isInteger(target6.appId) && target6.appId > 0 && target6.appId <= 999, "BundleStoreTargetMismatch", "appId");
}
function checkedListWorkflowExecutionInput(input2) {
  assertJson(input2);
  exact(input2, [
    "objectKind",
    "operation",
    "target",
    "parentApp",
    "definition",
    "preparation",
    "publication",
    "resourceRelease",
    "nativeFactsHash",
    "allowedScopes",
    "resources",
    "changedPaths",
    "references"
  ], [], "bundleInput");
  requireValue(input2.objectKind === "ListWorkflowBundle", "BundleStoreOperationOutsideScope", "objectKind");
  checkListWorkflowExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  requireValue(input2.operation === "Create" ? input2.preparation.kind === "Create" : ["LayoutRepair", "TriggerTitleUpdate", "DefinitionEdit"].includes(input2.preparation.kind), "BundleStorePreparationModeMismatch", "preparation");
  requireValue(input2.parentApp.category === "Info" && input2.parentApp.applicationId === input2.target.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId, "BundleStoreParentMismatch", "parentApp");
  assertResourceReleaseIdentity(input2.resourceRelease);
  requireFixedResources(input2.resources, LIST_WORKFLOW_STORE_PATHS.map(function(path) {
    return [path, path.startsWith("schemas/") ? "Schema" : "Sample"];
  }));
  requireValue(input2.references.length === 0, "BundleStoreResourceSetMismatch", "references");
  requireValue(Array.isArray(input2.allowedScopes) && new Set(input2.allowedScopes).size === input2.allowedScopes.length && input2.allowedScopes.every(function(s) {
    return typeof s === "string" && s.trim().length > 0;
  }), "BundleStoreScopeMismatch", "allowedScopes");
  return deepFreeze(structuredClone(input2));
}

// dist/core/candidate.js
function checkUnchanged(prior, next, paths2, path = "") {
  if (prior === next || prior !== void 0 && next !== void 0 && canonicalJson(prior) === canonicalJson(next))
    return;
  if (paths2.some(function(allowed2) {
    return path === allowed2 || path.startsWith(allowed2 + "/");
  }))
    return;
  requireValue(prior && next && typeof prior === "object" && typeof next === "object" && Array.isArray(prior) === Array.isArray(next), "ChangeOutsideScope", path);
  for (const key2 of /* @__PURE__ */ new Set([...Object.keys(prior), ...Object.keys(next)])) {
    const escaped = key2.replace(/~/g, "~0").replace(/\//g, "~1");
    checkUnchanged(prior[key2], next[key2], paths2, "".concat(path, "/").concat(escaped));
  }
}
function candidate(input2) {
  object(input2, "input");
  if (input2.objectKind === "ComponentPermissions")
    return deepFreeze({ kind: "Candidate", input: checkedComponentPermissionExecutionInput(input2) });
  if (input2.objectKind === "AIAgent" || input2.objectKind === "Copilot")
    return deepFreeze({ kind: "Candidate", input: input2.definition.kind === "NativeAkAgentSaveCandidate" ? checkedAkAgentNativeSaveInput(input2) : checkedAkAgentExecutionInput(input2) });
  if (input2.objectKind === "Dashboard")
    return deepFreeze({ kind: "Candidate", input: checkedDashboardExecutionInput(input2) });
  if (input2.objectKind === "DataReport")
    return deepFreeze({ kind: "Candidate", input: checkedDataReportExecutionInput(input2) });
  if (input2.objectKind === "FormReport")
    return deepFreeze({ kind: "Candidate", input: checkedFormReportExecutionInput(input2) });
  if (input2.objectKind === "ListWorkflowBundle")
    return deepFreeze({ kind: "Candidate", input: checkedListWorkflowExecutionInput(input2) });
  if (input2.objectKind === "Workflow")
    return deepFreeze({ kind: "Candidate", input: checkedWorkflowExecutionInput(input2) });
  if (input2.objectKind === "AppRoot" || input2.objectKind === "AppResource")
    return deepFreeze({ kind: "Candidate", input: checkedAppExecutionInput(input2) });
  exact(input2, ["objectKind", "operation", "target", "definition", "changedPaths", "references", "resources"], ["baseline"], "input");
  requireValue(["DocumentLibrary", "BasicList", "View", "Form", "ListInfo", "Fields", "FormDisplay", "Notification", "PublicForm"].includes(input2.objectKind), "UnsupportedObjectKind", "objectKind");
  requireValue(["Create", "Update"].includes(input2.operation), "OperationOutsideScope", "operation");
  exact(input2.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
  for (const key2 of ["applicationId", "listId", "objectId"])
    int64(input2.target[key2], "target.".concat(key2));
  requireValue(input2.target.listType === 1 || input2.target.listType === 16, "UnsupportedListType", "target.listType");
  assertJson(input2.definition, "definition");
  const definition = object(input2.definition, "definition");
  if (input2.objectKind === "BasicList") {
    exact(definition, ["ListID", "Type", "Title", "Description"], ["Fields"], "BasicList");
    requireValue(input2.operation === "Create" && input2.target.listType === 1 && definition.Type === 1 && definition.ListID === input2.target.listId && input2.target.objectId === input2.target.listId && typeof definition.Title === "string" && definition.Title.trim().length > 0 && typeof definition.Description === "string", "InvalidBasicList", "definition");
    if (definition.Fields !== void 0) {
      requireValue(Array.isArray(definition.Fields) && definition.Fields.length === 1, "BasicListTitleFieldRequired", "Fields");
      const field3 = object(definition.Fields[0], "Title");
      int64(field3.FieldID, "Title/FieldID");
      requireValue(field3.ListID === input2.target.listId && field3.FieldID !== input2.target.listId && field3.FieldName === "Title" && field3.InternalName === "Title" && typeof field3.DisplayName === "string" && field3.DisplayName.trim().length > 0 && field3.Type === "input" && field3.FieldType === "Text" && field3.FieldIndex === 1 && field3.IsSystem === true && field3.Status === 1 && field3.IsUnique === false && field3.IsFilter === true && field3.Rules !== null && typeof field3.Rules === "object" && !Array.isArray(field3.Rules) && field3.DefaultValue === "", "InvalidBasicListTitleField", "Fields/0");
    }
  }
  if (input2.objectKind === "DocumentLibrary") {
    requireValue(input2.target.listType === 16 && definition.Type === 16 && definition.ListID === input2.target.listId && input2.target.objectId === input2.target.listId && typeof definition.Title === "string" && definition.Title.trim().length > 0 && (typeof definition.Description === "string" || input2.operation === "Update" && definition.Description === null), "InvalidDocumentLibrary", "definition");
    if (input2.operation === "Create")
      exact(definition, ["ListID", "Type", "Title", "Description"], [], "DocumentLibrary");
    else
      requireValue(Array.isArray(input2.changedPaths) && input2.changedPaths.every(function(p) {
        return ["/Title", "/Description", "/IsVerRecord", "/HasComment", "/IsItemPerm", "/LayoutView"].includes(p);
      }), "DocumentMetadataOutsideScope", "changedPaths");
  }
  if (input2.objectKind === "Notification" || input2.objectKind === "PublicForm")
    requireValue((input2.objectKind === "Notification" || input2.target.listType === 1) && int64(definition.ID) === input2.target.objectId && int64(definition.ListID) === input2.target.listId, "IdentityMismatch", input2.objectKind);
  if (input2.objectKind === "Notification" && input2.target.listType === 16)
    requireValue(Array.isArray(input2.resources) && input2.resources.some(function(r) {
      return r.relativePath === DOCUMENT_SAMPLE_PATH;
    }), "DocumentNativeFieldContextRequired", "resources");
  if (input2.objectKind === "View" || input2.objectKind === "Form") {
    requireValue(int64(definition.LayoutID) === input2.target.objectId, "IdentityMismatch", "LayoutID");
    requireValue(Number.isInteger(definition.Type) && typeof definition.Title === "string" && Object.hasOwn(definition, "LayoutView") && typeof definition.IsDefault === "boolean" && typeof definition.IsItemPerm === "boolean", "InvalidDefinitionShape", "View");
  }
  if (input2.objectKind === "ListInfo" || input2.objectKind === "FormDisplay") {
    requireValue(int64(definition.ListID) === input2.target.listId && input2.target.objectId === input2.target.listId, "IdentityMismatch", "ListID");
    requireValue(definition.Type === input2.target.listType, "IdentityMismatch", "Type");
    if (input2.objectKind === "FormDisplay" && !Object.hasOwn(definition, "Title"))
      exact(definition, ["ListID", "Type", "LayoutView"], [], "FormDisplay");
    else
      requireValue(typeof definition.Title === "string" && typeof definition.Description === "string" && Number.isInteger(definition.Status) && Number.isInteger(definition.Flags), "InvalidDefinitionShape", "ListInfo");
  }
  requireValue(Array.isArray(input2.changedPaths), "InvalidPaths", "changedPaths");
  for (const path of input2.changedPaths)
    requireValue(typeof path === "string" && /^\/(?:[^~/]|~[01])+(?:\/(?:[^~/]|~[01])+)*$/.test(path), "InvalidPath", "changedPaths");
  if (input2.operation === "Update") {
    assertJson(input2.baseline, "baseline");
    const prior = object(input2.baseline, "baseline");
    const idKey = input2.objectKind === "Notification" || input2.objectKind === "PublicForm" ? "ID" : input2.objectKind === "View" || input2.objectKind === "Form" ? "LayoutID" : "ListID";
    requireValue(prior[idKey] === definition[idKey], "IdentityMismatch", "baseline.".concat(idKey));
    checkUnchanged(input2.baseline, input2.definition, input2.changedPaths);
  } else
    requireValue(input2.baseline === void 0, "UnexpectedBaseline", "baseline");
  if (input2.objectKind === "FormDisplay") {
    requireValue(input2.operation === "Update" && input2.changedPaths.every(function(p) {
      return p === "/LayoutView" || p.startsWith("/LayoutView/");
    }), "OperationOutsideScope", "FormDisplay");
  }
  if (input2.objectKind === "Fields") {
    requireValue(input2.operation === "Create", "FieldsAddOnly", "operation");
    exact(definition, ["Upserts"], [], "definition");
    requireValue(Array.isArray(definition.Upserts) && definition.Upserts.length > 0, "InvalidFields", "Upserts");
    const ids = /* @__PURE__ */ new Set();
    const names3 = /* @__PURE__ */ new Set();
    for (const value of definition.Upserts) {
      const field3 = object(value, "Upserts");
      const id10 = int64(field3.FieldID);
      const name = text(field3.FieldName, "FieldName");
      requireValue(!ids.has(id10) && !names3.has(name) && field3.IsSystem === false, "InvalidFieldIdentity", "Upserts");
      for (const key2 of ["Type", "DisplayName", "FieldType", "InternalName"])
        text(field3[key2], key2);
      requireValue(Number.isInteger(field3.FieldIndex) && Number.isInteger(field3.Status) && typeof field3.IsFilter === "boolean" && typeof field3.IsUnique === "boolean" && Object.hasOwn(field3, "Rules"), "InvalidDefinitionShape", "Field");
      ids.add(id10);
      names3.add(name);
    }
  }
  requireValue(Array.isArray(input2.references) && Array.isArray(input2.resources), "InvalidArray", "input");
  for (const ref of input2.references) {
    exact(ref, ["id", "kind", "ownerId"], [], "references");
    int64(ref.id);
    int64(ref.ownerId);
    requireValue(["Field", "Form", "View", "Principal"].includes(ref.kind), "InvalidReference", "kind");
    requireValue(ref.kind === "Principal" || ref.ownerId === input2.target.listId, "ReferenceOwnerMismatch", "ownerId");
  }
  validateResourceContents(input2.resources);
  return deepFreeze({ kind: "Candidate", input: structuredClone(input2) });
}

// dist/core/domains/list/list-defaults.js
function validateListDefaultOptions(type2, _options) {
  if (type2 !== 1 && type2 !== 16)
    throw new ProtocolError("ListTypeUnsupported", "Unsupported Data List Type '".concat(type2, "'. (Parameter 'type')"));
}
function positiveNativeLong(value) {
  const match = /^[\u0009-\u000d ]*([+-]?[0-9]+)[\u0009-\u000d ]*\0*$/.exec(value);
  if (!match)
    return false;
  const parsed = BigInt(match[1]);
  return parsed > 0n && parsed <= 9223372036854775807n;
}
function prepareListDefaultFields(type2, options, libraryFields) {
  validateListDefaultOptions(type2);
  const label = typeof options.titleFieldDisplayName === "string" && options.titleFieldDisplayName.trim() ? options.titleFieldDisplayName.trim() : "Title";
  let placeholder = typeof options.titleFieldPlaceholder === "string" && options.titleFieldPlaceholder.trim() ? options.titleFieldPlaceholder.trim() : void 0;
  if (placeholder === void 0 && label !== "Title")
    placeholder = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/.test(label) ? "请输入".concat(label) : "Please input ".concat(label);
  if (type2 === 16) {
    if (!Array.isArray(libraryFields) || !libraryFields.length)
      throw new ProtocolError("ListDefaultFieldsInvalid", "Document library default fields sample cannot be empty.");
    const fields3 = structuredClone(libraryFields), allocationIndexes = [], titleUpdates = [];
    fields3.forEach(function(field4, index2) {
      field4.Rules ??= {};
      field4.FieldIndex ??= 0;
      field4.IsFilter ??= false;
      field4.IsSystem ??= false;
      field4.IsUnique ??= false;
      field4.Status ??= 0;
      if (field4.DefaultValue == null)
        delete field4.DefaultValue;
      if (positiveNativeLong(field4.FieldID))
        allocationIndexes.push(index2);
      if (field4.InternalName === "Title")
        titleUpdates.push({
          index: index2,
          ...options.titleFieldDisplayName?.trim() ? { displayName: label } : {},
          ...placeholder === void 0 ? {} : { placeholder },
          ...options.titleFieldRequired === void 0 ? {} : { required: options.titleFieldRequired }
        });
    });
    return { fields: fields3, allocationIndexes, titleUpdates };
  }
  const field3 = function(Type, DisplayName, FieldID, FieldName, FieldType, Status, Rules, DefaultValue) {
    return { Type, DisplayName, FieldID, FieldName, FieldType, FieldIndex: FieldName === "Title" ? 1 : 0, InternalName: FieldName, IsFilter: true, IsSystem: true, IsUnique: false, Status, Rules, ...DefaultValue === void 0 ? {} : { DefaultValue } };
  };
  const readonly = { displayLabel: true, readonly: true }, date3 = { ...readonly, showtime: true, dateformat: "0" };
  const fields2 = [
    field3("input", "Id", "-1", "ListDataID", "Bigint", 2, { ...readonly }),
    field3("input", label, "", "Title", "Text", 1, { ...placeholder === void 0 ? {} : { placeholder }, ...options.titleFieldRequired === void 0 ? {} : { required: options.titleFieldRequired } }, ""),
    field3("identity-picker", "Created By", "-2", "CreatedBy", "Bigint", 2, { ...readonly }),
    field3("identity-picker", "Modified By", "-3", "ModifiedBy", "Bigint", 2, { ...readonly }),
    field3("datepicker", "Created Time", "-4", "Created", "Datetime", 2, { ...date3 }),
    field3("datepicker", "Modified Time", "-5", "Modified", "Datetime", 2, { ...date3 })
  ];
  return { fields: fields2, allocationIndexes: [1], titleUpdates: [] };
}
function finalizeListDefaultField(plan, index2, generatedId) {
  const field3 = structuredClone(plan.fields[index2]);
  if (plan.allocationIndexes.includes(index2)) {
    if (!generatedId)
      throw new ProtocolError("ListDefaultIdentityMissing", "FieldID");
    field3.FieldID = generatedId;
  }
  const update2 = plan.titleUpdates.find(function(update3) {
    return update3.index === index2;
  });
  if (update2) {
    field3.Rules ??= {};
    if (typeof field3.Rules !== "object" || Array.isArray(field3.Rules))
      throw new ProtocolError("InvalidOperationException", "The node must be of type 'JsonObject'.");
    if (update2.displayName !== void 0)
      field3.DisplayName = update2.displayName;
    if (update2.required !== void 0)
      field3.Rules.required = update2.required;
    if (update2.placeholder !== void 0)
      field3.Rules.placeholder = update2.placeholder;
  }
  return field3;
}
function createListDefaultFields(type2, options, generatedIds, resources3) {
  const sample2 = type2 === 16 ? JSON.parse(requireFixedResource(resources3, "samples/datalist/listinfo/library-list-system-fields.json", "Sample").content) : void 0;
  const plan = prepareListDefaultFields(type2, options, sample2);
  if (type2 !== 16 && !generatedIds[0])
    throw new ProtocolError("ListDefaultIdentityMissing", "Title.FieldID");
  let allocated = 0;
  return plan.fields.map(function(_, index2) {
    return finalizeListDefaultField(plan, index2, plan.allocationIndexes.includes(index2) ? generatedIds[allocated++] : void 0);
  });
}
function createListDefaultInfo(listId, formId, title, description, type2) {
  validateListDefaultOptions(type2);
  return { ListID: listId, Title: title, Description: description, Status: 1, Flags: 1, Type: type2, LayoutView: { add: formId, edit: formId, view: formId, opentype: { view: "slide" }, modalsize: { view: 2, add: 2, edit: 2 } }, IsVerRecord: false, HasComment: false, IsItemPerm: true };
}

// dist/core/domains/list/basic-list.js
function prepareBasicList(target6, title, description, resources3, titleFieldId, titleOptions = {}) {
  const definition = { ListID: target6.listId, Type: 1, Title: title, Description: description };
  if (titleFieldId !== void 0) {
    int64(titleFieldId, "titleFieldId");
    requireValue(titleFieldId !== target6.listId, "DuplicateListIdentity", "titleFieldId");
    definition.Fields = createListDefaultFields(1, titleOptions, [titleFieldId], []).filter(function(field3) {
      return field3.FieldName === "Title";
    }).map(function(field3) {
      return { ...field3, FieldID: int64(field3.FieldID), ListID: target6.listId };
    });
  }
  return candidate({
    objectKind: "BasicList",
    operation: "Create",
    target: target6,
    definition,
    resources: resources3,
    changedPaths: ["/Title", "/Description", ...definition.Fields ? ["/Fields"] : []],
    references: []
  });
}

// dist/core/domains/list/view-column.js
function buildViewColumn(field3, show, order, mobile) {
  return {
    DisplayName: field3.displayName,
    FieldName: field3.fieldName,
    FieldID: field3.fieldId,
    Type: field3.type,
    Show: show,
    Order: order,
    Mobile: mobile,
    Rules: structuredClone(field3.rules ?? {})
  };
}

// dist/core/domains/list/native-filter-json.js
var nativeFilterJsonOptions = Object.freeze({
  propertyNamingPolicy: "camel-case",
  propertyNameCaseInsensitive: true,
  numberHandling: 1,
  defaultIgnoreCondition: "when-writing-null",
  encoder: "unsafe-relaxed",
  maxDepth: 0,
  unmappedMemberHandling: "disallow"
});
var namespace = "Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.";
var text3 = { kind: "string", nullable: true };
var nullableJson = { kind: "json-element", nullable: true };
var list = function(element14) {
  return { kind: "array", element: element14, collection: "System.Collections.Generic.List`1" };
};
var inputMembers = [];
var nativeFilterInputJsonType = { kind: "object", name: namespace + "FilterInput", members: inputMembers };
inputMembers.push({ name: "FieldName", type: text3 }, { name: "Operator", type: text3 }, { name: "Value", type: nullableJson }, { name: "FormulaRef", type: text3 }, { name: "Pre", type: text3, defaultValue: "and" }, { name: "Conditions", type: list(nativeFilterInputJsonType) });
Object.freeze(inputMembers);
Object.freeze(nativeFilterInputJsonType);
var nativeFilterMatchJsonType = { kind: "object", name: namespace + "FilterMatch", members: [
  { name: "Key", type: text3 },
  { name: "Left", type: text3 },
  { name: "Op", type: text3 },
  { name: "Right", type: { kind: "json-element" }, defaultValue: new NativeJsonElement(), ignore: "default" },
  { name: "GroupKey", type: text3 },
  { name: "Index", type: { kind: "int32", nullable: true } },
  { name: "Pre", type: text3 }
] };
var nativeFilterChangeJsonType = { kind: "object", name: namespace + "FilterChange", members: [
  { name: "Match", type: nativeFilterMatchJsonType, defaultValue: { Key: null, Left: null, Op: null, Right: new NativeJsonElement(), GroupKey: null, Index: null, Pre: null } },
  { name: "Set", type: nullableJson },
  { name: "All", type: { kind: "boolean" } },
  { name: "Index", type: { kind: "int32", nullable: true } },
  { name: "GroupKey", type: text3 }
] };
var nativeFilterPlanJsonType = { kind: "object", name: namespace + "FilterPlan", members: [
  { name: "Operation", type: text3, defaultValue: "replace" },
  { name: "Conditions", type: list(nativeFilterInputJsonType), defaultValue: [] },
  { name: "Changes", type: list(nativeFilterChangeJsonType), defaultValue: [] },
  { name: "Unresolved", type: list(text3), defaultValue: [] }
] };
var nodeMembers = [];
var nativeFilterNodeJsonType = { kind: "object", name: namespace + "FilterNode", members: nodeMembers, extensionData: "Extra" };
nodeMembers.push({ name: "Key", type: text3 }, { name: "Pre", type: text3 }, { name: "Left", type: text3 }, { name: "Op", type: text3 }, { name: "Right", type: nullableJson, ignore: "never" }, { name: "ShowCus", type: { kind: "boolean", nullable: true } }, { name: "Conditions", type: list(nativeFilterNodeJsonType) });
Object.freeze(nodeMembers);
Object.freeze(nativeFilterNodeJsonType);
var nativeFilterDtoTypes = Object.freeze({
  FilterPlan: nativeFilterPlanJsonType,
  FilterInput: nativeFilterInputJsonType,
  FilterMatch: nativeFilterMatchJsonType,
  FilterChange: nativeFilterChangeJsonType,
  FilterNode: nativeFilterNodeJsonType
});
var nativeFilterNodeListJsonType = list(nativeFilterNodeJsonType);
function readNativeFilterNodesJson(text36) {
  return deserializeNativeJson(text36, nativeFilterNodeListJsonType, nativeFilterJsonOptions);
}
function writeNativeFilterNodesJson(nodes2) {
  return serializeNativeJson([...nodes2], nativeFilterNodeListJsonType, nativeFilterJsonOptions);
}
function normalizeNativeFilterCurrentElement(source2, fixedKeys = [], newGuidString, codec, tryParseGuid) {
  const nodes2 = source2.valueKind === "Null" ? [] : codec === void 0 ? readNativeFilterNodesJson(source2.getRawText()) : codec.ReadNodes(source2.getRawText());
  if (nodes2 === null)
    throw new FilterSourceError("NativeFilterArgument", "filter", "Existing filter must be an array or null.");
  const keys = /* @__PURE__ */ new Set(), allocatedKeys = [];
  function check(node2) {
    if (node2 === null)
      throw new FilterSourceError("NullFilterNode", "filter", "A filter node cannot be null.");
    if (node2.Key === null || node2.Key === "") {
      const key3 = newGuidString?.() ?? fixedKeys[allocatedKeys.length];
      requireValue(typeof key3 === "string", "FixedKeysExhausted", "fixedKeys");
      node2.Key = key3;
      allocatedKeys.push(key3);
    }
    const key2 = tryParseGuid === void 0 ? parseNativeGuid(node2.Key) : tryParseGuid(node2.Key);
    if (key2 === null)
      throw new FilterSourceError("InvalidFilterKey", "filter.key", "Existing Filter keys must be unique UUIDs.");
    if (keys.has(key2))
      throw new FilterSourceError("DuplicateFilterKey", "filter.key", "Existing Filter keys must be unique UUIDs.");
    keys.add(key2);
  }
  for (const node2 of nodes2) {
    check(node2);
    for (const child2 of node2.Conditions ?? [])
      check(child2);
  }
  return { nodes: nodes2, json: codec?.WriteNodes(nodes2) ?? writeNativeFilterNodesJson(nodes2), allocatedKeys };
}

// dist/core/domains/list/native-filter-date.js
var pointerParts = function(pointer2) {
  return pointer2.slice(1).split("/").map(function(part2) {
    return part2.replaceAll("~1", "/").replaceAll("~0", "~");
  });
};
function resolveElement(root, parts2) {
  let value = root;
  for (const part2 of parts2)
    value = value?.valueKind === "Array" ? [...value.enumerateArray()][Number(part2)] : value?.valueKind === "Object" ? value.tryGetProperty(part2) : void 0;
  return value;
}
function rawFilterRights(layout2, parts2) {
  const rights = /* @__PURE__ */ new Map();
  const visit = function(nodes2) {
    for (const node2 of nodes2.enumerateArray()) {
      const conditions = node2.tryGetProperty("conditions");
      if (conditions?.valueKind === "Array")
        visit(conditions);
      const key2 = node2.tryGetProperty("key"), right = node2.tryGetProperty("right");
      if (key2?.valueKind === "String" && (right?.valueKind === "Number" || right?.valueKind === "String"))
        rights.set(key2.getString(), right.clone());
    }
  };
  const filter2 = resolveElement(layout2, parts2);
  if (filter2?.valueKind === "Array")
    visit(filter2);
  return rights;
}
function normalizeNativeViewFilterCurrent(layoutText, pointer2 = "/filter", fixedKeys = []) {
  const document = new NativeJsonDocument(layoutText);
  try {
    return normalizeNativeFilterCurrentElement(resolveElement(document.rootElement, pointerParts(pointer2)) ?? new NativeJsonElement("null"), fixedKeys);
  } finally {
    document.dispose();
  }
}
function retainedRight(rights, node2) {
  const prior = typeof node2.key === "string" ? rights.get(node2.key) : void 0;
  if (!prior || typeof node2.right !== "number" && typeof node2.right !== "string")
    return void 0;
  const current = new NativeJsonDocument(canonicalJson(node2.right));
  try {
    return nativeJsonNodeDeepEquals(prior, current.rootElement) ? prior : void 0;
  } finally {
    current.dispose();
  }
}
function withNativeFilterDateSource(environment, layoutText, pointer2 = "/filter") {
  if (!environment)
    return void 0;
  const document = new NativeJsonDocument(layoutText);
  try {
    const rights = rawFilterRights(document.rootElement, pointerParts(pointer2));
    return { ...environment, resolveRawRight: function(node2) {
      const retained = retainedRight(rights, node2);
      return retained?.valueKind === "String" ? retained.getString() : retained?.getRawText();
    } };
  } finally {
    document.dispose();
  }
}
function encodeNativeViewFilterDateRights(layoutText, nextLayout, pointer2 = "/filter", rightReplacements = /* @__PURE__ */ new Set(), normalizedCurrentJson) {
  const document = new NativeJsonDocument(layoutText), nextDocument = new NativeJsonDocument(canonicalJson(nextLayout)), normalizedDocument = normalizedCurrentJson === void 0 ? void 0 : new NativeJsonDocument(normalizedCurrentJson);
  try {
    const parts2 = pointerParts(pointer2), rights = rawFilterRights(document.rootElement, parts2);
    const priorNodes = /* @__PURE__ */ new Map();
    const retainNodes = function(nodes2) {
      for (const node2 of nodes2.enumerateArray()) {
        const key2 = node2.tryGetProperty("key");
        if (key2?.valueKind === "String")
          priorNodes.set(key2.getString(), node2);
        const children3 = node2.tryGetProperty("conditions");
        if (children3?.valueKind === "Array")
          retainNodes(children3);
      }
    };
    if (normalizedDocument)
      retainNodes(normalizedDocument.rootElement);
    const nextFilter = resolveElement(nextDocument.rootElement, parts2);
    const encodeNode = function(element14) {
      const result2 = nativeNodeObject(cloneNativeJsonNode(element14));
      const key2 = element14.tryGetProperty("key"), right = element14.tryGetProperty("right");
      const priorNode = key2?.valueKind === "String" ? priorNodes.get(key2.getString()) : void 0;
      if (priorNode)
        for (const property2 of priorNode.enumerateObject()) {
          if (["key", "pre", "left", "op", "right", "showCus", "conditions"].includes(property2.name))
            continue;
          result2.set(property2.name, property2.value.clone());
        }
      const prior = key2?.valueKind === "String" && !rightReplacements.has(key2.getString()) ? priorNode?.tryGetProperty("right") ?? rights.get(key2.getString()) : void 0;
      if (prior && right?.valueKind === "Number" && nativeJsonNodeDeepEquals(prior, right))
        result2.set("right", prior.clone());
      else if (prior && right && priorNode && prior.valueKind === right.valueKind && prior.valueKind !== "Number" && (prior.valueKind !== "String" || prior.getString() === right.getString()))
        result2.set("right", prior.clone());
      const children3 = element14.tryGetProperty("conditions");
      if (children3?.valueKind === "Array")
        result2.set("conditions", [...children3.enumerateArray()].map(encodeNode));
      return result2;
    };
    const replacement = [...nextFilter.enumerateArray()].map(encodeNode);
    const replace = function(node2, depth) {
      if (depth === parts2.length)
        return replacement;
      const key2 = parts2[depth];
      if (Array.isArray(node2) || node2 instanceof NativeJsonElement && node2.valueKind === "Array") {
        const values4 = Array.isArray(node2) ? node2.map(cloneNativeJsonNode) : [...node2.enumerateArray()].map(cloneNativeJsonNode);
        values4[Number(key2)] = replace(values4[Number(key2)] ?? null, depth + 1);
        return values4;
      }
      const values3 = nativeNodeObject(cloneNativeJsonNode(node2)) ?? /* @__PURE__ */ new Map();
      values3.set(key2, replace(values3.get(key2) ?? null, depth + 1));
      return values3;
    };
    return writeNativeJsonNode(replace(document.rootElement, 0));
  } finally {
    document.dispose();
    nextDocument.dispose();
    normalizedDocument?.dispose();
  }
}

// dist/contracts/json-pointer.js
var isObject2 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var own = function(value, key2) {
  return Object.hasOwn(value, key2) ? value[key2] : void 0;
};
function readJsonPointer(root, pointer2) {
  requireValue(pointer2.startsWith("/") && !/~(?![01])/.test(pointer2), "InvalidJsonPointer", pointer2);
  let value = root;
  for (const token of pointer2.slice(1).split("/")) {
    const key2 = token.replace(/~1/g, "/").replace(/~0/g, "~");
    if (isObject2(value))
      value = own(value, key2);
    else if (Array.isArray(value) && /^(0|[1-9]\d*)$/.test(key2))
      value = value[Number(key2)];
    else
      return void 0;
  }
  return value;
}
function resolveJsonProperty(definition, pointer2, label = "JSON property", errorCode = "InvalidJsonPointer") {
  assertJson(definition);
  const fail7 = function(message) {
    throw new ProtocolError(errorCode, message);
  };
  if (!pointer2.startsWith("/") || pointer2.slice(1).split("/").some(function(segment) {
    return !segment;
  }))
    fail7("'".concat(pointer2, "' is not a valid non-root JSON Pointer. (Parameter 'pointer')"));
  if (/~(?![01])/.test(pointer2))
    fail7("Invalid JSON Pointer escape.");
  const root = structuredClone(definition);
  const segments = pointer2.slice(1).split("/").map(function(segment) {
    return segment.replace(/~1/g, "/").replace(/~0/g, "~");
  });
  const ancestors = [];
  let current = root;
  for (let index2 = 0; index2 < segments.length; index2++) {
    if (isObject2(current))
      ancestors.push(current);
    if (index2 === segments.length - 1)
      break;
    const key2 = segments[index2];
    if (isObject2(current)) {
      if (own(current, key2) == null)
        Object.defineProperty(current, key2, { value: {}, enumerable: true, writable: true, configurable: true });
      current = own(current, key2);
    } else if (Array.isArray(current) && /^\s*[+-]?\d+\s*$/.test(key2)) {
      const position = Number(key2);
      if (position < 0 || position > 2147483647 || position >= current.length)
        fail7("The ".concat(label, " parent path does not exist."));
      current = current[position];
    } else
      fail7("The ".concat(label, " parent path does not exist."));
  }
  if (!isObject2(current))
    return fail7("A ".concat(label, " must be an object property."));
  const property2 = segments.at(-1);
  return { root, parent: current, property: property2, ancestors, current: own(current, property2) ?? [] };
}

// dist/core/domains/list/layout-contract.js
var obj = function(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
};
var str3 = function(v) {
  return typeof v === "string" && v.trim().length > 0;
};
var integer4 = function(v) {
  return Number.isInteger(v) && Number(v) >= -2147483648 && Number(v) <= 2147483647;
};
var LAYOUT_CONTRACTS = {
  0: { ...NATIVE_LAYOUT_SOURCES[0], view: ["layout", "sort", "query", "filter", "rowColor"], ext: ["Url"], requiredView: ["layout"], requiredExt: ["Url"] },
  999: { ...NATIVE_LAYOUT_SOURCES[999], view: ["layout", "sort", "query", "filter", "rowColor"], ext: ["Url", "TitleField", "CoverField"], requiredView: [], requiredExt: ["Url"] },
  104: { ...NATIVE_LAYOUT_SOURCES[104], view: ["layout", "sort", "query", "filter", "rowColor"], ext: ["Url", "TitleField", "CoverField", "CategoryField", "IncludeUncategorized"], requiredView: [], requiredExt: ["Url", "TitleField", "CategoryField"] },
  100: { ...NATIVE_LAYOUT_SOURCES[100], view: ["Scope", "Columns", "DefaultColor", "ColorClass", "Hidden", "ColorClassSetting", "ExternalSetting", "query", "Filter", "Workcalendar", "Attr_IsViewDetail"], ext: ["Url"], requiredView: ["Scope", "Columns"], requiredExt: ["Url"] },
  102: { ...NATIVE_LAYOUT_SOURCES[102], view: ["Scope", "Columns", "DefaultColor", "ColorClass", "ColorClassSetting", "query", "Filter"], ext: ["Url"], requiredView: ["Scope", "Columns"], requiredExt: ["Url"] },
  998: { ...NATIVE_LAYOUT_SOURCES[998], view: ["Columns", "Records", "TitleField", "ImageField", "ImageSetting", "SummaryField", "SummaryLength", "OtherField", "OtherFieldSplit", "Sort", "query", "Filter", "rowColor"], ext: ["Url"], requiredView: ["Columns", "Records", "TitleField"], requiredExt: ["Url"] },
  105: { ...NATIVE_LAYOUT_SOURCES[105], view: ["TaskNameField", "StartDateField", "EndDateField", "GroupByField", "Scope", "Sort", "query", "Filter", "rowColor"], ext: ["Url"], requiredView: ["Scope", "TaskNameField", "StartDateField", "EndDateField"], requiredExt: ["Url"] }
};
function supportedLayoutTypes(listType) {
  return nativeLayoutTypes(listType);
}
function layoutResources(type2) {
  return nativeLayoutResources(type2);
}
function validateLayoutDefinition(layout2, listType) {
  const fail7 = function(message) {
    throw new ProtocolError("InvalidLayoutDefinition", message);
  };
  if (!str3(layout2.LayoutID))
    fail7("layouts[].LayoutID is required.");
  if (!obj(layout2.LayoutView))
    fail7("layouts[].LayoutView must be a JSON object.");
  const view3 = layout2.LayoutView;
  if (listType === 128) {
    if (layout2.Type !== 0)
      fail7("PortalUser requires a native Type 0 view.");
    return;
  }
  if (!obj(layout2.Ext1) || !str3(layout2.Ext1.Url))
    fail7("layouts[].Ext1.Url is required.");
  if (layout2.IsDefault && layout2.IsItemPerm)
    fail7("The default layout must be available to all users: IsDefault=true requires IsItemPerm=false.");
  const read2 = layout2.Read ?? [];
  if (!Array.isArray(read2))
    fail7("layouts[].Read must be an array.");
  if (!layout2.IsItemPerm && read2.length)
    fail7("layouts[].Read must be empty when IsItemPerm is false.");
  for (const p of read2)
    if (!obj(p) || !str3(p.ID) || !integer4(p.Type) || p.Type < 1 || p.Type > 3)
      fail7("layouts[].Read entries require ID and numeric Type 1 (user), 2 (organization), or 3 (user group).");
  if (!supportedLayoutTypes(listType).includes(layout2.Type))
    fail7("Layout Type '".concat(layout2.Type, "' is not supported by Data List Type '").concat(listType, "'."));
  const required3 = layout2.Type === 100 || layout2.Type === 102 ? ["Columns", "Scope"] : layout2.Type === 998 ? ["Columns"] : layout2.Type === 105 ? ["Scope"] : [];
  for (const p of required3)
    if (view3[p] === void 0 || view3[p] === null)
      fail7("layouts[].LayoutView.".concat(p, " is required for Type '").concat(layout2.Type, "'."));
}
function validateAllLayouts(layouts, listType, requireExactlyOneDefault = true) {
  if (!layouts.length)
    throw new ProtocolError("InvalidLayoutDefinition", "A Data List must contain at least one layout.");
  layouts.forEach(function(v) {
    return validateLayoutDefinition(v, listType);
  });
  if (listType === 128) {
    if (layouts.length !== 1)
      throw new ProtocolError("InvalidLayoutDefinition", "PortalUser requires exactly one native view.");
    return;
  }
  const urls = layouts.map(function(v) {
    return v.Ext1.Url;
  }).map(function(v) {
    return v.trim().toLowerCase();
  });
  if (new Set(urls).size !== urls.length)
    throw new ProtocolError("InvalidLayoutDefinition", "views[].Ext1.Url must be unique across the current Data List views.");
  const count2 = layouts.filter(function(v) {
    return v.IsDefault;
  }).length;
  if (requireExactlyOneDefault && count2 !== 1)
    throw new ProtocolError("InvalidLayoutDefinition", "A Data List must have exactly one default layout, but found ".concat(count2, "."));
}
var hex2 = function(v) {
  return typeof v === "string" && /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v);
};
function calendarColor(value, path) {
  if (!obj(value))
    return "".concat(path, " must be an object containing background and color hex values for Calendar Type 100.");
  if (!hex2(value.background) || !hex2(value.color))
    return "".concat(path, " must contain background and color hexadecimal CSS values for Calendar Type 100.");
  if (String(value.background).toLowerCase() === String(value.color).toLowerCase())
    return "".concat(path, ".background and ").concat(path, ".color must not be the same for Calendar Type 100.");
}
function layoutSettingError(type2, view3) {
  if (type2 === 998 && Object.hasOwn(view3, "OtherField") && (!Array.isArray(view3.OtherField) || view3.OtherField.some(function(v) {
    return !["CreatedBy", "Created", "Modified", "ModifiedBy"].includes(String(v));
  })))
    return "LayoutView.OtherField must contain only CreatedBy, Created, Modified, or ModifiedBy for News Type 998.";
  const props = type2 === 100 ? ["StartTime", "EndTime", "Title", "Description"] : ["DateTime", "SubTitle", "Title", "Description"];
  const required3 = type2 === 100 ? ["StartTime", "EndTime", "Title"] : ["DateTime", "Title"];
  if ((type2 === 100 || type2 === 102) && Object.hasOwn(view3, "Columns")) {
    if (!obj(view3.Columns))
      return "LayoutView.Columns must be an object for Type ".concat(type2, ".");
    for (const [key2, value] of Object.entries(view3.Columns)) {
      if (!props.includes(key2))
        return "LayoutView.Columns.".concat(key2, " is not valid for Type ").concat(type2, ".");
      if (!str3(value))
        return "LayoutView.Columns.".concat(key2, " must be a non-empty string for Type ").concat(type2, ".");
    }
    for (const key2 of required3)
      if (!Object.hasOwn(view3.Columns, key2))
        return "LayoutView.Columns.".concat(key2, " is required for Type ").concat(type2, ".");
  }
  if ((type2 === 100 || type2 === 102) && Object.hasOwn(view3, "Scope")) {
    if (!integer4(view3.Scope))
      return "LayoutView.Scope must be an integer for Type ".concat(type2, ".");
    const values3 = type2 === 100 ? [2, 4, 8] : [1, 2];
    if (!values3.includes(view3.Scope))
      return "LayoutView.Scope must be one of ".concat(values3.join(", "), " for Type ").concat(type2, ".");
  }
  if (type2 === 998 && Object.hasOwn(view3, "Columns") && !integer4(view3.Columns))
    return "LayoutView.Columns must be an integer for Type 998.";
  if (type2 === 105 && Object.hasOwn(view3, "Scope")) {
    if (!str3(view3.Scope))
      return "LayoutView.Scope must be a non-empty string for Type 105.";
    if (!["month", "quarter", "weeks", "year"].includes(view3.Scope))
      return "LayoutView.Scope must be one of month, quarter, weeks, year for Type 105.";
  }
  if (Array.isArray(view3.layout)) {
    const used = /* @__PURE__ */ new Map();
    for (const c of view3.layout) {
      if (!obj(c) || !Object.hasOwn(c, "Mobile"))
        continue;
      if (!integer4(c.Mobile) || c.Mobile < 0 || c.Mobile > 5)
        return "LayoutView.layout[].Mobile must be an integer from 0 through 5.";
      if (type2 !== 0 && c.Mobile !== 0)
        return "LayoutView.layout[].Mobile is supported only for List Type 0 and must be 0 for other layout Types.";
      if (c.Mobile === 0)
        continue;
      const name = typeof c.FieldName === "string" ? c.FieldName : "<unknown>";
      if (used.has(c.Mobile))
        return "LayoutView.layout[].Mobile position ".concat(c.Mobile, " is assigned to both '").concat(used.get(c.Mobile), "' and '").concat(name, "'.");
      used.set(c.Mobile, name);
    }
  }
  if (Object.hasOwn(view3, "rowColor")) {
    if (!Array.isArray(view3.rowColor))
      return "LayoutView.rowColor must be an array.";
    const ids = /* @__PURE__ */ new Set();
    for (const c of view3.rowColor) {
      if (!obj(c))
        return "LayoutView.rowColor entries must be objects.";
      if (typeof c.c !== "string" || !/^#[0-9a-f]{6}$/i.test(c.c))
        return "LayoutView.rowColor[].c must use #RRGGBB format.";
      let id10;
      try {
        id10 = filterKey(c.id);
      } catch {
        return "LayoutView.rowColor[].id must be a unique UUID.";
      }
      if (ids.has(id10))
        return "LayoutView.rowColor[].id must be a unique UUID.";
      ids.add(id10);
      if (!Array.isArray(c.r) || !c.r.length)
        return "LayoutView.rowColor[].r must be a non-empty array.";
      for (const r of c.r)
        if (!obj(r) || !str3(r.FieldName) || !integer4(r.Compare))
          return "LayoutView.rowColor[].r[] requires FieldName and integer Compare.";
    }
  }
  if (type2 !== 100)
    return;
  if (Object.hasOwn(view3, "DefaultColor")) {
    const error2 = calendarColor(view3.DefaultColor, "LayoutView.DefaultColor");
    if (error2)
      return error2;
  }
  if (Object.hasOwn(view3, "ColorClassSetting")) {
    if (!Array.isArray(view3.ColorClassSetting))
      return "LayoutView.ColorClassSetting must be an array for Calendar Type 100.";
    for (const mapping2 of view3.ColorClassSetting) {
      if (!obj(mapping2))
        return "LayoutView.ColorClassSetting entries must be objects for Calendar Type 100.";
      if (!Object.hasOwn(mapping2, "Color"))
        return "LayoutView.ColorClassSetting.Color is required for Calendar Type 100.";
      const error2 = calendarColor(mapping2.Color, "LayoutView.ColorClassSetting.Color");
      if (error2)
        return error2;
    }
  }
  if (!Object.hasOwn(view3, "ExternalSetting"))
    return;
  if (!Array.isArray(view3.ExternalSetting))
    return "LayoutView.ExternalSetting must be an array for Calendar Type 100.";
  for (const source2 of view3.ExternalSetting) {
    if (!obj(source2))
      return "LayoutView.ExternalSetting entries must be objects for Calendar Type 100.";
    if (["Begin", "End", "Title"].some(function(k) {
      return Object.hasOwn(source2, k);
    }))
      return "External Calendar field mappings must be in ExternalSetting.Columns using StartTime, EndTime, and Title; Begin, End, and Title are not valid source properties.";
    if (!obj(source2.Columns))
      return "LayoutView.ExternalSetting.Columns must be an object for Calendar Type 100.";
    if (typeof source2.AppID !== "number")
      return "LayoutView.ExternalSetting.AppID is required for Calendar Type 100.";
    if (!str3(source2.ListID))
      return "LayoutView.ExternalSetting.ListID is required for Calendar Type 100.";
    for (const key2 of ["StartTime", "EndTime", "Title"])
      if (!str3(source2.Columns[key2]))
        return "LayoutView.ExternalSetting.Columns.".concat(key2, " is required for Calendar Type 100.");
    if (Object.hasOwn(source2, "View") && (!integer4(source2.View) || ![1, 2].includes(source2.View)))
      return "LayoutView.ExternalSetting.View must be 1 or 2 for Calendar Type 100.";
    if (Object.hasOwn(source2, "DefaultColor")) {
      const error2 = calendarColor(source2.DefaultColor, "LayoutView.ExternalSetting.DefaultColor");
      if (error2)
        return error2;
    }
  }
}

// dist/core/domains/list/filter-target.js
var isObj = function(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
};
var own2 = function(v, key2) {
  return Object.hasOwn(v, key2) ? v[key2] : void 0;
};
var at3 = function(v, keys) {
  for (const k of keys) {
    if (!isObj(v))
      return;
    v = own2(v, k);
  }
  return v;
};
function resolveDataFilterTarget(definition, pointer2) {
  const { root, parent: current, property: property2, ancestors: candidates2, current: value } = resolveJsonProperty(definition, pointer2, "Filter", "InvalidFilterPointer");
  const reversed = [...candidates2].reverse(), owner = reversed.find(function(o) {
    return ["attrs", "properties", "exts", "Rules"].some(function(k) {
      return isObj(o[k]);
    }) || Object.hasOwn(o, "LayoutView");
  }) ?? reversed.find(function(o) {
    return ["type", "Type"].some(function(k) {
      return own2(o, k) != null && !isObj(own2(o, k)) && !Array.isArray(own2(o, k));
    }) || isObj(o.stencil) || Object.hasOwn(o, "LayoutView");
  }) ?? (isObj(root) ? root : current);
  const type2 = String(at3(owner, ["stencil", "id"]) ?? (typeof owner.type === "string" ? owner.type : void 0) ?? (owner.Type === "lookup" && owner.Rules === current ? "lookup" : void 0) ?? (Object.hasOwn(owner, "LayoutView") ? "list-layout" : "filter"));
  const list5 = at3(current, ["ListID"]) ?? at3(owner, ["attrs", "data", "list", "ListID"]) ?? at3(owner, ["attrs", "listid"]) ?? at3(owner, ["attrs", "querydata_list", "ListID"]) ?? at3(owner, ["attrs", "list", "ListID"]) ?? at3(owner, ["properties", "listid"]) ?? at3(owner, ["exts", "attr", "ListID"]) ?? at3(owner, ["exts", "ListID"]) ?? at3(owner, ["Rules", "listid"]);
  return { root, parent: current, property: property2, owner, type: type2, ...typeof list5 === "string" ? { listId: list5 } : {}, current: value };
}

// dist/core/domains/list/view.js
function prepareListViewColumns(target6, baseline, fields2, input2, resources3) {
  assertJson(input2);
  exact(input2, ["columns"], [], "columns");
  if (target6.listType === 16)
    requireFixedResource(resources3, DOCUMENT_SAMPLE_PATH, "Sample");
  requireValue((target6.listType === 1 || target6.listType === 16) && baseline.LayoutID === target6.objectId && baseline.Type === 0 && baseline.IsDefault === true && fields2.listId === target6.listId && fields2.definitionProof === "HardValidatedFixedRequest" && Array.isArray(fields2.fields), "ListViewOutsideScope", "baseline/fields");
  requireValue(Array.isArray(input2.columns) && input2.columns.length > 0, "NoViewColumnsRequested", "columns");
  const definition = structuredClone(baseline), layout2 = object(definition.LayoutView, "LayoutView");
  requireValue(Array.isArray(layout2.layout), "IncompleteViewColumns", "LayoutView/layout");
  const existing = layout2.layout.map(function(v) {
    return object(v, "column");
  }), names3 = new Set(existing.map(function(v) {
    return text(v.FieldName, "FieldName");
  }));
  const orders = existing.map(function(v) {
    requireValue(Number.isSafeInteger(v.Order) && Number(v.Order) >= 0, "UnknownColumnOrder", "Order");
    return Number(v.Order);
  });
  const ids = new Set(existing.map(function(v) {
    return String(v.FieldID);
  })), selected = /* @__PURE__ */ new Set();
  const mobile = new Set(existing.map(function(v) {
    return v.Mobile;
  }).filter(function(v) {
    return typeof v === "number" && v > 0;
  }));
  let order = Math.max(0, ...orders);
  const columns = input2.columns.map(function(choice) {
    exact(choice, ["fieldId", "show", "mobile"], [], "column");
    int64(choice.fieldId);
    const matches6 = fields2.fields.filter(function(f2) {
      return f2.field.FieldID === choice.fieldId;
    });
    requireValue(matches6.length === 1 && !selected.has(choice.fieldId), "MissingOrAmbiguousConfirmedField", "column");
    selected.add(choice.fieldId);
    const confirmed = matches6[0], f = confirmed.field;
    requireValue(isFieldWriteAcknowledgement(confirmed.proof) && confirmed.definitionProof === "HardValidatedFixedRequest" && confirmed.runId.length > 0 && confirmed.actionRef.length > 0 && f.ListID === target6.listId, "UnconfirmedViewField", "field");
    requireValue(!ids.has(f.FieldID) && !names3.has(f.FieldName), "ViewColumnAlreadyExists", "column");
    requireValue(typeof choice.show === "boolean" && Number.isInteger(choice.mobile) && choice.mobile >= 0 && choice.mobile <= 5 && (choice.mobile === 0 || !mobile.has(choice.mobile)), "InvalidColumnSetting", "column");
    if (choice.mobile)
      mobile.add(choice.mobile);
    requireValue(Number.isSafeInteger(++order), "UnknownColumnOrder", "Order");
    return buildViewColumn({ fieldId: f.FieldID, displayName: f.DisplayName, fieldName: f.FieldName, type: f.Type, rules: f.Rules }, choice.show, order, choice.mobile);
  });
  layout2.layout = [...layout2.layout, ...columns];
  return deepFreeze(candidate({
    objectKind: "View",
    operation: "Update",
    target: target6,
    baseline,
    definition,
    changedPaths: ["/LayoutView/layout"],
    references: input2.columns.map(function(c) {
      return { id: c.fieldId, kind: "Field", ownerId: target6.listId };
    }),
    resources: resources3
  }));
}
function checkViewPrepareInput(input2) {
  assertJson(input2);
  exact(input2, ["target", "baseline", "baselineEvidence", "fields", "plan", "mode", "approvedPaths", "fixedKeys"], [], "input");
  exact(input2.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
  int64(input2.target.applicationId);
  int64(input2.target.listId);
  int64(input2.target.objectId);
  requireValue(supportedLayoutTypes(input2.target.listType).includes(input2.baseline.Type), "UnsupportedViewType", "Type");
  requireValue(Array.isArray(input2.approvedPaths) && input2.approvedPaths.length === 1 && input2.approvedPaths[0].startsWith("/LayoutView/"), "ChangeOutsideScope", "approvedPaths");
  const filterTarget = resolveDataFilterTarget(input2.baseline, input2.approvedPaths[0]);
  requireValue(["auto", "create", "modify", "replace", "append", "delete"].includes(input2.mode), "InvalidFilterMode", "mode");
  requireValue(Array.isArray(input2.fixedKeys), "InvalidFixedKeys", "fixedKeys");
  const fixedIds = input2.fixedKeys.map(filterKey);
  requireValue(new Set(fixedIds).size === fixedIds.length, "DuplicateFilterKey", "fixedKeys");
  exact(input2.baselineEvidence, ["source", "contentHash", "complete"], [], "baselineEvidence");
  requireValue(["HostRead", "McpRead"].includes(input2.baselineEvidence.source) && input2.baselineEvidence.complete === true, "UntrustedBaseline", "baselineEvidence");
  exact(input2.fields, ["listId", "values"], [], "fields");
  requireValue(input2.fields.listId === (filterTarget.listId ?? input2.target.listId) && Array.isArray(input2.fields.values), "FieldSourceMismatch", "fields");
  const names3 = /* @__PURE__ */ new Set();
  for (const field3 of input2.fields.values) {
    exact(field3, ["fieldName", "type", "rules"], ["metadata"], "field");
    text(field3.fieldName, "fieldName");
    text(field3.type, "type");
    requireValue(!names3.has(field3.fieldName), "AmbiguousField", "fields");
    names3.add(field3.fieldName);
    if (field3.metadata) {
      exact(field3.metadata, ["listId", "source", "categoryId", "items"], [], "metadata");
      requireValue(field3.metadata.listId === input2.fields.listId && Array.isArray(field3.metadata.items), "MetadataSourceMismatch", "metadata");
      text(field3.metadata.source, "source");
      text(field3.metadata.categoryId, "categoryId");
      const ids = /* @__PURE__ */ new Set();
      for (const item3 of field3.metadata.items) {
        exact(item3, ["id", "name"], ["code"], "metadata.item");
        text(item3.id, "id");
        text(item3.name, "name");
        requireValue(!ids.has(item3.id) && (item3.code === void 0 || item3.code === null || typeof item3.code === "string"), "InvalidMetadataOptions", "metadata.items");
        ids.add(item3.id);
      }
    }
  }
}
function buildViewFilter(input2, rightReplacements, baselineLayoutView) {
  const target6 = resolveDataFilterTarget(input2.baseline, input2.approvedPaths[0]);
  let normalized2, current = target6.current;
  const changed3 = mutateFilter(current, input2.plan, input2.mode, input2.fields.values, input2.fixedKeys, rightReplacements, void 0, baselineLayoutView === void 0 ? void 0 : function() {
    normalized2 = normalizeNativeViewFilterCurrent(baselineLayoutView, input2.approvedPaths[0].slice("/LayoutView".length), input2.fixedKeys);
    current = JSON.parse(normalized2.json);
    return { nodes: current, allocatedKeys: normalized2.allocatedKeys };
  });
  resolveFilterMetadata(changed3.nodes, current, input2.fields.values);
  Object.defineProperty(target6.parent, target6.property, { value: changed3.nodes, writable: true, enumerable: true, configurable: true });
  return {
    definition: target6.root,
    allocatedKeys: changed3.allocatedKeys,
    ...normalized2 === void 0 ? {} : { normalizedCurrentJson: normalized2.json }
  };
}
function validateViewFilter(input2, definition, validator2, dateEnvironment) {
  return validateViewDefinitionFilter(input2.target, input2.fields.values, definition, validator2, input2.approvedPaths[0], dateEnvironment);
}
function validateViewDefinitionFilter(target6, fields2, definition, validator2, path = "/LayoutView/filter", dateEnvironment) {
  requireValue(int64(definition.LayoutID) === target6.objectId, "IdentityMismatch", "LayoutID");
  object(definition.LayoutView, "LayoutView");
  const ext = object(definition.Ext1, "Ext1");
  requireValue(typeof ext.Url === "string" && ext.Url.trim(), "MissingViewUrl", "Ext1/Url");
  requireValue(typeof definition.Title === "string" && typeof definition.IsDefault === "boolean" && typeof definition.IsItemPerm === "boolean", "InvalidViewShape", "View");
  requireValue(!definition.IsDefault || !definition.IsItemPerm, "DefaultViewPermission", "IsItemPerm");
  const read2 = definition.Read ?? [];
  requireValue(Array.isArray(read2) && (definition.IsItemPerm || read2.length === 0), "InvalidViewRead", "Read");
  for (const item3 of read2) {
    const principal3 = object(item3, "Read");
    requireValue(typeof principal3.ID === "string" && principal3.ID.trim() && Number.isInteger(principal3.Type) && Number(principal3.Type) >= 1 && Number(principal3.Type) <= 3, "InvalidViewPrincipal", "Read");
  }
  validateLayoutDefinition(definition, target6.listType);
  const filter2 = resolveDataFilterTarget(definition, path).current;
  const schemaProjection = structuredClone(filter2);
  const projectionIgnored = [];
  if (Array.isArray(schemaProjection))
    schemaProjection.forEach(function(node2, i) {
      const project2 = function(value, path2, isGroup3) {
        object(value, path2);
        for (const key2 of isGroup3 ? ["left", "op", "showCus"] : ["showCus"])
          if (value[key2] === null) {
            delete value[key2];
            projectionIgnored.push(path2 + "/" + key2);
          }
      };
      object(node2, "filter");
      const isGroup2 = Array.isArray(node2.conditions) && node2.conditions.length > 0;
      project2(node2, path + "/" + i, isGroup2);
      if (isGroup2)
        node2.conditions.forEach(function(child2, j) {
          return project2(child2, "".concat(path, "/").concat(i, "/conditions/").concat(j), false);
        });
    });
  try {
    validator2.validate(schemaProjection);
  } catch (error2) {
    if (error2 instanceof ProtocolError)
      throw new FilterSourceError(error2.code, error2.path, "Data Filter output failed structural Schema validation.");
    throw error2;
  }
  validateFilterDomain(filter2, fields2, dateEnvironment, true);
  return projectionIgnored;
}
function finishViewFilter(input2, built, resources3, projectionIgnored = []) {
  const diffPaths = diffViewPaths(input2.baseline, built.definition);
  const path = input2.approvedPaths[0];
  requireValue(diffPaths.every(function(p) {
    return p === path || p.startsWith(path + "/") || path.startsWith(p + "/");
  }), "ChangeOutsideScope", "diff");
  const result2 = candidate({
    objectKind: "View",
    operation: "Update",
    target: input2.target,
    definition: built.definition,
    baseline: input2.baseline,
    changedPaths: [path],
    references: [],
    resources: resources3
  });
  return {
    candidate: { ...result2, baselineEvidence: structuredClone(input2.baselineEvidence) },
    diffPaths,
    allocatedKeys: built.allocatedKeys,
    projectionIgnored: [...projectionIgnored, ...Object.keys(object(input2.baseline.LayoutView, "LayoutView")).map(function(k) {
      return "/LayoutView/" + k.replace(/~/g, "~0").replace(/\//g, "~1");
    }).filter(function(p) {
      return p !== path && !path.startsWith(p + "/");
    })],
    payloadRemoved: diffPaths.filter(function(path2) {
      const at6 = function(root) {
        return path2.slice(1).split("/").reduce(function(v, key2) {
          return v !== null && typeof v === "object" ? v[key2.replace(/~1/g, "/").replace(/~0/g, "~")] : void 0;
        }, root);
      };
      return at6(input2.baseline) !== void 0 && at6(built.definition) === void 0;
    })
  };
}

// dist/core/domains/list/view-query-changes.js
var queryChangesProperty = "queryChanges";
function applyViewQueryChanges(changes, existing, listType, fields2, resolve2, create, readName, copy, invalid13) {
  if (changes !== null && (typeof changes !== "object" || Array.isArray(changes)))
    return invalid13("queryChanges must be an object.");
  const request = changes ?? {};
  if (Object.keys(request).some(function(key2) {
    return key2 !== "add" && key2 !== "remove";
  }))
    return invalid13("queryChanges permits only add and remove.");
  const names3 = function(value) {
    if (value == null)
      return [];
    if (!Array.isArray(value))
      return invalid13("queryChanges add and remove must be arrays.");
    return value.map(function(name) {
      return typeof name === "string" && !isBuilderWhitespace(name) ? name : invalid13("queryChanges requires nonempty field names.");
    });
  };
  const add = names3(request.add), remove2 = names3(request.remove);
  if (add.length + remove2.length === 0)
    return invalid13("queryChanges requires at least one field in add or remove.");
  const additions = add.map(resolve2), removals = new Set(remove2.map(function(name) {
    return resolve2(name).FieldName;
  }));
  if (additions.some(function(field3) {
    return removals.has(field3.FieldName);
  }))
    return invalid13("A query field cannot be added and removed in the same change.");
  const common = ["ListDataID", "CreatedBy", "ModifiedBy", "Created", "Modified"];
  const defaults2 = listType === 1 || listType === 16 ? ["Title", ...common] : listType === 128 ? ["Name_CN", "SPAccount", "Email", "LastLoginTime", ...common] : [];
  const query = existing ?? defaults2.flatMap(function(name) {
    const field3 = fields2.find(function(candidate2) {
      return candidate2.FieldName === name;
    });
    return field3 ? [create(field3)] : [];
  });
  const result2 = [], retained = /* @__PURE__ */ new Set();
  for (const entry of query) {
    const name = readName(entry);
    if (typeof name !== "string" || isBuilderWhitespace(name))
      return invalid13("Existing query entries must have a FieldName.");
    if (removals.has(name) || retained.has(name))
      continue;
    retained.add(name);
    result2.push(copy(entry));
  }
  for (const field3 of additions) {
    if (retained.has(field3.FieldName))
      continue;
    retained.add(field3.FieldName);
    result2.push(create(field3));
  }
  return result2;
}

// dist/core/domains/list/layout-configure.js
var object9 = function(value, path) {
  return object(value, path);
};
var isObj2 = function(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
};
var present3 = function(v) {
  return typeof v === "string" && v.trim().length > 0;
};
var fail3 = function(message) {
  throw new ProtocolError("LayoutConfigureRejected", message);
};
function single(values3, message) {
  if (values3.length > 1)
    throw new ProtocolError("InvalidOperationException", "Sequence contains more than one matching element");
  if (!values3.length)
    fail3(message);
  return values3[0];
}
function requiredSingle(values3) {
  if (!values3.length)
    throw new ProtocolError("InvalidOperationException", "Sequence contains no matching element");
  return single(values3, "Sequence contains no matching element");
}
function resolveLayoutFieldName(name, fields2) {
  const native2 = fields2.filter(function(f) {
    return f.FieldName === name;
  });
  if (native2.length)
    return single(native2, "Sequence contains more than one matching element");
  return single(fields2.filter(function(f) {
    return f.InternalName === name;
  }), "Field reference '".concat(name, "' does not match a FieldName or InternalName in the current Data List."));
}
function resolveLayoutField(value, fields2) {
  if (typeof value === "string")
    return resolveLayoutFieldName(value, fields2);
  if (!isObj2(value))
    fail3("A layout field reference must be a FieldName string or field descriptor object.");
  const d = value, name = d.FieldName, id10 = d.FieldID, label = d.DisplayName;
  const f = single(fields2.filter(function(f2) {
    return present3(name) ? f2.FieldName === name : present3(id10) ? f2.FieldID === id10 : present3(label) ? f2.DisplayName === label : false;
  }), "Field descriptor must identify an existing field by FieldName, FieldID, or DisplayName.");
  if (present3(name) && name !== f.FieldName || present3(id10) && id10 !== f.FieldID || present3(label) && label !== f.DisplayName)
    fail3("Field descriptor properties must refer to the same existing field.");
  return f;
}
function selectDefaultViewFields(listType, fields2, library = [], requested) {
  return selectDefaultViewFieldsFromBusiness(listType, fields2, selectDefaultViewBusinessFields(fields2, library), requested);
}
function selectDefaultViewBusinessFields(fields2, library) {
  return fields2.filter(function(f) {
    return !f.IsSystem && !library.some(function(b) {
      return b.FieldName === f.FieldName && b.InternalName === f.InternalName;
    });
  });
}
function selectDefaultViewFieldsFromBusiness(listType, fields2, businessFields, requested) {
  if (requested !== void 0) {
    if (!requested.length || requested.some(function(n) {
      return !present3(n);
    }) || new Set(requested).size !== requested.length)
      fail3("defaultViewFields must contain non-empty, unique InternalName values.");
    return requested.map(function(n) {
      return single(fields2.filter(function(f) {
        return f.InternalName === n;
      }), "defaultViewFields references unknown InternalName '".concat(n, "'."));
    });
  }
  const candidates2 = businessFields.filter(function(f) {
    return !f.IsSystem && !["richtext", "list"].includes(f.Type);
  });
  if (!candidates2.length)
    return (listType === 16 ? ["Title", "Text4", "Bigint2", "ModifiedBy", "Modified"] : ["Title"]).map(function(n) {
      return single(fields2.filter(function(f) {
        return f.FieldName === n;
      }), "Default view requires field '".concat(n, "'."));
    });
  if (candidates2.length > (listType === 16 ? 8 : 10))
    fail3("Too many default view candidates. Supply the exact ordered columns from the approved plan; do not silently truncate or choose again.");
  return listType === 16 ? [requiredSingle(fields2.filter(function(f) {
    return f.InternalName === "Title";
  })), requiredSingle(fields2.filter(function(f) {
    return f.InternalName === "FileInfo";
  })), ...candidates2] : candidates2;
}
function defaultViewColumns(fields2) {
  const hasTitle = fields2.some(function(f) {
    return f.FieldName === "Title";
  });
  return fields2.map(function(f, i) {
    return {
      DisplayName: f.DisplayName,
      FieldName: f.FieldName,
      FieldID: f.FieldID,
      Show: true,
      Order: i + 1,
      Type: f.Type,
      Mobile: f.Type === "icon-upload" && !fields2.slice(0, i).some(function(f2) {
        return f2.Type === "icon-upload";
      }) ? 1 : f.FieldName === "Title" ? 2 : !hasTitle && f.Type !== "icon-upload" && !fields2.slice(0, i).some(function(f2) {
        return f2.Type !== "icon-upload";
      }) ? 2 : 0
    };
  });
}
function removeDisplayStyle(value) {
  if (isObj2(value)) {
    delete value.displayStyle;
    Object.values(value).forEach(removeDisplayStyle);
  } else if (Array.isArray(value))
    value.forEach(removeDisplayStyle);
}
var slug = function(source2) {
  return source2.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
};
function uniqueLayoutUrl(source2, title, type2, views2, current) {
  const base = slug(source2) || slug(title ?? "") || "view-".concat(LAYOUT_CONTRACTS[type2].sample);
  const used = new Set(views2.filter(function(v) {
    return v.LayoutID !== current && typeof v.Url === "string";
  }).map(function(v) {
    return v.Url.trim().toLowerCase();
  }));
  if (!used.has(base))
    return base;
  for (let suffix = 2; ; suffix++)
    if (!used.has("".concat(base, "-").concat(suffix)))
      return "".concat(base, "-").concat(suffix);
}
function normalizeRead(permission, value, category4, explicit) {
  const read2 = value ?? [];
  if (!Array.isArray(read2))
    fail3("read must be an array of view-permission principals.");
  if (!permission && read2.length)
    fail3("read must be empty when isItemPerm is false.");
  return read2.map(function(raw3) {
    if (!isObj2(raw3))
      fail3("read entries must be objects.");
    const p = raw3;
    if (Object.hasOwn(p, "ID") && Object.hasOwn(p, "Id"))
      fail3("read entries cannot contain both ID and Id.");
    const id10 = p.ID ?? p.Id;
    if (!present3(id10))
      fail3("read entries must contain a non-empty ID.");
    if (!Object.hasOwn(p, "Type"))
      fail3("read entries must contain Type 1 (user), 2 (organization), or 3 (user group).");
    const types2 = { user: 1, organization: 2, organisation: 2, group: 3, usergroup: 3, "user-group": 3 };
    const type2 = typeof p.Type === "string" ? types2[p.Type.trim().toLowerCase()] : p.Type;
    if (typeof type2 !== "number" || ![1, 2, 3].includes(type2))
      fail3("read.Type must be 1 (user), 2 (organization), or 3 (user group).");
    if (Object.hasOwn(p, "currentApplicationGroup") && typeof p.currentApplicationGroup !== "boolean")
      fail3("read.currentApplicationGroup must be a boolean when supplied.");
    const out = { ID: id10, Type: type2 };
    if (Object.hasOwn(p, "Name"))
      out.Name = structuredClone(p.Name);
    if (p.currentApplicationGroup === true) {
      if (type2 !== 3)
        fail3("read.currentApplicationGroup is valid only for a Type 3 user group.");
      if (Object.hasOwn(p, "Attr"))
        fail3("Do not provide read.Attr when currentApplicationGroup is true; Attr.Category is derived from trusted context.");
      if (!present3(category4))
        fail3("A current-application user group requires trusted AppCategory in Run Context.");
      out.Attr = { Category: category4 };
    } else if (Object.hasOwn(p, "Attr")) {
      if (explicit)
        fail3("Do not provide read.Attr directly; use currentApplicationGroup:true for a current-application Type 3 user group.");
      if (type2 !== 3)
        fail3("read.Attr is valid only for a Type 3 user group.");
      if (!isObj2(p.Attr) || !present3(p.Attr.Category))
        fail3("read.Attr.Category must be a non-empty string for a current-application user group.");
      out.Attr = { Category: p.Attr.Category };
    }
    return out;
  });
}
var cleared = {
  0: ["layout", "sort", "query", "filter"],
  999: ["layout", "sort", "query", "filter"],
  104: ["layout", "sort", "query", "filter"],
  100: ["Columns", "ColorClass", "ColorClassSetting", "ExternalSetting", "query", "Filter"],
  102: ["Columns", "ColorClass", "ColorClassSetting", "query", "Filter"],
  998: ["TitleField", "ImageField", "SummaryField", "OtherField", "Sort", "query", "Filter"],
  105: ["TaskNameField", "StartDateField", "EndDateField", "GroupByField", "Sort", "query", "Filter"]
};
function creationDefaults(type2, view3, ext) {
  const title = function() {
    const c = isObj2(view3.Columns) ? view3.Columns : {};
    c.Title ??= "Title";
    view3.Columns = c;
  };
  if (type2 === 100) {
    view3.Scope ??= 8;
    title();
    view3.DefaultColor ??= { background: "#1536F6", color: "#ffffff" };
    view3.Hidden ??= false;
    view3.ExternalSetting ??= [];
  }
  if (type2 === 102) {
    view3.Scope ??= 1;
    title();
    view3.DefaultColor ??= "#2197f5";
  }
  if (type2 === 104)
    ext.IncludeUncategorized ??= true;
  if (type2 === 105)
    view3.Scope ??= "month";
  if (type2 === 998) {
    view3.Columns ??= 2;
    view3.Records ??= 10;
    view3.ImageSetting ??= { Position: "top", Ratio: 0.5, width: 50 };
    view3.SummaryLength ??= 50;
    view3.OtherFieldSplit ??= "~~";
  }
  if (type2 === 105 || type2 === 998) {
    view3.Sort ??= [];
    view3.Filter ??= [];
    view3.query ??= [];
  }
}
function normalizeColors(type2, view3) {
  if (type2 !== 100)
    return;
  const color2 = function(v) {
    if (isObj2(v) && v.background != null)
      v.color ??= "#ffffff";
  };
  color2(view3.DefaultColor);
  if (Array.isArray(view3.ExternalSetting)) {
    for (const s of view3.ExternalSetting)
      if (isObj2(s)) {
        s.View ??= 1;
        s.DefaultColor ??= { background: "#1536F6", color: "#ffffff" };
        color2(s.DefaultColor);
      }
  }
  if (Array.isArray(view3.ColorClassSetting)) {
    for (const m of view3.ColorClassSetting)
      if (isObj2(m))
        color2(m.Color);
  }
}
function normalizeReferences(type2, view3, ext, fields2, previous, create, settings3) {
  const name = function(parent, key2) {
    if (parent[key2] != null)
      parent[key2] = resolveLayoutField(parent[key2], fields2).FieldName;
  };
  for (const key2 of ["sort", "Sort"])
    if ((create || Object.hasOwn(settings3, key2)) && Array.isArray(view3[key2])) {
      const sorts = view3[key2];
      for (const r of sorts)
        if (isObj2(r))
          name(r, "SortName");
      if (sorts.length > 2)
        fail3("LayoutView.".concat(key2, " supports at most two entries: primary sort first and secondary sort second."));
      sorts.forEach(function(r, i) {
        if (!isObj2(r) || !present3(r.SortName))
          fail3("LayoutView.".concat(key2, " entries require SortName."));
        if (typeof r.SortByDesc !== "boolean")
          fail3("LayoutView.".concat(key2, "[").concat(i, "].SortByDesc must be a boolean (true or false), not a string."));
      });
    }
  if ((create || Object.hasOwn(settings3, "layout")) && Array.isArray(view3.layout)) {
    const before = Array.isArray(previous?.layout) ? previous.layout.filter(isObj2) : [];
    view3.layout = view3.layout.map(function(item3, i) {
      const audit = before.find(function(c) {
        return (typeof item3 === "string" ? item3 === c.FieldName : isObj2(item3) && (item3.FieldName === c.FieldName || item3.FieldID !== void 0 && item3.FieldID === c.FieldID)) && !fields2.some(function(f2) {
          return f2.FieldName === c.FieldName;
        }) && (!isObj2(item3) || Object.entries(item3).every(function([k, v]) {
          return c[k] !== void 0 && canonicalJson(c[k]) === canonicalJson(v);
        }));
      });
      if (audit) {
        const copy2 = structuredClone(audit);
        if (before.indexOf(audit) !== i)
          copy2.Order = i + 1;
        return copy2;
      }
      const f = resolveLayoutField(item3, fields2), oldIndex = before.findIndex(function(c) {
        return c.FieldName === f.FieldName;
      });
      if (oldIndex >= 0) {
        const copy2 = structuredClone(before[oldIndex]);
        if (oldIndex !== i)
          copy2.Order = i + 1;
        if (isObj2(item3)) {
          for (const [k, v] of Object.entries(item3))
            if (k !== "Type")
              copy2[k] = structuredClone(v);
        }
        copy2.Type = f.Type;
        return copy2;
      }
      const s = isObj2(item3) ? item3 : {};
      const copy = { FieldName: f.FieldName, FieldID: f.FieldID, Type: f.Type, DisplayName: f.DisplayName, Show: s.Show ?? true, Order: s.Order ?? i + 1, Mobile: s.Mobile ?? 0, Rules: structuredClone(f.Rules ?? {}) };
      if (s.News != null)
        copy.News = structuredClone(s.News);
      return copy;
    });
  }
  if (!Object.hasOwn(settings3, queryChangesProperty) && (create || Object.hasOwn(settings3, "query")) && Array.isArray(view3.query))
    view3.query = view3.query.map(function(item3) {
      return queryDescriptor(resolveLayoutField(item3, fields2));
    });
  const keys = type2 === 998 ? ["TitleField", "ImageField", "SummaryField"] : type2 === 105 ? ["TaskNameField", "StartDateField", "EndDateField", "GroupByField"] : type2 === 100 || type2 === 102 ? ["ColorClass"] : [];
  for (const key2 of keys)
    if (create || Object.hasOwn(settings3, key2))
      name(view3, key2);
  if ((type2 === 100 || type2 === 102) && (create || Object.hasOwn(settings3, "Columns")) && isObj2(view3.Columns))
    for (const key2 of type2 === 100 ? ["StartTime", "EndTime", "Title", "Description"] : ["DateTime", "SubTitle", "Title", "Description"])
      name(view3.Columns, key2);
  if (create && type2 === 999 && ext.TitleField == null) {
    if (!fields2.some(function(field3) {
      return field3.FieldName === "Title";
    }))
      fail3("Gallery Ext1.TitleField is required when the current list has no Title field.");
    ext.TitleField = "Title";
  }
  for (const key2 of ["TitleField", "CoverField", "CategoryField"])
    if ((create || isObj2(settings3.Ext1) && Object.hasOwn(settings3.Ext1, key2)) && ext[key2] != null) {
      const f = resolveLayoutField(ext[key2], fields2);
      ext[key2] = { DisplayName: f.DisplayName, FieldName: f.FieldName, FieldID: f.FieldID };
    }
}
function validateFieldContracts(type2, view3, fields2) {
  const resolve2 = function(value) {
    return resolveLayoutFieldName(String(value), fields2);
  };
  const typed3 = function(v, expected, path) {
    const f = resolve2(v);
    if (f.Type !== expected)
      fail3("".concat(path, " must reference a ").concat(expected, " field."));
    return f;
  };
  const display = function(v, path) {
    const f = resolve2(v);
    if (["richtext", "file-upload", "icon-upload", "signer"].includes(f.Type))
      fail3("".concat(path, " cannot reference a ").concat(f.Type, " field."));
  };
  if (type2 === 100 || type2 === 102) {
    if (present3(view3.ColorClass))
      display(view3.ColorClass, "ColorClass");
    if (Array.isArray(view3.ColorClassSetting)) {
      if (!present3(view3.ColorClass))
        fail3("LayoutView.ColorClass is required when ColorClassSetting is provided.");
      for (const raw3 of view3.ColorClassSetting) {
        if (!isObj2(raw3))
          fail3("LayoutView.ColorClassSetting entries must be objects.");
        const m = raw3;
        for (const k of ["ID", "Name", "Code"])
          if (!present3(m[k]))
            fail3("LayoutView.ColorClassSetting.".concat(k, " must be a non-empty string."));
        if (m.ID !== m.Name || m.ID !== m.Code)
          fail3("LayoutView.ColorClassSetting ID, Name, and Code must be identical.");
        if (type2 === 102 && !present3(m.Color))
          fail3("LayoutView.ColorClassSetting.Color must be a non-empty string.");
        if (type2 === 100 && (!isObj2(m.Color) || !present3(m.Color.background) || !present3(m.Color.color)))
          fail3("LayoutView.ColorClassSetting.Color must contain non-empty background and color strings for Calendar Type 100.");
      }
    }
    const c = object9(view3.Columns, "Columns");
    if (type2 === 100) {
      typed3(c.StartTime, "datepicker", "Calendar Columns.StartTime");
      typed3(c.EndTime, "datepicker", "Calendar Columns.EndTime");
    } else
      typed3(c.DateTime, "datepicker", "Timeline Columns.DateTime");
    for (const k of type2 === 100 ? ["Title", "Description"] : ["Title", "SubTitle", "Description"])
      if (typeof c[k] === "string")
        display(c[k], "".concat(type2 === 100 ? "Calendar" : "Timeline", " Columns.").concat(k));
  }
  if (type2 === 998) {
    typed3(view3.TitleField, "input", "News TitleField");
    if (typeof view3.ImageField === "string")
      typed3(view3.ImageField, "icon-upload", "News ImageField");
    if (typeof view3.SummaryField === "string")
      typed3(view3.SummaryField, "input", "News SummaryField");
  }
  if (type2 === 105) {
    typed3(view3.TaskNameField, "input", "Gantt TaskNameField");
    for (const k of ["StartDateField", "EndDateField"])
      if (typed3(view3[k], "datepicker", "Gantt ".concat(k)).IsSystem)
        fail3("Gantt ".concat(k, " cannot reference a system field."));
    if (typeof view3.GroupByField === "string" && !["radio", "select"].includes(resolve2(view3.GroupByField).Type))
      fail3("Gantt GroupByField must reference a radio or select field.");
  }
}
function findLayoutFormulaTargets(view3, ext) {
  const results = [];
  const walk3 = function(v, root, pointer2) {
    if (pointer2.endsWith("/ViewFormulas") && present3(v))
      results.push({ root, pointer: pointer2, requirement: v.trim() });
    else if (pointer2.endsWith("/ViewFormulas") && isObj2(v) && isObj2(v.formulaDirectSource))
      results.push({ root, pointer: pointer2, directSource: structuredClone(v.formulaDirectSource) });
    else if (isObj2(v) || Array.isArray(v))
      for (const [k, child2] of Object.entries(v))
        walk3(child2, root, "".concat(pointer2, "/").concat(k));
  };
  walk3(view3, "LayoutView", "");
  walk3(ext, "Ext1", "");
  return results;
}
function queryDescriptor(field3) {
  return { FieldName: field3.FieldName, ID: field3.FieldID, Type: field3.Type, Name: field3.DisplayName };
}
function configureLayout(request, context3) {
  assertJson(request);
  assertJson(context3);
  if (!isObj2(request.settings))
    fail3("settings must be an object.");
  const create = request.operation === "create", old = context3.existing;
  if (!create && (!old || !present3(old.LayoutID)))
    fail3("update requires an existing target layout.");
  if (!create && present3(request.layoutId) && request.layoutId.trim() !== old.LayoutID)
    fail3("layoutId must match the trusted target layout when supplied. (Parameter 'layoutId')");
  if (create && present3(request.layoutId))
    fail3("layoutId is system-generated when creating a layout.");
  const type2 = create ? request.type : old.Type;
  if (type2 === void 0)
    fail3("type is required when creating a layout.");
  const actual = type2, contract3 = LAYOUT_CONTRACTS[actual];
  if (!create && request.type !== void 0 && request.type !== actual)
    fail3("Layout Type is immutable; create a new layout to change view type.");
  if (!contract3)
    fail3("Unsupported layout Type '".concat(actual, "'."));
  const c = contract3;
  const first = create && context3.viewIndex.length === 0;
  if (first && request.isDefault === false)
    fail3("The first created view must be the default view.");
  const changesQuery = Object.hasOwn(request.settings, queryChangesProperty);
  if (changesQuery && Object.hasOwn(request.settings, "query"))
    fail3("Use either queryChanges or query.");
  for (const k of Object.keys(request.settings)) {
    if (k === "rowColor")
      fail3("Configure LayoutView.rowColor with list_layout_configure_row_color after the layout has been created or updated; do not supply it in settings.");
    if (k.toLowerCase() === "filter")
      fail3("Configure LayoutView.filter with data_filter_configure after the layout has been created or updated; do not supply it in settings.");
    if (k !== "Ext1" && k !== queryChangesProperty && !c.view.includes(k))
      fail3("'".concat(k, "' is not valid for layout Type '").concat(actual, "'."));
  }
  if (actual === 100 && Array.isArray(request.settings.ExternalSetting)) {
    for (const v of request.settings.ExternalSetting)
      if (isObj2(v) && Object.keys(v).some(function(k) {
        return k.toLowerCase() === "filter";
      }))
        fail3("Configure LayoutView.ExternalSetting[].Filter with data_filter_configure after the layout has been created or updated; do not supply it in settings.");
  }
  const paths2 = layoutResources(actual), sample2 = create ? object9(JSON.parse(requireFixedResource(context3.resources, paths2.sample, "Sample").content), "sample") : void 0;
  const view3 = structuredClone(object9(create ? sample2.LayoutView : old.LayoutView, "LayoutView")), ext = structuredClone(object9(create ? sample2.Ext1 : old.Ext1 ?? {}, "Ext1"));
  if (create) {
    cleared[actual].forEach(function(k) {
      return delete view3[k];
    });
    ["Url", "TitleField", "CoverField", "CategoryField"].forEach(function(k) {
      return delete ext[k];
    });
    Object.keys(ext).filter(function(k) {
      return !c.ext.includes(k);
    }).forEach(function(k) {
      return delete ext[k];
    });
    removeDisplayStyle(view3);
  }
  let requestedUrl = false;
  for (const [k, v] of Object.entries(request.settings)) {
    if (k === queryChangesProperty)
      continue;
    if (k === "Ext1") {
      if (!isObj2(v))
        fail3("settings.Ext1 must be an object.");
      for (const [key2, val] of Object.entries(v)) {
        if (!c.ext.includes(key2))
          fail3("Ext1.".concat(key2, " is not valid for layout Type '").concat(actual, "'."));
        ext[key2] = structuredClone(val);
        requestedUrl ||= key2 === "Url";
      }
    } else {
      view3[k] = structuredClone(v);
      removeDisplayStyle(view3[k]);
    }
  }
  if (changesQuery) {
    const existing = Object.hasOwn(view3, "query") ? Array.isArray(view3.query) ? view3.query : fail3("The existing query must be an array.") : void 0;
    view3.query = applyViewQueryChanges(request.settings[queryChangesProperty], existing, context3.listType, context3.fields, function(name) {
      return single(context3.fields.filter(function(field3) {
        return field3.FieldName === name;
      }), "Field reference '".concat(name, "' does not match a FieldName or InternalName in the current Data List."));
    }, queryDescriptor, function(entry) {
      return isObj2(entry) ? entry.FieldName : void 0;
    }, function(entry) {
      return structuredClone(entry);
    }, fail3);
  }
  if (create)
    creationDefaults(actual, view3, ext);
  if (create || requestedUrl)
    ext.Url = uniqueLayoutUrl(typeof ext.Url === "string" ? ext.Url : request.title ?? "", request.title, actual, context3.viewIndex, create ? void 0 : old.LayoutID);
  if (create && actual === 0 && !Object.hasOwn(request.settings, "layout")) {
    const library = context3.listType === 16 ? JSON.parse(requireFixedResource(context3.resources, "samples/datalist/listinfo/library-list-system-fields.json", "Sample").content) : [];
    view3.layout = defaultViewColumns(selectDefaultViewFields(context3.listType, context3.fields, library));
  }
  const metadataOnly = !create && Object.entries(request.settings).every(function([k, v]) {
    return k === "Ext1" && isObj2(v) && Object.keys(v).every(function(k2) {
      return k2 === "Url";
    });
  });
  if (!metadataOnly) {
    normalizeReferences(actual, view3, ext, context3.fields, create ? void 0 : object9(old.LayoutView, "LayoutView"), create, request.settings);
    if (create || ["DefaultColor", "ColorClassSetting", "ExternalSetting"].some(function(k) {
      return Object.hasOwn(request.settings, k);
    }))
      normalizeColors(actual, view3);
  }
  const permission = request.isItemPerm ?? old?.IsItemPerm ?? false;
  const unchanged = !create && (request.isItemPerm === void 0 || request.isItemPerm === old.IsItemPerm) && (request.read === void 0 || canonicalJson(request.read) === canonicalJson(old.Read ?? []));
  const read2 = unchanged ? old.Read : normalizeRead(permission, request.read ?? old?.Read, context3.appCategory, request.read !== void 0);
  for (const k of c.requiredView)
    if (view3[k] == null)
      fail3("LayoutView.".concat(k, " is required for Type ").concat(actual, "."));
  for (const k of c.requiredExt)
    if (ext[k] == null)
      fail3("Ext1.".concat(k, " is required for Type ").concat(actual, "."));
  if (create) {
    const error2 = layoutSettingError(actual, view3);
    if (error2)
      fail3(error2);
    if (actual === 0 && Array.isArray(view3.layout) && !view3.layout.length)
      fail3("LayoutView.layout must contain at least one field for Type 0.");
    validateFieldContracts(actual, view3, context3.fields);
  }
  if (actual === 100 && (create || Object.hasOwn(request.settings, "ExternalSetting")) && view3.ExternalSetting != null) {
    if (!Array.isArray(view3.ExternalSetting))
      fail3("LayoutView.ExternalSetting must be an array for Calendar Type 100.");
    for (const source2 of view3.ExternalSetting) {
      if (!isObj2(source2))
        fail3("LayoutView.ExternalSetting entries must be objects.");
      const s = source2, mode = s.View ?? 1, has = s.ViewFormulas != null;
      if (mode === 2 && !has)
        fail3("Calendar ExternalSetting.View=2 requires ViewFormulas.");
      if (mode !== 2 && has)
        fail3("Calendar ExternalSetting.ViewFormulas is allowed only when View=2.");
    }
  }
  if (create && !present3(context3.generatedId))
    fail3("A fixed generated layout identity is required.");
  const definition = {
    ...create ? {} : structuredClone(old),
    LayoutID: create ? context3.generatedId : old.LayoutID,
    Type: actual,
    Title: request.title ?? (create ? "" : old.Title),
    LayoutView: view3,
    Ext1: ext,
    IsDefault: request.isDefault ?? old?.IsDefault ?? first,
    IsItemPerm: permission,
    ...read2 === void 0 ? {} : { Read: read2 }
  };
  for (const key2 of ["Read", "Ext2", "Ext3"])
    if (definition[key2] == null)
      delete definition[key2];
  validateAllLayouts([...context3.layouts.filter(function(v) {
    return v.LayoutID !== definition.LayoutID;
  }), definition], context3.listType, false);
  return { definition, formulas: metadataOnly ? [] : findLayoutFormulaTargets(view3, ext) };
}

// dist/core/domains/list/view-create.js
var systemFieldNames = { "-1": "ListDataID", "-2": "CreatedBy", "-3": "ModifiedBy", "-4": "Created", "-5": "Modified" };
function viewCreateFilterPath(input2) {
  return [0, 999, 104].includes(input2.layout?.type ?? 0) ? "/LayoutView/filter" : "/LayoutView/Filter";
}
function checkViewCreateInput(input2) {
  assertJson(input2);
  exact(input2, ["operation", "target", "owner", "metadataEvidence", "readActionHash", "fields", "title", "url", "isItemPerm", "read", "columns", "sort", "query", "filter", "fixedKeys"], ["isDefault", "layout"], "create");
  requireValue(input2.operation === "Create", "ViewModeUnsupported", "operation");
  exact(input2.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
  int64(input2.target.applicationId);
  int64(input2.target.listId);
  int64(input2.target.objectId);
  exact(input2.owner, ["applicationId", "listId", "listSetId", "listType", "scope"], [], "owner");
  requireValue((input2.target.listType === 1 || input2.target.listType === 16 && input2.layout !== void 0) && input2.owner.listType === input2.target.listType && input2.owner.scope === "Application" && input2.owner.applicationId === input2.target.applicationId && input2.owner.listId === input2.target.listId, "ViewOwnerMismatch", "owner");
  text(input2.owner.listSetId, "listSetId");
  exact(input2.metadataEvidence, ["source", "contentHash", "complete"], [], "metadataEvidence");
  requireValue(["HostRead", "McpRead"].includes(input2.metadataEvidence.source) && input2.metadataEvidence.complete === true, "UntrustedMetadata", "metadataEvidence");
  sha256(input2.metadataEvidence.contentHash);
  sha256(input2.readActionHash);
  exact(input2.fields, ["listId", "values"], [], "fields");
  requireValue(input2.fields.listId === input2.target.listId && Array.isArray(input2.fields.values), "FieldSourceMismatch", "fields");
  const names3 = /* @__PURE__ */ new Set(), ids = /* @__PURE__ */ new Set();
  for (const field3 of input2.fields.values) {
    exact(field3, ["fieldId", "displayName", "fieldName", "type", "rules"], [], "field");
    const name = text(field3.fieldName, "fieldName"), rawId = text(field3.fieldId, "fieldId");
    const id10 = rawId.startsWith("-") ? rawId : int64(rawId);
    if (id10.startsWith("-"))
      requireValue(systemFieldNames[id10] === name, "UnsupportedSystemFieldBinding", "fields");
    text(field3.displayName, "displayName");
    text(field3.type, "type");
    requireValue(!ids.has(id10) && !names3.has(name), "DuplicateField", "fields");
    names3.add(name);
    ids.add(id10);
  }
  if (Object.hasOwn(input2, "isDefault"))
    requireValue(typeof input2.isDefault === "boolean", "InvalidDefaultView", "isDefault");
  text(input2.title, "title");
  text(input2.url, "url");
  requireValue(typeof input2.isItemPerm === "boolean" && Array.isArray(input2.read) && (input2.isItemPerm || input2.read.length === 0), "InvalidViewRead", "read");
  const principals = /* @__PURE__ */ new Set();
  for (const p of input2.read) {
    exact(p, ["ID", "Type"], [], "read");
    int64(p.ID);
    requireValue([1, 2, 3].includes(p.Type) && !principals.has(p.Type + ":" + p.ID), "InvalidViewPrincipal", "read");
    principals.add(p.Type + ":" + p.ID);
  }
  requireValue(Array.isArray(input2.columns) && (input2.layout !== void 0 || input2.columns.length > 0) && Array.isArray(input2.sort) && input2.sort.length <= 2 && Array.isArray(input2.query), "InvalidViewShape", "layout/sort/query");
  const selected = /* @__PURE__ */ new Set(), mobile = /* @__PURE__ */ new Set();
  for (const c of input2.columns) {
    exact(c, ["fieldName", "show", "mobile"], [], "columns");
    requireValue(names3.has(c.fieldName) && !selected.has(c.fieldName), "UnknownOrDuplicateField", "columns");
    selected.add(c.fieldName);
    requireValue(typeof c.show === "boolean" && Number.isInteger(c.mobile) && c.mobile >= 0 && c.mobile <= 5 && (c.mobile === 0 || !mobile.has(c.mobile)), "InvalidColumnSetting", "columns");
    if (c.mobile)
      mobile.add(c.mobile);
  }
  const sorts = /* @__PURE__ */ new Set();
  for (const s of input2.sort) {
    exact(s, ["fieldName", "descending"], [], "sort");
    requireValue(names3.has(s.fieldName) && !sorts.has(s.fieldName) && typeof s.descending === "boolean", "InvalidSort", "sort");
    sorts.add(s.fieldName);
  }
  requireValue(input2.query.every(function(name) {
    return names3.has(name);
  }) && new Set(input2.query).size === input2.query.length, "InvalidQuery", "query");
  requireValue(Array.isArray(input2.fixedKeys), "InvalidFixedKeys", "fixedKeys");
  const keys = input2.fixedKeys.map(filterKey);
  requireValue(new Set(keys).size === keys.length, "DuplicateFilterKey", "fixedKeys");
  requireValue(input2.filter.operation === "create", "InvalidFilterMode", "filter.operation");
  if (input2.layout) {
    exact(input2.layout, ["type", "settings", "context"], [], "layout");
    exact(input2.layout.context, ["fields", "layouts", "viewIndex"], ["appCategory"], "layout.context");
    requireValue(supportedLayoutTypes(input2.target.listType).includes(input2.layout.type), "UnsupportedViewType", "layout.type");
    object(input2.layout.settings, "layout.settings");
    requireValue(input2.columns.length === 0 && input2.sort.length === 0 && input2.query.length === 0, "AmbiguousLayoutSettings", "columns/sort/query");
    requireValue(Array.isArray(input2.layout.context.fields) && Array.isArray(input2.layout.context.layouts) && Array.isArray(input2.layout.context.viewIndex), "IncompleteLayoutContext", "layout.context");
    const native2 = input2.layout.context.fields;
    for (const field3 of input2.fields.values) {
      const matches6 = native2.filter(function(f) {
        return f.FieldID === field3.fieldId;
      });
      requireValue(matches6.length === 1 && matches6[0].FieldName === field3.fieldName && matches6[0].Type === field3.type && matches6[0].DisplayName === field3.displayName && canonicalJson(matches6[0].Rules) === canonicalJson(field3.rules), "LayoutFieldSourceMismatch", "layout.context.fields");
    }
  }
}
function buildViewCreate(input2, resources3 = []) {
  if (input2.layout) {
    const settings3 = structuredClone(input2.layout.settings);
    const ext = settings3.Ext1 === void 0 ? {} : object(settings3.Ext1, "settings.Ext1");
    requireValue(ext.Url === void 0 || ext.Url === input2.url, "AmbiguousLayoutSettings", "url");
    settings3.Ext1 = { ...ext, Url: input2.url };
    const { fields: fields3, viewIndex } = input2.layout.context;
    if (input2.target.listType === 1 && input2.layout.type === 0 && (input2.isDefault ?? viewIndex.length === 0) && !Object.hasOwn(settings3, "layout")) {
      const selected = selectDefaultViewFields(1, fields3);
      const title = fields3.find(function(field3) {
        return field3.InternalName === "Title";
      });
      if (title && !selected.includes(title))
        selected.unshift(title);
      settings3.layout = defaultViewColumns(selected);
    }
    const configured = configureLayout({
      operation: "create",
      type: input2.layout.type,
      settings: settings3,
      title: input2.title,
      isItemPerm: input2.isItemPerm,
      read: input2.read,
      ...input2.isDefault === void 0 ? {} : { isDefault: input2.isDefault }
    }, { ...input2.layout.context, listType: input2.target.listType, generatedId: input2.target.objectId, resources: resources3 });
    requireValue(configured.formulas.length === 0, "LayoutFormulaPending", "layout.settings");
    const target6 = resolveDataFilterTarget(configured.definition, viewCreateFilterPath(input2));
    const changed4 = mutateFilter(void 0, input2.filter, "create", input2.fields.values, input2.fixedKeys);
    resolveFilterMetadata(changed4.nodes, void 0, input2.fields.values);
    target6.parent[target6.property] = changed4.nodes;
    return { definition: target6.root, allocatedKeys: changed4.allocatedKeys };
  }
  const fields2 = new Map(input2.fields.values.map(function(f) {
    return [f.fieldName, f];
  }));
  const changed3 = mutateFilter(void 0, input2.filter, "create", input2.fields.values, input2.fixedKeys);
  resolveFilterMetadata(changed3.nodes, void 0, input2.fields.values);
  const definition = {
    LayoutID: input2.target.objectId,
    Type: 0,
    Title: input2.title,
    LayoutView: {
      layout: input2.columns.map(function(c, i) {
        const f = fields2.get(c.fieldName);
        return buildViewColumn(f, c.show, i + 1, c.mobile);
      }),
      sort: input2.sort.map(function(s) {
        return { SortName: s.fieldName, SortByDesc: s.descending };
      }),
      query: input2.query.map(function(name) {
        const f = fields2.get(name);
        return { FieldName: f.fieldName, ID: f.fieldId, Name: f.displayName, Type: f.type };
      }),
      filter: changed3.nodes
    },
    Ext1: { Url: input2.url },
    IsDefault: input2.isDefault ?? false,
    IsItemPerm: input2.isItemPerm,
    Read: structuredClone(input2.read)
  };
  return { definition, allocatedKeys: changed3.allocatedKeys };
}
function finishViewCreate(input2, built, resources3, validator2, dateEnvironment) {
  validateViewDefinitionFilter(input2.target, input2.fields.values, built.definition, validator2, viewCreateFilterPath(input2), dateEnvironment);
  const expected = buildViewCreate(input2, resources3);
  requireValue(canonicalJson(built.definition) === canonicalJson(expected.definition) && canonicalJson(built.allocatedKeys) === canonicalJson(expected.allocatedKeys), "CreateDefinitionMismatch", "definition");
  const paths2 = Object.keys(built.definition).map(function(key2) {
    return "/" + key2;
  });
  const referencedNames = /* @__PURE__ */ new Set([...input2.columns.map(function(c) {
    return c.fieldName;
  }), ...input2.query, ...input2.sort.map(function(s) {
    return s.fieldName;
  })]);
  if (input2.layout) {
    const view3 = object(built.definition.LayoutView, "LayoutView");
    const ext = object(built.definition.Ext1, "Ext1");
    const add = function(value) {
      if (typeof value === "string")
        referencedNames.add(value);
      else if (value && !Array.isArray(value) && typeof value === "object" && typeof value.FieldName === "string")
        referencedNames.add(value.FieldName);
    };
    for (const key2 of ["layout", "query"])
      if (Array.isArray(view3[key2]))
        view3[key2].forEach(add);
    for (const key2 of ["sort", "Sort"])
      if (Array.isArray(view3[key2]))
        for (const sort of view3[key2])
          add(object(sort, key2).SortName);
    for (const key2 of ["ColorClass", "TitleField", "ImageField", "SummaryField", "TaskNameField", "StartDateField", "EndDateField", "GroupByField"])
      add(view3[key2]);
    if ([100, 102].includes(built.definition.Type))
      Object.values(object(view3.Columns, "Columns")).forEach(function(v) {
        return add(v);
      });
    if (Array.isArray(view3.OtherField))
      view3.OtherField.forEach(add);
    for (const key2 of ["TitleField", "CoverField", "CategoryField"])
      add(ext[key2]);
    if (Array.isArray(view3.rowColor))
      for (const color2 of view3.rowColor) {
        const rules2 = object(color2, "rowColor").r;
        if (Array.isArray(rules2))
          for (const rule of rules2)
            add(object(rule, "rowColor.r").FieldName);
      }
  }
  const nodes2 = resolveDataFilterTarget(built.definition, viewCreateFilterPath(input2)).current;
  for (const node2 of nodes2) {
    const leaves2 = Array.isArray(node2.conditions) && node2.conditions.length ? node2.conditions : [node2];
    for (const leaf of leaves2)
      referencedNames.add(text(object(leaf, "filter").left, "filter.left"));
  }
  const result2 = candidate({
    objectKind: "View",
    operation: "Create",
    target: input2.target,
    definition: built.definition,
    changedPaths: paths2,
    references: input2.fields.values.filter(function(f) {
      return referencedNames.has(f.fieldName) && !f.fieldId.startsWith("-");
    }).map(function(f) {
      return { id: int64(f.fieldId), kind: "Field", ownerId: input2.target.listId };
    }),
    resources: resources3
  });
  return { candidate: result2, diffPaths: paths2, allocatedKeys: built.allocatedKeys, projectionIgnored: [], payloadRemoved: [] };
}

// dist/core/domains/list/radio-choices.js
var palette = ["#1677ff", "#13c2c2", "#52c41a", "#faad14", "#fa541c", "#f5222d", "#722ed1", "#eb2f96"];
var record16 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var text4 = function(value) {
  return typeof value === "string" && !isBuilderWhitespace(value);
};
function radioChoiceColors(rules2, baseline, uuid2, fail7) {
  if (rules2.options != null)
    fail7("radio Rules.options is not supported; use Rules.choices.");
  if (!["choices", "show_color", "color_choices"].some(function(key2) {
    return Object.hasOwn(rules2, key2);
  }))
    return;
  const read2 = function(key2) {
    return Object.hasOwn(rules2, key2) ? rules2[key2] : baseline?.[key2];
  };
  const choices = read2("choices"), enabled = read2("show_color");
  if (rules2.choices != null && !Array.isArray(rules2.choices))
    fail7("radio Rules.choices must be an array of non-empty strings.");
  if (Array.isArray(choices) && !choices.every(text4))
    fail7("radio Rules.choices entries must be non-empty strings; label/value objects are not supported.");
  if (enabled == null || enabled === false)
    return;
  if (enabled !== true)
    fail7("radio Rules.show_color must be a boolean.");
  if (!Array.isArray(choices) || !choices.length || !choices.every(text4))
    return fail7("radio Rules.show_color requires a non-empty Rules.choices array.");
  const requested = /* @__PURE__ */ new Map(), existing = /* @__PURE__ */ new Map();
  if (Object.hasOwn(rules2, "color_choices")) {
    if (!Array.isArray(rules2.color_choices))
      return fail7("radio Rules.color_choices must be an array.");
    for (const item3 of rules2.color_choices) {
      if (!record16(item3) || typeof item3.value !== "string" || requested.has(item3.value))
        return fail7("Each radio color must identify one unique choice by value.");
      requested.set(item3.value, item3);
    }
  }
  if (Array.isArray(baseline?.color_choices))
    for (const item3 of baseline.color_choices) {
      if (record16(item3) && typeof item3.value === "string")
        existing.set(item3.value, existing.has(item3.value) ? null : item3);
    }
  const colors = choices.map(function(value, index2) {
    const item3 = structuredClone(existing.get(value) ?? { value }), change = requested.get(value);
    existing.delete(value);
    requested.delete(value);
    item3.key ??= uuid2();
    if (change && Object.hasOwn(change, "color")) {
      if (!record16(change.color) || !text4(change.color.background) || !text4(change.color.color))
        return fail7("Each radio color requires background and foreground color strings.");
      item3.color = structuredClone(change.color);
    }
    item3.color ??= { background: palette[index2 % palette.length], color: "#ffffff" };
    return item3;
  });
  if (requested.size)
    fail7("radio Rules.color_choices contains an unknown choice.");
  return colors;
}

// dist/core/domains/list/field-rules.js
var record17 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var nonblank3 = function(value) {
  return typeof value === "string" && !isBuilderWhitespace(value);
};
function dataListLookupSourceIssue(rules2, integerToken = true) {
  if (!record17(rules2))
    return { path: "Rules", message: "Specify the source list and display field when creating a Lookup field." };
  const appId = rules2.appid;
  if (!integerToken || typeof appId !== "number" || !Number.isInteger(appId) || appId < -2147483648 || appId > 2147483647)
    return { path: "Rules.appid", message: "Specify the AppID of the Lookup source list." };
  for (const property2 of ["listid", "listsetid", "listfield"])
    if (!nonblank3(rules2[property2]))
      return { path: "Rules.".concat(property2), message: "Specify the Lookup source ".concat(property2, ".") };
}
var FieldRulesError = class extends ProtocolError {
  details;
  constructor(type2, path, message, allowed2, sample2) {
    super("datalist_field_rules_invalid", message);
    this.message = message;
    this.details = {
      fieldType: type2,
      invalidPath: path,
      allowedRules: fieldRuleContracts(allowed2),
      sampleRules: structuredClone(sample2 ?? null),
      retryInstruction: "Correct invalidPath using allowedRules and sampleRules, preserving unrecognized properties. Formula-backed values must be delegated to the Formula Agent."
    };
  }
};
function fieldRuleContracts(allowed2) {
  return Object.entries(allowed2).map(function([name, node2]) {
    const contract3 = record17(node2) ? node2 : {};
    return {
      name,
      valueType: typeof contract3.valueType === "string" ? contract3.valueType : null,
      description: typeof contract3.description === "string" ? contract3.description : null,
      enumValues: record17(contract3.enum) ? Object.keys(contract3.enum) : null,
      properties: record17(contract3.properties) ? fieldRuleContracts(contract3.properties) : null
    };
  });
}
function validateDataListFieldRules(type2, rules2, resources3, options = {}) {
  assertJson(rules2);
  if (record17(rules2) && Object.keys(rules2).length === 0)
    return;
  const schema3 = object(JSON.parse(requireFixedResource(resources3, "schemas/datalist/field/".concat(type2, "/schema.json"), "Schema").content), "schema");
  const allowed2 = object(object(object(schema3.configurations, "configurations").Rules, "Rules").properties, "properties");
  const fail7 = function(path, message) {
    throw new FieldRulesError(type2, path, message, allowed2, options.sampleRules);
  };
  if (!record17(rules2))
    fail7("Rules", "Data List field Rules must be a JSON object.");
  const requested = rules2, baseline = record17(options.baselineRules) ? options.baselineRules : void 0;
  const same17 = function(a, b) {
    return canonicalJson(a ?? null) === canonicalJson(b ?? null);
  };
  const changed3 = function(...keys) {
    return !baseline || keys.some(function(key2) {
      return !same17(requested[key2], baseline[key2]);
    });
  };
  function stringArray(value, path, emptyMessage, entryMessage) {
    if (!Array.isArray(value))
      fail7(path, emptyMessage);
    if (!value.every(nonblank3))
      fail7(path, entryMessage);
  }
  if (type2 === "radio" && changed3("choices") && Object.hasOwn(requested, "choices"))
    stringArray(requested.choices, "Rules.choices", "Rules.choices must be an array of non-empty strings.", "Rules.choices entries must be non-empty strings; label/value objects are not supported.");
  if (type2 === "richtext" && changed3("richtext-type", "richtext-choose-toolbar")) {
    const custom = requested["richtext-type"] === "custom", has = Object.hasOwn(requested, "richtext-choose-toolbar");
    if (has && !custom)
      fail7("Rules.richtext-choose-toolbar", "Rules.richtext-choose-toolbar is allowed only when Rules.richtext-type is 'custom'.");
    if (custom)
      stringArray(requested["richtext-choose-toolbar"], "Rules.richtext-choose-toolbar", "Rules.richtext-type 'custom' requires Rules.richtext-choose-toolbar as a string array.", "Rules.richtext-choose-toolbar entries must be non-empty strings.");
  }
  if (type2 === "rate" && changed3("rate-type", "icon")) {
    const custom = requested["rate-type"] === "custom";
    if (Object.hasOwn(requested, "icon") && !custom)
      fail7("Rules.icon", "Rules.icon is allowed only when Rules.rate-type is 'custom'.");
    if (custom && !nonblank3(requested.icon))
      fail7("Rules.icon", "Rules.rate-type 'custom' requires a non-empty FontAwesome class in Rules.icon.");
  }
  if (type2 === "list" && changed3("list-variables") && Object.hasOwn(requested, "list-variables")) {
    const variables6 = requested["list-variables"];
    if (!Array.isArray(variables6) || variables6.length === 0)
      fail7("Rules.list-variables", "Rules.list-variables must be a non-empty array.");
    for (const [index2, entry] of variables6.entries()) {
      const path = "Rules.list-variables[".concat(index2, "]");
      if (!record17(entry))
        fail7(path, "".concat(path, " must be an object."));
      const variable5 = entry;
      if (!nonblank3(variable5.idx))
        fail7("".concat(path, ".idx"), "".concat(path, ".idx must be a non-empty string."));
      if (!isNativeGuid(String(variable5.idx)))
        fail7("".concat(path, ".idx"), "".concat(path, ".idx must be a UUID."));
      for (const key2 of ["id", "name", "type"])
        if (!nonblank3(variable5[key2]))
          fail7("".concat(path, ".").concat(key2), "".concat(path, ".").concat(key2, " must be a non-empty string."));
      const childType = trimBuilderWhitespace(String(variable5.type));
      if (!["text", "number", "boolean", "date", "file", "metadata", "user", "costcenter", "groupselect", "location", "lookup", "img", "mutiple-metadata"].includes(childType))
        fail7("".concat(path, ".type"), "".concat(path, ".type is not a supported list-variable type."));
      if (typeof variable5.editable !== "boolean")
        fail7("".concat(path, ".editable"), "".concat(path, ".editable must be a boolean."));
      if (Object.hasOwn(variable5, "displayFieldName") && !nonblank3(variable5.displayFieldName))
        fail7("".concat(path, ".displayFieldName"), "".concat(path, ".displayFieldName must be a non-empty FieldName string."));
      if (!Object.hasOwn(variable5, "value")) {
        if (["metadata", "mutiple-metadata", "lookup"].includes(childType))
          fail7("".concat(path, ".value"), "".concat(path, ".value is required when type is '").concat(childType, "'."));
        continue;
      }
      let value = variable5.value;
      if (childType === "lookup" && typeof value === "string") {
        try {
          value = JSON.parse(value);
        } catch {
          fail7("".concat(path, ".value"), "".concat(path, ".value must be a JSON object for lookup fields."));
        }
      }
      if (!record17(value))
        fail7("".concat(path, ".value"), "".concat(path, ".value must be an object."));
      const source2 = value;
      if (["metadata", "mutiple-metadata"].includes(childType) && (!(typeof source2.source === "string" && ["0", "app"].includes(source2.source)) || !nonblank3(source2.categoryId)))
        fail7("".concat(path, ".value"), "".concat(path, ".value requires source ('0' or 'app') and non-empty categoryId."));
      if (childType === "lookup" && !nonblank3(source2.ListID))
        fail7("".concat(path, ".value.ListID"), "".concat(path, ".value.ListID must be a non-empty string."));
    }
  }
  function visit(value, contracts, path, original) {
    for (const [name, item3] of Object.entries(value)) {
      if (original && Object.hasOwn(original, name) && same17(item3, original[name]))
        continue;
      const contract3 = contracts[name];
      if (!record17(contract3))
        continue;
      const location = "".concat(path, ".").concat(name), formula = contract3.isFormula === true;
      if (formula && !options.allowFormulaValues)
        fail7(location, "".concat(location, " is formula-backed and must be configured through a Formula Agent."));
      if (item3 === null)
        fail7(location, "".concat(location, " cannot be null."));
      const kind3 = contract3.valueType;
      const valid = kind3 === "string" ? typeof item3 === "string" : kind3 === "boolean" ? typeof item3 === "boolean" : kind3 === "number" ? typeof item3 === "number" : kind3 === "array" ? Array.isArray(item3) : kind3 === "object" ? record17(item3) : kind3 === "enum" ? !record17(item3) && !Array.isArray(item3) : true;
      if (!valid)
        fail7(location, "".concat(location, " must have Schema valueType '").concat(kind3, "'."));
      if (formula && options.allowFormulaValues && Array.isArray(item3) && item3.length === 0)
        fail7(location, "".concat(location, " must contain a non-empty formula token array."));
      if (record17(contract3.properties) && record17(item3))
        visit(item3, contract3.properties, location, record17(original?.[name]) ? original[name] : void 0);
      if (kind3 === "enum" && record17(contract3.enum) && !Object.hasOwn(contract3.enum, JSON.stringify(item3).replace(/^"|"$/g, "")))
        fail7(location, "".concat(location, " must be one of: ").concat(Object.keys(contract3.enum).join(", "), "."));
    }
  }
  visit(requested, allowed2, "Rules", baseline);
}

// dist/core/domains/list/field-date-default.js
var datePickerMode = "date_type";
var datePickerTimeZoneResource = "timezone/timezone.json";
var unixEpochTicks = 621355968000000000n;
var utcOffset = function() {
  return { offsetTicks: "0" };
};
function zoneCandidates(timeZone) {
  if (typeof timeZone === "string") {
    const zone = trimBuilderWhitespace(timeZone);
    if (!zone.startsWith("{"))
      return zone ? [zone] : [];
    try {
      timeZone = JSON.parse(zone);
    } catch {
      return [];
    }
  }
  if (timeZone === null || typeof timeZone !== "object")
    return [];
  const profile = timeZone;
  return [profile.fe, profile.be].flatMap(function(value) {
    return typeof value === "string" && !isBuilderWhitespace(value) ? [trimBuilderWhitespace(value)] : [];
  });
}
function zoneFormat(zone) {
  if (/^[+-]/.test(zone))
    return void 0;
  try {
    return new Intl.DateTimeFormat("en", { timeZone: zone, calendar: "gregory", numberingSystem: "latn", year: "numeric", month: "2-digit", day: "2-digit" });
  } catch (error2) {
    if (!(error2 instanceof RangeError))
      throw error2;
  }
}
function timeZoneFormat(timeZone, loadZones) {
  let zones;
  for (const candidate2 of zoneCandidates(timeZone)) {
    const direct2 = zoneFormat(candidate2);
    if (direct2)
      return direct2;
    zones ??= loadZones();
    if (!Array.isArray(zones))
      continue;
    const mapped = zones.find(function(entry) {
      return typeof entry?.be === "string" && entry.be.toLowerCase() === candidate2.toLowerCase();
    });
    const format = typeof mapped?.fe === "string" ? zoneFormat(mapped.fe) : void 0;
    if (format)
      return format;
  }
}
function validateSpecifiedDatePickerDefault(defaultValue2, invalid13) {
  if (typeof defaultValue2 === "string" && readNativeJsonDateTimeOffsetToken(JSON.stringify(defaultValue2), utcOffset))
    return defaultValue2;
  return invalid13("DefaultValue", "Rules.date_type '1' requires a valid ISO date in DefaultValue.");
}
function resolveDatePickerDefault(mode, defaultValue2, context3, loadZones, invalid13) {
  if (mode === "none")
    return void 0;
  if (mode === "1")
    return validateSpecifiedDatePickerDefault(defaultValue2, invalid13);
  if (mode !== "0")
    return invalid13("Rules.date_type", "Rules.date_type must be the string 'none', '0', or '1'.");
  const timestamp = context3.currentTime;
  const parsed = typeof timestamp === "string" ? readNativeJsonDateTimeOffsetToken(JSON.stringify(timestamp), utcOffset) : void 0;
  if (!parsed)
    return invalid13("DefaultValue", "The run context currentTime must be a valid ISO date-time for a 'today' default.");
  const format = timeZoneFormat(context3.timeZone, loadZones);
  if (!format)
    return writeNativeJsonDateTimeOffset(parsed).slice(1, 11);
  const ticks = parsed.utcTicks - unixEpochTicks;
  const utcMilliseconds = Number((ticks < 0n ? ticks - 9999n : ticks) / 10000n);
  const parts2 = new Map(format.formatToParts(utcMilliseconds).map(function(part2) {
    return [part2.type, part2.value];
  }));
  return "".concat(parts2.get("year").padStart(4, "0"), "-").concat(parts2.get("month"), "-").concat(parts2.get("day"));
}

// dist/core/domains/list/field-lookup.js
var ancillary = ["list_tooltip_field", "sort-first", "sort-second", "search-fields", "addition"];
var isArray = function(node2) {
  return node2 instanceof NativeJsonDomArray || Array.isArray(node2);
};
var isObject3 = function(node2) {
  return node2 instanceof NativeJsonDomObject || node2 !== null && typeof node2 === "object" && !(node2 instanceof NativeJsonDomNode) && !Array.isArray(node2);
};
var get = function(owner, key2) {
  return owner instanceof NativeJsonDomObject ? owner.get(key2) : Object.hasOwn(owner, key2) ? owner[key2] : null;
};
var at4 = function(array11, index2) {
  return array11 instanceof NativeJsonDomArray ? array11.get(index2) : array11[index2];
};
var count = function(array11) {
  return array11 instanceof NativeJsonDomArray ? array11.count : array11.length;
};
function setString(owner, key2, value) {
  if (owner instanceof NativeJsonDomNode)
    owner.set(key2, NativeJsonDomValue.create(value, nativeJsonDomTypes.string));
  else if (Array.isArray(owner))
    owner[key2] = value;
  else
    owner[key2] = value;
}
var string2 = function(node2) {
  if (typeof node2 === "string")
    return node2;
  if (!(node2 instanceof NativeJsonDomValue))
    return null;
  const value = node2.tryGetValue(nativeJsonDomTypes.string);
  return value.success && typeof value.value === "string" ? value.value : null;
};
var nodeText = function(node2) {
  return node2 === null ? null : string2(node2) ?? (node2 instanceof NativeJsonDomNode ? node2.toJsonString() : JSON.stringify(node2));
};
var fieldName2 = function(node2) {
  const value = string2(node2);
  return value === null || isBuilderWhitespace(value) ? null : trimBuilderWhitespace(value);
};
function rejectDirectFieldLookupFilter(requested, fail7) {
  if (requested?.tryGetProperty("listfilter") !== void 0)
    fail7("Rules.listfilter", "Configure Lookup filters through data_filter_configure.");
}
function validateFieldLookupRebind(rules2, original, changes, requested, fail7) {
  const previous = nodeText(original === null ? null : get(original, "listid"));
  if (previous === null || isBuilderWhitespace(previous) || /^0+$/.test(previous) || previous === nodeText(get(rules2, "listid")))
    return;
  const filter2 = get(rules2, "listfilter");
  if (isArray(filter2) && count(filter2) > 0)
    fail7("Rules.listfilter", "Clear the existing Lookup filter before changing the source list, then configure the filter against the new source through data_filter_configure.");
  for (const property2 of ancillary) {
    if (requested?.tryGetProperty(property2)?.valueKind !== "Null")
      continue;
    if (rules2 instanceof NativeJsonDomObject)
      rules2.remove(property2);
    else
      delete rules2[property2];
  }
  if (get(changes, "listfield") === null || fieldName2(get(rules2, "listfield")) === null)
    fail7("Rules.listfield", "Specify the display field of the new Lookup source list.");
  const requireReference = function(path, node2, change) {
    if (change === null && (isArray(node2) ? count(node2) > 0 : isObject3(node2) || fieldName2(node2) !== null))
      fail7("Rules.".concat(path.replace("/", ".")), "Specify or clear the Lookup ".concat(path, " setting when changing the source list."));
  };
  requireReference("list_tooltip_field", get(rules2, "list_tooltip_field"), get(changes, "list_tooltip_field"));
  for (const property2 of ["sort-first", "sort-second"]) {
    const sort = get(rules2, property2), sortChange = get(changes, property2);
    if (isObject3(sort))
      requireReference("".concat(property2, "/SortName"), get(sort, "SortName"), isObject3(sortChange) ? get(sortChange, "SortName") : null);
  }
  for (const property2 of ["search-fields", "addition"])
    requireReference(property2, get(rules2, property2), get(changes, property2));
}
function addReference(references2, owner, key2, path) {
  const name = fieldName2(get(owner, key2));
  if (name !== null)
    references2.push({ name, path, set: function(value) {
      return setString(owner, key2, value);
    } });
}
function sourceBinding(rules2, requested, fail7) {
  const includes = function(name) {
    return requested?.tryGetProperty(name) !== void 0;
  };
  const sourceChanged = requested === null || ["listid", "appid", "listsetid"].some(includes);
  const references2 = [];
  for (const name of ["listfield", "list_tooltip_field"])
    if (sourceChanged || includes(name))
      addReference(references2, rules2, name, "Rules.".concat(name));
  for (const name of ["sort-first", "sort-second"]) {
    const sort = get(rules2, name);
    if ((sourceChanged || includes(name)) && isObject3(sort))
      addReference(references2, sort, "SortName", "Rules.".concat(name, ".SortName"));
  }
  const search = get(rules2, "search-fields");
  if ((sourceChanged || includes("search-fields")) && isArray(search))
    for (let index2 = 0; index2 < count(search); index2++) {
      const name = string2(at4(search, index2)), path = "Rules.search-fields[".concat(index2, "]");
      if (name === null || isBuilderWhitespace(name))
        fail7(path, "Each Lookup search field must be a non-empty source field reference.");
      const position = index2;
      references2.push({ name, path, set: function(value) {
        return setString(search, position, value);
      } });
    }
  const listId = nodeText(get(rules2, "listid"));
  const addition = get(rules2, "addition");
  if ((sourceChanged || includes("addition")) && isArray(addition) && listId !== null && !isBuilderWhitespace(listId))
    for (let index2 = 0; index2 < count(addition); index2++) {
      const mapping2 = at4(addition, index2);
      if (isObject3(mapping2))
        addReference(references2, mapping2, "FieldName", "Rules.addition[".concat(index2, "].FieldName"));
    }
  if (references2.length === 0)
    return [];
  if (listId === null || isBuilderWhitespace(listId))
    fail7("Rules.listid", "Specify the source list before configuring Lookup source fields.");
  return [{ listId, appId: get(rules2, "appid"), listSetId: get(rules2, "listsetid"), path: "Rules.", references: references2 }];
}
function sublistBindings(rules2) {
  const variables6 = get(rules2, "list-variables");
  if (!isArray(variables6))
    return [];
  const result2 = [];
  const display = function(node2) {
    return isObject3(node2) ? fieldName2(get(node2, "FieldName")) ?? fieldName2(get(node2, "fieldName")) : fieldName2(node2);
  };
  for (let index2 = 0; index2 < count(variables6); index2++) {
    const variable5 = at4(variables6, index2);
    if (!isObject3(variable5) || string2(get(variable5, "type")) !== "lookup")
      continue;
    const raw3 = get(variable5, "value");
    let value = isObject3(raw3) ? raw3 : null;
    const encoded = fieldName2(raw3);
    if (encoded !== null) {
      try {
        const parsed = variable5 instanceof NativeJsonDomObject ? NativeJsonDomNode.parse(encoded, void 0, {}, variable5.hashContext) : JSON.parse(encoded);
        if (isObject3(parsed))
          value = parsed;
      } catch (error2) {
        if (!(error2 instanceof NativeJsonParseError || error2 instanceof SyntaxError))
          throw error2;
      }
    }
    if (value === null)
      continue;
    const name = display(get(variable5, "displayFieldName")) ?? ["displayFieldName", "listfield", "listField", "displayField"].map(function(property2) {
      return display(get(value, property2));
    }).find(function(reference) {
      return reference !== null;
    });
    const listId = fieldName2(get(value, "ListID")), path = "Rules.list-variables[".concat(index2, "]");
    if (!name || listId === null)
      continue;
    result2.push({
      listId,
      appId: get(value, "AppID"),
      listSetId: get(value, "ListSetID"),
      path: "".concat(path, ".value."),
      sublist: true,
      references: [{ name, path: "".concat(path, ".displayFieldName"), set: function(resolved) {
        return setString(variable5, "displayFieldName", resolved);
      } }]
    });
  }
  return result2;
}
function collectFieldLookupBindings(type2, rules2, requested, fail7) {
  if (type2 === "lookup")
    return sourceBinding(rules2, requested, fail7);
  if (type2 === "list" && (requested === null || requested.tryGetProperty("list-variables") !== void 0))
    return sublistBindings(rules2);
  return [];
}
function applyFieldLookupBinding(binding3, metadata2, fail7) {
  const { listId, path, sublist, appId, listSetId, references: references2 } = binding3;
  const listKey = sublist ? "ListID" : "listid", appKey = sublist ? "AppID" : "appid", setKey = sublist ? "ListSetID" : "listsetid";
  if (metadata2?.ListId !== listId || metadata2.Fields === null)
    fail7(path + listKey, "Cannot verify the fields of Lookup source list '".concat(listId, "'."));
  if (appId !== null && nodeText(appId) !== String(metadata2.AppId))
    fail7(path + appKey, "The ".concat(appKey, " does not match Lookup source list '").concat(listId, "'."));
  if (listSetId !== null && nodeText(listSetId) !== metadata2.ListSetId)
    fail7(path + setKey, "The ".concat(setKey, " does not match Lookup source list '").concat(listId, "'."));
  for (const { name, path: fieldPath, set: set2 } of references2) {
    const matches6 = /* @__PURE__ */ new Set();
    for (const field3 of metadata2.Fields)
      if (field3 !== null && (field3.FieldName === name || field3.InternalName === name))
        matches6.add(field3.FieldName);
    const [resolved] = matches6;
    if (matches6.size !== 1 || resolved == null)
      fail7(fieldPath, "Field '".concat(name, "' is missing or ambiguous in Lookup source list '").concat(listId, "'."));
    set2(resolved);
  }
}

// dist/core/domains/list/field-configure.js
var record18 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var nonblank4 = function(value) {
  return typeof value === "string" && !isBuilderWhitespace(value);
};
var DATA_LIST_FIELD_METADATA = {
  autonumber: ["Text", false, 3],
  checkbox: ["Text", true, 1],
  "cost-center-picker": ["Text", false, 1],
  currency: ["Decimal", false, 1],
  datepicker: ["Datetime", true, 1],
  "file-upload": ["Text", false, 1],
  hyperlink: ["Text", false, 1],
  "icon-upload": ["Text", false, 1],
  "identity-picker": ["Text", false, 1],
  input: ["Text", true, 1],
  input_number: ["Decimal", false, 1],
  list: ["Text", false, 1],
  "location-picker": ["Text", false, 1],
  lookup: ["Text", false, 1],
  metadata: ["Bigint", true, 1],
  "mutiple-metadata": ["Text", true, 1],
  "organization-picker": ["Text", false, 1],
  percent: ["Decimal", false, 1],
  radio: ["Text", true, 1],
  rate: ["Decimal", false, 1],
  richtext: ["Text", false, 1],
  signer: ["Text", false, 1],
  switch: ["Bit", false, 1],
  tag: ["Text", false, 1],
  textarea: ["Text", false, 1],
  time: ["Datetime", false, 1]
};
function merge(target6, changes) {
  for (const [key2, value] of Object.entries(changes)) {
    if (record18(target6[key2]) && record18(value))
      merge(target6[key2], value);
    else
      target6[key2] = structuredClone(value);
  }
}
function precision(rules2) {
  const value = rules2["rounded-to"];
  if (value == null)
    return;
  const normalized2 = typeof value === "string" && /^[0-9]+$/.test(value) ? Number(value) : value;
  requireValue(typeof normalized2 === "number" && Number.isInteger(normalized2) && normalized2 >= 0 && normalized2 <= 10, "datalist_field_invalid", "rules.rounded-to must be a string or number from 0 to 10.");
  rules2["rounded-to"] = String(normalized2);
}
function thousandths(rules2) {
  if (typeof rules2.displayThousandths === "number" && Number.isInteger(rules2.displayThousandths) && rules2.displayThousandths >= -2147483648 && rules2.displayThousandths <= 2147483647)
    rules2.displayThousandths = String(rules2.displayThousandths);
}
function percent(value, name) {
  let numeric;
  if (typeof value === "number")
    numeric = value;
  else {
    requireValue(nonblank4(value), "datalist_field_invalid", "".concat(name, " must be a number or a percentage such as '20%'."));
    let trimmed = trimBuilderWhitespace(value);
    const suffix = trimmed.endsWith("%");
    if (suffix)
      trimmed = trimBuilderWhitespace(trimmed.slice(0, -1));
    requireValue(/^[+-]?(?:[\d,]+(?:\.\d*)?|\.\d+)[+-]?$/.test(trimmed), "datalist_field_invalid", "".concat(name, " must be a number or a percentage such as '20%'."));
    if (/[+-]$/.test(trimmed))
      trimmed = trimmed.at(-1) + trimmed.slice(0, -1);
    numeric = Number(trimmed.replace(/,/g, ""));
    if (suffix || Math.abs(numeric) > 1)
      numeric /= 100;
  }
  requireValue(Number.isFinite(numeric), "datalist_field_invalid", name);
  return Math.abs(numeric) > 1 ? numeric / 100 : numeric;
}
function normalizeDataListFieldDefault(type2, value) {
  if (type2 === "switch") {
    const requested = typeof value === "boolean" ? String(value) : typeof value === "string" ? trimBuilderWhitespace(value).toLowerCase() : "";
    if (["true", "yes", "y", "1", "是", "是的", "对", "开启", "开", "启用"].includes(requested))
      return "true";
    if (["false", "no", "n", "0", "否", "不是", "不", "关闭", "关", "禁用"].includes(requested))
      return "false";
    throw new Error("switch defaultValue must clearly mean true/yes/是 or false/no/否.");
  }
  if (["organization-picker", "identity-picker", "location-picker"].includes(type2) && typeof value === "string" && (["CurrentUser", "当前用户"].includes(trimBuilderWhitespace(value)) || type2 === "organization-picker" && ["当前用户部门", "当前用户所属部门"].includes(trimBuilderWhitespace(value))))
    return "CurrentUser";
  return type2 === "percent" ? String(percent(value, "defaultValue")) : structuredClone(value);
}
var fileCategories = { doc: "word", docx: "word", xls: "excel", xlsx: "excel", ppt: "ppt", pptx: "ppt", pdf: "pdf", jpg: "img", jpeg: "img", png: "img", gif: "img", webp: "img", mp4: "video", mov: "video", avi: "video", mkv: "video", mp3: "audio", wav: "audio", aac: "audio", flac: "audio" };
function fileTypes(rules2) {
  const supplied = rules2.file_types, configured = record18(supplied) ? supplied : {}, requested = Array.isArray(supplied) ? supplied : configured.value;
  requireValue(Array.isArray(requested), "datalist_field_invalid", "file-upload Rules.file_types must be an array of extensions or an object with a value array.");
  const values3 = [], custom = [];
  for (const item3 of requested) {
    requireValue(nonblank4(item3), "datalist_field_invalid", "file-upload Rules.file_types.value entries must be non-empty strings.");
    const value = trimBuilderWhitespace(item3).toLowerCase(), category4 = ["word", "excel", "ppt", "pdf", "img", "video", "audio"].includes(value) ? value : fileCategories[value];
    if (category4) {
      if (!values3.includes(category4))
        values3.push(category4);
    } else if (value !== "other")
      custom.push(value.replace(/^\.+/, ""));
  }
  if (nonblank4(configured.cusValue))
    custom.push(...configured.cusValue.split(",").map(function(value) {
      return trimBuilderWhitespace(value).replace(/^\.+/, "").toLowerCase();
    }).filter(Boolean));
  const unique3 = [...new Set(custom)];
  requireValue(!requested.some(function(value) {
    return typeof value === "string" && value.toLowerCase() === "other";
  }) || unique3.length > 0, "datalist_field_invalid", "file-upload Rules.file_types.value 'other' requires Rules.file_types.cusValue.");
  if (unique3.length) {
    values3.push("other");
    configured.cusValue = unique3.join(",");
  } else
    delete configured.cusValue;
  configured.value = values3;
  rules2.file_types = configured;
  rules2.file_typeslimit = true;
}
function normalizeRequested(type2, rules2, create, uuid2, baseline) {
  const result2 = structuredClone(rules2);
  if (type2 === "calculated-column") {
    if (nonblank4(result2.calculated_result))
      result2.calculated_result = { type: result2.calculated_result };
    if (record18(result2.calculated_result) && result2.calculated_result.type === "textarea")
      result2.calculated_result.type = "text";
  }
  if (type2 === "autonumber") {
    for (const key2 of ["prefix", "suffix"])
      if (typeof result2[key2] === "string")
        result2[key2] = { value: result2[key2] };
  }
  if (type2 === "radio") {
    const colors = radioChoiceColors(result2, baseline, uuid2, function(message) {
      throw new ProtocolError("datalist_field_invalid", message);
    });
    if (colors)
      result2.color_choices = colors;
  }
  if (type2 === "file-upload") {
    if (result2.file_types != null)
      fileTypes(result2);
    else if (create)
      result2.file_typeslimit = false;
  }
  if (type2 === "lookup" && Array.isArray(result2.addition)) {
    for (const item3 of result2.addition)
      if (record18(item3))
        item3.IsShow ??= true;
  }
  if (type2 === "percent") {
    for (const key2 of ["number_min", "number_max"])
      if (result2[key2] != null)
        result2[key2] = percent(result2[key2], "rules.".concat(key2));
  }
  if (["input_number", "currency", "percent"].includes(type2))
    precision(result2);
  if (["input_number", "currency"].includes(type2))
    thousandths(result2);
  if (create && type2 === "list" && Array.isArray(result2["list-variables"]))
    result2["list-variables"] = result2["list-variables"].map(function(entry, index2) {
      if (!record18(entry) || Object.keys(entry).some(function(key2) {
        return !["idx", "id", "name", "type", "editable", "value", "displayFieldName"].includes(key2);
      }) || !Object.hasOwn(entry, "type") || !Object.hasOwn(entry, "editable"))
        return entry;
      const normalized2 = { idx: uuid2(), id: "field_".concat(index2 + 1), name: nonblank4(entry.name) ? trimBuilderWhitespace(entry.name) : "field".concat(index2 + 1), type: structuredClone(entry.type), editable: structuredClone(entry.editable) };
      for (const key2 of ["value", "displayFieldName"])
        if (entry[key2] != null)
          normalized2[key2] = structuredClone(entry[key2]);
      return normalized2;
    });
  return result2;
}
function validateListFieldCreateRules(change, resources3, uuid2) {
  const { type: type2, rules: rules2 } = change;
  if (change.defaultValue !== void 0)
    normalizeDataListFieldDefault(type2, change.defaultValue);
  if (rules2 === void 0)
    return;
  const normalized2 = normalizeRequested(type2, rules2, true, uuid2);
  validateDataListFieldRules(type2, normalized2, resources3, { allowFormulaValues: type2 === "calculated-column" });
}
function normalizeRules(field3, create) {
  const rules2 = object(field3.Rules, "Rules"), type2 = field3.Type;
  if (["input_number", "currency", "percent"].includes(type2)) {
    precision(rules2);
    rules2["rounded-to"] ??= "0";
    if (type2 !== "percent") {
      thousandths(rules2);
      rules2.displayThousandths ??= "0";
    }
    return;
  }
  if (create && ["radio", "checkbox"].includes(type2)) {
    rules2.displayStyle ??= "dropdown";
    return;
  }
  if (create && type2 === "file-upload") {
    if (rules2.file_types == null)
      rules2.file_typeslimit = false;
    return;
  }
  if (type2 === "calculated-column" && record18(rules2.calculated_result)) {
    const result2 = rules2.calculated_result;
    if (!record18(result2.attrs))
      result2.attrs = {};
    if (["number", "currency"].includes(String(result2.type))) {
      const attrs = result2.attrs;
      precision(attrs);
      attrs["rounded-to"] ??= "0";
      thousandths(attrs);
      attrs.displayThousandths ??= "0";
    }
  }
}
function configureDataListFields(input2) {
  assertJson(input2.fields);
  assertJson(input2.changes);
  requireValue(input2.changes.length > 0, "EmptyFieldsBatch", "changes");
  const fields2 = structuredClone(input2.fields), configured = [];
  for (const field3 of fields2) {
    field3.Rules ??= {};
    if (field3.DefaultValue == null)
      delete field3.DefaultValue;
  }
  for (const [changeIndex, change] of input2.changes.entries()) {
    requireValue(nonblank4(change.type), "InvalidString", "type");
    const type2 = trimBuilderWhitespace(change.type);
    requireValue(Object.hasOwn(DATA_LIST_FIELD_METADATA, type2) || type2 === "calculated-column", "UnsupportedFieldType", type2);
    const fieldName4 = nonblank4(change.fieldName) ? trimBuilderWhitespace(change.fieldName) : void 0;
    requireValue(!input2.createOnly || !fieldName4, "ExistingFieldOutsideCreateScope", "fieldName");
    const matches6 = fields2.filter(function(field4) {
      return field4.FieldName === fieldName4;
    });
    requireValue(!fieldName4 || matches6.length === 1, "FieldNotFoundOrAmbiguous", fieldName4 ?? "fieldName");
    const existing = fieldName4 ? matches6[0] : void 0, create = !existing;
    requireValue(create || change.internalName === void 0 || existing?.InternalName === change.internalName, "ImmutableFieldInternalName", "InternalName");
    requireValue(!create || change.displayName !== void 0 && change.internalName !== void 0, "FieldNamesRequired", "displayName/internalName");
    if (create && type2 === "lookup") {
      const issue3 = dataListLookupSourceIssue(change.rules);
      if (issue3)
        throw new FieldRulesError(type2, issue3.path, issue3.message, {});
    }
    const allocation = input2.allocations[changeIndex];
    let uuidIndex = 0;
    const uuid2 = function() {
      return text(allocation?.uuids?.[uuidIndex++], "allocatedUuid");
    };
    const sample2 = function() {
      const value = object(JSON.parse(requireFixedResource(input2.resources, "samples/datalist/field/".concat(type2, "/default.json"), "Sample").content), "sample");
      requireValue(value.Type === type2, "FieldSampleMismatch", type2);
      return value;
    };
    let field3 = existing ? structuredClone(existing) : sample2();
    if (create) {
      requireValue(allocation, "MissingFieldIdAllocation", type2);
      field3.FieldID = int64(allocation.fieldId);
      field3.DefaultValue = null;
      normalizeRules(field3, true);
    }
    const originalType = field3.Type;
    if (existing?.IsSystem) {
      requireValue(existing.FieldName === "Title", "SystemFieldProtected", fieldName4);
      requireValue(change.isUnique === void 0, "SystemTitleUniqueProtected", "IsUnique");
    }
    if (originalType !== type2) {
      requireValue(!(originalType === "input" && record18(field3.Rules) && field3.Rules.encrypt === true), "EncryptedFieldTypeImmutable", "Type");
      requireValue(["input", "radio"].includes(originalType) && ["input", "radio"].includes(type2) || ["input_number", "currency", "percent"].includes(originalType) && ["input_number", "currency", "percent"].includes(type2), "FieldTypeChangeNotAllowed", "Type");
      const replacement = sample2();
      for (const key2 of ["FieldID", "FieldName", "InternalName", "DisplayName", "IsUnique", "IsSystem"])
        replacement[key2] = structuredClone(field3[key2] ?? null);
      field3 = replacement;
    }
    if (change.displayName !== void 0) {
      requireValue(nonblank4(change.displayName), "InvalidString", "displayName");
      field3.DisplayName = trimBuilderWhitespace(change.displayName);
    }
    if (create) {
      requireValue(nonblank4(change.internalName), "InvalidString", "internalName");
      field3.InternalName = trimBuilderWhitespace(change.internalName);
    }
    if (Object.hasOwn(change, "defaultValue"))
      field3.DefaultValue = normalizeDataListFieldDefault(type2, change.defaultValue);
    if (change.isUnique !== void 0)
      field3.IsUnique = change.isUnique;
    if (change.rules !== void 0) {
      let requested = structuredClone(object(change.rules, "rules"));
      const lookup2 = type2 === "lookup" || type2 === "list";
      const raw3 = lookup2 ? new NativeJsonElement(JSON.stringify(requested)) : null;
      const fail7 = function(path, message) {
        throw new FieldRulesError(type2, path, message, {});
      };
      if (type2 === "lookup")
        rejectDirectFieldLookupFilter(raw3, fail7);
      requested = normalizeRequested(type2, requested, create, uuid2, !create && originalType === type2 && record18(existing?.Rules) ? existing.Rules : void 0);
      if (!create && originalType === type2) {
        const merged = record18(field3.Rules) ? structuredClone(field3.Rules) : {};
        merge(merged, requested);
        if (type2 === "lookup")
          validateFieldLookupRebind(merged, record18(field3.Rules) ? field3.Rules : null, requested, raw3, fail7);
        requested = merged;
      }
      validateDataListFieldRules(type2, requested, input2.resources, { sampleRules: field3.Rules, allowFormulaValues: type2 === "calculated-column" && input2.allowCalculatedFormula === true, ...!create && originalType === type2 ? { baselineRules: existing.Rules } : {} });
      if (lookup2) {
        for (const binding3 of collectFieldLookupBindings(type2, requested, create || originalType !== type2 ? null : raw3, fail7)) {
          const sources2 = input2.lookupSources?.filter(function(source2) {
            return source2.ListId === binding3.listId;
          });
          applyFieldLookupBinding(binding3, sources2?.length === 1 ? sources2[0] : null, fail7);
        }
      }
      field3.Rules = requested;
      if (create || originalType !== type2)
        normalizeRules(field3, create);
    }
    if (create) {
      const rules2 = object(field3.Rules, "Rules");
      if (["metadata", "mutiple-metadata", "datepicker", "time"].includes(type2) || type2 === "radio" && rules2.displayStyle === "dropdown") {
        if (!nonblank4(rules2.placeholder)) {
          const name = trimBuilderWhitespace(field3.DisplayName);
          rules2.placeholder = /[\u3400-\u9fff\uf900-\ufaff]/.test(name) ? "请选择".concat(name) : "Please select ".concat(name);
        }
      }
    }
    if (type2 === "datepicker") {
      const rules2 = object(field3.Rules, "Rules");
      const modeSupplied = change.rules !== void 0 && Object.hasOwn(change.rules, datePickerMode);
      if (create || modeSupplied || Object.hasOwn(change, "defaultValue") && Object.hasOwn(rules2, datePickerMode)) {
        if (create && !modeSupplied)
          rules2[datePickerMode] = change.defaultValue == null ? "none" : "1";
        const value = resolveDatePickerDefault(rules2[datePickerMode], change.defaultValue, input2.dateContext ?? {}, function() {
          return input2.resources.some(function(item3) {
            return item3.relativePath === datePickerTimeZoneResource;
          }) ? JSON.parse(requireFixedResource(input2.resources, datePickerTimeZoneResource, "Timezone").content) : void 0;
        }, function(path, message) {
          throw new FieldRulesError(type2, path, message, {});
        });
        if (value === void 0)
          delete field3.DefaultValue;
        else
          field3.DefaultValue = value;
      }
    }
    if (create || originalType !== type2 || change.rules && Object.hasOwn(change.rules, "show_color")) {
      let metadata2 = DATA_LIST_FIELD_METADATA[type2];
      if (type2 === "calculated-column") {
        const result2 = object(object(field3.Rules, "Rules").calculated_result, "calculated_result"), storage = { input: "Text", text: "Text", number: "Decimal", currency: "Decimal", datetime: "Datetime", boolean: "Bit" }[String(result2.type)];
        requireValue(storage, "InvalidCalculatedResultType", "calculated_result.type");
        metadata2 = [storage, false, 3];
      }
      requireValue(metadata2, "MissingFieldMetadata", type2);
      field3.FieldType = metadata2[0];
      field3.IsFilter = type2 === "radio" && object(field3.Rules, "Rules").show_color === true ? false : metadata2[1];
      field3.Status = metadata2[2];
      field3.IsSystem = field3.IsSystem === true;
    }
    if (create) {
      field3.FieldIndex = nextFieldIndex([...fields2, ...input2.reservedFields ?? []], field3.FieldType);
      field3.FieldName = field3.FieldType + field3.FieldIndex;
    }
    const others = fields2.filter(function(value) {
      return value.FieldID !== field3.FieldID;
    });
    requireValue(type2 !== "tag" || !others.some(function(value) {
      return value.Type === "tag";
    }), "DuplicateTagField", "Type");
    for (const key2 of ["FieldName", "InternalName", "DisplayName"])
      requireValue(!others.some(function(value) {
        return value[key2] === field3[key2];
      }), "DuplicateFieldIdentity", key2);
    if (field3.DefaultValue == null)
      delete field3.DefaultValue;
    field3.FieldIndex ??= 0;
    if (create)
      fields2.push(field3);
    else
      for (let index2 = 0; index2 < fields2.length; index2++)
        if (fields2[index2].FieldID === field3.FieldID)
          fields2[index2] = field3;
    configured.push(field3);
  }
  return { fields: fields2, configured };
}

// dist/core/domains/workflow/calculation.js
var record19 = function(v) {
  return nativeRecord(v);
};
function validateCalculationTokenOrder(expression, path = "$", allowOperatorlessCollection = false) {
  if (!Array.isArray(expression) || !expression.length)
    return [];
  const issue3 = function(location, message) {
    return [{ code: "EXPRESSION_TOKEN_ORDER_INVALID", path: location, message }];
  };
  const parameters = function(token, location) {
    if (!record19(token) || token.type !== "func" || !Array.isArray(token.params))
      return [];
    for (let i = 0; i < token.params.length; i++)
      if (Array.isArray(token.params[i])) {
        const errors = validateCalculationTokenOrder(token.params[i], "".concat(location, ".params[").concat(i, "]"), true);
        if (errors.length)
          return errors;
      }
    return [];
  };
  if (allowOperatorlessCollection && !expression.some(function(token) {
    return record19(token) && token.type === "op";
  })) {
    for (let i = 0; i < expression.length; i++) {
      const errors = parameters(expression[i], "".concat(path, "[").concat(i, "]"));
      if (errors.length)
        return errors;
    }
    return [];
  }
  let expectsOperand = true, depth = 0;
  for (let i = 0; i < expression.length; i++) {
    const token = expression[i], location = "".concat(path, "[").concat(i, "]");
    if (!record19(token))
      continue;
    if (token.type !== "op") {
      if (!expectsOperand)
        return issue3(location, "Expected an operator after the preceding operand, but found another operand. Binary expressions must use infix order: left operand, operator, right operand.");
      expectsOperand = false;
      const errors = parameters(token, location);
      if (errors.length)
        return errors;
    } else if (token.op === "(") {
      if (!expectsOperand)
        return issue3(location, "Expected an operator after the preceding operand, but found '('. Implicit multiplication is not supported.");
      depth++;
    } else if (token.op === ")") {
      if (expectsOperand)
        return issue3(location, "A closing parenthesis must follow an operand or another closing parenthesis.");
      if (!depth)
        return issue3(location, "Closing parenthesis has no matching opening parenthesis.");
      depth--;
    } else {
      if (expectsOperand)
        return issue3(location, "A binary operator must follow a left operand. Formula arrays use infix order: left operand, operator, right operand.");
      expectsOperand = true;
    }
  }
  if (expectsOperand)
    return issue3("".concat(path, "[").concat(expression.length - 1, "]"), "Expression cannot end with a binary operator or an opening parenthesis; a right operand is required.");
  return depth ? issue3(path, "Expression contains an opening parenthesis without a matching closing parenthesis.") : [];
}
function templateValue(template, actual, substitutions) {
  const placeholders = [...template.matchAll(/\{\{([A-Za-z][A-Za-z0-9]*)\}\}/g)];
  if (!placeholders.length)
    return template === actual;
  const escape4 = function(v) {
    return v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  };
  let pattern = "^", offset = 0;
  for (const match of placeholders) {
    pattern += escape4(template.slice(offset, match.index)) + "(.+?)";
    offset = match.index + match[0].length;
  }
  const values3 = new RegExp(pattern + escape4(template.slice(offset)) + "$").exec(actual);
  if (!values3)
    return false;
  for (let i = 0; i < placeholders.length; i++) {
    const key2 = placeholders[i][1], value = values3[i + 1];
    if (substitutions.has(key2) && substitutions.get(key2) !== value)
      return false;
    substitutions.set(key2, value);
  }
  return true;
}
function calculationMatchesCatalogReference(catalog, reference, scope, contextKind = "general") {
  if (!record19(catalog) || !record19(reference))
    return false;
  const submitted = reference;
  const strings8 = function(v) {
    return Array.isArray(v) ? v.filter(function(s) {
      return typeof s === "string";
    }) : void 0;
  };
  function visit(node2, scopes, kinds, excluded) {
    if (!record19(node2))
      return false;
    const currentScopes = strings8(node2.scope) ?? scopes, currentKinds = strings8(node2.contextKinds) ?? kinds, currentExcluded = record19(node2.excludedContextKindsByScope) ? node2.excludedContextKindsByScope : excluded;
    if (node2.type === "expr" && (!currentScopes?.length || currentScopes.includes(scope)) && (!currentKinds?.length || currentKinds.includes(contextKind) || ["kanban", "gantt"].includes(contextKind) && currentKinds.includes("collection")) && !strings8(currentExcluded?.[scope])?.includes(contextKind)) {
      const replacements = /* @__PURE__ */ new Map();
      const fields2 = ["type", "exprType", "valueType", "id", "name", "key", "ctx", "prop"];
      if (fields2.every(function(field3) {
        if (Object.hasOwn(node2, field3) !== Object.hasOwn(submitted, field3))
          return false;
        if (!Object.hasOwn(node2, field3))
          return true;
        return typeof node2[field3] === "string" && typeof submitted[field3] === "string" && templateValue(node2[field3], submitted[field3], replacements);
      }))
        return true;
    }
    return Object.values(node2).some(function(child2) {
      return record19(child2) && visit(child2, currentScopes, currentKinds, currentExcluded);
    });
  }
  return visit(catalog.variableSources);
}
function calculationFunctionTokens(expression) {
  if (!Array.isArray(expression))
    return [];
  return expression.flatMap(function(token) {
    return record19(token) && token.type === "func" ? [token, ...Array.isArray(token.params) ? token.params.flatMap(calculationFunctionTokens) : []] : [];
  });
}
function validateCalculationFunctionSignatures(expression, schemas2) {
  const issues = [];
  for (const token of calculationFunctionTokens(expression)) {
    const name = String(token.func), schema3 = schemas2[name];
    if (!record19(schema3) || !Array.isArray(schema3.params) || !Array.isArray(token.params))
      continue;
    const definitions = schema3.params, args = token.params, required3 = definitions.filter(function(p) {
      return !record19(p) || p.optional !== true;
    }).length;
    if (args.length < required3 || args.length > definitions.length) {
      issues.push({ code: "FUNCTION_PARAMETER_COUNT_INVALID", path: "$", message: "Function '".concat(name, "' requires ").concat(required3, " to ").concat(definitions.length, " parameters but received ").concat(args.length, ".") });
      continue;
    }
    args.forEach(function(arg, index2) {
      const definition = definitions[index2];
      if (!record19(definition) || !Array.isArray(definition.enum))
        return;
      const allowed2 = definition.enum, rawString = allowed2.length > 0 && allowed2.every(function(v) {
        return typeof v === "string";
      });
      if (rawString && typeof arg !== "string")
        issues.push({ code: "FUNCTION_PARAMETER_ENUM_INVALID", path: "$", message: "Function '".concat(name, "' parameter ").concat(index2 + 1, " must be a raw enum string; do not wrap it in a literal token or expression array.") });
      else if (typeof arg === "string" && !allowed2.some(function(v) {
        return v === arg || record19(v) && v.key === arg;
      }))
        issues.push({ code: "FUNCTION_PARAMETER_ENUM_INVALID", path: "$", message: "Function '".concat(name, "' parameter ").concat(index2 + 1, " does not allow value '").concat(arg, "'.") });
    });
  }
  return issues;
}

// dist/core/domains/workflow/formula-context.js
var record20 = function(value) {
  return nativeRecord(value);
};
var rows = function(value) {
  return Array.isArray(value) ? value.filter(record20) : [];
};
var text5 = function(value) {
  return typeof value === "string" && !isBuilderWhitespace(value) ? value : void 0;
};
var named = function(value, ...keys) {
  return keys.map(function(key2) {
    return text5(value[key2]);
  }).find(function(value2) {
    return value2 !== void 0;
  });
};
var typed = function(value, name) {
  return value[name];
};
var obj2 = function(value) {
  return record20(value) ? value : {};
};
var firstProperty = function(value, primary, alias2) {
  return Object.hasOwn(value, primary) ? value[primary] : value[alias2];
};
var exactStrings = function(reference, expected) {
  return Object.entries(expected).every(function([key2, value]) {
    return value !== void 0 && reference[key2] === value;
  });
};
var variableName = function(value) {
  return value?.startsWith("Workflow Variables:") ? value : "Workflow Variables:" + (value ?? "");
};
function lastMatching(frames, predicate) {
  for (let i = frames.length - 1; i >= 0; i--)
    if (predicate(frames[i]))
      return frames[i];
  return void 0;
}
var last = function(frames, kind3) {
  return lastMatching(frames, function(frame2) {
    return frame2.kind === kind3;
  });
};
var data = function(frames, kind3) {
  return obj2(last(frames, kind3)?.data);
};
function formulaWorkflowVariables(frames) {
  return obj2(typed(data(frames, "workflow"), "Variables"));
}
function requiredFormulaWorkflowVariables(frames) {
  const first = frames.find(function(frame2) {
    return frame2.kind === "workflow";
  });
  return obj2(obj2(first?.data).Variables);
}
var variables3 = function(frames, kind3) {
  return obj2(typed(data(frames, kind3), "Variables"));
};
var variableRows = function(value, name) {
  return rows(typed(value, name));
};
var fieldScopes = /* @__PURE__ */ new Set(["list.field", "list.form", "list.workflow", "list.workflow.form"]);
var controls2 = /* @__PURE__ */ new Map([["workflow.form.control.collection", "collection"], ["workflow.form.control.list", "sublist"], ["workflow.form.control.kanban", "kanban"], ["workflow.form.control.gantt", "gantt"]]);
function resolveFormulaScope(frames) {
  assertJson(frames);
  return resolveFormulaScopeValues(frames);
}
function resolveFormulaScopeValues(frames, workflowTypeOverride) {
  const workflow4 = data(frames, "workflow"), workflowType = workflowTypeOverride === void 0 ? Object.hasOwn(workflow4, "WorkflowType") ? workflow4.WorkflowType : workflow4.workflowType : workflowTypeOverride;
  const nonWorkflowForm = frames.some(function(frame2) {
    return ["dashboard", "datalist.form"].includes(frame2.kind);
  });
  for (const frame2 of [...frames].reverse()) {
    const kind3 = frame2.kind;
    if (nonWorkflowForm && (kind3 === "workflow.form.action" || kind3 === "workflow.form.action.step" || kind3 === "workflow.form.control" || kind3.startsWith("workflow.form.control.")))
      continue;
    if (["workflow.formula", "workflow.control.schema", "workflow.control.style-parent", "workflow.node.references"].includes(kind3))
      continue;
    const parts2 = kind3.split(".").filter(Boolean), first = parts2[0];
    if (first === "datareport")
      return "datareport";
    if (["akagent", "copilot"].includes(first ?? ""))
      return "akagent";
    if (first === "datalist")
      return parts2[1] === "form" ? "list.form" : "list.field";
    if (first === "list")
      return parts2[1] === "form" ? "list.form" : parts2[1] === "workflow" ? "list.workflow" : "list.field";
    if (first === "dashboard")
      return "dashboard";
    if (first === "workflow")
      return workflowType === 1 ? parts2[1] === "form" ? "list.workflow.form" : "list.workflow" : parts2[1] === "form" ? "workflow.form" : "workflow";
  }
  return workflowType === 1 ? "list.workflow" : "workflow";
}
function resolveFormulaContextKind(frames) {
  const invocation2 = data(frames, "workflow.formula.invocation");
  if (invocation2.formulaSurface === "approval-log-row")
    return "approval-log-row";
  const action2 = lastMatching(frames, function(frame2) {
    return ["workflow.form.action", "datalist.form.action"].includes(frame2.kind);
  });
  if (action2)
    return obj2(action2.data).type === "coll" ? "collection" : obj2(action2.data).type === "list" ? "sublist" : "general";
  const control = lastMatching(frames, function(frame2) {
    return controls2.has(frame2.kind);
  });
  return control ? controls2.get(control.kind) : "general";
}
function ruleObject(field3) {
  const value = firstProperty(field3, "Rules", "rules");
  if (record20(value))
    return value;
  if (typeof value !== "string" || isBuilderWhitespace(value))
    return void 0;
  try {
    const parsed = JSON.parse(value);
    return record20(parsed) ? parsed : void 0;
  } catch (error2) {
    if (!(error2 instanceof SyntaxError))
      throw error2;
    return void 0;
  }
}
function buildFormulaContextReferences(frames, scope = resolveFormulaScope(frames), contextKind = resolveFormulaContextKind(frames)) {
  const references2 = [], addSublist = function(ctx, id10, name, valueType2) {
    return references2.push({ source: "sublistField", token: { type: "expr", exprType: "variable_ctx", valueType: valueType2, id: id10, ctx, name: "Current object:" + name } });
  };
  if (scope === "datareport") {
    for (const field3 of rows(typed(data(frames, "datareport.component-output"), "fields"))) {
      const id10 = text5(typed(field3, "id")), name = text5(typed(field3, "name")), valueType2 = text5(typed(field3, "valueType"));
      if (id10 && name && valueType2)
        references2.push({ source: "dataReportField", valueType: valueType2, token: { id: id10, exprType: "list_field", type: "expr", name } });
    }
    return references2;
  }
  if (scope === "akagent") {
    const frame2 = data(frames, "akagent"), declaredDraft = firstProperty(frame2, "Draft", "draft"), draft2 = record20(declaredDraft) ? declaredDraft : frame2;
    for (const variable5 of rows(firstProperty(draft2, "InputVariables", "inputVariables")))
      if (text5(variable5.id) && ["text", "number", "boolean", "date", "file", "img", "richtext"].includes(String(variable5.type)))
        references2.push({ source: "akAgentInputVariable", token: { exprType: "agent_ctx", valueType: variable5.type, id: variable5.id, ctx: "agent_input", type: "expr", name: "Input variables:" + variable5.id } });
    return references2;
  }
  const fields2 = rows(data(frames, "datalist").fields);
  if (contextKind === "sublist") {
    if (scope === "list.form") {
      for (const field3 of fields2)
        if (field3.Type === "list" && text5(field3.FieldName)) {
          for (const variable5 of rows(ruleObject(field3)?.["list-variables"]))
            if (text5(variable5.id) && text5(variable5.name) && text5(variable5.type))
              addSublist(field3.FieldName, variable5.id, variable5.name, variable5.type);
        }
    } else if (["workflow.form", "list.workflow.form"].includes(scope)) {
      const vars = formulaWorkflowVariables(frames), lists = variableRows(vars, "listref");
      for (const variable5 of variableRows(vars, "basic"))
        if (typed(variable5, "type") === "list" && text5(typed(variable5, "value"))) {
          const matches6 = lists.filter(function(list5) {
            return typed(list5, "id") === typed(variable5, "value");
          });
          if (matches6.length === 1)
            for (const field3 of variableRows(matches6[0], "fields"))
              addSublist(String(typed(variable5, "id")), String(typed(field3, "id")), String(typed(field3, "name")), String(typed(field3, "type")));
        }
    }
  }
  if (!fieldScopes.has(scope))
    return references2;
  for (const field3 of fields2)
    if (["Type", "FieldName", "InternalName", "DisplayName"].every(function(name) {
      return text5(field3[name]);
    })) {
      const token = { type: "expr", exprType: "list_field", valueType: field3.Type, prop: field3.FieldName, id: field3.InternalName, name: "List Fields:" + field3.DisplayName };
      if (isListFieldReference(frames, token))
        references2.push({ source: "listField", token });
    }
  return references2;
}
function currentField(frames, reference) {
  const frame2 = data(frames, "datalist.field"), target6 = frame2.targetField;
  const candidate2 = record20(target6) ? target6 : frame2;
  const full = ["Type", "DisplayName", "FieldID", "FieldName", "FieldType", "InternalName"].every(function(name) {
    return typed(candidate2, name) !== void 0;
  });
  const fieldName4 = full ? text5(typed(candidate2, "FieldName")) : text5(firstProperty(frame2, "fieldName", "FieldName"));
  const internalName = full ? text5(typed(candidate2, "InternalName")) : text5(firstProperty(frame2, "internalName", "InternalName"));
  const fieldId = full ? text5(typed(candidate2, "FieldID")) : text5(firstProperty(frame2, "fieldId", "FieldID"));
  return !!(fieldName4 && reference.prop === fieldName4 || internalName && reference.id === internalName || fieldId && reference.id === fieldId);
}
function isListFieldReference(frames, reference) {
  if (currentField(frames, reference) || Object.hasOwn(reference, "key") || Object.hasOwn(reference, "ctx"))
    return false;
  return rows(data(frames, "datalist").fields).some(function(field3) {
    return ["Type", "FieldName", "InternalName", "DisplayName"].every(function(name) {
      return text5(field3[name]);
    }) && exactStrings(reference, { type: "expr", exprType: "list_field", valueType: text5(field3.Type), prop: text5(field3.FieldName), id: text5(field3.InternalName), name: "List Fields:" + field3.DisplayName });
  });
}
function nodeReference(frames, reference) {
  const allowed2 = { event: ["SignalEvent"], loop: ["Loop"], loop_ctx: ["Loop"], datalist: ["ContentList"], task: ["CandidateTask", "MultiAssignmentTask"] };
  const types2 = allowed2[String(reference.exprType)];
  if (!types2)
    return true;
  const frame2 = last(frames, "workflow.node.references");
  if (!frame2)
    return true;
  const value = obj2(frame2.data), id10 = text5(reference.id), requireName = reference.exprType !== "loop_ctx";
  if (!id10 || requireName && !text5(reference.name))
    return false;
  return rows(firstProperty(value, "Nodes", "nodes")).some(function(node2) {
    const nodeId = named(node2, "Id", "id"), name = named(node2, "Name", "name"), type2 = named(node2, "Type", "type");
    return !!(nodeId && name && type2 && types2.includes(type2) && id10 === nodeId && (!requireName || String(reference.name).startsWith(name + ":")));
  });
}
function contextId(reference, vars, name, prefix4) {
  return variableRows(vars, name).some(function(variable5) {
    return exactStrings(reference, { type: "expr", exprType: "variable", valueType: "string", id: prefix4 + typed(variable5, "id"), name: text5(typed(variable5, "id")) }) && !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "ctx");
  });
}
function workflowVariable(frames, reference) {
  requireValue(last(frames, "workflow"), "WorkflowFormulaContextMissing", "frames");
  const vars = requiredFormulaWorkflowVariables(frames), basic = variableRows(vars, "basic"), lists = variableRows(vars, "listref");
  const matches6 = function(variable5, type2) {
    return exactStrings(reference, { type: "expr", exprType: "variable", valueType: type2, id: text5(typed(variable5, "id")), name: variableName(text5(typed(variable5, "name"))) }) && !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "ctx");
  };
  return basic.some(function(variable5) {
    return matches6(variable5, String(typed(variable5, "type")));
  }) || lists.some(function(list5) {
    return !basic.some(function(variable5) {
      return typed(variable5, "type") === "list" && typed(variable5, "value") === typed(list5, "id");
    }) && matches6(list5, "list");
  }) || contextId(reference, vars, "tempVars", "__temp_");
}
function isFormulaReferenceValid(frames, catalog, reference, scope = resolveFormulaScope(frames), contextKind = resolveFormulaContextKind(frames)) {
  if (!record20(reference) || typeof reference.exprType !== "string" || !nodeReference(frames, reference))
    return false;
  const matchesCatalog = function() {
    return calculationMatchesCatalogReference(catalog, reference, scope, contextKind);
  }, id10 = text5(reference.id);
  if (reference.exprType === "variable") {
    if (scope === "dashboard" || scope === "list.form" && (id10?.startsWith("__temp_") || id10?.startsWith("__filter_"))) {
      const vars = variables3(frames, scope === "dashboard" ? "dashboard" : "datalist.form");
      return (contextId(reference, vars, "tempVars", "__temp_") || contextId(reference, vars, "filter", "__filter_")) && matchesCatalog();
    }
    if (scope === "workflow.form" && id10?.startsWith("__filter_"))
      return contextId(reference, requiredFormulaWorkflowVariables(frames), "filter", "__filter_") && matchesCatalog();
    if (["list.form", "list.workflow.form"].includes(scope) && (id10?.startsWith("__filter_") || id10?.startsWith("__temp_")))
      return matchesCatalog();
    return workflowVariable(frames, reference);
  }
  if (reference.exprType === "agent_ctx")
    return scope === "akagent" && Object.keys(reference).length === 6 && Object.keys(reference).every(function(name) {
      return ["exprType", "valueType", "id", "ctx", "type", "name"].includes(name);
    }) && buildFormulaContextReferences(frames, scope).some(function(item3) {
      return exactStrings(reference, item3.token);
    }) && matchesCatalog();
  if (reference.exprType === "list_field") {
    const contextMatch = scope === "datareport" ? Object.keys(reference).length === 4 && Object.keys(reference).every(function(name) {
      return ["id", "exprType", "type", "name"].includes(name);
    }) && buildFormulaContextReferences(frames, scope).some(function(item3) {
      return exactStrings(reference, item3.token);
    }) : isListFieldReference(frames, reference);
    return contextMatch && matchesCatalog();
  }
  if (reference.exprType === "variable_ctx" && contextKind === "sublist")
    return !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "prop") && buildFormulaContextReferences(frames, scope, contextKind).filter(function(item3) {
      return item3.source === "sublistField";
    }).some(function(item3) {
      return Object.values(item3.token).every(function(value) {
        return typeof value === "string" && !isBuilderWhitespace(value);
      }) && exactStrings(reference, item3.token);
    }) && matchesCatalog();
  return matchesCatalog();
}

// dist/core/domains/workflow/formula-native-context.js
var NativeFormulaContextError = class extends Error {
  exceptionType;
  nativeMessage;
  constructor(exceptionType, message) {
    super(message);
    this.exceptionType = exceptionType;
    this.nativeMessage = message;
  }
};
function formulaNullReference() {
  throw new NativeFormulaContextError("NullReferenceException", "Object reference not set to an instance of an object.");
}
var ns = "Akmii.AIBuilder.Engine.Context.";
var string3 = { kind: "string" };
var int = { kind: "int32" };
var raw = { kind: "json-element", nullable: true };
var strings2 = function(names3) {
  return names3.map(function(name) {
    return { name, type: string3 };
  });
};
var variable2 = { kind: "object", name: ns + "AIWorkflowVariableContext", constructorParameters: true, extensionData: "ExtensionData", members: [...["Id", "Name", "Type"].map(function(name) {
  return { name, jsonName: name.toLowerCase(), type: string3 };
}), { name: "Value", jsonName: "value", type: raw }] };
var list2 = { kind: "object", name: ns + "AIWorkflowListReferenceContext", constructorParameters: true, extensionData: "ExtensionData", members: [
  { name: "Id", jsonName: "id", type: string3 },
  { name: "Name", jsonName: "name", type: string3 },
  { name: "Fields", jsonName: "fields", type: { kind: "array", element: variable2 } }
] };
var id = { kind: "object", name: ns + "AIWorkflowIdReferenceContext", constructorParameters: true, extensionData: "ExtensionData", members: [{ name: "Id", jsonName: "id", type: string3 }] };
var variables4 = { kind: "object", name: ns + "AIWorkflowVariablesContext", constructorParameters: true, extensionData: "ExtensionData", members: [
  { name: "Basic", jsonName: "basic", type: { kind: "array", element: variable2 } },
  { name: "ListReferences", jsonName: "listref", type: { kind: "array", element: list2 } },
  { name: "Filters", jsonName: "filter", type: { kind: "array", element: id } },
  { name: "TemporaryVariables", jsonName: "tempVars", type: { kind: "array", element: id } }
] };
var nativeWorkflowVariablesJsonType = variables4;
var page = { kind: "object", name: ns + "AIWorkflowPageContext", constructorParameters: true, members: [...strings2(["Id", "Name", "Title"]), { name: "Type", type: int }, { name: "PageType", type: int }] };
var node = { kind: "object", name: ns + "AIWorkflowNodeContext", constructorParameters: true, members: [...strings2(["Id", "Type", "Name"]), ...strings2(["SourceNodeId", "TargetNodeId"]).map(function(member8) {
  return { ...member8, constructorParameter: false };
})] };
var workflow = { kind: "object", name: ns + "AIWorkflowContextFrame", constructorParameters: true, members: [
  ...strings2(["Key", "Name", "Description"]),
  { name: "WorkflowType", type: int },
  { name: "Variables", type: variables4 },
  { name: "Id", type: string3 },
  { name: "Pages", type: { kind: "array", element: page }, defaultValue: [], constructorParameter: false },
  { name: "Nodes", type: { kind: "array", element: node }, defaultValue: [], constructorParameter: false }
] };
var nativeFormulaWorkflowFrameJsonType = workflow;
var invocation = { kind: "object", name: ns + "AIWorkflowFormulaInvocationContextFrame", constructorParameters: true, members: [
  { name: "NodeType", jsonName: "nodeType", type: string3 },
  { name: "Path", jsonName: "path", type: string3 },
  { name: "FormulaSurface", jsonName: "formulaSurface", type: string3 }
] };
var nativeDataReportFormulaFieldContextJsonType = { kind: "object", name: ns + "AIDataReportFormulaFieldContext", constructorParameters: true, members: ["Id", "Name", "ValueType"].map(function(name) {
  return { name, jsonName: name[0].toLowerCase() + name.slice(1), type: string3 };
}) };
var report = { kind: "object", name: ns + "AIDataReportFormulaContextFrame", members: [
  { name: "Fields", jsonName: "fields", type: { kind: "array", element: nativeDataReportFormulaFieldContextJsonType }, defaultValue: [] }
] };
var referenceId = function(name) {
  return {
    kind: "object",
    name: ns + name,
    constructorParameters: true,
    members: [{ name: "Id", jsonName: "id", type: string3 }]
  };
};
var action = function(name) {
  return {
    kind: "object",
    name: ns + name,
    constructorParameters: true,
    members: ["Id", "Name"].map(function(name2) {
      return { name: name2, jsonName: name2.toLowerCase(), type: string3 };
    })
  };
};
var formVariables = function(name, idType) {
  return {
    kind: "object",
    name: ns + name,
    constructorParameters: true,
    members: [
      { name: "TempVars", jsonName: "tempVars", type: { kind: "array", element: idType } },
      { name: "Filter", jsonName: "filter", type: { kind: "array", element: idType } }
    ]
  };
};
var listForm = { kind: "object", name: ns + "AIListFormContextFrame", constructorParameters: true, members: [
  { name: "Variables", type: formVariables("AIListFormVariablesContext", referenceId("AIListFormIdReferenceContext")) },
  { name: "Actions", type: { kind: "array", element: action("AIListFormActionContext") } }
] };
var filterSource = {
  kind: "object",
  name: ns + "AIDashboardFilterSourceContext",
  constructorParameters: true,
  members: ["AppId", "ListId", "ListSetId"].map(function(name) {
    return { name, jsonName: name[0].toLowerCase() + name.slice(1), type: string3 };
  })
};
var filterBinding = { kind: "object", name: ns + "AIDashboardFilterBindingContext", constructorParameters: true, members: [
  ...["FilterVariableId", "FieldName", "Operator"].map(function(name) {
    return { name, jsonName: name[0].toLowerCase() + name.slice(1), type: string3 };
  }),
  { name: "Source", jsonName: "source", type: filterSource }
] };
var sortingOption = {
  kind: "object",
  name: ns + "AIDashboardSortingOptionContext",
  constructorParameters: true,
  members: ["Value", "FieldName", "Order"].map(function(name) {
    return { name, jsonName: name[0].toLowerCase() + name.slice(1), type: string3 };
  })
};
var sortingBinding = { kind: "object", name: ns + "AIDashboardSortingBindingContext", constructorParameters: true, members: [
  { name: "FilterVariableId", jsonName: "filterVariableId", type: string3 },
  { name: "Source", jsonName: "source", type: filterSource },
  { name: "Options", jsonName: "options", type: { kind: "array", element: sortingOption } }
] };
var dashboard = { kind: "object", name: ns + "AIDashboardContextFrame", constructorParameters: true, members: [
  { name: "Variables", type: formVariables("AIDashboardVariablesContext", referenceId("AIDashboardIdReferenceContext")) },
  { name: "Actions", type: { kind: "array", element: action("AIDashboardActionContext") } },
  { name: "FilterBindings", type: { kind: "array", element: filterBinding } },
  { name: "SortingBindings", type: { kind: "array", element: sortingBinding } }
] };
var sourceData = /* @__PURE__ */ new WeakMap();
var sourceFrames = /* @__PURE__ */ new WeakMap();
function nativeFormulaFrameData(frame2) {
  if (sourceFrames.has(frame2)) {
    const source2 = sourceFrames.get(frame2);
    return source2 === null ? formulaNullReference() : source2.Data;
  }
  return sourceData.get(frame2) ?? null;
}
var readNativeFormulaWorkflowFrame = function(frame2) {
  return frame2.Data === null ? null : deserializeNativeJson(frame2.Data.getRawText(), workflow, "context");
};
var nativeFormulaWorkflowFrameValue = function(value) {
  return { value, type: workflow };
};
function nativeFormulaListFieldContextFrameJsonType(fieldType2) {
  return { kind: "object", name: ns + "AIListFieldContextFrame", members: [
    { name: "Intent", jsonName: "intent", type: { kind: "json-element" }, required: true },
    { name: "TargetField", jsonName: "targetField", type: fieldType2 }
  ] };
}
function readNativeListFieldTargetField(data2, codec) {
  if (data2?.valueKind !== "Object")
    return null;
  if (!codec)
    throw new ProtocolError("WorkflowDependencyIncomplete", "Formula.NativeDataListFieldDefinitionCodec");
  if (data2.tryGetProperty("targetField") !== void 0) {
    const frameType2 = nativeFormulaListFieldContextFrameJsonType(codec.jsonType);
    const result2 = deserializeNativeJson(data2.getRawText(), frameType2, "context");
    return codec.normalize(result2?.TargetField);
  }
  try {
    return codec.normalize(deserializeNativeJson(data2.getRawText(), codec.jsonType, "context"));
  } catch (error2) {
    if (!(error2 instanceof NativeJsonSerializerError) || error2.exceptionType !== "JsonException")
      throw error2;
    return null;
  }
}
function nativeFormulaTargetField(frame2, codec) {
  return readNativeListFieldTargetField(frame2 === void 0 ? null : nativeFormulaFrameData(frame2), codec);
}
function model(value, type2) {
  if (value instanceof NativeJsonElement)
    return readNativeValue(value.getRawText());
  if (value === null || typeof value !== "object")
    return value;
  if (type2.kind === "array")
    return value.map(function(item3) {
      return model(item3, type2.element);
    });
  if (type2.kind !== "object")
    throw new TypeError("Invalid native Formula DTO model.");
  const record46 = value;
  const entries2 = type2.members.map(function(member8) {
    return [member8.jsonName ?? member8.name, model(record46[member8.name], member8.type)];
  });
  if (type2.extensionData && record46[type2.extensionData] instanceof Map)
    for (const [key2, item3] of record46[type2.extensionData])
      entries2.push([key2, model(item3, raw)]);
  return Object.fromEntries(entries2);
}
function nativeFormulaWorkflowName(value) {
  if (value === null)
    throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'contextName')");
  if (isBuilderWhitespace(value))
    throw new NativeFormulaContextError("ArgumentException", "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'contextName')");
  return value.startsWith("Workflow Variables:") ? value : "Workflow Variables:" + value;
}
function prepareNativeFormulaFrames(source2) {
  if (source2 === null || source2.some(function(frame2) {
    return frame2 === null;
  }))
    formulaNullReference();
  const lastWorkflow = [...source2].reverse().find(function(frame2) {
    return frame2.Kind === "workflow";
  });
  let lastData;
  if (lastWorkflow?.Data !== null && lastWorkflow?.Data !== void 0) {
    const parsed = deserializeNativeJson(lastWorkflow.Data.getRawText(), workflow, "context");
    lastData = model(parsed, workflow);
    if (lastData !== null) {
      const vars = lastData.Variables;
      if (vars === null)
        formulaNullReference();
      if (vars.basic === null)
        throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'source')");
      const basic = vars.basic, counts = /* @__PURE__ */ new Map();
      for (const item3 of basic) {
        if (item3 === null)
          formulaNullReference();
        counts.set(item3.id, (counts.get(item3.id) ?? 0) + 1);
      }
      if (counts.get(null) === 1)
        throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'key')");
      if (vars.listref === null)
        throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'source')");
      if (vars.listref.some(function(item3) {
        return item3 === null;
      }))
        formulaNullReference();
    }
  }
  const frames = source2.map(function(frame2) {
    let data2 = frame2.Data === null ? void 0 : readNativeValue(frame2.Data.getRawText());
    if (frame2 === lastWorkflow)
      data2 = lastData;
    const entry = { kind: frame2.Kind, objectKey: frame2.ObjectKey };
    sourceData.set(entry, frame2.Data);
    if (data2 !== void 0)
      entry.data = data2;
    if (frame2.Kind === "workflow.formula.invocation" && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: function() {
        return model(deserializeNativeJson(frame2.Data.getRawText(), invocation, "context"), invocation);
      } });
    if (frame2.Kind === "datareport.component-output" && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: function() {
        return model(deserializeNativeJson(frame2.Data.getRawText(), report, "context"), report);
      } });
    if (frame2.Kind === "workflow" && frame2 !== lastWorkflow && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: function() {
        return model(deserializeNativeJson(frame2.Data.getRawText(), workflow, "context"), workflow);
      } });
    if (frame2.Kind === "dashboard" && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: function() {
        return model(deserializeNativeJson(frame2.Data.getRawText(), dashboard, "context"), dashboard);
      } });
    if (frame2.Kind === "datalist.form" && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: function() {
        return model(deserializeNativeJson(frame2.Data.getRawText(), listForm, "context"), listForm);
      } });
    return entry;
  });
  return frames;
}
function resolveNativeFormulaScope(frames, source2) {
  if (frames.some(function(frame2) {
    return frame2.kind === null;
  }))
    formulaNullReference();
  const data2 = [...source2].reverse().find(function(frame2) {
    return frame2.Kind === "workflow";
  })?.Data;
  let workflowType = null;
  if (data2?.valueKind === "Object") {
    const type2 = data2.tryGetProperty("WorkflowType") ?? data2.tryGetProperty("workflowType");
    if (type2?.valueKind === "Number") {
      try {
        workflowType = deserializeNativeJson(type2.getRawText(), int, "context");
      } catch (error2) {
        if (!(error2 instanceof NativeJsonSerializerError))
          throw error2;
      }
    }
  }
  return resolveFormulaScopeValues(frames, workflowType);
}
function requiredWorkflowVariables(frames) {
  const value = frames.find(function(frame2) {
    return frame2.kind === "workflow";
  })?.data;
  if (value === void 0 || value === null)
    throw new NativeFormulaContextError("AIExecutionStateException", "Workflow Context Scope must contain a typed workflow Frame.");
  const vars = value.Variables;
  if (vars === null)
    formulaNullReference();
  return vars;
}
function sequence(value) {
  if (value === null)
    throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'source')");
  return value;
}
var any = function(value, predicate) {
  return sequence(value).some(predicate);
};
var member = function(value, key2) {
  return value === null ? formulaNullReference() : value[key2];
};
var exact4 = function(reference, key2, expected) {
  return typeof reference[key2] === "string" && reference[key2] === expected;
};
function nativeFormulaFormVariableReference(frames, reference, kind3) {
  const data2 = [...frames].reverse().find(function(frame2) {
    return frame2.kind === kind3;
  })?.data;
  if (data2 === null || data2 === void 0)
    return false;
  const vars = member(data2, "Variables");
  const match = function(prefix4, id10) {
    return exact4(reference, "type", "expr") && exact4(reference, "exprType", "variable") && exact4(reference, "valueType", "string") && exact4(reference, "id", prefix4 + (id10 ?? "")) && exact4(reference, "name", id10) && !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "ctx");
  };
  return any(member(vars, "tempVars"), function(variable5) {
    return match("__temp_", member(variable5, "id"));
  }) || any(member(vars, "filter"), function(variable5) {
    return match("__filter_", member(variable5, "id"));
  });
}
function nativeWorkflowVariableReference(frames, reference) {
  const vars = requiredWorkflowVariables(frames), noPlacement = function() {
    return !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "ctx");
  };
  return any(vars.basic, function(variable5) {
    return exact4(reference, "valueType", member(variable5, "type")) && exact4(reference, "id", member(variable5, "id")) && exact4(reference, "name", nativeFormulaWorkflowName(member(variable5, "name"))) && noPlacement();
  }) || any(vars.listref, function(variable5) {
    return !any(vars.basic, function(binding3) {
      return member(binding3, "type") === "list" && typeof member(binding3, "value") === "string" && member(binding3, "value") === member(variable5, "id");
    }) && exact4(reference, "valueType", "list") && exact4(reference, "id", member(variable5, "id")) && exact4(reference, "name", nativeFormulaWorkflowName(member(variable5, "name"))) && noPlacement();
  }) || any(vars.tempVars, function(variable5) {
    return exact4(reference, "valueType", "string") && exact4(reference, "id", "__temp_" + (member(variable5, "id") ?? "")) && exact4(reference, "name", member(variable5, "id")) && noPlacement();
  });
}
function nativeWorkflowFilterReference(frames, reference) {
  let vars;
  try {
    vars = requiredWorkflowVariables(frames);
  } catch (error2) {
    if (error2 instanceof NativeJsonSerializerError || error2 instanceof NativeFormulaContextError && error2.exceptionType === "AIExecutionStateException")
      return false;
    throw error2;
  }
  return any(vars.filter, function(variable5) {
    return exact4(reference, "valueType", "string") && exact4(reference, "id", "__filter_" + (member(variable5, "id") ?? "")) && exact4(reference, "name", member(variable5, "id")) && !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "ctx");
  });
}
function nativeWorkflowVariableIssue(frames, id10) {
  const vars = requiredWorkflowVariables(frames);
  const variable5 = sequence(vars.basic).find(function(variable6) {
    return member(variable6, "id") === id10;
  });
  const display = function(value) {
    return value === null ? "" : String(value);
  };
  if (variable5) {
    return "Workflow variable '".concat(id10, "' exists. Reference it exactly as type=expr, exprType=variable, valueType=").concat(display(variable5.type), ", id=").concat(display(variable5.id), ", name=").concat(nativeFormulaWorkflowName(variable5.name), "; do not use the ID as its display name.");
  }
  const binding3 = sequence(vars.basic).find(function(variable6) {
    return member(variable6, "type") === "list" && typeof member(variable6, "value") === "string" && member(variable6, "value") === id10;
  });
  if (!binding3)
    return void 0;
  return "Listref '".concat(id10, "' is bound to Workflow list variable '").concat(display(binding3.id), "'. Reference the list value exactly as type=expr, exprType=variable, valueType=list, id=").concat(display(binding3.id), ", name=").concat(nativeFormulaWorkflowName(binding3.name), "; use the listref only to resolve its field IDs and types.");
}
function nativeDataReportFieldReference(frames, reference) {
  const value = [...frames].reverse().find(function(frame2) {
    return frame2.kind === "datareport.component-output";
  })?.data;
  if (value === void 0 || value === null)
    return false;
  const allowed2 = ["id", "exprType", "type", "name"];
  if (Object.keys(reference).length !== allowed2.length || Object.keys(reference).some(function(key2) {
    return !allowed2.includes(key2);
  }))
    return false;
  return any(value.fields, function(field3) {
    const id10 = member(field3, "id"), name = member(field3, "name"), type2 = member(field3, "valueType");
    return typeof id10 === "string" && !isBuilderWhitespace(id10) && typeof name === "string" && !isBuilderWhitespace(name) && typeof type2 === "string" && !isBuilderWhitespace(type2) && exact4(reference, "id", id10) && exact4(reference, "exprType", "list_field") && exact4(reference, "type", "expr") && exact4(reference, "name", name);
  });
}
export { formulaWorkflowVariables, nativeFormulaWorkflowName, formulaNullReference, NativeFormulaContextError, nativeFormulaTargetField, nativeDataReportFieldReference, calculationMatchesCatalogReference, nativeFormulaFormVariableReference, nativeWorkflowFilterReference, nativeWorkflowVariableReference, nativeWorkflowVariableIssue, requiredFormulaWorkflowVariables, resolveFormulaScope, prepareNativeFormulaFrames, validateCalculationTokenOrder, resolveNativeFormulaScope, resolveFormulaContextKind, validateCalculationFunctionSignatures, isFormulaReferenceValid, DATA_LIST_FIELD_METADATA, configureDataListFields, candidate, prepareListViewColumns, layoutResources, checkViewPrepareInput, buildViewFilter, validateViewFilter, finishViewFilter, defaultViewColumns, configureLayout, LAYOUT_CONTRACTS, layoutSettingError, validateAllLayouts, validateDataListFieldRules, FieldRulesError, normalizeNativeFilterCurrentElement, readNativeFilterNodesJson, writeNativeFilterNodesJson, nativeFilterJsonOptions, nativeFilterPlanJsonType, nativeWorkflowVariablesJsonType, nativeFormulaListFieldContextFrameJsonType, nativeFormulaWorkflowFrameJsonType, createListDefaultInfo, createListDefaultFields, LIST_WORKFLOW_NAME, LIST_WORKFLOW_RESOURCE_PATHS, prepareListWorkflowTrigger, replaceListWorkflowConditions, editListWorkflowTrigger, validateListWorkflowBundle, prepareListWorkflowBundle, rebuildListWorkflowBundleCreate, prepareListWorkflowBundleUpdate, listWorkflowLogicalTarget, checkListWorkflowExecutionTarget, checkedListWorkflowExecutionInput, prepareBasicList, nativeFilterInputJsonType, withNativeFilterDateSource, encodeNativeViewFilterDateRights, readJsonPointer, resolveJsonProperty, checkViewCreateInput, buildViewCreate, finishViewCreate, dataListLookupSourceIssue, datePickerMode, datePickerTimeZoneResource, validateSpecifiedDatePickerDefault, collectFieldLookupBindings, normalizeDataListFieldDefault, validateListFieldCreateRules, readNativeFormulaWorkflowFrame, nativeFormulaWorkflowFrameValue };
