import "./chunk-HJVRP5CM-part34.js";
import { assertJson, canonicalJson, deepFreeze, object, requireValue, sha256, exact, NativeJsonValueError, ordinalIgnoreCaseKey, text, int64, ProtocolError, isBuilderWhitespace, serializeProviderJsonNode, NativeJsonParseError } from "./chunk-HJVRP5CM-part27.js";
import { FORM_REPORT_RESOURCE_REQUIREMENTS, validateFormReportResources, validateFormReportSource, prepareFormReport, prepareLocalFormReportUpdate, configureReportViews, regenerateFormSampleIds } from "./chunk-HJVRP5CM-part34.js";
import { contentDigest, requireFixedResource, NativeJsonElement, NativeJsonDateTimeOffsetValue, NativeJsonDecimalValue, NativeChildRuntimeError, requireFixedResources, getNativeSchemaLeafIssues, NativeDirectFormulaBuildError } from "./chunk-HJVRP5CM-part28.js";
import { DataReportValidationError, compileJsonSchema, dataReportControlType, DATA_REPORT_RESOURCE_REQUIREMENTS, dataReportCalculatedSourceType, validateDataReportGraphSource, prepareCompleteDataReportGraph, validateDataReportSourceSuccessors, createCompleteDataReportFields, validateCompleteDataReportBackingFields, createReportListInfo, validateCompleteDataReportGraph, compileNativeJsonSchema } from "./chunk-HJVRP5CM-part29.js";
import { deserializeNativeJson, dataReportOutputLayout, WORKFLOW_VARIABLE_SCHEMA, validateWorkflowVariableRegistryIdentities, FormMutationError, hasNativeFormText, trimNativeFormText, requireFormMutation, canonicalFormControlType, formPointerSet, formPointerGet, formPointerSetNode, validateCompactControlSubtree, normalizeWorkflowAgentInputs, NativeJsonDictionary, serializeNativeJson, NativeJsonSerializerError } from "./chunk-HJVRP5CM-part31.js";
import { validateDataListFieldRules, FieldRulesError, validateAllLayouts } from "./chunk-HJVRP5CM-part33.js";
import { filterKey, AkAgentInitializationError, cloneNativeJsonNode, writeNativeJsonNode, nativeNodeObject } from "./chunk-HJVRP5CM-part30.js";
import { nativeFormObject, nativeFormArrayProperty, isNativeFormNull, nativeFormNodeGetString, cloneNativeFormNode, nativeFormParse, nativeFormLiteral, nativeFormArray, nativeFormDomNode, nativeFormObjectProperty, nativeFormTryString, nativeFormDomView, nativeFormImportDom, serializeNativeFormDefinition, readFormPropertyResource, prepareFormControlReplacement, resolveDataListFormField, dataListWorkflowFieldControl, validateWorkflowFormDefinition, WorkflowFormValidationError, WorkflowGraphValidationError, withSequentialApprovalLayoutIfMissing, validateWorkflowForms, validateFinalizedApprovalDefinitionStages, createWorkflowDefinitionValidationContext } from "./chunk-HJVRP5CM-part32.js";


// dist/contracts/native-form-report.generated.js
var pins = {
  "task": "T22",
  "date": "2026-11-07",
  "endpoint": "disabled:test-endpoint",
  "connector": "yeeflow_mcp",
  "applicationId": "2115949048789471233",
  "contract": {
    "Type": "FormNewReport",
    "PayloadProperty": "detail",
    "PayloadType": "FormNewReportPackageInfo",
    "Schema": {
      "Type": "object",
      "Properties": {
        "Model": {
          "Type": "object",
          "Properties": {
            "ID": {
              "Type": "string",
              "Format": "Int64",
              "Description": "ID generated using the Snowflake algorithm."
            },
            "DefKey": {
              "Type": "string",
              "Format": "String"
            },
            "Name": {
              "Type": "string",
              "Format": "String"
            },
            "Description": {
              "Type": "string",
              "Format": "String"
            },
            "Attr": {
              "Type": "string",
              "Format": "String"
            },
            "Settings": {
              "Type": "string",
              "Format": "String"
            }
          },
          "Description": "Form report definition and settings."
        },
        "List": {
          "Type": "object",
          "Properties": {
            "ListID": {
              "Type": "string",
              "Format": "Int64",
              "Description": "ID generated using the Snowflake algorithm."
            },
            "Title": {
              "Type": "string",
              "Format": "String"
            },
            "Description": {
              "Type": "string",
              "Format": "String"
            },
            "Status": {
              "Type": "number",
              "Format": "Int32"
            },
            "IsItemPerm": {
              "Type": "boolean"
            },
            "IsVerRecord": {
              "Type": "boolean"
            },
            "HasComment": {
              "Type": "boolean"
            },
            "IconUrl": {
              "Type": "string",
              "Format": "String"
            },
            "TableCode": {
              "Type": "string",
              "Format": "String"
            },
            "Ext1": {
              "Type": "string",
              "Format": "String"
            },
            "Ext2": {
              "Type": "string",
              "Format": "String"
            },
            "Ext3": {
              "Type": "string",
              "Format": "String"
            },
            "Type": {
              "Type": "number",
              "Format": "Int32"
            },
            "Flags": {
              "Type": "number",
              "Format": "Int32"
            },
            "LayoutView": {
              "Type": "string",
              "Format": "String"
            },
            "Perms": {
              "Type": "array",
              "Items": {
                "Type": "object",
                "Properties": {
                  "Perm": {
                    "Type": "number",
                    "Format": "Int32",
                    "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage."
                  },
                  "PermType": {
                    "Type": "number",
                    "Format": "Int32",
                    "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group."
                  },
                  "PermObjID": {
                    "Type": "string",
                    "Format": "Int64",
                    "Description": "ID of the permission subject identified by PermType."
                  }
                }
              }
            },
            "AdvancePerms": {
              "Type": "array",
              "Items": {
                "Type": "object",
                "Properties": {
                  "Perm": {
                    "Type": "number",
                    "Format": "Int32",
                    "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage, 8 = Create, 16 = Edit, 32 = Delete, 64 = Export, 128 = Import."
                  },
                  "PermType": {
                    "Type": "number",
                    "Format": "Int32",
                    "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group, 999 = Custom field."
                  },
                  "PermObjID": {
                    "Type": "string",
                    "Format": "String",
                    "Description": "ID of the permission subject; use the custom field identifier when PermType is 999."
                  }
                }
              }
            },
            "Items": {
              "Type": "object",
              "AdditionalProperties": {
                "Type": "object",
                "AdditionalProperties": {
                  "Type": "string",
                  "Format": "String"
                }
              },
              "Description": 'Initial list data in the format { "itemId": { "fieldName": "fieldValue" } }; complex field values may be JSON strings.'
            }
          },
          "Description": "List definition and settings."
        },
        "Fields": {
          "Type": "array",
          "Items": {
            "Type": "object",
            "Properties": {
              "ListID": {
                "Type": "string",
                "Format": "Int64"
              },
              "FieldID": {
                "Type": "string",
                "Format": "Int64",
                "Description": "ID generated using the Snowflake algorithm."
              },
              "FieldName": {
                "Type": "string",
                "Format": "String",
                "Description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1."
              },
              "FieldType": {
                "Type": "string",
                "Format": "String",
                "Description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime."
              },
              "FieldIndex": {
                "Type": "number",
                "Format": "Int32",
                "Description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1."
              },
              "DisplayName": {
                "Type": "string",
                "Format": "String",
                "Description": "Unique user-facing field name within the list."
              },
              "InternalName": {
                "Type": "string",
                "Format": "String",
                "Description": "Unique field identifier within the list, used by APIs, queries, and mappings."
              },
              "Type": {
                "Type": "string",
                "Format": "String",
                "Description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number."
              },
              "Status": {
                "Type": "number",
                "Format": "Int32"
              },
              "Category": {
                "Type": "number",
                "Format": "Int32"
              },
              "DefaultValue": {
                "Type": "string",
                "Format": "String"
              },
              "Rules": {
                "Type": "string",
                "Format": "String"
              },
              "IsSort": {
                "Type": "boolean"
              },
              "IsSystem": {
                "Type": "boolean"
              },
              "IsUnique": {
                "Type": "boolean"
              },
              "Ext1": {
                "Type": "string",
                "Format": "String"
              },
              "Ext2": {
                "Type": "string",
                "Format": "String"
              },
              "Ext3": {
                "Type": "string",
                "Format": "String"
              }
            }
          },
          "Description": "Field definitions belonging to the list."
        },
        "Layouts": {
          "Type": "array",
          "Items": {
            "Type": "object",
            "Properties": {
              "ListID": {
                "Type": "string",
                "Format": "Int64"
              },
              "LayoutID": {
                "Type": "string",
                "Format": "Int64",
                "Description": "ID generated using the Snowflake algorithm."
              },
              "Type": {
                "Type": "number",
                "Format": "Int32"
              },
              "Title": {
                "Type": "string",
                "Format": "String"
              },
              "LayoutView": {
                "Type": "string",
                "Format": "String"
              },
              "Ext1": {
                "Type": "string",
                "Format": "String"
              },
              "Ext2": {
                "Type": "string",
                "Format": "String"
              },
              "Ext3": {
                "Type": "string",
                "Format": "String"
              },
              "IsDefault": {
                "Type": "boolean"
              },
              "IsItemPerm": {
                "Type": "boolean"
              },
              "Perms": {
                "Type": "array",
                "Items": {
                  "Type": "object",
                  "Properties": {
                    "Perm": {
                      "Type": "number",
                      "Format": "Int32",
                      "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage."
                    },
                    "PermType": {
                      "Type": "number",
                      "Format": "Int32",
                      "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group."
                    },
                    "PermObjID": {
                      "Type": "string",
                      "Format": "Int64",
                      "Description": "ID of the permission subject identified by PermType."
                    }
                  }
                }
              },
              "LayoutInResources": {
                "Type": "array",
                "Items": {
                  "Type": "object",
                  "Properties": {
                    "ID": {
                      "Type": "string",
                      "Format": "Int64",
                      "Description": "ID generated using the Snowflake algorithm."
                    },
                    "RefId": {
                      "Type": "string",
                      "Format": "Int64"
                    },
                    "Resource": {
                      "Type": "string",
                      "Format": "String"
                    }
                  }
                }
              }
            }
          },
          "Description": "Layout definitions belonging to the list."
        }
      },
      "Required": [
        "Fields"
      ]
    }
  },
  "contractHash": "0d74fd263f0714d71efd1dbab328313479b5d53c94c9d329b9f1416038c8b011",
  "tools": {
    "appbuilder_component_contract": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };',
      "declarationHash": "b1e480d9c33e9f97f0f56c34715c841e8c60a811c63f709db163da2f09d185d5"
    },
    "appbuilder_component_list": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };',
      "declarationHash": "d6aa221bb72ee8de59d7be4daeb554ce22eb8313f3c023d12a09e3abfebadee5"
    },
    "appbuilder_component_save": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };',
      "declarationHash": "83efc9d1e81cd459b1dc33c742a6860802cf24e774111dd093c757cad8e0c276"
    },
    "appbuilder_component_get": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };',
      "declarationHash": "eb3aaefa77542e5e4c6cd86ccfa60b908e674542cb882e2e284afa9e14213d9e"
    },
    "appbuilder_workflow_metadata_get": {
      "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_metadata_get(args: { applicationId: string; key: string; }): Promise<CallToolResult<{ AppId: number; Forms: Array<{ Id: string | null; Name: string | null; Type: number; }> | null; Key: string | null; ListId: string | null; ListSetId: string | null; Name: string | null; ProcessModelId: string | null; Published: boolean; Variables: unknown; WorkflowType: number; WorkflowTypeName: string | null; }>>; };",
      "declarationHash": "96d3b7f310cfe36e35349d1840bf2188f6bbb70b505c7e7a4a2f1bad2442a17a"
    },
    "appbuilder_list_object_write": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_write(args: { applicationId: string; input: { Definition?: { Layout?: { Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; IsDefault?: boolean; IsItemPerm?: boolean; LayoutID?: string; LayoutInResources?: Array<{ ID?: string; RefId?: string; Resource?: string | null; }> | null; LayoutView?: string | null; ListID?: string; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; Title?: string | null; Type?: number; } | null; Notification?: { CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; } | null; PublicForm?: { Code?: string | null; Desc?: string | null; Ext?: string | null; ID?: string; ListID?: string; Name?: string | null; RefId?: string; Resource?: string | null; Status?: number; Type?: number; } | null; WorkflowBundle?: { Mapping?: { DefKey?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldName?: string | null; ID?: string; ListID?: string; Method?: number; Setting?: string | null; Title?: string | null; } | null; Triggers?: Array<{ CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; }> | null; Workflow?: { AppID?: number; Category?: string | null; DefResource?: string | null; DefResourceID?: string; Deployed?: boolean; DeployedDefID?: string; Description?: string | null; Ext?: string | null; IsItemPerm?: boolean; Key?: string | null; ListID?: string; Name?: string | null; NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; ProcModelID?: string; Settings?: string | null; Status?: number; WorkflowType?: number; } | null; } | null; } | null; DeleteIds?: Array<string> | null; Mode: "Create" | "Update" | "Delete"; ObjectId?: string | null; }; kind: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };',
      "declarationHash": "51c38de3645de33ec80b06fe5bbcf0f74ad77b1bd3de7bb0b648d61dffc41a3a"
    }
  },
  "release": {
    "formatVersion": "1.0",
    "resourceVersion": "historical-08aad8b2510aa7c4c611d71382a87e72b3016864a68d05d8ab83ab7af596f85e",
    "packageSha256": "d96c99f46bc2426e094052de647ea21e544a37a2670915012148d2d2a6610efd",
    "manifestSha256": "331ef826ce3887fd83eea7e05f0a183813542fe776554371308dbb4252e554f2",
    "sourceRevision": "7f71dc894d2e515d53452dc357840b1602eb665b",
    "sdkVersion": "0.1.0",
    "protocolVersion": "1.0"
  },
  "resourceHashes": {
    "samples/workflow/formreport/canonical.json": "20c06ae48e6987a844fe09210bd9f2edae56b9fca6448ac756a109760f28b262",
    "samples/workflow/formreport/fields/boolean-switch.json": "2a183c9ae5f77872d7fe9dd2807affd241cb7130e4525d2ed96e55d1955396c7",
    "samples/workflow/formreport/fields/date-datepicker.json": "aa85ecf9af3754842ff136b42356ddd57b05aaf0434b380827fbc4040e38dad0",
    "samples/workflow/formreport/fields/number-input_number.json": "9da753ad9867a2c3da9d8b15733bcddf522a485cb8c5eea191a52a3e11152ddf",
    "samples/workflow/formreport/fields/text-input.json": "4311348f4d07aec865a6593bd3ad4a31e99ae0c7b420d09e744c4e115bf30906",
    "schemas/workflow/formreport/fields/schema.json": "50e28f08a391647eb7d32cb6e789f824cff6e8a8dd19f026ac1925eccf88502d",
    "schemas/workflow/formreport/filters/schema.json": "329d36e587ea457b5f9103261bbc82ab3c9a01a7695a184432aeac68f6f10d0a",
    "schemas/workflow/formreport/schema.json": "f865aaaba17058d08558de800b33653895239e8b2ef6c63668cf6b2919ecb1bb",
    "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e"
  },
  "saveSemantics": {
    "granularity": "FormNewReportPackageInfo",
    "ordinaryListChildWrites": false,
    "safeDraft": "unconfirmed",
    "formalIdentityReceipt": "unconfirmed",
    "authorizedSource": "unavailable"
  }
};
var native_form_report_generated_default = pins;

// dist/core/domains/form-report/real-source.js
var same14 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
deepFreeze(native_form_report_generated_default.contract);
var REAL_SOURCE_FORM_REPORT_REQUIREMENTS = FORM_REPORT_RESOURCE_REQUIREMENTS;
function projectReportVariables(raw3) {
  const variables6 = structuredClone(object(raw3, "Variables"));
  if (!Object.hasOwn(variables6, "tempVars"))
    variables6.tempVars = [];
  if (Array.isArray(variables6.basic))
    for (const item3 of variables6.basic) {
      const field3 = object(item3, "Variables/basic");
      if (field3.type === "lookup" && field3.value && typeof field3.value === "object" && !Array.isArray(field3.value)) {
        const value = object(field3.value, "Variables/basic/value");
        if (typeof value.AppID === "string" && /^[1-9]\d*$/.test(value.AppID) && Number.isSafeInteger(Number(value.AppID)))
          value.AppID = Number(value.AppID);
      }
    }
  return variables6;
}
function validateRealSourceFormReportResources(resources3) {
  validateFormReportResources(resources3);
}
function mcpBody(value, path) {
  const raw3 = object(value, path);
  const b = object(raw3.structuredContent, path + "/structuredContent");
  requireValue(!raw3.isError && Array.isArray(raw3.content) && raw3.content.length === 1, "ReportMetadataUnavailable", path);
  const block = object(raw3.content[0], path + "/content");
  requireValue(block.type === "text" && typeof block.text === "string" && same14(JSON.parse(block.text), b), "ReportMetadataRepresentationMismatch", path);
  return b;
}
function formReportSourceAppId(resources3, metadata2) {
  validateRealSourceFormReportResources(resources3);
  const b = mcpBody(metadata2, "sourceMetadata");
  requireValue(Number.isInteger(b.AppId) && Number(b.AppId) > 0 && Number(b.AppId) <= 999, "ReportRealSourceBindingMismatch", "AppId");
  return b.AppId;
}
function fixedFormReportSource(resources3, metadata2) {
  validateRealSourceFormReportResources(resources3);
  const b = mcpBody(metadata2, "sourceMetadata");
  requireValue(Number.isInteger(b.AppId) && Number(b.AppId) > 0 && b.WorkflowType === 2 && typeof b.Published === "boolean" && Array.isArray(b.Forms), "ReportRealSourceBindingMismatch", "metadata");
  requireValue(b.Published, "FormReportSourceUnpublished", "metadata.Published");
  const forms = b.Forms.map(function(raw3) {
    const f = object(raw3, "Forms");
    return { id: f.Id, name: f.Name, type: f.Type };
  });
  const variables6 = projectReportVariables(b.Variables);
  const source2 = {
    kind: "ApprovalReportSource",
    identity: { applicationId: b.ListSetId, listSetId: b.ListSetId, workflowId: b.ProcessModelId, key: b.Key, workflowType: 2 },
    proof: "McpSavedApprovalMetadata",
    schemaHash: sha256(contentDigest(canonicalJson({ variables: variables6, forms }))),
    variables: variables6,
    forms
  };
  validateFormReportSource(source2, { applicationId: source2.identity.applicationId, listSetId: source2.identity.listSetId }, resources3);
  return deepFreeze(source2);
}
function realSourceFormReportSchema(resources3) {
  validateRealSourceFormReportResources(resources3);
  return native_form_report_generated_default.contract.Schema;
}
function prepareRealSourceFormReport(preparation, resources3) {
  assertJson(preparation);
  exact(preparation, ["kind", "input"], [], "preparation");
  requireValue(["RealSourceCreate", "RealSourceUpdate"].includes(preparation.kind), "ReportRealPreparationMismatch", "preparation");
  object(preparation.input, "input");
  if (preparation.kind === "RealSourceUpdate")
    object(preparation.input.createInput, "createInput");
  const createInput = preparation.kind === "RealSourceCreate" ? preparation.input : preparation.input.createInput;
  exact(createInput, ["target", "name", "description", "selections", "subListId", "fieldIds", "viewId", "sourceMetadata"], ["filters", "views"], "createInput");
  object(createInput.target, "target");
  const source2 = fixedFormReportSource(resources3, createInput.sourceMetadata), fixedResources = [...resources3];
  requireValue(createInput.target.applicationId === source2.identity.applicationId && createInput.target.listSetId === source2.identity.listSetId && createInput.target.reportId !== source2.identity.applicationId, "ReportRealSourceBindingMismatch", "target");
  const { sourceMetadata: _metadata, ...intent3 } = createInput;
  const created = prepareFormReport({ ...intent3, source: source2, resources: fixedResources });
  if (preparation.kind === "RealSourceCreate") {
    const { baseline: _baseline, ...result2 } = created;
    return deepFreeze(result2);
  }
  exact(preparation.input, ["createInput", "baseline", "edits"], [], "update");
  return prepareLocalFormReportUpdate({
    target: createInput.target,
    source: source2,
    baseline: { definition: created.definition, sourceIdentity: source2.identity, sourceSchemaHash: source2.schemaHash, proof: "LocalPreparedParent" },
    edits: preparation.input.edits,
    resources: fixedResources
  });
}

// dist/core/domains/form-report/draft.js
var FORM_REPORT_DRAFT_REQUIREMENTS = REAL_SOURCE_FORM_REPORT_REQUIREMENTS;
function validateFormReportDraftResources(resources3) {
  validateRealSourceFormReportResources(resources3);
  return [...resources3];
}
var FORM_REPORT_STATUS_REPAIR_REQUIREMENTS = FORM_REPORT_DRAFT_REQUIREMENTS;
function validateFormReportStatusRepairResources(resources3) {
  const original = validateFormReportDraftResources(resources3);
  const schema3 = JSON.parse(requireFixedResource(resources3, "schemas/workflow/formreport/schema.json", "Schema").content);
  requireValue(schema3.properties?.listInfo?.properties?.Status?.const === 1, "ReportRepairContractMismatch", "listInfo/Status");
  return original;
}

// dist/core/domains/list/native-filter-literal-operands.js
var nativeFilterLiteralOperandsErrorMessage = "This filter currently supports fixed literal right operands only. Expression operands and Formula delegation are disabled; request a fixed-value requirement instead of substituting a constant.";
var reject = function() {
  throw new NativeJsonValueError("ArgumentException", nativeFilterLiteralOperandsErrorMessage);
};
function containsTokens(value) {
  if (value.valueKind === "Array") {
    for (const child2 of value.enumerateArray())
      if (containsTokens(child2))
        return true;
  } else if (value.valueKind === "Object") {
    if (value.tryGetProperty("type")?.valueKind === "String")
      return true;
    for (const property2 of value.enumerateObject())
      if (containsTokens(property2.value))
        return true;
  }
  return false;
}
function validateNativeFilterLiteralConditions(conditions) {
  for (const condition of conditions.enumerateArray()) {
    const nested2 = condition.tryGetProperty("conditions");
    if (nested2 !== void 0)
      validateNativeFilterLiteralConditions(nested2);
    const right = condition.tryGetProperty("right");
    if (condition.tryGetProperty("showCus")?.valueKind === "False" || right !== void 0 && containsTokens(right))
      reject();
  }
}

// dist/core/domains/data-report/routing.js
var length = function(s) {
  return Math.abs(s.start.x - s.end.x) + Math.abs(s.start.y - s.end.y);
};
var vertical = function(s) {
  return s.start.x === s.end.x;
};
var same15 = function(a, b) {
  return a.x === b.x && a.y === b.y;
};
var between = function(p, a, b) {
  return (a.x === p.x && p.x === b.x || a.y === p.y && p.y === b.y) && p.x >= Math.min(a.x, b.x) && p.x <= Math.max(a.x, b.x) && p.y >= Math.min(a.y, b.y) && p.y <= Math.max(a.y, b.y);
};
function normalize2(points) {
  const result2 = [];
  for (const point of points) {
    if (result2.length && same15(result2.at(-1), point))
      continue;
    while (result2.length >= 2 && between(result2.at(-1), result2.at(-2), point))
      result2.pop();
    result2.push(point);
  }
  return result2;
}
var intersects = function(s, b) {
  return vertical(s) ? s.start.x > b.x && s.start.x < b.right && Math.max(s.start.y, s.end.y) > b.y && Math.min(s.start.y, s.end.y) < b.bottom : s.start.y > b.y && s.start.y < b.bottom && Math.max(s.start.x, s.end.x) > b.x && Math.min(s.start.x, s.end.x) < b.right;
};
var anchor = function(b, next) {
  return next.x === b.center.x ? { x: next.x, y: next.y < b.center.y ? b.y : b.bottom } : { x: next.x < b.center.x ? b.x : b.right, y: b.center.y };
};
function safe(source2, target6, vertices, boxes) {
  if (vertices.some(function(p) {
    return boxes.some(function(b) {
      return p.x > b.x && p.x < b.right && p.y > b.y && p.y < b.bottom;
    });
  }))
    return void 0;
  const path = [source2.center, ...vertices, target6.center], segments = path.slice(1).map(function(end, i) {
    return { start: path[i], end };
  }).filter(function(s) {
    return length(s) > 0;
  });
  if (!segments.length || segments.some(function(s) {
    return s.start.x !== s.end.x && s.start.y !== s.end.y;
  }))
    return void 0;
  segments[0] = { ...segments[0], start: anchor(source2, segments[0].end) };
  segments[segments.length - 1] = { ...segments.at(-1), end: anchor(target6, segments.at(-1).start) };
  return segments.some(function(s) {
    return boxes.some(function(b) {
      return intersects(s, b);
    });
  }) ? void 0 : segments;
}
function native(source2, target6, fanOut, fanIn, boxes) {
  if (source2.center.x === target6.center.x || source2.center.y === target6.center.y)
    return safe(source2, target6, [], boxes);
  if (target6.x <= source2.right)
    return void 0;
  const v = [{ x: source2.center.x, y: target6.center.y }], h = [{ x: target6.center.x, y: source2.center.y }];
  if (fanOut > 1 && fanIn === 1)
    return safe(source2, target6, v, boxes);
  if (fanIn > 1 && fanOut === 1)
    return safe(source2, target6, h, boxes);
  const vs = safe(source2, target6, v, boxes), hs = safe(source2, target6, h, boxes);
  return vs && hs ? [...vs, ...hs] : void 0;
}
function* candidates(source2, target6, rows5, columns) {
  const start = source2.center, end = target6.center;
  if (start.x === end.x || start.y === end.y)
    yield [];
  yield [{ x: start.x, y: end.y }];
  yield [{ x: end.x, y: start.y }];
  for (const y of rows5) {
    yield [{ x: start.x, y }, { x: end.x, y }];
    const sourceX = source2.right + 36, targetX = target6.x - 36;
    yield [{ x: sourceX, y: start.y }, { x: sourceX, y }, { x: targetX, y }, { x: targetX, y: end.y }];
    yield [{ x: start.x, y }, { x: targetX, y }, { x: targetX, y: end.y }];
    yield [{ x: sourceX, y: start.y }, { x: sourceX, y }, { x: end.x, y }];
  }
  for (const x of columns)
    yield [{ x, y: start.y }, { x, y: end.y }];
}
function conflict(first, second) {
  const fv = vertical(first), sv = vertical(second);
  if (fv !== sv) {
    const v = fv ? first : second, h = fv ? second : first;
    return v.start.x > Math.min(h.start.x, h.end.x) && v.start.x < Math.max(h.start.x, h.end.x) && h.start.y > Math.min(v.start.y, v.end.y) && h.start.y < Math.max(v.start.y, v.end.y) ? 1 : 0;
  }
  if (fv ? first.start.x !== second.start.x : first.start.y !== second.start.y)
    return 0;
  const coordinate = fv ? "y" : "x";
  return Math.max(0, Math.min(Math.max(first.start[coordinate], first.end[coordinate]), Math.max(second.start[coordinate], second.end[coordinate])) - Math.max(Math.min(first.start[coordinate], first.end[coordinate]), Math.min(second.start[coordinate], second.end[coordinate])));
}
function readVertices(flow) {
  if (!Array.isArray(flow.vertices) || flow.vertices.some(function(p) {
    return !p || Object.keys(p).length !== 2 || !Number.isFinite(p.x) || !Number.isFinite(p.y);
  }))
    return void 0;
  return flow.vertices;
}
function routeCompleteDataReportGraph(resource8, existingResource) {
  const nodes2 = /* @__PURE__ */ new Map();
  for (const node2 of resource8.childshapes.filter(function(s) {
    return s.stencil.id !== "SequenceFlow";
  })) {
    const { x, y } = node2.position;
    nodes2.set(node2.id, { x, y, right: x + 230, bottom: y + 66, center: { x: x + 115, y: y + 33 } });
  }
  const boxes = [...nodes2.values()], flows = resource8.childshapes.filter(function(s) {
    return s.stencil.id === "SequenceFlow";
  });
  const outgoing = /* @__PURE__ */ new Map(), incoming = /* @__PURE__ */ new Map();
  for (const flow of flows) {
    outgoing.set(flow.source.id, (outgoing.get(flow.source.id) ?? 0) + 1);
    incoming.set(flow.target.id, (incoming.get(flow.target.id) ?? 0) + 1);
  }
  const fanOut = function(id10) {
    return outgoing.get(id10);
  }, fanIn = function(id10) {
    return incoming.get(id10);
  };
  const existing = new Map(existingResource?.childshapes.filter(function(s) {
    return s.stencil.id === "SequenceFlow";
  }).map(function(s) {
    return [s.id, s];
  }) ?? []);
  const occupied = [], pending = [];
  for (const flow of flows) {
    const old = existing.get(flow.id), source2 = nodes2.get(flow.source.id), target6 = nodes2.get(flow.target.id);
    const vertices = old && old.source.id === flow.source.id && old.target.id === flow.target.id ? readVertices(old) : void 0;
    const segments = vertices?.length ? safe(source2, target6, vertices, boxes) : void 0;
    if (segments) {
      flow.vertices = structuredClone(vertices);
      occupied.push(...segments);
    } else
      pending.push(flow);
  }
  for (const flow of [...pending]) {
    const segments = native(nodes2.get(flow.source.id), nodes2.get(flow.target.id), fanOut(flow.source.id), fanIn(flow.target.id), boxes);
    if (segments) {
      flow.vertices = [];
      occupied.push(...segments);
      pending.splice(pending.indexOf(flow), 1);
    }
  }
  const rows5 = [...new Set(boxes.flatMap(function(b) {
    return [b.y - 36, b.bottom + 36];
  }))].sort(function(a, b) {
    return a - b;
  }), columns = [...new Set(boxes.flatMap(function(b) {
    return [b.x - 36, b.right + 36];
  }))].sort(function(a, b) {
    return a - b;
  });
  for (const flow of pending.sort(function(a, b) {
    return Math.abs(nodes2.get(a.target.id).x - nodes2.get(a.source.id).x) - Math.abs(nodes2.get(b.target.id).x - nodes2.get(b.source.id).x);
  })) {
    const source2 = nodes2.get(flow.source.id), target6 = nodes2.get(flow.target.id);
    const verticalFirst = fanOut(flow.source.id) > 1 && source2.center.y !== target6.center.y, horizontalFirst = !verticalFirst && fanIn(flow.target.id) > 1 && source2.center.y !== target6.center.y;
    let selected, bestDirection = Infinity, bestCost = Infinity;
    for (const points of candidates(source2, target6, rows5, columns)) {
      const vertices = normalize2(points), segments = safe(source2, target6, vertices, boxes);
      if (!segments)
        continue;
      const direction = verticalFirst && !vertical(segments[0]) || horizontalFirst && vertical(segments[0]) ? 1 : 0;
      const cost = segments.reduce(function(n, s) {
        return n + length(s);
      }, 0) + vertices.length * 20 + segments.reduce(function(n, s) {
        return n + occupied.reduce(function(n2, o) {
          return n2 + conflict(s, o);
        }, 0);
      }, 0) * 1e4;
      if (direction > bestDirection || direction === bestDirection && cost >= bestCost)
        continue;
      bestDirection = direction;
      bestCost = cost;
      selected = { vertices, segments };
    }
    if (!selected)
      throw new DataReportValidationError("Sequence Flow '".concat(flow.id, "' cannot be routed without crossing a component. Check component positions."));
    flow.vertices = selected.vertices;
    occupied.push(...selected.segments);
  }
}

// dist/core/domains/data-report/layout.js
var fail5 = function(message) {
  throw new DataReportValidationError(message);
};
var object10 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var ordinal2 = function(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
};
function text8(value, property2, owner) {
  if (!object10(value) || typeof value[property2] !== "string" || !value[property2].trim())
    return fail5("Data Report ".concat(owner, " must contain non-empty ").concat(property2, "."));
  return value[property2];
}
function read(root) {
  if (!Array.isArray(root.childshapes))
    fail5("Data Report Resource childshapes must be an array.");
  const nodes2 = [], flows = [], ids = /* @__PURE__ */ new Set();
  for (const [index2, shape2] of root.childshapes.entries()) {
    if (!object10(shape2))
      fail5("Data Report childshape at index ".concat(index2, " must be an object."));
    const id10 = text8(shape2, "id", "childshape at index ".concat(index2));
    if (ids.has(id10))
      fail5("Data Report shape ID '".concat(id10, "' is duplicated."));
    ids.add(id10);
    if (!object10(shape2.stencil))
      fail5("Data Report shape '".concat(id10, "' must contain stencil."));
    const type2 = text8(shape2.stencil, "id", "shape '".concat(id10, "' stencil"));
    if (type2 === "SequenceFlow") {
      for (const property2 of ["source", "target"])
        if (!object10(shape2[property2]))
          fail5("Sequence Flow '".concat(id10, "' must contain ").concat(property2, "."));
      flows.push({ id: id10, source: text8(shape2.source, "id", "Sequence Flow '".concat(id10, "' source")), target: text8(shape2.target, "id", "Sequence Flow '".concat(id10, "' target")) });
    } else
      nodes2.push({ id: id10, type: type2, index: index2, shape: shape2 });
  }
  if (!nodes2.length)
    fail5("Data Report graph must contain nodes.");
  const byId = new Map(nodes2.map(function(n) {
    return [n.id, n];
  }));
  for (const flow of flows) {
    if (!byId.has(flow.source))
      fail5("Sequence Flow '".concat(flow.id, "' source '").concat(flow.source, "' is not a node."));
    if (!byId.has(flow.target))
      fail5("Sequence Flow '".concat(flow.id, "' target '").concat(flow.target, "' is not a node."));
    if (flow.source === flow.target)
      fail5("Sequence Flow '".concat(flow.id, "' cannot connect a node to itself."));
  }
  const outputs = nodes2.filter(function(n) {
    return n.type === "output";
  });
  if (outputs.length !== 1)
    fail5("Data Report graph must contain exactly one output node.");
  return { nodes: nodes2, flows, byId, output: outputs[0] };
}
function layout(graph) {
  const incoming = new Map(graph.nodes.map(function(n) {
    return [n.id, []];
  })), outgoing = new Map(graph.nodes.map(function(n) {
    return [n.id, []];
  }));
  for (const flow of graph.flows) {
    incoming.get(flow.target).push(flow.source);
    outgoing.get(flow.source).push(flow.target);
  }
  const ancestors = /* @__PURE__ */ new Set(), pending = [graph.output.id];
  while (pending.length) {
    const id10 = pending.pop();
    if (ancestors.has(id10))
      continue;
    ancestors.add(id10);
    pending.push(...incoming.get(id10));
  }
  const detached2 = graph.nodes.filter(function(n) {
    return !ancestors.has(n.id);
  }).map(function(n) {
    return n.id;
  });
  if (detached2.length)
    fail5("Every Data Report node must contribute to Data output. Disconnected: " + detached2.join(", "));
  const remaining = new Map([...incoming].map(function([id10, values3]) {
    return [id10, values3.length];
  })), ready = graph.nodes.filter(function(n) {
    return remaining.get(n.id) === 0;
  }).map(function(n) {
    return n.id;
  }), topological = [];
  const compare = function(a, b) {
    return graph.byId.get(a).index - graph.byId.get(b).index || ordinal2(a, b);
  };
  while (ready.length) {
    ready.sort(compare);
    const id10 = ready.shift();
    topological.push(id10);
    for (const target6 of [...outgoing.get(id10)].sort(compare)) {
      remaining.set(target6, remaining.get(target6) - 1);
      if (remaining.get(target6) === 0)
        ready.push(target6);
    }
  }
  if (topological.length !== graph.nodes.length)
    fail5("Data Report graph must be acyclic.");
  const distance = /* @__PURE__ */ new Map([[graph.output.id, 0]]);
  for (const id10 of [...topological].reverse()) {
    if (id10 === graph.output.id)
      continue;
    const values3 = outgoing.get(id10).filter(function(target6) {
      return distance.has(target6);
    }).map(function(target6) {
      return distance.get(target6) + 1;
    });
    if (values3.length)
      distance.set(id10, Math.max(...values3));
  }
  const maxDistance = Math.max(...distance.values()), rank = new Map([...distance].map(function([id10, value]) {
    return [id10, maxDistance - value];
  })), layers = /* @__PURE__ */ new Map();
  for (const node2 of graph.nodes) {
    const index2 = rank.get(node2.id);
    layers.set(index2, [...layers.get(index2) ?? [], node2]);
  }
  const reorder = function(neighbors, forward) {
    const indexes = [...layers.keys()].sort(function(a, b) {
      return forward ? a - b : b - a;
    }), order = new Map([...layers.values()].flatMap(function(layer) {
      return layer.map(function(node2, i) {
        return [node2.id, i];
      });
    }));
    for (const index2 of indexes) {
      const score = function(node2) {
        const values3 = neighbors.get(node2.id).filter(function(id10) {
          return rank.get(id10) !== index2;
        }).map(function(id10) {
          return order.get(id10);
        });
        return values3.length ? values3.reduce(function(a, b) {
          return a + b;
        }, 0) / values3.length : order.get(node2.id);
      };
      layers.get(index2).sort(function(a, b) {
        return score(a) - score(b) || order.get(a.id) - order.get(b.id) || ordinal2(a.id, b.id);
      });
      layers.get(index2).forEach(function(node2, i) {
        return order.set(node2.id, i);
      });
    }
  };
  for (let sweep = 0; sweep < 2; sweep++) {
    reorder(incoming, true);
    reorder(outgoing, false);
  }
  const maximumSize = Math.max(...[...layers.values()].map(function(v) {
    return v.length;
  })), positions = /* @__PURE__ */ new Map();
  for (const [index2, layer] of [...layers].sort(function([a], [b]) {
    return a - b;
  })) {
    const startY = 100 + (maximumSize - layer.length) * 90;
    layer.forEach(function(node2, i) {
      return positions.set(node2.id, { x: 100 + index2 * 350, y: startY + i * 180 });
    });
    if (layer.length <= 1)
      continue;
    const centerY = 100 + (maximumSize - 1) * 90;
    const rows5 = layer.map(function(node2) {
      return incoming.get(node2.id).filter(function(source2) {
        return rank.get(source2) === index2 - 1;
      }).map(function(source2) {
        return positions.get(source2).y;
      }).sort(function(a, b) {
        return Math.abs(a - positions.get(node2.id).y) - Math.abs(b - positions.get(node2.id).y) || Math.abs(a - centerY) - Math.abs(b - centerY) || a - b;
      })[0] ?? positions.get(node2.id).y;
    });
    if (rows5.some(function(row, i) {
      return i > 0 && row - rows5[i - 1] < 180;
    }))
      continue;
    layer.forEach(function(node2, i) {
      return positions.set(node2.id, { ...positions.get(node2.id), y: rows5[i] });
    });
  }
  return positions;
}
function sameTopology(current, existing) {
  if (current.nodes.length !== existing.nodes.length || current.flows.length !== existing.flows.length || current.nodes.some(function(n) {
    return existing.byId.get(n.id)?.type !== n.type;
  }))
    return false;
  const keys = function(graph) {
    return graph.flows.map(function(f) {
      return f.source + "\0" + f.target;
    }).sort(ordinal2);
  };
  const existingKeys = keys(existing);
  return keys(current).every(function(key2, i) {
    return key2 === existingKeys[i];
  });
}
function layoutCompleteDataReportGraph(input2, existingResource) {
  if (!object10(input2))
    fail5("Data Report Resource must be an object. (Parameter 'resource')");
  const resource8 = structuredClone(input2);
  resource8.lineType ??= "rounded";
  const graph = read(resource8);
  for (const node2 of graph.nodes.filter(function(n) {
    return n.type === "input";
  }))
    if (Array.isArray(node2.shape.properties?.fields)) {
      for (const field3 of node2.shape.properties.fields)
        if (object10(field3) && typeof field3.id === "string" && field3.id.trim())
          field3.source = node2.id + "#" + field3.id;
    }
  let positions, preservedRoot, preserve = false;
  if (existingResource?.trim()) {
    let parsed;
    try {
      parsed = JSON.parse(existingResource);
    } catch (error2) {
      if (!(error2 instanceof SyntaxError))
        throw error2;
    }
    if (object10(parsed)) {
      const existing = read(parsed);
      preserve = sameTopology(graph, existing);
      if (preserve) {
        positions = new Map(existing.nodes.filter(function(n) {
          return n.shape.position && Number.isFinite(n.shape.position.x) && Number.isFinite(n.shape.position.y);
        }).map(function(n) {
          return [n.id, n.shape.position];
        }));
        if (positions.size === graph.nodes.length)
          preservedRoot = parsed;
      }
    }
  }
  const generated = layout(graph);
  for (const node2 of graph.nodes)
    node2.shape.position = structuredClone(positions?.get(node2.id) ?? generated.get(node2.id));
  routeCompleteDataReportGraph(resource8, preservedRoot);
  return { resource: resource8, preservedExistingPositions: preserve && positions?.size === graph.nodes.length };
}

// dist/core/data-list-metadata-json.js
var string5 = { kind: "string" };
var boolean = { kind: "boolean" };
var int32 = { kind: "int32" };
var element = { kind: "json-element" };
var nullableElement = { kind: "json-element", nullable: true };
var object11 = function(name, members2) {
  return { kind: "object", name: "Akmii.AIBuilder.Engine.HostServices." + name, constructorParameters: true, members: members2 };
};
var member2 = function(name, type2) {
  return { name, type: type2 };
};
var array2 = function(element14) {
  return { kind: "array", element: element14 };
};
var field2 = object11("DataListFieldMetadata", [
  member2("FieldID", string5),
  member2("FieldName", string5),
  member2("InternalName", string5),
  member2("Type", string5),
  member2("DisplayName", string5),
  member2("IsUnique", boolean),
  member2("IsSystem", boolean),
  member2("ReadOnly", boolean),
  { ...member2("Rules", element), defaultValue: new NativeJsonElement("{}") },
  { ...member2("DefaultValue", nullableElement), ignore: "null", constructorParameter: false }
]);
var view = object11("DataListViewIndexEntry", [
  member2("LayoutId", string5),
  member2("Title", string5),
  member2("IsDefault", boolean),
  member2("Url", string5),
  { ...member2("Type", int32), constructorParameter: false }
]);
var form = object11("DataListFormIndexEntry", [
  member2("LayoutId", string5),
  member2("Title", string5)
]);
var notification = object11("DataListNotificationIndexEntry", [
  member2("NotificationId", string5),
  member2("Title", string5),
  member2("MappingId", string5),
  { ...member2("Type", int32), constructorParameter: false },
  { ...member2("SendType", int32), constructorParameter: false },
  { ...member2("Status", int32), constructorParameter: false }
]);
var workflow2 = object11("DataListWorkflowIndexEntry", [
  member2("MappingId", string5),
  member2("WorkflowId", string5),
  member2("WorkflowKey", string5),
  member2("Title", string5)
]);
var publicForm = object11("DataListPublicFormIndexEntry", [
  member2("PublicFormId", string5),
  member2("Name", string5)
]);
var index = object11("DataListObjectIndex", [
  member2("Views", array2(view)),
  member2("Forms", array2(form)),
  member2("Notifications", array2(notification)),
  member2("Workflows", array2(workflow2)),
  member2("PublicForms", array2(publicForm))
]);
var metadata = object11("DataListMetadata", [
  member2("AppId", int32),
  member2("ListSetId", string5),
  member2("ListId", string5),
  member2("Title", string5),
  member2("Type", int32),
  member2("TypeName", string5),
  member2("ReadOnly", boolean),
  member2("Fields", array2(field2)),
  { ...member2("ObjectIndex", index), ignore: "null", constructorParameter: false },
  { ...member2("LayoutView", nullableElement), constructorParameter: false },
  { ...member2("IsVerRecord", boolean), constructorParameter: false }
]);
var nativeDataListMetadataJsonTypes = { DataListMetadata: metadata, DataListFieldMetadata: field2, DataListObjectIndex: index, DataListViewIndexEntry: view, DataListFormIndexEntry: form, DataListNotificationIndexEntry: notification, DataListWorkflowIndexEntry: workflow2, DataListPublicFormIndexEntry: publicForm };
var emptyFieldRules = new NativeJsonElement("{}");
function normalizeNativeDataListFieldRules(rules2) {
  return rules2.valueKind === "Undefined" || rules2.valueKind === "Null" ? emptyFieldRules : rules2;
}
function normalizeFieldRules(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || value instanceof NativeJsonElement || value instanceof NativeJsonDateTimeOffsetValue || value instanceof NativeJsonDecimalValue || value instanceof Map)
    return value;
  if (!(value.Rules instanceof NativeJsonElement))
    return value;
  let rules2 = normalizeNativeDataListFieldRules(value.Rules);
  return Object.defineProperty({ ...value }, "Rules", {
    enumerable: true,
    get: function() {
      return rules2;
    },
    set: function(next) {
      rules2 = normalizeNativeDataListFieldRules(next);
    }
  });
}
function normalizeRules2(value, type2) {
  if (type2 === "DataListFieldMetadata")
    return normalizeFieldRules(value);
  if (type2 !== "DataListMetadata" || !value || typeof value !== "object" || Array.isArray(value) || value instanceof NativeJsonElement || value instanceof NativeJsonDateTimeOffsetValue || value instanceof NativeJsonDecimalValue || value instanceof Map)
    return value;
  return Array.isArray(value.Fields) ? { ...value, Fields: value.Fields.map(normalizeFieldRules) } : value;
}
function deserializeNativeDataListJson(text36, type2, options = "context") {
  return normalizeRules2(deserializeNativeJson(text36, nativeDataListMetadataJsonTypes[type2], options), type2);
}

// dist/core/domains/list/native-field-definition.js
var nativeDataListFieldDefinitionJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Context.DataListFieldDefinition",
  extensionData: "AdditionalProperties",
  members: [
    { name: "Type", type: { kind: "string" }, required: true },
    { name: "DisplayName", type: { kind: "string" }, required: true },
    { name: "FieldId", jsonName: "FieldID", type: { kind: "string" }, required: true },
    { name: "FieldName", type: { kind: "string" }, required: true },
    { name: "FieldType", type: { kind: "string" }, required: true },
    { name: "FieldIndex", type: { kind: "int32" } },
    { name: "InternalName", type: { kind: "string" }, required: true },
    { name: "IsFilter", type: { kind: "boolean" } },
    { name: "IsSystem", type: { kind: "boolean" } },
    { name: "IsUnique", type: { kind: "boolean" } },
    { name: "Status", type: { kind: "int32" } },
    { name: "Rules", type: { kind: "json-element" }, defaultValue: new NativeJsonElement("{}") },
    { name: "DefaultValue", type: { kind: "json-element", nullable: true }, ignore: "null" }
  ]
};

// dist/core/domains/list/native-info-definition.js
var nativeDataListInfoDefinitionJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Context.DataListInfoDefinition",
  constructorParameters: false,
  extensionData: "AdditionalProperties",
  members: [
    { name: "IsBreakInherit", type: { kind: "boolean", nullable: true }, ignore: "null" },
    { name: "ListId", jsonName: "ListID", type: { kind: "string" }, required: true },
    { name: "Title", type: { kind: "string" }, required: true },
    { name: "Description", type: { kind: "string" }, defaultValue: "" },
    { name: "Status", type: { kind: "int32" }, defaultValue: 1 },
    { name: "Flags", type: { kind: "int32" }, defaultValue: 1 },
    { name: "Type", type: { kind: "int32" }, defaultValue: 1 },
    { name: "LayoutView", type: { kind: "json-element" }, ignore: "default" },
    { name: "IsVerRecord", type: { kind: "boolean" } },
    { name: "HasComment", type: { kind: "boolean" } },
    { name: "IsItemPerm", type: { kind: "boolean" }, defaultValue: true }
  ]
};

// dist/core/domains/list/native-context-frame.js
var string6 = { kind: "string" };
var int322 = { kind: "int32" };
var array3 = function(element14) {
  return { kind: "array", element: element14 };
};
var object12 = function(name, members2, constructorParameters = false) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.Context." + name,
    members: members2,
    constructorParameters
  };
};
var form2 = object12("AIDataListFormContextReference", [
  { name: "LayoutId", jsonName: "layoutId", type: string6 },
  { name: "Title", jsonName: "title", type: string6 }
], true);
var view2 = { ...form2, name: "Akmii.AIBuilder.Engine.Context.AIDataListViewContextReference" };
var publicForm2 = object12("AIDataListPublicFormContextReference", [
  { name: "Id", jsonName: "id", type: string6 },
  { name: "Name", jsonName: "name", type: string6 }
], true);
var notification2 = object12("AIDataListNotificationContextReference", [
  { name: "Id", jsonName: "id", type: string6 },
  { name: "Title", jsonName: "title", type: string6 },
  { name: "Type", jsonName: "type", type: int322 },
  { name: "Status", jsonName: "status", type: int322 }
], true);
var workflow3 = object12("AIDataListWorkflowContextReference", [
  { name: "Id", jsonName: "id", type: string6, ignore: "null" },
  { name: "Key", jsonName: "key", type: string6 },
  { name: "Name", jsonName: "name", type: string6 },
  { name: "Triggers", jsonName: "triggers", type: array3(notification2) },
  { name: "MappingIds", jsonName: "mappingIds", type: array3(string6), defaultValue: [], constructorParameter: false }
], true);
var frame = object12("AIListAgentContextFrame", [
  { name: "ListInfo", jsonName: "listInfo", type: nativeDataListInfoDefinitionJsonType, required: true },
  { name: "Fields", jsonName: "fields", type: array3(nativeDataListFieldDefinitionJsonType), defaultValue: [] },
  { name: "Forms", jsonName: "forms", type: array3(form2), defaultValue: [] },
  { name: "Views", jsonName: "views", type: array3(view2), defaultValue: [] },
  { name: "PublicForms", jsonName: "publicForms", type: array3(publicForm2), defaultValue: [] },
  { name: "Notifications", jsonName: "notifications", type: array3(notification2), defaultValue: [] },
  { name: "Workflows", jsonName: "workflows", type: array3(workflow3), defaultValue: [] }
]);

// dist/core/domains/list/native-definition-projection.js
function nativeListObject(value) {
  if (value == null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  return value;
}
function nativeListEnumerable(source2) {
  if (source2 == null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
  return source2;
}
function mapNativeListSequence(source2, select) {
  const values3 = nativeListEnumerable(source2);
  return (function* () {
    for (const value of values3)
      yield select(value);
  })();
}
function anyNativeListSequence(source2, predicate) {
  const values3 = nativeListEnumerable(source2);
  if (predicate == null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'predicate')", null, "predicate");
  for (const value of values3)
    if (predicate(value))
      return true;
  return false;
}
function allNativeListSequence(source2, predicate) {
  const values3 = nativeListEnumerable(source2);
  if (predicate == null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'predicate')", null, "predicate");
  for (const value of values3)
    if (!predicate(value))
      return false;
  return true;
}
function filterSequence(source2, predicate) {
  const values3 = nativeListEnumerable(source2);
  return (function* () {
    for (const value of values3)
      if (predicate(value))
        yield value;
  })();
}
function distinctNativeListSequence(first, second, key2) {
  const tail = nativeListEnumerable(second), seen = /* @__PURE__ */ new Set(), result2 = [];
  for (const sequence2 of [first, tail])
    for (const value of sequence2) {
      const identity2 = key2(value);
      if (!seen.has(identity2)) {
        seen.add(identity2);
        result2.push(value);
      }
    }
  return result2;
}
function lookup(source2, key2) {
  const result2 = /* @__PURE__ */ new Map();
  for (const item3 of nativeListEnumerable(source2)) {
    const identity2 = key2(item3), values3 = result2.get(identity2);
    if (values3)
      values3.push(item3);
    else
      result2.set(identity2, [item3]);
  }
  return result2;
}
function createNativeDataListNotificationReference(value) {
  const notification3 = nativeListObject(value);
  return { Id: notification3.ID.toString(), Title: notification3.Title, Type: notification3.Type, Status: notification3.Status };
}
function nativeListAgentFrameFromDefinition(definition) {
  if (definition == null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'definition')", null, "definition");
  const notificationsByCategory = lookup(definition.Notifications, function(value) {
    return nativeListObject(value).CategoryID;
  });
  const mappingsByKey = lookup(definition.ListFlowMappings, function(value) {
    return nativeListObject(value).DefKey;
  });
  let frame2 = {
    ListInfo: definition.ListInfo,
    Fields: definition.Fields,
    Notifications: [...mapNativeListSequence(filterSequence(definition.Notifications, function(value) {
      const category4 = nativeListObject(value).CategoryID;
      return category4 === null || category4 === 0n;
    }), createNativeDataListNotificationReference)],
    Workflows: [...mapNativeListSequence(definition.Workflows, function(value) {
      const workflow4 = nativeListObject(value), mappings = mappingsByKey.get(workflow4.Key) ?? [];
      const triggers = (function* () {
        for (const mapping2 of mappings)
          yield* notificationsByCategory.get(nativeListObject(mapping2).ID) ?? [];
      })();
      return {
        Id: workflow4.Id,
        Key: workflow4.Key,
        Name: workflow4.Name,
        Triggers: [...mapNativeListSequence(triggers, createNativeDataListNotificationReference)],
        MappingIds: mappings.map(function(mapping2) {
          return nativeListObject(mapping2).ID.toString();
        })
      };
    })],
    Forms: [...mapNativeListSequence(definition.Forms, function(value) {
      const form3 = nativeListObject(value);
      return { LayoutId: form3.LayoutId, Title: form3.Title };
    })],
    Views: [...mapNativeListSequence(definition.Layouts, function(value) {
      const view3 = nativeListObject(value);
      return { LayoutId: view3.LayoutId, Title: view3.Title };
    })],
    PublicForms: [...mapNativeListSequence(definition.PublicForms, function(value) {
      const form3 = nativeListObject(value);
      return { Id: form3.ID.toString(), Name: form3.Name };
    })]
  };
  const raw3 = nativeListObject(definition.AdditionalProperties).get("objectIndex");
  const index2 = raw3 === void 0 ? null : deserializeNativeDataListJson(raw3.getRawText(), "DataListObjectIndex", "context");
  if (index2 !== null)
    frame2 = {
      ...frame2,
      Forms: distinctNativeListSequence(nativeListEnumerable(frame2.Forms), mapNativeListSequence(index2.Forms, function(value) {
        const item3 = nativeListObject(value);
        return { LayoutId: item3.LayoutId, Title: item3.Title };
      }), function(value) {
        return nativeListObject(value).LayoutId;
      }),
      Views: distinctNativeListSequence(nativeListEnumerable(frame2.Views), mapNativeListSequence(index2.Views, function(value) {
        const item3 = nativeListObject(value);
        return { LayoutId: item3.LayoutId, Title: item3.Title };
      }), function(value) {
        return nativeListObject(value).LayoutId;
      }),
      PublicForms: distinctNativeListSequence(nativeListEnumerable(frame2.PublicForms), mapNativeListSequence(index2.PublicForms, function(value) {
        const item3 = nativeListObject(value);
        return { Id: item3.PublicFormId, Name: item3.Name };
      }), function(value) {
        return nativeListObject(value).Id;
      }),
      Workflows: distinctNativeListSequence(nativeListEnumerable(frame2.Workflows), mapNativeListSequence(index2.Workflows, function(value) {
        const item3 = nativeListObject(value);
        return { Id: item3.WorkflowId, Key: item3.WorkflowKey ?? "", Name: item3.Title, Triggers: [], MappingIds: [item3.MappingId] };
      }), function(value) {
        return nativeListObject(value).Key;
      })
    };
  return frame2;
}
function concatNativeListSequence(first, second) {
  if (first === null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'first')", null, "first");
  if (second === null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'second')", null, "second");
  return (function* () {
    yield* first;
    yield* second;
  })();
}

// dist/core/domains/report/native-data-report-definition-support.js
var nativeDataReportSetDefinitionInputSchema = '{\n  "type":"object","additionalProperties":false,\n  "required":["name","description","schedule","resource"],\n  "properties":{\n    "name":{"type":"string","minLength":1,"pattern":"\\\\S"},\n    "description":{"type":"string"},\n    "schedule":{\n      "description":"All refresh settings, including notify, belong inside this object. Example: {\\"times\\":[\\"9:00AM\\"],\\"frequency\\":{\\"type\\":1,\\"value\\":[]},\\"notify\\":{\\"admin\\":true,\\"others\\":[]}}. Never put notify beside schedule.",\n      "type":"object","additionalProperties":false,\n      "required":["times","frequency","notify"],\n      "properties":{\n        "refresh":{"type":"boolean","description":"Automatic refresh switch; false retains the configured times and frequency. Omission preserves the legacy enabled default."},\n        "timeZone":{"type":"string","minLength":1,"pattern":"\\\\S","description":"Explicit refresh timezone Windows or IANA ID. Omit to retain the existing timezone or default to the merchant timezone on creation."},\n        "times":{\n          "type":"array","minItems":1,"uniqueItems":true,\n          "items":{"type":"string","pattern":"^(?:0?[1-9]|1[0-2]):[0-5][0-9](?:AM|PM)$"}\n        },\n        "frequency":{\n          "type":"object","additionalProperties":false,\n          "required":["type","value"],\n          "properties":{\n            "type":{"type":"integer","enum":[1,2]},\n            "value":{\n              "type":"array","uniqueItems":true,\n              "items":{"type":"string","enum":["0","1","2","3","4","5","6"]}\n            }\n          },\n          "allOf":[\n            {"if":{"properties":{"type":{"const":1}},"required":["type"]},"then":{"properties":{"value":{"maxItems":0}}}},\n            {"if":{"properties":{"type":{"const":2}},"required":["type"]},"then":{"properties":{"value":{"minItems":1}}}}\n          ]\n        },\n        "notify":{\n          "type":"object","additionalProperties":false,\n          "required":["admin","others"],\n          "properties":{\n            "admin":{"type":"boolean"},\n            "others":{\n              "type":"array","uniqueItems":true,\n              "items":{"type":"string","pattern":"^[0-9]+$"}\n            }\n          }\n        }\n      }\n    },\n    "resource":{"type":"object","description":"Complete logical Data Report Resource with exactly childshapes and lineType=rounded. Omit node position, SequenceFlow vertices and Data Source field source: the Tool deterministically derives persisted coordinates, obstacle-aware connector bends and Data Source self-lineage. Never pass generic nodes, edges, or flows properties. Pass an object, not a JSON string."}\n  }\n}';

// dist/core/domains/data-report/schedule.js
var object13 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var nonempty6 = function(value) {
  return typeof value === "string" && value.trim() ? value.trim() : void 0;
};
var DATA_REPORT_TIMEZONE_RESOURCE = ["timezone/timezone.json", "Timezone"];
function timeZoneQuery(configured) {
  let value = configured, direct2;
  if (typeof configured === "string") {
    direct2 = configured.trim();
    if (direct2?.startsWith("{")) {
      try {
        value = JSON.parse(direct2);
        direct2 = void 0;
      } catch (error2) {
        return "The schedule timeZone contains invalid JSON: " + error2.message;
      }
    }
  }
  let backend, frontend;
  if (object13(value)) {
    backend = nonempty6(value.be);
    frontend = nonempty6(value.fe);
  } else if (typeof value !== "string")
    return "The schedule timeZone must be a timezone string or a merchant-context object containing be/fe identifiers.";
  if (!backend && !frontend && !direct2)
    return "The schedule timeZone must contain a non-empty timezone identifier.";
  return { ...backend ? { backend } : {}, ...frontend ? { frontend } : {}, ...direct2 ? { direct: direct2 } : {} };
}
function scheduleInput(input2, runContext, inputSchema, preservedTimeZone) {
  const validation2 = compileJsonSchema(inputSchema).evaluate(input2);
  if (!validation2.valid)
    return { valid: false, error: "Invalid schedule: times, frequency and notify must be inside schedule; notify must contain admin (Boolean) and others (user ID array), not be a top-level argument. " + [...new Set(validation2.issues.map(function(issue3) {
      return "schedule".concat(issue3.path, ": ").concat(issue3.message);
    }))].slice(0, 10).join("; ") };
  const schedule = input2;
  const configured = schedule.timeZone ?? preservedTimeZone ?? runContext.timeZone;
  if (configured === void 0)
    return { valid: false, error: "The Engine run context must provide the merchant timeZone for a Data Report schedule." };
  const query = timeZoneQuery(configured);
  return typeof query === "string" ? { valid: false, error: query } : { valid: true, schedule, query };
}
function convertSchedule(schedule, zone) {
  if (!zone.valid)
    return zone;
  if (!zone.persistedTimeZone.trim() || !Number.isInteger(zone.baseUtcOffsetSeconds))
    throw new Error("The timezone resolver returned invalid canonical facts.");
  const normalizedTimes = schedule.times.map(function(value) {
    const match = /^(0?[1-9]|1[0-2]):([0-5][0-9])(AM|PM)$/.exec(value);
    if (!match)
      throw new Error("Refresh time '".concat(value, "' must use h:mmAM/PM format."));
    return Number(match[1]) + ":" + match[2] + match[3];
  });
  const scheduleTimes = normalizedTimes.map(function(value) {
    const match = /^(\d+):(\d+)(AM|PM)$/.exec(value);
    const local = (Number(match[1]) % 12 + (match[3] === "PM" ? 12 : 0)) * 3600 + Number(match[2]) * 60;
    const utc = ((local - zone.baseUtcOffsetSeconds) % 86400 + 86400) % 86400;
    return [Math.floor(utc / 3600), Math.floor(utc / 60) % 60, utc % 60].map(function(v) {
      return String(v).padStart(2, "0");
    }).join(":");
  });
  return { valid: true, schedules: {
    Refresh: schedule.refresh ?? true,
    TimeZone: zone.persistedTimeZone,
    Times: normalizedTimes,
    Frequency: { Type: schedule.frequency.type, Value: structuredClone(schedule.frequency.value) },
    Notify: { Admin: schedule.notify.admin, EnableOther: schedule.notify.others.length > 0, Others: structuredClone(schedule.notify.others) }
  }, scheduleTimes };
}
function prepareCatalogDataReportSchedule(input2, merchantTimeZone, resources3) {
  const schema3 = JSON.parse(nativeDataReportSetDefinitionInputSchema).properties.schedule;
  const checked = scheduleInput(input2, merchantTimeZone === void 0 ? {} : { timeZone: merchantTimeZone }, schema3);
  if (!checked.valid)
    return checked;
  const entries2 = JSON.parse(requireFixedResource(resources3, ...DATA_REPORT_TIMEZONE_RESOURCE).content);
  if (!Array.isArray(entries2))
    return { valid: false, error: "Invalid Data Report timezone catalog." };
  const identifiers = [checked.query.backend, checked.query.frontend, checked.query.direct].filter(function(value) {
    return value !== void 0;
  });
  const matches6 = identifiers.map(function(id10) {
    return entries2.filter(function(entry) {
      return object13(entry) && [entry.be, entry.fe].some(function(alias2) {
        return typeof alias2 === "string" && ordinalIgnoreCaseKey(alias2) === ordinalIgnoreCaseKey(id10);
      });
    });
  });
  const zone = matches6[0]?.[0];
  if (!zone || matches6.some(function(rows5) {
    return rows5.length !== 1 || rows5[0] !== zone;
  }) || !nonempty6(zone.be))
    return { valid: false, error: "Data Report timeZone is unknown, ambiguous or inconsistent in the current timezone catalog: " + identifiers.join(", ") };
  const offset = /^\(UTC(?:([+-])(\d{2}):([0-5]\d))?\)/.exec(typeof zone.name === "string" ? zone.name : "");
  if (!offset || Number(offset[2] ?? 0) > 14)
    return { valid: false, error: "Data Report timezone catalog has an invalid UTC offset." };
  const baseUtcOffsetSeconds = (Number(offset[2] ?? 0) * 60 + Number(offset[3] ?? 0)) * 60 * (offset[1] === "-" ? -1 : 1);
  return convertSchedule(checked.schedule, { valid: true, persistedTimeZone: zone.be, baseUtcOffsetSeconds });
}

// dist/core/domains/data-report/graph-save.js
function inactiveReportSchedule() {
  return { Schedules: {
    Refresh: false,
    TimeZone: "UTC",
    Times: ["12:00AM"],
    Frequency: { Type: 1, Value: [] },
    Notify: { Admin: false, EnableOther: false, Others: [] }
  }, ScheduleTimes: ["00:00:00"] };
}
var fieldRulesPath = function(type2) {
  return "schemas/datalist/field/".concat(type2, "/schema.json");
};
function dataReportGraphSaveRequirements(input2) {
  assertJson(input2);
  const shared = ["target", "name", "description", "graph", "sources", "fieldIds"];
  if (Object.hasOwn(input2, "baseline"))
    exact(input2, [...shared, "baseline"], ["schedule", "merchantTimeZone", "views"], "dataReportGraphSaveInput");
  else
    exact(input2, [...shared, "viewId"], ["schedule", "merchantTimeZone", "views"], "dataReportGraphSaveInput");
  requireValue(Array.isArray(input2.graph?.childshapes), "InvalidDataReportGraph", "graph/childshapes");
  const fieldTypes = /* @__PURE__ */ new Set();
  for (const shape2 of input2.graph.childshapes) {
    const node2 = object(shape2, "shape"), stencil3 = object(node2.stencil, "stencil"), properties2 = object(node2.properties, "properties");
    requireValue(typeof stencil3.id === "string", "InvalidDataReportGraph", "stencil/id");
    if (!Array.isArray(properties2.fields))
      continue;
    if (stencil3.id === "input" && properties2.fields.some(function(field3) {
      return object(field3, "field").type === "datepicker";
    })) {
      fieldTypes.add("datepicker");
    }
    if (stencil3.id !== "map")
      continue;
    for (const raw3 of properties2.fields) {
      const field3 = object(raw3, "field");
      if (field3.type !== "calculated")
        continue;
      const { type: type2, attrs } = object(object(field3.rules, "rules").calculated_result, "calculated_result");
      if (!attrs || !Object.keys(object(attrs, "attrs")).length)
        continue;
      const resultType = dataReportControlType({ type: text(type2, "calculated_result/type"), rules: attrs });
      requireValue(/^[a-z][a-z0-9_-]*$/.test(resultType), "InvalidDataReportFieldType", "calculated_result/type");
      fieldTypes.add(resultType);
    }
  }
  return [...DATA_REPORT_RESOURCE_REQUIREMENTS, DATA_REPORT_TIMEZONE_RESOURCE, ...[...fieldTypes].sort().map(function(type2) {
    return [fieldRulesPath(type2), "Schema"];
  })];
}
function claim(occupied, id10, prefix4) {
  if (prefix4)
    requireValue(typeof id10 === "string" && id10.startsWith(prefix4), "DataReportIdentityInvalid", "graph/id");
  const numeric = int64(prefix4 ? id10.slice(2) : id10);
  requireValue(!occupied.has(numeric), "DataReportGraphIdCollision", numeric);
  occupied.add(numeric);
}
function bindGraphSources(resource8, sources2, occupied) {
  const conditionFields2 = /* @__PURE__ */ Object.create(null);
  const dateRules = /* @__PURE__ */ new Map();
  const fieldIds = /* @__PURE__ */ new Set(), authoredFields = /* @__PURE__ */ new Set(), usedSources = /* @__PURE__ */ new Set();
  for (const shape2 of resource8.childshapes) {
    claim(occupied, shape2.id, "s_");
    const { properties: properties2, stencil: stencil3 } = shape2;
    for (const key2 of ["fields", "groups", "metrics", "dimensions"]) {
      const values3 = properties2[key2] ?? [];
      requireValue(Array.isArray(values3), "InvalidDataReportGraph", shape2.id + "/" + key2);
      for (const raw3 of values3) {
        const field3 = object(raw3, "field"), fieldId = text(field3.id, "field/id");
        if (!fieldIds.has(fieldId))
          claim(occupied, fieldId, "f_");
        fieldIds.add(fieldId);
        if (stencil3.id === "input" || field3.type === "calculated" || ["group", "distinct"].includes(stencil3.id)) {
          requireValue(!authoredFields.has(fieldId), "DataReportGraphDuplicateFieldId", fieldId);
          authoredFields.add(fieldId);
        }
      }
    }
    if (stencil3.id === "input") {
      const source2 = sources2.get(text(properties2.listId, "listId"));
      requireValue(source2 && properties2.listSetId === source2.listSetId && properties2.appId === source2.appId, "DataReportGraphSourceMismatch", shape2.id);
      usedSources.add(source2.listId);
      const metadata2 = new Map(source2.fields.map(function(field3) {
        return [field3.FieldName, field3];
      }));
      for (const field3 of properties2.fields ?? []) {
        const original = metadata2.get(text(field3.fieldName, "fieldName"));
        requireValue(original && (dataReportCalculatedSourceType(original)?.controlType ?? original.Type) === field3.type, "DataReportGraphSourceFieldMismatch", shape2.id + "/" + field3.id);
        if (original.Type === "datepicker") {
          const rules2 = object(JSON.parse(original.Rules), "source/field/Rules");
          const format = {};
          for (const key2 of ["date_picker", "showtime", "dateformat", "minuteStep"]) {
            if (Object.hasOwn(rules2, key2))
              format[key2] = rules2[key2];
          }
          dateRules.set(shape2.id + "#" + field3.id, format);
        }
      }
      conditionFields2[shape2.id] = source2.conditionFieldNames ?? [...metadata2.keys()];
    }
  }
  requireValue(usedSources.size === sources2.size, "DataReportGraphUnusedSource", "sources");
  return { conditionFields: conditionFields2, dateRules };
}
function applySourceDateRules(fields2, dateRules) {
  for (const field3 of fields2) {
    const source2 = field3.definition.source;
    const rules2 = typeof source2 === "string" && field3.type === "datepicker" ? dateRules.get(source2) : void 0;
    if (rules2 !== void 0)
      field3.rules = structuredClone(rules2);
  }
}
function prepareDataReportGraphSaveDefinition(input2, resources3) {
  const requirements = dataReportGraphSaveRequirements(input2), fixed2 = requireFixedResources(resources3, requirements);
  requireValue(resources3.length === requirements.length, "DataReportResourceSetMismatch", "resources");
  const { target: target6, baseline } = input2;
  exact(target6, ["applicationId", "listSetId", "reportId"], [], "target");
  for (const id10 of Object.values(target6))
    int64(id10);
  const name = text(input2.name, "name").trim();
  requireValue(typeof input2.description === "string" && Array.isArray(input2.fieldIds) && Array.isArray(input2.sources) && input2.sources.length > 0, "InvalidDataReportGraphSaveInput", "description/fieldIds/sources");
  const sources2 = /* @__PURE__ */ new Map(), occupied = /* @__PURE__ */ new Set([target6.applicationId, target6.listSetId]);
  for (const source2 of input2.sources) {
    validateDataReportGraphSource(source2, target6);
    requireValue(!sources2.has(source2.listId) && source2.appId === input2.sources[0].appId, "DataReportGraphSourceMismatch", "sources");
    sources2.set(source2.listId, source2);
    occupied.add(source2.listId);
    for (const field3 of source2.fields)
      occupied.add(field3.FieldID);
  }
  for (const source2 of baseline?.sources ?? []) {
    validateDataReportGraphSource(source2, target6);
    requireValue(source2.appId === input2.sources[0].appId, "DataReportGraphSourceMismatch", "baseline/sources");
    occupied.add(source2.listId);
    for (const field3 of source2.fields)
      occupied.add(field3.FieldID);
  }
  claim(occupied, target6.reportId);
  const schema3 = compileJsonSchema(JSON.parse(fixed2.get(DATA_REPORT_RESOURCE_REQUIREMENTS[0][0]).content));
  const validated = baseline === void 0 ? void 0 : validateGraphSaveBaseline(baseline, target6, sources2, occupied, resources3, schema3);
  const prior = validated?.definition;
  if (!prior)
    claim(occupied, int64(input2.viewId));
  for (const id10 of input2.fieldIds) {
    requireValue(!validated?.baselineIds.has(id10), "DataReportGraphIdCollision", id10);
    claim(occupied, id10);
  }
  const resource8 = layoutCompleteDataReportGraph(input2.graph, prior?.datareport.Resource).resource;
  const { conditionFields: conditionFields2, dateRules } = bindGraphSources(resource8, sources2, occupied);
  const prepared = prepareCompleteDataReportGraph(resource8, resources3, conditionFields2);
  applySourceDateRules(prepared.graph.outputFields, dateRules);
  validateDataReportSourceSuccessors(prepared.resource);
  for (const { id: id10, stencil: stencil3, properties: properties2 } of prepared.resource.childshapes) {
    if (stencil3.id !== "filter")
      continue;
    try {
      validateNativeFilterLiteralConditions(new NativeJsonElement(JSON.stringify(properties2.conditions)));
    } catch (error2) {
      if (!(error2 instanceof NativeJsonValueError))
        throw error2;
      throw new DataReportValidationError("Data Filter '".concat(id10, "': ").concat(error2.message));
    }
  }
  let next = 0;
  const fields2 = createCompleteDataReportFields(function() {
    const id10 = input2.fieldIds[next++];
    requireValue(id10, "DataReportGraphMissingBackingFieldId", "fieldIds");
    return id10;
  }, prepared.graph.outputFields, prior?.fields);
  requireValue(next === input2.fieldIds.length, "DataReportGraphUnusedBackingFieldId", "fieldIds");
  const preservedRules = /* @__PURE__ */ new Set();
  if (validated) {
    const before = new Map(validated.outputFields.map(function(field3) {
      return [field3.id, canonicalJson(field3.rules)];
    }));
    const after = new Map(prepared.graph.outputFields.map(function(field3) {
      return [field3.id, canonicalJson(field3.rules)];
    }));
    const retained = new Map(fields2.map(function(field3) {
      return [field3.FieldID, field3];
    }));
    for (const original of validated.definition.fields) {
      const field3 = retained.get(original.FieldID);
      requireValue(field3 && field3.FieldName === original.FieldName && field3.FieldIndex === original.FieldIndex && field3.InternalName === original.InternalName && field3.Type === original.Type && field3.FieldType === original.FieldType, "DataReportGraphBackingFieldChangeUnsupported", original.InternalName);
      const sameRules = before.get(original.InternalName) === after.get(original.InternalName);
      Object.assign(field3, { ...original, DisplayName: field3.DisplayName, Rules: sameRules ? original.Rules : field3.Rules });
      if (sameRules)
        preservedRules.add(field3.FieldID);
    }
  }
  validateCompleteDataReportBackingFields(fields2, prepared.graph.outputFields, !prior);
  for (const field3 of fields2) {
    if (preservedRules.has(field3.FieldID))
      continue;
    try {
      validateDataListFieldRules(field3.Type, field3.Rules, resources3);
    } catch (error2) {
      if (!(error2 instanceof FieldRulesError))
        throw error2;
      throw new DataReportValidationError("Backing field '".concat(field3.InternalName, "': ").concat(error2.message));
    }
  }
  const views2 = prior?.views ?? [{
    LayoutID: int64(input2.viewId),
    Type: 0,
    Title: "All Items",
    LayoutView: dataReportOutputLayout(fields2),
    Ext1: { Url: "all-items" },
    IsDefault: true,
    IsItemPerm: false,
    Read: []
  }];
  if (input2.views !== void 0) {
    requireValue(Array.isArray(input2.views), "ReportViewEditRequired", "views");
    for (const edit of input2.views)
      if (!views2.some(function(v) {
        return v.LayoutID === edit.viewId;
      }))
        claim(occupied, int64(edit.viewId));
    configureReportViews(views2, fields2, input2.views, 64);
  }
  validateAllLayouts(views2, 64);
  const settings3 = prior?.datareport ?? inactiveReportSchedule();
  let schedules = settings3.Schedules, scheduleTimes = settings3.ScheduleTimes;
  if (input2.schedule !== void 0) {
    const zone = input2.baseline?.carrier.Model.Schedules === void 0 ? input2.merchantTimeZone : schedules.TimeZone;
    const schedule = prepareCatalogDataReportSchedule(input2.schedule, zone, resources3);
    requireValue(schedule.valid, "DataReportScheduleInvalid", schedule.valid ? "schedule" : schedule.error);
    schedules = schedule.schedules;
    scheduleTimes = schedule.scheduleTimes;
  }
  requireValue(schedules && scheduleTimes, "DataReportScheduleInvalid", "schedule");
  const description = input2.description.trim();
  const list5 = prior ? { ...prior.listInfo, Title: name, Description: description, IsItemPerm: true } : createReportListInfo(target6.reportId, name, description, 64);
  const definition = {
    listInfo: { ...list5, Type: 64, LayoutView: list5.LayoutView },
    fields: fields2,
    views: views2,
    datareport: {
      ...prior?.datareport ?? { ID: target6.reportId, Status: 1, Attr: { isExport: true } },
      Name: name,
      Description: description,
      Schedules: schedules,
      ScheduleTimes: scheduleTimes,
      Resource: canonicalJson(prepared.resource)
    }
  };
  schema3.validate(definition);
  return deepFreeze({ definition, graph: prepared.graph });
}
function validateGraphSaveBaseline(baseline, target6, sources2, occupied, resources3, schema3) {
  exact(baseline, ["target", "proof", "sourceSchemaHashes", "definition", "carrier"], ["sources"], "baseline");
  object(baseline.carrier, "baseline/carrier");
  const baselineTarget = exact(baseline.target, ["applicationId", "listSetId", "reportId"], [], "baseline/target");
  requireValue(baseline.proof === "OfflineFixture" && Object.entries(target6).every(function([key2, value]) {
    return baselineTarget[key2] === value;
  }), "DataReportGraphBaselineTargetMismatch", "baseline/target");
  const baselineSources = /* @__PURE__ */ new Map();
  const priorSources = baseline.sources === void 0 ? sources2 : new Map(baseline.sources.map(function(source2) {
    return [source2.listId, source2];
  }));
  requireValue(baseline.sources === void 0 || baseline.sources.length === priorSources.size, "DataReportGraphSourceMismatch", "baseline/sources");
  for (const [id10, hash] of Object.entries(object(baseline.sourceSchemaHashes, "baseline/sourceSchemaHashes"))) {
    const source2 = priorSources.get(id10), retained = sources2.get(id10);
    requireValue(source2 && hash === source2.schemaHash && (!retained || retained.schemaHash === hash), "DataReportSourceSchemaChanged", id10);
    baselineSources.set(id10, source2);
  }
  requireValue(baseline.sources === void 0 || baseline.sources.length === baselineSources.size, "DataReportGraphUnusedSource", "baseline/sources");
  const prior = structuredClone(baseline.definition);
  schema3.validate(prior.listInfo?.IsItemPerm === false ? { ...prior, listInfo: { ...prior.listInfo, IsItemPerm: true } } : prior);
  requireValue(prior.datareport.ID === target6.reportId && prior.listInfo.ListID === target6.reportId && prior.datareport.Name === prior.listInfo.Title && prior.datareport.Description === prior.listInfo.Description, "DataReportGraphBaselineTargetMismatch", "baseline/definition");
  const physical = /* @__PURE__ */ new Set();
  for (const field3 of prior.fields) {
    requireValue((field3.FieldName === "Title" ? field3.FieldIndex === 0 : field3.FieldIndex > 0 && field3.FieldName === field3.FieldType + field3.FieldIndex) && !physical.has(field3.FieldName), "DataReportGraphBaselineFieldMismatch", field3.FieldName);
    physical.add(field3.FieldName);
    claim(occupied, field3.FieldID);
  }
  for (const view3 of prior.views)
    claim(occupied, view3.LayoutID);
  const graph = JSON.parse(prior.datareport.Resource);
  requireValue(Array.isArray(graph?.childshapes), "InvalidDataReportGraph", "baseline/definition/datareport/Resource");
  const baselineIds = new Set(occupied);
  const { conditionFields: conditionFields2, dateRules } = bindGraphSources(graph, baselineSources, baselineIds);
  const resolved = validateCompleteDataReportGraph(graph, resources3, conditionFields2);
  applySourceDateRules(resolved.outputFields, dateRules);
  validateCompleteDataReportBackingFields(prior.fields, resolved.outputFields, false);
  return { definition: prior, baselineIds, outputFields: resolved.outputFields };
}

// dist/core/domains/workflow/form-copy.js
function visitControls(root, visit) {
  if (Array.isArray(root))
    return root.some(function(child2) {
      return visitControls(child2, visit);
    });
  if (root === null || typeof root !== "object")
    return false;
  const control = object(root, "control");
  return visit(control) || Array.isArray(control.children) && visitControls(control.children, visit);
}
function removeRequestSubmitAction(definition) {
  const bindings = definition.formAction;
  if (bindings === null || typeof bindings !== "object" || Array.isArray(bindings))
    return;
  const formAction = object(bindings, "formAction"), actionId = formAction.onSubmit;
  if (typeof actionId !== "string")
    return;
  delete formAction.onSubmit;
  if (!actionId.trim() || Object.values(formAction).some(function(value) {
    return value === actionId;
  }))
    return;
  const referenced = visitControls(definition.children, function(control) {
    const attrs = control.attrs;
    if (attrs === null || typeof attrs !== "object" || Array.isArray(attrs))
      return false;
    const attributes4 = object(attrs, "attrs");
    return ["control_event_rule", "input_change_action", "control_action"].some(function(key2) {
      return attributes4[key2] === actionId;
    });
  });
  if (referenced || !Array.isArray(definition.actions))
    return;
  for (let index2 = definition.actions.length - 1; index2 >= 0; index2--) {
    const action2 = definition.actions[index2];
    if (action2 === null || typeof action2 !== "object" || Array.isArray(action2))
      continue;
    const id10 = object(action2, "action").id;
    requireValue(id10 === void 0 || id10 === null || typeof id10 === "string", "InvalidWorkflowActionId", "actions/id");
    if (id10 === actionId)
      definition.actions.splice(index2, 1);
  }
}
function copyWorkflowForm(source2, formName, formType, newFormId, isRequestForm = source2.type === 1) {
  assertJson(source2);
  requireValue(formType === 2 || formType === 5, "workflow_form_type_not_supported", "formType");
  requireValue(typeof formName === "string" && !!formName.trim(), "InvalidString", "formName");
  requireValue(typeof newFormId === "string" && !!newFormId.trim(), "InvalidString", "newFormId");
  const copied = structuredClone(source2);
  copied.id = newFormId;
  copied.type = formType;
  copied.title = formName;
  const definition = object(copied.formdef, "formdef");
  definition.title = formName;
  definition.pagetype = formType;
  if (isRequestForm) {
    removeRequestSubmitAction(definition);
    visitControls(definition.children, function(control) {
      control.readonly = true;
      return false;
    });
  }
  return copied;
}

// dist/core/domains/list/row-color.js
function allowed(field3) {
  const r = field3.Rules && typeof field3.Rules === "object" && !Array.isArray(field3.Rules) ? field3.Rules : {};
  if (r.encrypt === true)
    return [0, 5, 6, 7];
  const result2 = r.calculated_result, type2 = field3.Type === "calculated-column" ? result2 && typeof result2 === "object" && !Array.isArray(result2) && typeof result2.type === "string" && result2.type.trim() ? result2.type : "text" : field3.Type;
  if (["text", "input", "autonumber"].includes(type2))
    return [0, 5, 6, 7, 8, 9, 17];
  if (type2 === "hyperlink")
    return [0, 5, 6, 7, 8];
  if (["select", "radio", "metadata"].includes(type2))
    return [0, 5, 6, 7, 9, 17];
  if (type2 === "checkbox")
    return [6, 7, 9, 17];
  if (["number", "input_number", "percent", "currency"].includes(type2))
    return [0, 5, 3, 2, 4, 1, 6, 7, 9, 17];
  if (["date", "datetime", "datepicker", "time"].includes(type2))
    return [0, 5, 3, 2, 4, 1, 6, 7, 16];
  if (["boolean", "switch"].includes(type2))
    return [0];
  if (type2 === "mutiple-metadata")
    return [10, 18, 6, 7];
  if (type2 === "lookup")
    return r.multiple === true ? [10, 18, 6, 7, 9, 17] : [0, 5, 6, 7, 9, 17];
  if (type2 === "identity-picker")
    return r.multiple === true ? [10, 18, 12, 6, 7, 9, 17] : [0, 5, 11, 6, 7, 9, 17];
  if (["cost-center-picker", "organization-picker"].includes(type2))
    return r.multiple === true ? [10, 18, 6, 7, 9, 17] : [0, 6, 7, 9, 17];
  if (type2 === "location-picker")
    return [0, 6, 7, 9, 17];
  if (type2 === "tag")
    return [9, 10];
  return [0, 5, 3, 2, 4, 1, 6, 7];
}
function configureRowColors(layout2, colors, fields2, listType, layouts, generatedIds = []) {
  const fail7 = function(message) {
    throw new ProtocolError("RowColorRejected", message);
  };
  if (!Array.isArray(colors))
    fail7("rowColors must be an array. (Parameter 'rowColors')");
  if ([100, 102].includes(layout2.Type))
    fail7("Calendar (Type 100) and Timeline (Type 102) use DefaultColor, ColorClass, and ColorClassSetting instead of rowColor.");
  const ids = /* @__PURE__ */ new Set();
  let allocated = 0;
  const rows5 = colors.map(function(raw3) {
    const c = object(raw3, "rowColors");
    const color2 = typeof c.color === "string" ? c.color.trim() : "";
    if (!color2)
      fail7("rowColors[].color is required. (Parameter 'rowColors[].color')");
    if (!/^#[0-9a-f]{6}$/i.test(color2))
      fail7("rowColors[].color must use #RRGGBB format. (Parameter 'rowColors')");
    if (!Array.isArray(c.conditions) || !c.conditions.length)
      fail7("rowColors[].conditions must be a non-empty array. (Parameter 'rowColors')");
    let key2;
    try {
      key2 = filterKey(c.id ?? generatedIds[allocated++]);
    } catch {
      fail7("rowColors[].id must be a UUID when supplied.");
    }
    const normalized2 = key2.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
    if (ids.has(normalized2))
      fail7("rowColors[].id values must be unique UUIDs. (Parameter 'rowColors')");
    ids.add(normalized2);
    const rules2 = c.conditions.map(function(raw4) {
      const r = object(raw4, "condition"), name = typeof r.fieldName === "string" ? r.fieldName.trim() : "";
      if (!name)
        fail7("rowColors[].conditions[].fieldName is required. (Parameter 'rowColors[].conditions[].fieldName')");
      const found = fields2.filter(function(f2) {
        return f2.FieldName === name;
      });
      if (found.length !== 1)
        fail7("Row-color condition references unknown FieldName '".concat(name, "'."));
      const f = found[0];
      const compare = r.compare;
      if (!Number.isInteger(compare) || Number(compare) < -2147483648 || Number(compare) > 2147483647)
        fail7("rowColors[].conditions[].compare must be an integer.");
      const permitted = allowed(f);
      if (!permitted.includes(compare))
        fail7("Compare ".concat(compare, " is not supported for field '").concat(f.FieldName, "' of Type '").concat(f.Type, "'. Allowed comparisons: ").concat(permitted.sort(function(a, b) {
          return a - b;
        }).join(", "), "."));
      const omit = [6, 7, 11, 12].includes(compare), has = r.value != null;
      if (omit && has)
        fail7("Compare ".concat(compare, " for field '").concat(f.FieldName, "' must omit value."));
      if (!omit && !has)
        fail7("Compare ".concat(compare, " for field '").concat(f.FieldName, "' requires value."));
      if (compare === 16 && (r.value === null || typeof r.value !== "object" || Array.isArray(r.value)))
        fail7("Compare 16 (Between) for field '".concat(f.FieldName, "' requires an object value."));
      return { FieldName: f.FieldName, Compare: compare, ...has ? { Value: compare === 16 ? structuredClone(r.value) : typeof r.value === "string" ? r.value : JSON.stringify(r.value) } : {} };
    });
    return { c: color2, r: rules2, id: normalized2 };
  });
  const result2 = structuredClone(layout2);
  result2.LayoutView.rowColor = rows5;
  for (const key2 of ["Read", "Ext2", "Ext3"])
    if (result2[key2] == null)
      delete result2[key2];
  validateAllLayouts([...layouts.filter(function(l) {
    return l.LayoutID !== result2.LayoutID;
  }), result2], listType, false);
  return result2;
}

// dist/core/domains/custom-code/document.js
function codePositionAt(code, offset, countCr = false) {
  let line = 0, character = 0;
  for (let i = 0; i < offset; i++) {
    if (code[i] === "\n") {
      line++;
      character = 0;
    } else if (countCr || code[i] !== "\r" || code[i + 1] !== "\n")
      character++;
  }
  return { line, character };
}

// dist/core/domains/custom-code/validation.js
var application = /\b(?:export\s+class\s+CodeInApplication|export\s+default\s+(?:class\b|\{))/;
var serviceMain = /\bexport\s+async\s+function\s+main\s*\(\s*\{(?=[^}]*\bconnections\b)(?=[^}]*\bparams\b)(?=[^}]*\bmodules\b)[^}]*\}/;
var builtIn = /\b(?:require\s*\(|(?:import|export)\s+.*?\s+from\s*['"](?:fs|path|crypto|http|https|child_process|net|tls|vm)['"]|process\b|global\b|__dirname\b|__filename\b|setTimeout\s*\(|setInterval\s*\()/gs;
var network = /\b(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|\[::1\]|::1|169\.254(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9]?[0-9])){2}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|[\w-]+\.(?:local|internal))\b/gi;
function diagnostic(code, message, text36, start = null, end = start) {
  const from = start === null ? null : codePositionAt(text36, start, true), to = end === null ? null : codePositionAt(text36, end, true);
  return { code, message, severity: "error", line: from?.line ?? null, character: from?.character ?? null, endLine: to?.line ?? null, endCharacter: to?.character ?? null };
}
var compilerFiles = Object.freeze({ component: "component.tsx", action: "action.ts", service: "service.ts" });
function checkCustomCode(codeType, code) {
  requireValue(typeof codeType === "string" && !isBuilderWhitespace(codeType), "InvalidCustomCodeType", "codeType");
  requireValue(typeof code === "string", "InvalidString", "code");
  const diagnostics = [];
  if (code.length > 256 * 1024)
    diagnostics.push(diagnostic("CODE_TOO_LARGE", "Code exceeds the 262144 character validation limit.", code));
  let entry;
  if (codeType === "component") {
    if (!application.test(code))
      entry = ["COMPONENT_EXPORT", "Component code must export CodeInApplication or a default CodeInComp object."];
    else if (!/\brender\s*\(/.test(code))
      entry = ["COMPONENT_RENDER", "Component code must implement render(context, fieldsValues, readonly)."];
  } else if (codeType === "action") {
    if (!application.test(code))
      entry = ["ACTION_EXPORT", "Action code must export CodeInApplication or a default CodeInComp object."];
    else if (!/\bexecute\s*\(/.test(code))
      entry = ["ACTION_EXECUTE", "Action code must implement execute(context, fieldsValues)."];
  } else if (codeType === "service") {
    if (!serviceMain.test(code))
      entry = ["SERVICE_MAIN", "Service code must export async main({ connections, params, modules })."];
  } else
    entry = ["CODE_TYPE", "Unsupported custom code type '".concat(codeType, "'.")];
  if (entry)
    diagnostics.push(diagnostic(entry[0], entry[1], code, 0));
  if (codeType === "service")
    for (const [pattern, id10, message] of [
      [builtIn, "SERVICE_SANDBOX", "Node.js built-ins and globals are unavailable in the ClearScript sandbox."],
      [network, "SERVICE_SSRF", "Private, loopback, metadata, or internal network targets are not allowed."]
    ]) {
      let count2 = 0;
      for (const match of code.matchAll(pattern)) {
        if (count2++ === 10)
          break;
        diagnostics.push(diagnostic(id10, message, code, match.index, match.index + match[0].length));
      }
    }
  return { diagnostics, fileName: diagnostics.length ? null : compilerFiles[codeType] };
}
async function validateCustomCode(codeType, code, compiler) {
  const { diagnostics, fileName } = checkCustomCode(codeType, code);
  if (fileName === null)
    return { valid: false, diagnostics, compiledCode: null, compilerVersion: "not-run" };
  const compilation = await compiler.compile(codeType, code, fileName);
  diagnostics.push(...compilation.diagnostics);
  return { valid: compilation.success && diagnostics.every(function(d) {
    return d.severity !== "error";
  }), diagnostics, compiledCode: compilation.compiledCode, compilerVersion: compilation.compilerVersion };
}

// dist/core/domains/workflow/initialization.js
function initializeWorkflowDefinition(input2, resources3) {
  exact(input2, ["workflow", "variables"], [], "input");
  const { workflow: workflow4, variables: variables6 } = input2;
  exact(workflow4, ["key", "name", "description", "workflowType"], [], "workflow");
  assertJson(variables6);
  const length2 = function(value) {
    return typeof value === "string" ? [...value].length : -1;
  };
  requireValue(typeof workflow4.key === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(workflow4.key), "workflow_initialization_invalid", "workflow.key");
  requireValue(length2(workflow4.name) >= 1 && length2(workflow4.name) <= 200, "workflow_initialization_invalid", "workflow.name");
  requireValue(length2(workflow4.description) >= 0 && length2(workflow4.description) <= 2e3, "workflow_initialization_invalid", "workflow.description");
  requireValue([1, 2, 3].includes(workflow4.workflowType), "workflow_initialization_invalid", "workflow.workflowType");
  const schema3 = requireFixedResource(resources3, WORKFLOW_VARIABLE_SCHEMA, "Schema");
  const validation2 = compileNativeJsonSchema(JSON.parse(schema3.content)).evaluateHierarchy(variables6);
  requireValue(validation2.valid, "workflow_initialization_invalid", [...new Set(getNativeSchemaLeafIssues(validation2))].slice(0, 20).join("; "));
  validateWorkflowVariableRegistryIdentities(variables6);
  return deepFreeze({
    key: workflow4.key,
    Name: workflow4.name,
    Description: workflow4.description,
    definitionJson: { variables: structuredClone(variables6), pageurls: [], childshapes: [], workflowType: workflow4.workflowType, graphver: 2 }
  });
}

// dist/core/domains/form/node-values.js
function nativeFormNodeString(value) {
  if (value == null)
    return null;
  if (typeof value === "string")
    return value;
  if (typeof value === "object")
    throw new FormMutationError("The node must be of type 'JsonValue'.");
  const kind3 = typeof value === "number" ? "Number" : value ? "True" : "False";
  throw new FormMutationError("An element of type '".concat(kind3, "' cannot be converted to a 'System.String'."));
}

// dist/core/domains/form/control-state.js
var FormControlInitializationDataError = class extends Error {
  exceptionType = "InvalidDataException";
  nativeMessage = this.message;
};
function requireNative(condition, type2, message) {
  if (!condition)
    throw new NativeJsonValueError(type2, message);
}
function requireData(condition, message) {
  if (!condition)
    throw new FormControlInitializationDataError(message);
}
function object14(node2) {
  const value = nativeFormObject(node2);
  requireNative(value, "InvalidOperationException", "The node must be of type 'JsonObject'.");
  return value;
}
function defaultSample(type2, resources3, context3) {
  requireNative(hasNativeFormText(type2) && !/[\\/]/.test(type2) && type2 !== "." && type2 !== "..", "ArgumentException", "'".concat(type2 ?? "", "' is not a valid control type."));
  if (type2 === "toggle-panel") {
    const toggle = defaultSample("toggle", resources3, context3), children3 = nativeFormArrayProperty(toggle, "children");
    requireNative(children3 || isNativeFormNull(toggle.get("children")), "InvalidOperationException", "The node must be of type 'JsonArray'.");
    for (const child2 of children3 ?? []) {
      const panel = nativeFormObject(child2);
      if (panel && nativeFormNodeGetString(panel.get("type")) === type2)
        return object14(cloneNativeFormNode(panel));
    }
    requireData(false, "Toggle default sample must contain a toggle-panel template.");
  }
  const path = "samples/control/".concat(type2, "/default.json");
  requireNative(resources3.some(function(resource8) {
    return resource8.relativePath === path;
  }), "InvalidOperationException", "Required control resource '".concat(path, "' was not found."));
  const json6 = requireFixedResource(resources3, path, "Sample").content;
  const raw3 = context3 === void 0 ? new NativeJsonElement(json6) : nativeFormParse(json6, context3);
  requireData(!isNativeFormNull(raw3), "Default sample '".concat(path, "' must be a JSON object."));
  const sample2 = object14(raw3);
  requireData(nativeFormNodeGetString(sample2.get("type")) === type2, "Default sample '".concat(path, "' does not match control type '").concat(type2, "'."));
  return sample2;
}
function regenerate(node2, nextId) {
  const value = nativeFormObject(node2);
  if (value) {
    if (value.has("id") && !value.has("exprType"))
      value.set("id", nativeFormLiteral(nextId()));
    for (const [key2, child2] of [...value]) {
      const regenerated = regenerate(child2, nextId);
      if (regenerated !== child2)
        value.set(key2, regenerated);
    }
    return value;
  }
  const children3 = nativeFormArray(node2);
  if (!children3)
    return node2;
  if (!nativeFormDomNode(children3))
    return children3.map(function(child2) {
      return regenerate(child2, nextId);
    });
  for (const child2 of children3)
    regenerate(child2, nextId);
  return children3;
}
function contextDefaults(control, runContext) {
  if (nativeFormNodeGetString(control.get("type")) !== "currency")
    return;
  const attrs = nativeFormObjectProperty(control, "attrs");
  if (!attrs)
    return;
  if (hasNativeFormText(nativeFormTryString(attrs.get("currencyCode"))))
    return;
  const currency = runContext.get("currency");
  if (currency?.valueKind === "String" && hasNativeFormText(currency.getString()))
    attrs.set("currencyCode", nativeFormLiteral(trimNativeFormText(currency.getString())));
}
function initializeNativeFormControlWithIdAllocator(controlType2, resources3, nextId, runContext = /* @__PURE__ */ new Map(), replacementControlId) {
  return initializeControl(controlType2, resources3, nextId, runContext, replacementControlId);
}
function initializeControl(controlType2, resources3, nextId, runContext, replacementControlId, context3) {
  const literal2 = nativeFormLiteral;
  const fields2 = function(items) {
    const value = new Map(items);
    return context3 === void 0 ? value : object14(nativeFormDomView(nativeFormImportDom(value, context3)));
  };
  let control;
  if (replacementControlId == null && controlType2 === "table-v2") {
    control = fields2([["id", literal2(nextId())], ["type", literal2(controlType2)], ["label", literal2("Table")], ["attrs", fields2([])], ["children", []]]);
  } else if (replacementControlId == null && controlType2 === "kanban") {
    const region = function(type2) {
      return fields2([["id", literal2(nextId())], ["type", literal2(type2)], ["attrs", fields2([])], ["children", []]]);
    };
    control = fields2([
      ["id", literal2(nextId())],
      ["type", literal2(controlType2)],
      ["label", literal2("Kanban")],
      ["attrs", fields2([["data", fields2([])], ["actions", []]])],
      ["children", [region("kanban-body"), region("kanban-footer")]]
    ]);
  } else if (replacementControlId == null && controlType2 === "gantt") {
    control = fields2([
      ["id", literal2(nextId())],
      ["type", literal2(controlType2)],
      ["label", literal2("Gantt")],
      ["attrs", fields2([["data", fields2([["gantt", fields2([["fields", fields2([])], ["atts", fields2([])]])]])]])]
    ]);
  } else {
    control = object14(regenerate(defaultSample(controlType2, resources3, context3), nextId));
    if (nativeFormNodeGetString(control.get("binding"))?.startsWith("__filter_"))
      control.set("binding", literal2(""));
    contextDefaults(control, runContext);
    if (replacementControlId != null) {
      control.set("id", literal2(replacementControlId));
      const extension3 = nativeFormObjectProperty(control, "exts");
      if (extension3)
        extension3.set("i", literal2(replacementControlId));
    }
  }
  if (controlType2 === "list") {
    const attrs = nativeFormObjectProperty(control, "attrs") ?? fields2([]);
    attrs.set("list-fields", []);
    attrs.set("list-variables", []);
    attrs.set("actions", []);
    control.set("attrs", attrs);
    control.set("binding", literal2(""));
    control.set("children", []);
  }
  return new NativeJsonElement(serializeNativeFormDefinition(control), { maxDepth: 224 });
}
function initializeFormControlWithIdAllocator(controlType2, resources3, nextId, runContext = {}, replacementControlId) {
  const context3 = new Map(Object.entries(runContext).map(function([key2, value]) {
    return [key2, new NativeJsonElement(JSON.stringify(value))];
  }));
  const initialized = initializeNativeFormControlWithIdAllocator(controlType2, resources3, nextId, context3, replacementControlId);
  return readFormPropertyResource(initialized.getRawText()).value;
}

// dist/core/domains/form/native-control-context-json.js
var ns2 = "Akmii.AIBuilder.Engine.Context.";
var string7 = { kind: "string" };
var nativeWorkflowIdentityContextJsonType = {
  kind: "object",
  name: ns2 + "WorkflowIdentityContext",
  constructorParameters: true,
  members: ["Id", "Name", "Type"].map(function(name) {
    return { name, type: string7 };
  })
};
var nativeWorkflowControlSchemaContextJsonType = {
  kind: "object",
  name: ns2 + "WorkflowControlSchemaContext",
  constructorParameters: true,
  members: [{ name: "ControlType", type: string7 }, { name: "ControlSchema", type: { kind: "json-element" } }]
};
var nativeControlStyleParentFrameKind = "workflow.control.style-parent";
var nativeControlStyleParentContextJsonType = {
  kind: "object",
  name: ns2 + "WorkflowControlStyleParentContext",
  constructorParameters: true,
  members: [{ name: "ParentType", type: string7 }]
};
var nativeControlFormulaArtifactJsonType = {
  kind: "object",
  name: ns2 + "WorkflowControlFormulaArtifact",
  constructorParameters: true,
  members: [{ name: "ContentHash", type: string7 }, { name: "Expression", type: { kind: "json-element" } }]
};
var nativeControlExpressionArtifactJsonType = {
  kind: "object",
  name: ns2 + "WorkflowControlExpressionArtifact",
  constructorParameters: true,
  members: [{ name: "ContentHash", type: string7 }, { name: "Html", type: string7 }]
};

// dist/core/domains/form/control-query.js
var record26 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
function requiredString2(control, property2) {
  const value = control[property2];
  requireFormMutation(hasNativeFormText(value), "Form object must contain a non-empty ".concat(property2, "."));
  return value;
}
function children2(control) {
  if (!Array.isArray(control.children))
    return [];
  return control.children.map(function(child2) {
    requireFormMutation(record26(child2), "Control '".concat(requiredString2(control, "id"), "' contains a non-object child."));
    return child2;
  });
}
function projectFormControlSummary(control, recursive = false) {
  const summary = {
    id: requiredString2(control, "id"),
    type: requiredString2(control, "type"),
    label: structuredClone(control.label ?? null),
    nv_label: structuredClone(control.nv_label ?? null),
    binding: structuredClone(control.binding ?? null)
  };
  if (recursive && Array.isArray(control.children))
    summary.children = children2(control).map(function(child2) {
      return projectFormControlSummary(child2, true);
    });
  return summary;
}
function projectFormControlDetails(control, recursiveChildren = false) {
  const details = structuredClone(control);
  details.children = children2(control).map(function(child2) {
    return projectFormControlSummary(child2, recursiveChildren);
  });
  return details;
}

// dist/core/domains/form/control-upsert.js
var record27 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var analytics = function(type2) {
  return type2 !== null && ["pie-chart", "line-chart", "bar-chart", "dashboard-chart", "funnel-chart", "colorblock-chart", "summary", "pivot-table"].includes(type2);
};
function objectNode(value) {
  if (!record27(value))
    throw new FormMutationError("The node must be of type 'JsonObject'.");
  return value;
}
function schema2(type2, resources3) {
  requireFormMutation(hasNativeFormText(type2) && !/[\\/]/.test(type2) && type2 !== "." && type2 !== "..", "'".concat(type2, "' is not a valid control type."));
  const path = "schemas/control/" + (type2 === "toggle-panel" ? "toggle" : type2) + "/schema.json";
  requireFormMutation(resources3.some(function(resource8) {
    return resource8.relativePath === path;
  }), "Required control Schema for '".concat(type2, "' was not found."));
  let document = objectNode(JSON.parse(requireFixedResource(resources3, path, "Schema").content));
  if (type2 === "toggle-panel") {
    const configurations = objectNode(document.configurations), declaration = objectNode(configurations.children);
    requireFormMutation(typeof declaration.description === "string", "Toggle Schema must declare its inline toggle-panel definition.");
    const properties2 = objectNode(objectNode(JSON.parse(declaration.description)).items).properties;
    requireFormMutation(record27(properties2), "Toggle Schema must declare inline panel properties.");
    document = { control_types: ["toggle-panel"], configurations: structuredClone(properties2) };
  }
  requireFormMutation(Array.isArray(document.control_types) && document.control_types.includes(type2), "Control Schema does not declare control type '".concat(type2, "'."));
  return document;
}
var nodeText2 = function(value) {
  return value == null ? null : typeof value === "string" ? value : JSON.stringify(value);
};
function sortingFrame(definition) {
  const ids = [];
  const visit = function(value) {
    if (Array.isArray(value))
      value.forEach(visit);
    else if (record27(value)) {
      const attrs = record27(value.attrs) ? value.attrs : void 0, binding3 = nodeText2(value.binding);
      if (nodeText2(value.type) === "sorting-filters" && binding3?.startsWith("__filter_") && Array.isArray(attrs?.sort_list) && attrs.sort_list.length)
        ids.push(binding3.slice(9));
      if (Array.isArray(value.children))
        visit(value.children);
    }
  };
  if (definition.children != null)
    visit(definition.children);
  return { VariableIds: ids };
}
function prepareFormControlChildRequest(type2, intent3, initial, definition, resources3, context3, controlId = null, styleParentType = null) {
  const frames = [];
  if (!analytics(type2)) {
    const contract3 = schema2(type2, resources3), existing = intent3.existingControl;
    if (intent3.startsFromSample === true && record27(existing) && typeof existing.type === "string" && existing.type !== type2)
      initial = prepareFormControlReplacement(existing, initial, contract3, context3.workflowVariables);
    frames.push({ kind: "workflow.control.schema", objectKey: type2, data: { ControlType: type2, ControlSchema: contract3 } });
    const id10 = nativeFormNodeString(initial.id);
    if (styleParentType !== null && id10 !== null)
      frames.push({ kind: nativeControlStyleParentFrameKind, objectKey: id10, data: { ParentType: styleParentType } });
  }
  if (context3.kind !== "dashboard")
    frames.push({ kind: "sorting-filter-bindings", objectKey: null, data: sortingFrame(definition) });
  intent3.controlSummary = projectFormControlDetails(initial, true);
  requireFormMutation(!analytics(type2) || context3.kind !== "public", "DashboardAnalyticsControlAgent can only be delegated by a Dashboard or ListForm Agent.");
  return {
    agentType: analytics(type2) ? "DashboardAnalyticsControlAgent" : "FormControlAgent",
    userMessage: intent3,
    displayTitle: "".concat(controlId === null ? "Create" : "Update", " ").concat(type2, " control"),
    targetObjectKey: controlId,
    initialDefinition: initial,
    additionalContextFrames: frames
  };
}

// dist/core/domains/form/control-build.js
var record28 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var unsupportedWorkflowFormControlTypes = /* @__PURE__ */ new Set(["pie-chart", "line-chart", "bar-chart", "dashboard-chart", "funnel-chart", "colorblock-chart", "summary", "pivot-table"]);
var isUnsupportedWorkflowFormControlType = function(type2) {
  return unsupportedWorkflowFormControlTypes.has(type2);
};
var object15 = function(value) {
  requireFormMutation(record28(value), "The node must be of type 'JsonObject'.");
  return value;
};
var optional2 = function(value) {
  return hasNativeFormText(value) ? trimNativeFormText(value) : null;
};
function validType(type2) {
  requireFormMutation(hasNativeFormText(type2) && !/[\\/]/.test(type2) && ![".", ".."].includes(type2), "'".concat(type2, "' is not a valid control type."));
}
function parse(value) {
  requireFormMutation(record28(value) && hasNativeFormText(value.type), "Each control must specify a non-empty type.");
  let properties2 = null;
  if (Object.hasOwn(value, "properties")) {
    requireFormMutation(Array.isArray(value.properties), "Control properties must be an array.");
    properties2 = value.properties.map(function(property2) {
      requireFormMutation(record28(property2) && hasNativeFormText(property2.path), "Each control property must specify a non-empty path and exactly one of value or requirement.");
      const fixed2 = Object.hasOwn(property2, "value"), requirement = optional2(property2.requirement), direct2 = record28(property2.formulaDirectSource) ? property2.formulaDirectSource : null;
      requireFormMutation(Number(fixed2) + Number(requirement !== null) + Number(direct2 !== null) === 1, "Each control property must specify exactly one of value, a non-empty requirement, or formulaDirectSource.");
      return { path: property2.path, ...fixed2 ? { value: structuredClone(property2.value) } : {}, requirement, formulaDirectSource: structuredClone(direct2) };
    });
  }
  const type2 = canonicalFormControlType(trimNativeFormText(value.type));
  validType(type2);
  return {
    type: type2,
    properties: properties2,
    requirement: typeof value.requirement === "string" ? trimNativeFormText(value.requirement) : null,
    placeholder: optional2(value.placeholder),
    nvLabel: optional2(value.nv_label)
  };
}
function contract2(type2, resources3) {
  const path = "schemas/control/".concat(type2, "/schema.json");
  const resource8 = resources3.find(function(resource9) {
    return resource9.relativePath === path;
  });
  if (!resource8)
    return null;
  const schema3 = object15(readFormPropertyResource(resource8.content).value);
  requireFormMutation(Array.isArray(schema3.control_types), "The node must be of type 'JsonArray'.");
  requireFormMutation(schema3.control_types.some(function(value) {
    return nativeFormNodeString(value) === type2;
  }), "Control Schema '".concat(path, "' does not declare control type '").concat(type2, "'."));
  requireFormMutation(schema3.configurations != null, "Control Schema '".concat(path, "' must contain a configurations object."));
  const configurations = object15(schema3.configurations), rules2 = /* @__PURE__ */ new Map();
  const encode3 = function(name) {
    return name.replace(/~/g, "~0").replace(/\//g, "~1");
  };
  function add(path2, value) {
    if (!record28(value))
      return;
    if (value.valueType != null || value.isKeyAttribute === true || value.requiredForBuild === true || value.isFormula === true || value.isCode === true) {
      requireFormMutation(!rules2.has(path2), "An item with the same key has already been added. Key: ".concat(path2));
      requireFormMutation(value.acceptedValueTypes == null || Array.isArray(value.acceptedValueTypes), "The node must be of type 'JsonArray'.");
      rules2.set(path2, {
        valueType: typeof value.valueType === "string" ? value.valueType : null,
        required: value.requiredForBuild === true,
        allowDevice: value.allowDevice === true,
        isFormula: value.isFormula === true,
        isCode: value.isCode === true,
        acceptedValueTypes: Array.isArray(value.acceptedValueTypes) ? value.acceptedValueTypes.map(function(item3) {
          return nativeFormNodeString(item3);
        }) : null
      });
    }
    if (record28(value.properties))
      for (const [name, child2] of Object.entries(value.properties))
        add(path2 + "/" + encode3(name), child2);
  }
  for (const [name, value] of Object.entries(configurations)) {
    if (name === "attrs") {
      if (value != null) {
        const attrs = object15(value);
        if (attrs.properties != null)
          for (const [key2, child2] of Object.entries(object15(attrs.properties)))
            add("/attrs/" + encode3(key2), child2);
      }
    } else
      add("/" + encode3(name), value);
  }
  return rules2;
}
function matches3(value, type2) {
  return type2 === "string" ? typeof value === "string" : type2 === "boolean" ? typeof value === "boolean" : type2 === "number" ? typeof value === "number" : type2 === "array" ? Array.isArray(value) : true;
}
function overrides(control, request, rules2, required3 = true) {
  const paths2 = /* @__PURE__ */ new Set();
  for (const property2 of request.properties ?? []) {
    const path = property2.path;
    requireFormMutation(!["/id", "/type", "/children"].includes(path) && !path.startsWith("/children/"), "Control identity and children must be changed with the dedicated structural Tools.");
    const rule = rules2.get(path) ?? { valueType: null, required: false, allowDevice: false, isFormula: false, isCode: false, acceptedValueTypes: null };
    requireFormMutation(!(rule.isCode || rule.isFormula) || property2.requirement !== null || property2.formulaDirectSource !== null, "Control property '".concat(path, "' must use requirement or a supported direct Formula source so its specialist value can be generated."));
    requireFormMutation(!paths2.has(path), "Control type '".concat(request.type, "' has duplicate property path '").concat(path, "'."));
    paths2.add(path);
    if (property2.requirement !== null || property2.formulaDirectSource !== null)
      continue;
    const value = property2.value;
    if (rule.allowDevice) {
      requireFormMutation(Array.isArray(value), "Control type '".concat(request.type, "' property '").concat(path, "' must be a device-specific array value."));
      requireFormMutation(value.every(function(slot) {
        return slot === null || matches3(slot, rule.valueType);
      }), "Control type '".concat(request.type, "' property '").concat(path, "' contains a device value that must be a ").concat(rule.valueType ?? "", " value."));
    } else
      requireFormMutation(matches3(value, rule.valueType) || rule.acceptedValueTypes?.some(function(type2) {
        return matches3(value, type2);
      }), "Control type '".concat(request.type, "' property '").concat(path, "' must be a ").concat(rule.valueType ?? "", " value."));
    formPointerSet(control, path, value);
  }
  if (required3) {
    const missing2 = [...rules2].filter(function([path, rule]) {
      return rule.required && !paths2.has(path);
    }).map(function([path]) {
      return path;
    });
    requireFormMutation(!missing2.length, "Control type '".concat(request.type, "' requires properties: ").concat(missing2.join(", "), "."));
  }
}
function applyFormControlPresentation(control, placeholder = null, nvLabel = null) {
  const attrs = record28(control.attrs) ? control.attrs : {};
  control.attrs = attrs;
  const common = record28(attrs.common) ? attrs.common : {};
  attrs.common = common;
  common.margin ??= [null, { top: 0, right: 0, bottom: 0, left: 0 }];
  if (placeholder !== null)
    attrs.placeholder = placeholder;
  if (nvLabel !== null)
    control.nv_label = nvLabel;
}
function setFormControlOneRow(control) {
  const attrs = record28(control.attrs) ? control.attrs : {};
  control.attrs = attrs;
  const common = record28(attrs.common) ? attrs.common : {};
  attrs.common = common;
  const grid = record28(common.grid) ? common.grid : {};
  common.grid = grid;
  const position = Array.isArray(grid.position) ? grid.position : [];
  grid.position = position;
  while (position.length < 2)
    position.push(null);
  position[1] = { type: "2", cStart: 1, cEnd: -1 };
}
function defaults(control, context3) {
  const attrs = record28(control.attrs) ? control.attrs : void 0, currency = context3.workflowContext.runContext?.currency;
  if (control.type === "currency" && attrs && !hasNativeFormText(nativeFormNodeString(attrs.currencyCode)) && typeof currency === "string" && hasNativeFormText(currency))
    attrs.currencyCode = trimNativeFormText(currency);
}
function placement(request, displayIndex, target6, parentId, agentType, kind3, controlId, propertyPath2 = null, oneRow = false) {
  return {
    Kind: kind3,
    Target: { ...structuredClone(target6), Description: "parent control" },
    ControlId: controlId,
    ParentControlId: parentId,
    DisplayIndex: displayIndex,
    Type: request.type,
    PropertyPath: propertyPath2,
    AgentType: agentType,
    OneRow: oneRow,
    Placeholder: kind3 === "control" ? request.placeholder : null,
    NvLabel: kind3 === "control" ? request.nvLabel : null
  };
}
async function buildFormControlWithIdAllocator(value, displayIndex, target6, parentId, oneRow, resources3, nextId, context3, parentType = null) {
  const request = parse(value), rules2 = contract2(request.type, resources3);
  requireFormMutation(!isUnsupportedWorkflowFormControlType(request.type), "Workflow Forms do not support analytics/chart controls. Use a Dashboard or List Form instead.");
  if (record28(value) && Object.hasOwn(value, "sublist")) {
    requireFormMutation(request.type === "list" && context3.buildStandardSublist && request.properties === null && request.requirement === null, "A standard Sublist configuration must be supplied on a list control without delegated requirements or property overrides.");
    const control = context3.buildStandardSublist(value.sublist);
    if (oneRow)
      setFormControlOneRow(control);
    applyFormControlPresentation(control, request.placeholder, request.nvLabel);
    return { directControl: control, directControlId: nativeFormNodeString(control.id), requests: [] };
  }
  if (record28(value) && Object.hasOwn(value, "componentSource")) {
    const path = "/attrs/codein-script";
    requireFormMutation(request.type === "codein" && rules2?.get(path)?.isCode && context3.compileComponent && typeof value.componentSource === "string" && request.properties === null && request.requirement === null, "A codein componentSource requires the published component compiler and the code property schema.");
    const control = initializeFormControlWithIdAllocator(request.type, resources3, nextId, context3.workflowContext.runContext);
    formPointerSet(control, path, await context3.compileComponent(value.componentSource));
    if (oneRow)
      setFormControlOneRow(control);
    applyFormControlPresentation(control, request.placeholder, request.nvLabel);
    return { directControl: control, directControlId: nativeFormNodeString(control.id), requests: [] };
  }
  const agentType = request.type === "list" ? "WorkflowSublistControlAgent" : request.type === "gantt" ? "WorkflowGanttControlAgent" : "FormControlAgent";
  if (agentType === "FormControlAgent" && request.requirement === null && rules2 && request.properties !== null && request.properties.every(function(property2) {
    return rules2.has(property2.path);
  }) && request.properties.every(function(property2) {
    return property2.requirement === null && property2.formulaDirectSource === null || rules2.get(property2.path).isCode || rules2.get(property2.path).isFormula;
  })) {
    const path = "samples/control/".concat(request.type, "/default.json");
    requireFormMutation(resources3.some(function(resource8) {
      return resource8.relativePath === path;
    }), "Required control resource '".concat(path, "' was not found."));
    const control = structuredClone(object15(readFormPropertyResource(requireFixedResource(resources3, path, "Sample").content).value));
    regenerateFormSampleIds(control, nextId);
    if (nativeFormNodeString(control.binding)?.startsWith("__filter_"))
      control.binding = "";
    if (oneRow)
      setFormControlOneRow(control);
    const label = rules2.get("/label");
    if (context3.variableLabels && label?.valueType === "string" && !label.allowDevice && !label.isFormula && !label.isCode && !request.properties.some(function(property2) {
      return property2.path === "/label";
    })) {
      const binding3 = request.properties.find(function(property2) {
        return property2.path === "/binding";
      })?.value;
      const name = typeof binding3 === "string" && context3.variableLabels.get(binding3);
      if (name)
        control.label = name;
    }
    overrides(control, request, rules2);
    applyFormControlPresentation(control, request.placeholder, request.nvLabel);
    defaults(control, context3);
    requireFormMutation(hasNativeFormText(control.id), "Default sample for control type '".concat(request.type, "' must contain a non-empty id."));
    const requests = [];
    for (const property2 of request.properties.filter(function(property3) {
      return property3.requirement !== null || property3.formulaDirectSource !== null;
    })) {
      const rule = rules2.get(property2.path);
      if (property2.formulaDirectSource) {
        requireFormMutation(rule.isFormula && !rule.isCode, "Control property '".concat(property2.path, "' is not a Formula-only property."));
        requireFormMutation(context3.resolveDirectFormula, "A trusted Formula direct-source resolver is required.");
        try {
          formPointerSet(control, property2.path, await context3.resolveDirectFormula(property2.formulaDirectSource));
        } catch (error2) {
          if (!(error2 instanceof NativeDirectFormulaBuildError))
            throw error2;
          const converted = new NativeJsonValueError("ArgumentException", "".concat(error2.message, " (Parameter '").concat(property2.path, "')"), void 0, property2.path);
          Object.defineProperty(converted, "innerException", { value: error2, enumerable: false });
          throw converted;
        }
        continue;
      }
      requireFormMutation(!(rule.isCode && rule.isFormula), "Control property '".concat(property2.path, "' cannot be marked both isCode and isFormula."));
      const code = rule.isCode, agent = code ? "FrontendCustomCodeAgent" : "WorkflowFormulaAgent", existing = formPointerGet(control, property2.path);
      const initialDefinition = code ? { codeType: "component", language: "typescriptreact", code: typeof existing === "string" ? existing : "", documentVersion: 0 } : Array.isArray(existing) && existing.length ? structuredClone(existing) : null;
      requests.push({
        agentType: agent,
        userMessage: code ? { codeType: "component", requirement: property2.requirement, controlId: control.id, propertyPath: property2.path } : { scope: "form", expectedValueType: "array", insertionContext: { targetType: "workflowControlProperty", controlId: control.id, targetPath: property2.path, instruction: property2.requirement }, references: [] },
        displayTitle: code ? "Build ".concat(request.type, " custom code") : "Configure ".concat(request.type, " calculated formula"),
        targetObjectKey: control.id,
        initialDefinition,
        additionalContextFrames: [{ kind: "form.control", objectKey: control.id, data: null }, { kind: code ? "custom-code" : "formula", objectKey: property2.path, data: null }],
        resumeData: placement(request, displayIndex, target6, parentId, agent, "property", control.id, property2.path)
      });
    }
    return { directControl: control, directControlId: control.id, requests };
  }
  requireFormMutation(hasNativeFormText(request.requirement), "Control type '".concat(request.type, "' must include requirement when it uses a dedicated control Agent or requests properties outside its control Schema."));
  const intent3 = { operation: "create", controlType: request.type, requirement: request.requirement, parentControlId: parentId };
  if (["kanban", "gantt"].includes(request.type)) {
    for (const key2 of ["dataSource", "fields"])
      if (record28(value) && Object.hasOwn(value, key2))
        intent3[key2] = structuredClone(value[key2]);
  }
  const initial = initializeFormControlWithIdAllocator(request.type, resources3, nextId, context3.workflowContext.runContext);
  if (oneRow)
    setFormControlOneRow(initial);
  if (request.properties?.length) {
    requireFormMutation(rules2, "Control type '".concat(request.type, "' requires a Schema before applying properties."));
    overrides(initial, request, rules2, false);
  }
  let child2;
  if (agentType === "FormControlAgent")
    child2 = prepareFormControlChildRequest(request.type, intent3, initial, context3.definition, resources3, context3.workflowContext, null, parentType);
  else {
    const path = "schemas/control/".concat(request.type, "/schema.json");
    const schema3 = object15(readFormPropertyResource(requireFixedResource(resources3, path, "Schema").content).value);
    requireFormMutation(Array.isArray(schema3.control_types) && schema3.control_types.some(function(value2) {
      return nativeFormNodeString(value2) === request.type;
    }), "Control Schema '".concat(path, "' does not declare control type '").concat(request.type, "'."));
    intent3.controlSchema = schema3;
    child2 = { agentType, userMessage: intent3, displayTitle: "Create ".concat(request.type, " control"), targetObjectKey: null, initialDefinition: initial, additionalContextFrames: [] };
  }
  return { directControl: null, directControlId: null, requests: [{ ...child2, resumeData: placement(request, displayIndex, target6, parentId, agentType, "control", parentId, null, oneRow) }] };
}

// dist/core/domains/form/sections.js
var record29 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var object16 = function(value) {
  requireFormMutation(record29(value), "The node must be of type 'JsonObject'.");
  return value;
};
var array4 = function(value) {
  requireFormMutation(Array.isArray(value), "The node must be of type 'JsonArray'.");
  return value;
};
function elementObject(value) {
  if (!record29(value))
    new NativeJsonElement(JSON.stringify(value)).tryGetProperty("type");
  return value;
}
function elementString(value) {
  return new NativeJsonElement(JSON.stringify(value)).getString();
}
function optional3(value) {
  return typeof value === "string" ? trimNativeFormText(value) : "";
}
function parseContents(value) {
  requireFormMutation(Array.isArray(value) && value.length > 0, "contents must be a non-empty JSON array. (Parameter 'contents')");
  return value.map(function(item3) {
    if (item3 === null)
      return null;
    requireFormMutation(record29(item3), "Each contents item must be null or an object. (Parameter 'contents')");
    requireFormMutation(Array.isArray(item3.controls), "Each contents object must contain a controls array. (Parameter 'contents')");
    return { title: optional3(item3.title), description: optional3(item3.description), controls: structuredClone(item3.controls) };
  });
}
function single2(values3) {
  requireFormMutation(values3.length <= 1, "Sequence contains more than one matching element");
  return values3[0];
}
function walk2(root, visit, siblings, index2) {
  if (Array.isArray(root)) {
    for (let i = 0; i < root.length; i++) {
      const found = walk2(root[i], visit, root, i);
      if (found)
        return found;
    }
  } else if (record29(root)) {
    if (visit(root, siblings, index2))
      return root;
    if (Array.isArray(root.children))
      return walk2(root.children, visit);
  }
  return void 0;
}
var find = function(root, key2, value) {
  return root === void 0 ? void 0 : walk2(root, function(control) {
    return control[key2] === value;
  });
};
function id2(control, source2) {
  requireFormMutation(hasNativeFormText(control.id), "".concat(source2, " must contain a non-empty id."));
  return control.id;
}
function resource7(resources3, path, message) {
  requireFormMutation(resources3.some(function(resource8) {
    return resource8.relativePath === path;
  }), message);
  return readFormPropertyResource(requireFixedResource(resources3, path, path.startsWith("schemas/") ? "Schema" : "Sample").content).value;
}
function sectionTemplate(name, resources3, nextId) {
  const path = "samples/workflow/form/section-template.json", raw3 = resource7(resources3, path, "Workflow form section template was not found.");
  requireFormMutation(raw3 !== null, "Workflow form section template must contain a JSON array.");
  const template = single2(array4(raw3).filter(record29).filter(function(template2) {
    return template2.id === name;
  }));
  requireFormMutation(template?.content != null, "Workflow form section template '".concat(name, "' was not found. (Parameter 'id')"));
  const section = structuredClone(object16(template.content));
  regenerateFormSampleIds(section, nextId);
  return section;
}
function gridTemplate(columns, resources3, nextId) {
  const name = columns === 3 ? "3-columns" : "2-columns", path = "samples/control/flex_grid/".concat(columns, "-column.json");
  const raw3 = resource7(resources3, path, "Workflow form grid template was not found.");
  requireFormMutation(raw3 != null && object16(raw3).content != null, "Workflow form grid template '".concat(name, "' was not found. (Parameter 'id')"));
  const grid = structuredClone(object16(object16(raw3).content));
  regenerateFormSampleIds(grid, nextId);
  return grid;
}
function configureHeader(column, content) {
  let titleSiblings, titleIndex = -1;
  const area = walk2(column, function(control, siblings, index2) {
    if (control.nv_label !== "section_title_area")
      return false;
    titleSiblings = siblings;
    titleIndex = index2 ?? -1;
    return true;
  });
  if (content === null || !content.title.length && !content.description.length) {
    if (titleSiblings && titleIndex >= 0)
      titleSiblings.splice(titleIndex, 1);
    return;
  }
  for (const [label, value] of [["section_title_text", content.title], ["section_title_description", content.description]]) {
    const heading = find(area, "nv_label", label);
    const attrs = heading?.attrs == null ? void 0 : object16(heading.attrs);
    const headc = attrs?.headc == null ? void 0 : object16(attrs.headc);
    if (record29(headc?.title))
      headc.title.value = value;
  }
}
function fieldControl2(value, fields2, nextId, oneRow) {
  if (typeof value.field !== "string")
    return void 0;
  requireFormMutation(fields2, "A workflow form list field requires a datalist Context Frame.");
  const field3 = resolveDataListFormField(fields2, value.field), control = dataListWorkflowFieldControl(field3, nextId());
  if (oneRow)
    setFormControlOneRow(control);
  if (Object.hasOwn(value, "properties")) {
    requireFormMutation(Array.isArray(value.properties), "Control properties must be an array.");
    for (const rawProperty of value.properties) {
      const property2 = elementObject(rawProperty);
      requireFormMutation(typeof property2.path === "string" && Object.hasOwn(property2, "value") && !Object.hasOwn(property2, "requirement"), "List field properties must specify path and value; delegated requirements are not supported.");
      requireFormMutation(!["/id", "/type", "/isListControl", "/identifier", "/InternalName", "/fieldID", "/binding"].includes(property2.path), "List field property '".concat(property2.path, "' cannot override field identity metadata."));
      formPointerSetNode(control, property2.path, property2.value);
    }
  }
  control.nv_label = "field_" + field3.FieldName;
  return control;
}
function legacySectionIndex(types2) {
  const index2 = types2.indexOf("workflowControlPanel");
  return index2 >= 0 && index2 === types2.length - 3 && types2[index2 + 1] === "comments" && types2[index2 + 2] === "workflowHistory" ? index2 : -1;
}
async function prepareFormSectionWithIdAllocator(value, templateId, contents, sectionKey, resources3, nextId, context3) {
  const requested = parseContents(contents);
  requireFormMutation(sectionKey === null || sectionKey.startsWith("section_") && sectionKey.length > 8 && !/[^A-Za-z0-9_]/.test(sectionKey), "sectionKey must use the format section_xxx_xxx. (Parameter 'sectionKey')");
  requireFormMutation(value !== null, "Workflow form definition must be initialized before adding a section.");
  const definition = structuredClone(object16(value)), content = definition.formdef === void 0 ? void 0 : walk2(definition.formdef, function(control) {
    return control.type === "container" && control.nv_label === "content";
  });
  const roots = record29(definition.formdef) ? definition.formdef.children : void 0;
  const index2 = !content && Array.isArray(roots) ? legacySectionIndex(roots.map(function(child2) {
    return record29(child2) && child2.type;
  })) : -1;
  requireFormMutation(content || index2 >= 0, "Workflow form definition does not contain a content container or a recognized approval footer. Use form_upsert_control with an explicit parentControlId, beforeControlId, or afterControlId.");
  requireFormMutation(!content || content.children != null, "Workflow form content container must contain a children array.");
  const children3 = array4(content ? content.children : roots), existing = sectionKey === null ? void 0 : single2(children3.filter(record29).filter(function(section2) {
    return section2.nv_label === sectionKey;
  }));
  const reused = existing !== void 0, section = existing ?? sectionTemplate(templateId, resources3, nextId);
  if (!reused && sectionKey !== null)
    section.nv_label = sectionKey;
  const columns = [];
  walk2(section, function(control) {
    if (typeof control.nv_label === "string" && ["content_card_wrapper", "content_card_60_wrapper", "content_card_40_wrapper"].includes(control.nv_label))
      columns.push(control);
    return false;
  });
  requireFormMutation(requested.length === columns.length, "contents must contain exactly ".concat(columns.length, " item(s) for the selected section template. (Parameter 'contents')"));
  if (requested.some(function(content2) {
    return content2 !== null && content2.controls.length > 0;
  })) {
    const path = "schemas/control/key-controls.json", keys = resource7(resources3, path, "Required control resource '".concat(path, "' was not found."));
    requireFormMutation(keys !== null, "Key control list '".concat(path, "' must contain a JSON array."));
    for (const rawKey of array4(keys)) {
      const key2 = nativeFormNodeString(rawKey);
      requireFormMutation(key2 !== null, "Key control list '".concat(path, "' contains an invalid type."));
      requireFormMutation(hasNativeFormText(key2) && !/[\\/]/.test(key2) && ![".", ".."].includes(key2), "'".concat(key2, "' is not a valid control type."));
    }
  }
  const contentAreaIds = [], direct2 = [], controlIds = [], requests = [];
  const buildContext = { ...context3, definition: object16(value) };
  for (let columnIndex = 0; columnIndex < columns.length; columnIndex++) {
    const column = columns[columnIndex], columnContent = requested[columnIndex];
    configureHeader(column, columnContent);
    const area = find(column, "nv_label", "section_content_area");
    requireFormMutation(area, "Section column must contain a section content area.");
    const areaId = id2(area, "Workflow form section content area");
    contentAreaIds.push(areaId);
    let parent = area, parentId = areaId, gridColumns = null;
    const onlyControl = columnContent?.controls.length === 1 ? elementObject(columnContent.controls[0]) : void 0;
    const ownGrid = onlyControl !== void 0 && Object.hasOwn(onlyControl, "type") && elementString(onlyControl.type) === "flex_grid";
    if (templateId === "1-column" && columnContent !== null && columnContent.controls.length > 0 && !ownGrid) {
      gridColumns = columnContent.controls.length > 8 ? 3 : 2;
      let grid = reused && area.children != null ? single2(array4(area.children).filter(record29).filter(function(control) {
        return control.type === "flex_grid";
      })) : void 0;
      if (!grid) {
        grid = gridTemplate(gridColumns, resources3, nextId);
        requireFormMutation(grid.children != null, "Grid template must contain a children array.");
        array4(grid.children);
        array4(area.children).push(grid);
      }
      parent = grid;
      parentId = id2(grid, "Workflow form grid");
    }
    requireFormMutation(parent.children != null, "Section control parent must contain a children array.");
    const target6 = array4(parent.children);
    for (let index3 = 0; index3 < (columnContent?.controls.length ?? 0); index3++) {
      const raw3 = elementObject(columnContent.controls[index3]), hasField = hasNativeFormText(raw3.field);
      let label = hasNativeFormText(raw3.nv_label) ? trimNativeFormText(raw3.nv_label) : null;
      if (hasField) {
        requireFormMutation(context3.trustedListFields, "A workflow form list field requires a datalist Context Frame.");
        label = "field_" + resolveDataListFormField(context3.trustedListFields, raw3.field).FieldName;
      }
      if (reused && label !== null) {
        const found = find(section, "nv_label", label);
        if (found) {
          controlIds.push(id2(found, "Existing workflow form control"));
          continue;
        }
      }
      requireFormMutation(!reused || label !== null, "A resumable section requires every retried control to specify nv_label. (Parameter 'contents')");
      if (gridColumns !== null && !hasField)
        requireFormMutation(hasNativeFormText(raw3.type), "Each control must specify a non-empty type. (Parameter 'control')");
      const oneRow = gridColumns !== null && (hasField || ["list", "collection", "comments", "kanban", "table-v2", "textarea", "richtext"].includes(trimNativeFormText(raw3.type)));
      const field3 = fieldControl2(raw3, context3.trustedListFields, nextId, oneRow);
      if (field3) {
        target6.push(field3);
        const controlId = id2(field3, "Workflow form list field control");
        direct2.push({ ParentControlId: parentId, DisplayIndex: index3, Id: controlId });
        controlIds.push(controlId);
        continue;
      }
      const built = await buildFormControlWithIdAllocator(raw3, index3, { Kind: "parent", Id: parentId }, parentId, oneRow, resources3, nextId, buildContext, typeof parent.type === "string" ? parent.type : null);
      if (built.directControl) {
        target6.push(built.directControl);
        requireFormMutation(built.directControlId !== null, "Direct control build did not return an ID.");
        direct2.push({ ParentControlId: parentId, DisplayIndex: index3, Id: built.directControlId });
        controlIds.push(built.directControlId);
      }
      requests.push(...built.requests);
    }
  }
  requireFormMutation(reused || children3.length > 0, "Workflow form content container must contain a trailing standard item.");
  if (!reused)
    children3.splice(content ? children3.length - 1 : index2, 0, section);
  let sectionId;
  try {
    sectionId = id2(section, "Workflow form section");
  } catch (error2) {
    return { definition, requests, error: { message: error2.message, after: requests.length ? "children" : "definition" } };
  }
  if (!requests.length)
    return { definition, requests, content: { sectionId, reused, ids: contentAreaIds, controlIds } };
  return { definition, requests, state: {
    SectionId: sectionId,
    Reused: reused,
    ContentAreaIds: contentAreaIds,
    Direct: direct2,
    ExistingControlIds: controlIds,
    DelegatedControlCount: requests.length
  } };
}

// dist/core/domains/workflow/form-state.js
var record30 = function(value) {
  return value != null && typeof value === "object" && !Array.isArray(value);
};
function project(value) {
  requireFormMutation(record30(value), "Every form child must be a control object.");
  const id10 = typeof value.id === "string" && value.id.trim() ? value.id : void 0;
  const type2 = typeof value.type === "string" && value.type.trim() ? value.type : void 0;
  requireFormMutation(id10, "Form object must contain a non-empty id.");
  requireFormMutation(type2, "Form object must contain a non-empty type.");
  return { id: id10, type: type2, label: value.label ?? null, nv_label: value.nv_label ?? null, children: Array.isArray(value.children) ? value.children.map(project) : [] };
}
function result(definition) {
  requireFormMutation(record30(definition.formdef) && Array.isArray(definition.formdef.children), "Workflow Form must contain a children array.");
  return { definition, content: { initialized: true, title: definition.title, formType: definition.type, controls: definition.formdef.children.map(project) } };
}
function initializeWorkflowFormWithIdAllocator(input2, nextId) {
  const name = text(input2.name, "formName").trim();
  requireFormMutation([1, 2, 5].includes(input2.type), "Form type must be 1 (request), 2 (task), or 5 (print).");
  if (input2.reservedId != null && input2.existing != null) {
    const definition2 = structuredClone(object(input2.existing, "form"));
    requireFormMutation(definition2.id === input2.reservedId && record30(definition2.formdef) && Array.isArray(definition2.formdef.children), "Reserved Form state has an invalid identity or structure.");
    return result(definition2);
  }
  const file2 = input2.sampleFile?.trim() || "default.json";
  requireFormMutation(!/[\\/]/.test(file2) && file2 !== "." && file2 !== "..", "sampleFile must be a file name in samples/workflow/form.");
  const path = "samples/workflow/form/".concat(file2), definition = structuredClone(object(JSON.parse(requireFixedResource(input2.resources, path, "Sample").content), path));
  requireFormMutation(record30(definition.formdef), "Workflow form sample '".concat(file2, "' must contain a formdef object."));
  if (input2.reservedId == null)
    regenerateFormSampleIds(definition, nextId);
  else {
    let collect2 = function(value) {
      if (Array.isArray(value)) {
        value.forEach(collect2);
        return;
      }
      if (!record30(value))
        return;
      if (typeof value.id === "string" && !ids.has(value.id))
        ids.set(value.id, nextId());
      Object.values(value).forEach(collect2);
    }, rewrite = function(value) {
      if (Array.isArray(value)) {
        value.forEach(function(child2, index2) {
          if (typeof child2 === "string" && ids.has(child2))
            value[index2] = ids.get(child2);
          else
            rewrite(child2);
        });
        return;
      }
      if (!record30(value))
        return;
      for (const [key2, child2] of Object.entries(value))
        if (typeof child2 === "string" && ids.has(child2))
          value[key2] = ids.get(child2);
        else
          rewrite(child2);
    };
    const ids = /* @__PURE__ */ new Map();
    collect2(definition);
    if (typeof definition.id === "string")
      ids.set(definition.id, input2.reservedId);
    rewrite(definition);
    definition.id = input2.reservedId;
  }
  const titles = /* @__PURE__ */ new Map([["page_title_text", name], ["page_title_description", input2.description?.trim() ?? ""]]);
  function headings(value) {
    if (Array.isArray(value)) {
      value.forEach(headings);
      return;
    }
    if (!record30(value))
      return;
    const label = typeof value.nv_label === "string" ? value.nv_label : void 0, heading = label === void 0 ? void 0 : titles.get(label);
    if (heading !== void 0) {
      if (record30(value.attrs) && record30(value.attrs.headc) && record30(value.attrs.headc.title))
        value.attrs.headc.title.value = heading;
      titles.delete(label);
    }
    if (Array.isArray(value.children))
      headings(value.children);
  }
  headings(definition.formdef);
  definition.type = input2.type;
  definition.title = name;
  definition.formdef.pagetype = input2.type;
  definition.formdef.title = name;
  return result(definition);
}

// dist/core/domains/workflow/designer-lint.js
var record31 = function(value) {
  return value !== void 0 && value !== null && typeof value === "object" && !Array.isArray(value);
};
var rows3 = function(value) {
  return Array.isArray(value) ? value : [];
};
var nonempty7 = function(value) {
  return typeof value === "string" && value.trim().length > 0;
};
var stencil2 = function(node2) {
  return record31(node2) && record31(node2.stencil) && nonempty7(node2.stencil.id) ? node2.stencil.id : null;
};
var escape3 = function(key2) {
  return key2.replaceAll("~", "~0").replaceAll("/", "~1");
};
function lintApprovalDesignerGraph(graph, context3 = {}) {
  const { variables: variables6, fieldNamesByNodeId, pageTypesById } = context3;
  assertJson(graph);
  const diagnostics = [];
  const registry = record31(variables6) && Array.isArray(variables6.basic) ? new Set(variables6.basic.filter(record31).map(function(value) {
    return value.id;
  })) : void 0;
  const rootById = new Map(graph.filter(record31).map(function(node2) {
    return [node2.id, node2];
  }));
  const flowTargets = /* @__PURE__ */ new Map();
  for (const node2 of graph) {
    if (!record31(node2) || stencil2(node2) !== "SequenceFlow" || !record31(node2.source) || !record31(node2.target) || !record31(node2.properties) || node2.properties.name !== "body")
      continue;
    if (!nonempty7(node2.source.id) || !nonempty7(node2.target.id))
      continue;
    const targets = flowTargets.get(node2.source.id) ?? /* @__PURE__ */ new Set();
    targets.add(node2.target.id);
    flowTargets.set(node2.source.id, targets);
  }
  const seen = /* @__PURE__ */ new Set();
  const nodeTypeCounts = /* @__PURE__ */ new Map();
  const checkedContentListNodeIds = [];
  function check(item3, nodeIndex, path) {
    const node2 = record31(item3) ? item3 : {}, nodeType = stencil2(item3);
    const nodeId = nonempty7(node2.id) ? node2.id : null;
    const report2 = function(pointer2, expected, actual, hint, severity = "error") {
      diagnostics.push({
        nodeIndex,
        nodeId,
        nodeType,
        path: pointer2,
        expected,
        severity,
        hint,
        actual: actual === void 0 ? "missing" : actual !== null && typeof actual === "object" ? Array.isArray(actual) ? "array" : "object" : typeof actual === "string" ? actual.slice(0, 256) : actual
      });
    };
    const propertyPath2 = path + "/properties";
    const props = record31(node2.properties) ? node2.properties : {};
    if (nodeType)
      nodeTypeCounts.set(nodeType, (nodeTypeCounts.get(nodeType) ?? 0) + 1);
    else
      report2(path + "/stencil/id", "node type", void 0, "Use the stencil.id from the Designer definition.");
    if (!nodeId || seen.has(nodeId))
      report2(path + "/id", "unique node ID", node2.id, "Use unique IDs across the graph and LoopBody children.");
    if (nodeId)
      seen.add(nodeId);
    if (pageTypesById && ["StartNoneEvent", "MultiAssignmentTask", "CandidateTask"].includes(nodeType ?? "") && nonempty7(props.taskurl)) {
      const pageType = nodeType === "StartNoneEvent" ? 1 : 2;
      if (pageTypesById.get(props.taskurl.trim().toLowerCase()) !== pageType)
        report2(propertyPath2 + "/taskurl", "ID of a prepared form of type ".concat(pageType), props.taskurl, "Set the matching form ID explicitly or update the node binding.");
    }
    if (nodeType === "Loop") {
      const ref = node2.bodyRef;
      const body = nonempty7(ref) ? rootById.get(ref) : void 0;
      if (!body || stencil2(body) !== "LoopBody") {
        report2(path + "/bodyRef", "top-level LoopBody ID", node2.bodyRef, "Set bodyRef on the Loop node itself.");
      } else if (nodeId && !flowTargets.get(nodeId)?.has(ref)) {
        report2(path + "/bodyRef", "Loop → LoopBody SequenceFlow named body", node2.bodyRef, "Add a top-level SequenceFlow from this Loop to its paired LoopBody with properties.name set to body.", "warning");
      }
    }
    if (nodeType === "LoopBody" && !rows3(node2.children).length)
      report2(path + "/children", "nonempty array of nodes and SequenceFlows", node2.children, "Place the loop contents in LoopBody.children.");
    function checkChoice(value, pointer2, choices) {
      if (typeof value !== "string" || !choices.includes(value))
        report2(pointer2, choices.join(" | "), value, "Use the wire value from the node Schema.");
    }
    if (nodeType === "GenerateDocument") {
      checkChoice(props.generateType, propertyPath2 + "/generateType", ["pdf", "word"]);
      if (record31(props.saveToVariable))
        checkChoice(props.saveToVariable.prefix, propertyPath2 + "/saveToVariable/prefix", ["__variables_"]);
    }
    if (nodeType === "QueryData" && record31(props.result))
      checkChoice(props.result.type, propertyPath2 + "/result/type", ["single", "multiple"]);
    if (nodeType === "ContentList") {
      checkChoice(props.type, propertyPath2 + "/type", ["add", "edit", "remove"]);
      if (props.listtype !== void 0)
        checkChoice(props.listtype, propertyPath2 + "/listtype", ["current", "select"]);
      const fieldValue = nodeId && fieldNamesByNodeId && Object.hasOwn(fieldNamesByNodeId, nodeId) ? fieldNamesByNodeId[nodeId] : void 0;
      if (nodeId && Array.isArray(fieldValue)) {
        checkedContentListNodeIds.push(nodeId);
        const fields2 = new Set(fieldValue);
        rows3(props.listdatas).forEach(function(entry, i) {
          if (record31(entry) && (!nonempty7(entry.Columns) || !fields2.has(entry.Columns)))
            report2("".concat(propertyPath2, "/listdatas/").concat(i, "/Columns"), "FieldName from the target list", entry.Columns, "Use a FieldName from the target list metadata, including its original casing.");
        });
      }
    }
    function inspect(value, pointer2, inArray = false) {
      if (Array.isArray(value)) {
        value.forEach(function(child2, i) {
          return inspect(child2, pointer2 + "/" + i, true);
        });
      } else if (record31(value)) {
        if (value.type === "expr" && nonempty7(value.exprType)) {
          if ((inArray || nodeType === "GenerateDocument" && /^\/templateFiles\/\d+\/fields\/\d+\/value\/value$/.test(pointer2.slice(propertyPath2.length))) && !nonempty7(value.name))
            report2(pointer2 + "/name", "expression display name", value.name, "Copy the canonical display name from the Formula resource or the source Designer expression.");
          if (!nonempty7(value.valueType))
            report2(pointer2 + "/valueType", "nonempty expression value type", value.valueType, "Copy the type from the referenced variable or field.");
          if (value.exprType === "variable" && registry && (!nonempty7(value.id) || !registry.has(value.id)))
            report2(pointer2 + "/id", "variables.basic ID", value.id, "Bind the expression to a declared Workflow variable.");
        }
        for (const [key2, child2] of Object.entries(value))
          inspect(child2, pointer2 + "/" + escape3(key2));
      }
    }
    inspect(props, propertyPath2);
    rows3(node2.children).forEach(function(child2, i) {
      return check(child2, nodeIndex, "".concat(path, "/children/").concat(i));
    });
  }
  graph.forEach(function(node2, i) {
    return check(node2, i, "/childshapes/" + i);
  });
  return {
    valid: diagnostics.every(function(issue3) {
      return issue3.severity !== "error";
    }),
    diagnostics,
    nodeTypeCounts: Object.fromEntries(nodeTypeCounts),
    coverage: { variables: registry !== void 0, checkedContentListNodeIds }
  };
}

// dist/core/domains/form/native-control-tool-support.js
var NativeControlOperationKind;
(function(NativeControlOperationKind2) {
  NativeControlOperationKind2[NativeControlOperationKind2["Create"] = 0] = "Create";
  NativeControlOperationKind2[NativeControlOperationKind2["Update"] = 1] = "Update";
})(NativeControlOperationKind || (NativeControlOperationKind = {}));

// dist/core/domains/form/native-sublist-configuration.js
var NativeSublistFieldControlMapping = class {
  Default;
  Allowed;
  constructor(Default, Allowed) {
    this.Default = Default;
    this.Allowed = Allowed;
  }
};
var nativeSublistFieldReferenceJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.SublistConfigureTool+FieldReference",
  constructorParameters: true,
  members: ["Id", "Name", "Type", "ControlId", "ControlType"].map(function(name) {
    return { name, type: { kind: "string" } };
  })
};
var nativeSublistFieldControlMappings = /* @__PURE__ */ new Map([
  ["text", new NativeSublistFieldControlMapping("input", ["input", "textarea", "richtext", "radio", "checkbox", "hyperlink", "rate", "calculated"])],
  ["number", new NativeSublistFieldControlMapping("input_number", ["input_number", "percent", "currency", "rate", "calculated"])],
  ["boolean", new NativeSublistFieldControlMapping("switch", ["switch", "calculated"])],
  ["date", new NativeSublistFieldControlMapping("datepicker", ["datepicker", "time", "calculated"])],
  ["metadata", new NativeSublistFieldControlMapping("metadata", ["metadata", "calculated"])],
  ["mutiple-metadata", new NativeSublistFieldControlMapping("mutiple-metadata", ["mutiple-metadata", "calculated"])],
  ["user", new NativeSublistFieldControlMapping("identity-picker", ["identity-picker", "calculated"])],
  ["costcenter", new NativeSublistFieldControlMapping("cost-center-picker", ["cost-center-picker", "calculated"])],
  ["groupselect", new NativeSublistFieldControlMapping("organization-picker", ["organization-picker", "calculated"])],
  ["location", new NativeSublistFieldControlMapping("location-picker", ["location-picker", "calculated"])],
  ["file", new NativeSublistFieldControlMapping("file-upload", ["file-upload", "calculated"])],
  ["lookup", new NativeSublistFieldControlMapping("lookup", ["lookup", "calculated"])],
  ["img", new NativeSublistFieldControlMapping("icon-upload", ["icon-upload", "signer", "calculated"])],
  ["signature", new NativeSublistFieldControlMapping("signer", ["signer"])],
  ["vacation", new NativeSublistFieldControlMapping("vacation", ["vacation"])]
]);
var nativeSublistSupportedFieldTypes = [...nativeSublistFieldControlMappings.keys()];
var nativeSublistSupportedControlTypes = [...new Set([...nativeSublistFieldControlMappings.values()].flatMap(function(mapping2) {
  return [...nativeListObject(mapping2.Allowed)];
}))];

// dist/core/domains/workflow/standard-sublist.js
var standaloneFieldTypes = /* @__PURE__ */ new Set(["text", "number", "boolean", "date", "file"]);
function buildStandardWorkflowSublist(configuration2, variables6, resources3, nextId) {
  const input2 = exact(configuration2, ["binding", "label"], ["readonly"], "sublist");
  const binding3 = text(input2.binding, "sublist.binding");
  const label = text(input2.label, "sublist.label");
  requireValue(input2.readonly === void 0 || typeof input2.readonly === "boolean", "InvalidSublistReadonly", binding3);
  const variable5 = variables6.basic.find(function(entry) {
    return entry.id === binding3 && entry.type === "list";
  });
  const reference = variable5 && variables6.listref.find(function(entry) {
    return entry.id === variable5.value;
  });
  requireValue(reference && reference.fields.length > 0 && reference.fields.length <= 50, "WorkflowSublistBindingRequired", binding3);
  const readonly = input2.readonly === true;
  const control = initializeFormControlWithIdAllocator("list", resources3, nextId);
  const id10 = text(control.id, "sublist.id");
  Object.assign(control, { binding: binding3, label, readonly, displayLabel: [null, true] });
  const attrs = object(control.attrs, "sublist.attrs");
  const listFields = reference.fields.map(function(field3) {
    const controlType2 = nativeSublistFieldControlMappings.get(field3.type)?.Default;
    requireValue(controlType2 && standaloneFieldTypes.has(field3.type), "WorkflowSublistFieldRequiresDedicatedConfiguration", field3.id);
    const editor = initializeFormControlWithIdAllocator(controlType2, resources3, nextId);
    Object.assign(editor, { binding: field3.id, label: field3.name, readonly });
    Object.assign(object(editor.attrs, "sublist.editor.attrs"), {
      list_field: true,
      list_field_binding: binding3,
      list_control_id: id10
    });
    const result2 = validateCompactControlSubtree(editor, { resources: resources3 });
    requireValue(result2.valid, "WorkflowSublistEditorInvalid", "".concat(field3.id, ": ").concat(result2.issues.map(function(issue3) {
      return issue3.message;
    }).join(", ")));
    return { idx: nextId(), id: field3.id, name: field3.name, type: field3.type, editable: !readonly, control: editor };
  });
  Object.assign(attrs, {
    "list-pattern": "standard",
    "list-fields": listFields,
    "list-variables": listFields.map(function({ control: editor, ...metadata2 }) {
      return metadata2;
    }),
    list_row_disable_add: readonly,
    list_row_disable_remove: readonly
  });
  return control;
}

// dist/core/domains/workflow/local-draft.js
var guid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
var optionalText = function(value, path) {
  return value === void 0 ? void 0 : text(value, path);
};
async function prepareLocalApprovalWorkflow(input2, resources3, nextId, compileComponent) {
  assertJson(input2);
  const { workflow: workflow4, variables: variables6, forms, childshapes, graphMode, approvalSteps } = exact(input2, ["workflow", "variables", "forms"], ["childshapes", "graphMode", "approvalSteps"], "workflowInput");
  requireValue(approvalSteps === void 0 || childshapes === void 0 && graphMode !== "designer", "InvalidWorkflowGraphMode", "workflowInput.approvalSteps");
  requireValue(graphMode === void 0 || graphMode === "builder" || graphMode === "designer", "InvalidWorkflowGraphMode", "workflowInput.graphMode");
  const designer = graphMode === "designer";
  requireValue(!designer || childshapes !== void 0, "InvalidWorkflowGraph", "workflowInput.childshapes");
  const metadata2 = exact(workflow4, ["key", "name", "description", "workflowType"], [], "workflowInput.workflow");
  requireValue(metadata2.workflowType === 2, "InvalidWorkflowType", "workflowInput.workflow.workflowType");
  requireValue(typeof metadata2.description === "string", "InvalidString", "workflowInput.workflow.description");
  const legacyVariables = designer ? object(variables6, "workflowInput.variables") : void 0;
  const inputVariables = legacyVariables && !Object.hasOwn(legacyVariables, "tempVars") ? { ...legacyVariables, tempVars: [] } : variables6;
  const root = initializeWorkflowDefinition({
    workflow: { key: text(metadata2.key, "workflow.key"), name: text(metadata2.name, "workflow.name"), description: metadata2.description, workflowType: 2 },
    variables: inputVariables
  }, resources3);
  const registry = root.definitionJson.variables;
  const variableLabels = new Map(registry.basic.map(function(variable5) {
    return [variable5.id, variable5.name];
  }));
  requireValue(Array.isArray(forms) && forms.length >= (designer ? 1 : 2) && forms.length <= 64, "WorkflowApprovalFormsRequired", "workflowInput.forms");
  requireValue(childshapes === void 0 || Array.isArray(childshapes) && childshapes.length > 0, "InvalidWorkflowGraph", "workflowInput.childshapes");
  const pages = [];
  const omittedControls = [];
  const omissionKeys = /* @__PURE__ */ new Set();
  const reservedIds = /* @__PURE__ */ new Set();
  const formInputs = forms.map(function(entry, index2) {
    const path = "workflowInput.forms[" + index2 + "]";
    const { id: id10, name, type: type2, sampleFile, description, sections, copyFrom } = exact(entry, ["name", "type"], ["id", "description", "sampleFile", "sections", "copyFrom"], path);
    requireValue(type2 === 1 || type2 === 2 || type2 === 5, "InvalidWorkflowFormType", path + ".type");
    const formId = id10 === void 0 ? nextId() : text(id10, path + ".id");
    requireValue(guid.test(formId) && !reservedIds.has(formId.toLowerCase()), "InvalidWorkflowFormId", path + ".id");
    reservedIds.add(formId.toLowerCase());
    requireValue(sections === void 0 || Array.isArray(sections) && sections.length <= 64, "InvalidWorkflowFormSections", path + ".sections");
    requireValue(description === void 0 || typeof description === "string", "InvalidString", path + ".description");
    requireValue(copyFrom === void 0 || type2 !== 1 && sampleFile === void 0 && description === void 0, "WorkflowFormCopyConflict", path);
    return {
      path,
      formId,
      name: text(name, path + ".name"),
      type: type2,
      description: description ?? "",
      sampleFile: optionalText(sampleFile, path + ".sampleFile"),
      copyFrom: optionalText(copyFrom, path + ".copyFrom"),
      sections: sections ?? []
    };
  });
  requireValue(formInputs.filter(function(form3) {
    return form3.type === 1;
  }).length === 1 && (designer || formInputs.some(function(form3) {
    return form3.type === 2;
  })), "WorkflowApprovalFormsRequired", designer ? "provide one request form" : "provide one request form and at least one task form");
  for (const form3 of formInputs) {
    let definition;
    if (form3.copyFrom !== void 0) {
      const source2 = pages.find(function(page2) {
        return page2.id === form3.copyFrom;
      });
      requireValue(source2 && form3.type !== 1, "WorkflowFormCopySourceRequired", form3.path + ".copyFrom");
      const copied = copyWorkflowForm(source2, form3.name.trim(), form3.type, form3.formId);
      assertJson(copied);
      definition = copied;
    } else {
      definition = initializeWorkflowFormWithIdAllocator({
        name: form3.name,
        type: form3.type,
        description: form3.description,
        reservedId: form3.formId,
        sampleFile: form3.sampleFile ?? null,
        resources: resources3
      }, nextId).definition;
    }
    const sectionKeys = /* @__PURE__ */ new Set();
    for (const rawSection of form3.sections) {
      const { templateId, sectionKey, contents } = exact(rawSection, ["templateId", "contents"], ["sectionKey"], form3.path + ".sections");
      assertJson(contents);
      const key2 = optionalText(sectionKey, form3.path + ".sectionKey") ?? null;
      requireValue(key2 === null || !sectionKeys.has(key2), "DuplicateWorkflowFormSection", form3.path + ".sectionKey");
      if (key2 !== null)
        sectionKeys.add(key2);
      const checked = checkSectionInput(contents, form3.path, registry);
      omittedControls.push(...checked.omitted.map(function(item3) {
        return { formName: form3.name, ...item3 };
      }));
      const prepared = await prepareFormSectionWithIdAllocator(definition, text(templateId, form3.path + ".templateId"), checked.contents, key2, resources3, nextId, {
        workflowContext: { kind: "workflow", workflowVariables: registry },
        variableLabels,
        compileComponent,
        buildStandardSublist: function(configuration2) {
          return buildStandardWorkflowSublist(configuration2, registry, resources3, nextId);
        }
      });
      requireValue(!prepared.error, "WorkflowFormConstructionFailed", prepared.error?.message ?? form3.path);
      definition = prepared.definition;
      for (const request of prepared.requests) {
        const placement3 = request.resumeData;
        const controlType2 = placement3.Type ?? "unknown";
        const omissionKey = placement3.Kind === "property" ? placement3.ControlId ?? placement3.NvLabel ?? "".concat(placement3.ParentControlId, ":").concat(placement3.DisplayIndex) : "".concat(placement3.ParentControlId, ":").concat(placement3.DisplayIndex, ":").concat(placement3.NvLabel ?? "");
        const uniqueOmissionKey = "".concat(form3.formId, ":").concat(omissionKey, ":").concat(controlType2);
        if (omissionKeys.has(uniqueOmissionKey))
          continue;
        omissionKeys.add(uniqueOmissionKey);
        omittedControls.push({
          formName: form3.name,
          controlType: controlType2,
          controlKey: placement3.NvLabel,
          requiredAgent: request.agentType,
          reason: "This local create path has no ".concat(request.agentType, " artifact handoff.")
        });
        if (placement3.Kind === "property" && placement3.ControlId !== null)
          removeControlById(definition, placement3.ControlId);
      }
    }
    const validated = validateWorkflowFormDefinition(definition, { resources: resources3 }, registry);
    if (!validated.valid)
      throw new WorkflowFormValidationError(form3.formId, validated.issues);
    pages.push(validated.definition);
  }
  let graph = childshapes;
  if (approvalSteps !== void 0) {
    requireValue(Array.isArray(approvalSteps) && approvalSteps.length > 0 && approvalSteps.length <= 64, "InvalidApprovalSteps", "workflowInput.approvalSteps");
    const template = function(type2) {
      return JSON.parse(requireFixedResource(resources3, "samples/workflow/node/".concat(type2, "/default.json"), "Sample").content);
    };
    const make = function(type2) {
      const node2 = template(type2), id10 = nextId();
      node2.id = id10;
      node2.resourceid = id10;
      delete node2.incoming;
      delete node2.outgoing;
      delete node2.source;
      delete node2.target;
      return node2;
    };
    const start = make("StartNoneEvent"), end = make("EndNoneEvent");
    start.properties.taskurl = pages.find(function(page2) {
      return page2.type === 1;
    }).id;
    const tasks = approvalSteps.map(function(raw3, index2) {
      const step = exact(raw3, ["name", "taskFormId", "assignments"], [], "approvalSteps[".concat(index2, "]"));
      const taskFormId = text(step.taskFormId, "taskFormId");
      requireValue(pages.some(function(page2) {
        return page2.type === 2 && page2.id === taskFormId;
      }), "WorkflowTaskFormRequired", taskFormId);
      requireValue(Array.isArray(step.assignments) && step.assignments.length > 0, "WorkflowAssignmentRequired", "approvalSteps[".concat(index2, "]"));
      const task2 = make("MultiAssignmentTask");
      task2.properties.name = text(step.name, "name");
      task2.properties.taskurl = taskFormId;
      task2.properties.usertaskassignment = structuredClone(step.assignments);
      return task2;
    });
    const nodes2 = [start, ...tasks, end];
    nodes2.forEach(function(node2, index2) {
      node2.position = { x: index2 * 200, y: 0 };
    });
    const refs2 = function(node2) {
      return { id: node2.id, resourceid: node2.resourceid };
    };
    const routes = nodes2.slice(1).map(function(target6, index2) {
      const source2 = nodes2[index2], route = make("SequenceFlow");
      source2.outgoing = [refs2(route)];
      target6.incoming = [refs2(route)];
      route.source = refs2(source2);
      route.target = refs2(target6);
      return route;
    });
    graph = [...nodes2, ...routes];
  }
  const body = {
    variables: registry,
    pageurls: pages,
    childshapes: graph === void 0 ? [] : structuredClone(graph),
    workflowType: 2,
    graphver: 2
  };
  normalizeWorkflowAgentInputs(body.childshapes, resources3);
  const lint = designer ? lintApprovalDesignerGraph(childshapes, {
    variables: registry,
    pageTypesById: new Map(pages.map(function(page2) {
      return [page2.id.toLowerCase(), page2.type];
    }))
  }) : void 0;
  if (lint && !lint.valid)
    throw new WorkflowGraphValidationError("WorkflowDesignerLintFailed", lint.diagnostics, "The supplied Designer graph failed local lint checks.");
  const definitionJson = graph === void 0 || designer ? body : withSequentialApprovalLayoutIfMissing(body);
  if (graph === void 0 || designer)
    validateWorkflowForms(pages, registry, false, { resources: resources3 });
  else
    validateFinalizedApprovalDefinitionStages(definitionJson, { resources: resources3 }, createWorkflowDefinitionValidationContext(definitionJson, { resources: resources3 }));
  return deepFreeze({
    definition: { ...root, definitionJson },
    validation: {
      formsValidated: true,
      graphValidated: graph !== void 0 && !designer,
      requestedControlsComplete: omittedControls.length === 0,
      ...lint ? { designerLint: lint, productValidation: "Unknown" } : {}
    },
    nativeSubmit: false,
    formalIdentity: null,
    ...omittedControls.length ? { omittedControls } : {}
  });
}
function checkSectionInput(contents, path, variables6) {
  requireValue(Array.isArray(contents), "InvalidWorkflowFormSectionContents", path);
  const filtered = [], omitted = [];
  for (const [columnIndex, column] of contents.entries()) {
    if (column === null) {
      filtered.push(null);
      continue;
    }
    const { controls: controls3, title, description } = exact(column, ["controls"], ["title", "description"], path + ".contents");
    requireValue((title === void 0 || typeof title === "string") && (description === void 0 || typeof description === "string") && Array.isArray(controls3) && controls3.length <= 64, "InvalidWorkflowFormSectionContents", path);
    const supported = [];
    for (const rawControl of controls3) {
      const control = exact(rawControl, ["type"], ["properties", "requirement", "placeholder", "nv_label", "sublist", "componentSource", "title"], path + ".control");
      const type2 = canonicalFormControlType(text(control.type, path + ".control.type").trim());
      requireValue(control.sublist === void 0 || type2 === "list", "InvalidWorkflowSublistControl", path + ".control");
      if (isUnsupportedWorkflowFormControlType(type2)) {
        omitted.push({
          controlType: type2,
          controlKey: typeof control.nv_label === "string" ? control.nv_label : null,
          reason: "This control type is not supported on Workflow Forms."
        });
        continue;
      }
      const properties2 = control.properties;
      if (properties2 !== void 0) {
        requireValue(Array.isArray(properties2), "InvalidWorkflowFormControlProperties", path);
        for (const rawProperty of properties2) {
          const { path: pointer2, value } = exact(rawProperty, ["path", "value"], [], path + ".properties");
          requireValue(typeof pointer2 === "string" && !pointer2.split("/").some(function(part2) {
            return ["__proto__", "prototype", "constructor"].includes(part2);
          }), "UnsafeWorkflowFormProperty", path + ".properties");
          if (pointer2 === "/binding") {
            const binding3 = text(value, path + ".control.binding");
            const registered = binding3.startsWith("__filter_") ? variables6.filter.some(function(variable5) {
              return variable5.id === binding3.slice(9);
            }) : binding3.startsWith("__temp_") ? variables6.tempVars.some(function(variable5) {
              return variable5.id === binding3.slice(7);
            }) : [...variables6.basic, ...variables6.listref].some(function(variable5) {
              return variable5.id === binding3;
            });
            requireValue(registered, "WorkflowFormVariableNotFound", path + ".control.binding");
          }
        }
      }
      if (type2 === "lookup" || type2 === "lookup-list")
        validateLookupControl(control, type2, path + ".contents[".concat(columnIndex, "]"), variables6);
      if (control.title !== void 0) {
        requireValue(type2 === "heading" && typeof control.title === "string" && control.requirement === void 0 && control.componentSource === void 0 && properties2 === void 0, "InvalidWorkflowHeading", path + ".control.title");
        supported.push({
          type: type2,
          ...typeof control.nv_label === "string" ? { nv_label: control.nv_label } : {},
          ...typeof control.placeholder === "string" ? { placeholder: control.placeholder } : {},
          properties: [{ path: "/attrs/headc/title/value", value: control.title }]
        });
        continue;
      }
      requireValue(control.componentSource === void 0 || type2 === "codein" && typeof control.componentSource === "string" && properties2 === void 0 && control.requirement === void 0, "InvalidWorkflowComponentSource", path + ".control");
      supported.push(rawControl);
    }
    const filteredColumn = { controls: supported };
    if (title !== void 0)
      filteredColumn.title = title;
    if (description !== void 0)
      filteredColumn.description = description;
    filtered.push(filteredColumn);
  }
  return { contents: filtered, omitted };
}
function controlProperty(control, pointer2) {
  if (!Array.isArray(control.properties))
    return void 0;
  const match = control.properties.find(function(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value) && value.path === pointer2 && Object.hasOwn(value, "value");
  });
  return match?.value;
}
function validateLookupControl(control, type2, path, variables6) {
  const binding3 = controlProperty(control, "/binding"), appId = controlProperty(control, "/attrs/appid");
  const listSetId = controlProperty(control, "/attrs/listsetid"), listId = controlProperty(control, "/attrs/listid");
  const listField = controlProperty(control, "/attrs/listfield");
  requireValue(typeof binding3 === "string" && typeof appId === "number" && Number.isInteger(appId) && appId > 0 && typeof listSetId === "string" && listSetId.length > 0 && typeof listId === "string" && typeof listField === "string" && listField.length > 0, "WorkflowFormLookupMetadataRequired", path + ".properties");
  const source2 = variables6.basic.find(function(variable5) {
    return variable5.id === binding3;
  });
  requireValue(source2?.type === "lookup" && source2.value !== void 0 && source2.value !== null && typeof source2.value === "object" && !Array.isArray(source2.value) && source2.value.ListID === listId, "WorkflowFormLookupBindingInvalid", path + ".properties");
  const reference = source2.value;
  requireValue(reference.AppID === appId && reference.ListSetID === listSetId, "WorkflowFormLookupBindingInvalid", path + ".properties");
  if (type2 === "lookup-list") {
    const additionList = controlProperty(control, "/attrs/addition-list");
    const receiving = variables6.basic.find(function(variable5) {
      return variable5.id === additionList;
    });
    requireValue(typeof additionList === "string" && receiving?.type === "list" && typeof receiving.value === "string" && variables6.listref.some(function(list5) {
      return list5.id === receiving.value;
    }), "WorkflowFormLookupListBindingInvalid", path + ".properties");
  }
}
function removeControlById(root, id10) {
  if (Array.isArray(root)) {
    for (let index2 = root.length - 1; index2 >= 0; index2--) {
      const item3 = root[index2];
      if (item3 !== null && typeof item3 === "object" && !Array.isArray(item3) && item3.id === id10) {
        root.splice(index2, 1);
        return true;
      }
      if (item3 !== null && typeof item3 === "object" && !Array.isArray(item3) && Array.isArray(item3.children) && removeControlById(item3.children, id10))
        return true;
    }
  } else if (root !== null && typeof root === "object") {
    for (const value of Object.values(root))
      if (value !== null && typeof value === "object" && removeControlById(value, id10))
        return true;
  }
  return false;
}

// dist/core/control-behavior.js
var visibility = ["hidden", "show"];
var presets = [...visibility, "set_background", "set_border_color", "set_font_color"];
var displayActions = Object.freeze({
  H: visibility,
  HR: [...visibility, "readonly", "editable"],
  HSC: [...visibility, "style_class"],
  HSDI: [...visibility, "style_class", "dynamic_icon"],
  C: presets,
  CR: [...presets, "readonly", "editable"]
});
var ordinal3 = function(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
};
var child = function(value, key2) {
  if (value == null)
    return void 0;
  requireValue(typeof value === "object" && !Array.isArray(value), "InvalidControlSchemaStructure", key2);
  return value[key2];
};
var attributeProperties = function(schema3) {
  return child(child(child(schema3, "configurations"), "attrs"), "properties");
};
var displaySetting = function(properties2) {
  return child(properties2, "control_display") ?? child(properties2, "control_display_lite");
};
function inlineDeclaration(schema3) {
  const description = child(child(child(schema3, "configurations"), "children"), "description");
  if (typeof description !== "string" || !description.trimStart().startsWith("{"))
    return void 0;
  const properties2 = child(child(JSON.parse(description), "items"), "properties");
  return { types: child(child(properties2, "type"), "enum"), attrs: child(child(properties2, "attrs"), "properties") };
}
function readAllowedDynamicDisplayActions(properties2, inline = false) {
  const setting3 = displaySetting(properties2);
  if (child(setting3, inline ? "type" : "valueType") !== "array")
    return [];
  const profile = child(setting3, "displayRuleType");
  requireValue(profile == null || typeof profile === "string", "InvalidControlBehaviorMarker", "displayRuleType");
  return typeof profile === "string" && Object.hasOwn(displayActions, profile) ? [...displayActions[profile]] : [];
}
function readControlSchemaBehavior(schema3) {
  const controlTypes = child(schema3, "control_types");
  return Array.isArray(controlTypes) ? { controlTypes, allowedDynamicDisplayActions: readAllowedDynamicDisplayActions(attributeProperties(schema3)) } : void 0;
}
function collectCapabilities(schemas2, current) {
  const capabilities2 = /* @__PURE__ */ new Map();
  const add = function(type2, properties2, inline = false) {
    const actions2 = current ? readAllowedDynamicDisplayActions(properties2, inline) : [];
    const marker2 = current ? null : child(displaySetting(properties2), "displayRuleType");
    const validation2 = child(child(properties2, "control_validation"), "isControlValidation");
    requireValue(marker2 == null || typeof marker2 === "string", "InvalidControlBehaviorMarker", type2 + "/displayRuleType");
    requireValue(validation2 == null || typeof validation2 === "boolean", "InvalidControlBehaviorMarker", type2 + "/isControlValidation");
    if (!actions2.length && marker2 == null && validation2 !== true)
      return;
    const profile = current ? actions2.map(function(action2) {
      return "`" + action2 + "`";
    }).join(", ") || "None" : marker2 ?? "N";
    capabilities2.set(type2, { profile, validation: validation2 === true });
  };
  for (const { type: type2, schema: schema3 } of schemas2) {
    requireValue(typeof type2 === "string", "InvalidControlType", "type");
    requireValue(schema3 !== null && typeof schema3 === "object" && !Array.isArray(schema3), "InvalidControlSchemaStructure", type2);
    add(type2, attributeProperties(schema3));
    const declaration = inlineDeclaration(schema3);
    if (Array.isArray(declaration?.types)) {
      for (const inlineType of declaration.types)
        if (typeof inlineType === "string")
          add(inlineType, declaration.attrs, true);
    }
  }
  return capabilities2;
}
function generateControlBehaviorSummary(schemas2, newline = "\n") {
  return renderControlBehaviorSummary(schemas2, newline, false);
}
function renderControlBehaviorSummary(schemas2, newline, current) {
  requireValue(newline === "\n" || newline === "\r\n", "InvalidNewline", "newline");
  const capabilities2 = collectCapabilities(schemas2, current);
  const groups = /* @__PURE__ */ new Map();
  for (const [type2, capability] of [...capabilities2].sort(function([a], [b]) {
    return ordinal3(a, b);
  })) {
    const key2 = JSON.stringify([capability.profile, capability.validation]);
    const group2 = groups.get(key2) ?? { capability, types: [] };
    group2.types.push(type2);
    groups.set(key2, group2);
  }
  let summary = "## Control capabilities derived from Schema markers\n\n" + (current ? "This snapshot lists the exact actions allowed by the control Schemas and rule tool. Custom validation still requires a nonempty binding.\n\n| Control types | Allowed dynamic display actions | Custom validation |\n| --- | --- | --- |\n" : "This snapshot summary is generated from the control Schemas, not maintained separately. Use it to resolve each target's displayRuleType and custom validation support during planning; the display type table above defines the exact allowed actions. Validation still requires a nonempty binding.\n\n| displayRuleType | Custom validation | Control types |\n| --- | --- | --- |\n");
  for (const { capability, types: types2 } of [...groups.values()].sort(function(a, b) {
    return ordinal3(a.capability.profile, b.capability.profile) || Number(a.capability.validation) - Number(b.capability.validation);
  })) {
    const labels = types2.map(function(type2) {
      return "`" + type2 + "`";
    }).join(", "), validation2 = capability.validation ? "yes" : "no";
    summary += "| ".concat((current ? [labels, capability.profile, validation2] : [capability.profile, validation2, labels]).join(" | "), " |").concat(newline);
  }
  return summary;
}

// dist/core/domains/form/control-rules/index.js
var actionParameters = {
  hidden: "none",
  show: "none",
  readonly: "none",
  editable: "none",
  set_background: "color",
  set_border_color: "color",
  set_font_color: "color",
  style_class: "style",
  dynamic_icon: "icon"
};
var actionKinds = Object.keys(actionParameters);

// dist/core/builder-instructions.js
var paragraph = "\r\n\r\n";
function buildBuilderInstructions(binding3, documents, outputSchemaJson) {
  const source2 = new Map(documents.map(function(document) {
    return [ordinalIgnoreCaseKey(document.relativePath), document.content];
  }));
  const get2 = function(path) {
    const value = source2.get(ordinalIgnoreCaseKey(path));
    requireValue(value !== void 0, "MissingInstructionDocument", path);
    return value;
  };
  const outputContract = outputSchemaJson === null ? "# Output Contract\n\nRespond directly to the user in natural language. Do not return JSON, an outcome envelope, or protocol fields." : get2("prompts/common/output-contract.md").replaceAll("{{OUTPUT_SCHEMA}}", function() {
    return outputSchemaJson;
  });
  let outputProtocol = outputSchemaJson === null ? "# User-facing Response\n\nYour response is the visible main-chat reply. Write only natural language suitable for the user and allow it to stream normally. Use authorized Tools for internal control state; never describe Tool payloads or runtime protocol fields in the reply." : get2("prompts/common/output-protocol.md");
  let stateProtocol = outputProtocol;
  if (outputSchemaJson !== null) {
    outputProtocol += paragraph + get2("prompts/common/completion-result.md");
    stateProtocol += paragraph + get2("prompts/common/completion-state.md");
  }
  let authoritative = binding3.instructionResourcePaths.map(get2).join(paragraph);
  const summary = source2.get(ordinalIgnoreCaseKey("prompts/capabilities/control-behavior.generated.md"));
  if (summary !== void 0)
    authoritative += paragraph + summary;
  let instructions = get2(binding3.instructionPath);
  if (binding3.preloadedResourcePaths.length && binding3.toolNames.includes("get_builder_resource"))
    instructions += paragraph + "## Preloaded resource paths" + paragraph + "These exact resource-relative paths are included in this execution snapshot. Use authorized resource tools to read their content when needed; do not guess alternative paths." + paragraph + [...new Set(binding3.preloadedResourcePaths)].map(function(path) {
      return "- `" + path + "`";
    }).join("\n");
  const todos = source2.get(ordinalIgnoreCaseKey("prompts/capabilities/todos.md"));
  if (todos !== void 0)
    instructions += paragraph + todos;
  if (!isBuilderWhitespace(authoritative))
    instructions += paragraph + "## Preloaded authoritative resources" + paragraph + authoritative;
  const render = function(contract3, protocol) {
    return get2("prompts/common/main-instructions.md").replaceAll("{{COMMON_CORE_POLICY}}", function() {
      return binding3.includeSharedExecutionInstructions === false ? "" : get2("prompts/common/core-policy.md");
    }).replaceAll("{{UNIFIED_OUTPUT_PROTOCOL}}", function() {
      return protocol;
    }).replaceAll("{{EXECUTION_SOP}}", function() {
      return binding3.includeSharedExecutionInstructions === false ? "" : get2("prompts/common/execution-sop.md");
    }).replaceAll("{{AGENT_ROLE}}", function() {
      return binding3.role;
    }).replaceAll("{{AGENT_INSTRUCTION}}", function() {
      return instructions;
    }).replaceAll("{{RUN_CONTEXT}}", function() {
      return "Runtime identity, task input, dependencies, and authorized resources are supplied by AIContextProviders.";
    }).replaceAll("{{OUTPUT_CONTRACT}}", function() {
      return contract3;
    });
  };
  const normal = render(outputContract, outputProtocol);
  return { instructions: normal, stateBackedInstructions: outputSchemaJson === null ? normal : render(get2("prompts/common/output-contract.md").replaceAll("{{OUTPUT_SCHEMA}}", function() {
    return outputSchemaJson;
  }), stateProtocol) };
}

// dist/core/domains/agent-copilot/access-resources-json.js
var prefix2 = "Akmii.AIBuilder.Engine.Tools.BuiltIn.AkAgent.AkAgentAccessAppResourcesSettings+";
var extension = { extensionData: "AdditionalProperties", extensionDataDefault: new NativeJsonDictionary({ kind: "json-element" }) };
var application2 = { kind: "object", name: prefix2 + "AccessApplication", members: [
  { name: "WorkspaceID", type: { kind: "string" }, required: true },
  { name: "AppID", type: { kind: "int32" }, required: true, numberHandling: 1 },
  { name: "ListSetID", type: { kind: "string" }, required: true },
  { name: "Value", type: { kind: "string" } }
] };
var permissions = { kind: "object", name: prefix2 + "AccessResourcePermissions", ...extension, members: [
  { name: "Permissions", jsonName: "permissions", type: { kind: "int32" }, required: true }
] };
var item = { kind: "object", name: prefix2 + "AccessResourceItem", ...extension, members: [
  { name: "Id", jsonName: "id", type: { kind: "string" }, required: true },
  { name: "Permissions", jsonName: "permissions", type: { kind: "int32" }, required: true }
] };
var config = { kind: "object", name: prefix2 + "AccessResourceConfig", ...extension, members: [
  { name: "All", jsonName: "all", type: permissions, ignore: "null" },
  { name: "Items", jsonName: "items", type: { kind: "array", element: item }, ignore: "null" }
] };
var resources = { kind: "dictionary", value: config };
var nativeAccessResourcesJsonTypes = {
  AccessApplication: application2,
  AccessResourceConfig: config,
  AccessResourcePermissions: permissions,
  AccessResourceItem: item,
  Resources: resources
};
function deserializeNativeAccessResourcesJson(text36, type2, options = "default") {
  return deserializeNativeJson(text36, nativeAccessResourcesJsonTypes[type2], options);
}
function serializeNativeAccessResourcesJson(value, type2, options = "default") {
  return serializeNativeJson(value, nativeAccessResourcesJsonTypes[type2], options);
}

// dist/core/domains/agent-copilot/native-access-resources.js
function invalid2(message) {
  throw new AkAgentInitializationError("agent_definition_invalid", message);
}
var masks2 = [["approvalForms", 57], ["dataLists", 15], ["documentLibraries", 15], ["formReports", 8], ["dataReports", 8], ["aiAgents", 1]];
var nil = function(value) {
  return value == null || value instanceof NativeJsonElement && value.valueKind === "Null";
};
function initializeCompleteNativeAkAgentAccessAppResources(input2) {
  const settings3 = new Map([...input2].map(function([key2, value]) {
    return [key2, cloneNativeJsonNode(value)];
  }));
  const node2 = settings3.get("Data"), data2 = nil(node2) ? null : deserializeNativeAccessResourcesJson(writeNativeJsonNode(node2, "basic-latin", 64), "AccessApplication");
  if (data2 === null)
    invalid2("Access App Resources requires Settings.Data for the selected application.");
  if (data2.WorkspaceID === null || isBuilderWhitespace(data2.WorkspaceID) || data2.AppID < 0 || data2.ListSetID === null || isBuilderWhitespace(data2.ListSetID))
    invalid2("Access App Resources requires non-empty Data.WorkspaceID/ListSetID and a non-negative AppID.");
  if (data2.Value !== null && data2.Value !== data2.ListSetID)
    invalid2("Access App Resources Data.Value must equal the selected application's ListSetID.");
  const mutable = nativeNodeObject(node2);
  mutable.set("Value", new NativeJsonElement(serializeProviderJsonNode(data2.ListSetID)));
  settings3.set("Data", mutable);
  const inputs = settings3.get("Inputs");
  if (!nil(inputs) && !(Array.isArray(inputs) && !inputs.length || inputs instanceof NativeJsonElement && inputs.valueKind === "Array" && ![...inputs.enumerateArray()].length))
    invalid2("Access App Resources has no input parameters; use Inputs: [].");
  const resources3 = settings3.has("resources") ? nil(settings3.get("resources")) ? null : deserializeNativeAccessResourcesJson(writeNativeJsonNode(settings3.get("resources"), "basic-latin", 64), "Resources") : new NativeJsonDictionary(nativeAccessResourcesJsonTypes.AccessResourceConfig);
  if (resources3 === null)
    invalid2("Access App Resources resources must be an object.");
  if ([...resources3.keys()].some(function(key2) {
    return !masks2.some(function([name]) {
      return name === key2;
    });
  }))
    invalid2("Access App Resources contains an unsupported resource category.");
  for (const [key2, mask] of masks2)
    resources3.set(key2, normalize3(key2, resources3.get(key2) ?? null, mask));
  settings3.set("resources", new NativeJsonElement(serializeNativeAccessResourcesJson(resources3, "Resources")));
  return settings3;
}
function normalize3(key2, config3, mask) {
  if (config3 === null)
    return null;
  if (config3.AdditionalProperties.has("permissions"))
    invalid2("Access App Resources ".concat(key2, ".permissions must be inside all or items."));
  const validateMask = function(permissions2) {
    if (permissions2 < 0 || (permissions2 & ~mask) !== 0)
      invalid2("Access App Resources ".concat(key2, " has unsupported permissions ").concat(permissions2, "; allowed mask is ").concat(mask, "."));
  };
  if (config3.All !== null)
    validateMask(config3.All.Permissions);
  const ids = /* @__PURE__ */ new Set();
  for (const item3 of config3.Items ?? []) {
    if (item3 === null || item3.Id === null || isBuilderWhitespace(item3.Id) || ids.has(item3.Id))
      invalid2("Access App Resources ".concat(key2, ".items requires non-empty, unique resource IDs."));
    ids.add(item3.Id);
    validateMask(item3.Permissions);
  }
  if (config3.All !== null && config3.All.Permissions > 0) {
    if (config3.Items?.length)
      invalid2("Access App Resources ".concat(key2, " must select either all or items, not both."));
    return { ...config3, Items: null };
  }
  const preserveAll = (config3.All?.AdditionalProperties.size ?? 0) > 0;
  if (config3.Items?.length)
    return preserveAll ? config3 : { ...config3, All: null };
  return config3.AdditionalProperties.size > 0 || preserveAll ? config3 : null;
}
function validateCompleteNativeAkAgentAccessAppResources(settings3) {
  try {
    const parsed = new NativeJsonElement(settings3.getRawText());
    if (parsed.valueKind === "Null")
      throw Object.assign(new Error("Object reference not set to an instance of an object."), { exceptionType: "NullReferenceException" });
    const object24 = nativeNodeObject(parsed);
    if (!object24)
      throw new NativeJsonValueError("InvalidOperationException", "The node must be of type 'JsonObject'.");
    initializeCompleteNativeAkAgentAccessAppResources(object24);
    return [];
  } catch (error2) {
    if (error2 instanceof AkAgentInitializationError || error2 instanceof NativeJsonParseError || error2 instanceof NativeJsonValueError && ["InvalidOperationException", "ObjectDisposedException"].includes(error2.exceptionType) || error2 instanceof NativeJsonSerializerError && ["JsonException", "JsonReaderException", "InvalidOperationException"].includes(error2.exceptionType))
      return [error2.message];
    throw error2;
  }
}
export { validateCompleteNativeAkAgentAccessAppResources, configureRowColors, anyNativeListSequence, filterSequence, nativeDataListMetadataJsonTypes, normalizeNativeDataListFieldRules, nativeListObject, nativeDataListFieldDefinitionJsonType, nativeListEnumerable, mapNativeListSequence, concatNativeListSequence, nativeDataListInfoDefinitionJsonType, allNativeListSequence, checkCustomCode, initializeWorkflowDefinition, copyWorkflowForm, prepareDataReportGraphSaveDefinition, generateControlBehaviorSummary, buildBuilderInstructions, native_form_report_generated_default, REAL_SOURCE_FORM_REPORT_REQUIREMENTS, projectReportVariables, validateRealSourceFormReportResources, formReportSourceAppId, fixedFormReportSource, realSourceFormReportSchema, prepareRealSourceFormReport, FORM_REPORT_DRAFT_REQUIREMENTS, validateFormReportDraftResources, FORM_REPORT_STATUS_REPAIR_REQUIREMENTS, validateFormReportStatusRepairResources, frame, nativeListAgentFrameFromDefinition, inactiveReportSchedule, dataReportGraphSaveRequirements, validateCustomCode, nativeWorkflowControlSchemaContextJsonType, nativeControlStyleParentFrameKind, nativeControlStyleParentContextJsonType, nativeControlFormulaArtifactJsonType, nativeControlExpressionArtifactJsonType, NativeControlOperationKind, prepareLocalApprovalWorkflow, readControlSchemaBehavior };
