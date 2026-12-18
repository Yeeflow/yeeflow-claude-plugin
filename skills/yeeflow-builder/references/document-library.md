# Document Library and its child definitions

## Document Library

Open `DocumentChatAgent`, `DocmentLibraryPlanAgent` and `ListAgent`. Use the library metadata and its confirmed identity for child steps.

## Document Library field

Use the Document Library entry and the field action for the confirmed parent.

## Document Library View

Use the Document Library entry with `ListLayoutAgent` and `FilterPlanningAgent`.

## Document Library Form

Use the Document Library entry with `ListFormAgent`. Read the actual resource and bindings before updates.

## Document Library notification

Use the Document Library entry with `ListAgent` and read `schemas/datalist/notification/schema.json` for ordinary notification triggers. Use the Document Library route for preparation and check its supported notification state.

## Execution notes

Before the first write for a document library, plan the library, fields, record forms, add/edit/view bindings and view together. Unless the user requests the platform default, plan a template-based custom Form using the library's observed `FileInfo` and approved business fields. In UAT, after the library and fields are saved, read complete metadata and the Form index; use `Form/CreateFromExistingFields` with `form prepare-existing-fields` to validate and save the approved Form. Use the accepted Form receipt to prepare `FormDisplay/Update` with `form prepare-display` in the same Run. Treat `default` as a platform alias, not a Form ID. For updates, use an observed same-library Form ID; `DocumentLibrary/Form/Update` supports title changes and compatible content edits on resource-backed, non-default Forms. Defer unavailable actions in plans for independent work. Record an incompatible baseline as an unresolved prerequisite for the affected update. Verify runtime behavior at its entry point.

For UAT Document Library view Create, use `native read-layout-handoff` with the saved library ID and ListLayoutAgent, FilterPlanningAgent and ListAgent snapshots. Use fresh metadata and the view index. Set the view plan's action to `View/Create` and its preparation command to `native prepare-layout-create`. If the view uses new fields, run `plan prepare` after their write is confirmed. For a required default, set `viewInput.url` to `default`, assert `true` at `/arguments/input/Definition/Layout/IsDefault` in the view plan.

Submit the claimed arguments verbatim. The layout write carries top-level `kind: "View"` alongside `applicationId`, `listId` and `input`. The SDK serializes `input.Definition.Layout.LayoutView` and `Ext1` as JSON strings. After an ambiguous save, retain the original response and read the exact view ID and the library object index. Compare the saved layout, default flag and URL with the approved request. Keep the original attempt and pause dependent form and display binding steps while its outcome is unresolved.

## UAT procedures

Use these procedures when the current release exposes the specified route and commands.

Type 16 Document Library root Create/Update and the four registered child actions use document prepare as the approved plan's preparation command, with documentInput and original MCP documentReads. Initialize a Run step for the exact kind, operation and Type 16 target. The SDK selects the current DocmentLibraryPlanAgent profile. Read appbuilder_list_contract for the exact kind (List for root) and Mode first. Root Create requires application-scoped Document discovery, a generated List ID and initializeSystemFields=true; omit Fields. Root Update requires appbuilder_list_metadata_get and lists_get (Flowcraft) for the exact library, plus its object index only when changing LayoutView.

For Fields/Create, View/Update, Form/Update and disabled Notification/Create, read appbuilder_list_metadata_get for the exact parent library. For View/Form Update also read the complete existing child with appbuilder_list_object_get and preserve unedited properties. Field-backed changes must use the same Run's confirmed field dependency where required; Notification only creates a disabled ordinary notification. Root bindings never authorize a child action. Use document submit-handoff, document dispatch-gate once, and document accept-response with that claim and the original response. Only the matching Kind, ListId and IDs with Status=0 and Data=true confirm identity. The receipt confirms target identity only; it does not establish full definition equivalence, publication or rendering. Other child operations, file writes, publication and production are not enabled by these bindings.

For Type 16 View layout settings and row colors, provide the complete same-list object index and every other View body in documentReads, and pass the change as layoutChange.
Plan a new Document Library as root Create followed by default View Create. Use Document Library view / View/Create with isDefault=true and assert /arguments/input/Definition/Layout/IsDefault in the approved plan. Read the saved library metadata and object index before preparing that View. Report the library and View from their respective save receipts.

Unless the user requests the platform default, plan a template-based Document Library Form with the observed FileInfo and approved business fields. After saving the library and fields, use Document Library form / Form/CreateFromExistingFields and form prepare-existing-fields with complete same-library metadata. In the same Run, prepare the dependent FormDisplay/Update using the confirmed Form receipt,. Treat default as a platform alias rather than a Form ID. Verify record entry behavior separately.

For an existing Type 16 field choose Document Library field and ListFields/Update with list write prepare, Maintenance, input.kind Fields, listType 16, current metadata, contract and complete fields. For an existing ordinary library notification use Document Library notification and list write prepare, ChildDraft, input.kind Notification, listType 16, reads.contract, reads.metadata and reads.child. Use Notification/UpdateDisabled for Title, Subject and Content while preserving status, or Notification/SetStatus with Status alone. Refresh the same reads before claim and verify the receipt against the library and object IDs.
