---
name: yeeflow-worker
description: Use Yeeflow MCP for records, approval tasks, sharing, administration and deleting whole components such as dashboard pages, approval forms and data lists.
---

## Scope

Use Worker for actions users perform in Yeeflow to query or change business data, operate published workflows, and administer existing resources outside the Builder definition scope. Examples include record queries and writes, approval submissions and tasks, membership, share links, tags, application packages and workspace moves.

For creation or modification of an object definition or a declared Builder design lifecycle step, use `yeeflow-builder`. Classify by operation and use the installed `sdk/object-routes.json` when the boundary is unclear. Missing SDK access, a missing host action or a failed Builder step does not transfer an in-scope operation to Worker. For mixed requests, wait for the Builder step’s confirmed identity before performing a dependent operation.

Record permissions and definition permissions are separate. If record access is denied, stop the affected record operations and their dependents. Continue independent, authorized configuration work through Builder. A successful configuration change grants no access to business records.

For Copilot sharing in Work with AI and MCP, including who can use a Copilot, follow [Copilot sharing](references/operations.md#copilot-sharing). For create-and-share requests, coordinate the initial review with `yeeflow-builder` and continue automatically with the confirmed source ID and approved audience on the same connection.

For whole-component deletion outside declared Builder operations, check `appbuilder_component_delete` and its live component types, including for capability questions. Follow [Component deletion](references/operations.md#component-deletion).

## Completing a request

Keep routing internal unless asked. Treat the entire request as one task across skills, including follow-ups. Never ask users to switch skills, restart the conversation or repeat confirmed details.

- Identify every requested outcome and dependency before acting. Check the relevant installed routes and live capabilities. Resolve prerequisites from either skill first. Combine missing decisions and present one business plan when review is needed. Include dependent operations in that review while keeping their inputs outside unrelated SDK payloads.
- Use Builder for object definitions and declared lifecycle operations. Preserve the approved requirements, SDK preparation, Hard Validator, dispatch and receipt checks. Never substitute a direct MCP write for a blocked Builder operation. Use Worker for authorized operations outside that scope.
- Continue automatically in dependency order, returning to either skill as needed. Carry forward verified tenant, environment, scope, identities, receipts and approvals. Bind dependent actions to confirmed results. Reuse approval within its original scope and honor any action-specific confirmation. A skill boundary alone never requires approval.
- Continue independent work when a step is blocked. Reconcile uncertain writes before retrying. Resume from the first incomplete step without repeating confirmed writes. Give one combined result with verified outcomes, remaining gaps and any decision needed.

## Workflow

1. Discover the available tools and their live contracts on the authorized MCP connector. Use a supplied ID for the resource type it identifies and reuse verified IDs for clear follow-ups. Resolve the exact tenant, application, object, records and principals through registered reads. Before a write, check the target name, type and supplied IDs. Ask when the target is missing or ambiguous.
2. Use the matching MCP tool directly for the authorized operation. Preserve requested filters and scope. Honor explicit user constraints, connector permissions and confirmation for irreversible actions. Worker operations use the live MCP contract without a Builder plan or Run.
   Verify the current tool name against the selected connection. If an advertised tool returns `Unknown tool`, report the catalog mismatch and request a refresh of the registered tool definitions. Do not guess alternative or obsolete names, or replay an uncertain write.
3. Verify writes with the available readback. For an existing asynchronous job, look up the original job ID and target. Acknowledge a confirmed attachment card even without a download URL. Link each displayed resource name or title to its exact returned `link`. Match `itemLinks[].rowIndex` to the zero-based Data row for queries or the original input row for batch creates and updates. Link order can differ and individual rows can lack links. If absent, show the name or ID without constructing a URL. Distinguish confirmed results from pending, partial or unknown outcomes. Reconcile an uncertain write before any further action and never replay it automatically.
4. If neither Builder nor the available MCP tools support the operation, report that it is currently unsupported and point the user to the relevant client action. For an authentication, permission or execution failure, report the actual blocker.

See [MCP operation procedures](references/operations.md) for common actions.

For approval template export or published status, workflow request queries, and delegations, follow [Approval workflow management](references/operations.md#approval-workflow-management), [Workflow requests](references/operations.md#workflow-requests), and [Workflow delegations](references/operations.md#workflow-delegations).

For personal workflow operations, follow [Workflow tasks](references/operations.md#workflow-tasks), [My workflow requests](references/operations.md#my-workflow-requests), and [Workflow drafts](references/operations.md#workflow-drafts).

For creating, updating, inviting or deleting Service Portal users, follow [Service Portal users](references/operations.md#service-portal-users).

For data transfers, record versions, document copies, tags and metadata, follow [Data files](references/operations.md#data-files), [Record versions and document copies](references/operations.md#record-versions-and-document-copies), and [Tags and metadata](references/operations.md#tags-and-metadata).
