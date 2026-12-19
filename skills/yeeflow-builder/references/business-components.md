# AI Agent, Copilot, Knowledge, Custom Service and Service Portal

## AI Agent

Open `AkAgentChatAgent`, `AkAgentPlanAgent` and `AkAgent`.

## Copilot

Open `CopilotChatAgent`, `AkAgentPlanAgent` and `Copilot`.

When the user requests creation and sharing together, keep one conversation and one review.

1. Before review, use `yeeflow-worker` to check sharing tool availability and resolve the requested audience on the same connection. Include the named audience and joint Work with AI and MCP scope alongside creation and planned publication in the user-facing plan. Keep sharing outside the SDK definition payload. Resolve missing decisions together. If sharing is unavailable, flag the gap and continue independent authorized steps.
2. After approval, save and follow the publication policy. Carry the confirmed source Copilot ID, tenant, approved mode and resolved members forward internally. Never infer deployment, grant application access or run the Copilot to satisfy sharing.
3. Continue immediately with `yeeflow-worker` in the same turn for the authorized sharing and readback. Reuse the approval for the unchanged audience without asking for the ID, a skill switch or another confirmation. If publication is pending or skipped, respect the live sharing prerequisites and distinguish configured sharing from runtime availability.
4. Give one result covering creation, publication and verified audience. If only sharing is incomplete, resume sharing from a fresh read using the saved ID. Never recreate the Copilot on retry.

## Knowledge

Open `KnowledgeChatAgent`, `KnowledgePlanAgent` and `AppKnowledgeAgent`. Resolve the source from saved list metadata. Use its list ID in both `Source` and `Settings.ListID`, its actual `AppID` and `ListSetID`, and physical `FieldName` values in `Settings.Fields`. The adapter serializes each `Datas[].Settings` object as a JSON string in the MCP save request.

## Custom Service

Open `CustomServiceChatAgent`, `CustomServicePlanAgent`, `AppCustomServiceAgent` and `ServiceCustomCodeAgent`.

## Service Portal

Open `ServicePortalChatAgent`, `ServicePortalPlanAgent` and `ServicePortalAgent`.

Check the selected route for guidance-only or host-dependent operations.

Use the procedures below for list, library and dashboard grants, default group assignment, menu structure, list form routing and login welcome text. Portal group membership alone does not grant list access.

For a full portal save, first read appbuilder_portal_get. Require positive Portal.ID, nonblank Portal.Name, PortalUser.List.Type 128 and a ListID matching Portal.ID. Fields and Layouts have no minimum count. Preserve existing values and keep DeleteMissing false for ordinary edits. With DeleteMissing=true, missing or empty Groups, LoginAuths, Fields and Layouts can delete existing entries. Require explicit approval for those deletions.

The Portal MCP tools use `appbuilder_portal_create` for initialization, `appbuilder_portal_definition_save` for a complete definition and `appbuilder_portal_section_write` for section updates. The Copilot lifecycle uses `appbuilder_copilot_deployment_save` to create a disabled deployment or change its status. Verify the approved access before enabling. Only change permissions when requested.

## Execution procedures

Use these procedures when the current release exposes the specified route and commands.

For an unpublished AI Agent without components, use AIAgent/SaveScopedDefinition and business-component prepare-definition with a fresh baseline for supported metadata and draft edits. Agent or Copilot definitions containing components require an authenticated host for source reads and controlled writes; standalone business-component claim refuses them with BusinessAgentTrustedHostRequired. The host-save-agent-artifact command requires an injected trusted host, an approved intent and an artifact template; use @allocated:root for a new root ID and @allocated:0, @allocated:1, etc. for new component IDs. The host approves the template hash, allocates IDs and reads supported sources before writing once. Do not treat caller-supplied metadata as proof of a host read. If the trusted host path is unavailable, report the blocked save rather than dispatching it directly.

For a new Copilot without components and an explicitly selected model, use Copilot/SaveScopedDefinition. Read appbuilder_component_contract with includeModelOptions=true, set definition.modelSelection.model to the exact Selection and requested supported settings, and set definition.modelSelection.contract to the contract body while supplying the original response as contractResponse. Before business-component claim, read the contract again and supply the original response as freshModelContractResponse. Set Temperature only when the selected model reports AllowTemperature=true.

For a just-saved AI Agent, Copilot or Custom Service, use business-component prepare-publish with afterSave containing the successful save actionKey and requestHash from the same Run. For an independent publication of an existing component, supply its original scoped component-get response as baselineResponse. Bind the publish request to the approved target and claim it separately from the save. For a new Copilot deployment, use the published source to prepare Disabled deployment. For activation of an existing installation, restore its confirmed Disabled action and original response from the same Run. Never create a duplicate installation to recover a missing receipt. Pass the available tool names from the current connector as `availableHostTools` when preparing and claiming each deployment write. Dispatch the exact tool returned by claim once. Each stage uses its own action key, request hash and original response.

- To enable with unchanged access, read `appbuilder_component_permissions_get` for the exact target application and CopilotDeployment ID. Use `business-component prepare-deployment-enable` with disabledAction, disabledResponse, sourceRead, target, the original accessReadback and the approved `preserveAccess` configuration (for example `{"Type":"DeploymentAccess","Mode":"Application","Read":[]}`). Omit accessAction and permissionPreparation. No permission write or app chat identifiers are needed. The approved access must match both the Disabled receipt and the fresh read. Resolve any audience ambiguity before enabling. Verify the Enabled receipt and access before reporting success.
- When changing access, use the authorized deployment-access action and its confirmed permission readback, accessAction and permissionPreparation. Never substitute unchanged access for a requested change, invent chat IDs or offer a direct write to bypass a blocked stage.


A business-component definition save uses prepare-definition and the allowed definition inputs for that component type. A successful write response confirms the scoped component ID. Use business-component reconcile-save only when the save outcome is Unknown.

For Custom Service, run release status with availableHostTools set to the current connector tool names before starting the Run. Read customService.operations for the selected operation and report its missingHostTools or hostDependency. Distinguish missing tools from compiler diagnostics and save results.

The Custom Service MCP save requires a positive Snowflake `detail.ID` on both Create and Update. For Create, obtain it from `utils_generate_ids` and pass it as the Builder `resourceId`. For Update, use the ID from the verified baseline. Submit the SDK claim arguments, which carry that ID.

Create and Update use CustomServicePlanAgent for planning, AppCustomServiceAgent for the draft Schema and ServiceCustomCodeAgent for the source contract. The positional editor tools and app_custom_service_initialize in the profiles belong to the Engine runtime. Implement DraftCode using the source profile's main entry point and SDK contracts. Run builder validate-custom-code with customCode: { codeType: "service", code: DraftCode } for diagnostics.

In the target application Run, supply definitionInput with componentType "CustomService", operation "Create" or "Update", and definition containing Category, Name, ImplType, DraftCode and DraftConfig. Set Category to AppID_ListSetID and ImplType to "0". Include all three DraftConfig arrays (params, connections and outputs). Set `outputs: []` for a service with no outputs. An omitted outputs array fails preparation at `/DraftConfig/outputs`. For Create, omit the editor model's definition.ID and pass the original utils_generate_ids response as allocationResponse. For Update preserve the service ID and unedited settings, and pass the original appbuilder_component_get response as baselineResponse and a fresh response as freshBaselineResponse at claim. Pass the original CustomService appbuilder_component_contract response as contractResponse. Freeze the complete input in the reviewed plan. The SDK serializes `detail.DraftConfig` as a JSON string. The category in the editor input identifies the application scope. plan prepare runs Schema and compiler validation before business-component claim and accept.

Use service-portal host-contracts for the pinned Portal tools. Prepare within the existing Run application using the intent and original Portal MCP reads. Pass each portalReads entry as the read request and raw response. After approval of the scoped changes, pass the prepared requestHash internally as approvedRequestHash with fresh reads to host-claim. Dispatch its invocation once. Send the returned actionRef and requestHash with the original response to host-accept.

For each update use a distinct approvalRef. Pass kind, applicationId (string), portalId (number) and the details below as intent. Omit approved on host-prepare so the SDK binds the baseline from portalReads. Include the summary and every indicated section at both prepare and claim. Saved acknowledges only the requested portal and section. Use service-portal host-readback to reconcile Unknown without replay or when explicit verification is needed. Check MatchesVisibleProjection before reporting the configuration as verified. Never use Designer or a direct write to bypass a missing Builder operation.

- **Default group** — ServicePortal/Info/Update, kind Info. Read Info and Groups. Set `patch: {"DefaultGroupId":"<custom group ID>"}` only for the explicitly requested existing group. Confirm the effect on new users.
- **List access** — ServicePortal/Permissions/Update, kind NativeGrant. Read Groups, Resources, Permissions and appbuilder_list_metadata_get. Confirm list selection and the custom group. Include numeric appId from metadata and `grant: {"operation":"CreateListGroupGrant","portalId":314,"listId":"<list ID>","groupId":"<group ID>","grantId":"<allocated ID>","operationBits":9}`. Substitute the actual portalId and approved final mask. Allocate one new grantId with utils_generate_ids only for creation. For UpdateListGroupGrant and RevokeListGroupGrant reuse the queried permission ID. Omit operationBits on revoke. Read is 1, create 8, edit 16, delete 32, export 64 and import 128. Include read and preserve unrelated approved bits. Confirm any expansion or revocation explicitly.
- **Dashboard access** — Use `ServicePortal/Permissions/Update`, kind `NativeGrant`, with the numeric application `appId`. At prepare and claim read Groups, Resources, Permissions and `appbuilder_component_get` for the same application, componentType `Dashboard` and componentId equal to the selected LayoutID. Confirm the custom portal group and explicit authorization. For a missing grant allocate one new ID with `utils_generate_ids` and use `grant: {"operation":"CreateDashboardGroupGrant","portalId":314,"dashboardId":"<LayoutID>","groupId":"<portal group ID>","grantId":"<allocated ID>","operationBits":1}`. Substitute the actual portalId. For an existing disabled row use `UpdateDashboardGroupGrant` with its ID and 1. Skip if already granted. For explicit removal use `RevokeDashboardGroupGrant` with the existing ID and omit operationBits. Dashboard grants support Access only and no allowedViewIds. Verify Permissions by ID, ItemType 2, ItemID, PermType 3, PermObjID and Perm 1. Verify customer visibility separately, including menu visibility, group membership and underlying data permissions.
- **Document library access** — Follow the list access procedure with `listId` and type 16 metadata. Use `CreateDocumentLibraryGroupGrant`, `UpdateDocumentLibraryGroupGrant` or `RevokeDocumentLibraryGroupGrant`. The same view restrictions apply.
- **Allowed list views** — Set `allowedViewIds` inside the same NativeGrant grant on create or update. Resolve each requested view by its unique title in that list’s fresh ObjectIndex.Items with Kind "View". Use its numeric string ObjectID. Never substitute a form, menu label or "default". For Access, New and Edit limited to My Feedback, include `"operationBits":25,"allowedViewIds":["<My Feedback view ID>"]` together in the first grant. For a view-only UpdateListGroupGrant omit operationBits. Omitting allowedViewIds preserves existing views. Send an empty array only when explicitly approved to clear the view list. Omit both fields on revoke. Never send raw Ext. When reconciling, check both Perm and Ext.views. View selection alone does not establish row-level filtering.
- **Navigation** — ServicePortal/Resources/Update, kind Section. Read Resources, Groups and Permissions. Omitting a selected list, library or dashboard raises PortalMenuResourceMissing. Review PortalGroupNoVisibleGrantedItem before approval. PortalMenuAccessUnverified means the group and permission reads need verification. Supply the full approved ordered tree, including each selected resource exactly once and retaining existing links and groups. For a single selected list use `patch: {"section":"Resources","category":"portal","type":"menus","changes":{"menus":[{"id":"<list ID>","type":1,"displayname":"My Feedback","isHidden":false}]}}`. Types 16 and 103 identify libraries and pages. Groups use type classes, title and childs. Links use type link, displayname and an HTTP(S) url. Keep existing GUIDs and use a new GUID for each new group or link.
- **List forms** — ServicePortal/Resources/Update, kind Section. Read Resources and appbuilder_list_metadata_get. Use `patch: {"section":"Resources","type":"listforms","listId":"<selected list ID>","changes":{"forms":[{"type":"add","id":"<form ID>"},{"type":"view","id":"default"},{"type":"edit","id":"<form ID>","opentype":{"open":"slide","size":1}}]}}`. Match each ID to a Form in that list's ObjectIndex.Items or use default. Send only requested actions and options. The SDK derives the resource category, preserving existing actions and options. Missing add, edit and view actions use the default form in the current window.

To enable or disable a portal, use `ServicePortal/Info/Update` with an `Info` intent and `patch: { "Status": 1 }` to enable or `patch: { "Status": 0 }` to disable. Read the portal summary and Info section at prepare and claim.

To add content to an existing portal in Select Content, use `ServicePortal/Resources/Update` with a `Section` intent. Include the Portal summary, Resources and the matching source read in `portalReads` at both prepare and claim. Use one addition per patch.

- **Dashboard** — Use `patch: {"section":"Resources","category":"portal","type":"resource","changes":{"addDashboardId":"<LayoutID>"}}` and read `appbuilder_component_get` with `{"applicationId":"<application ID>","componentType":"Dashboard","componentId":"<LayoutID>"}`. The SDK appends a type 103 entry to `dashboards`.
- **Data list or document library** — Use the same patch with `changes: {"addListId":"<list ID>"}` for type 1 or `changes: {"addDocumentLibraryId":"<library ID>"}` for type 16. Read `appbuilder_list_metadata_get` for that application and list. Both go in `lists`.

Skip an already selected resource. Verify the saved selection with fresh Resources before a separate Navigation update. Selection preserves menus and permissions. Check access separately before claiming customer visibility.

For a login welcome text edit, use the plugin's `ServicePortal/Resources/Update` action. Read the Portal summary and Resources section. If the stored `WelcomeText` already matches the request, skip the write and verify the login page when accessible. Otherwise, prepare a `Section` intent with `patch: { "section": "Resources", "category": "custompage", "type": "Config", "changes": { "WelcomeText": "<requested text>" } }`. The SDK merges the text into the latest Config or initializes it when absent.

For an Initialize intent, set `input.type` to the requested portal type as a string: `"1"` (Public), `"2"` (Private), or `"3"` (Restricted). Use the successful initialization receipt for the portal and PortalUser list identity.
