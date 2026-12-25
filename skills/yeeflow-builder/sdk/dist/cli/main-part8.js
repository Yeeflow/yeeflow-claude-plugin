import "./main-part7.js";
import { JsonSchemaValidationError, requireValue, exact, object, deepFreeze, assertJson, trimBuilderWhitespace, text, ordinalIgnoreCaseKey, int64, defaultViewColumns, controlTreeEntries, canonicalJson, isNativeHost, prepareBasicList, prepareFields, WORKFLOW_BUILDER_PHASES, normalizedScopes, scopeAllows, sha256, validateResourceContents, contentDigest, datePickerTimeZoneResource, PUBLIC_FORM_SECTION_SAMPLE, LIST_FORM_SECTION_SAMPLE, registeredTool, nativeLayoutResources, prepareListViewColumns, checkViewCreateInput, finishViewCreate, buildViewCreate, compileViewFilterSchema, checkViewPrepareInput, buildViewFilter, encodeNativeViewFilterDateRights, withNativeFilterDateSource, validateViewFilter, finishViewFilter, prepareViewLayoutUpdate, hasCalculatedFieldFormula, DATA_LIST_FIELD_METADATA, validateListFieldCreateRules, ProtocolError, selectFieldAdditions, DOCUMENT_SAMPLE_PATH } from "./main-part0.js";
import { currentAttempt, asJson3, same26, fixRequest, requireListTarget, checkIdentity, checkedRun, connectionOf, VIEW_CREATE_REVISION_20261106_RULES_HASH, UAT_VIEW_REVISION_20261106, parseEnvelope, interruptedSubmission, listFieldsReadbackCalls, listFieldsReadbackResult, LIST_FIELDS_ABSENT } from "./main-part6.js";
import { errorCode, privateDirectory, atomicReplace, viewRawFilterOutputPath, viewCreateMetadataHash, ViewCreatePreparer, captureNativeDateContext, ViewPreparer, restoreViewNativeDateContext, viewRawFilterBaselinePath } from "./main-part7.js";
import { contentHash, LocalResourceCatalog, catalogKind, productionListObjectWriteHash, productionViewToolHashes, resourceDigest, decodeUatLayoutContext, decodeNumericReceipt, validateResult, validateReceipt } from "./main-part2.js";
import { encodeUatViewCreate, encodeUatView, decodeFormUpdateLayout, decodeUatView, parseMcpBody, decodeUatMetadataReadV2, encodeBasicList, validateFormWire, viewCreateFields, decodeUatLayoutMetadataRead, native_form_generated_default, encodeUatViewLayoutUpdate, encodeUatViewColumns, decodeFieldsReads, decodeFieldLookupSources, encodeFields } from "./main-part1.js";
import { isAtomicNativeConnection, native_view_generated_default, nativeViewReadTools, restoreResourceSnapshot, native_fields_generated_default } from "./main-part4.js";
import { native_basic_list_generated_default, basic_list_execution_generated_default, openCurrentResourceAuthority } from "./main-part3.js";


// dist/runtime/diagnostics.js
import { constants as constants4 } from "node:fs";
import { lstat as lstat6, open as open4, readdir as readdir4, realpath as realpath3 } from "node:fs/promises";
import { join as join7, relative, resolve as resolve6 } from "node:path";
import { createHash as createHash7, randomUUID as randomUUID4 } from "node:crypto";
function schemaValidationDiagnostic(error2) {
  if (!(error2 instanceof JsonSchemaValidationError) || error2.code !== "AppSchemaConst")
    return;
  const { path, schemaPath, expectedConst, actualConst } = error2.issues[0];
  if (!/^#(?:\/[A-Za-z0-9_$-]+)*\/const$/.test(schemaPath) || !/^(?:\/[A-Za-z0-9_-]+)*$/.test(path))
    return;
  return { invalidPaths: [path], schemaPath: schemaPath.slice(1), ...expectedConst !== void 0 ? { expectedConst, actualConst } : {} };
}
var logRef = function(value) {
  return typeof value === "string" && /^id:[a-f0-9]{24}$/.test(value) ? value : "id:" + createHash7("sha256").update(String(value)).digest("hex").slice(0, 24);
};
var enums = {
  level: ["TRACE", "DEBUG", "INFO", "WARN", "ERROR"],
  event: ["runtime.started", "stage.started", "stage.finished", "step.transitioned", "run.statistics", "runtime.error", "logging.degraded"],
  component: ["Runtime", "CLI", "Worker", "Bridge", "HostMcpAdapter", "Catalog", "Store"],
  environment: ["uat", "production"],
  host: ["codex", "claude", "workbuddy", "product"],
  phase: ["startup", "read", "model", "build", "compile", "validate", "diff", "prepare", "handoff", "save", "publish", "receipt", "recovery"],
  status: ["Pending", "Prepared", "Submitting", "Accepted", "Succeeded", "Failed", "WaitingManual", "Unknown", "Cancelled", "Restored", "WriterRecovered", "AtomicWrite"],
  retryDisposition: ["none", "manual"],
  observationSource: ["runtime-direct", "host-reported", "unavailable"]
};
var numberKeys = /* @__PURE__ */ new Set([
  "fields",
  "controls",
  "nodes",
  "records",
  "inputBytes",
  "artifactBytes",
  "startup",
  "read",
  "model",
  "build",
  "compile",
  "validate",
  "diff",
  "prepare",
  "handoff",
  "save",
  "publish",
  "receipt",
  "recovery",
  "userWait",
  "queueWait",
  "modelCalls",
  "mcpCalls",
  "fileReads",
  "fileWrites",
  "cacheHits",
  "cacheMisses",
  "cacheRefreshes",
  "initializations",
  "reuses",
  "retries",
  "repairs",
  "inputTokens",
  "outputTokens"
]);
var errorCodes = /* @__PURE__ */ new Set([
  "FileActionMismatch",
  "RevisionConflict",
  "AttemptConflict",
  "ReceiptConflict",
  "ReceiptTargetMismatch",
  "ReceiptKindMismatch",
  "MissingFixedRequest",
  "AdapterBindingMismatch",
  "AdapterConnectionMismatch",
  "ReadPreparationBindingMismatch",
  "StorePersistenceFailed",
  "LocalWriterConflict",
  "SharedTargetPausedOrOwned",
  "StepNotSubmittable",
  "RunBindingMismatch",
  "AttemptNotRetryable",
  "TrustedHostUnavailable",
  "RequiredHostCapabilityUnavailable",
  "UntrustedHostEvidence",
  "SubmissionReceiptMissing",
  "CliOperationFailed",
  "LoggingDegraded"
]);
function diagnosticRecord(value) {
  requireValue(value !== null && typeof value === "object" && !Array.isArray(value), "InvalidDiagnosticRecord", "log");
  const raw2 = value, record3 = {};
  for (const [key, choices] of Object.entries(enums))
    if (choices.includes(String(raw2[key])))
      record3[key] = raw2[key];
  if (typeof raw2.timestamp === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(raw2.timestamp))
    record3.timestamp = raw2.timestamp;
  for (const key of ["requestId", "traceId", "parentRequestId", "runId", "planRef", "stepKey", "actionRef", "targetRef", "serverRequestId", "processInstanceId", "adapterBinding", "errorCode"])
    if (raw2[key] !== void 0)
      record3[key] = logRef(raw2[key]);
  if (typeof raw2.errorCode === "string" && errorCodes.has(raw2.errorCode))
    record3.errorCode = raw2.errorCode;
  for (const key of ["contractHash", "resourceSnapshotHash", "artifactHash", "requestHash"])
    if (typeof raw2[key] === "string" && /^[a-f0-9]{64}$/.test(raw2[key]))
      record3[key] = raw2[key];
  for (const key of ["eventSequence", "attempt", "droppedCount", "durationMs"])
    if (typeof raw2[key] === "number" && Number.isFinite(raw2[key]) && raw2[key] >= 0)
      record3[key] = raw2[key];
  for (const key of ["complete", "loggingDegraded", "truncated"])
    if (typeof raw2[key] === "boolean")
      record3[key] = raw2[key];
  for (const key of ["workload", "timings", "counters"])
    if (raw2[key] && typeof raw2[key] === "object") {
      record3[key] = Object.fromEntries(Object.entries(raw2[key]).filter(function([name, number]) {
        return numberKeys.has(name) && typeof number === "number" && Number.isFinite(number) && number >= 0;
      }));
    }
  return record3;
}
function diagnosticRun(run) {
  return {
    runRef: logRef(run.identity.runId),
    revision: run.revision,
    cancelled: run.cancelled,
    steps: run.steps.map(function(step) {
      const attempt = currentAttempt(step);
      return {
        stepRef: logRef(step.definition.stepKey),
        attempt: attempt.attempt,
        state: attempt.state,
        evidenceLevel: attempt.evidenceLevel,
        ...attempt.result ? { resultStatus: attempt.result.status } : {},
        ...attempt.fileAction ? { actionRef: logRef(attempt.fileAction.actionRef) } : {}
      };
    })
  };
}
function diagnosticStatus(logger) {
  return {
    sdkVersion: "0.1.0",
    protocolVersion: "1.0",
    logging: logger.effectiveConfiguration(),
    hostIntermediateState: "unavailable",
    hostSession: "excluded",
    upload: false,
    performanceLimits: false
  };
}
async function diagnosticLogs(projectRoot, environment, query = {}) {
  projectRoot = resolve6(projectRoot);
  requireValue(["uat", "production"].includes(environment) && await realpath3(projectRoot) === projectRoot, "DiagnosticPathEscape", "logs");
  exact(query, [], ["limit", "cursor", "runId", "stepKey", "traceId"], "query");
  const limit = query.limit ?? 100;
  requireValue(Number.isSafeInteger(limit) && limit >= 1 && limit <= 200, "InvalidDiagnosticLimit", "limit");
  for (const key of ["runId", "stepKey", "traceId"])
    requireValue(query[key] === void 0 || typeof query[key] === "string", "InvalidDiagnosticFilter", key);
  if (query.cursor) {
    exact(query.cursor, ["file", "offset"], [], "cursor");
    requireValue(/^\d{4}-\d\d-\d\d\/[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(query.cursor.file) && Number.isSafeInteger(query.cursor.offset) && query.cursor.offset >= 0, "InvalidDiagnosticCursor", "cursor");
  }
  const root = join7(projectRoot, ".ai-builder/logs/shared-builder", environment), files = [];
  try {
    requireValue(await realpath3(root) === root, "DiagnosticPathEscape", "logs");
    for (const day of await readdir4(root, { withFileTypes: true }))
      if (day.isDirectory() && /^\d{4}-\d\d-\d\d$/.test(day.name)) {
        for (const file of await readdir4(join7(root, day.name), { withFileTypes: true }))
          if (file.isFile() && /^[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(file.name))
            files.push(day.name + "/" + file.name);
      }
  } catch (error2) {
    if (errorCode(error2) !== "ENOENT")
      throw error2;
  }
  files.sort();
  if (query.cursor)
    requireValue(files.includes(query.cursor.file), "DiagnosticCursorUnavailable", "cursor");
  const records = [];
  let scannedBytes = 0, malformed = 0, incomplete = false;
  for (const file of files) {
    if (query.cursor && file < query.cursor.file)
      continue;
    let offset = query.cursor?.file === file ? query.cursor.offset : 0;
    requireValue(await realpath3(join7(root, file)) === join7(root, file), "DiagnosticPathEscape", "logs");
    const handle = await open4(join7(root, file), constants4.O_RDONLY | constants4.O_NOFOLLOW);
    try {
      const info = await handle.stat();
      requireValue(info.isFile() && offset <= info.size, "DiagnosticCursorUnavailable", "cursor");
      while (offset < info.size) {
        const buffer = Buffer.alloc(Math.min(16385, info.size - offset));
        const { bytesRead } = await handle.read(buffer, 0, buffer.length, offset);
        const end = buffer.subarray(0, bytesRead).indexOf(10);
        if (end < 0) {
          incomplete = true;
          break;
        }
        offset += end + 1;
        scannedBytes += end + 1;
        try {
          const record3 = diagnosticRecord(JSON.parse(buffer.subarray(0, end).toString("utf8")));
          if (Object.entries(query).filter(function([key]) {
            return ["runId", "stepKey", "traceId"].includes(key);
          }).every(function([key, value]) {
            return record3[key] === logRef(value);
          }))
            records.push(record3);
        } catch {
          malformed++;
        }
        if (records.length >= limit || scannedBytes >= 1024 * 1024)
          return { records, scannedBytes, malformed, incomplete, continuation: { file, offset } };
      }
    } finally {
      await handle.close();
    }
  }
  return { records, scannedBytes, malformed, incomplete, continuation: null };
}
async function exportDiagnostics(projectRoot, environment, logger, query, outputDirectory, run) {
  projectRoot = resolve6(projectRoot);
  const directory = resolve6(outputDirectory), parent = join7(projectRoot, ".ai-builder");
  requireValue(relative(parent, directory) !== "" && !relative(parent, directory).startsWith(".."), "DiagnosticOutputEscape", "directory");
  await privateDirectory(directory);
  requireValue((await lstat6(directory)).isDirectory(), "DiagnosticOutputEscape", "directory");
  const logs = await diagnosticLogs(projectRoot, environment, query);
  const status = diagnosticStatus(logger);
  status.logging.path = status.logging.path.startsWith(projectRoot + "/") ? relative(projectRoot, status.logging.path) : "stderr-or-custom-sink";
  const bundle = {
    formatVersion: "1.0",
    status,
    ...run ? { run: diagnosticRun(run) } : {},
    logs,
    exclusions: ["business-bodies", "credentials", "host-sessions"],
    uploaded: false
  };
  const path = join7(directory, "diagnostics-" + randomUUID4() + ".json");
  await atomicReplace(path, JSON.stringify(bundle));
  return { path, bundleHash: contentHash(asJson3(bundle)), records: logs.records.length, continuation: logs.continuation, uploaded: false };
}

// dist/runtime/fix-view-wire.js
function fixPreparedViewCreate(view, input2, binding, snapshots, rulesHash) {
  const { artifactHash, ...material2 } = view;
  requireValue(view.kind === "PreparedView" && view.policy === "ProductStrict" && view.validationPasses === 1 && view.rulesHash === rulesHash && view.inputHash === contentHash(asJson3(input2)) && artifactHash === contentHash(asJson3(material2)) && view.candidateHash === contentHash(asJson3(view.candidate.input.definition)) && same26(view.resourceSnapshotHashes, snapshots) && view.candidate.input.objectKind === "View" && view.candidate.input.operation === "Create" && same26(view.candidate.input.target, input2.target) && view.candidate.input.baseline === void 0 && view.candidate.baselineEvidence === void 0, "FixedArtifactMismatch", "create");
  const args = { applicationId: input2.target.applicationId, listId: input2.target.listId, kind: "View", input: {
    Mode: "Create",
    ObjectId: input2.target.objectId,
    Definition: { Layout: encodeUatViewCreate(view.candidate.input.definition, input2.target, input2.isDefault ?? (input2.layout !== void 0 && input2.layout.context.viewIndex.length === 0)) }
  } };
  return fixRequest({ candidate: view.candidate, validation: {
    candidateHash: contentHash(asJson3(view.candidate)),
    encodedArgumentsHash: contentHash(args),
    schemaHash: view.schemas[1].contentHash,
    policy: view.policy,
    checkedPaths: view.diffPaths
  }, binding, arguments: args, resourceSnapshotHash: contentHash(view.resourceSnapshotHashes) });
}
function fixPreparedViewUpdate(view, decoded, binding) {
  const { artifactHash, ...material2 } = view;
  requireValue(view.kind === "PreparedView" && view.validationPasses === 1 && view.policy === "ProductChangeScopedCompatibility" && artifactHash === contentHash(asJson3(material2)) && view.candidateHash === contentHash(asJson3(view.candidate.input.definition)), "FixedArtifactMismatch", "view");
  const paths = view.candidate.input.changedPaths;
  requireValue(paths.length === 1 && paths[0].startsWith("/LayoutView/"), "ChangeOutsideScope", "changedPaths");
  const outputs = view.schemas.filter(function(resource) {
    return resource.relativePath === viewRawFilterOutputPath;
  });
  requireValue(outputs.length <= 1, "FixedArtifactMismatch", "filterOutput");
  const args = { applicationId: decoded.target.applicationId, listId: decoded.target.listId, kind: "View", input: {
    Mode: "Update",
    ObjectId: decoded.target.objectId,
    Definition: { Layout: encodeUatView(decoded, view.candidate.input.definition, paths[0], outputs[0]?.content) }
  } };
  return fixRequest({ candidate: view.candidate, validation: {
    candidateHash: contentHash(asJson3(view.candidate)),
    encodedArgumentsHash: contentHash(args),
    schemaHash: view.schemas[0].contentHash,
    policy: view.policy,
    checkedPaths: paths
  }, binding, arguments: args, resourceSnapshotHash: contentHash(view.resourceSnapshotHashes) });
}

// dist/runtime/list-operation-contract.js
var carriers = {
  List: { ToolName: "appbuilder_list_write", DefinitionMember: "Metadata" },
  Fields: { ToolName: "appbuilder_list_fields_write", DefinitionMember: "Fields" },
  Form: { ToolName: "appbuilder_list_object_write", DefinitionMember: "Layout" },
  View: { ToolName: "appbuilder_list_object_write", DefinitionMember: "Layout" },
  PublicForm: { ToolName: "appbuilder_list_object_write", DefinitionMember: "PublicForm" },
  Notification: { ToolName: "appbuilder_list_object_write", DefinitionMember: "Notification" },
  SampleRecords: { ToolName: "appbuilder_list_sample_records_create", DefinitionMember: "records" }
};
function listOperationMismatches(value, target2, mode) {
  const observed = object(value, "contract");
  const expected = { Target: target2, Mode: mode, ...carriers[target2] };
  return Object.entries(expected).filter(function([field, value2]) {
    return observed[field] !== value2;
  }).map(function([field]) {
    return field;
  });
}
function requireListOperation(value, target2, mode) {
  const mismatches = listOperationMismatches(value, target2, mode);
  requireValue(mismatches.length === 0, "OperationContractMismatch", mismatches.join(","));
}

// dist/runtime/form-validation-metadata.js
function formValidationFields(metadata2) {
  return deepFreeze(metadata2.definitions.map(function({ Definition }) {
    const field = structuredClone(Definition);
    const rules = typeof field.Rules === "string" ? JSON.parse(field.Rules) : field.Rules;
    if (rules !== void 0) {
      assertJson(rules);
      return { ...field, Rules: rules };
    }
    return field;
  }));
}

// dist/runtime/standard-list-defaults.js
var STANDARD_LIST_DEFAULT_VIEW_URL = "default";
function validateStandardListFieldOrder(order, names) {
  if (order === void 0)
    return;
  requireValue(Array.isArray(order) && order.length === names.length && new Set(order).size === names.length && order.every(function(name) {
    return typeof name === "string" && names.includes(name);
  }), "InvalidStandardListFieldOrder", "fieldOrder");
}
var rule = function(rules, key) {
  return rules !== null && typeof rules === "object" && !Array.isArray(rules) && rules[key] === true;
};
var editableType = function(type3) {
  return type3 !== "autonumber" && type3 !== "calculated-column";
};
var requiredFormField = function(field) {
  return field.editable && (field.required || field.name === "Title");
};
function planStandardListDefaults(plan2) {
  requireValue(plan2.titleFieldId !== void 0 || plan2.systemFieldMode === "ServerDefault", "BasicListTitleFieldRequired", "Title");
  const fields = [
    {
      name: "Title",
      type: "input",
      required: plan2.titleFieldOptions?.titleFieldRequired === true,
      editable: true,
      ...plan2.titleFieldId === void 0 ? {} : { id: plan2.titleFieldId }
    },
    ...plan2.fields.map(function(field) {
      return {
        name: trimBuilderWhitespace(text(field.internalName, "internalName")),
        type: field.type,
        id: field.fieldId,
        required: rule(field.rules, "required"),
        editable: editableType(field.type) && !rule(field.rules, "readonly")
      };
    })
  ];
  const names = fields.map(function(field) {
    return ordinalIgnoreCaseKey(text(field.name, "internalName"));
  });
  requireValue(new Set(names).size === names.length, "DuplicateStandardListField", "fields");
  validateStandardListFieldOrder(plan2.fieldOrder, fields.map(function(field) {
    return field.name;
  }));
  if (plan2.fieldOrder) {
    const positions = new Map(plan2.fieldOrder.map(function(name, index) {
      return [name, index];
    }));
    fields.sort(function(a, b) {
      return positions.get(a.name) - positions.get(b.name);
    });
  }
  const form = fields.filter(function(field) {
    return field.editable;
  }).map(function(field) {
    return field.name;
  });
  const view = fields.filter(function(field) {
    return field.type !== "richtext" && field.type !== "list";
  }).map(function(field) {
    return field.name;
  });
  assertStandardListDefaultCoverage(fields, {
    form: form.map(function(name) {
      return { name, editable: true };
    }),
    view: view.map(function(name) {
      return { name, visible: true };
    })
  });
  return deepFreeze({
    applicationId: plan2.applicationId,
    listId: plan2.listId,
    fields,
    form,
    view,
    ...plan2.fieldOrder ? { enforceFormOrder: true } : {}
  });
}
function assertStandardListDefaultCoverage(fields, coverage) {
  if (coverage.form) {
    for (const field of fields.filter(requiredFormField)) {
      const matches = coverage.form.filter(function(control) {
        return control.name === field.name;
      });
      requireValue(matches.length === 1 && matches[0].editable, "StandardListDefaultFormFieldMissingOrNotEditable", field.name);
    }
  }
  if (coverage.view) {
    const title = coverage.view.filter(function(column) {
      return column.name === "Title";
    });
    requireValue(title.length === 1 && title[0].visible, "StandardListDefaultViewTitleNotVisible", "Title");
  }
}
function resolveStandardListDefaultFields(plan2, metadata2) {
  requireValue(metadata2.owner.applicationId === plan2.applicationId && metadata2.owner.listId === plan2.listId && metadata2.owner.listType === 1, "StandardListDefaultOwnerMismatch", "metadata");
  const definitions = formValidationFields(metadata2);
  const resolved = plan2.fields.map(function(field) {
    const matches = definitions.filter(function(definition2) {
      return definition2.InternalName === field.name;
    });
    const definition = matches[0];
    requireValue(matches.length === 1 && definition && definition.ListID === plan2.listId && definition.Type === field.type && (field.id === void 0 || definition.FieldID === field.id) && definition.IsSystem === (field.name === "Title") && (field.name !== "Title" || definition.FieldName === "Title"), "StandardListDefaultFieldMismatch", field.name);
    int64(definition.FieldID, field.name);
    const required3 = rule(definition.Rules, "required");
    const editable = editableType(definition.Type) && !rule(definition.Rules, "readonly");
    requireValue((!field.required || required3) && (!field.editable || editable), "StandardListDefaultFieldRulesMismatch", field.name);
    return { ...field, required: field.required || required3, definition };
  });
  const byName = new Map(resolved.map(function(field) {
    return [field.name, field.definition];
  }));
  for (const definition of definitions) {
    if (!definition.IsSystem && editableType(definition.Type) && rule(definition.Rules, "required") && !rule(definition.Rules, "readonly")) {
      requireValue(byName.has(definition.InternalName), "UnplannedRequiredStandardListField", definition.InternalName);
    }
  }
  return deepFreeze({
    scope: { applicationId: plan2.applicationId, listId: plan2.listId },
    fields: resolved,
    form: plan2.form.map(function(name) {
      return byName.get(name);
    }),
    view: plan2.view.map(function(name) {
      return byName.get(name);
    }),
    ...plan2.enforceFormOrder ? { enforceFormOrder: true } : {}
  });
}
function buildStandardListDefaultViewColumns(fields) {
  return defaultViewColumns(fields.view);
}
function assertStandardListDefaultForm(fields, definition) {
  const controls = controlTreeEntries(definition.LayoutView).flatMap(function({ control }) {
    const field = fields.fields.find(function(value) {
      return value.definition.FieldName === control.binding || value.definition.FieldID === control.fieldID;
    });
    if (!field)
      return [];
    requireValue(control.binding === field.definition.FieldName && control.fieldID === field.definition.FieldID && control.type === field.type, "StandardListDefaultFormBindingMismatch", field.name);
    const attrs = control.attrs;
    return [{ name: field.name, editable: control.readonly !== true && control.disabled !== true && control.hidden !== true && !rule(attrs, "readonly") && !rule(attrs, "disabled") && !rule(attrs, "hidden") && (!field.required || rule(attrs, "required")) }];
  });
  assertStandardListDefaultCoverage(fields.fields, { form: controls });
  if (fields.enforceFormOrder) {
    const planned = new Set(fields.form.map(function(field) {
      return field.InternalName;
    }));
    const actual = controls.filter(function(control) {
      return planned.has(control.name);
    });
    requireValue(actual.length === fields.form.length && actual.every(function(control, index) {
      return control.name === fields.form[index].InternalName;
    }), "StandardListDefaultFormOrderMismatch", "Form");
  }
}
function assertStandardListDefaultView(fields, definition) {
  const columns = object(definition.LayoutView, "LayoutView").layout;
  requireValue(definition.Type === 0 && definition.IsDefault === true && Array.isArray(columns), "StandardListDefaultViewMismatch", "View");
  const coverage = columns.flatMap(function(value) {
    const column = object(value, "column");
    const field = fields.fields.find(function(entry) {
      return entry.definition.FieldName === column.FieldName || entry.definition.FieldID === column.FieldID;
    });
    if (!field)
      return [];
    requireValue(column.FieldID === field.definition.FieldID && column.FieldName === field.definition.FieldName && column.Type === field.type, "StandardListDefaultViewBindingMismatch", field.name);
    return [{ name: field.name, visible: column.Show === true }];
  });
  assertStandardListDefaultCoverage(fields.fields, { view: coverage });
  const planned = new Set(fields.view.map(function(field) {
    return field.InternalName;
  }));
  const visible = coverage.filter(function(column) {
    return column.visible && planned.has(column.name);
  });
  requireValue(visible.length === fields.view.length && visible.every(function(column, index) {
    return column.name === fields.view[index].InternalName;
  }), "StandardListDefaultViewColumnsMismatch", "View");
}
function assertDisplay(value, formId) {
  const layout = object(typeof value === "string" ? JSON.parse(value) : value, "LayoutView");
  for (const mode of ["add", "edit", "view"]) {
    requireValue(layout[mode] === formId, "StandardListDefaultDisplayBindingMismatch", mode);
  }
}
function assertStandardListDefaultRequest(fields, target2, kind, args, formId) {
  const request = object(args, "request"), input2 = object(request.input, "request.input");
  requireValue(target2.listType === 1 && fields.scope.applicationId === target2.applicationId && fields.scope.listId === target2.listId && request.applicationId === target2.applicationId && request.listId === target2.listId, "StandardListDefaultOwnerMismatch", kind);
  if (kind === "FormDisplay") {
    requireValue(input2.Mode === "Update" && target2.objectId === target2.listId, "StandardListDefaultRequestMismatch", kind);
    assertDisplay(object(input2.Metadata, "Metadata").LayoutView, int64(formId));
    return;
  }
  requireValue(request.kind === kind && input2.Mode === "Create" && input2.ObjectId === target2.objectId, "StandardListDefaultRequestMismatch", kind);
  const layout = object(input2.Definition, "Definition").Layout;
  if (kind === "Form")
    assertStandardListDefaultForm(fields, decodeFormUpdateLayout(layout, target2).definition);
  else
    assertStandardListDefaultView(fields, decodeUatView(layout, target2).definition);
}
function readData(response3, label2) {
  const body = object(parseMcpBody(response3), label2);
  requireValue(body.Status === 0, "StandardListDefaultReadUnavailable", label2);
  return object(body.Data, label2 + ".Data");
}
function verifyStandardListDefaultsReadback(plan2, ids, reads, expectedViewUrl, expectedFields = []) {
  const formId = int64(ids.formId, "formId"), viewId = int64(ids.viewId, "viewId");
  const base3 = { applicationId: int64(plan2.applicationId), listId: int64(plan2.listId), listType: 1 };
  const metadata2 = readData(reads.metadata, "metadata");
  const fields = resolveStandardListDefaultFields(plan2, decodeUatMetadataReadV2(metadata2, base3));
  for (const expected of expectedFields.filter(function(field) {
    return field.Type === "radio" && rule(field.Rules, "show_color");
  })) {
    const actual = fields.fields.find(function(field) {
      return field.definition.FieldID === expected.FieldID;
    })?.definition;
    const actualRules = object(actual?.Rules, "Rules");
    const expectedRules = object(expected.Rules, "Rules");
    for (const key of ["show_color", "choices", "color_choices"]) {
      const saved = actualRules[key];
      requireValue(saved !== void 0 && canonicalJson(saved) === canonicalJson(expectedRules[key]), "StandardListRadioColorsReadbackMismatch", "".concat(expected.InternalName, ".Rules.").concat(key));
    }
  }
  const index = object(metadata2.ObjectIndex, "metadata.ObjectIndex");
  requireValue(Array.isArray(index.Items), "IncompleteObjectIndex", "metadata.ObjectIndex.Items");
  const items2 = index.Items.map(function(item) {
    return object(item, "metadata.ObjectIndex.Items");
  });
  requireValue(items2.filter(function(item) {
    return item.Kind === "Form" && item.Type === 1 && item.ObjectID === formId;
  }).length === 1, "StandardListDefaultFormMissingFromIndex", "metadata.ObjectIndex.Items");
  const defaultViews = items2.filter(function(item) {
    return item.Kind === "View" && item.IsDefault === true;
  });
  requireValue(defaultViews.length === 1 && defaultViews[0].Type === 0 && defaultViews[0].ObjectID === viewId, "StandardListDefaultViewMismatchInIndex", "metadata.ObjectIndex.Items");
  assertStandardListDefaultForm(fields, decodeFormUpdateLayout(readData(reads.form, "Form").Layout, { ...base3, objectId: formId }).definition);
  const view = decodeUatView(readData(reads.view, "View").Layout, { ...base3, objectId: viewId }).definition;
  assertStandardListDefaultView(fields, view);
  if (expectedViewUrl !== void 0) {
    requireValue(object(view.Ext1, "View.Ext1").Url === expectedViewUrl, "StandardListDefaultViewUrlMismatch", "View.Ext1.Url");
  }
  assertDisplay(metadata2.LayoutView, formId);
}

// dist/runtime/list-coordinator.js
var rootKey = "create-list";
var childKeys = ["fields", "default-form", "default-view", "display"];
var kinds = ["BasicList", "Fields", "Form", "View", "FormDisplay", "Notification"];
var modes = ["Create", "Create", "Update", "Update", "Update", "Create"];
var requiredKeys = function(plan2) {
  return [rootKey, ...childKeys.filter(function(key) {
    return key !== "fields" || plan2.fields.length > 0;
  }), ...plan2.notificationId ? ["notification"] : []];
};
var guid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
function confirmedFieldAddition(intent, saved) {
  if (intent.generatedIds !== void 0 || intent.type !== "radio" || intent.rules?.show_color !== true)
    return intent;
  const rules = object(saved.Rules, "field.Rules");
  requireValue(Array.isArray(rules.color_choices), "InvalidConfirmedRadioChoices", intent.internalName);
  const generatedIds = rules.color_choices.map(function(choice) {
    return text(object(choice, "color_choices").key, "color_choices.key");
  });
  requireValue(Array.isArray(intent.rules.choices) && generatedIds.length === intent.rules.choices.length && generatedIds.every(function(id2) {
    return guid.test(id2);
  }) && new Set(generatedIds.map(function(id2) {
    return id2.toLowerCase();
  })).size === generatedIds.length, "InvalidConfirmedRadioChoices", intent.internalName);
  return { ...intent, generatedIds };
}
function checkPlan(plan2) {
  exact(plan2, ["applicationId", "listId", "title", "description", "fields"], ["notificationId", "titleFieldId", "systemFieldMode", "titleFieldOptions", "fieldOrder"], "plan");
  int64(plan2.applicationId);
  int64(plan2.listId);
  text(plan2.title, "title");
  requireValue(plan2.title.trim().length > 0 && typeof plan2.description === "string" && Array.isArray(plan2.fields), "ListPlanOutsideScope", "plan");
  if (Object.hasOwn(plan2, "notificationId"))
    int64(plan2.notificationId, "notificationId");
  if (Object.hasOwn(plan2, "systemFieldMode"))
    requireValue(plan2.systemFieldMode === "ServerDefault" && !Object.hasOwn(plan2, "titleFieldId"), "InvalidSystemFieldMode", "plan");
  const ids = [plan2.listId, ...plan2.notificationId ? [int64(plan2.notificationId)] : []];
  if (Object.hasOwn(plan2, "titleFieldId"))
    ids.push(int64(plan2.titleFieldId, "titleFieldId"));
  if (Object.hasOwn(plan2, "titleFieldOptions")) {
    requireValue(plan2.titleFieldId, "BasicListTitleFieldRequired", "titleFieldOptions");
    const options = exact(plan2.titleFieldOptions, [], ["titleFieldDisplayName", "titleFieldPlaceholder", "titleFieldRequired"], "titleFieldOptions");
    for (const key of ["titleFieldDisplayName", "titleFieldPlaceholder"])
      if (Object.hasOwn(options, key))
        requireValue(typeof options[key] === "string", "InvalidTitleFieldOptions", key);
    if (Object.hasOwn(options, "titleFieldRequired"))
      requireValue(typeof options.titleFieldRequired === "boolean", "InvalidTitleFieldOptions", "titleFieldRequired");
  }
  const names = /* @__PURE__ */ new Set(), internal = /* @__PURE__ */ new Set();
  for (const field of plan2.fields) {
    exact(field, ["fieldId", "displayName", "internalName", "type"], ["defaultValue", "isUnique", "rules", "generatedIds"], "field");
    ids.push(int64(field.fieldId));
    const name = ordinalIgnoreCaseKey(text(field.displayName, "displayName")), key = ordinalIgnoreCaseKey(text(field.internalName, "internalName"));
    if (plan2.titleFieldId || plan2.systemFieldMode)
      requireValue(name !== "TITLE" && key !== "TITLE", "DuplicateTitleField", "fields");
    text(field.type, "type");
    requireValue(!names.has(name) && !internal.has(key), "InvalidListFields", "fields");
    names.add(name);
    internal.add(key);
  }
  requireValue(new Set(ids).size === ids.length, "DuplicateListIdentity", "plan");
  validateStandardListFieldOrder(plan2.fieldOrder, ["Title", ...plan2.fields.map(function(field) {
    return trimBuilderWhitespace(field.internalName);
  })]);
}
function basicListPlanHash(plan2) {
  checkPlan(plan2);
  return contentHash(asJson3(plan2));
}
function target(plan2, objectId = plan2.listId) {
  return { applicationId: plan2.applicationId, listId: plan2.listId, objectId, listType: 1 };
}
function basicListRootStep(plan2) {
  return { stepKey: rootKey, target: target(plan2), objectKind: "BasicList", operation: "Create", dependencyStepKeys: [] };
}
function readUnboundListFormDisplay(value) {
  if (value === void 0 || value === null)
    return {};
  requireValue(typeof value === "string", "IncompleteDisplayBaseline", "LayoutView");
  const display = object(JSON.parse(value), "LayoutView");
  requireValue(["add", "edit", "view"].every(function(key) {
    return !Object.hasOwn(display, key);
  }), "ListChildrenAlreadyInitialized", "LayoutView");
  return display;
}
function confirmed(step) {
  const a = currentAttempt(step), result = a.result, request = a.prepared?.request, receipt = result?.receipt;
  if (a.state !== "Succeeded" || result?.status !== "Succeeded" || result.actualStatus !== 0 || !a.fileAction || !request || receipt?.kind !== "McpList")
    return [];
  const kind = step.definition.objectKind === "BasicList" || step.definition.objectKind === "FormDisplay" ? "List" : step.definition.objectKind;
  const ids = request.candidate.input.objectKind === "Fields" ? request.candidate.input.definition.Upserts.map(function(f) {
    return f.FieldID;
  }) : [requireListTarget(step.definition.target).objectId];
  return receipt.Kind === kind && receipt.ListId === requireListTarget(step.definition.target).listId && receipt.Deleted === false && (!receipt.DeletedIds || receipt.DeletedIds.length === 0) && same26(receipt.ObjectIds, ids) ? receipt.ObjectIds : [];
}
var ListCoordinator = class {
  store;
  advancing = false;
  plan;
  identity;
  constructor(store, identity2, plan2) {
    this.store = store;
    checkIdentity(identity2);
    requireValue(identity2.planHash === basicListPlanHash(plan2), "ListPlanBindingMismatch", "planHash");
    requireValue(isNativeHost(identity2.host) && isAtomicNativeConnection(identity2), "ListCoordinatorOutsideScope", "identity");
    this.identity = deepFreeze(structuredClone(identity2));
    this.plan = deepFreeze(structuredClone(plan2));
  }
  start() {
    return this.store.createRun(this.identity, [basicListRootStep(this.plan)]);
  }
  confirmed(step) {
    var _this = this;
    const ids = confirmed(step), input2 = currentAttempt(step).prepared?.request?.candidate.input;
    if (!ids.length || !input2)
      return [];
    if (input2.objectKind === "BasicList" && !same26(input2.definition, prepareBasicList(target(this.plan), this.plan.title, this.plan.description, input2.resources, this.plan.titleFieldId, this.plan.titleFieldOptions).input.definition))
      return [];
    if (step.definition.stepKey === "default-view" && input2.objectKind === "View" && (input2.definition.IsDefault !== true || input2.definition.Type !== 0))
      return [];
    if (input2.objectKind === "Fields") {
      if (!same26(input2.definition.Upserts.map(function(f) {
        return f.FieldID;
      }), this.plan.fields.map(function(f) {
        return f.fieldId;
      })) || !input2.definition.Upserts.every(function(f, i) {
        return f.ListID === _this.plan.listId && f.Type === _this.plan.fields[i].type && f.DisplayName === _this.plan.fields[i].displayName && f.InternalName === _this.plan.fields[i].internalName;
      }))
        return [];
      const context2 = input2.resources.filter(function(resource) {
        return resource.relativePath === "defaults/datalist/field/fixed-read.json";
      });
      if (context2.length || this.plan.fields.some(function(field) {
        return ["defaultValue", "rules", "isUnique"].some(function(key) {
          return Object.hasOwn(field, key);
        });
      })) {
        if (context2.length !== 1)
          return [];
        const captured = object(JSON.parse(context2[0].content), "fields/context");
        if (!same26(captured.approved, this.approvedFields()))
          return [];
        const rebuilt = prepareFields({
          target: requireListTarget(step.definition.target),
          baseline: captured.baseline,
          additions: this.plan.fields.map(function(field, index) {
            return confirmedFieldAddition(field, input2.definition.Upserts[index]);
          }),
          approved: this.approvedFields(),
          resources: input2.resources,
          ...typeof captured.currentTime === "string" ? { currentTime: captured.currentTime } : {},
          ...captured.timeZone === void 0 ? {} : { timeZone: asJson3(captured.timeZone) }
        }, captured.lookupSources);
        if (!same26(rebuilt.added, input2.definition.Upserts))
          return [];
      }
    }
    return ids;
  }
  async run() {
    const run = await this.store.loadRun(this.identity.runId);
    requireValue(same26(run.identity, this.identity), "ListPlanBindingMismatch", "identity");
    checkedRun(run);
    const keys2 = requiredKeys(this.plan);
    requireValue(run.steps.length === 1 || run.steps.length === keys2.length, "IncompleteListSteps", "steps");
    requireValue(same26(run.steps[0].definition, basicListRootStep(this.plan)), "ListPlanBindingMismatch", "root");
    const form = run.steps.find(function(step) {
      return step.definition.stepKey === "default-form";
    });
    for (const [i, step] of run.steps.entries()) {
      const j = [rootKey, ...childKeys, "notification"].indexOf(step.definition.stepKey);
      requireValue(step.definition.stepKey === keys2[i] && requireListTarget(step.definition.target).applicationId === this.plan.applicationId && requireListTarget(step.definition.target).listId === this.plan.listId && requireListTarget(step.definition.target).listType === 1, "ListPlanBindingMismatch", "steps");
      if (i)
        requireValue(same26(step.definition.dependencyStepKeys, [keys2[i - 1]]), "ListStepOrderMismatch", "dependencies");
      const expected = j === 2 || j === 3 ? form.definition.operation : modes[j];
      const mixedDefaults = j === 3 && ["Create", "Update"].includes(step.definition.operation);
      requireValue(step.definition.objectKind === kinds[j] && (step.definition.operation === expected || mixedDefaults) && (!(j === 2 || j === 3) || ["Create", "Update"].includes(step.definition.operation)), "ListStepOrderMismatch", "operation");
      if ([1, 4].includes(j))
        requireValue(requireListTarget(step.definition.target).objectId === this.plan.listId, "ListPlanBindingMismatch", "target");
      if (j === 5)
        requireValue(requireListTarget(step.definition.target).objectId === this.plan.notificationId, "ListPlanBindingMismatch", "notification");
      if (j === 2 || j === 3)
        requireValue(step.definition.identitySource && same26(step.definition.identitySource, form.definition.identitySource), "DefaultIdentitySourceMissing", "identitySource");
    }
    return run;
  }
  /** Host supplied necessary identity read. It neither verifies a save nor attests host authentication. */
  async attachDefaults(revision2, metadata2, missingViewId, missingFormId) {
    const newViewId = missingViewId === void 0 ? void 0 : int64(missingViewId, "missingViewId");
    const newFormId = missingFormId === void 0 ? void 0 : int64(missingFormId, "missingFormId");
    requireValue(newFormId === void 0 || newViewId === void 0, "DefaultRecoveryOutsideScope", "identities");
    const captured = structuredClone(asJson3(metadata2));
    const run = await this.run();
    requireValue(!run.cancelled && this.confirmed(run.steps[0]).length === 1, "ListNotReceiptConfirmed", rootKey);
    const response3 = object(parseMcpBody(captured), "metadata");
    requireValue(response3.Status === 0, "ListIdentityReadUnavailable", "Status");
    const data3 = object(response3.Data, "metadata.Data");
    requireValue(data3.ListId === this.plan.listId && data3.ListSetId === this.plan.applicationId && data3.Type === 1 && data3.ReadOnly === false, "ListIdentityReadMismatch", "metadata");
    const index = object(data3.ObjectIndex, "ObjectIndex");
    requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "IncompleteObjectIndex", "Items");
    const items2 = index.Items.map(function(v) {
      return object(v, "item");
    });
    const forms = items2.filter(function(v) {
      return v.Kind === "Form";
    });
    let formId = newFormId;
    if (formId !== void 0) {
      requireValue(Object.hasOwn(data3, "LayoutView"), "IncompleteDisplayBaseline", "LayoutView");
      readUnboundListFormDisplay(data3.LayoutView);
      requireValue(forms.length === 0 && !items2.some(function(item) {
        return item.ObjectID === newFormId;
      }), "DefaultIdentityUnavailable", "ObjectIndex");
    } else {
      requireValue(typeof data3.LayoutView === "string", "IncompleteDisplayBaseline", "LayoutView");
      const display = object(JSON.parse(data3.LayoutView), "LayoutView");
      formId = int64(display.add, "add");
      requireValue(display.edit === formId && display.view === formId, "AmbiguousDefaultForm", "LayoutView");
      requireValue(forms.filter(function(item) {
        return item.Type === 1 && item.ObjectID === formId;
      }).length === 1, "DefaultIdentityUnavailable", "ObjectIndex");
    }
    const layouts = items2.filter(function(v) {
      return v.Kind === "View";
    }), defaults = layouts.filter(function(v) {
      return v.IsDefault === true;
    });
    requireValue(newViewId === void 0 ? defaults.length === 1 && defaults[0].Type === 0 && (newFormId === void 0 || layouts.every(function(item) {
      return typeof item.IsDefault === "boolean";
    })) : layouts.length === 0 && !items2.some(function(item) {
      return item.ObjectID === newViewId;
    }), "DefaultIdentityUnavailable", "ObjectIndex");
    const viewId = newViewId ?? int64(defaults[0].ObjectID), ids = [
      this.plan.listId,
      formId,
      viewId,
      ...this.plan.fields.map(function(f) {
        return f.fieldId;
      }),
      ...this.plan.titleFieldId ? [this.plan.titleFieldId] : [],
      ...this.plan.notificationId ? [this.plan.notificationId] : []
    ];
    requireValue(new Set(ids).size === ids.length, "DuplicateListIdentity", "defaults");
    return this.appendChildren(run, revision2, response3, formId, viewId, newFormId === void 0 ? "Update" : "Create", newViewId === void 0 ? "Update" : "Create");
  }
  /** Empty observed index permits planned child Create IDs; these IDs are not observed saved defaults. */
  async initializeChildren(revision2, metadata2, identities2) {
    asJson3({ metadata: metadata2, identities: identities2 });
    const captured = structuredClone({ metadata: metadata2, identities: identities2 });
    const selected2 = object(captured.identities, "identities");
    exact(selected2, ["formId", "viewId"], [], "identities");
    const formId = int64(selected2.formId, "formId"), viewId = int64(selected2.viewId, "viewId");
    const run = await this.run();
    requireValue(!run.cancelled && this.confirmed(run.steps[0]).length === 1, "ListNotReceiptConfirmed", rootKey);
    const response3 = object(parseMcpBody(captured.metadata), "metadata");
    requireValue(response3.Status === 0, "ListIdentityReadUnavailable", "Status");
    const data3 = object(response3.Data, "Data"), index = object(data3.ObjectIndex, "ObjectIndex");
    requireValue(data3.ListId === this.plan.listId && data3.ListSetId === this.plan.applicationId && data3.Type === 1 && data3.ReadOnly === false, "ListIdentityReadMismatch", "metadata");
    requireValue(Array.isArray(index.Items) && index.Items.length === 0 && (index.TotalCount === void 0 || index.TotalCount === 0), "ListChildrenAlreadyInitialized", "ObjectIndex");
    readUnboundListFormDisplay(data3.LayoutView);
    const ids = [
      this.plan.listId,
      formId,
      viewId,
      ...this.plan.fields.map(function(f) {
        return f.fieldId;
      }),
      ...this.plan.titleFieldId ? [this.plan.titleFieldId] : [],
      ...this.plan.notificationId ? [this.plan.notificationId] : []
    ];
    requireValue(new Set(ids).size === ids.length, "DuplicateListIdentity", "identities");
    return this.appendChildren(run, revision2, response3, formId, viewId, "Create");
  }
  appendChildren(run, revision2, response3, formId, viewId, operation4, viewOperation = operation4) {
    const identitySource = { kind: "McpNecessaryIdentityRead", responseHash: contentHash(asJson3(response3)) };
    const definitions = [
      ...this.plan.fields.length ? [{ stepKey: "fields", target: target(this.plan), objectKind: "Fields", operation: "Create", dependencyStepKeys: [rootKey] }] : [],
      { stepKey: "default-form", target: target(this.plan, formId), objectKind: "Form", operation: operation4, dependencyStepKeys: [this.plan.fields.length ? "fields" : rootKey], identitySource },
      { stepKey: "default-view", target: target(this.plan, viewId), objectKind: "View", operation: viewOperation, dependencyStepKeys: ["default-form"], identitySource },
      { stepKey: "display", target: target(this.plan), objectKind: "FormDisplay", operation: "Update", dependencyStepKeys: ["default-view"] },
      ...this.plan.notificationId ? [{
        stepKey: "notification",
        target: target(this.plan, this.plan.notificationId),
        objectKind: "Notification",
        operation: "Create",
        dependencyStepKeys: ["display"]
      }] : []
    ];
    requireValue(run.revision === revision2, "RevisionConflict", "revision");
    if (run.steps.length > 1) {
      requireValue(same26(run.steps.slice(1).map(function(s) {
        return s.definition;
      }), definitions), "DefaultIdentityChanged", "steps");
      return run;
    }
    return this.store.appendSteps(this.identity, revision2, definitions);
  }
  receipt(run) {
    var _this = this;
    const requiredStepKeys = requiredKeys(this.plan), missingStepKeys = requiredStepKeys.filter(function(k) {
      return !run.steps.some(function(s) {
        return s.definition.stepKey === k;
      });
    });
    const steps = run.steps.flatMap(function(s) {
      return s.attempts.map(function(a2) {
        return {
          stepKey: s.definition.stepKey,
          attempt: a2.attempt,
          operationId: a2.operationId,
          state: a2.state,
          ...a2.fileAction ? { actionRef: a2.fileAction.actionRef } : {},
          ...a2.prepared?.request ? { requestHash: a2.prepared.request.requestHash } : {},
          ...a2.result ? { result: a2.result } : {},
          confirmedIds: a2 === currentAttempt(s) ? _this.confirmed(s).map(function(id2) {
            return int64(id2);
          }) : []
        };
      });
    });
    const unresolved2 = run.steps.find(function(s) {
      return _this.confirmed(s).length === 0;
    }), a = unresolved2 && currentAttempt(unresolved2);
    const status = run.cancelled ? "Cancelled" : !unresolved2 && missingStepKeys.length === 0 ? "Succeeded" : a?.state === "WaitingManual" || a?.state === "Submitting" || a?.state === "Succeeded" ? "Unknown" : a?.state === "Failed" ? "RepairRequired" : !unresolved2 ? "WaitingIdentity" : "Ready";
    return deepFreeze({
      runId: run.identity.runId,
      planRef: run.identity.planRef,
      planHash: run.identity.planHash,
      revision: run.revision,
      status,
      requiredStepKeys,
      missingStepKeys,
      steps,
      cancelled: run.cancelled,
      proof: status === "Succeeded" ? "WriteAcknowledged" : "Incomplete",
      ...status === "Ready" && unresolved2 ? { nextStepKey: unresolved2.definition.stepKey } : {}
    });
  }
  async summary() {
    return this.receipt(await this.run());
  }
  async resume(revision2) {
    await this.run();
    return this.receipt(await this.store.resume(this.identity, revision2));
  }
  /** At most one selected step; no automatic retry, polling, compensation or replacement storage pipeline. */
  async advance(handler) {
    requireValue(!this.advancing, "ListCoordinatorBusy", "advance");
    this.advancing = true;
    try {
      const run = await this.run(), receipt = this.receipt(run);
      requireValue(receipt.status === "Ready" && receipt.nextStepKey, "ListStepPaused", receipt.status);
      const step = run.steps.find(function(s) {
        return s.definition.stepKey === receipt.nextStepKey;
      });
      if (step.definition.objectKind === "BasicList" && isAtomicNativeConnection(this.identity))
        this.requireNativeCreate(currentAttempt(step).prepared?.request);
      const fields = ["Form", "View", "FormDisplay", "Notification"].includes(step.definition.objectKind) ? this.fieldContext(run) : void 0;
      await handler(deepFreeze(structuredClone(step.definition)), currentAttempt(step).attempt, fields);
      return await this.summary();
    } finally {
      this.advancing = false;
    }
  }
  async repair(revision2, stepKey, attempt) {
    var _this = this;
    const run = await this.run(), receipt = this.receipt(run), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
    requireValue(receipt.status === "RepairRequired" && step && run.steps.find(function(s) {
      return _this.confirmed(s).length === 0;
    }) === step, "ListRepairOutsideScope", stepKey);
    return this.receipt(await this.store.newAttempt(this.identity, revision2, stepKey, attempt));
  }
  /** Receipt-confirmed fields from this List's retained request; never reload metadata to supplement identity. */
  fieldContext(run) {
    if (this.plan.fields.length === 0)
      return deepFreeze({ listId: this.plan.listId, definitionProof: "HardValidatedFixedRequest", fields: [] });
    const step = run.steps.find(function(s) {
      return s.definition.stepKey === "fields";
    }), a = step && currentAttempt(step), input2 = a?.prepared?.request?.candidate.input;
    requireValue(step && this.confirmed(step).length === this.plan.fields.length && input2?.objectKind === "Fields", "FieldsNotReceiptConfirmed", "fields");
    return deepFreeze({ listId: this.plan.listId, definitionProof: "HardValidatedFixedRequest", fields: input2.definition.Upserts.map(function(field) {
      return {
        field,
        proof: "WriteAcknowledged",
        definitionProof: "HardValidatedFixedRequest",
        isFilterMapping: "unavailable",
        actionRef: a.fileAction.actionRef,
        runId: run.identity.runId
      };
    }) });
  }
  async fields() {
    return this.fieldContext(await this.run());
  }
  approvedFields() {
    return deepFreeze(this.plan.fields.map(function({ fieldId, generatedIds, ...intent }) {
      return structuredClone(intent);
    }));
  }
  formContext(run) {
    const step = run.steps.find(function(s) {
      return s.definition.stepKey === "default-form";
    });
    requireValue(step && this.confirmed(step).length === 1, "FormNotReceiptConfirmed", "default-form");
    const a = currentAttempt(step);
    return deepFreeze({
      formId: requireListTarget(step.definition.target).objectId,
      listId: this.plan.listId,
      stepKey: "default-form",
      attempt: a.attempt,
      actionRef: a.fileAction.actionRef,
      requestHash: a.prepared.request.requestHash,
      proof: "WriteAcknowledged"
    });
  }
  async form() {
    return this.formContext(await this.run());
  }
  /** Preparation selects only the next unresolved child. Restoration may inspect its original fixed attempt. */
  async childContext(revision2, stepKey, attempt, purpose = "Prepare") {
    var _this = this;
    const run = await this.run(), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
    requireValue(run.revision === revision2, "RevisionConflict", "revision");
    requireValue(step && stepKey !== rootKey && currentAttempt(step).attempt === attempt && ["Prepare", "Restore"].includes(purpose), "ListChildOutsideScope", stepKey);
    if (purpose === "Prepare")
      requireValue(!run.cancelled && this.receipt(run).nextStepKey === stepKey, "ListStepPaused", stepKey);
    requireValue(this.confirmed(run.steps[0]).length === 1 && step.definition.dependencyStepKeys.every(function(key) {
      const parent = run.steps.find(function(s) {
        return s.definition.stepKey === key;
      });
      return parent && _this.confirmed(parent).length > 0;
    }), "ListPrefixNotReceiptConfirmed", stepKey);
    return deepFreeze({
      runId: run.identity.runId,
      revision: revision2,
      stepKey,
      attempt,
      objectKind: step.definition.objectKind,
      operation: step.definition.operation,
      target: structuredClone(requireListTarget(step.definition.target)),
      ...stepKey !== "fields" ? { fields: this.fieldContext(run) } : {},
      ...stepKey === "display" ? { form: this.formContext(run) } : {},
      ...step.definition.identitySource ? { identitySource: structuredClone(step.definition.identitySource) } : {}
    });
  }
  async notificationScope() {
    requireValue(this.plan.notificationId, "NotificationOutsidePlan", "notification");
    const context2 = await this.fields();
    return deepFreeze({
      applicationId: this.plan.applicationId,
      listId: this.plan.listId,
      title: this.plan.title + " Notification",
      fieldIds: context2.fields.map(function(f) {
        return f.field.FieldID;
      }),
      fieldActionRef: context2.fields[0]?.actionRef ?? currentAttempt((await this.run()).steps[0]).fileAction.actionRef,
      fieldRunId: this.identity.runId
    });
  }
  /** Never treat product initialization/local placeholders as a native safe Create contract. */
  requireNativeCreate(request) {
    requireValue(request, "BasicListSafetyUnconfirmed", native_basic_list_generated_default.safety.issueId);
    requireValue(this.plan.titleFieldId || this.plan.systemFieldMode === "ServerDefault", "BasicListTitleFieldRequired", "plan/titleFieldId");
    requireValue(request && request.binding.adapterBinding === basic_list_execution_generated_default.adapterBinding && request.binding.operation === "create" && request.candidate.input.objectKind === "BasicList" && same26(request.candidate.input.target, target(this.plan)) && same26(request.candidate.input.definition, prepareBasicList(target(this.plan), this.plan.title, this.plan.description, request.candidate.input.resources, this.plan.titleFieldId, this.plan.titleFieldOptions).input.definition) && same26(request.arguments, encodeBasicList(request.candidate.input.definition, target(this.plan))), "BasicListSafetyUnconfirmed", native_basic_list_generated_default.safety.issueId);
    validateFormWire(request.arguments, native_basic_list_generated_default.createOperation.InputSchema);
  }
  draft(resources) {
    const candidate3 = prepareBasicList(target(this.plan), this.plan.title, this.plan.description, resources, this.plan.titleFieldId, this.plan.titleFieldOptions);
    requireValue(candidate3.input.objectKind === "BasicList", "InvalidBasicList", "candidate");
    const argumentsValue = encodeBasicList(candidate3.input.definition, requireListTarget(candidate3.input.target));
    validateFormWire(argumentsValue, native_basic_list_generated_default.createOperation.InputSchema);
    return deepFreeze({
      candidate: candidate3,
      arguments: argumentsValue,
      nativeExecution: "Blocked",
      issueId: native_basic_list_generated_default.safety.issueId,
      safety: native_basic_list_generated_default.safety,
      proof: "HardValidatedLocalDraft",
      automaticReadback: false,
      automaticReplay: false
    });
  }
};

// dist/runtime/workflow-resource-source.js
async function readCompleteWorkflowResources(catalog, allowedScopes, signal) {
  return readCompleteNativePhaseResources(catalog, allowedScopes, WORKFLOW_BUILDER_PHASES, signal);
}
async function readStandaloneApprovalWorkflowResources(catalog, allowedScopes, signal) {
  const [workflow, formula, expression] = await Promise.all([
    readCompleteWorkflowResources(catalog, allowedScopes, signal),
    readWorkflowFormulaResources(catalog, allowedScopes, signal),
    readCompleteWorkflowExpressionResources(catalog, signal)
  ]);
  const resources = /* @__PURE__ */ new Map();
  for (const source3 of [workflow, formula, expression]) {
    requireValue(same26(source3.release, workflow.release), "MixedResourceRelease", "workflow");
    for (const resource of source3.resources) {
      const previous = resources.get(resource.relativePath);
      requireValue(!previous || same26(previous, resource), "MixedResourceRelease", resource.relativePath);
      resources.set(resource.relativePath, resource);
    }
  }
  return deepFreeze({ ...workflow, resources: [...resources.values()] });
}
async function readCompleteWorkflowExpressionResources(catalog, signal) {
  return readCompleteNativePhaseResources(catalog, [], [{ agentType: "WorkflowExpressionAgent", paths: [] }], signal);
}
async function readCompleteNativePhaseResources(catalog, allowedScopes, phases2, signal) {
  requireValue(catalog instanceof LocalResourceCatalog, "VerifiedResourceCatalogRequired", "catalog");
  const authority = await openCurrentResourceAuthority(catalog, signal);
  const { release, manifest } = authority, scopes = deepFreeze([...allowedScopes]);
  const unchanged = function() {
    signal?.throwIfAborted();
    requireValue(catalog.lock === release, "MixedResourceRelease", "catalog");
  };
  unchanged();
  const resolutions = [];
  for (const phase of phases2) {
    const resolution = await LocalResourceCatalog.prototype.resolveInstruction.call(catalog, phase.agentType, signal);
    unchanged();
    const declaration = manifest.agents.find(function(agent) {
      return agent.agentType === phase.agentType;
    });
    const file = manifest.files.find(function(file2) {
      return file2.path === declaration?.path;
    });
    requireValue(declaration && file && resolution.agentType === phase.agentType && resolution.binding?.source.relativePath === declaration.path && resolution.binding.source.contentHash === file.sha256 && same26(resolution.allowedScopes, declaration.allowedResourceScopes), "WorkflowAgentBindingMismatch", phase.agentType);
    const preloads = file.references.filter(function(reference2) {
      return reference2.relation === "preload";
    }).map(function(reference2) {
      return reference2.path;
    });
    requireValue(same26(resolution.preloads.map(function(preload) {
      return preload.relativePath;
    }).sort(), preloads.sort()), "WorkflowAgentBindingMismatch", phase.agentType + "/preloads");
    for (const preload of resolution.preloads)
      requireValue(manifest.files.some(function(file2) {
        return file2.path === preload.relativePath && file2.sha256 === preload.contentHash;
      }), "WorkflowAgentBindingMismatch", preload.relativePath);
    resolutions.push(resolution);
  }
  for (const child3 of phases2.slice(1))
    requireValue(resolutions[0].binding.children.includes(child3.agentType), "WorkflowAgentBindingMismatch", child3.agentType);
  const pathsByPhase = phases2.map(function(phase, index) {
    const agentScopes = normalizedScopes(resolutions[index].allowedScopes), callerScopes = normalizedScopes(scopes);
    return [...new Set(phase.paths.flatMap(function(path) {
      const files = manifest.files.filter(function(file) {
        return (file.path === path || file.path.startsWith(path + "/")) && catalogKind(file.path) && (!file.path.startsWith("schemas/") || file.path.endsWith(".json"));
      });
      requireValue(files.length > 0, "MissingRequiredResource", path);
      for (const file of files) {
        requireValue(scopeAllows(file.path, agentScopes), "WorkflowAgentResourceScopeDenied", file.path);
        requireValue(scopeAllows(file.path, callerScopes), "ResourceScopeDenied", file.path);
      }
      return files.map(function(file) {
        return file.path;
      });
    }))];
  });
  const resources = /* @__PURE__ */ new Map(), builderBindings = [];
  const add = function(resource) {
    const previous = resources.get(resource.relativePath);
    requireValue(!previous || same26(previous, resource), "MixedResourceRelease", resource.relativePath);
    resources.set(resource.relativePath, resource);
  };
  for (const [index, phase] of phases2.entries()) {
    const resolution = resolutions[index], snapshot = await LocalResourceCatalog.prototype.resolveBuilderSnapshot.call(catalog, phase.agentType, signal);
    unchanged();
    requireValue(snapshot.agentType === phase.agentType, "WorkflowAgentBindingMismatch", phase.agentType);
    sha256(snapshot.snapshotId);
    const snapshotResources = snapshot.resources.map(function(document) {
      return {
        relativePath: document.relativePath,
        kind: document.kind,
        content: document.content,
        contentHash: document.contentHash
      };
    });
    validateResourceContents(snapshotResources);
    for (const document of snapshotResources) {
      const file = manifest.files.find(function(file2) {
        return file2.path === document.relativePath;
      });
      requireValue(file && (file.sha256 === document.contentHash || file.sha256 === contentDigest("\uFEFF" + document.content)), "WorkflowAgentSnapshotMismatch", document.relativePath);
    }
    requireValue(snapshot.snapshotId === contentDigest(snapshotResources.map(function(document) {
      return document.relativePath + "|" + document.contentHash;
    }).join("\n")), "WorkflowAgentSnapshotMismatch", phase.agentType);
    const resultSchema = manifest.agents.find(function(agent) {
      return agent.agentType === phase.agentType;
    })?.modelSchemas.find(function(schema) {
      return schema.role === "result";
    });
    const paths = /* @__PURE__ */ new Set([...resolution.preloads.map(function(preload) {
      return preload.relativePath;
    }), ...resultSchema ? [resultSchema.sourcePath] : []]);
    for (const path of paths) {
      const document = snapshot.resources.find(function(resource) {
        return resource.relativePath === path;
      });
      requireValue(document, "MissingFixedResource", path);
      add({ relativePath: document.relativePath, kind: document.kind, content: document.content, contentHash: document.contentHash });
    }
    builderBindings.push({
      agentType: phase.agentType,
      sourcePath: resolution.binding.source.relativePath,
      sourceHash: sha256(resolution.binding.source.contentHash),
      snapshotId: sha256(snapshot.snapshotId),
      allowedScopes: resolution.allowedScopes
    });
    for (const path of pathsByPhase[index]) {
      const { relativePath, kind, contentHash: contentHash2, content } = await authority.read(path, resolution.allowedScopes, signal);
      add({ relativePath, kind, contentHash: contentHash2, content });
    }
    unchanged();
  }
  const result = [...resources.values()].sort(function(a, b) {
    return a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0;
  });
  validateResourceContents(result);
  unchanged();
  return deepFreeze({ release, resources: result, builderBindings });
}
function readWorkflowFormulaResources(catalog, allowedScopes, signal) {
  return readCompleteNativePhaseResources(catalog, allowedScopes, [{ agentType: "WorkflowFormulaAgent", paths: ["schemas/workflow/function"] }], signal);
}

// dist/runtime/list-current-resources.js
var FILTER_OUTPUT_SCHEMA_PATH = "schemas/data-filter/schema.json";
async function readListFieldFormulaResources(source3, signal) {
  const catalog = new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock: source3.ref.release });
  const formula = await catalog.resolveInstruction("WorkflowFormulaAgent", signal);
  return (await readWorkflowFormulaResources(catalog, formula.allowedScopes, signal)).resources;
}
async function listCurrentResources(source3, snapshot, signal) {
  const [authority, instruction] = await Promise.all([
    openCurrentResourceAuthority(new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock: snapshot.ref.release }), signal),
    snapshot.resolveInstruction(signal)
  ]);
  async function read3(path, scopes, readSignal = signal) {
    const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(path, scopes, readSignal);
    requireValue(kind === "Schema" || kind === "Sample", "UnsupportedResourceKind", path);
    return { relativePath, content, contentHash: contentHash2, kind };
  }
  return {
    manifest: authority.manifest,
    get: function(path, readSignal) {
      return read3(path, instruction.allowedScopes, readSignal);
    },
    fieldTimeZones: async function(readSignal = signal) {
      const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(datePickerTimeZoneResource, ["timezone"], readSignal);
      requireValue(kind === "Timezone", "UnsupportedResourceKind", relativePath);
      return { relativePath, content, contentHash: contentHash2, kind };
    },
    filterSchema: function(readSignal) {
      requireValue(snapshot.ref.agentType === "FilterPlanningAgent", "SnapshotAgentMismatch", FILTER_OUTPUT_SCHEMA_PATH);
      return read3(FILTER_OUTPUT_SCHEMA_PATH, ["data-filter"], readSignal);
    },
    sectionSample: function(readSignal) {
      const publicForm = snapshot.ref.agentType === "PublicFormFormAgent";
      requireValue(publicForm || snapshot.ref.agentType === "ListFormAgent", "SnapshotAgentMismatch", "sectionSample");
      return read3(publicForm ? PUBLIC_FORM_SECTION_SAMPLE : LIST_FORM_SECTION_SAMPLE, ["dashboard/layout"], readSignal);
    },
    publicFormGridSectionSample: function(readSignal) {
      requireValue(snapshot.ref.agentType === "PublicFormFormAgent", "SnapshotAgentMismatch", "publicFormGridSectionSample");
      return read3(LIST_FORM_SECTION_SAMPLE, ["dashboard/layout"], readSignal);
    }
  };
}

// dist/runtime/native-view.js
var NATIVE_VIEW_CONTRACT = deepFreeze(native_view_generated_default);
var nativeViewTools = { ...native_view_generated_default.tools, ...nativeViewReadTools };
var listColumnsContextPath = "defaults/datalist/view/fixed-list-columns.json";
var layoutUpdateContextPath = "defaults/datalist/view/fixed-layout-update.json";
var layoutCreateContextPath = "defaults/datalist/view/fixed-layout-create.json";
var filterUpdateContextPath = "defaults/datalist/view/fixed-filter-update.json";
var isDefaultListViewCreate = function(step) {
  return step.stepKey === "default-view" && step.objectKind === "View" && step.operation === "Create" && step.identitySource?.kind === "McpNecessaryIdentityRead" && step.target.listType === 1;
};
async function currentViewSources(sources) {
  requireValue(sources.length > 0 && sources.every(function(source3) {
    return same26(source3.ref.release, sources[0].ref.release);
  }), "SnapshotBindingMismatch", "sources");
  const restored = await Promise.all(sources.map(async function(source3) {
    const snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const current = await listCurrentResources(source3, snapshot);
    return { snapshot, current };
  }));
  return { snapshots: restored.map(function(entry) {
    return entry.snapshot;
  }), currentResources: new Map(restored.map(function(entry) {
    return [entry.snapshot.ref.snapshotHash, entry.current];
  })) };
}
var NativeViewAdapter = class {
  identity;
  operation;
  logger;
  trustedNativeDateHostService;
  binding;
  constructor(identity2, operation4, logger, trustedNativeDateHostService) {
    this.identity = identity2;
    this.operation = operation4;
    this.logger = logger;
    this.trustedNativeDateHostService = trustedNativeDateHostService;
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && isAtomicNativeConnection(identity2) && ["create", "update"].includes(operation4), "AdapterBindingMismatch", "native");
    this.identity = deepFreeze(structuredClone(identity2));
    this.binding = deepFreeze({
      environment: identity2.environment,
      host: identity2.host,
      objectId: "list.view",
      operation: operation4,
      toolName: "appbuilder_list_object_write",
      contractHash: sha256(identity2.environment === "production" ? productionListObjectWriteHash : native_view_generated_default.tools.appbuilder_list_object_write.declarationHash),
      adapterBinding: native_view_generated_default.adapterBinding
    });
  }
  capabilities() {
    return {
      execution: "native-host-handoff",
      authentication: "host-managed",
      authorization: "human-instruction-at-host",
      statusSuccess: 0,
      unclassifiedStatus: "Unknown",
      descriptorProvenance: native_view_generated_default.descriptorProvenance,
      cancellation: "stop-current-task",
      rollback: false,
      remoteCancel: false,
      automaticReplay: false,
      automaticReadback: false,
      serverNoWrite: false,
      Conflict: false,
      liveExecution: "host-observed-only"
    };
  }
  route(action, name, args) {
    return deepFreeze({
      action,
      toolName: name,
      registeredToolName: registeredTool(name),
      declarationHash: this.toolHash(name),
      arguments: asJson3(args)
    });
  }
  toolHash(name) {
    return this.identity.environment === "production" ? productionViewToolHashes[name] : nativeViewTools[name].declarationHash;
  }
  async readHandoff(store, revision2, stepKey, attempt, sources, completeLayout = false) {
    return this.viewReadHandoff(store, revision2, stepKey, attempt, sources, completeLayout, completeLayout);
  }
  /** Complete Filter Update needs its original two snapshots and own body, without a neighboring layout read. */
  async readFilterHandoff(store, revision2, stepKey, attempt, sources) {
    requireValue(this.operation === "update", "ViewModeUnsupported", "readFilterHandoff");
    return this.viewReadHandoff(store, revision2, stepKey, attempt, sources, true, false);
  }
  async viewReadHandoff(store, revision2, stepKey, attempt, sources, complete, layoutIndex) {
    const create = this.operation === "create", name = create ? "appbuilder_list_contract" : "appbuilder_list_object_get";
    const binding = { ...this.binding, operation: create ? "create" : "read", toolName: name, contractHash: sha256(this.toolHash(name)) };
    const read3 = complete ? store.readCompleteViewHandoff : create ? store.readCreateHandoff : store.readHandoff;
    const handoff2 = await read3.call(store, this.identity, revision2, stepKey, attempt, binding, connectionOf(this.identity), sources);
    const calls = [
      this.route(handoff2.action, "appbuilder_list_contract", { target: "View", mode: create ? "Create" : "Update" }),
      this.route(handoff2.action, "appbuilder_list_metadata_get", { applicationId: requireListTarget(handoff2.action.target).applicationId, listId: requireListTarget(handoff2.action.target).listId })
    ];
    if (!create)
      calls.push(this.route(handoff2.action, "appbuilder_list_object_get", handoff2.payload));
    if (layoutIndex)
      calls.push(this.route(handoff2.action, "appbuilder_list_objects_list", { applicationId: requireListTarget(handoff2.action.target).applicationId, listId: requireListTarget(handoff2.action.target).listId }));
    return { ...handoff2, calls, dispatch: "native-host-read-only" };
  }
  async decodeReads(store, revision2, reads) {
    return (await this.decodeReadsForStep(store, revision2, reads)).context;
  }
  async decodeReadsForStep(store, revision2, reads) {
    exact(reads, ["action", "contract", "metadata"], ["view", "objects", "views"], "nativeReads");
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === reads.action.stepKey;
    });
    requireValue(same26(run.identity, this.identity) && run.revision === revision2 && !run.cancelled && step && currentAttempt(step).state === "Pending" && same26(currentAttempt(step).readAction, reads.action) && reads.action.binding.adapterBinding === native_view_generated_default.adapterBinding && reads.action.binding.operation === (this.operation === "create" ? "create" : "read"), "ReadPreparationBindingMismatch", "reads.action");
    const contract3 = parseMcpBody(reads.contract);
    requireListOperation(contract3, "View", this.operation === "create" ? "Create" : "Update");
    const metadata2 = this.metadata(reads.metadata, requireListTarget(reads.action.target));
    requireValue(!metadata2.readOnly, "ReadOnlyViewDefinition", "metadata");
    if (this.operation === "create")
      requireValue(reads.view === void 0, "UnexpectedObjectBody", "Create.view");
    const fields = { listId: requireListTarget(reads.action.target).listId, values: viewCreateFields(metadata2) }, owner = metadata2.owner;
    let layoutContext;
    let layoutUpdateBaseline;
    if (this.operation === "create" && reads.views !== void 0) {
      const target2 = requireListTarget(reads.action.target);
      layoutContext = this.observedLayoutContext(reads, target2, this.neighborViews(reads, target2));
    } else if (this.operation === "update" && reads.views !== void 0) {
      const target2 = requireListTarget(reads.action.target), full = this.completeLayoutReads(reads, target2);
      const baseline = full.decoded.definition;
      layoutContext = full.context;
      layoutUpdateBaseline = { target: target2, baseline, baselineEvidence: { source: "McpRead", complete: true, contentHash: contentHash(asJson3(baseline)) }, context: full.context };
    } else if (reads.objects) {
      const body = object(parseMcpBody(reads.objects), "objects");
      requireValue(body.Status === 0 && body.Data !== null, "ReadUnavailable", "objects");
      const index = object(body.Data, "objects.Data");
      requireValue(Array.isArray(index.Items), "IncompleteViewIndex", "objects.Items");
      layoutContext = {
        fields: this.layoutFields(metadata2),
        layouts: [],
        viewIndex: index.Items.filter(function(v) {
          return object(v, "object").Kind === "View";
        }).map(function(v) {
          const entry = object(v, "View");
          requireValue(typeof entry.ObjectID === "string" && (entry.Url == null || typeof entry.Url === "string"), "IncompleteViewIndex", "View");
          return { LayoutID: entry.ObjectID, ...entry.Url === void 0 ? {} : { Url: entry.Url } };
        })
      };
    }
    const context2 = {
      action: reads.action,
      owner,
      metadata: metadata2,
      fields,
      ...layoutContext === void 0 ? {} : { layoutContext },
      ...layoutUpdateBaseline === void 0 ? {} : { layoutUpdateBaseline },
      metadataEvidence: { source: "McpRead", complete: true, contentHash: viewCreateMetadataHash({
        owner,
        fields,
        ...layoutContext === void 0 ? {} : { layout: { type: 0, settings: {}, context: layoutContext } }
      }) },
      readActionHash: contentHash(asJson3(reads.action))
    };
    return { step: step.definition, context: context2 };
  }
  metadata(response3, target2) {
    const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], "metadata");
    requireValue(body.Status === 0 && body.Data !== null, "ReadUnavailable", "metadata.Status/Data");
    return target2.listType === 16 ? decodeUatLayoutMetadataRead(body.Data, { ...target2, listType: 16 }) : decodeUatMetadataReadV2(body.Data, target2);
  }
  /** Also used for the independent, explicitly requested new-object read; does not alter a save result. */
  decodeView(response3, target2) {
    const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], "view");
    requireValue(body.Status === 0 && body.Data !== null, "ReadUnavailable", "view.Status/Data");
    const data3 = object(body.Data, "Data");
    for (const key of Object.keys(data3))
      requireValue(key === "Layout" || ["Notification", "WorkflowBundle", "PublicForm"].includes(key) && data3[key] === null, "UnexpectedObjectBody", key);
    return decodeUatView(data3.Layout, target2);
  }
  async prepareCreate(store, revision2, stepKey, attempt, input2, reads, sources) {
    var _this = this;
    requireValue(this.operation === "create", "ViewModeUnsupported", "prepareCreate");
    const { step, context: context2 } = await this.decodeReadsForStep(store, revision2, reads);
    requireValue(!isDefaultListViewCreate(step), "DefaultListViewRequiresCompleteCreate", "viewInput");
    requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same26(input2.target, requireListTarget(context2.action.target)) && same26(input2.owner, context2.owner) && same26(input2.fields, context2.fields) && same26(input2.metadataEvidence, context2.metadataEvidence) && same26(input2.layout?.context ?? null, context2.layoutContext ?? null) && input2.readActionHash === context2.readActionHash, "UntrustedCreateMetadata", "input");
    const { currentResources, snapshots } = await currentViewSources(sources);
    const layout = nativeLayoutResources(input2.layout?.type ?? 0);
    await Promise.all(snapshots.map(function(snapshot) {
      const current = currentResources.get(snapshot.ref.snapshotHash);
      return snapshot.ref.agentType === "FilterPlanningAgent" ? current.filterSchema() : current.get(layout.schema);
    }));
    return store.prepareCreate(this.identity, revision2, stepKey, attempt, {
      input: input2,
      binding: this.binding,
      snapshots: sources,
      encode: function(view) {
        return fixPreparedViewCreate(view, input2, _this.binding, reads.action.snapshots.map(function(s) {
          return s.snapshotHash;
        }), VIEW_CREATE_REVISION_20261106_RULES_HASH);
      }
    });
  }
  /** Complete Create uses the original preparer and durable request chain with all observed neighbors retained. */
  async prepareLayoutCreate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue, standardListPlan) {
    asJson3({ inputValue: inputValue2, readsValue, sourcesValue, ...standardListPlan === void 0 ? {} : { standardListPlan } });
    const input2 = deepFreeze(structuredClone(inputValue2)), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
    standardListPlan = deepFreeze(structuredClone(standardListPlan));
    requireValue(this.operation === "create" && input2.layout && Array.isArray(reads.views), "IncompleteLayoutContext", "Create.reads");
    const { step, context: context2 } = await this.decodeReadsForStep(store, revision2, reads);
    if (isDefaultListViewCreate(step))
      this.checkDefaultListCreate(input2, context2.layoutContext);
    requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same26(input2.target, requireListTarget(reads.action.target)) && same26(input2.owner, context2.owner) && same26(input2.fields, context2.fields) && same26(input2.metadataEvidence, context2.metadataEvidence) && same26(input2.layout.context, context2.layoutContext) && input2.readActionHash === context2.readActionHash && same26(reads.action.snapshots, sources.map(function(source3) {
      return source3.ref;
    })), "UntrustedCreateMetadata", "input");
    const { snapshots, currentResources } = await currentViewSources(sources);
    const views = snapshots.filter(function(snapshot) {
      return snapshot.ref.agentType === "ListLayoutAgent";
    }), filters = snapshots.filter(function(snapshot) {
      return snapshot.ref.agentType === "FilterPlanningAgent";
    }), lists = snapshots.filter(function(snapshot) {
      return snapshot.ref.agentType === "ListAgent";
    });
    requireValue(views.length === 1 && filters.length === 1 && lists.length === (input2.target.listType === 16 ? 1 : 0) && snapshots.length === (input2.target.listType === 16 ? 3 : 2), "SnapshotBindingMismatch", "sources");
    const prepared2 = await new ViewCreatePreparer({
      viewSnapshot: views[0],
      filterSnapshot: filters[0],
      currentResources,
      ...lists[0] ? { listSnapshot: lists[0] } : {},
      ...await this.captureDateOptions(),
      context: { requestId: reads.action.operationId, traceId: this.identity.runId },
      ...this.logger ? { logger: this.logger } : {}
    }, UAT_VIEW_REVISION_20261106.snapshotHash).prepareCreate(input2);
    requireValue(standardListPlan === void 0 || isDefaultListViewCreate(step), "ListChildOutsideScope", stepKey);
    if (standardListPlan !== void 0) {
      const definition = object(prepared2.prepared.candidate.input.definition, "View");
      requireValue(object(definition.Ext1, "View.Ext1").Url === STANDARD_LIST_DEFAULT_VIEW_URL, "StandardListDefaultViewUrlUnavailable", "View.Ext1.Url");
    }
    const request = this.layoutCreateRequest(input2, reads, prepared2.prepared, standardListPlan);
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, sources);
  }
  layoutCreateRequest(input2, reads, prepared2, standardListPlan) {
    const original = fixPreparedViewCreate(prepared2, input2, this.binding, reads.action.snapshots.map(function(source3) {
      return source3.snapshotHash;
    }), VIEW_CREATE_REVISION_20261106_RULES_HASH);
    validateFormWire(original.arguments, native_form_generated_default.formOperation.InputSchema);
    if (standardListPlan !== void 0) {
      requireValue(this.identity.planHash === basicListPlanHash(standardListPlan), "ListPlanBindingMismatch", "planHash");
      const metadata2 = object(parseMcpBody(reads.metadata), "metadata");
      const fields = resolveStandardListDefaultFields(planStandardListDefaults(standardListPlan), decodeUatMetadataReadV2(metadata2.Data, input2.target));
      assertStandardListDefaultRequest(fields, input2.target, "View", original.arguments);
    }
    const content = JSON.stringify({ input: input2, reads, prepared: prepared2, ...standardListPlan === void 0 ? {} : { standardListPlan } }), candidate3 = { ...original.candidate, input: {
      ...original.candidate.input,
      resources: [...original.candidate.input.resources, { relativePath: layoutCreateContextPath, content, contentHash: resourceDigest(content), kind: "Default" }]
    } };
    return fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: original.arguments,
      resourceSnapshotHash: original.resourceSnapshotHash,
      validation: { ...original.validation, candidateHash: contentHash(asJson3(candidate3)) }
    });
  }
  checkDefaultListCreate(input2, observed) {
    requireValue(input2.isDefault === true && input2.layout?.type === 0 && observed, "DefaultListViewRequiresCompleteCreate", "viewInput");
    requireValue(observed.layouts.every(function(layout) {
      return layout.IsDefault === false;
    }), "DefaultListViewAlreadyExists", "views");
  }
  async captureDateOptions() {
    if (!this.trustedNativeDateHostService)
      return {};
    return { nativeDateContext: await captureNativeDateContext(this.trustedNativeDateHostService, this.identity), nativeDateContextIdentity: this.identity };
  }
  filterUpdateRequest(input2, reads, prepared2) {
    requireValue(reads.view, "IncompleteLayoutContext", "view");
    const decoded = this.decodeView(reads.view, input2.target), original = fixPreparedViewUpdate(prepared2, decoded, this.binding);
    const content = JSON.stringify({ input: input2, reads, prepared: prepared2 }), candidate3 = { ...original.candidate, input: {
      ...original.candidate.input,
      resources: [...original.candidate.input.resources, { relativePath: filterUpdateContextPath, content, contentHash: resourceDigest(content), kind: "Default" }]
    } };
    return fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: original.arguments,
      resourceSnapshotHash: original.resourceSnapshotHash,
      validation: { ...original.validation, candidateHash: contentHash(asJson3(candidate3)) }
    });
  }
  async prepareUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue) {
    return this.prepareNativeUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue, this.trustedNativeDateHostService !== void 0);
  }
  async prepareFilterUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue) {
    return this.prepareNativeUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue, true);
  }
  async prepareNativeUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue, complete) {
    var _this = this;
    asJson3({ inputValue: inputValue2, readsValue, sourcesValue });
    const input2 = deepFreeze(structuredClone(inputValue2)), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
    requireValue(this.operation === "update" && reads.view, "ViewModeUnsupported", "prepareUpdate");
    const context2 = await this.decodeReads(store, revision2, reads), decoded = this.decodeView(reads.view, requireListTarget(reads.action.target));
    requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same26(input2.target, requireListTarget(reads.action.target)) && same26(input2.baseline, decoded.definition) && same26(input2.fields, { listId: input2.target.listId, values: context2.metadata.updateFields }) && same26(input2.baselineEvidence, { source: "McpRead", complete: true, contentHash: contentHash(asJson3(decoded.definition)) }) && same26(reads.action.snapshots, sources.map(function(source3) {
      return source3.ref;
    })), "UntrustedViewBaseline", "input");
    const { snapshots, currentResources } = await currentViewSources(sources);
    if (complete) {
      const views = snapshots.filter(function(snapshot) {
        return snapshot.ref.agentType === "ListLayoutAgent";
      }), filters = snapshots.filter(function(snapshot) {
        return snapshot.ref.agentType === "FilterPlanningAgent";
      });
      requireValue(views.length === 1 && filters.length === 1 && snapshots.length === 2, "SnapshotBindingMismatch", "sources");
      const result = await new ViewPreparer({
        viewSnapshot: views[0],
        filterSnapshot: filters[0],
        currentResources,
        context: { requestId: reads.action.operationId, traceId: this.identity.runId },
        ...await this.captureDateOptions(),
        ...this.logger ? { logger: this.logger } : {}
      }).prepareFilterUpdate(input2, text(object(decoded.wire, "baseline").LayoutView, "LayoutView"));
      return store.prepareRequest(this.identity, revision2, stepKey, attempt, this.filterUpdateRequest(input2, reads, result.prepared), sources);
    }
    await Promise.all(snapshots.map(function(snapshot) {
      const current = currentResources.get(snapshot.ref.snapshotHash);
      return snapshot.ref.agentType === "FilterPlanningAgent" ? current.filterSchema() : current.get(nativeLayoutResources(input2.baseline.Type).schema);
    }));
    return store.prepareView(this.identity, revision2, stepKey, attempt, {
      input: input2,
      binding: this.binding,
      snapshots: sources,
      encode: function(view) {
        return fixPreparedViewUpdate(view, decoded, _this.binding);
      }
    });
  }
  /** Follow the observed same-list index once to collect necessary neighboring view definitions. */
  async layoutNeighborReadHandoff(store, revision2, reads) {
    var _this = this;
    const fixed = deepFreeze(structuredClone(reads)), context2 = await this.decodeReads(store, revision2, fixed);
    requireValue(context2.layoutContext, "IncompleteLayoutContext", "reads");
    if (this.operation === "update") {
      requireValue(fixed.view, "IncompleteLayoutContext", "view");
      this.decodeView(fixed.view, requireListTarget(fixed.action.target));
    }
    const target2 = requireListTarget(fixed.action.target), ids = context2.layoutContext.viewIndex.map(function(view) {
      return view.LayoutID;
    });
    requireValue(new Set(ids).size === ids.length && ids.includes(target2.objectId) === (this.operation === "update"), "IncompleteViewIndex", "objects");
    return { action: fixed.action, calls: ids.filter(function(id2) {
      return _this.operation === "create" || id2 !== target2.objectId;
    }).map(function(objectId) {
      return _this.route(fixed.action, "appbuilder_list_object_get", { applicationId: target2.applicationId, listId: target2.listId, kind: "View", objectId });
    }), dispatch: "native-host-read-only" };
  }
  observedLayoutContext(reads, target2, layouts) {
    requireValue(reads.objects, "IncompleteLayoutContext", "objects");
    requireListOperation(parseMcpBody(reads.contract), "View", this.operation === "create" ? "Create" : "Update");
    const metadata2 = this.metadata(reads.metadata, target2);
    requireValue(!metadata2.readOnly, "ReadOnlyViewDefinition", "metadata");
    const body = object(parseMcpBody(reads.objects), "objects");
    requireValue(body.Status === 0, "ReadUnavailable", "objects");
    const index = object(body.Data, "objects.Data");
    requireValue(Array.isArray(index.Items), "IncompleteViewIndex", "Items");
    const context2 = decodeUatLayoutContext(target2, metadata2.definitions, index, layouts);
    if (this.operation === "create")
      requireValue(!context2.viewIndex.some(function(view) {
        return view.LayoutID === target2.objectId;
      }), "IncompleteViewIndex", "Create.objectId");
    return context2;
  }
  neighborViews(reads, target2) {
    var _this = this;
    requireValue(reads.views === void 0 || Array.isArray(reads.views), "IncompleteLayoutContext", "views");
    return (reads.views ?? []).map(function(response3) {
      const layout = object(object(parseMcpBody(response3), "view").Data, "Data").Layout;
      const objectId = text(object(layout, "Layout").LayoutID, "LayoutID");
      return _this.decodeView(response3, { ...target2, objectId });
    });
  }
  completeLayoutReads(reads, target2) {
    requireValue(reads.view && this.operation === "update", "IncompleteLayoutContext", "reads");
    const decoded = this.decodeView(reads.view, target2);
    return { decoded, context: this.observedLayoutContext(reads, target2, [decoded, ...this.neighborViews(reads, target2)]) };
  }
  layoutFields(metadata2) {
    return metadata2.definitions.map(function({ Definition: field }, index) {
      return {
        FieldID: field.FieldID,
        FieldName: text(field.FieldName, "FieldName"),
        InternalName: text(field.InternalName, "InternalName"),
        DisplayName: text(field.DisplayName, "DisplayName"),
        Type: text(field.Type, "Type"),
        Rules: metadata2.updateFields[index].rules,
        IsSystem: field.IsSystem === true
      };
    });
  }
  async prepareLayoutUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue) {
    asJson3({ inputValue: inputValue2, readsValue, sourcesValue });
    const supplied = structuredClone(inputValue2), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
    const context2 = await this.decodeReads(store, revision2, reads);
    const target2 = requireListTarget(reads.action.target);
    const full = context2.layoutUpdateBaseline && reads.view ? { decoded: this.decodeView(reads.view, target2), context: context2.layoutUpdateBaseline.context } : this.completeLayoutReads(reads, target2);
    let input2;
    if ("title" in supplied) {
      exact(supplied, ["title"], [], "viewLayoutUpdateInput");
      requireValue(context2.layoutUpdateBaseline, "IncompleteLayoutContext", "views");
      input2 = { ...context2.layoutUpdateBaseline, change: { kind: "Settings", settings: {}, title: text(supplied.title, "title") } };
    } else
      input2 = deepFreeze(supplied);
    requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same26(input2.target, requireListTarget(reads.action.target)) && same26(input2.baseline, full.decoded.definition) && same26(input2.context, full.context) && same26(input2.baselineEvidence, { source: "McpRead", complete: true, contentHash: contentHash(asJson3(full.decoded.definition)) }) && same26(reads.action.snapshots, sources.map(function(source3) {
      return source3.ref;
    })), "UntrustedViewBaseline", "input");
    const selected2 = sources.filter(function(source3) {
      return source3.ref.agentType === "ListLayoutAgent";
    });
    requireValue(selected2.length === 1, "SnapshotBindingMismatch", "sources");
    const { snapshots, currentResources } = await currentViewSources(selected2);
    const prepared2 = await new ViewPreparer({
      viewSnapshot: snapshots[0],
      currentResources,
      context: { requestId: reads.action.operationId, traceId: this.identity.runId },
      ...this.logger ? { logger: this.logger } : {}
    }).prepareLayoutUpdate(input2);
    const content = JSON.stringify({ input: input2, reads });
    const candidate3 = { ...prepared2.candidate, input: { ...prepared2.candidate.input, resources: [
      ...prepared2.resources,
      { relativePath: layoutUpdateContextPath, content, contentHash: resourceDigest(content), kind: "Default" }
    ] } };
    const args = { applicationId: input2.target.applicationId, listId: input2.target.listId, kind: "View", input: {
      Mode: "Update",
      ObjectId: input2.target.objectId,
      Definition: { Layout: encodeUatViewLayoutUpdate(full.decoded, candidate3.input.definition) }
    } };
    if ("title" in supplied)
      requireValue(same26(args.input.Definition.Layout, { ...object(full.decoded.wire, "Layout"), Title: supplied.title }), "UnexpectedViewRenameChange", "Layout");
    validateFormWire(args, native_form_generated_default.formOperation.InputSchema);
    const request = fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(sources.map(function(source3) {
        return source3.ref.snapshotHash;
      }))),
      validation: {
        candidateHash: contentHash(asJson3(candidate3)),
        encodedArgumentsHash: contentHash(asJson3(args)),
        schemaHash: contentHash(asJson3(native_form_generated_default.formOperation.InputSchema)),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: candidate3.input.changedPaths
      }
    });
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, sources);
  }
  listReads(reads, target2) {
    exact(reads, ["contract", "metadata", "view"], [], "reads");
    requireListOperation(parseMcpBody(reads.contract), "View", "Update");
    const metadata2 = this.metadata(reads.metadata, target2);
    requireValue(!metadata2.readOnly, "ReadOnlyViewDefinition", "metadata");
    const decoded = this.decodeView(reads.view, target2);
    requireValue(decoded.definition.IsDefault === true, "ListViewOutsideScope", "IsDefault");
    return decoded;
  }
  async bindListReads(store, revision2, stepKey, attempt, reads, sources, plan2) {
    asJson3({ reads, sources, plan: plan2 });
    const fixed = deepFreeze(structuredClone({ reads, sources, plan: plan2 }));
    const child3 = await new ListCoordinator(store, this.identity, fixed.plan).childContext(revision2, stepKey, attempt);
    requireValue(this.operation === "update" && child3.objectKind === "View", "ListChildOutsideScope", stepKey);
    this.listReads(fixed.reads, child3.target);
    return store.bindDefaultViewReads(this.identity, revision2, stepKey, attempt, this.binding, fixed.sources);
  }
  async prepareListColumns(store, revision2, stepKey, attempt, reads, sources, input2, plan2) {
    asJson3({ reads, sources, input: input2, plan: plan2 });
    const fixed = deepFreeze(structuredClone({ reads, sources, input: input2, plan: plan2 }));
    const child3 = await new ListCoordinator(store, this.identity, fixed.plan).childContext(revision2, stepKey, attempt);
    requireValue(this.operation === "update" && child3.objectKind === "View", "ListChildOutsideScope", stepKey);
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), action = step && currentAttempt(step).readAction;
    requireValue(run.revision === revision2 && action && same26(action.snapshots, fixed.sources.map(function(s) {
      return s.ref;
    })) && fixed.sources.length === 1, "ReadPreparationBindingMismatch", "reads");
    const decoded = this.listReads(fixed.reads, child3.target), built = prepareListViewColumns(child3.target, decoded.definition, child3.fields, fixed.input, []);
    const context2 = JSON.stringify({ plan: fixed.plan, input: fixed.input, baselineWire: decoded.wire });
    const candidate3 = {
      ...built,
      baselineEvidence: { source: "McpRead", complete: true, contentHash: contentHash(asJson3(decoded.definition)) },
      input: { ...built.input, resources: [{ relativePath: listColumnsContextPath, content: context2, contentHash: resourceDigest(context2), kind: "Default" }] }
    };
    const args = {
      applicationId: child3.target.applicationId,
      listId: child3.target.listId,
      kind: "View",
      input: { Mode: "Update", ObjectId: child3.target.objectId, Definition: { Layout: encodeUatViewColumns(decoded, built.input.definition) } }
    };
    validateFormWire(args, native_form_generated_default.formOperation.InputSchema);
    const request = fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(fixed.sources.map(function(s) {
        return s.ref.snapshotHash;
      }))),
      validation: {
        candidateHash: contentHash(asJson3(candidate3)),
        encodedArgumentsHash: contentHash(asJson3(args)),
        schemaHash: contentHash(asJson3(native_form_generated_default.formOperation.InputSchema)),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: ["/LayoutView/layout"]
      }
    });
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, fixed.sources);
  }
  async fixed(store, revision2, stepKey, attempt, checkRevision = true) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), current = step && currentAttempt(step);
    requireValue(same26(run.identity, this.identity) && (!checkRevision || run.revision === revision2) && current?.attempt === attempt && current.prepared?.request, "MissingFixedRequest", "request");
    const request = current.prepared.request;
    const createContexts = request.candidate.input.resources.filter(function(resource) {
      return resource.relativePath === layoutCreateContextPath;
    });
    const layoutContexts = request.candidate.input.resources.filter(function(resource) {
      return resource.relativePath === layoutUpdateContextPath;
    });
    const filterContexts = request.candidate.input.resources.filter(function(resource) {
      return resource.relativePath === filterUpdateContextPath;
    });
    const defaultListCreate = isDefaultListViewCreate(step.definition);
    if (defaultListCreate)
      requireValue(current.prepared.kind === "FixedRequest" && createContexts.length === 1, "DefaultListViewRequiresCompleteCreate", "request");
    if (current.prepared.kind === "FixedRequest" && createContexts.length) {
      requireValue(this.operation === "create" && createContexts.length === 1 && layoutContexts.length === 0 && filterContexts.length === 0, "AdapterBindingMismatch", "layoutCreate");
      const captured = exact(JSON.parse(createContexts[0].content), ["input", "reads", "prepared"], ["standardListPlan"], "context");
      const input2 = captured.input, reads = captured.reads, prepared2 = captured.prepared;
      requireValue(same26(reads.action, current.readAction) && same26(reads.action.snapshots, current.prepared.snapshots.map(function(snapshot) {
        return snapshot.ref;
      })) && Array.isArray(reads.views) && reads.view === void 0 && input2.layout && same26(input2.target, requireListTarget(step.definition.target)), "ReadPreparationBindingMismatch", "Create.context");
      const target2 = requireListTarget(step.definition.target), metadata2 = this.metadata(reads.metadata, target2);
      const legacyFields = { listId: target2.listId, values: metadata2.listFields };
      const fields = same26(input2.fields, legacyFields) ? legacyFields : { listId: target2.listId, values: viewCreateFields(metadata2) };
      const context2 = this.observedLayoutContext(reads, target2, this.neighborViews(reads, target2));
      if (defaultListCreate)
        this.checkDefaultListCreate(input2, context2);
      requireValue(same26(input2.owner, metadata2.owner) && same26(input2.fields, fields) && same26(input2.layout.context, context2) && same26(input2.metadataEvidence, { source: "McpRead", complete: true, contentHash: viewCreateMetadataHash({ owner: metadata2.owner, fields, layout: { type: 0, settings: {}, context: context2 } }) }) && input2.readActionHash === contentHash(asJson3(reads.action)), "UntrustedCreateMetadata", "input");
      checkViewCreateInput(input2);
      const filters = prepared2.schemas.filter(function(resource) {
        return resource.relativePath === "schemas/data-filter/schema.json";
      });
      requireValue(filters.length === 1, "ViewSourceMismatch", "filter");
      const dateEnvironment = await restoreViewNativeDateContext(this.trustedNativeDateHostService, this.identity, prepared2.schemas);
      const result = finishViewCreate(input2, buildViewCreate(input2, prepared2.schemas), prepared2.schemas, compileViewFilterSchema(JSON.parse(filters[0].content)), dateEnvironment);
      requireValue(same26(result.candidate, prepared2.candidate), "CodecCandidateMismatch", "Create.candidate");
      requireValue(captured.standardListPlan === void 0 || defaultListCreate, "ListChildOutsideScope", stepKey);
      requireValue(same26(request, this.layoutCreateRequest(input2, reads, prepared2, captured.standardListPlan)), "CodecCandidateMismatch", "Create.request");
    } else if (current.prepared.kind === "FixedRequest" && filterContexts.length) {
      requireValue(this.operation === "update" && filterContexts.length === 1 && layoutContexts.length === 0 && createContexts.length === 0, "AdapterBindingMismatch", "filterUpdate");
      const captured = exact(JSON.parse(filterContexts[0].content), ["input", "reads", "prepared"], [], "context");
      const input2 = captured.input, reads = captured.reads, prepared2 = captured.prepared;
      requireValue(same26(reads.action, current.readAction) && same26(reads.action.snapshots, current.prepared.snapshots.map(function(snapshot) {
        return snapshot.ref;
      })) && reads.view, "ReadPreparationBindingMismatch", "filterUpdate.context");
      const target2 = requireListTarget(step.definition.target), decoded = this.decodeView(reads.view, target2), metadata2 = this.metadata(reads.metadata, target2);
      requireValue(same26(input2.target, target2) && same26(input2.baseline, decoded.definition) && same26(input2.fields, { listId: target2.listId, values: metadata2.updateFields }) && same26(input2.baselineEvidence, { source: "McpRead", complete: true, contentHash: contentHash(asJson3(decoded.definition)) }), "UntrustedViewBaseline", "input");
      const filters = prepared2.schemas.filter(function(resource) {
        return resource.relativePath === "schemas/data-filter/schema.json";
      });
      requireValue(filters.length === 1, "ViewSourceMismatch", "filter");
      const rawBaselines = prepared2.schemas.filter(function(resource) {
        return resource.relativePath === viewRawFilterBaselinePath;
      }), layoutText = text(object(decoded.wire, "baseline").LayoutView, "LayoutView");
      requireValue(rawBaselines.length === 1 && rawBaselines[0].kind === "Default" && rawBaselines[0].content === layoutText && rawBaselines[0].contentHash === resourceDigest(layoutText) && prepared2.inputHash === contentHash(asJson3({ input: input2, baselineLayoutView: layoutText })), "FixedArtifactMismatch", "filterBaseline");
      checkViewPrepareInput(input2);
      const rightReplacements = /* @__PURE__ */ new Set(), built = buildViewFilter(input2, rightReplacements, layoutText);
      const filterPointer = input2.approvedPaths[0].slice("/LayoutView".length), rawOutput = encodeNativeViewFilterDateRights(layoutText, built.definition.LayoutView, filterPointer, rightReplacements, built.normalizedCurrentJson), outputs = prepared2.schemas.filter(function(resource) {
        return resource.relativePath === viewRawFilterOutputPath;
      });
      requireValue(outputs.length === 1 && outputs[0].kind === "Default" && outputs[0].content === rawOutput && outputs[0].contentHash === resourceDigest(rawOutput), "FixedArtifactMismatch", "filterOutput");
      const dateEnvironment = withNativeFilterDateSource(await restoreViewNativeDateContext(this.trustedNativeDateHostService, this.identity, prepared2.schemas), rawOutput, filterPointer);
      const projection2 = validateViewFilter(input2, built.definition, compileViewFilterSchema(JSON.parse(filters[0].content)), dateEnvironment);
      const rebuilt = finishViewFilter(input2, built, prepared2.schemas, projection2);
      requireValue(same26(rebuilt.candidate, prepared2.candidate) && same26(rebuilt.allocatedKeys, prepared2.allocatedKeys), "CodecCandidateMismatch", "filterUpdate.candidate");
      requireValue(same26(request, this.filterUpdateRequest(input2, reads, prepared2)), "CodecCandidateMismatch", "filterUpdate.request");
    } else if (current.prepared.kind === "FixedRequest" && layoutContexts.length) {
      requireValue(this.operation === "update" && layoutContexts.length === 1, "AdapterBindingMismatch", "layoutUpdate");
      const captured = object(JSON.parse(layoutContexts[0].content), "context");
      const input2 = captured.input, reads = captured.reads;
      requireValue(same26(reads.action, current.readAction), "ReadPreparationBindingMismatch", "action");
      const full = this.completeLayoutReads(reads, requireListTarget(step.definition.target));
      requireValue(same26(input2.target, requireListTarget(step.definition.target)) && same26(input2.baseline, full.decoded.definition) && same26(input2.context, full.context), "UntrustedViewBaseline", "input");
      const rebuilt = prepareViewLayoutUpdate(input2, request.candidate.input.resources);
      requireValue(same26(rebuilt.input.definition, request.candidate.input.definition) && same26(rebuilt.input.baseline, request.candidate.input.baseline) && same26(rebuilt.input.references, request.candidate.input.references) && same26(rebuilt.input.changedPaths, request.candidate.input.changedPaths), "CodecCandidateMismatch", "definition");
      const wire = object(object(object(request.arguments, "arguments").input, "input").Definition, "Definition").Layout;
      requireValue(same26(wire, encodeUatViewLayoutUpdate(full.decoded, rebuilt.input.definition)), "CodecCandidateMismatch", "Layout");
    } else if (current.prepared.kind === "FixedRequest") {
      requireValue(this.operation === "update" && step?.definition.stepKey === "default-view", "AdapterBindingMismatch", "step");
      const contexts = request.candidate.input.resources.filter(function(r) {
        return r.relativePath === listColumnsContextPath;
      });
      requireValue(contexts.length === 1, "ReadPreparationBindingMismatch", "context");
      const context2 = object(JSON.parse(contexts[0].content), "context"), plan2 = context2.plan;
      requireValue(basicListPlanHash(plan2) === this.identity.planHash, "ListPlanBindingMismatch", "context");
      const child3 = await new ListCoordinator(store, this.identity, plan2).childContext(run.revision, stepKey, attempt, "Restore");
      const decoded = decodeUatView(context2.baselineWire, child3.target), built = prepareListViewColumns(child3.target, decoded.definition, child3.fields, context2.input, []);
      requireValue(same26(built.input.definition, request.candidate.input.definition) && same26(built.input.baseline, request.candidate.input.baseline) && same26(built.input.changedPaths, request.candidate.input.changedPaths), "CodecCandidateMismatch", "definition");
      const args = object(request.arguments, "arguments"), wire = object(object(object(args.input, "input").Definition, "Definition").Layout, "Layout");
      requireValue(same26(wire, encodeUatViewColumns(decoded, built.input.definition)), "CodecCandidateMismatch", "Layout");
      validateFormWire(args, native_form_generated_default.formOperation.InputSchema);
    }
    this.checkRequest(request, requireListTarget(step.definition.target));
    return { run, step, request };
  }
  checkRequest(request, target2) {
    parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "native-codec", traceId: "native-codec" }, message: "FixedRequest", payload: request });
    requireValue(same26(request.binding, this.binding) && same26(request.candidate.input.target, target2), "AdapterBindingMismatch", "request");
    const args = exact(request.arguments, ["applicationId", "listId", "kind", "input"], [], "arguments"), input2 = exact(args.input, ["Mode", "ObjectId", "Definition"], [], "input");
    const definition = exact(input2.Definition, ["Layout"], [], "Definition"), decoded = decodeUatView(definition.Layout, target2);
    const expected = structuredClone(request.candidate.input.definition);
    if (this.operation === "create")
      expected.ListID = target2.listId;
    requireValue(args.applicationId === target2.applicationId && args.listId === target2.listId && args.kind === "View" && input2.Mode === (this.operation === "create" ? "Create" : "Update") && input2.ObjectId === target2.objectId && same26(decoded.definition, expected), "CodecCandidateMismatch", "request");
  }
  async submitHandoff(store, revision2, stepKey, attempt) {
    await this.fixed(store, revision2, stepKey, attempt);
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", this.binding, connectionOf(this.identity));
  }
  async restorePrepared(store, revision2, stepKey, attempt) {
    return deepFreeze(structuredClone((await this.fixed(store, revision2, stepKey, attempt)).request));
  }
  async dispatchGate(store, revision2, action) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding), "FileActionMismatch", "action");
    await this.fixed(store, revision2, action.stepKey, action.attempt);
    const claim = await store.claimNativeDispatch(this.identity, revision2, action);
    return { ...claim, call: this.route(action, "appbuilder_list_object_write", claim.request.arguments), dispatch: "native-host-once", authorization: "required-at-host" };
  }
  receipt(response3, target2) {
    let body;
    try {
      body = parseMcpBody({ ...response3, isError: false });
    } catch {
      return interruptedSubmission("Transport", "InvalidMcpContent");
    }
    const result = decodeNumericReceipt(body, "List", native_view_generated_default.status, { ListId: target2.listId, Kind: "View", ObjectIds: [target2.objectId] }, response3.isError !== void 0 && response3.isError !== false);
    if (result.status === "Succeeded")
      return validateResult({ ...result, ...response3.serverRequestId ? { serverRequestId: response3.serverRequestId } : {} });
    const partialReceipts = [...result.partialReceipts];
    try {
      const raw2 = { ...object(object(body, "response").Receipt, "Receipt"), kind: "McpList" };
      validateReceipt(raw2);
      const r = raw2;
      requireValue(r.ListId === target2.listId && r.Kind === "View" && r.ObjectIds.length === 1 && r.ObjectIds[0] === target2.objectId, "ReceiptTargetMismatch", "Receipt");
      partialReceipts.push(r);
    } catch {
    }
    return validateResult({ ...result, partialReceipts, ...response3.serverRequestId ? { serverRequestId: response3.serverRequestId } : {} });
  }
  async acceptResponse(store, revision2, action, response3) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    const { step } = await this.fixed(store, revision2, action.stepKey, action.attempt, false);
    requireValue(same26(currentAttempt(step).fileAction, action), "FileActionMismatch", "action");
    const result = this.receipt(response3, requireListTarget(action.target));
    this.logger?.log({
      level: result.status === "Unknown" ? "WARN" : "INFO",
      event: "stage.finished",
      component: "HostMcpAdapter",
      phase: "receipt",
      status: result.status,
      ...result.error ? { errorCode: result.error.code, retryDisposition: result.error.disposition } : {},
      context: {
        requestId: action.operationId,
        traceId: action.identity.runId,
        runId: action.identity.runId,
        planRef: action.identity.planRef,
        stepKey: action.stepKey,
        attempt: action.attempt,
        actionRef: action.actionRef,
        objectKind: "View",
        operation: this.operation,
        toolName: action.binding.toolName,
        adapterBinding: action.binding.adapterBinding,
        contractHash: action.binding.contractHash,
        artifactHash: action.artifactHash,
        requestHash: action.payloadHash
      },
      details: { invalidPaths: result.error?.paths ?? [], automaticReadback: false, automaticReplay: false }
    });
    return store.acceptReceipt(this.identity, revision2, { action, outcome: { result } });
  }
};

// dist/runtime/list-field-resources.js
import { randomUUID as randomUUID5 } from "node:crypto";
function fieldResourcePaths(type3) {
  return ["samples/datalist/field/".concat(type3, "/default.json"), "schemas/datalist/field/".concat(type3, "/schema.json")];
}
function checkListFieldDesign(fields) {
  const incomplete = [];
  for (const [index, field] of fields.entries()) {
    const path = "fields[".concat(index, "]");
    requireValue(field && typeof field.type === "string", "InvalidListFieldType", path + ".type");
    if (field.type === "calculated-column" && !hasCalculatedFieldFormula(field))
      incomplete.push({ id: "Fields/Create", ...field.displayName ? { fieldName: field.displayName } : {}, path: path + ".rules", compatible: false });
    if (field.type !== "calculated-column" && !Object.hasOwn(DATA_LIST_FIELD_METADATA, field.type)) {
      return { code: "InvalidListFieldType", operations: [{
        id: "Fields/Create",
        ...field.displayName ? { fieldName: field.displayName } : {},
        path: "fields[".concat(index, "].type"),
        type: field.type,
        candidates: field.type === "date" ? ["datepicker"] : [],
        compatible: false
      }] };
    }
  }
  if (incomplete.length)
    return { code: "ListFieldFormulaDefinitionRequired", operations: incomplete };
}
async function checkListFieldResources(fields, current) {
  const invalid2 = checkListFieldDesign(fields);
  if (invalid2)
    return invalid2;
  const inventory = new Set(current.manifest.sourceInventory.resources.map(function(file) {
    return file.path;
  }));
  const paths = /* @__PURE__ */ new Set();
  for (const [index, field] of fields.entries()) {
    const required3 = fieldResourcePaths(field.type);
    const missing = required3.filter(function(path) {
      return !inventory.has(path);
    });
    if (missing.length)
      return { code: "MissingRequiredResource", operations: [{
        id: "Fields/Create",
        ...field.displayName ? { fieldName: field.displayName } : {},
        path: "fields[".concat(index, "].type"),
        type: field.type,
        missing,
        compatible: false
      }] };
    for (const path of required3)
      paths.add(path);
  }
  const resources = await Promise.all([...paths].map(async function(path) {
    const { relativePath, contentHash: contentHash2, content, kind } = await current.get(path);
    requireValue(kind === "Schema" || kind === "Sample", "UnsupportedResourceKind", path);
    return { relativePath, contentHash: contentHash2, content, kind };
  }));
  for (const [index, field] of fields.entries()) {
    try {
      validateListFieldCreateRules(field, resources, randomUUID5);
    } catch (error2) {
      if (!(error2 instanceof ProtocolError))
        throw error2;
      return { code: error2.code, operations: [{
        id: "Fields/Create",
        ...field.displayName ? { fieldName: field.displayName } : {},
        path: "fields[".concat(index, "]"),
        reason: error2.path,
        compatible: false
      }] };
    }
  }
}

// dist/runtime/field-date-preparation.js
function captureListFieldDatePreparation(fields, context2) {
  if (!fields.some(function(field) {
    return field.type === "datepicker" && field.rules?.date_type === "0";
  }))
    return {};
  const timestamp = context2 && Object.hasOwn(context2, "currentTime") ? context2.currentTime : (/* @__PURE__ */ new Date()).toISOString();
  requireValue(typeof timestamp === "string", "InvalidTenantDateContext", "currentTime");
  return { currentTime: timestamp, ...context2?.timeZone === void 0 ? {} : { timeZone: structuredClone(asJson3(context2.timeZone)) } };
}

// dist/runtime/native-fields.js
function checkSchema(value, schemaValue, path = "arguments") {
  const schema = object(schemaValue, "schema");
  if (schema.enum)
    requireValue(Array.isArray(schema.enum) && schema.enum.includes(value), "FieldsCodecSchemaMismatch", path);
  if (schema.type === "object") {
    const record3 = object(value, path), properties2 = object(schema.properties, "properties");
    const required3 = Array.isArray(schema.required) ? schema.required : [];
    exact(record3, required3, Object.keys(properties2).filter(function(k) {
      return !required3.includes(k);
    }), path);
    for (const [key, v] of Object.entries(record3))
      checkSchema(v, properties2[key], path + "." + key);
  } else if (schema.type === "array") {
    requireValue(Array.isArray(value), "FieldsCodecSchemaMismatch", path);
    for (const v of value)
      checkSchema(v, schema.items, path);
  } else if (schema.type === "integer")
    requireValue(Number.isSafeInteger(value), "FieldsCodecSchemaMismatch", path);
  else if (Array.isArray(schema.type))
    requireValue(schema.type.includes(value === null ? "null" : typeof value), "FieldsCodecSchemaMismatch", path);
  else if (schema.type)
    requireValue(typeof value === schema.type || value === null && schema.nullable === true, "FieldsCodecSchemaMismatch", path);
}
var NativeFieldsAdapter = class {
  logger;
  dateContext;
  identity;
  binding;
  constructor(identity2, logger, dateContext) {
    this.logger = logger;
    this.dateContext = dateContext;
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && isAtomicNativeConnection(identity2), "AdapterBindingMismatch", "identity");
    this.binding = deepFreeze({
      host: identity2.host,
      environment: identity2.environment,
      objectId: "list.fields",
      operation: "create",
      toolName: "appbuilder_list_fields_write",
      contractHash: sha256(native_fields_generated_default.tools.appbuilder_list_fields_write.declarationHash),
      adapterBinding: native_fields_generated_default.adapterBinding
    });
    this.identity = deepFreeze(structuredClone(identity2));
  }
  capabilities() {
    return {
      execution: "native-host-handoff",
      authentication: "host-managed",
      authorization: "human-instruction-at-host",
      object: "ordinary List Fields",
      operation: "Create Upserts only",
      automaticReadback: false,
      automaticReplay: false,
      rollback: false,
      isFilterMapping: "unavailable",
      fullDefinitionEquivalence: false,
      serverConflict: false,
      serverNoWrite: false
    };
  }
  verifyReads(reads, target2) {
    exact(reads, ["contract", "metadata", "fields"], ["lookupSources"], "reads");
    requireListOperation(parseMcpBody(reads.contract), "Fields", "Create");
    const baseline = decodeFieldsReads(reads.metadata, reads.fields, target2);
    const lookupSources = decodeFieldLookupSources(reads.lookupSources ?? []);
    return { baseline, lookupSources };
  }
  async bindReads(store, revision2, stepKey, attempt, reads, sources) {
    asJson3({ reads, sources });
    const fixed = deepFreeze(structuredClone({ reads, sources }));
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
    requireValue(step, "UnknownStep", stepKey);
    this.verifyReads(fixed.reads, requireListTarget(step.definition.target));
    return store.bindFieldsReads(this.identity, revision2, stepKey, attempt, this.binding, fixed.sources);
  }
  async prepare(store, revision2, stepKey, attempt, reads, sources, additions, approved) {
    asJson3({ reads, sources, additions, approved });
    const fixed = deepFreeze(structuredClone({ reads, sources, additions, approved }));
    ({ reads, sources, additions, approved } = fixed);
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), fieldAttempt = step && currentAttempt(step);
    requireValue(run.revision === revision2, "RevisionConflict", "revision");
    requireValue(same26(run.identity, this.identity) && step?.definition.objectKind === "Fields" && step.definition.operation === "Create" && fieldAttempt?.attempt === attempt && fieldAttempt.state === "Pending", "StepNotPreparable", stepKey);
    const { baseline: decoded, lookupSources } = this.verifyReads(reads, requireListTarget(step.definition.target)), resources = [];
    requireValue(sources.length === 1 && sources[0]?.ref.agentType === "ListAgent", "SnapshotBindingMismatch", "sources");
    const source3 = sources[0], snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const baseline = { ...decoded, contentHash: contentHash(asJson3(decoded.definitions)) };
    const selected2 = selectFieldAdditions(decoded.definitions, additions);
    requireValue(selected2.additions.length > 0, "NoNewFieldsRequired", "additions");
    const current = await listCurrentResources(source3, snapshot);
    const paths = [...new Set(selected2.additions.map(function(field) {
      return field.type;
    }))].flatMap(fieldResourcePaths);
    if (requireListTarget(step.definition.target).listType === 16)
      paths.push(DOCUMENT_SAMPLE_PATH);
    resources.push(...await Promise.all(paths.map(function(path) {
      return current.get(path);
    })));
    if (selected2.additions.some(function(field) {
      return field.type === "calculated-column";
    }))
      resources.push(...await readListFieldFormulaResources(source3));
    const dateDefaults = captureListFieldDatePreparation(selected2.additions, this.dateContext);
    if (dateDefaults.timeZone !== void 0)
      resources.push(await current.fieldTimeZones());
    const context2 = canonicalJson(asJson3({ baseline, approved, ...dateDefaults, ...lookupSources.length ? { lookupSources } : {} }));
    resources.push({ relativePath: "defaults/datalist/field/fixed-read.json", content: context2, contentHash: resourceDigest(context2), kind: "Default" });
    const prepared2 = prepareFields({ target: requireListTarget(step.definition.target), baseline, resources, additions: selected2.additions, approved, ...dateDefaults }, lookupSources);
    const args = encodeFields(prepared2.added, requireListTarget(step.definition.target));
    checkSchema(args, native_fields_generated_default.operation.InputSchema);
    const request = fixRequest({
      candidate: prepared2.candidate,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(sources.map(function(s) {
        return s.ref.snapshotHash;
      }))),
      validation: {
        candidateHash: contentHash(asJson3(prepared2.candidate)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: contentHash(asJson3(native_fields_generated_default.operation.InputSchema)),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: ["/Upserts"]
      }
    });
    const saved = await store.prepareRequest(this.identity, revision2, stepKey, attempt, request, sources);
    this.logger?.log({
      level: "INFO",
      event: "stage.finished",
      component: "Runtime",
      phase: "prepare",
      status: "HardValidated",
      context: { requestId: fieldAttempt.operationId, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey, attempt, objectKind: "Fields", operation: "Create" },
      details: { existingFieldCount: prepared2.existing.length, addedFieldCount: prepared2.added.length, isFilterMapping: "unavailable" }
    });
    return { run: saved, preparedFields: prepared2, fixedRequest: request, skippedFields: selected2.skipped };
  }
  async fixed(store, stepKey, attempt) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), current = step && currentAttempt(step), request = current?.prepared?.request;
    requireValue(same26(run.identity, this.identity) && current?.attempt === attempt && request && request.candidate.input.objectKind === "Fields", "MissingFixedRequest", "request");
    parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "fields", traceId: "fields" }, message: "FixedRequest", payload: request });
    requireValue(same26(request.binding, this.binding) && same26(request.candidate.input.target, requireListTarget(step.definition.target)), "AdapterBindingMismatch", "request");
    requireValue(same26(request.arguments, encodeFields(request.candidate.input.definition.Upserts, requireListTarget(step.definition.target))), "CodecCandidateMismatch", "request");
    const contexts = request.candidate.input.resources.filter(function(r) {
      return r.relativePath === "defaults/datalist/field/fixed-read.json";
    });
    requireValue(contexts.length === 1, "MissingFieldsPreparationContext", "context");
    return { run, step, request, ids: request.candidate.input.definition.Upserts.map(function(f) {
      return f.FieldID;
    }) };
  }
  async restorePrepared(store, revision2, stepKey, attempt) {
    const fixed = await this.fixed(store, stepKey, attempt);
    requireValue(fixed.run.revision === revision2, "RevisionConflict", "revision");
    return deepFreeze(structuredClone(fixed.request));
  }
  async submitHandoff(store, revision2, stepKey, attempt) {
    await this.fixed(store, stepKey, attempt);
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", this.binding, connectionOf(this.identity));
  }
  async dispatchGate(store, revision2, action) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    await this.fixed(store, action.stepKey, action.attempt);
    const claim = await store.claimNativeDispatch(this.identity, revision2, action);
    return { ...claim, call: {
      action,
      toolName: this.binding.toolName,
      registeredToolName: registeredTool("appbuilder_list_fields_write"),
      declarationHash: this.binding.contractHash,
      arguments: claim.request.arguments
    }, dispatch: "native-host-once", authorization: "required-at-host" };
  }
  async acceptResponse(store, revision2, action, response3) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    const { request, ids } = await this.fixed(store, action.stepKey, action.attempt);
    let result;
    let body;
    try {
      body = parseMcpBody({ ...response3, isError: false });
      result = decodeNumericReceipt(body, "List", { success: 0, failed: [] }, { ListId: requireListTarget(action.target).listId, Kind: "Fields", ObjectIds: ids }, response3.isError === true);
    } catch {
      result = interruptedSubmission("Transport", "InvalidMcpContent");
    }
    if (result.status !== "Succeeded") {
      try {
        const raw2 = { ...object(object(body, "response").Receipt, "Receipt"), kind: "McpList" };
        validateReceipt(raw2);
        const r = raw2;
        if (r.ListId === requireListTarget(action.target).listId && r.Kind === "Fields" && r.ObjectIds.every(function(id2) {
          return ids.includes(id2);
        }))
          result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, r] });
      } catch {
      }
    }
    if (response3.serverRequestId)
      result = validateResult({ ...result, serverRequestId: response3.serverRequestId });
    const accepted = await store.acceptReceipt(this.identity, revision2, { action, outcome: { result } });
    const fields = result.status === "Succeeded" ? request.candidate.input.objectKind === "Fields" ? request.candidate.input.definition.Upserts : [] : [];
    return { ...accepted, confirmedFields: fields.map(function(f) {
      return { ...f, proof: "WriteAcknowledged", isFilterProof: "BuilderOnlyNoMcpMapping" };
    }) };
  }
  async reconcileUnknown(store, revision2, stepKey, attempt, reads) {
    const { run, step, request } = await this.fixed(store, stepKey, attempt);
    const current = currentAttempt(step), action = current.fileAction;
    requireValue(action?.kind === "Submit", "ListFieldsReadbackUnavailable", stepKey);
    if (reads === void 0) {
      requireValue(run.revision === revision2, "RevisionConflict", "revision");
      requireValue(current.state === "WaitingManual" && current.result?.status === "Unknown" && !current.result.partialReceipts.length, "ListFieldsReadbackUnavailable", stepKey);
      const { applicationId, listId } = requireListTarget(step.definition.target);
      return {
        status: "NeedsReads",
        revision: revision2,
        actionRef: action.actionRef,
        calls: listFieldsReadbackCalls(applicationId, listId),
        automaticReplay: false
      };
    }
    const captured = structuredClone(reads), result = listFieldsReadbackResult(request, captured);
    const noWrite = result.error?.code === LIST_FIELDS_ABSENT ? { source: "VerifiedReadback", operationId: current.operationId, code: LIST_FIELDS_ABSENT } : void 0;
    return store.acceptReceipt(this.identity, revision2, { action, outcome: {
      result,
      listFieldsReadback: captured,
      ...noWrite ? { noWrite } : {}
    } });
  }
  /** Downstream consumes the fixed request only after this action's exact stored server receipt. */
  async confirmedField(store, stepKey, attempt, reference2) {
    exact(reference2, [], ["fieldId", "fieldName", "internalName"], "reference");
    requireValue(Object.values(reference2).some(function(v) {
      return typeof v === "string" && v.length > 0;
    }), "MissingFieldReference", "reference");
    const { run, step, request, ids } = await this.fixed(store, stepKey, attempt), current = currentAttempt(step), result = current.result;
    requireValue(current.state === "Succeeded" && result?.status === "Succeeded" && result.actualStatus === 0 && result.receipt?.kind === "McpList" && result.receipt.Kind === "Fields" && result.receipt.ListId === requireListTarget(step.definition.target).listId && same26(result.receipt.ObjectIds, ids), "FieldsNotReceiptConfirmed", "result");
    requireValue(request.candidate.input.objectKind === "Fields", "MissingFixedRequest", "request");
    const matches = request.candidate.input.definition.Upserts.filter(function(f) {
      return (reference2.fieldId === void 0 || reference2.fieldId === f.FieldID) && (reference2.fieldName === void 0 || reference2.fieldName === f.FieldName) && (reference2.internalName === void 0 || reference2.internalName === f.InternalName);
    });
    requireValue(matches.length === 1, "MissingOrAmbiguousConfirmedField", "reference");
    return deepFreeze({
      field: structuredClone(matches[0]),
      proof: "WriteAcknowledged",
      definitionProof: "HardValidatedFixedRequest",
      isFilterMapping: "unavailable",
      actionRef: current.fileAction.actionRef,
      runId: run.identity.runId
    });
  }
};
export { listCurrentResources, basicListPlanHash, requireListOperation, ListCoordinator, NativeFieldsAdapter, formValidationFields, resolveStandardListDefaultFields, planStandardListDefaults, assertStandardListDefaultForm, readUnboundListFormDisplay, readWorkflowFormulaResources, readCompleteWorkflowResources, readStandaloneApprovalWorkflowResources, checkListFieldDesign, checkListFieldResources, listOperationMismatches, STANDARD_LIST_DEFAULT_VIEW_URL, NativeViewAdapter, buildStandardListDefaultViewColumns, verifyStandardListDefaultsReadback, captureListFieldDatePreparation, basicListRootStep, readListFieldFormulaResources, readCompleteWorkflowExpressionResources, diagnosticLogs, diagnosticStatus, diagnosticRun, exportDiagnostics, schemaValidationDiagnostic };
