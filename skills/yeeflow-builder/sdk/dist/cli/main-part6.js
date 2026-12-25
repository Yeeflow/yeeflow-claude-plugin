import "./main-part5.js";
import { deepFreeze, requireValue, isNativeHost, DOCUMENT_MCP_CONTRACT_HASHES, exact, object, assertJson, canonicalJson, candidate, sha256, text, PROTOCOL_VERSION, SDK_VERSION, matchesMcpEndpoint, int64, registeredTool, WORKFLOW_LIFECYCLE_TOOLS, pinnedTool, isAkAgentKind, checkComponentPermissionExecutionTarget, checkAkAgentExecutionTarget, checkDashboardExecutionTarget, checkDataReportParentExecutionTarget, checkRealSourceFormReportExecutionTarget, checkFormReportExecutionTarget, checkListWorkflowExecutionTarget, checkWorkflowExecutionTarget, checkAppExecutionTarget, normalizedScopes, scopeAllows, objectPlanId } from "./main-part0.js";
import { registration_generated_default } from "./main-part5.js";
import { COMPONENT_PERMISSION_BINDING, componentPermissionToolHash, isAkAgentSaveBinding, AKAGENT_SAVE_BINDINGS, akAgentObjectId, akAgentSaveToolHash, isAkAgentBinding, AKAGENT_EXECUTION_BINDINGS, DASHBOARD_SAVE_BINDING, productionViewToolHashes, contentHash, bytesHash, componentPermissionExecutionArguments, akAgentExecutionBinding, anyAkAgentExecutionArguments, isNativeAkAgentSaveInput, isNativeDashboardSaveInput, productionListObjectWriteHash, validateResult, validateAkAgentSaveResponse, validateDashboardSaveResponse, isComponentPermissionInput, validateComponentPermissionResult, validateAkAgentSaveResult, validateAkAgentResult, validateDashboardSaveResult, validatePermissionReadbackAction, validateComponentPermissionResponse, validateAkAgentSimulationResponse } from "./main-part2.js";
import { permissionToolNames, native_document_library_generated_default, native_form_generated_default, parseMcpBody, decodeUatMetadataReadV2, decodeFormUpdateLayout, decodeUatView, decodeFieldsReads, encodeFields, UAT_VIEW_CONTRACT, encodeBasicList, view_create_source_generated_default } from "./main-part1.js";
import { basic_list_execution_generated_default, native_basic_list_generated_default, DASHBOARD_EXECUTION_BINDING, dashboardSaveToolHash, DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING, dataReportSaveToolHash, FORM_REPORT_EXECUTION_BINDING, REAL_SOURCE_FORM_REPORT_BINDING, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, formReportSaveToolHash, SCHEDULED_WORKFLOW_EXECUTION_BINDING, SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING, scheduledWorkflowSaveToolHash, dashboardExecutionBinding, dashboardExecutionArguments, dataReportExecutionBinding, dataReportExecutionArguments, isNativeFormReportDraftInput, formReportNativeBinding, formReportDraftExecutionArguments, anyFormReportExecutionArguments, isNativeDataReportDraftInput, isFormReportNativeBinding, validateDataReportDraftResult, validateDataReportDraftResponse, validateFormReportDraftResult, validateFormReportDraftResponse, isNativeScheduledDraftInput, validateScheduledDraftResult, validateScheduledDraftSaveResponse, validateFormReportResult, validateDashboardResult, validateDataReportResult, validateFormReportSimulationResponse, validateDataReportSimulationResponse, validateDashboardSimulationResponse } from "./main-part3.js";
import { LIST_WORKFLOW_EXECUTION_BINDING, listWorkflowSaveToolHash, WORKFLOW_EXECUTION_BINDING, WORKFLOW_NATIVE_SAVE_BINDING, workflowSaveToolHash, APP_EXECUTION_BINDING, appToolHash, native_fields_generated_default, native_view_generated_default, listWorkflowExecutionArguments, workflowExecutionBinding, workflowExecutionArguments, appExecutionArguments, isNativeWorkflowExecutionInput, validateNativeWorkflowResult, validateWorkflowSaveResponse, validateAppResult, validateWorkflowResult, validateListWorkflowResult, isWorkflowStoreBinding, validateWorkflowSimulationObservation, validateListWorkflowSaveResponse } from "./main-part4.js";


// dist/contracts/native-notification.generated.js
var native_notification_generated_default = { "adapterBinding": "codex-native-notification-v1", "confirmedFields": { "actionRef": "5a45e60f-1ffc-4197-b362-90deaf8d1544", "bindingsPath": ".ai-builder/test-runs/shared-builder/t12/20261106-fields/t13-bindings.json", "bindingsSha256": "dcc9f757aa44b42205999d8c685eef06e4ac15434fff05d6158040385a0a6d1a", "identities": [{ "fieldId": "2118594465856741376", "fieldName": "Text10", "internalName": "T12UATText" }, { "fieldId": "2118594465856741377", "fieldName": "Decimal1", "internalName": "T12UATAmount" }], "runId": "t12-fields-e43a398d-a9e7-4477-8e24-bb9e02a15e6d" }, "createOperation": { "DefinitionMember": "Notification", "InputSchema": { "properties": { "applicationId": { "type": "string" }, "input": { "properties": { "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "properties": { "Layout": { "properties": { "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "LayoutInResources": { "items": { "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "RefId": { "format": "int64", "type": "string" }, "Resource": { "type": ["string", "null"] } }, "type": "object" }, "type": ["array", "null"] }, "LayoutView": { "type": ["string", "null"] }, "ListID": { "format": "int64", "type": "string" }, "Perms": { "items": { "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "format": "int64", "type": "string" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" } }, "type": "object" }, "type": ["array", "null"] }, "Title": { "type": ["string", "null"] }, "Type": { "type": "integer" } }, "type": ["object", "null"] }, "Notification": { "properties": { "CategoryID": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "From": { "type": ["string", "null"] }, "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "ListID": { "format": "int64", "type": "string" }, "Receiver": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Status": { "type": "integer" }, "Subject": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "Type": { "type": "integer" } }, "type": ["object", "null"] }, "PublicForm": { "properties": { "Code": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "ListID": { "format": "int64", "type": "string" }, "Name": { "type": ["string", "null"] }, "RefId": { "format": "int64", "type": "string" }, "Resource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Type": { "type": "integer" } }, "type": ["object", "null"] }, "WorkflowBundle": { "properties": { "Mapping": { "properties": { "DefKey": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "ListID": { "format": "int64", "type": "string" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] } }, "type": ["object", "null"] }, "Triggers": { "items": { "properties": { "CategoryID": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "From": { "type": ["string", "null"] }, "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "ListID": { "format": "int64", "type": "string" }, "Receiver": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Status": { "type": "integer" }, "Subject": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "Type": { "type": "integer" } }, "type": "object" }, "type": ["array", "null"] }, "Workflow": { "properties": { "AppID": { "type": "integer" }, "Category": { "type": ["string", "null"] }, "DefResource": { "type": ["string", "null"] }, "DefResourceID": { "format": "int64", "type": "string" }, "Deployed": { "type": "boolean" }, "DeployedDefID": { "format": "int64", "type": "string" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "ListID": { "format": "int64", "type": "string" }, "Name": { "type": ["string", "null"] }, "NoRule": { "properties": { "AutoIncrement": { "type": "integer" }, "CustomLength": { "type": "integer" }, "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" } }, "type": ["object", "null"] }, "Perms": { "items": { "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "format": "int64", "type": "string" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" } }, "type": "object" }, "type": ["array", "null"] }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "Settings": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" } }, "type": ["object", "null"] } }, "type": ["object", "null"] } }, "type": ["object", "null"] }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "items": { "type": "string" }, "type": ["array", "null"] }, "Mode": { "enum": ["Create", "Update", "Delete"], "type": "string" }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] } }, "required": ["Mode"], "type": "object" }, "kind": { "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"], "type": "string" }, "listId": { "type": "string" } }, "required": ["applicationId", "listId", "kind", "input"], "type": "object" }, "Mode": "Create", "Rules": "input.Definition.Notification must match listId and ObjectId (ID). Update replaces the complete object. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract.", "Target": "Notification", "ToolName": "appbuilder_list_object_write" }, "domainEnums": { "SendType": { "1": "Email", "2": "App", "4": "WeCom", "8": "DingTalk", "16": "Start linked Data List workflow" }, "Status": { "0": "Disabled", "1": "Enabled" }, "Type": { "1": "When an item is added", "2": "Scheduled reminder", "3": "Reminder relative to a date field", "4": "When an item is changed", "5": "When a comment is added" } }, "endpoint": "disabled:test-endpoint", "formatVersion": "1.0", "previousPins": { "path": "docs/plugins/shared-builder/Codex-native-notification-contract.uat.20261106.json", "sha256": "213b9e8d5951f5d6fcedb809cf1373901891a2b387fbc44f129e4c88dca1874c" }, "responseAcceptance": { "data": "not a success gate; absent/boolean/ID/object accepted", "identityConfirmation": "exact Notification Receipt still required for dependent operations", "source": "explicit user instruction in T14 chat", "successStatus": 0 }, "saveSemantics": { "actualSavePreservesDisabled": "confirmed", "authority": { "contentHash": "33fa4a05a4f715251891f2f40a593d4d4e085dfeecf14e5652ccfaed37d4d2b7", "proof": "contract/domain semantics derived from user statement + fixed Schema + exact save contract; not RuntimeProven, enabled, sent or delivered evidence", "resourcePath": "defaults/datalist/notification/save-authority.json", "scope": "ordinary Type=1; CategoryID omitted; Status=0 in both complete saves; no record creation or send action", "source": { "profileRoot": ".ai-builder/test-runs/shared-builder/t14/20261106-notification/profiles-save-authority", "ref": { "agentType": "ListAgent", "formatVersion": "1.0", "profile": { "contentHash": "2cf8425af3700ff6f953ead64231de92a27d74535ec25326f7fbb2eab617443b", "length": 1437, "relativePath": "host-profiles/codex/T14NotificationSaveAuthority.md" }, "protocolVersion": "1.0", "release": { "formatVersion": "1.0", "manifestSha256": "c58ab811172331aae860a72eb4cdef4353f335e05007443a6b5ee375f90d8b48", "packageSha256": "0a65957de64fc26f16ae42ae6b8fdd6ada42b994571e6f6691f50b38f0744e8d", "protocolVersion": "1.0", "resourceVersion": "historical-2da67744a48830ae124d9074cdf09153a12c2f56611eb3704b37b598b880d29f", "sdkVersion": "0.1.0", "sourceRevision": "110cfd4c22bab9ad36ce7a28e5c1b1731ab97aa2" }, "resources": [{ "contentHash": "33fa4a05a4f715251891f2f40a593d4d4e085dfeecf14e5652ccfaed37d4d2b7", "length": 1366, "relativePath": "defaults/datalist/notification/save-authority.json" }, { "contentHash": "84a1cebed0e5ccbc4dd794d21db15c430b112e587aed3a274e306ae95ca9c3f7", "length": 5755, "relativePath": "prompts/datalist/notification/system.md" }, { "contentHash": "b9417c95551c2ed3c61308f5917c1946c9ca7a112c5b005f665131fd79449d02", "length": 574, "relativePath": "samples/datalist/notification/item-added.json" }, { "contentHash": "dd200955e11c0d24b9c6987d7b6c2c62e6eb73456eb58a38e3bd71a049e1c42f", "length": 11654, "relativePath": "schemas/datalist/notification/schema.json" }], "sdkVersion": "0.1.0", "snapshotHash": "af88ca8a7422b5efd44e86e1ad779a1d7c28bf77cf129bbdaef861cc1c4541ed" }, "releaseDirectory": ".ai-builder/test-runs/shared-builder/t14/20261106-notification/release-save-authority/historical-2da67744a48830ae124d9074cdf09153a12c2f56611eb3704b37b598b880d29f" } }, "definitionDisabledStatus": 0, "definitionEnabledStatus": 1, "definitionStatusHash": "dd200955e11c0d24b9c6987d7b6c2c62e6eb73456eb58a38e3bd71a049e1c42f", "definitionStatusSource": "resources/schemas/datalist/notification/schema.json", "saveDoesNotSend": "confirmed" }, "sourceRevision": "7b603bcbaa3c9d9376723d6ef83a79b7cec21224", "sources": { ".ai-builder/test-runs/shared-builder/t14/20261106-notification/notification-save-authority.json": "33fa4a05a4f715251891f2f40a593d4d4e085dfeecf14e5652ccfaed37d4d2b7", "resources/prompts/datalist/notification/system.md": "84a1cebed0e5ccbc4dd794d21db15c430b112e587aed3a274e306ae95ca9c3f7", "resources/samples/datalist/notification/item-added.json": "b9417c95551c2ed3c61308f5917c1946c9ca7a112c5b005f665131fd79449d02", "resources/schemas/datalist/notification/schema.json": "dd200955e11c0d24b9c6987d7b6c2c62e6eb73456eb58a38e3bd71a049e1c42f", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/DataListDefinitionValidator.cs": "9c302da72a4025e5b653c3533a77f2e1e33c21c51fccf82061b8391af97b077d", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/Notification/AddConditionTool.cs": "eb3e080aecd47d06b9434e2acbb5b837c7b2bfc3f09f1246d57162311bbc1a88", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/Notification/ListAddNotificationTool.cs": "f9dccbcf696bda0dbbd2c335946ece34475ec6981c294ea579ee3e581e371edb", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/Workflow/Expression/ExpressionTools.cs": "539952f396632101295cee2c3cea202beec62303983e2a7de108d9df5b2a8a64" }, "tools": { "appbuilder_list_contract": { "declarationHash": "8c7f56f19919d8d68b1bb26c1dbb07e4e5ef2e6395ab9a8eb098f593337a81f8", "description": 'Returns the actual write-tool input schema and target/mode rules for List, Fields, View, Form, Notification, WorkflowBundle, PublicForm or SampleRecords. Available before objects exist. IDs are positive numeric strings; use utils_generate_ids for new IDs. List supports Create/Update only; SampleRecords supports Create only.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_contract(args: { mode: "Create" | "Update" | "Delete"; target: "List" | "Fields" | "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm" | "SampleRecords"; }): Promise<CallToolResult<{ DefinitionMember: string | null; InputSchema: unknown; Mode: "Create" | "Update" | "Delete"; Rules: string | null; Target: "List" | "Fields" | "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm" | "SampleRecords"; ToolName: string | null; }>>; };\n```', "registeredName": "mcp__yeeflow_mcp__appbuilder_list_contract" }, "appbuilder_list_metadata_get": { "declarationHash": "64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe", "description": 'Reads Builder metadata, complete field definitions and child object summaries; verifies the list belongs to applicationId. ReadOnly describes definition mutability, not the user\'s effective permission. Does not load child definition bodies.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_metadata_get(args: { applicationId: string; listId: string; }): Promise<CallToolResult<{ Data?: {\n  AppId?: number;\n  Fields?: Array<{ Definition?: { Category?: number; Created?: string; CreatedBy?: string | null; DefaultValue?: string | null; DisplayName?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldID?: string; FieldIndex?: number; FieldName?: string | null; FieldType?: string | null; InternalName?: string | null; IsIndex?: boolean; IsSort?: boolean; IsSystem?: boolean; IsUnique?: boolean; ListID?: string; Modified?: string; ModifiedBy?: string | null; Rules?: string | null; Status?: number; Type?: string | null; } | null; ReadOnly?: boolean; }> | null;\n  IsVerRecord?: boolean;\n  LayoutView?: string | null;\n  ListId?: string | null;\n  ListSetId?: string | null;\n  ObjectIndex?: { Items?: Array<{ IsDefault?: boolean; Kind?: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; MappingID?: string | null; ObjectID?: string; Title?: string | null; Type?: number; Url?: string | null; WorkflowID?: string | null; WorkflowKey?: string | null; }> | null; } | null;\n  // Definition mutability, matching Builder HostService; not a substitute for user permission checks.\n  ReadOnly?: boolean;\n  Title?: string | null;\n  Type?: number;\n  TypeName?: string | null;\n} | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```', "registeredName": "mcp__yeeflow_mcp__appbuilder_list_metadata_get" }, "appbuilder_list_object_get": { "declarationHash": "0ae590a69d012f881cddbfca52c9b70974f9015c09256d5471f6cec891779ef0", "description": 'Reads one complete child object by kind and ID. WorkflowBundle objectId is its mapping ID and includes Workflow, Mapping and all Triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_get(args: { applicationId: string; kind: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; listId: string; objectId: string; }): Promise<CallToolResult<{ Data?: { Layout?: {\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  IsDefault?: boolean;\n  IsItemPerm?: boolean;\n  // ID generated using the Snowflake algorithm.\n  LayoutID?: string;\n  LayoutInResources?: Array<{\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  RefId?: string;\n  Resource?: string | null;\n}> | null;\n  LayoutView?: string | null;\n  ListID?: string;\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  Title?: string | null;\n  Type?: number;\n} | null; Notification?: {\n  CategoryID?: string | null;\n  Content?: string | null;\n  From?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Receiver?: string | null;\n  Rules?: string | null;\n  SendType?: number;\n  Status?: number;\n  Subject?: string | null;\n  Title?: string | null;\n  Type?: number;\n} | null; PublicForm?: {\n  Code?: string | null;\n  Desc?: string | null;\n  Ext?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Name?: string | null;\n  RefId?: string;\n  Resource?: string | null;\n  Status?: number;\n  Type?: number;\n} | null; WorkflowBundle?: { Mapping?: {\n  DefKey?: string | null;\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  FieldName?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Method?: number;\n  Setting?: string | null;\n  Title?: string | null;\n} | null; Triggers?: Array<{\n  CategoryID?: string | null;\n  Content?: string | null;\n  From?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Receiver?: string | null;\n  Rules?: string | null;\n  SendType?: number;\n  Status?: number;\n  Subject?: string | null;\n  Title?: string | null;\n  Type?: number;\n}> | null; Workflow?: {\n  AppID?: number;\n  Category?: string | null;\n  DefResource?: string | null;\n  DefResourceID?: string;\n  Deployed?: boolean;\n  DeployedDefID?: string;\n  Description?: string | null;\n  Ext?: string | null;\n  IsItemPerm?: boolean;\n  // Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.\n  Key?: string | null;\n  ListID?: string;\n  Name?: string | null;\n  NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null;\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  // ID generated using the Snowflake algorithm.\n  ProcModelID?: string;\n  Settings?: string | null;\n  Status?: number;\n  // Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.\n  WorkflowType?: number;\n} | null; } | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```', "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_get" }, "appbuilder_list_object_write": { "declarationHash": "45bc5969754df0a3d9c4fedac111d3a69e0d8db0ff8878757c7c3d622ec2bbf5", "description": 'Creates, updates or explicitly deletes child objects. Data Lists and Document Libraries use their supported kinds; bound Portal user lists support only View/Form. Reports are read-only on this surface. Call appbuilder_list_contract for the target kind/mode first. Update replaces the complete target object: read it first and preserve unedited properties. Other objects remain unchanged except that setting a default View retires the previous default. WorkflowBundle commits Workflow, Mapping and the complete Triggers array atomically; omitted prior triggers are removed. Publishing is separate. DeleteIds explicitly selects objects; deleting a WorkflowBundle also removes its workflow and triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_write(args: { applicationId: string; input: { Definition?: { Layout?: { Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; IsDefault?: boolean; IsItemPerm?: boolean; LayoutID?: string; LayoutInResources?: Array<{ ID?: string; RefId?: string; Resource?: string | null; }> | null; LayoutView?: string | null; ListID?: string; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; Title?: string | null; Type?: number; } | null; Notification?: { CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; } | null; PublicForm?: { Code?: string | null; Desc?: string | null; Ext?: string | null; ID?: string; ListID?: string; Name?: string | null; RefId?: string; Resource?: string | null; Status?: number; Type?: number; } | null; WorkflowBundle?: { Mapping?: { DefKey?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldName?: string | null; ID?: string; ListID?: string; Method?: number; Setting?: string | null; Title?: string | null; } | null; Triggers?: Array<{ CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; }> | null; Workflow?: { AppID?: number; Category?: string | null; DefResource?: string | null; DefResourceID?: string; Deployed?: boolean; DeployedDefID?: string; Description?: string | null; Ext?: string | null; IsItemPerm?: boolean; Key?: string | null; ListID?: string; Name?: string | null; NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; ProcModelID?: string; Settings?: string | null; Status?: number; WorkflowType?: number; } | null; } | null; } | null; DeleteIds?: Array<string> | null; Mode: "Create" | "Update" | "Delete"; ObjectId?: string | null; }; kind: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };\n```', "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_write" }, "current_user_get": { "declarationHash": "df4f2768383cbed26d22305ddbb5ac91d1c95bcf1a8745d3c1893d4cbb776c15", "description": 'Gets profile information for the authenticated user.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__current_user_get(args: { [key: string]: unknown; }): Promise<CallToolResult<{ Data?: { AccountID?: string; Attrs?: { [key: string]: string; } | null; Created?: string; CreatedBy?: string; Deleted?: boolean; DepartmentID?: string; Email?: string | null; EmployeeNo?: string | null; Extends1?: string | null; Extends2?: string | null; Extends3?: string | null; IsAdmin?: boolean; JobGrade?: number; JobTitle?: string | null; LastLoginTime?: string; LatestHireDate?: string; LineManager?: string; LocationID?: string; Mobile?: string | null; Modified?: string; ModifiedBy?: string; Name?: string | null; OfficeAddress?: string | null; Phone?: string | null; Photo?: string | null; Remark?: string | null; SPAccount?: string | null; ServiceStartDate?: string; Status?: "Enabled" | "Disabled" | "Deleted"; Telephone?: string | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```', "registeredName": "mcp__yeeflow_mcp__current_user_get" } }, "updateOperation": { "DefinitionMember": "Notification", "InputSchema": { "properties": { "applicationId": { "type": "string" }, "input": { "properties": { "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "properties": { "Layout": { "properties": { "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "LayoutInResources": { "items": { "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "RefId": { "format": "int64", "type": "string" }, "Resource": { "type": ["string", "null"] } }, "type": "object" }, "type": ["array", "null"] }, "LayoutView": { "type": ["string", "null"] }, "ListID": { "format": "int64", "type": "string" }, "Perms": { "items": { "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "format": "int64", "type": "string" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" } }, "type": "object" }, "type": ["array", "null"] }, "Title": { "type": ["string", "null"] }, "Type": { "type": "integer" } }, "type": ["object", "null"] }, "Notification": { "properties": { "CategoryID": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "From": { "type": ["string", "null"] }, "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "ListID": { "format": "int64", "type": "string" }, "Receiver": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Status": { "type": "integer" }, "Subject": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "Type": { "type": "integer" } }, "type": ["object", "null"] }, "PublicForm": { "properties": { "Code": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "ListID": { "format": "int64", "type": "string" }, "Name": { "type": ["string", "null"] }, "RefId": { "format": "int64", "type": "string" }, "Resource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Type": { "type": "integer" } }, "type": ["object", "null"] }, "WorkflowBundle": { "properties": { "Mapping": { "properties": { "DefKey": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "ListID": { "format": "int64", "type": "string" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] } }, "type": ["object", "null"] }, "Triggers": { "items": { "properties": { "CategoryID": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "From": { "type": ["string", "null"] }, "ID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "ListID": { "format": "int64", "type": "string" }, "Receiver": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Status": { "type": "integer" }, "Subject": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "Type": { "type": "integer" } }, "type": "object" }, "type": ["array", "null"] }, "Workflow": { "properties": { "AppID": { "type": "integer" }, "Category": { "type": ["string", "null"] }, "DefResource": { "type": ["string", "null"] }, "DefResourceID": { "format": "int64", "type": "string" }, "Deployed": { "type": "boolean" }, "DeployedDefID": { "format": "int64", "type": "string" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "ListID": { "format": "int64", "type": "string" }, "Name": { "type": ["string", "null"] }, "NoRule": { "properties": { "AutoIncrement": { "type": "integer" }, "CustomLength": { "type": "integer" }, "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" } }, "type": ["object", "null"] }, "Perms": { "items": { "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "format": "int64", "type": "string" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" } }, "type": "object" }, "type": ["array", "null"] }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "format": "int64", "type": "string" }, "Settings": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" } }, "type": ["object", "null"] } }, "type": ["object", "null"] } }, "type": ["object", "null"] }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "items": { "type": "string" }, "type": ["array", "null"] }, "Mode": { "enum": ["Create", "Update", "Delete"], "type": "string" }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] } }, "required": ["Mode"], "type": "object" }, "kind": { "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"], "type": "string" }, "listId": { "type": "string" } }, "required": ["applicationId", "listId", "kind", "input"], "type": "object" }, "Mode": "Update", "Rules": "input.Definition.Notification must match listId and ObjectId (ID). Update replaces the complete object. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract.", "Target": "Notification", "ToolName": "appbuilder_list_object_write" } };

// dist/contracts/native-public-form.generated.js
var native_public_form_generated_default = { "version": "codex-native-public-form-v1", "adapterBinding": "codex-native-public-form-v1", "endpoint": "disabled:test-endpoint", "sourceRevision": "c5079023c4b62847c33a1fa694aa85d38c866dff", "createOperation": { "ToolName": "appbuilder_list_object_write", "Target": "PublicForm", "Mode": "Create", "DefinitionMember": "PublicForm", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "kind": { "type": "string", "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"] }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] }, "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "type": ["object", "null"], "properties": { "Layout": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "Notification": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } }, "WorkflowBundle": { "type": ["object", "null"], "properties": { "Workflow": { "type": ["object", "null"], "properties": { "Category": { "type": ["string", "null"] }, "Name": { "type": ["string", "null"] }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "AppID": { "type": "integer" }, "ListID": { "type": "string", "format": "int64" }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "DefResourceID": { "type": "string", "format": "int64" }, "DefResource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "DeployedDefID": { "type": "string", "format": "int64" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" }, "Settings": { "type": ["string", "null"] }, "Deployed": { "type": "boolean" }, "NoRule": { "type": ["object", "null"], "properties": { "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" }, "CustomLength": { "type": "integer" }, "AutoIncrement": { "type": "integer" } } }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } } } }, "Mapping": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "ListID": { "type": "string", "format": "int64" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "DefKey": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } }, "Triggers": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } } } } }, "PublicForm": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Name": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Code": { "type": ["string", "null"] }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "type": ["array", "null"], "items": { "type": "string" } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "kind", "input"] }, "Rules": "input.Definition.PublicForm must match listId and ObjectId (ID). Update replaces the complete object. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "updateOperation": { "ToolName": "appbuilder_list_object_write", "Target": "PublicForm", "Mode": "Update", "DefinitionMember": "PublicForm", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "kind": { "type": "string", "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"] }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] }, "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "type": ["object", "null"], "properties": { "Layout": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "Notification": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } }, "WorkflowBundle": { "type": ["object", "null"], "properties": { "Workflow": { "type": ["object", "null"], "properties": { "Category": { "type": ["string", "null"] }, "Name": { "type": ["string", "null"] }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "AppID": { "type": "integer" }, "ListID": { "type": "string", "format": "int64" }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "DefResourceID": { "type": "string", "format": "int64" }, "DefResource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "DeployedDefID": { "type": "string", "format": "int64" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" }, "Settings": { "type": ["string", "null"] }, "Deployed": { "type": "boolean" }, "NoRule": { "type": ["object", "null"], "properties": { "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" }, "CustomLength": { "type": "integer" }, "AutoIncrement": { "type": "integer" } } }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } } } }, "Mapping": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "ListID": { "type": "string", "format": "int64" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "DefKey": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } }, "Triggers": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } } } } }, "PublicForm": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Name": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Code": { "type": ["string", "null"] }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "type": ["array", "null"], "items": { "type": "string" } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "kind", "input"] }, "Rules": "input.Definition.PublicForm must match listId and ObjectId (ID). Update replaces the complete object. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "tools": { "appbuilder_list_contract": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_contract", "description": 'Returns the actual write-tool input schema and target/mode rules for List, Fields, View, Form, Notification, WorkflowBundle, PublicForm or SampleRecords. Available before objects exist. IDs are positive numeric strings; use utils_generate_ids for new IDs. List supports Create/Update only; SampleRecords supports Create only.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_contract(args: { mode: "Create" | "Update" | "Delete"; target: "List" | "Fields" | "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm" | "SampleRecords"; }): Promise<CallToolResult<{ DefinitionMember: string | null; InputSchema: unknown; Mode: "Create" | "Update" | "Delete"; Rules: string | null; Target: "List" | "Fields" | "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm" | "SampleRecords"; ToolName: string | null; }>>; };\n```', "declarationHash": "8c7f56f19919d8d68b1bb26c1dbb07e4e5ef2e6395ab9a8eb098f593337a81f8" }, "appbuilder_list_metadata_get": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_metadata_get", "description": 'Reads Builder metadata, complete field definitions and child object summaries; verifies the list belongs to applicationId. ReadOnly describes definition mutability, not the user\'s effective permission. Does not load child definition bodies.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_metadata_get(args: { applicationId: string; listId: string; }): Promise<CallToolResult<{ Data?: {\n  AppId?: number;\n  Fields?: Array<{ Definition?: { Category?: number; Created?: string; CreatedBy?: string | null; DefaultValue?: string | null; DisplayName?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldID?: string; FieldIndex?: number; FieldName?: string | null; FieldType?: string | null; InternalName?: string | null; IsIndex?: boolean; IsSort?: boolean; IsSystem?: boolean; IsUnique?: boolean; ListID?: string; Modified?: string; ModifiedBy?: string | null; Rules?: string | null; Status?: number; Type?: string | null; } | null; ReadOnly?: boolean; }> | null;\n  IsVerRecord?: boolean;\n  LayoutView?: string | null;\n  ListId?: string | null;\n  ListSetId?: string | null;\n  ObjectIndex?: { Items?: Array<{ IsDefault?: boolean; Kind?: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; MappingID?: string | null; ObjectID?: string; Title?: string | null; Type?: number; Url?: string | null; WorkflowID?: string | null; WorkflowKey?: string | null; }> | null; } | null;\n  // Definition mutability, matching Builder HostService; not a substitute for user permission checks.\n  ReadOnly?: boolean;\n  Title?: string | null;\n  Type?: number;\n  TypeName?: string | null;\n} | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```', "declarationHash": "64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe" }, "appbuilder_list_object_get": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_get", "description": 'Reads one complete child object by kind and ID. WorkflowBundle objectId is its mapping ID and includes Workflow, Mapping and all Triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_get(args: { applicationId: string; kind: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; listId: string; objectId: string; }): Promise<CallToolResult<{ Data?: { Layout?: {\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  IsDefault?: boolean;\n  IsItemPerm?: boolean;\n  // ID generated using the Snowflake algorithm.\n  LayoutID?: string;\n  LayoutInResources?: Array<{\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  RefId?: string;\n  Resource?: string | null;\n}> | null;\n  LayoutView?: string | null;\n  ListID?: string;\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  Title?: string | null;\n  Type?: number;\n} | null; Notification?: {\n  CategoryID?: string | null;\n  Content?: string | null;\n  From?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Receiver?: string | null;\n  Rules?: string | null;\n  SendType?: number;\n  Status?: number;\n  Subject?: string | null;\n  Title?: string | null;\n  Type?: number;\n} | null; PublicForm?: {\n  Code?: string | null;\n  Desc?: string | null;\n  Ext?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Name?: string | null;\n  RefId?: string;\n  Resource?: string | null;\n  Status?: number;\n  Type?: number;\n} | null; WorkflowBundle?: { Mapping?: {\n  DefKey?: string | null;\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  FieldName?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Method?: number;\n  Setting?: string | null;\n  Title?: string | null;\n} | null; Triggers?: Array<{\n  CategoryID?: string | null;\n  Content?: string | null;\n  From?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Receiver?: string | null;\n  Rules?: string | null;\n  SendType?: number;\n  Status?: number;\n  Subject?: string | null;\n  Title?: string | null;\n  Type?: number;\n}> | null; Workflow?: {\n  AppID?: number;\n  Category?: string | null;\n  DefResource?: string | null;\n  DefResourceID?: string;\n  Deployed?: boolean;\n  DeployedDefID?: string;\n  Description?: string | null;\n  Ext?: string | null;\n  IsItemPerm?: boolean;\n  // Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.\n  Key?: string | null;\n  ListID?: string;\n  Name?: string | null;\n  NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null;\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  // ID generated using the Snowflake algorithm.\n  ProcModelID?: string;\n  Settings?: string | null;\n  Status?: number;\n  // Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.\n  WorkflowType?: number;\n} | null; } | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```', "declarationHash": "0ae590a69d012f881cddbfca52c9b70974f9015c09256d5471f6cec891779ef0" }, "appbuilder_list_object_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_write", "description": 'Creates, updates or explicitly deletes child objects. Data Lists and Document Libraries use their supported kinds; bound Portal user lists support only View/Form. Reports are read-only on this surface. Call appbuilder_list_contract for the target kind/mode first. Update replaces the complete target object: read it first and preserve unedited properties. Other objects remain unchanged except that setting a default View retires the previous default. WorkflowBundle commits Workflow, Mapping and the complete Triggers array atomically; omitted prior triggers are removed. Publishing is separate. DeleteIds explicitly selects objects; deleting a WorkflowBundle also removes its workflow and triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_write(args: { applicationId: string; input: { Definition?: { Layout?: { Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; IsDefault?: boolean; IsItemPerm?: boolean; LayoutID?: string; LayoutInResources?: Array<{ ID?: string; RefId?: string; Resource?: string | null; }> | null; LayoutView?: string | null; ListID?: string; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; Title?: string | null; Type?: number; } | null; Notification?: { CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; } | null; PublicForm?: { Code?: string | null; Desc?: string | null; Ext?: string | null; ID?: string; ListID?: string; Name?: string | null; RefId?: string; Resource?: string | null; Status?: number; Type?: number; } | null; WorkflowBundle?: { Mapping?: { DefKey?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldName?: string | null; ID?: string; ListID?: string; Method?: number; Setting?: string | null; Title?: string | null; } | null; Triggers?: Array<{ CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; }> | null; Workflow?: { AppID?: number; Category?: string | null; DefResource?: string | null; DefResourceID?: string; Deployed?: boolean; DeployedDefID?: string; Description?: string | null; Ext?: string | null; IsItemPerm?: boolean; Key?: string | null; ListID?: string; Name?: string | null; NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; ProcModelID?: string; Settings?: string | null; Status?: number; WorkflowType?: number; } | null; } | null; } | null; DeleteIds?: Array<string> | null; Mode: "Create" | "Update" | "Delete"; ObjectId?: string | null; }; kind: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };\n```', "declarationHash": "45bc5969754df0a3d9c4fedac111d3a69e0d8db0ff8878757c7c3d622ec2bbf5" }, "utils_generate_guid": { "registeredName": "mcp__yeeflow_mcp__utils_generate_guid", "description": "Generates 1–1000 GUIDs in the standard hyphenated format.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__utils_generate_guid(args: { count?: number; }): Promise<CallToolResult<{ result: Array<string>; }>>; };\n```", "declarationHash": "746867cb85d57dd24457bb63c18c6821ece021b69444752db9c7b49ba797e555" }, "utils_generate_ids": { "registeredName": "mcp__yeeflow_mcp__utils_generate_ids", "description": "Generates 1–1000 unique numeric-string IDs using the Snowflake algorithm.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__utils_generate_ids(args: { count?: number; }): Promise<CallToolResult<{ result: Array<string>; }>>; };\n```", "declarationHash": "48acedf10dae5193018556ed85f0408335f36a3f94e3cbcb7d48e061c94d3c5f" } }, "confirmedFields": { "runId": "t12-fields-e43a398d-a9e7-4477-8e24-bb9e02a15e6d", "actionRef": "5a45e60f-1ffc-4197-b362-90deaf8d1544", "bindingsPath": ".ai-builder/test-runs/shared-builder/t12/20261106-fields/t13-bindings.json", "bindingsSha256": "dcc9f757aa44b42205999d8c685eef06e4ac15434fff05d6158040385a0a6d1a", "identities": [{ "fieldId": "2118594465856741376", "fieldName": "Text10", "internalName": "T12UATText" }, { "fieldId": "2118594465856741377", "fieldName": "Decimal1", "internalName": "T12UATAmount" }] }, "nativeCarrierEvidence": { "Resource": "JSON string; pagetype=3; ver=2", "RefId": "ListID", "CreateStatus": "0=Unpublished; publishing is separate", "templateDecision": "Approved product Schema/Sample per T16; no YAP/YAPK output" } };

// dist/runtime/registry.js
deepFreeze(registration_generated_default);
var units = new Map(registration_generated_default.units.map(function(unit) {
  return [unit.objectId, unit];
}));
var operations = new Map(registration_generated_default.operations.map(function(action) {
  return ["".concat(action.objectId, "/").concat(action.operation), action];
}));
function capability(objectId, operation4, host, environment = "uat") {
  requireValue(environment === "uat" || environment === "production", "HistoricalEnvironmentNotExecutable", "environment");
  requireValue(["codex", "claude", "workbuddy", "product"].includes(host), "UnknownHost", "host");
  const unit = units.get(objectId);
  const action = operations.get("".concat(objectId, "/").concat(operation4));
  requireValue(unit && action, "OperationOutsideScope", "".concat(objectId, "/").concat(operation4));
  const extension = ["Knowledge", "CustomService", "ServicePortal"].includes(unit.domain);
  const fieldsUpdate = ["list.fields", "document.fields"].includes(objectId) && operation4 !== "create" && operation4 !== "read";
  const scope2 = operation4 === "delete" ? "disabled-delete" : extension ? "design-only" : fieldsUpdate ? "fields-add-only" : ["outside-builder-scope", "outside-object-builder-flow", "runtime-only", "not-in-first-scope", "not-supported", "not-planned", "not-required"].includes(action.interfaceStatus) ? "not-provided" : "planned";
  return deepFreeze({
    ...unit,
    ...action,
    host,
    environment,
    objectKind: objectId,
    scope: scope2,
    ...registration_generated_default.initialImplementationState,
    implementationStatus: "planned",
    executionEnabled: false,
    remoteGuarantees: { conditionalWrite: "unsupported", serverDeduplication: "unsupported", operationResultQuery: "absent" }
  });
}
function checkBinding(binding) {
  requireValue(["uat", "production"].includes(binding.environment), "InvalidEnvironment", "binding.environment");
  if (binding.adapterBinding === COMPONENT_PERMISSION_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "component.permissions" && binding.contractHash === componentPermissionToolHash && (binding.operation === "update" && binding.toolName === permissionToolNames.apply || binding.operation === "read" && binding.toolName === permissionToolNames.get), "PermissionBindingMismatch", "binding");
    return;
  }
  if (binding.adapterBinding === basic_list_execution_generated_default.adapterBinding) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.info" && binding.operation === "create" && binding.toolName === "appbuilder_list_write" && binding.contractHash === native_basic_list_generated_default.tools.appbuilder_list_write.declarationHash, "ContractMismatch", "list.binding");
    return;
  }
  if (isAkAgentSaveBinding(binding.adapterBinding)) {
    const kind = binding.adapterBinding === AKAGENT_SAVE_BINDINGS.AIAgent ? "AIAgent" : "Copilot";
    requireValue(isNativeHost(binding.host) && binding.objectId === akAgentObjectId(kind) && ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_component_save" && binding.contractHash === akAgentSaveToolHash, "ContractMismatch", "akAgent.nativeBinding");
    return;
  }
  if (isAkAgentBinding(binding.adapterBinding)) {
    const kind = binding.adapterBinding === AKAGENT_EXECUTION_BINDINGS.AIAgent ? "AIAgent" : "Copilot";
    requireValue(isNativeHost(binding.host) && binding.objectId === akAgentObjectId(kind) && binding.operation === "update" && binding.toolName === "appbuilder_component_save" && binding.contractHash === akAgentSaveToolHash, "ContractMismatch", "akAgent.binding");
    return;
  }
  if ([DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(binding.adapterBinding)) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "dashboard.page" && (binding.operation === "update" || binding.adapterBinding === DASHBOARD_SAVE_BINDING && binding.operation === "create") && binding.toolName === "appbuilder_component_save" && binding.contractHash === dashboardSaveToolHash, "ContractMismatch", "dashboard.binding");
    return;
  }
  if ([DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(binding.adapterBinding)) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "report.data" && (binding.operation === "update" || [DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(binding.adapterBinding) && binding.operation === "create") && binding.toolName === "appbuilder_component_save" && binding.contractHash === dataReportSaveToolHash, "ContractMismatch", "dataReport.binding");
    return;
  }
  if (binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || binding.adapterBinding === FORM_REPORT_DRAFT_BINDING || binding.adapterBinding === FORM_REPORT_STATUS_REPAIR_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "report.form" && (binding.operation === "update" || binding.operation === "create" && [REAL_SOURCE_FORM_REPORT_BINDING, FORM_REPORT_DRAFT_BINDING].includes(binding.adapterBinding)) && binding.toolName === "appbuilder_component_save" && binding.contractHash === formReportSaveToolHash, "ContractMismatch", "report.binding");
    return;
  }
  if (binding.adapterBinding === SCHEDULED_WORKFLOW_EXECUTION_BINDING || binding.adapterBinding === SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING || binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "workflow.scheduled" && (binding.operation === "update" || binding.operation === "create" && [SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(binding.adapterBinding)) && binding.toolName === "appbuilder_component_save" && binding.contractHash === scheduledWorkflowSaveToolHash, "ContractMismatch", "scheduled.binding");
    return;
  }
  if (binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.workflow-bundle" && ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_list_object_write" && binding.contractHash === listWorkflowSaveToolHash, "ContractMismatch", "bundle.binding");
    return;
  }
  if (binding.adapterBinding === WORKFLOW_EXECUTION_BINDING || binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "workflow.approval" && ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_component_save" && binding.contractHash === workflowSaveToolHash, "ContractMismatch", "workflow.binding");
    return;
  }
  if (binding.adapterBinding === APP_EXECUTION_BINDING) {
    requireValue(isNativeHost(binding.host) && ["create", "update"].includes(binding.operation) && (binding.objectId === "app.info" ? binding.toolName === "appbuilder_application_save" : ["app.group", "app.metadata", "app.tag", "app.theme"].includes(binding.objectId) && binding.operation === "update" && binding.toolName === "appbuilder_resource_save") && binding.contractHash === appToolHash(binding.toolName), "ContractMismatch", "app.binding");
    return;
  }
  const entry = capability(binding.objectId, binding.operation, binding.host, binding.environment);
  const action = entry.selectedAction;
  if (binding.adapterBinding === native_document_library_generated_default.adapterBinding) {
    const tools = {
      "document.info": "appbuilder_list_write",
      "document.fields": "appbuilder_list_fields_write",
      "document.view": "appbuilder_list_object_write",
      "document.form": "appbuilder_list_object_write",
      "document.notification": "appbuilder_list_object_write"
    };
    const selected2 = native_document_library_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && tools[binding.objectId] === binding.toolName && ["create", "update"].includes(binding.operation) && selected2 && (binding.contractHash === selected2.declarationHash || binding.contractHash === DOCUMENT_MCP_CONTRACT_HASHES[binding.toolName]) && (binding.objectId !== "document.fields" || binding.operation === "create") && (binding.objectId !== "document.notification" || binding.operation === "create") && (!["document.view", "document.form"].includes(binding.objectId) || binding.operation === "update"), "ContractMismatch", "document.binding");
    return;
  }
  if (binding.adapterBinding === native_public_form_generated_default.adapterBinding) {
    const read3 = binding.operation === "read" && binding.toolName === "appbuilder_list_object_get";
    const write = ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_list_object_write";
    const selected2 = native_public_form_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.public-form" && (read3 || write) && selected2 && binding.contractHash === selected2.declarationHash, "ContractMismatch", "binding");
    return;
  }
  if (binding.adapterBinding === native_notification_generated_default.adapterBinding) {
    const read3 = binding.operation === "read" && binding.toolName === "appbuilder_list_object_get";
    const write = ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_list_object_write";
    const selected2 = native_notification_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.notification" && (read3 || write) && selected2 && binding.contractHash === selected2.declarationHash, "ContractMismatch", "binding");
    return;
  }
  if (binding.adapterBinding === native_form_generated_default.adapterBinding) {
    const form = binding.objectId === "list.form" && ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_list_object_write";
    const display = binding.objectId === "list.form-display" && binding.operation === "update" && binding.toolName === "appbuilder_list_write";
    const selected2 = native_form_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && (form || display) && selected2 && binding.contractHash === selected2.declarationHash, "ContractMismatch", "binding");
    return;
  }
  if (binding.adapterBinding === native_fields_generated_default.adapterBinding) {
    const selected2 = native_fields_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.fields" && binding.operation === "create" && selected2 && binding.contractHash === selected2.declarationHash, "ContractMismatch", "binding");
    return;
  }
  requireValue(action.mcpTools.includes(binding.toolName), "UnregisteredTool", "binding.toolName");
  if (binding.adapterBinding === native_view_generated_default.adapterBinding) {
    const selected2 = native_view_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.view" && ["create", "update", "read"].includes(binding.operation) && selected2 && binding.contractHash === (binding.environment === "production" ? productionViewToolHashes[binding.toolName] : selected2.declarationHash), "ContractMismatch", "binding.contractHash");
    return;
  }
  const contract3 = registration_generated_default.contractIndex.tools[binding.toolName];
  requireValue(contract3 && binding.contractHash === contract3.safeContentHash, "ContractMismatch", "binding.contractHash");
}

// dist/runtime/managed-update.js
import { randomUUID as randomUUID2 } from "node:crypto";
import { join as join4 } from "node:path";

// dist/runtime/step-file.js
import { constants as constants2 } from "node:fs";
import { link, lstat as lstat4, mkdir, open as open2, readdir as readdir2, rename, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { dirname, join as join3, resolve as resolve3 } from "node:path";

// dist/runtime/basic-list-create-readback.js
var LIST_FIELDS_ABSENT = "ListFieldsAbsentOnReadback";
function listDefaultReadbackCalls(step, target2) {
  const { applicationId, listId, objectId } = target2;
  const metadata2 = { toolName: "appbuilder_list_metadata_get", arguments: { applicationId, listId } };
  if (step === "display")
    return { metadata: metadata2 };
  const kind = step === "default-form" ? "Form" : "View";
  return { metadata: metadata2, layout: { toolName: "appbuilder_list_object_get", arguments: { applicationId, listId, kind, objectId } } };
}
function listDefaultStep(request) {
  const { input: input2 } = request.candidate;
  const { binding } = request;
  requireValue(input2.target.listType === 1, "ListDefaultReadbackOutsideScope", "listType");
  if (input2.objectKind === "Form" && input2.operation === "Create" && binding.adapterBinding === native_form_generated_default.adapterBinding && binding.objectId === "list.form" && binding.toolName === "appbuilder_list_object_write")
    return "default-form";
  if (input2.objectKind === "View" && input2.operation === "Create" && binding.objectId === "list.view" && binding.adapterBinding === native_view_generated_default.adapterBinding && binding.toolName === "appbuilder_list_object_write")
    return "default-view";
  requireValue(input2.objectKind === "FormDisplay" && input2.operation === "Update" && binding.adapterBinding === native_form_generated_default.adapterBinding && binding.objectId === "list.form-display" && binding.toolName === "appbuilder_list_write", "ListDefaultReadbackOutsideScope", "request");
  return "display";
}
function defaultReadData(observed, call) {
  exact(observed, ["toolName", "arguments", "response"], [], "listDefaultReadback");
  requireValue(observed.toolName === call.toolName && equal3(observed.arguments, call.arguments), "ListDefaultReadbackCallMismatch", call.toolName);
  const body = object(parseMcpBody(observed.response), "response");
  requireValue(body.Status === 0, "ListDefaultReadbackUnavailable", call.toolName);
  return object(body.Data, "Data");
}
function normalizedLayoutValue(key, value) {
  if (["LayoutView", "Ext1", "Ext2"].includes(key) && typeof value === "string")
    return JSON.parse(value);
  if (key === "LayoutInResources" && Array.isArray(value))
    return value.map(function(entry) {
      const resource = object(entry, key);
      return { ...resource, Resource: typeof resource.Resource === "string" ? JSON.parse(resource.Resource) : resource.Resource };
    });
  return value;
}
function listDefaultReadbackResult(request, reads) {
  const step = listDefaultStep(request);
  const target2 = request.candidate.input.target;
  const calls = listDefaultReadbackCalls(step, target2);
  exact(reads, calls.layout ? ["metadata", "layout"] : ["metadata"], [], "listDefaultReadback");
  const metadata2 = defaultReadData(reads.metadata, calls.metadata);
  const owner = decodeUatMetadataReadV2(metadata2, target2);
  requireValue(!owner.readOnly, "ListDefaultReadbackUnavailable", "metadata");
  const args = object(request.arguments, "arguments"), input2 = object(args.input, "input");
  requireValue(args.applicationId === target2.applicationId && args.listId === target2.listId, "ListDefaultReadbackMismatch", "request owner");
  const kind = step === "display" ? "List" : step === "default-form" ? "Form" : "View";
  if (!calls.layout) {
    const expected = object(input2.Metadata, "Metadata").LayoutView;
    requireValue(input2.Mode === "Update" && target2.objectId === target2.listId && typeof metadata2.LayoutView === "string" && equal3(normalizedLayoutValue("LayoutView", metadata2.LayoutView), normalizedLayoutValue("LayoutView", expected)), "ListDefaultReadbackMismatch", "Display.LayoutView");
  } else {
    const expected = object(object(input2.Definition, "Definition").Layout, "Layout");
    requireValue(args.kind === kind && input2.Mode === "Create" && input2.ObjectId === target2.objectId && (kind === "Form" || expected.IsDefault === true), "ListDefaultReadbackMismatch", "request");
    const items2 = object(metadata2.ObjectIndex, "ObjectIndex").Items;
    requireValue(Array.isArray(items2) && items2.filter(function(value) {
      const item = object(value, "ObjectIndex.Item");
      return item.ObjectID === target2.objectId && item.Kind === kind && item.Type === expected.Type && (kind === "Form" || item.IsDefault === true);
    }).length === 1, "ListDefaultReadbackMismatch", "ObjectIndex");
    const layout = defaultReadData(reads.layout, calls.layout).Layout;
    if (kind === "Form")
      decodeFormUpdateLayout(layout, target2);
    else
      decodeUatView(layout, target2);
    const actual = object(layout, "Layout");
    for (const [key, value] of Object.entries(expected)) {
      const observed = kind === "Form" && key === "LayoutView" ? actual[key] ?? null : actual[key];
      requireValue(observed !== void 0 && equal3(normalizedLayoutValue(key, observed), normalizedLayoutValue(key, value)), "ListDefaultReadbackMismatch", key);
    }
  }
  return {
    status: "Succeeded",
    actualStatus: 0,
    partialReceipts: [],
    receipt: { kind: "McpList", source: "VerifiedReadback", ListId: target2.listId, Kind: kind, ObjectIds: [target2.objectId], Deleted: false }
  };
}
function listFieldsReadbackCalls(applicationId, listId) {
  return {
    metadata: { toolName: "appbuilder_list_metadata_get", arguments: { applicationId, listId } },
    fields: { toolName: "data_fields_get", arguments: { input: { TargetType: "List", ListScope: "Flowcraft", ListID: listId } } }
  };
}
function basicListCreateReadbackCalls(applicationId, listId) {
  return {
    metadata: { toolName: "appbuilder_list_metadata_get", arguments: { applicationId, listId } },
    info: { toolName: "lists_get", arguments: { listID: listId, listScope: "Flowcraft" } }
  };
}
function equal3(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
}
function basicListCreateReadbackResult(request, reads) {
  const input2 = request.candidate.input;
  requireValue(input2.objectKind === "BasicList" && input2.operation === "Create" && request.binding.adapterBinding === basic_list_execution_generated_default.adapterBinding, "ListCreateReadbackOutsideScope", "request");
  const { applicationId, listId } = input2.target;
  const definition = input2.definition;
  exact(reads, ["metadata", "info"], [], "listCreateReadback");
  const calls = basicListCreateReadbackCalls(applicationId, listId);
  for (const key of ["metadata", "info"]) {
    const read3 = reads[key];
    exact(read3, ["toolName", "arguments", "response"], [], key);
    requireValue(read3.toolName === calls[key].toolName && equal3(read3.arguments, calls[key].arguments), "ListCreateReadbackCallMismatch", key);
  }
  const metadata2 = object(parseMcpBody(reads.metadata.response), "metadata");
  const info = object(parseMcpBody(reads.info.response), "info");
  requireValue(metadata2.Status === 0 && info.Status === 0, "ListCreateReadbackUnavailable", "Status");
  const data3 = object(info.Data, "info.Data");
  const decoded = decodeUatMetadataReadV2(metadata2.Data, { applicationId, listId });
  requireValue(!decoded.readOnly && object(metadata2.Data, "metadata.Data").Title === definition.Title && data3.ListID === listId && data3.Type === 1 && data3.Title === definition.Title && (data3.Description === definition.Description || data3.Description === null && definition.Description === ""), "ListCreateReadbackMismatch", "list");
  const field = decoded.definitions.find(function(row) {
    return row.Definition.FieldID === decoded.listFields[0]?.fieldId;
  })?.Definition;
  const expected = definition.Fields?.[0];
  requireValue(decoded.listFields.length === 1 && field?.FieldName === "Title" && field.IsSystem === true && field.Type === "input" && field.DisplayName === (expected?.DisplayName ?? "Title"), "ListCreateReadbackMismatch", "Title");
  if (expected) {
    const rules = object(typeof field.Rules === "string" && field.Rules ? JSON.parse(field.Rules) : {}, "Title.Rules");
    const expectedRules = object(expected.Rules, "expected.Title.Rules");
    requireValue(field.FieldID === expected.FieldID && field.InternalName === expected.InternalName && rules.placeholder === expectedRules.placeholder && (rules.required ?? false) === (expectedRules.required ?? false), "ListCreateReadbackMismatch", "Title.Options");
  }
  return {
    status: "Succeeded",
    actualStatus: 0,
    partialReceipts: [],
    receipt: { kind: "McpList", source: "VerifiedReadback", ListId: listId, Kind: "List", ObjectIds: [listId], Deleted: false }
  };
}
function listFieldsReadbackResult(request, reads) {
  return verifyListFieldsReadback(request, reads, false);
}
function verifyListFieldsReadback(request, reads, persisted) {
  const { input: input2 } = request.candidate;
  requireValue(input2.objectKind === "Fields" && input2.operation === "Create" && input2.target.listType === 1 && request.binding.adapterBinding === native_fields_generated_default.adapterBinding && request.binding.toolName === "appbuilder_list_fields_write", "ListFieldsReadbackOutsideScope", "request");
  const { applicationId, listId } = input2.target;
  const calls = listFieldsReadbackCalls(applicationId, listId);
  exact(reads, ["metadata", "fields"], [], "listFieldsReadback");
  const fieldsCall = persisted && reads.fields?.toolName === "lists_fields_get" ? { toolName: "lists_fields_get", arguments: { listID: listId, listScope: "Flowcraft" } } : calls.fields;
  for (const key of ["metadata", "fields"]) {
    const read3 = reads[key];
    exact(read3, ["toolName", "arguments", "response"], [], key);
    const call = key === "fields" ? fieldsCall : calls.metadata;
    requireValue(read3.toolName === call.toolName && equal3(read3.arguments, call.arguments), "ListFieldsReadbackCallMismatch", key);
  }
  const observed = decodeFieldsReads(reads.metadata.response, reads.fields.response, input2.target).definitions.map(function(value) {
    return object(value, "field");
  });
  const fieldsResponse = object(parseMcpBody(reads.fields.response), "fieldsResponse");
  requireValue(fieldsResponse.TotalCount === void 0 || fieldsResponse.TotalCount === observed.length, "ListFieldsReadbackUnavailable", "TotalCount");
  const args = object(encodeFields(input2.definition.Upserts, input2.target), "arguments");
  requireValue(equal3(args, request.arguments), "ListFieldsReadbackMismatch", "arguments");
  const upserts = object(object(args.input, "input").Fields, "Fields").Upserts;
  const ids = input2.definition.Upserts.map(function(field) {
    return field.FieldID;
  });
  const names = ["FieldName", "InternalName", "DisplayName"];
  if (upserts.every(function(expected) {
    return !observed.some(function(actual) {
      return actual.FieldID === expected.FieldID || names.some(function(key) {
        return String(actual[key]).toLowerCase() === String(expected[key]).toLowerCase();
      });
    });
  })) {
    const context2 = input2.resources.find(function(resource) {
      return resource.relativePath === "defaults/datalist/field/fixed-read.json";
    });
    requireValue(context2, "ListFieldsReadbackUnavailable", "baseline");
    const baseline = object(object(JSON.parse(context2.content), "fixed-read").baseline, "baseline").definitions;
    const observedIds = new Set(observed.map(function(field) {
      return field.FieldID;
    }));
    requireValue(Array.isArray(baseline) && baseline.every(function(field) {
      return observedIds.has(object(field, "baseline field").FieldID);
    }), "ListFieldsReadbackUnavailable", "baseline");
    return {
      status: "Failed",
      partialReceipts: [],
      error: { code: LIST_FIELDS_ABSENT, paths: [], source: "Host", disposition: "none" }
    };
  }
  for (const expected of upserts) {
    const matches = observed.filter(function(value) {
      return value.FieldID === expected.FieldID;
    });
    const actual = matches[0];
    requireValue(matches.length === 1 && actual, "ListFieldsReadbackMismatch", "FieldID");
    for (const [key, value] of Object.entries(expected)) {
      if (key === "DefaultValue" && value === null && !Object.hasOwn(actual, key))
        continue;
      requireValue(Object.hasOwn(actual, key), "ListFieldsReadbackMismatch", key);
      if (key === "Rules") {
        requireValue(typeof actual.Rules === "string" && typeof value === "string" && equal3(JSON.parse(actual.Rules), JSON.parse(value)), "ListFieldsReadbackMismatch", key);
      } else {
        requireValue(equal3(actual[key], value), "ListFieldsReadbackMismatch", key);
      }
    }
  }
  return {
    status: "Succeeded",
    actualStatus: 0,
    partialReceipts: [],
    receipt: { kind: "McpList", source: "VerifiedReadback", ListId: listId, Kind: "Fields", ObjectIds: ids, Deleted: false }
  };
}
function validateListWriteReadback(request, result, reads, fields, defaults, noWrite, persisted = false) {
  const reconciled = result.receipt?.kind === "McpList" && result.receipt.source === "VerifiedReadback";
  const absent = fields !== void 0 && result.error?.code === LIST_FIELDS_ABSENT && result.status === "Failed";
  requireValue(noWrite?.source === "VerifiedReadback" === absent && (!absent || noWrite?.code === LIST_FIELDS_ABSENT), "ListFieldsReadbackEvidenceMismatch", "noWrite");
  requireValue([reads, fields, defaults].filter(function(value) {
    return value !== void 0;
  }).length === Number(reconciled || absent) && !result.partialReceipts.some(function(receipt) {
    return receipt.kind === "McpList" && receipt.source === "VerifiedReadback";
  }), "ListCreateReadbackEvidenceMismatch", "outcome");
  if (reads !== void 0)
    requireValue(request && equal3(result, basicListCreateReadbackResult(request, reads)), "ListCreateReadbackEvidenceMismatch", "outcome");
  if (fields !== void 0)
    requireValue(request && equal3(result, verifyListFieldsReadback(request, fields, persisted)), "ListFieldsReadbackEvidenceMismatch", "outcome");
  if (defaults !== void 0)
    requireValue(request && equal3(result, listDefaultReadbackResult(request, defaults)), "ListDefaultReadbackEvidenceMismatch", "outcome");
}

// dist/contracts/uat-view-revision.generated.js
var uat_view_revision_generated_default = { "version": "20261106T023559Z", "endpoint": "disabled:test-endpoint", "snapshotHash": "90e0a0e2ac0123ec21dc119ad4beccc8dab05609b6c5847d2a7c3bae0da87fc6", "sourcePath": "docs/plugins/shared-builder/Mcp-view-contract.uat.20261106.json", "adapterBinding": "t10-uat-view-revision:90e0a0e2ac0123ec21dc119ad4beccc8dab05609b6c5847d2a7c3bae0da87fc6", "metadataVersion": "2.0", "operations": { "create": { "operationHash": "584550d6183558c163b7c09cdab726e2f23fd4783302482cb641dd7d67b04799", "rules": "input.Definition.Layout must match listId and ObjectId (LayoutID). Form Type must be 1; View Type must not be 1. Update replaces the complete layout including its permissions. Setting a default View retires the previous default. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "update": { "operationHash": "217dcd83c566f55822a0a25a4bb1fc8d49765a9f2f383d3a30e630977332628f", "rules": "input.Definition.Layout must match listId and ObjectId (LayoutID). Form Type must be 1; View Type must not be 1. Update replaces the complete layout including its permissions. Setting a default View retires the previous default. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." } } };

// dist/runtime/protocol.js
function json16(value) {
  assertJson(value);
  return value;
}
function checkedCandidate(value) {
  const record3 = exact(value, ["kind", "input"], ["baselineEvidence"], "candidate");
  requireValue(record3.kind === "Candidate", "WrongMessageKind", "candidate.kind");
  const result = candidate(record3.input);
  if (result.input.baseline) {
    const evidence = exact(record3.baselineEvidence, ["source", "contentHash", "complete"], [], "baselineEvidence");
    requireValue(["HostRead", "McpRead"].includes(String(evidence.source)) && evidence.complete === true, "UntrustedBaseline", "baselineEvidence");
    requireValue(contentHash(json16(result.input.baseline)) === sha256(evidence.contentHash), "BaselineHashMismatch", "baseline");
  } else
    requireValue(record3.baselineEvidence === void 0, "UnexpectedBaselineEvidence", "baselineEvidence");
  for (const resource of result.input.resources)
    requireValue(bytesHash(resource.content) === resource.contentHash, "ResourceHashMismatch", resource.relativePath);
  return deepFreeze({ ...result, ...record3.baselineEvidence ? { baselineEvidence: structuredClone(record3.baselineEvidence) } : {} });
}
function checkedBinding(value) {
  const binding = exact(value, ["environment", "host", "objectId", "operation", "toolName", "contractHash", "adapterBinding"], [], "binding");
  for (const key of ["objectId", "operation", "toolName", "adapterBinding"])
    text(binding[key], "binding.".concat(key));
  sha256(binding.contractHash);
  checkBinding(binding);
  return binding;
}
function checkedValidation(value, input2, argumentsValue) {
  const record3 = exact(value, ["candidateHash", "encodedArgumentsHash", "schemaHash", "policy", "checkedPaths"], [], "validation");
  sha256(record3.schemaHash);
  requireValue(record3.candidateHash === contentHash(json16(input2)), "StaleValidation", "validation.candidateHash");
  requireValue(record3.encodedArgumentsHash === contentHash(argumentsValue), "StaleCodecValidation", "validation.encodedArgumentsHash");
  requireValue(["ProductStrict", "ProductChangeScopedCompatibility"].includes(String(record3.policy)), "InvalidValidationPolicy", "validation.policy");
  requireValue(Array.isArray(record3.checkedPaths) && record3.checkedPaths.every(function(p) {
    return typeof p === "string";
  }), "InvalidPaths", "validation.checkedPaths");
  requireValue(input2.input.changedPaths.every(function(p) {
    return record3.checkedPaths.some(function(c) {
      return p === c || p.startsWith(c + "/");
    });
  }), "MissingChangeValidation", "validation.checkedPaths");
  return record3;
}
function fixRequest(input2) {
  exact(input2, ["candidate", "validation", "binding", "arguments", "resourceSnapshotHash"], [], "fixed");
  const fixedCandidate = checkedCandidate(input2.candidate);
  const binding = checkedBinding(input2.binding);
  const args = json16(input2.arguments);
  if (fixedCandidate.input.objectKind === "ComponentPermissions") {
    requireValue(binding.adapterBinding === COMPONENT_PERMISSION_BINDING && binding.objectId === "component.permissions" && binding.operation === "update" && binding.contractHash === componentPermissionToolHash && canonicalJson(args) === canonicalJson(componentPermissionExecutionArguments(fixedCandidate.input)), "PermissionFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === componentPermissionToolHash && input2.validation.policy === "ProductChangeScopedCompatibility" && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "PermissionValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "AIAgent" || fixedCandidate.input.objectKind === "Copilot") {
    const kind = fixedCandidate.input.objectKind;
    requireValue(binding.adapterBinding === akAgentExecutionBinding(fixedCandidate.input) && binding.objectId === akAgentObjectId(kind) && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(anyAkAgentExecutionArguments(fixedCandidate.input)), "AkAgentFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (isNativeAkAgentSaveInput(fixedCandidate.input) && fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "AkAgentValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "Dashboard") {
    requireValue(binding.adapterBinding === dashboardExecutionBinding(fixedCandidate.input) && binding.objectId === "dashboard.page" && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(dashboardExecutionArguments(fixedCandidate.input)), "DashboardFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (isNativeDashboardSaveInput(fixedCandidate.input) && fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "DashboardValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "DataReport") {
    requireValue(binding.adapterBinding === dataReportExecutionBinding(fixedCandidate.input) && binding.objectId === "report.data" && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(dataReportExecutionArguments(fixedCandidate.input)), "DataReportFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (fixedCandidate.input.definition.kind === "NativeDataReportDraftCandidate" && fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "DataReportValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "FormReport") {
    requireValue(binding.adapterBinding === (isNativeFormReportDraftInput(fixedCandidate.input) ? formReportNativeBinding(fixedCandidate.input) : fixedCandidate.input.definition.kind === "NativeRealSourceFormReportCandidate" ? REAL_SOURCE_FORM_REPORT_BINDING : FORM_REPORT_EXECUTION_BINDING) && binding.objectId === "report.form" && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(isNativeFormReportDraftInput(fixedCandidate.input) ? formReportDraftExecutionArguments(fixedCandidate.input) : anyFormReportExecutionArguments(fixedCandidate.input)), "ReportFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "ReportValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "ListWorkflowBundle") {
    requireValue(binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING && binding.objectId === "list.workflow-bundle" && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(listWorkflowExecutionArguments(fixedCandidate.input)), "BundleStoreFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === listWorkflowSaveToolHash && input2.validation.policy === (fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "BundleStoreValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "Workflow") {
    requireValue(binding.adapterBinding === workflowExecutionBinding(fixedCandidate.input) && binding.objectId === (fixedCandidate.input.target.workflowType === 3 ? "workflow.scheduled" : "workflow.approval") && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(workflowExecutionArguments(fixedCandidate.input)), "WorkflowFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "WorkflowValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "AppRoot" || fixedCandidate.input.objectKind === "AppResource") {
    requireValue(binding.objectId === (fixedCandidate.input.objectKind === "AppRoot" ? "app.info" : "app." + fixedCandidate.input.target.category.toLowerCase()) && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(appExecutionArguments(fixedCandidate.input)), "AppFixedRequestMismatch", "arguments/binding");
  } else {
    const unit = { DocumentLibrary: "info", BasicList: "info", View: "view", Form: "form", ListInfo: "info", Fields: "fields", FormDisplay: "form-display", Notification: "notification", PublicForm: "public-form" }[fixedCandidate.input.objectKind];
    const domain = fixedCandidate.input.target.listType === 16 ? "document" : "list";
    const nativeLibraryView = fixedCandidate.input.target.listType === 16 && fixedCandidate.input.objectKind === "View" && ["codex", "claude", "workbuddy", "product"].includes(binding.host) && binding.adapterBinding === native_view_generated_default.adapterBinding && binding.toolName === "appbuilder_list_object_write" && binding.contractHash === (binding.environment === "production" ? productionListObjectWriteHash : native_view_generated_default.tools.appbuilder_list_object_write.declarationHash);
    const completeLibraryCreate = fixedCandidate.input.target.listType === 16 && fixedCandidate.input.objectKind === "View" && fixedCandidate.input.operation === "Create" && ["codex", "claude", "workbuddy", "product"].includes(binding.host) && binding.adapterBinding === uat_view_revision_generated_default.adapterBinding && binding.toolName === "appbuilder_list_object_write" && binding.contractHash === UAT_VIEW_CONTRACT.tools.appbuilder_list_object_write.safeContentHash;
    const libraryForm = fixedCandidate.input.target.listType === 16 && binding.adapterBinding === native_form_generated_default.adapterBinding && (fixedCandidate.input.objectKind === "Form" && binding.objectId === "list.form" && binding.toolName === "appbuilder_list_object_write" && binding.contractHash === native_form_generated_default.tools.appbuilder_list_object_write.declarationHash || fixedCandidate.input.objectKind === "FormDisplay" && binding.objectId === "list.form-display" && binding.toolName === "appbuilder_list_write" && binding.contractHash === native_form_generated_default.tools.appbuilder_list_write.declarationHash);
    requireValue((binding.objectId === "".concat(domain, ".").concat(unit) || (nativeLibraryView || completeLibraryCreate) && binding.objectId === "list.view" || libraryForm) && binding.operation === fixedCandidate.input.operation.toLowerCase(), "OperationMismatch", "binding");
    const outer = exact(args, ["applicationId", "listId", "input"], ["View", "Form", "Notification", "PublicForm"].includes(fixedCandidate.input.objectKind) ? ["kind"] : [], "arguments");
    requireValue(outer.applicationId === fixedCandidate.input.target.applicationId && outer.listId === fixedCandidate.input.target.listId, "IdentityMismatch", "arguments");
    const operationInput = object(outer.input, "arguments.input");
    requireValue(operationInput.Mode === fixedCandidate.input.operation && !Object.hasOwn(operationInput, "DeleteIds") && !Object.hasOwn(operationInput, "Deletes"), "OperationMismatch", "arguments.input");
    if (fixedCandidate.input.objectKind === "Notification" || fixedCandidate.input.objectKind === "PublicForm") {
      const kind = fixedCandidate.input.objectKind;
      requireValue(outer.kind === kind, "OperationMismatch", "kind");
      exact(operationInput, ["Mode", "ObjectId", "Definition"], [], "input");
      const definition = object(exact(operationInput.Definition, [kind], [], "Definition")[kind], kind);
      const approved = object(fixedCandidate.input.definition, kind);
      const allowedStatus = definition.Status === approved.Status && (definition.Status === 0 || definition.Status === 1 || kind === "PublicForm" && definition.Status === 2);
      requireValue(operationInput.ObjectId === fixedCandidate.input.target.objectId && definition.ID === operationInput.ObjectId && definition.ListID === fixedCandidate.input.target.listId && allowedStatus, "IdentityMismatch", kind);
    } else if (fixedCandidate.input.objectKind === "View" || fixedCandidate.input.objectKind === "Form") {
      requireValue(outer.kind === fixedCandidate.input.objectKind, "OperationMismatch", "arguments.kind");
      exact(operationInput, ["Mode", "ObjectId", "Definition"], [], "arguments.input");
      requireValue(operationInput.ObjectId === fixedCandidate.input.target.objectId, "IdentityMismatch", "ObjectId");
      const definition = exact(operationInput.Definition, ["Layout"], [], "arguments.input.Definition");
      const layout = object(definition.Layout, "Layout");
      requireValue(layout.LayoutID === fixedCandidate.input.target.objectId && layout.ListID === fixedCandidate.input.target.listId, "IdentityMismatch", "Layout");
    } else if (fixedCandidate.input.objectKind === "Fields") {
      const changes = ["codex-native-fields-v1", "codex-native-document-library-v1"].includes(binding.adapterBinding) ? exact(exact(operationInput, ["Mode", "Fields"], [], "arguments.input").Fields, ["Upserts"], [], "Fields") : exact(operationInput, ["Mode", "Upserts"], [], "arguments.input");
      requireValue(Array.isArray(changes.Upserts) && changes.Upserts.length > 0, "InvalidFields", "Upserts");
    } else {
      exact(operationInput, ["Mode", "Metadata"], fixedCandidate.input.objectKind === "BasicList" ? ["Fields"] : [], "arguments.input");
      object(operationInput.Metadata, "Metadata");
      if (fixedCandidate.input.objectKind === "BasicList")
        requireValue(canonicalJson(args) === canonicalJson(encodeBasicList(fixedCandidate.input.definition, fixedCandidate.input.target)), "BasicListFieldsMismatch", "arguments");
    }
  }
  const fixed = {
    kind: "FixedRequest",
    candidate: fixedCandidate,
    validation: checkedValidation(input2.validation, fixedCandidate, args),
    binding,
    arguments: args,
    resourceSnapshotHash: sha256(input2.resourceSnapshotHash)
  };
  return deepFreeze(structuredClone({ ...fixed, requestHash: contentHash(json16(fixed)) }));
}
function parseEnvelope(value) {
  const envelope = exact(value, ["protocolVersion", "sdkVersion", "context", "message", "payload"], [], "envelope");
  requireValue(envelope.protocolVersion === PROTOCOL_VERSION && envelope.sdkVersion === SDK_VERSION, "VersionMismatch", "version");
  const context2 = exact(envelope.context, ["requestId", "traceId"], ["parentRequestId", "runId", "planRef", "stepKey", "attempt"], "context");
  for (const [key, val] of Object.entries(context2)) {
    if (key === "attempt")
      requireValue(Number.isSafeInteger(val) && Number(val) > 0, "InvalidAttempt", key);
    else
      text(val, "context.".concat(key));
  }
  let payload;
  if (envelope.message === "Candidate")
    payload = checkedCandidate(envelope.payload);
  else if (envelope.message === "FixedRequest") {
    const fixed = exact(envelope.payload, ["kind", "candidate", "validation", "binding", "arguments", "requestHash", "resourceSnapshotHash"], [], "fixed");
    requireValue(fixed.kind === "FixedRequest", "WrongMessageKind", "fixed.kind");
    const { kind: _kind, requestHash, ...input2 } = fixed;
    payload = fixRequest(input2);
    requireValue(payload.requestHash === requestHash, "RequestHashMismatch", "requestHash");
  } else {
    requireValue(envelope.message === "Result", "UnknownMessage", "message");
    payload = validateResult(envelope.payload);
  }
  return deepFreeze({ protocolVersion: PROTOCOL_VERSION, sdkVersion: SDK_VERSION, context: structuredClone(context2), message: envelope.message, payload });
}
function transitionStep(from, to) {
  const allowed = {
    Pending: ["Prepared", "Failed", "WaitingManual"],
    Prepared: ["Submitting", "Failed", "WaitingManual"],
    Submitting: ["Succeeded", "Failed", "WaitingManual"],
    Succeeded: [],
    Failed: [],
    WaitingManual: []
  };
  requireValue(allowed[from]?.includes(to), "InvalidStepTransition", "".concat(from, "/").concat(to));
  return to;
}
function interruptedSubmission(source3, code) {
  return validateResult({ status: "Unknown", partialReceipts: [], error: { code, paths: [], source: source3, disposition: "manual" } });
}

// dist/runtime/view-source.generated.js
var VIEW_RULES_HASH = "d9a6a083b588eb12dc9ef455b1f71fd19d91951d4913bcd72760100081bfbfc9";

// dist/runtime/uat-view-revision.js
var UAT_VIEW_REVISION_20261106 = deepFreeze(uat_view_revision_generated_default);
var VIEW_CREATE_REVISION_20261106_RULES_HASH = contentHash({
  create: view_create_source_generated_default.rulesHash,
  filter: VIEW_RULES_HASH,
  contract: uat_view_revision_generated_default.operations.create.operationHash,
  revision: uat_view_revision_generated_default.snapshotHash
});
function usesUatViewRevision20261106(binding) {
  return binding.adapterBinding === uat_view_revision_generated_default.adapterBinding;
}
function createPreparationRevision(binding) {
  return usesUatViewRevision20261106(binding) || binding.adapterBinding === native_view_generated_default.adapterBinding ? uat_view_revision_generated_default.snapshotHash : void 0;
}

// dist/runtime/workflow-lifecycle.js
var json17 = function(v) {
  assertJson(v);
  return v;
};
var same25 = function(a, b) {
  return canonicalJson(json17(a)) === canonicalJson(json17(b));
};
var phases = ["Publish", "Start", "TasksBefore", "TaskVariables", "Handle", "TasksAfter", "FormVariables"];
var toolNames = ["appbuilder_component_publish", "workflow_form_start", "workflow_tasks_query", "workflow_task_variables_get", "workflow_task_handle", "workflow_tasks_query", "workflow_form_variables_get"];
var taskPageSize = 100;
function workflowLifecycleSource(run, lifecycle) {
  const step = run.steps.find(function(s) {
    return s.definition.stepKey === lifecycle.sourceStepKey;
  }), state2 = step?.attempts.at(-1);
  const request = state2?.prepared?.request, input2 = request?.candidate.input;
  requireValue(matchesMcpEndpoint(run.identity) && isNativeHost(run.identity.host) && state2?.attempt === lifecycle.sourceAttempt && state2.state === "Succeeded" && state2.result?.status === "Succeeded" && state2.result.receipt?.kind === "WorkflowSaveAcknowledgement" && request?.requestHash === lifecycle.sourceRequestHash && input2?.objectKind === "Workflow" && input2.target.workflowType === 2 && "nativeSaveContractHash" in input2, "WorkflowLifecycleSaveUnconfirmed", "source");
  requireValue(input2.objectKind === "Workflow" && input2.target.workflowType === 2 && "nativeSaveContractHash" in input2, "WorkflowLifecycleTypeMismatch", "source");
  if (object(lifecycle.input, "lifecycle.input").kind !== "PublishOnly")
    requireValue(run.steps.every(function(s) {
      return s.attempts.at(-1)?.state === "Succeeded";
    }), "WorkflowLifecycleSaveIncomplete", "steps");
  return input2;
}
function checkedWorkflowLifecycleInput(input2, source3) {
  object(input2, "lifecycle.input");
  if ("kind" in input2) {
    exact(input2, ["kind"], [], "lifecycle.input");
    requireValue(input2.kind === "PublishOnly", "WorkflowLifecycleInputInvalid", "kind");
    return deepFreeze(structuredClone(input2));
  }
  exact(input2, ["applicantId", "variableId", "startValue", "handledValue", "outcome", "comments"], [], "lifecycle.input");
  int64(input2.applicantId);
  for (const key of ["variableId", "startValue", "handledValue", "comments"])
    text(input2[key], key);
  requireValue(input2.startValue.length <= 2e3 && input2.handledValue.length <= 2e3 && input2.comments.length <= 2e3 && ["Approved", "Rejected"].includes(input2.outcome), "WorkflowLifecycleInputInvalid", "input");
  const definition = source3.definition.definition, nodes = definition.childshapes;
  requireValue(nodes.length === 5 && nodes.every(function(n) {
    return ["StartNoneEvent", "MultiAssignmentTask", "EndNoneEvent", "SequenceFlow"].includes(n.stencil.id);
  }), "WorkflowLifecycleGraphOutsideScope", "definition");
  const task = nodes.find(function(n) {
    return n.stencil.id === "MultiAssignmentTask";
  }), assignments = task?.properties.usertaskassignment;
  requireValue(Array.isArray(assignments) && assignments.length === 1, "WorkflowLifecycleAssignmentOutsideScope", "assignment");
  const assignment = object(assignments[0], "assignment");
  requireValue(task && task.properties.tasktype === "approve" && assignment.type === "user" && assignment.method === "direct" && assignment.value === input2.applicantId && same25(task.properties.notifyrules, []) && nodes.filter(function(n) {
    return n.stencil.id !== "SequenceFlow";
  }).every(function(n) {
    return n.properties.isenabledemail === false;
  }), "WorkflowLifecycleAssignmentOutsideScope", "task");
  requireValue(definition.variables.basic.length === 1 && definition.variables.basic[0].id === input2.variableId && definition.variables.basic[0].type === "text" && definition.variables.listref.length === 0, "WorkflowLifecycleVariableOutsideScope", "variables");
  return deepFreeze(structuredClone(input2));
}
function response(lifecycle, phase) {
  return lifecycle.calls.find(function(c) {
    return c.phase === phase && c.result?.status === "Succeeded";
  })?.result;
}
function taskPage(lifecycle) {
  return lifecycle.calls.at(-1)?.result?.nextPage ?? 1;
}
function nextWorkflowLifecyclePhase(lifecycle) {
  const last = lifecycle.calls.at(-1);
  if (!last)
    return "Publish";
  if (!last.result || ["Unknown", "Failed"].includes(last.result.status))
    return null;
  if (last.result.status === "Pending")
    return lifecycle.calls.filter(function(c) {
      return c.phase === last.phase;
    }).length < 5 ? last.phase : null;
  if ("kind" in lifecycle.input)
    return null;
  return phases[phases.indexOf(last.phase) + 1] ?? null;
}
function workflowLifecycleCallData(run, lifecycle, phase) {
  const source3 = workflowLifecycleSource(run, lifecycle), input2 = lifecycle.input;
  const started = response(lifecycle, "Start")?.instance, taskId = response(lifecycle, "TasksBefore")?.taskId;
  let args;
  if (phase === "Publish")
    args = { applicationId: source3.target.applicationId, kind: "Workflow", resourceId: source3.target.workflowId };
  else {
    requireValue(!("kind" in input2), "WorkflowLifecyclePhaseOutsideScope", phase);
    if (phase === "Start")
      args = { key: source3.target.key, request: { ApplicantID: input2.applicantId, Variables: { [input2.variableId]: input2.startValue } } };
    else {
      requireValue(started, "WorkflowLifecycleInstanceUnconfirmed", "Start");
      if (phase === "TasksBefore")
        args = { input: { Action: "List", Status: "Pending", WorkflowKey: source3.target.key, PageIndex: taskPage(lifecycle), PageSize: taskPageSize } };
      else if (phase === "FormVariables")
        args = { id: started.id, select: input2.variableId };
      else {
        requireValue(taskId, "WorkflowLifecycleTaskUnconfirmed", "TasksBefore");
        if (phase === "TasksAfter")
          args = { input: { Action: "Get", TaskId: taskId } };
        else
          args = phase === "TaskVariables" ? { id: taskId } : { id: taskId, request: { Outcome: input2.outcome, Comments: input2.comments, Variables: { [input2.variableId]: input2.handledValue } } };
      }
    }
  }
  const name = toolNames[phases.indexOf(phase)];
  const registeredToolName = registeredTool(name);
  const contractHash = sha256(WORKFLOW_LIFECYCLE_TOOLS[pinnedTool(name)].declarationHash);
  const requestHash = contentHash(json17({ identity: run.identity, sourceRequestHash: lifecycle.sourceRequestHash, inputHash: lifecycle.inputHash, phase, registeredToolName, contractHash, arguments: args }));
  return { phase, registeredToolName, contractHash, arguments: args, requestHash };
}
function decodeWorkflowLifecycleResponse(run, lifecycle, phase, raw2) {
  try {
    const body = object(parseMcpBody(raw2), "response");
    const source3 = workflowLifecycleSource(run, lifecycle), input2 = lifecycle.input;
    if (phase === "Publish") {
      requireValue(body.ResourceId === source3.target.workflowId, "WorkflowLifecyclePublicationTargetMismatch", "ResourceId");
      if (body.Status === "Failed")
        return { status: "Failed", errorCode: "WorkflowPublicationFailed" };
      requireValue(body.Status === "Published", "WorkflowLifecyclePublicationUnknown", "Status");
      return { status: "Succeeded" };
    }
    requireValue(!("kind" in input2), "WorkflowLifecyclePhaseOutsideScope", phase);
    requireValue(body.Status === 0, "WorkflowLifecycleResponseUnknown", "Status");
    if (phase === "Start") {
      const data3 = exact(body.Data, ["ApplicationID", "FlowNo"], ["link"], "Data");
      requireValue(data3.link == null || typeof data3.link === "string", "WorkflowLifecycleResponseUnknown", "Data.link");
      int64(data3.ApplicationID);
      text(data3.FlowNo, "FlowNo");
      return { status: "Succeeded", instance: { id: data3.ApplicationID, flowNo: data3.FlowNo } };
    }
    if (phase === "Handle") {
      requireValue(body.Data === "True", "WorkflowLifecycleHandleUnknown", "Data");
      return { status: "Succeeded" };
    }
    if (phase === "TaskVariables" || phase === "FormVariables") {
      const data3 = body.Data;
      requireValue(data3 && data3[input2.variableId] === (phase === "TaskVariables" ? input2.startValue : input2.handledValue), "WorkflowLifecycleVariableMismatch", "Data");
      return { status: "Succeeded" };
    }
    requireValue(Array.isArray(body.Data), "WorkflowLifecycleTasksIncomplete", "Data");
    const instance = response(lifecycle, "Start").instance;
    if (phase === "TasksAfter") {
      requireValue(body.Data.length === 1, "WorkflowLifecycleTasksIncomplete", "Data");
      const task2 = object(body.Data[0], "Data");
      requireValue(task2.TaskId === response(lifecycle, "TasksBefore").taskId && task2.ApplicationId === instance.id && task2.WorkflowKey === source3.target.key && task2.AssigneeId === input2.applicantId, "WorkflowLifecycleTaskScopeMismatch", "Data");
      if (task2.CompletedAt === null)
        return { status: "Pending" };
      text(task2.CompletedAt, "CompletedAt");
      return { status: "Succeeded" };
    }
    const page = taskPage(lifecycle), offset = (page - 1) * taskPageSize, total = body.TotalCount;
    requireValue(typeof total === "number" && Number.isSafeInteger(total) && total >= 0 && body.Data.length === Math.min(taskPageSize, Math.max(0, total - offset)), "WorkflowLifecycleTasksIncomplete", "Data");
    const tasks = body.Data.map(function(item) {
      return object(item, "Data");
    }).filter(function(task2) {
      return task2.ApplicationId === instance.id;
    });
    if (tasks.length === 0)
      return total > offset + taskPageSize ? { status: "Pending", nextPage: page + 1 } : { status: "Pending" };
    const task = tasks[0];
    requireValue(tasks.length === 1 && task.WorkflowKey === source3.target.key && task.AssigneeId === input2.applicantId && task.CompletedAt === null, "WorkflowLifecycleTaskScopeMismatch", "Data");
    int64(task.TaskId);
    return { status: "Succeeded", taskId: task.TaskId };
  } catch {
    return { status: "Unknown", errorCode: "WorkflowLifecycleResponseUnconfirmed" };
  }
}
function validateWorkflowLifecycle(run) {
  const lifecycle = run.workflowLifecycle;
  if (!lifecycle)
    return;
  exact(lifecycle, ["formatVersion", "sourceStepKey", "sourceAttempt", "sourceRequestHash", "input", "inputHash", "calls"], [], "lifecycle");
  requireValue(lifecycle.formatVersion === "T20-MinimalLifecycle-1.0" && Number.isSafeInteger(lifecycle.sourceAttempt) && lifecycle.sourceAttempt > 0 && Array.isArray(lifecycle.calls), "WorkflowLifecycleInvalid", "lifecycle");
  sha256(lifecycle.sourceRequestHash);
  sha256(lifecycle.inputHash);
  checkedWorkflowLifecycleInput(lifecycle.input, workflowLifecycleSource(run, lifecycle));
  requireValue(lifecycle.inputHash === contentHash(json17(lifecycle.input)), "WorkflowLifecycleInputHashMismatch", "input");
  const prior = { ...lifecycle, calls: [] }, refs = /* @__PURE__ */ new Set();
  for (const call of lifecycle.calls) {
    exact(call, ["actionRef", "phase", "registeredToolName", "contractHash", "arguments", "requestHash"], ["response", "responseHash", "result"], "call");
    text(call.actionRef, "actionRef");
    requireValue(!refs.has(call.actionRef), "WorkflowLifecycleDuplicateAction", "actionRef");
    refs.add(call.actionRef);
    requireValue(nextWorkflowLifecyclePhase(prior) === call.phase && same25({ phase: call.phase, registeredToolName: call.registeredToolName, contractHash: call.contractHash, arguments: call.arguments, requestHash: call.requestHash }, workflowLifecycleCallData(run, prior, call.phase)), "WorkflowLifecycleCallMismatch", "call");
    if (call.response !== void 0) {
      requireValue(call.responseHash === contentHash(call.response) && same25(call.result, decodeWorkflowLifecycleResponse(run, prior, call.phase, call.response)), "WorkflowLifecycleResponseMismatch", "response");
    } else
      requireValue(call.result === void 0 && call.responseHash === void 0, "WorkflowLifecycleResponseRequired", "result");
    prior.calls.push(call);
  }
}
function workflowLifecycleSummary(run) {
  validateWorkflowLifecycle(run);
  const lifecycle = run.workflowLifecycle;
  if (!lifecycle)
    return { status: "NotStarted", next: null };
  const last = lifecycle.calls.at(-1), next = nextWorkflowLifecyclePhase(lifecycle);
  const publishOnly = "kind" in lifecycle.input;
  const finalPhase = publishOnly ? "Publish" : "FormVariables";
  const status = run.cancelled ? "Cancelled" : next ? "Ready" : last?.result?.status === "Succeeded" && last.phase === finalPhase ? "Complete" : last?.result?.status === "Failed" ? "Failed" : "Unknown";
  const proof = status === "Complete" ? publishOnly ? "WorkflowPublicationVerified" : "MinimalWorkflowLifecycleVerified" : "Incomplete";
  return deepFreeze({
    status,
    next: run.cancelled ? null : next,
    proof,
    terminalStateVerified: false,
    historyVerified: false,
    automaticReplay: false,
    calls: structuredClone(lifecycle.calls)
  });
}

// dist/runtime/step-record.js
function confirmedSubmission(run, stepKey, attempt) {
  const step = run.steps.find(function(s) {
    return s.definition.stepKey === stepKey;
  });
  if (!step)
    return null;
  const state2 = currentAttempt(step), request = state2.prepared?.request, result = state2.result, receipt = result?.receipt;
  if (attempt !== void 0 && state2.attempt !== attempt)
    return null;
  if (isAkAgentKind(step.definition.objectKind) && !(request && isAkAgentSaveBinding(request.binding.adapterBinding) && isNativeAkAgentSaveInput(request.candidate.input)) || step.definition.objectKind === "Dashboard" && !(request && request.binding.adapterBinding === DASHBOARD_SAVE_BINDING && isNativeDashboardSaveInput(request.candidate.input)) || step.definition.objectKind === "DataReport" && !(request && request.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING && isNativeDataReportDraftInput(request.candidate.input)) || step.definition.objectKind === "FormReport" && !(request && isFormReportNativeBinding(request.binding.adapterBinding) && isNativeFormReportDraftInput(request.candidate.input)) || step.definition.objectKind === "Workflow" && ![WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(request?.binding.adapterBinding ?? ""))
    return null;
  if (state2.state !== "Succeeded" || result?.status !== "Succeeded" || result.actualStatus !== 0 || !state2.fileAction || !request || result.partialReceipts.length)
    return null;
  if (!same26(request.candidate.input.target, step.definition.target) || request.candidate.input.objectKind !== step.definition.objectKind || request.candidate.input.operation !== step.definition.operation || !same26(request.binding, state2.fileAction.binding))
    return null;
  let ids;
  if (isNativeAkAgentSaveInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "AkAgentSaveAcknowledgement")
      return null;
    const response3 = state2.fileReceipts?.find(function(r) {
      return r.outcome.result.status === "Succeeded";
    })?.outcome.akAgentSaveResponse;
    if (!response3)
      return null;
    validateAkAgentSaveResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.agentId, ...receipt.componentIds];
  } else if (isNativeDashboardSaveInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "DashboardSaveAcknowledgement")
      return null;
    const response3 = state2.fileReceipts?.find(function(r) {
      return r.outcome.result.status === "Succeeded";
    })?.outcome.dashboardSaveResponse;
    if (!response3)
      return null;
    validateDashboardSaveResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.pageId];
  } else if (isNativeDataReportDraftInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "DataReportSaveAcknowledgement")
      return null;
    validateDataReportDraftResult(request.candidate.input, request.requestHash, result);
    const response3 = state2.fileReceipts?.find(function(r) {
      return r.outcome.result.status === "Succeeded";
    })?.outcome.dataReportDraftResponse;
    if (!response3)
      return null;
    validateDataReportDraftResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.reportId];
  } else if (isNativeFormReportDraftInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "FormReportSaveAcknowledgement")
      return null;
    validateFormReportDraftResult(request.candidate.input, request.requestHash, result);
    const response3 = state2.fileReceipts?.find(function(r) {
      return r.outcome.result.status === "Succeeded";
    })?.outcome.formReportDraftResponse;
    if (!response3)
      return null;
    validateFormReportDraftResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.reportId];
  } else if (isNativeScheduledDraftInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "ScheduledWorkflowSaveAcknowledgement")
      return null;
    validateScheduledDraftResult(request.candidate.input, request.requestHash, result);
    const response3 = state2.fileReceipts?.find(function(r) {
      return r.outcome.result.status === "Succeeded";
    })?.outcome.scheduledSaveResponse;
    if (!response3)
      return null;
    validateScheduledDraftSaveResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.workflowId];
  } else if (isNativeWorkflowExecutionInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "WorkflowSaveAcknowledgement")
      return null;
    validateNativeWorkflowResult(request.candidate.input, request.requestHash, result);
    const response3 = state2.fileReceipts?.find(function(r) {
      return r.outcome.result.status === "Succeeded";
    })?.outcome.workflowSaveResponse;
    if (!response3)
      return null;
    validateWorkflowSaveResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.workflowId];
  } else if (request.candidate.input.objectKind === "AppRoot") {
    validateAppResult(request.candidate.input, request.requestHash, result);
    if (receipt?.kind !== "AppAcknowledgement" || receipt.data !== receipt.applicationId)
      return null;
    ids = [receipt.applicationId];
  } else {
    if (receipt?.kind !== "McpList" || receipt.ListId !== step.definition.target.listId || receipt.Deleted !== false || receipt.DeletedIds?.length)
      return null;
    const kind = ["BasicList", "DocumentLibrary", "ListInfo", "FormDisplay"].includes(step.definition.objectKind) ? "List" : step.definition.objectKind === "ListWorkflowBundle" ? "WorkflowBundle" : step.definition.objectKind;
    ids = request.candidate.input.objectKind === "Fields" ? request.candidate.input.definition.Upserts.map(function(f) {
      return f.FieldID;
    }) : [step.definition.target.objectId];
    if (receipt.Kind !== kind || !same26(receipt.ObjectIds, ids))
      return null;
  }
  return deepFreeze({
    identity: run.identity,
    definition: step.definition,
    attempt: state2.attempt,
    operationId: state2.operationId,
    actionRef: state2.fileAction.actionRef,
    requestHash: request.requestHash,
    sourceSchema: request.candidate.input.definition,
    sourceSchemaHash: contentHash(asJson3(request.candidate.input.definition)),
    confirmedIds: ids,
    proof: isNativeAkAgentSaveInput(request.candidate.input) || request.candidate.input.objectKind === "Workflow" || isNativeDashboardSaveInput(request.candidate.input) || isNativeDataReportDraftInput(request.candidate.input) || isNativeFormReportDraftInput(request.candidate.input) ? "CompletedSaveAndPreservedRequest" : "OwnReceiptAndSubmittedSchema"
  });
}
var asJson3 = function(value) {
  assertJson(value);
  return value;
};
var same26 = function(left, right) {
  return canonicalJson(asJson3(left)) === canonicalJson(asJson3(right));
};
var currentAttempt = function(step) {
  return step.attempts[step.attempts.length - 1];
};
var dependsOn = function(run, step, key) {
  return step.definition.dependencyStepKeys.some(function(dependency) {
    return dependency === key || dependsOn(run, run.steps.find(function(s) {
      return s.definition.stepKey === dependency;
    }), key);
  });
};
function checkConnection(value) {
  exact(value, ["environment", "host", "endpoint", "connectionIdentity"], [], "connection");
  requireValue(["uat", "production"].includes(value.environment) && ["codex", "claude", "workbuddy", "product"].includes(value.host), "InvalidConnection", "connection");
  const url = new URL(text(value.endpoint, "endpoint"));
  requireValue(["https:", "http:"].includes(url.protocol) && !url.username && !url.password && !url.search && !url.hash && url.href === value.endpoint, "InvalidEndpoint", "endpoint");
  text(value.connectionIdentity, "connectionIdentity");
}
function connectionOf(identity2) {
  const { environment, host, endpoint: endpoint2, connectionIdentity } = identity2;
  return { environment, host, endpoint: endpoint2, connectionIdentity };
}
function checkIdentity(value) {
  exact(value, ["runId", "planRef", "planHash", "environment", "host", "endpoint", "connectionIdentity"], [], "identity");
  text(value.runId, "runId");
  text(value.planRef, "planRef");
  if (value.planHash !== value.runId)
    sha256(value.planHash);
  checkConnection(connectionOf(value));
}
function checkDefinition(value) {
  exact(value, ["stepKey", "target", "objectKind", "operation", "dependencyStepKeys"], ["identitySource"], "step");
  if (value.identitySource) {
    exact(value.identitySource, ["kind", "responseHash"], [], "identitySource");
    requireValue(value.identitySource.kind === "McpNecessaryIdentityRead", "InvalidIdentitySource", "kind");
    sha256(value.identitySource.responseHash);
  }
  text(value.stepKey, "stepKey");
  if (value.operation === "Delete") {
    requireValue(value.objectKind !== "AppRoot" && value.objectKind !== "AppResource", "AppOperationOutsideScope", "operation");
    requireValue(value.objectKind === "Notification" && !value.identitySource, "InvalidStepDefinition", "step");
    exact(value.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
    for (const key of ["applicationId", "listId", "objectId"])
      int64(value.target[key]);
    requireValue(value.target.listType === 1 && value.target.objectId !== value.target.listId, "InvalidStepDefinition", "target");
  } else if (value.objectKind === "ComponentPermissions") {
    checkComponentPermissionExecutionTarget(value.target, value.operation);
    requireValue(!value.identitySource, "PermissionIdentitySourceUnexpected", "identitySource");
  } else if (isAkAgentKind(value.objectKind)) {
    checkAkAgentExecutionTarget(value.target, value.operation, true);
    requireValue(value.target.kind === value.objectKind && !value.identitySource, "AkAgentFormalIdentityUnavailable", "identitySource/target");
  } else if (value.objectKind === "Dashboard") {
    checkDashboardExecutionTarget(value.target, value.operation, true);
    requireValue(!value.identitySource, "DashboardFormalIdentityUnavailable", "identitySource");
  } else if (value.objectKind === "DataReport") {
    checkDataReportParentExecutionTarget(value.target, value.operation);
    requireValue(!value.identitySource, "DataReportFormalIdentityUnavailable", "identitySource");
  } else if (value.objectKind === "FormReport") {
    (value.operation === "Create" ? checkRealSourceFormReportExecutionTarget : checkFormReportExecutionTarget)(value.target, value.operation);
    requireValue(!value.identitySource, "FormReportFormalIdentityUnavailable", "identitySource");
  } else if (value.objectKind === "ListWorkflowBundle") {
    checkListWorkflowExecutionTarget(value.target, value.operation);
  } else if (value.objectKind === "Workflow") {
    checkWorkflowExecutionTarget(value.target, value.operation);
    requireValue(!value.identitySource, "WorkflowFormalIdentityUnavailable", "identitySource");
  } else if (value.objectKind === "AppRoot" || value.objectKind === "AppResource")
    checkAppExecutionTarget(value.target, value.operation, value.objectKind);
  else {
    exact(value.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
    for (const key of ["applicationId", "listId", "objectId"])
      int64(value.target[key]);
    requireValue([1, 16].includes(requireListTarget(value.target).listType) && ["DocumentLibrary", "BasicList", "View", "Form", "ListInfo", "Fields", "FormDisplay", "Notification", "PublicForm"].includes(value.objectKind) && ["Create", "Update"].includes(value.operation), "InvalidStepDefinition", "step");
  }
  requireValue(Array.isArray(value.dependencyStepKeys) && value.dependencyStepKeys.every(function(key) {
    return typeof key === "string" && key.length > 0;
  }) && new Set(value.dependencyStepKeys).size === value.dependencyStepKeys.length, "InvalidDependencies", "step");
}
function targetKey(run, step) {
  const target2 = isAkAgentKind(step.definition.objectKind) ? { applicationId: step.definition.target.applicationId, agentId: step.definition.target.agentId } : step.definition.objectKind === "Dashboard" ? { applicationId: step.definition.target.applicationId, pageId: step.definition.target.pageId } : ["DataReport", "FormReport"].includes(step.definition.objectKind) ? { applicationId: step.definition.target.applicationId, reportId: step.definition.target.reportId } : step.definition.objectKind === "Workflow" ? { applicationId: step.definition.target.applicationId, workflowId: step.definition.target.workflowId } : step.definition.objectKind === "AppRoot" ? { ...step.definition.target, category: "Root" } : step.definition.target;
  return contentHash(asJson3({
    environment: run.identity.environment,
    endpoint: run.identity.endpoint,
    target: target2,
    objectKind: isAkAgentKind(step.definition.objectKind) ? "AkAgent" : step.definition.objectKind
  }));
}
function validateNoWrite(evidence, attempt, result) {
  exact(evidence, ["source", "operationId", "code"], [], "noWrite");
  requireValue(["LocalPreDispatch", "Adapter", "VerifiedReadback"].includes(evidence.source) && evidence.operationId === attempt.operationId && ["Failed", "Cancelled"].includes(result.status) && result.partialReceipts.length === 0 && !result.receipt, "InvalidNoWriteEvidence", "noWrite");
  requireValue(/^[A-Za-z][A-Za-z0-9_.-]{0,127}$/.test(evidence.code), "InvalidNoWriteEvidence", "noWrite.code");
}
function businessReceipt(result) {
  return result.status === "Succeeded" && result.receipt?.kind !== "HostAcknowledged";
}
function validateWorkflowPreparedBinding(identity2, definition, prepared2) {
  if (definition.objectKind === "ComponentPermissions" || prepared2.request?.candidate.input.objectKind === "ComponentPermissions") {
    const input3 = prepared2.request?.candidate.input;
    requireValue(prepared2.kind === "FixedRequest" && isComponentPermissionInput(input3) && definition.objectKind === "ComponentPermissions" && same26(input3.target, definition.target) && input3.operation === definition.operation && same26(prepared2.request.binding, prepared2.binding) && prepared2.snapshots.length === 0 && prepared2.request.resourceSnapshotHash === contentHash(asJson3([])) && input3.publication.environment === identity2.environment && input3.publication.host === identity2.host && input3.publication.endpoint === identity2.endpoint, "PermissionStoreBindingMismatch", "prepared");
    const context2 = input3.definition.input.context;
    if ("source" in context2)
      requireValue(context2.source === "ApprovedObjectPlan" && context2.planHash === prepared2.objectPlanHash, "PermissionObjectPlanBindingRequired", "prepared/objectPlanHash");
    return;
  }
  if (!["Workflow", "ListWorkflowBundle", "FormReport", "DataReport", "Dashboard", "AIAgent", "Copilot"].includes(definition.objectKind) && !["Workflow", "ListWorkflowBundle", "FormReport", "DataReport", "Dashboard", "AIAgent", "Copilot"].includes(prepared2.request?.candidate.input.objectKind ?? ""))
    return;
  const input2 = prepared2.request?.candidate.input;
  requireValue(prepared2.kind === "FixedRequest" && input2 && (input2.objectKind === "AIAgent" || input2.objectKind === "Copilot" || input2.objectKind === "Dashboard" || input2.objectKind === "DataReport" || input2.objectKind === "FormReport" || input2.objectKind === "Workflow" || input2.objectKind === "ListWorkflowBundle") && input2.objectKind === definition.objectKind && same26(input2.target, definition.target) && input2.operation === definition.operation && same26(prepared2.request.binding, prepared2.binding) && input2.publication.environment === identity2.environment && input2.publication.host === identity2.host && input2.publication.endpoint === identity2.endpoint && prepared2.request.resourceSnapshotHash === contentHash(asJson3(prepared2.snapshots.map(function(s) {
    return s.ref.snapshotHash;
  }))) && prepared2.snapshots.length === 1 && "kind" in prepared2.snapshots[0].ref, "WorkflowStoreBindingMismatch", "prepared");
  requireValue(input2.objectKind === "AIAgent" || input2.objectKind === "Copilot" || input2.objectKind === "Dashboard" || input2.objectKind === "DataReport" || input2.objectKind === "FormReport" || input2.objectKind === "Workflow" || input2.objectKind === "ListWorkflowBundle", "WorkflowStoreBindingMismatch", "kind");
  const ref = prepared2.snapshots[0].ref;
  const completeApproval = input2.objectKind === "Workflow" && input2.target.workflowType === 2 && "builderBindings" in input2 && input2.builderBindings !== void 0;
  const scopes = completeApproval ? normalizedScopes(input2.allowedScopes) : void 0;
  const catalogResources = scopes ? input2.resources.filter(function(resource) {
    return scopeAllows(resource.relativePath, scopes);
  }) : input2.resources;
  requireValue("kind" in ref && same26(ref.release, input2.resourceRelease) && same26(ref.allowedScopes, input2.allowedScopes) && same26(ref.resources, catalogResources.map(function(r) {
    return { relativePath: r.relativePath, contentHash: r.contentHash, length: Buffer.byteLength(r.content) };
  })), "WorkflowSnapshotBindingMismatch", "snapshot");
}
function checkedRun(value) {
  assertJson(value);
  exact(value, ["formatVersion", "sdkVersion", "protocolVersion", "revision", "identity", "cancelled", "steps"], ["workflowLifecycle"], "run");
  requireValue(value.formatVersion === "1.0" && value.sdkVersion === "0.1.0" && value.protocolVersion === "1.0", "StoreVersionMismatch", "run");
  requireValue(Number.isSafeInteger(value.revision) && value.revision > 0 && typeof value.cancelled === "boolean" && Array.isArray(value.steps) && value.steps.length > 0, "InvalidRun", "run");
  checkIdentity(value.identity);
  const keys2 = new Set(value.steps.map(function(step) {
    return step.definition.stepKey;
  }));
  requireValue(keys2.size === value.steps.length, "DuplicateStep", "steps");
  for (const step of value.steps) {
    exact(step, ["definition", "attempts"], [], "step");
    checkDefinition(step.definition);
    requireValue(Array.isArray(step.attempts) && step.attempts.length > 0, "InvalidAttempts", "attempts");
    for (const key of step.definition.dependencyStepKeys)
      requireValue(keys2.has(key) && key !== step.definition.stepKey, "InvalidDependency", key);
    for (const [index, attempt] of step.attempts.entries()) {
      exact(attempt, ["attempt", "operationId", "state", "evidenceLevel"], ["prepared", "result", "uncertainty", "noWrite", "pausedBy", "readAction", "fileAction", "fileReceipts", "permissionReadbackAction"], "attempt");
      requireValue(attempt.attempt === index + 1, "InvalidAttempt", "attempt");
      text(attempt.operationId, "operationId");
      requireValue(["Pending", "Prepared", "Submitting", "Succeeded", "Failed", "WaitingManual"].includes(attempt.state) && ["None", "BusinessReceipt", "CallObserved", "PartialReceipt", "KnownNoWrite", "Unknown"].includes(attempt.evidenceLevel), "InvalidStepState", "attempt");
      requireValue(!["Prepared", "Submitting", "Succeeded"].includes(attempt.state) || attempt.prepared, "MissingPrepared", "attempt");
      if (attempt.prepared) {
        const prepared2 = attempt.prepared;
        requireValue(["PreparedView", "FixedRequest"].includes(prepared2.kind), "InvalidPreparedKind", "prepared");
        exact(prepared2, prepared2.kind === "PreparedView" ? ["kind", "input", "view", "binding", "snapshots", "payloadHash"] : ["kind", "request", "binding", "snapshots", "payloadHash"], prepared2.kind === "PreparedView" ? ["request", "objectPlanHash"] : ["objectPlanHash"], "prepared");
        if (Object.hasOwn(prepared2, "objectPlanHash"))
          objectPlanId(prepared2.objectPlanHash);
        requireValue(prepared2.payloadHash === contentHash(asJson3(prepared2.kind === "PreparedView" ? prepared2.request ?? prepared2.view : prepared2.request)), "PayloadHashMismatch", "prepared");
        requireValue(Array.isArray(prepared2.snapshots) && (step.definition.objectKind === "ComponentPermissions" ? prepared2.snapshots.length === 0 : prepared2.snapshots.length > 0), "SnapshotBindingMismatch", "prepared");
        for (const snapshot of prepared2.snapshots) {
          exact(snapshot, ["ref", "directory"], [], "snapshot");
          requireValue(snapshot.directory === "snapshots/" + sha256(snapshot.ref.snapshotHash), "SnapshotPathMismatch", "snapshot");
        }
        if (prepared2.kind === "PreparedView") {
          const { artifactHash, ...material2 } = prepared2.view;
          requireValue(sha256(artifactHash) === contentHash(asJson3(material2)) && same26(prepared2.view.resourceSnapshotHashes, prepared2.snapshots.map(function(s) {
            return s.ref.snapshotHash;
          })), "FixedArtifactMismatch", "prepared");
        }
        if (prepared2.request)
          parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "store", traceId: "store" }, message: "FixedRequest", payload: prepared2.request });
        validateWorkflowPreparedBinding(value.identity, step.definition, prepared2);
      }
      if (attempt.result) {
        validateResult(attempt.result);
        const appInput = attempt.prepared?.request?.candidate.input;
        if (isComponentPermissionInput(appInput))
          validateComponentPermissionResult(appInput, attempt.prepared.request.requestHash, attempt.result);
        if (step.definition.objectKind === "Workflow") {
          if (isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING)
            validateScheduledDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else if (isNativeWorkflowExecutionInput(appInput) && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING)
            validateNativeWorkflowResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateWorkflowResult(attempt.result);
        }
        if (step.definition.objectKind === "FormReport") {
          if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? ""))
            validateFormReportDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateFormReportResult(attempt.result);
        }
        if (isAkAgentKind(step.definition.objectKind)) {
          if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? ""))
            validateAkAgentSaveResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateAkAgentResult(attempt.result);
        }
        if (step.definition.objectKind === "Dashboard") {
          if (isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING)
            validateDashboardSaveResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateDashboardResult(attempt.result);
        }
        if (step.definition.objectKind === "DataReport") {
          if (isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING)
            validateDataReportDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateDataReportResult(attempt.result);
        }
        if (appInput?.objectKind === "ListWorkflowBundle")
          validateListWorkflowResult(appInput, attempt.result);
        if (appInput?.objectKind === "AppRoot" || appInput?.objectKind === "AppResource")
          validateAppResult(appInput, attempt.prepared.request.requestHash, attempt.result);
      }
      for (const action of [attempt.readAction, attempt.fileAction, attempt.permissionReadbackAction])
        if (action) {
          exact(action, ["formatVersion", "actionRef", "kind", "identity", "stepKey", "attempt", "operationId", "target", "binding", "artifactHash", "payloadHash", "snapshots"], [], "action");
          requireValue(action.formatVersion === "1.0" && same26(action.identity, value.identity) && action.stepKey === step.definition.stepKey && action.attempt === attempt.attempt && action.operationId === attempt.operationId && same26(action.target, step.definition.target), "ActionBindingMismatch", "action");
          text(action.actionRef, "actionRef");
          sha256(action.artifactHash);
          sha256(action.payloadHash);
          const listColumns = step.definition.objectKind === "View" && step.definition.operation === "Update" && step.definition.stepKey === "default-view" && step.definition.identitySource?.kind === "McpNecessaryIdentityRead" && action.binding.adapterBinding === native_view_generated_default.adapterBinding && action.binding.operation === "update";
          const libraryViewCreate = step.definition.objectKind === "View" && step.definition.operation === "Create" && step.definition.target.listType === 16 && createPreparationRevision(action.binding) !== void 0 && action.binding.objectId === "list.view" && action.binding.operation === "create";
          if (libraryViewCreate)
            requireValue(Array.isArray(action.snapshots) && action.snapshots.length === 3 && action.snapshots[0].agentType === "ListLayoutAgent" && action.snapshots[1].agentType === "FilterPlanningAgent" && action.snapshots[2].agentType === "ListAgent" && action.snapshots.every(function(ref) {
              return same26(ref.release, action.snapshots[0].release);
            }), "SnapshotBindingMismatch", "libraryViewCreate");
          if (listColumns)
            requireValue(Array.isArray(action.snapshots) && action.snapshots.length === 1 && action.snapshots[0].agentType === "ListAgent", "SnapshotBindingMismatch", "listColumns");
          requireValue(Array.isArray(action.snapshots) && action.snapshots.length === (step.definition.objectKind === "ComponentPermissions" ? 0 : step.definition.objectKind === "Fields" || action.binding.adapterBinding === basic_list_execution_generated_default.adapterBinding || action.binding.adapterBinding === "codex-native-document-library-v1" || action.binding.adapterBinding === "codex-native-form-display-v1" || action.binding.adapterBinding === "codex-native-notification-v1" || action.binding.adapterBinding === "codex-native-public-form-v1" || action.binding.adapterBinding === "codex-native-app-t18-v1" || isFormReportNativeBinding(action.binding.adapterBinding) || action.binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || action.binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || [DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(action.binding.adapterBinding) || [DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(action.binding.adapterBinding) || isAkAgentSaveBinding(action.binding.adapterBinding) || isAkAgentBinding(action.binding.adapterBinding) || isWorkflowStoreBinding(action.binding.adapterBinding) || action.binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING || listColumns ? 1 : libraryViewCreate ? 3 : 2), "SnapshotBindingMismatch", "action");
        }
      if (attempt.permissionReadbackAction) {
        const input2 = attempt.prepared?.request?.candidate.input;
        requireValue(isComponentPermissionInput(input2) && attempt.fileAction, "PermissionReadbackActionMismatch", "action");
        validatePermissionReadbackAction(input2, attempt.prepared.request.requestHash, attempt.permissionReadbackAction);
      }
      if (attempt.readAction)
        requireValue(attempt.readAction.kind === "Read", "ActionKindMismatch", "readAction");
      if (attempt.fileAction) {
        const action = attempt.fileAction, prepared2 = attempt.prepared;
        requireValue(prepared2 && ["PreparedView", "Submit"].includes(action.kind) && same26(action.binding, prepared2.binding) && action.payloadHash === prepared2.payloadHash && action.artifactHash === (prepared2.kind === "PreparedView" ? prepared2.view.artifactHash : prepared2.request.requestHash) && same26(action.snapshots, prepared2.snapshots.map(function(s) {
          return s.ref;
        })), "ActionArtifactMismatch", "action");
      }
      if (attempt.fileReceipts) {
        requireValue(attempt.fileAction && Array.isArray(attempt.fileReceipts) && attempt.fileReceipts.length > 0, "MissingFileAction", "receipts");
        for (const receipt of attempt.fileReceipts) {
          exact(receipt, ["receiptHash", "outcome"], [], "receipt");
          requireValue(receipt.receiptHash === contentHash(asJson3({ action: attempt.fileAction, outcome: receipt.outcome })), "FileReceiptHashMismatch", "receipt");
          exact(receipt.outcome, ["result"], ["basicListCreateReadback", "listFieldsReadback", "listDefaultReadback", "permissionResponse", "noWrite", "observation", "workflowSaveResponse", "scheduledSaveResponse", "formReportDraftResponse", "dataReportDraftResponse", "dashboardSaveResponse", "bundleResponse", "formReportResponse", "dataReportResponse", "dashboardResponse", "akAgentResponse", "akAgentSaveResponse"], "outcome");
          validateResult(receipt.outcome.result);
          validateListWriteReadback(attempt.prepared?.request, receipt.outcome.result, receipt.outcome.basicListCreateReadback, receipt.outcome.listFieldsReadback, receipt.outcome.listDefaultReadback, receipt.outcome.noWrite, true);
          if (receipt.outcome.listDefaultReadback)
            requireValue(attempt.prepared?.request && attempt.prepared.objectPlanHash && (step.definition.stepKey === "display" || step.definition.identitySource) && step.definition.stepKey === listDefaultStep(attempt.prepared.request), "ListDefaultReadbackOutsideScope", step.definition.stepKey);
          const appInput = attempt.prepared?.request?.candidate.input;
          requireValue(isComponentPermissionInput(appInput) || !receipt.outcome.permissionResponse, "UnexpectedPermissionResponse", "outcome");
          if (isComponentPermissionInput(appInput)) {
            requireValue(!receipt.outcome.noWrite, "PermissionNoWriteUnsupported", "outcome");
            validateComponentPermissionResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.permissionResponse, attempt.permissionReadbackAction ? contentHash(asJson3(attempt.permissionReadbackAction)) : void 0);
          }
          if (isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
            requireValue(!receipt.outcome.observation && !receipt.outcome.noWrite, "UnexpectedScheduledDraftObservation", "outcome");
            validateScheduledDraftSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.scheduledSaveResponse);
          } else if (step.definition.objectKind === "Workflow" && isNativeWorkflowExecutionInput(appInput) && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
            requireValue(!receipt.outcome.observation, "UnexpectedWorkflowObservation", "outcome");
            validateWorkflowSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.workflowSaveResponse);
          } else if (step.definition.objectKind === "Workflow") {
            validateWorkflowResult(receipt.outcome.result);
            validateWorkflowSimulationObservation(receipt.outcome.result, receipt.outcome.observation);
          } else
            requireValue(!receipt.outcome.observation, "UnexpectedWorkflowObservation", "outcome");
          requireValue(isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || !receipt.outcome.scheduledSaveResponse, "UnexpectedScheduledSaveResponse", "outcome");
          requireValue(step.definition.objectKind === "Workflow" && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || !receipt.outcome.workflowSaveResponse, "UnexpectedWorkflowSaveResponse", "outcome");
          requireValue(isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? "") || !receipt.outcome.formReportDraftResponse, "UnexpectedReportDraftResponse", "outcome");
          if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? "")) {
            requireValue(!receipt.outcome.formReportResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, "UnexpectedReportDraftObservation", "outcome");
            validateFormReportDraftResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.formReportDraftResponse);
          } else if (step.definition.objectKind === "FormReport") {
            validateFormReportResult(receipt.outcome.result);
            validateFormReportSimulationResponse(receipt.outcome.result, receipt.outcome.formReportResponse);
          } else
            requireValue(!receipt.outcome.formReportResponse, "UnexpectedReportSimulationResponse", "outcome");
          requireValue(isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING || !receipt.outcome.dataReportDraftResponse, "UnexpectedDataReportDraftResponse", "outcome");
          if (isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING) {
            requireValue(!receipt.outcome.dataReportResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, "UnexpectedDataReportDraftObservation", "outcome");
            validateDataReportDraftResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.dataReportDraftResponse);
          } else if (step.definition.objectKind === "DataReport") {
            validateDataReportResult(receipt.outcome.result);
            validateDataReportSimulationResponse(receipt.outcome.result, receipt.outcome.dataReportResponse);
          } else
            requireValue(!receipt.outcome.dataReportResponse, "UnexpectedDataReportSimulationResponse", "outcome");
          if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? "")) {
            requireValue(!receipt.outcome.akAgentResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, "UnexpectedAkAgentSaveObservation", "outcome");
            validateAkAgentSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.akAgentSaveResponse);
          } else if (isAkAgentKind(step.definition.objectKind)) {
            validateAkAgentResult(receipt.outcome.result);
            validateAkAgentSimulationResponse(receipt.outcome.result, receipt.outcome.akAgentResponse, step.definition.objectKind);
          } else
            requireValue(!receipt.outcome.akAgentResponse, "UnexpectedAkAgentSimulationResponse", "outcome");
          requireValue(isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? "") || !receipt.outcome.akAgentSaveResponse, "UnexpectedAkAgentSaveResponse", "outcome");
          if (isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING) {
            requireValue(!receipt.outcome.dashboardResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, "UnexpectedDashboardObservation", "outcome");
            validateDashboardSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.dashboardSaveResponse);
          } else if (step.definition.objectKind === "Dashboard") {
            validateDashboardResult(receipt.outcome.result);
            validateDashboardSimulationResponse(receipt.outcome.result, receipt.outcome.dashboardResponse);
          } else
            requireValue(!receipt.outcome.dashboardResponse, "UnexpectedDashboardSimulationResponse", "outcome");
          requireValue(isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING || !receipt.outcome.dashboardSaveResponse, "UnexpectedDashboardSaveResponse", "outcome");
          if (appInput?.objectKind === "ListWorkflowBundle") {
            validateListWorkflowResult(appInput, receipt.outcome.result);
            validateListWorkflowSaveResponse(appInput, receipt.outcome.result, receipt.outcome.bundleResponse);
          } else
            requireValue(!receipt.outcome.bundleResponse, "UnexpectedBundleResponse", "outcome");
          if (appInput?.objectKind === "AppRoot" || appInput?.objectKind === "AppResource")
            validateAppResult(appInput, attempt.prepared.request.requestHash, receipt.outcome.result);
          if (receipt.outcome.noWrite)
            validateNoWrite(receipt.outcome.noWrite, attempt, receipt.outcome.result);
        }
        requireValue(new Set(attempt.fileReceipts.map(function(r) {
          return r.receiptHash;
        })).size === attempt.fileReceipts.length, "DuplicateFileReceipt", "receipts");
      }
      if (attempt.result?.receipt?.kind === "McpList" && attempt.result.receipt.source === "VerifiedReadback")
        requireValue(attempt.fileReceipts?.some(function(r) {
          return (r.outcome.basicListCreateReadback || r.outcome.listFieldsReadback || r.outcome.listDefaultReadback) && same26(r.outcome.result, attempt.result);
        }), "ListCreateReadbackEvidenceMismatch", "result");
      if (attempt.noWrite?.source === "VerifiedReadback")
        requireValue(attempt.fileReceipts?.some(function(r) {
          return r.outcome.listFieldsReadback && same26(r.outcome.noWrite, attempt.noWrite) && same26(r.outcome.result, attempt.result);
        }), "ListFieldsReadbackEvidenceMismatch", "noWrite");
      if (attempt.uncertainty)
        requireValue(validateResult(attempt.uncertainty).status === "Unknown" && attempt.state === "WaitingManual", "InvalidUncertainty", "attempt");
      if (attempt.noWrite) {
        requireValue(attempt.result, "MissingNoWriteResult", "attempt");
        validateNoWrite(attempt.noWrite, attempt, attempt.result);
      }
      if (["Pending", "Prepared", "Submitting"].includes(attempt.state))
        requireValue(!attempt.result && !attempt.noWrite && !attempt.uncertainty && attempt.evidenceLevel === "None", "InvalidPendingEvidence", "attempt");
      if (attempt.state === "Pending")
        requireValue(!attempt.prepared, "UnexpectedPrepared", "attempt");
      if (attempt.state === "Failed")
        requireValue(attempt.result && ["Failed", "Cancelled"].includes(attempt.result.status) && !attempt.uncertainty, "InvalidFailedResult", "attempt");
      if (attempt.state === "WaitingManual")
        requireValue(!attempt.noWrite && (attempt.result?.status === "Unknown" || attempt.uncertainty), "MissingUnknownEvidence", "attempt");
      if (attempt.pausedBy !== void 0)
        requireValue(keys2.has(attempt.pausedBy) && attempt.pausedBy !== step.definition.stepKey && attempt.state === "WaitingManual", "InvalidDependencyPause", "attempt");
      if (attempt.state === "Succeeded")
        requireValue(attempt.result && businessReceipt(attempt.result) && attempt.evidenceLevel === "BusinessReceipt", "MissingBusinessReceipt", "attempt");
      if (index < step.attempts.length - 1)
        requireValue(attempt.state === "Failed" && attempt.noWrite, "AttemptNotRetryable", "attempt");
    }
  }
  const visited = /* @__PURE__ */ new Set(), active = /* @__PURE__ */ new Set();
  const visit2 = function(key) {
    requireValue(!active.has(key), "DependencyCycle", key);
    if (visited.has(key))
      return;
    active.add(key);
    for (const dependency of value.steps.find(function(s) {
      return s.definition.stepKey === key;
    }).definition.dependencyStepKeys)
      visit2(dependency);
    active.delete(key);
    visited.add(key);
  };
  for (const key of keys2)
    visit2(key);
  requireValue(new Set(value.steps.flatMap(function(step) {
    return step.attempts.map(function(attempt) {
      return attempt.operationId;
    });
  })).size === value.steps.reduce(function(count, step) {
    return count + step.attempts.length;
  }, 0), "DuplicateOperationId", "attempts");
  for (const [index, step] of value.steps.entries())
    for (const other of value.steps.slice(index + 1))
      requireValue(targetKey(value, step) !== targetKey(value, other) || dependsOn(value, step, other.definition.stepKey) || dependsOn(value, other, step.definition.stepKey), "SharedTargetDependencyRequired", "steps");
  validateWorkflowLifecycle(value);
  return deepFreeze(structuredClone(value));
}
function requireListTarget(target2) {
  exact(target2, ["applicationId", "listId", "objectId", "listType"], [], "listTarget");
  int64(target2.applicationId);
  int64(target2.listId);
  int64(target2.objectId);
  requireValue(target2.listType === 1 || target2.listType === 16, "ListTargetRequired", "target");
  return target2;
}
function requireInstructionSource(source3) {
  requireValue(!("kind" in source3.ref) && typeof source3.profileRoot === "string", "InstructionSnapshotRequired", "source");
  return source3;
}
export { resolve3, dirname, lstat4, mkdir, open2, constants2, join3, randomUUID, rename, unlink, link, asJson3, hostname, same26, readdir2, checkIdentity, join4, randomUUID2, VIEW_RULES_HASH, UAT_VIEW_REVISION_20261106, VIEW_CREATE_REVISION_20261106_RULES_HASH, currentAttempt, targetKey, checkedRun, confirmedSubmission, checkedWorkflowLifecycleInput, workflowLifecycleSource, nextWorkflowLifecyclePhase, workflowLifecycleCallData, decodeWorkflowLifecycleResponse, transitionStep, workflowLifecycleSummary, dependsOn, requireInstructionSource, createPreparationRevision, checkBinding, validateWorkflowPreparedBinding, parseEnvelope, interruptedSubmission, validateNoWrite, businessReceipt, connectionOf, native_notification_generated_default, native_public_form_generated_default, validateListWriteReadback, listDefaultStep, fixRequest, requireListTarget, listFieldsReadbackCalls, listFieldsReadbackResult, LIST_FIELDS_ABSENT, checkConnection, basicListCreateReadbackCalls, basicListCreateReadbackResult, listDefaultReadbackCalls, listDefaultReadbackResult, checkDefinition };
