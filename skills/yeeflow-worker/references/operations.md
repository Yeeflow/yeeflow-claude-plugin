# Yeeflow MCP operations

For an explicitly requested Public Form share link, use the live `public_form_manage` tool through the same MCP connection as the form. Saving the definition still uses the Builder route. Use the confirmed save receipt for a new form or resolve the existing form in the exact application and Data List. Call `Get` with `applicationId`, `listId`, `formId`, and `includeLink: true`. Use only a successful read for the exact form and list. Return an existing enabled link if the response includes its URL. If a link exists but is disabled, report its state and check the live connector for an authorized enable action. If no tool supports enabling it, point the user to Share Form in Yeeflow. If `Get` confirms the same form and list and `HasLink: false`, call the authorized `CreateLink` once with those same IDs. Read back `Get` with `includeLink: true`; report success only when the IDs match, `Status` on the form is `2`, `HasLink` is true, and `Url` is present. After an `Unknown` or ambiguous write, use that readback to reconcile and never automatically replay. When the tool is unavailable on the active connection, direct the user to **Share Form** in the form designer to create or enable sharing and copy the link.

For application group file imports, verify the live data_import contract includes ApplicationGroupMembers. Check application administration access and resolve the existing group in the target application. Use input {"TargetType":"ApplicationGroupMembers","ApplicationId":"<application ID>","GroupId":"<group ID>","Parameters":{"Action":"Template"}} to obtain the Excel template. Decode ContentBase64. Match the Account column against login accounts only, never contact email.

Accept XLSX or CSV up to 10 MB. Upload via files_upload, then use the same target and IDs with Parameters {"Action":"Preview","FileId":"<upload Data.Id>","AccountColumn":"Account"}. Replace Account with the actual account column header. Review duplicate accounts and validation results. Any invalid row prevents the whole batch from being added. Return the decoded error workbook with original row numbers and reasons. After a successful preview and authorized import, use Submit with the same file, IDs and AccountColumn. Existing members remain. Query membership to resolve an uncertain outcome before retrying. If this target is absent, report the limitation without substituting a system or portal group.

For application group membership, use the live `appbuilder_group_members_manage` tool on the authorized MCP connection. Resolve `applicationId` and the existing `groupId` in that application using `appbuilder_resource_list` with `resourceType: "Group"` when needed. Use `Query` with optional `searchKey`, `pageIndex`, and `pageSize` up to 50. Resolve people to exact tenant user IDs before authorized writes. Use `Add` with `addUserIds`, `Remove` with `removeUserIds`, or `Update` with both disjoint lists for a combined change. Do not infer removals from a partial membership page. Inspect the overall result and each step for the same group. `Update` can add users before a removal fails. Reconcile the affected IDs with `Query` across the relevant pages after a write, and report confirmed additions, removals, and anything unresolved. Never automatically replay a partial or unknown write.

To submit an existing published Approval Workflow, use `workflow_form_start` directly on the authorized MCP connector. The declared `ApprovalWorkflow/Start` route covers only the separate minimal lifecycle test; it is not required for this operation. Confirm the exact published workflow and form requirements, use the live contract and authorized values, and submit once. On an unknown result, reconcile before any retry. On success, verify the instance and saved variables. Do not publish the workflow or handle its tasks unless separately requested.

To move an existing application between workspaces in the same module, use `appbuilder_application_move_workspace` directly on the authorized MCP connector. Resolve the application and its current workspace with `appbuilder_application_get`, and the exact destination with `workspace_list`; check the live contract and the required application and target-workspace management permissions. Submit `applicationId` and `targetWorkspaceId` once when authorized. `Moved` acknowledges the requested destination and `Unchanged` means the application was already there. Query `appbuilder_application_get` for the current `WorkspaceID` only when needed or to reconcile `Unknown` before further action. Never automatically retry. This is a separate operation from `AppRoot/Update`; do not change `WorkspaceID` through settings or infer cross-module support.

For records, resolve the list, fields and referenced IDs. Apply the live contract and reconcile affected records after a partial or unknown batch. Use `lists_item_update` for document record properties and `lists_item_delete` for a document record deletion when the live contract supports the target library. Verify the record through `lists_item_get` using the same library and record IDs. To create an empty folder, require a live tool that explicitly supports folder creation. If unavailable, point the user to **New folder** in the library.

For record attachments and images, use `lists_item_file_add` and pass the physical `FieldName` from `data_fields_get` as `fieldName`, or omit it for the default. Use `lists_library_file_add` for a document library entry. `files_upload` uploads a standalone file.

`tenant_users_*` manages tenant accounts and `tenant_groups_*` manages tenant system groups. Application and Portal membership have their own tools.

For organizational job positions (岗位), use `positions_list` to resolve the name to a position ID. To list direct members, use `positions_users_list` with that `positionId` and `bindingType: "Position"`.

## Copilot sharing

Work with AI and MCP use one audience. If asked to enable only one channel, explain the shared scope before changing it. Use the source Copilot ID in the confirmed tenant. Application deployment permissions are separate.

1. Read `copilots_get_sharing` for this Copilot. Report mode, members, last modification time and modifier when requested. `copilots_list_shared` only lists accessible Copilots. For writes require a successful complete read and inspect the live `copilots_set_sharing` schema. If either tool is missing, report the gap.
2. Resolve users, departments and global user groups to exact IDs. Exclude application groups. Preserve IDs as strings and distinguish members by both kind and ID. Stop on ambiguous or unsupported members. Use `Everyone` only for an explicit organization-wide request, `NotShared` to stop sharing and `Selected` for an explicit replacement. Use `Add` or `Remove` for incremental requests.
3. Validate locally with `node references/copilot-sharing.mjs` from the Worker skill directory, passing normalized JSON on stdin. Example for adding a department to an existing audience

   ```json
   {"current":{"mode":"Selected","members":[{"kind":"User","id":"101"}]},"action":"Add","members":[{"kind":"Department","id":"202"}]}
   ```

   Use `GlobalGroup` for global groups. Use empty arrays for Everyone and NotShared. On validation failure stop and clarify the intended scope. Removing the last member requires an explicit stop-sharing decision. On hosts without local execution apply the same checks and set operations using the live tool schema. Add takes the union, Remove takes the difference. Reject incremental edits to Everyone and removal from NotShared. Never send an empty Selected list.
4. Skip unchanged writes. `copilots_set_sharing` replaces the complete audience. Send `copilotID` and `sharingMode` from the confirmed ID and validated `next.mode`. Only for Selected, include the complete `members` array of `{type, id}` with decimal string IDs. Map local User, Department and GlobalGroup to User, Organization and Group respectively. Reverse this mapping for reads. Check Status and boolean Data before readback. Never submit only the delta or local action names. Refresh a stale baseline before writing and recalculate if it changed.
5. Read back with `copilots_get_sharing` and compare the mode and full set of typed IDs ignoring order. Report a mismatch or unavailable verification as unconfirmed. Never replay an uncertain replacement automatically.

## Component deletion

Check the authorized connector’s live `appbuilder_component_delete` contract for the requested `componentType`. A whole dashboard page uses `Dashboard`, an approval form uses `ApprovalForm`, and a data list uses `DataList`. Check other types against the same contract. Answer capability questions without writing. Removing a navigation link, a dashboard control, an approval instance or a list record never implies deleting its parent component.

Resolve each exact `applicationId` and `componentId` with component reads, including hidden components. Verify names and types, distinguish replacements, and flag known dependencies. Require explicit confirmation of irreversible deletion covering the exact targets. Reuse that confirmation if unchanged. Call once per confirmed component. Verify each result by ID with `appbuilder_component_get` or a complete scoped `appbuilder_component_list`. Menu absence or a failed read cannot prove deletion. Report unverified outcomes separately and never replay an uncertain deletion.

## Data files

Use `data_import` and `data_export` with `input.TargetType` and `input.Parameters.Action`. Use `TargetType: "List"` with `ListScope` (`Flowcraft` or `Settings`) and `ListId` for a list, document library or supported exportable report. Portal targets require `PortalId`, and group member targets require `GroupId`.

| TargetType | Import actions | Export actions |
| --- | --- | --- |
| `List` (data list or document library) | Template, Preview, Submit, History, Get | Preview, Submit, History, Get |
| `List` (supported report) | — | Preview, Submit, History, Get |
| `SystemUsers`, `Departments` | Template, Submit, Get | Submit, Get |
| `Locations` | Submit, Get | Submit, Get |
| `ApplicationGroupMembers` | Template, Preview, Submit | — |
| `SystemGroupMembers`, `PortalGroupMembers` | Submit | Submit |
| `PortalUsers` | Template, Preview, Submit, History, Get | Submit, Get |

Upload the source through `files_upload` and map its returned `Data.Id` to `input.Parameters.FileId`. Document library import updates metadata on existing records. For system users, `AccountType` accepts `sharepoint` (default) or `yeeoffice`. Application, system and portal group member imports use `AccountColumn` and return the native account counts. Group member exports can filter by `SearchKey` and include support for the Portal's All Users group. Portal user Preview checks the mapping, and Portal user import sends no invitations.

For directory imports map exact file headers to case-sensitive destination names in `Parameters.Columns`. Use distinct destinations. For example, for a Locations CSV with headers Code, Name, Manager, Phone and Address use:

```json
{"input":{"TargetType":"Locations","Parameters":{"Action":"Submit","FileId":"<upload Data.Id>","Columns":{"Code":"LocationNum","Name":"Location","Manager":"LocationManger","Phone":"PhoneNumber","Address":"Addresses"}}}}
```

- Locations requires `LocationNum` and `Location`. Omit optional columns absent from the file. Keep the native spelling `LocationManger` for the manager account. Locations has no Template, Preview or data_fields_get branch in this contract.
- Departments requires Code and Name. Omit ParentID for root-only files or leave the root value blank. Use the parent's Code for a child, never a placeholder 0.
- For SystemUsers with a LineManager account column, map its header to LineManager and use `"LookupFields":{"LineManager":"SPAccount"}` in Parameters. LookupFields maps a mapped destination name to a string, never a nested object. Use the exact account value.

If the host cannot resolve `#/properties/Wheres/items` for data_export, report a tool schema compilation failure. Changing targets or removing filters cannot repair the schema. Do not retry a Submit to diagnose it.

Poll an asynchronous submission with `Get` and `Parameters.JobId` using the original target type and IDs. Check SuccessCount and ErrorCount even for Completed jobs. If ErrorCount is positive, inspect the returned error file and summarize the affected rows without exposing account details. Use the native result for synchronous operations. Download a returned `FileId` via `files_content_get` or decode `ContentBase64` when supplied. Reconcile an uncertain submission before any retry.

Use `data_fields_get` with `input.TargetType: "List"`, `ListScope` and `ListID` for list fields. For writable directory or Portal fields use `SystemUsers`, `Departments` or `PortalUsers` with `PortalId` for the Portal. Directory reads require a system administrator and Portal reads require Portal management permission.

## Record versions and document copies

Use `lists_item_versions_query` with `listScope`, `listID`, and `itemID` for a readable record in a list or library with version history enabled. For `action: "List"`, page from 1, with a default page size of 20 and a maximum of 100. For `action: "Get"`, pass the returned ID as `versionID` for the same record. Field changes exclude encrypted values.

Use `lists_library_file_copy` with `listScope`, `listID`, and `itemID` for the readable source file. Provide `targetFolderID` as a string, using `"0"` for the root. Add `targetListID` for a different library and `targetListScope` for a different host. The caller needs create permission in the destination, and cross-library copies map compatible business fields. Verify the destination record after copying and reconcile an `Unknown` outcome before retrying.

## Tags and metadata

Use `tags_manage` with `request.Action` and `metadata_manage` with `input.Action`. Supply the exact `applicationId` for application scope, or omit it for tenant resources. Tenant writes require system administrator permission, and application writes require application Manage. The tenant default tag category ID is `"0"`. Tag category changes are limited to applications.

For tags, check all relevant `ListTags` pages and resolve exact tag IDs before writing. Use `Merge` with `TargetTagId` and `SourceTagIds` for distinct tags in the same category, or `DeleteTags` with `TagIds` for an authorized deletion. Tag resource IDs in `appbuilder_resource_delete` identify whole categories. Read back affected tags and verify references where available. Reference cleanup can be asynchronous and batches can partially succeed. Reconcile `Unknown` or partial results before any further action.

For metadata, use `ListCategories`, `QueryItems` and `GetItem` to resolve exact category and item IDs. Use `CreateItem`, `UpdateItem` or `DeleteItem` for item writes. Confirm the descendants before deleting an item because deletion cascades. Full application metadata category definitions follow the Builder resource route via `appbuilder_resource_*`.

## Approval workflow management

Use the live `appbuilder_workflow_manage` tool for an existing ApprovalForm. For a scheduled workflow use GetStatus to inspect the published version and schedule, then use the Builder ScheduledWorkflow/Manage route for explicit activation changes. A cycle marker with IsRun=false is not an execution. Only quote NextRunTime from a complete schedule snapshot with its server time basis. Resolve its Builder `applicationId` and its ProcModelID as `workflowId`, both as strings. The tool requires application Manage permission.

- `ExportTemplate` exports the latest saved draft by default. Pass a positive integer `version` only to export a specific published version. On `Status=Exported`, decode `ContentBase64` once and write the resulting bytes as the returned `FileName` (`.ywf`). Keep the native wrapper and its encoded `Def` intact. Use the file as a native template export.
- `GetStatus` returns `Status=Unpublished` or `Status=Read` with `DefinitionId` and `DefinitionStatus` (0 inactive, 1 enabled, 2 disabled). The published definition ID identifies the published version.
- `Enable` and `Disable` act on the current published definition. Read its status before writing. Match `Succeeded` to the workflow ID, definition ID and requested DefinitionStatus. This acknowledges the target state without a schedule snapshot. Use `GetStatus` for current state or schedule details, and to reconcile `Unknown` or a mismatched receipt before any retry. Report a confirmed rejection as a failure. Never replay an uncertain write. These actions leave the draft and running instances alone.

Saving or publishing a workflow definition follows the Builder route.

## Workflow requests

Use `workflow_applications_list` with the exact Builder `applicationId` string for an application query. Application scope requires Manage permission and matching connector authorization. It includes completed requests in the application's Category and excludes child list Categories. Omit `applicationId` only for an explicitly requested tenant-wide query with a system administrator and an unrestricted connection. If application resolution or authorization fails, report the blocker and preserve the requested scope.

Use the live filters `workflowKey`, `trackingNo`, `status`, `applicantId`, and `createdBy`. Page from 1, with a default of 20 and a maximum of 100 per page. `status=-1` queries all states. `TotalCount` is the filtered total across pages. Use the runtime `ApplicationID` from a query or submission with `workflow_application_get`. Use `CurrentProcInstID` or an applicable ID from `ProcInstIds` with `workflow_instance_tasks_list`.

For the latest runs for a List Workflow record, use `workflow_list_instances_list` when available. Supply the owning Builder `applicationId`, `listId` and the record's `ListDataID` as `recordId`. Add `workflowKey` to scope the query to one definition. An empty result leaves earlier history unverified.

## Workflow delegations

Use the live `workflow_delegations_query` and `workflow_delegations_manage` tools with `Action` and `Scope` inside the `input` object. Send `Scope=Personal` explicitly for the current user's delegations. `System` is the server default and requires a system administrator. Both scopes are tenant-level. Use strings for IDs.

- For `List`, pagination starts at 1, defaults to 20 and caps at 100. Personal supports `Direction=Outgoing` (default) or `Incoming` (enabled records only). System supports `OwnerID`, `DelegateTo` and `WorkflowID` filters. Use only the filters for the chosen scope. Read the filtered total from `TotalCount`.
- For `Get`, send `Scope`, `Action` and `Id`. Inspect the response status and the zero or one record in `Data`. In Personal scope, the owner and delegate can read the record. Only the owner can write.
- For `Create`, send the `Create` object. System requires `Create.OwnerID`. Personal uses the authenticated caller as owner, so omit `OwnerID`. Use ISO 8601 dates and supply `WorkflowIDs` when `ApplyToAll` is false.
- For `Update`, send `Id` and an `Update` object with the requested changes. Omit `OwnerID` in Personal scope and preserve the saved all-workflows or selected-workflows type. For `Delete`, `Enable` or `Disable`, send only `Scope`, `Action` and `Id`.

Verify a delegation write through the corresponding authorized `Get` or `List` in the same scope. For deletion, distinguish confirmed absence from a permission or lookup error. If the write result or readback is ambiguous, leave it unresolved and avoid automatic replay. A management response does not verify email delivery or task processing. If the required tool is missing, report that limitation on the active connection.

## Workflow tasks

Use `workflow_tasks_query` with an `input` object. `Action=List` queries the current user's `Status` of `Pending` (default), `Completed`, or `Overdue`. `WorkflowKey` is available for Pending and Completed. `Claimable` lists tasks for which the caller qualifies as a candidate and accepts `WorkflowKey`. `Get` takes the exact `TaskId` and applies assignee, delegation, or candidate access. List and Claimable page from 1, default to 20 and cap at 100. Use `TotalCount` as the filtered total. Keep task, runtime request and process instance IDs as strings and verify the intended task before writing.

Use `workflow_tasks_manage` with `input.Action` and `TaskId`. `Claim`, `CancelClaim` and `Recall` use the task's current state and eligibility. `Transfer` requires `UserId` and the current assignee. `Endorse` takes 1–10 `UserIds`. Both accept an optional `Comment`. `Remind` accepts a Builder `ApplicationId` only when it matches the task Category and the caller has application Manage permission. Omit it only for an explicitly authorized system administrator reminder. Application and workspace restrictions still apply to task writes, including `workflow_task_handle` for approval decisions.

Before calling `workflow_task_handle`, confirm the user's decision and verify the exact pending approval task on the same connection. For standard approvals, including approval-mode `MultiAssignmentTask`, set `request.Outcome` explicitly. Use `Approved` for approve (同意) and `Rejected` for reject (拒绝). Values are case-sensitive. Pass the user's comment verbatim in `request.Comments` and the task ID in `id`. Never send button labels, omit the decision, or infer it from `allapprove`, which controls how multiple decisions combine. If the task is completion-only or the action is unclear, resolve its type and available actions before writing.

If `Get` omits `IsCompleteTask`, check the matching `Pending` row. A true flag identifies a completion-only task. A `CompletedAt` date of `0001-01-01` is an unset timestamp.

After each attempt, including an invalid Outcome, read back the same task with `Get` or find its exact ID in `Completed` and `Pending`. Never probe alternate values by submitting again. A nonzero status or `Data="False"` is a failure. Verify completion and `Outcome` separately from comments and process progress. Use authorized workflow history when needed and report any unobservable result as unverified. A single approval can leave other assignees pending.

For administrator task searches, use `Action=Active` with `AssigneeId` to filter by assignee. For an authorized `AdminTransfer`, supply `TaskId` and the destination `UserId`, then verify the new assignee. For both operations, check application Manage permission when sending a Builder `ApplicationId`, or system administrator rights when omitting it. Keep the runtime request ID separate from the Builder application ID.

Treat `Accepted` as a write acknowledgement and `Rejected` as a business refusal. Verify the expected task state with authorized reads. For a reminder, the acknowledgement establishes submission. A missing receipt or `Unknown` requires reconciliation before any follow-up write.

## My workflow requests

Use `workflow_my_requests_list` with `input` and optional Builder `ApplicationId`, `WorkflowKey`, `Keywords` (title or tracking number prefix), `Status` (default `-1`), `PageIndex`, and `PageSize`. Page from 1, default to 20 and cap at 100. An application- or workspace-restricted connection requires an authorized Builder application ID.

Use `workflow_my_requests_manage` with `input.Action` of `Withdraw` or `Cancel`, the runtime request ID as `ApplicationId`, and optional `Comment`. The caller must be the creator or applicant of the formal approval request. Read back the exact request with `workflow_application_get` after an acknowledgement or `Unknown`. Keep uncertain results unresolved until confirmed.

## Workflow drafts

Use `workflow_drafts_query` with `input.Action`. `List` supports Builder `ApplicationId`, `WorkflowKey`, `Keywords`, `PageIndex` and `PageSize`. `Get` takes the draft `Id` and returns its summary. `Fields` takes `WorkflowKey` and returns fields for a currently startable published approval.

Use `workflow_drafts_manage` with `input.Action`. For `Create`, use `WorkflowKey` and `Fields` to save a draft of an enabled, published approval the caller can submit. Use exact ordinary field IDs as keys and non-null strings as values. Attachments and subtable fields require the native form. For `Update`, use the draft `Id` and a non-empty `Fields` object for the requested changes under the stored definition version. For `Delete` or `Submit`, send the draft `Id` alone with the action. Submit uses the saved values.

Check `Saved`, `Deleted`, `Submitted`, `Rejected` or `Unknown`. `Submitted` includes `DraftId`, runtime `ApplicationId` and `InstanceId`. Read back the draft or runtime request as applicable. A draft summary does not verify saved field values, and disappearance alone cannot verify submission. Reconcile `Unknown` without repeating the write. For these workflow tools, send only fields allowed by the selected Action and omit unused fields.

## Service Portal users

For group membership use `service_portal_group_users_list` with integer `portalid` and decimal string group `id`. For a full membership count pass `countOnly: true`, omit keywords and paging, and read `TotalCount` even when Data is empty.

Resolve the application and its Portal with `appbuilder_portal_summary_get`. Use the returned Portal ID as `portalid` on the same connection. Use `service_portal_users_search` to resolve each account in that Portal before updates, resends or deletions. Pass account IDs as positive decimal strings. Managing users requires Portal management permission.

Before writing `CustomFields`, call `data_fields_get` with `input: { TargetType: "PortalUsers", PortalId }` for the same Portal. Validate keys and values against the returned writable fields and native rules. Use the returned `FieldName` keys and native string or JSON-text values.

Use the live `service_portal_users_manage` tool for the following actions. If the active connector does not expose it, report the missing tool and point to **Application settings → Service Portal → Portal users**.

- `Create` takes `Name`, `Email` and optional `CustomFields`. It creates the login account without submitting an invitation.
- `Update` takes `AccountId` and only the requested `Name`, `Email` or `CustomFields`. `Email` changes the contact address. The login account and omitted values are preserved.
- `Invite` takes 1–50 addresses in `Emails`. It creates and invites new users and skips existing accounts. `SendInvitation` takes the existing user's `AccountId` and submits an invitation to their contact address. Send mail only when requested.
- For deletion, confirm the Portal and exact accounts with the user before calling `action=DeleteBatch`. Pass 1–50 unique IDs in `input.AccountIds`, including a one-element array for a single account. Missing, deleted or other-Portal accounts are skipped. `Submitted` acknowledges only the batch. After synchronization, use `service_portal_users_search` to read all unfiltered pages in the same Portal. Compare exact account IDs. Report each target as still present or confirmed absent. A successful, current result with zero total users also confirms absence. If the read fails or is stale or incomplete, mark missing IDs as unverified. Never retry deletion automatically.

Use the tool's `Created` or `Updated` result as the native read-back confirmation. When verifying returned custom values, compare them using the field's native representation. Report `FailedEmails` for batch invitation processing failures and surface permission denials as authorization errors. `Submitted` confirms submission without verifying delivery.

For creates, updates and invitations, including reconciliation after `Unknown`, allow time for Elasticsearch indexing and read-replica synchronization before using `service_portal_users_search`. Match the exact account ID or email within the same Portal and verify the requested values. Use unfiltered pages if a keyword search returns no match. If the account is missing or the result is stale, leave the change unverified. User presence alone does not verify invitation submission. Never automatically retry an unknown write or resend.

## Application packages

Use `app_template_import` with template `Resource` and `app_install` with uploaded `PackageFile` metadata. For `app_upgrade`, `UpgradeCheck=true` previews the upgrade and `false` applies it. `app_package_export` submits an asynchronous generation job. Confirm the generated package separately.
