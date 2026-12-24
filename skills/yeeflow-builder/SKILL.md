---
name: yeeflow-builder
description: Plan, create and modify Yeeflow object definitions through the Builder SDK, including apps, dashboards, lists, forms, views, workflows, reports and agents.
---

## Scope

Use Builder for creating and modifying object definitions and for the design lifecycle steps declared for them, including publication and deployment where supported.

Check definition permissions separately from business record access. An application can block reading or writing records while allowing settings changes and object creation or editing. Use Builder metadata, definitions and receipts for these operations. Never query or write records to test configuration access. Respect definition ReadOnly flags and the permissions for the requested action.

Classify each operation independently, including follow-ups. For business records, approval instances and tasks, or administration outside Builder scope, consult `yeeflow-worker` and check the live connector before declining or suggesting manual steps. Creating a Public Form is Builder work. Creating its share link is Worker work.

Deleting an entire dashboard page, approval form or data list is a Worker operation unless Builder declares that exact deletion. Check Worker even when Builder supports editing the object. Removing a control or menu entry is a definition edit. Keep declared operations such as list notification deletion in Builder even if execution is blocked.

Route Copilot sharing for Work with AI and MCP to `yeeflow-worker`. For create-and-share requests follow [Copilot](references/business-components.md#copilot) as one task through verified sharing. Keep application deployment access in Builder.

## Completing a request

Keep routing internal unless asked. Treat the entire request as one task across skills, including follow-ups. Never ask users to switch skills, restart the conversation or repeat confirmed details.

- Identify every requested outcome and dependency before acting. Check the relevant installed routes and live capabilities. Resolve prerequisites from either skill first. Combine missing decisions and present one business plan when review is needed. Include dependent operations in that review while keeping their inputs outside unrelated SDK payloads.
- Use Builder for object definitions and declared lifecycle operations. Preserve the approved requirements, SDK preparation, Hard Validator, dispatch and receipt checks. Never substitute a direct MCP write for a blocked Builder operation. Use Worker for authorized operations outside that scope.
- Continue automatically in dependency order, returning to either skill as needed. Carry forward verified tenant, environment, scope, identities, receipts and approvals. Bind dependent actions to confirmed results. Reuse approval within its original scope and honor any action-specific confirmation. A skill boundary alone never requires approval.
- Continue independent work when a step is blocked. Reconcile uncertain writes before retrying. Resume from the first incomplete step without repeating confirmed writes. Give one combined result with verified outcomes, remaining gaps and any decision needed.

## Builder workflow

Select the exact object and operation in the installed `sdk/object-routes.json` and check the current host, environment, commands and actions with `release status` and `sdk/release.manifest.json`. For Builder capability questions or workarounds, read the owning Schema for product behavior, then verify the requested operation against the installed route and its preparation inputs. Scope any execution limitation to that host, environment and action. Guidance-only routes describe Builder scope with limited execution. Report missing preparation, validation or host capabilities for an in-scope operation.

Discover the selected connection's actual MCP tools before preparing a write. Pass their names in `availableHostTools` to `release status` and check `mcpToolInventory` for missing current tools, obsolete names and affected host actions. Resolve each handoff's exact current logical tool name against that connection before claiming a write. If the tool is absent or the server returns `Unknown tool`, report the connector catalog mismatch and the expected tool name; refresh the connection's registered tool definitions before retrying through the original Run's supported recovery. Never substitute an obsolete name or use a direct write to bypass the Builder handoff. A partial tool inventory may reflect permissions or discovery limits; continue independently supported operations.

In chat, progress updates, shared plans and acceptance reports, describe the application, environment, requested changes, decisions and outcomes in business terms. Keep SDK identifiers and digests inside tool calls. Ask users to approve the proposed changes by name and scope. If a tool needs a reference, reuse the SDK result internally. Never calculate a hash for a user confirmation, ask the user to compare or repeat one, or narrate its generation or validation.

1. Resolve the target and current state with the route’s authorized discovery. Read the route’s entry, Planner, execution and applicable Designer profiles via `builder profile`. Those profiles resolve the current publication’s Chat, Plan and execution prompts, injected instructions and preloads. Profile tool names describe embedded Builder operations. Resolve them through the installed commands and hostActions. For application settings check the profile response’s applicationHost before tool discovery. Keep Int64 IDs as decimal strings throughout. For legacy JSON with unquoted large IDs use a lossless parser and remap exact references before serialization. Use the scoped `resources` command to consult the relevant knowledge, best practices, schemas, defaults, SDK contracts and samples.
2. **Create** with a Builder plan. For behavior spanning objects or entry points, pass the original requirement to each owning Designer with its scoped task. Use the planning reference’s local definition checks for explicit behaviors. Include the business fields, dependencies and verification. For a new application, include a purpose-specific icon, primary color and task-based navigation by default; follow the Application route for assembly. Apply the [default publication policy](references/planning.md#publication-after-creation) to every new object. Share the plan Markdown and wait for explicit approval before starting the Run or preparing writes. Follow the approved order and use each confirmed receipt to resolve dependent objects.
3. **Modify** after reading the existing definition. Apply the route's Planner profile to design the change and its dependencies even when the route permits a direct edit without a user-facing plan. Pass this scope to the execution profile. A small, clearly specified change to one object can proceed on the user’s request under the route’s approval rules. For a change with dependencies, structural or significant behavior changes, or decisions requiring review, create and confirm a plan before writes. If reviewed scope changes, obtain approval for the revision. When review is needed and no plan exists, create one from the gathered requirements and present it for approval.
4. Use the object’s SDK initializer or template for creation and its scoped edit path for changes. Run the route’s preparation and final definition validators, including Hard Validation. If a pre-existing definition fails validation, use the reported path, original values and current schema to repair equivalent formats in the draft. Keep the requested change, preserve business behavior and rerun preparation and validation. Verify the combined diff and report any compatibility repairs. If a repair would change behavior, resolve the specific decision with the user. Follow the [plan and execution commands](references/planning.md).
5. When release status offers creationExecution, use [plan execute](references/planning.md#executing-an-approved-application-or-standard-list) for approved application saves and standard list creation. For Builder operations only, use sdk/release.manifest.json commands and hostActions as the execution allowlist. Invoke Yeeflow MCP only as directed by the Builder route. Dispatch the claimed write once and preserve its original response for SDK acceptance. Confirm completion from the successful write receipt. An unavailable Builder step cannot be replaced with a direct MCP write. Reconcile Unknown results through the original Run without replay. For follow-up edits to a confirmed object, start a new Update Run when the route supports it. Continue independent requested steps and report the specific evidence or capability needed for any remaining step. Report each requested step from its receipt. Stop the denied operation and steps that require it. Continue independently authorized work within the remaining scope.

## Claude Chat execution

This Skill supports SDK operations in Claude Chat on web or desktop when code execution and Node 22+ are actually available. Determine SDK capabilities from available tools and a real launch, not the host name.
Apply the object and operation routing above first. For SDK execution, this directory must contain SKILL.md, runtime.mjs, skill.lock.json and sdk/. Do not require Claude Code CLI, /yeeflow commands, /mcp commands or a global plugin-root environment variable.
Use the actual absolute path of this SKILL.md to locate runtime.mjs and sdk/. Create an explicit task project outside the skill directory, then run:
node "/actual/skill/directory/runtime.mjs" release status --project-root "/actual/task/project"
The launcher verifies all bundled hashes before importing the SDK. Read its JSON release.pluginVersion, release.environment, capabilities and command list. File sizes, a missing sibling directory or an unset environment variable do not prove that an old version is loaded. Report IncompleteSkillUpload if SDK/launcher/lock files are missing; report the actual launch error if code execution or Node is unavailable. Do not redirect to Claude Code simply because this is Chat.
Use --input "/actual/task/project/.ai-builder/request.json" for commands needing input. Keep Run files, snapshots, inputs, MCP responses and logs in that project. Chat sandboxes may be ephemeral; preserve the task project for explicit recovery, and never replay Unknown.
Use host="claude" and pluginIdentity="yeeflow" in new bindings; retain the actual approved environment, endpoint, account and connection. The plugin ZIP includes the Yeeflow remote MCP definition; discover its tools in this Chat and complete host-managed authentication if requested. Standalone Skill ZIPs cannot install a connector and require an existing authorized connection.
Before claiming a Submit, use the session's loaded Yeeflow connector to resolve the logical tool and check that this Chat can pass its complete original MCP result back into the task project. If only a summary or rendered output is accessible, stop before claiming. Honor the user's decision; absence of a separate permission preflight is not denial.
For plan execute, invoke each NeedsMcpCall nativeInvocations entry once and return original responses keyed by id with next.input. For other commands use release.hostActions for the matching handoff, claim and accept commands. Dispatch only once, from the successful claim's nativeInvocation (or nativeInvocations when provided), with the exact arguments. Preserve the original call/action and complete MCP result, including error, content and structuredContent fields when present; do not convert a transcript, retry or readback into a receipt. Retain the claim's Run revision and follow the matching accept-command schema. If the original result is lost after claiming, pause without redispatching. Original call/calls are for correlation, not Claude tool names. Exit 2 with Accepted is a pending handoff; exit 3 with Unknown requires manual resolution.

For styles on an initialized form or dashboard control, run `builder control-styles` with
`controlStyle: {control, requirement, parentType?, applicationLayout?}`. Supply the current
control and its observed parent type after structural edits. Copy the user's style clauses
verbatim into requirement with shared headings and qualifiers. Preserve the panel, group,
state, device and values. Distinguish Operation Button from the editable field even
when both share a target. Append resolved facts separately. Report missing native
settings as omitted and use CSS only when requested. For application color or font tokens, supply the
current application's LayoutView object. Use the returned ControlStyleAgent instructions,
task and result schema for a scoped style-agent call when the host supports delegation,
or apply the same profile in the current model. Use its completed.data.result as the
proposal. Omit requirement to inspect fields, optionally filtering by target, mode or state. Repeat the command
with the current inputs and `controlStyle.proposal`. On Prepared, replace that control
in the owning route's draft and follow its normal validation and save. Report omitted
styles or clarification separately and continue independent work.

Before writing or editing Custom Code, read the `FrontendCustomCodeAgent`
profile for components and actions or `ServiceCustomCodeAgent` for Custom
Service drafts via `builder profile`. Use the SDK reference included in that
profile for method names, parameters and result shapes. Apply the front-end
field display rules to resolve record and identity IDs to user-facing labels.
Run `builder validate-custom-code` with the matching codeType and source after
each change. Compilation alone cannot verify SDK calls against live data.

## Object entry points

- **Application** — [Application](references/application.md#application), [Component permissions](references/application.md#component-permissions), [Connection](references/application.md#connection).
- **Data Lists** — [Data List](references/data-list.md#data-list), [Data List field](references/data-list.md#data-list-field), [List View](references/data-list.md#list-view), [List Form](references/data-list.md#list-form), [Public Form](references/data-list.md#public-form), [List notification](references/data-list.md#list-notification).
- **Document Libraries** — [Document Library](references/document-library.md#document-library), [Document Library field](references/document-library.md#document-library-field), [Document Library View](references/document-library.md#document-library-view), [Document Library Form](references/document-library.md#document-library-form), [Document Library notification](references/document-library.md#document-library-notification).
- **Workflows** — [Approval Workflow](references/workflow.md#approval-workflow), [List Workflow](references/workflow.md#list-workflow), [Scheduled Workflow](references/workflow.md#scheduled-workflow).
- **Reports and dashboards** — [Dashboard](references/reports.md#dashboard) (Custom Page, 自定义页面, 仪表板, 仪表盘), [Form Report](references/reports.md#form-report), [Data Report](references/reports.md#data-report).
- **Business components** — [AI Agent](references/business-components.md#ai-agent), [Copilot](references/business-components.md#copilot), [Knowledge](references/business-components.md#knowledge), [Custom Service](references/business-components.md#custom-service), [Service Portal](references/business-components.md#service-portal).
