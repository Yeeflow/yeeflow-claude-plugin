# Dashboard, Form Report and Data Report

## Dashboard

Build the page as an object and let the SDK serialize Resource once. When inspecting a template, parse the serialized Resource and verify the page object before reuse. Preserve script strings without manually escaping the entire payload.

Open `DashboardChatAgent`, `DashboardPlanAgent` and `DashboardAgent`. Use `DashboardDesignerChatAgent` for an open draft.

For a standalone Dashboard or a Dashboard inside an application, apply the current DashboardPlanAgent profile to the original requirements during the overall plan. Carry its business questions, data sources, fields, filters, aggregations, visible titles, and ordered groups into the approved design. For a dependent new List, use the planned fields and dependency key, then bind them from its confirmed metadata. Keep this design in the application plan so ordinary layout choices share its approval.

For Create, use the DashboardAgent visual composition and control-selection instructions. Run the local `builder dashboard-layout` command with `dashboardLayout` containing:

- `title`, optional `description`, and `showHeading: false` when omitting the editable heading.
- `metrics: [{sourceText, title, value, icon?}]` in KPI row order. Supply the prepared Summary or value control in `value`.
- `groups: [{cards: [{sourceText, title, description?, controls}]}]` in visual order. Set a group's `split` to `6/4` for an approved unequal emphasis or to `input-grid` for a responsive grid inside one card. Supply each card’s prepared business controls, including its bindings. For custom-code-led pages use `contentControls` for direct content or a prepared grid as specified by the Designer.
- Use the original requirement in `sourceText`. The command returns `page`, `controlIds` and requirement mappings to the resulting cards. Pass the first two into the existing Create input and carry the mappings into `plan create`. Include any outstanding requirements in the plan's deferred items. Reuse the composed page when preparing the save.

The command resolves the current publication’s Dashboard initializer and layout catalog locally in one call. Use the execution profiles for additional template dependencies, variables, actions, Collection scenes and custom compositions. Compare the prepared page with the approved plan, including visible headings, KPI values, data bindings and detail fields. When runtime verification is requested, compare a known aggregate and detail row with their source records.

For a modern Dashboard save, use the SDK-prepared definition with `LayoutView: null` and the page JSON in the `LayoutInResources` entry whose `ID` matches `LayoutID`. If a historical definition contains conflicting page values, report the conflict before preparing a write.

For Dashboard Create, pass the complete page and all control IDs in `dashboardSaveInput.intent.create`. Use `source` for the primary List metadata and `additionalSources` for the other Lists in the same application. Resolve every chart, Summary and Collection against its own List and fields. Pie and bar charts use their respective control schemas and are registered in the saved page. An organization-picker dimension uses its actual field name and original stored values.

For Dashboard/UpdateScoped, pass the primary List ID in `reportInput.sourceListId` and every other bound List ID in `additionalSourceListIds`. Include current metadata for each List in that order, even for title-only edits. For static pages use `sourceListId: null`. Select fields from the widget’s own List, including active choice, date and calculated fields.

For a row link on a saved Dashboard, use `Dashboard/UpdateScoped` with `report-designer prepare-dashboard`. In `reportInput.edits`, use `{"kind":"RowNavigation","controlId":"<existing data-list or collection ID>","link":"default","op":"slide"}` to open the source record. Opening modes are `slide`, `modal`, `new` and `target`. Omit `op` to retain the current mode. To disable the link, use `"link":"none"` and omit `op`. The native control determines the clickable area. No custom row event handler is installed.

Keep existing charts and count tiles in place when editing another control. Use the original List metadata including system fields for COUNT and table columns. The SDK resolves resources for both saved and appended controls. If validation fails, report the field or resource path and check the supplied List metadata and scopes before proposing a page replacement.

For a tabular Collection, preserve the Collection sample's `list-columns` and use one `list-column` per visible field with its title and bound renderer. Use the Collection designer for scene actions and row behavior. For an owner distribution, bind the actual identity field and verify the rendered name in runtime acceptance. Dashboard source projection accepts identity and multiline text fields stored as Text and switches stored as Bit. For “review pending”, use the source's required-review switch and an empty-result condition when those fields implement the approved definition.

For a Collection filtered by calendar days, use a validated expression based on `date(year(now()), month(now()), day(now()))`. Add an offset with `dateAdd` and the `day` unit. A range through day 90 uses two comparisons joined with `and`: at or after today's start and before the start of day 91. The SDK validates these date expressions against the Collection's bound fields.

## Form Report

Model.Settings is required and serialized as JSON. For legacy templates, check its Fields for exactly one system mapping with Key and ID equal to FormID. Rebuild missing mappings and their backing fields through the report builder. FormID links the approval instance. Ensure exactly one backing detail.Fields entry with InternalName FormID, Type input, FieldType Text, Varchar or Bigint, a positive FieldID and a nonblank FieldName. RequestTitle is a separate title field. Preserve it when present.

Open `FormReportChatAgent`, `FormReportPlanAgent` and `FormReportAgent`. Resolve the exact source Approval Workflow.

Save a Form Report as `FormNewReport`. The saved Form Report takes effect immediately. The publication step below applies to Type 64 Data Reports.

During FormReportDraftCreate, supply optional `input.filters` using the published workflow filter schema. Each condition needs a unique UUID key, one common connector per layer, the exact source key and a compatible operator. For a numeric variable the condition can be `{key, pre: "and", left: "v_amount", op: "n.>=", right: 10}` when the verified variable ID is `amount`. Use `input.views` as described below. Allocate the report ID, backing field IDs, default view ID and additional view IDs in that order.

For FormReport/UpdateScoped, supply the verified `baselineDefinition` and ordered `edits`. Use `{kind: "addFilter", condition, parentKey?}`, `{kind: "updateFilter", conditionKey, properties}` or `{kind: "removeFilter", conditionKey}` to preserve other conditions. Use `{kind: "setFilters", filters}` with the complete desired conditions or explicit null to clear them. Use `{kind: "updateField", key, properties: {Label, Rules}}` for mapping labels and variable field rules. Use `{kind: "reorderFields", keys}` with every mapping key once, including FormID. Preserve the backing storage type.

## Data Report

The server accepts unfinished drafts. Publication requires a valid graph in detail.Model.ResourceDraft. Schedules and ScheduleTimes are optional for unscheduled reports. Preserve existing scheduling on unrelated edits. A save receipt confirms the draft only. For a missing or invalid Model.ResourceDraft, rebuild the graph from the approved source, save it and verify the current draft before publication.

Open `DataReportChatAgent`, `DataReportPlanAgent` and `DataReportAgent`. Use `DataReportDesignerChatAgent` for designer work and `DataReportNodePropertyAgent` for node properties.

Use `reportInput.views` on DataReport/CreateGraph or DataReport/SaveGraph for an ordered array of view edits. The same format works for Form Report creation. Use the existing `viewId` to edit a view. To add a view, supply an allocated `viewId`, a unique `title` and ordered backing `columnFieldIds`. The optional type selects list (0), gallery (999), calendar (100), news (998), Gantt (105) or timeline (102). Put the title field first, then the start and end date fields for date-based views. Include added view IDs in the CreateGraph allocation. For SaveGraph include one additional original allocation for the new views in order. Existing views omitted from the edits are retained.

Set `sort` to an ordered array of `{fieldId, descending}` for a list, gallery, news or Gantt view. For view filtering pass `filter: {plan, fixedKeys}` using a List filter plan such as `{operation: "replace", conditions: [{fieldName, operator: "Eq", value}]}` and one fresh UUID per added condition or group. Bind the physical output FieldName. Use `{operation: "clear"}` with empty fixedKeys to clear the view filter.

## Execution notes

A static Dashboard can use source=null. Resolve data widgets against their actual source. Before preparing a Form Report, read the exact source with `appbuilder_workflow_metadata_get` and require `WorkflowType=2` and `Published=true`. If the workflow is unpublished, complete the approved workflow publication and read its metadata again before continuing. Use the verified ID, Key, forms and variables. In the MCP save detail, FormNewReport uses `List.Type=32` and `Model.DefKey` equal to the Approval Workflow key. DataReport uses `List.Type=64`. Both require a nonempty `Fields` array.

For both report types, submit the arguments returned by the approved SDK claim verbatim. The static component contract describes the wire format. The SDK generates the report-specific backing fields and layout and validates their source bindings. After an ambiguous save, retain the original response and read the exact report ID in the same application with `appbuilder_component_get`. Record the observed definition alongside the original outcome and keep dependent steps paused until the route confirms completion. An immediate empty component list is insufficient to establish that creation failed.

## Execution procedures

Use these procedures when the current release exposes the specified route and commands.

Data Report publication applies to a saved Type 64 definition. Run data-report publication-contracts for pinned declarations. Use the original component-get response to prepare after the approved creation or publication plan. Verify that the request targets the approved report and get the same saved definition again before claim. A changed request needs fresh approval. Dispatch the single claimed publish invocation and pass its original response to accept.

Scoped Dashboard, Form Report and Data Report Designer saves use report-designer prepare-dashboard, prepare-form-report or prepare-data-report. Use the current Run and revision with the scoped edits and original reportReads, each containing the tool call and raw response. After approval of the scoped changes, use the prepared request binding internally, repeat the same operation with fresh reads in report-designer claim, and submit the returned invocation once. Send the prepared reportRequest, the returned action and original save response to report-designer accept.

For Dashboard resources, select DashboardAnalyticsControlAgent for Summary and the supported chart and pivot types. Select WorkflowCollectionControlAgent for Collection. Run resources list with builderAgentType and path schemas/control/<type> or samples/control/<type>, then resources get for the exact file. For a new Dashboard with a column or bar chart, pass the bar-chart control in dashboardSaveInput.intent.create.page and list every control ID in controlIds. Use the selected Data List metadata in create.source and the bar-chart Schema for the control extension source, chartType, settings.rows and settings.values. The SDK builds the page-level chart registry. For complete Data Report graphs, run data-report graph-source-preflight with response set to each original list metadata read. Use its FieldName, control type and unsupportedReason to review the selected columns before generating the graph. Keep radio dimensions as radio and group by their stored string values.

Use DataReport/CreateGraph in an approved Create step and plan prepare to create the complete Type 64 Data Report in one save. Allocate a unique ID for the report, every graph shape and new component field, each backing field and the default view with a single utils_generate_ids call. Use its IDs to construct reportInput with target, name, description, graph, fieldIds and viewId. Include schedule for configured refresh settings, otherwise omit it. For reportReads supply that original allocation, each source's appbuilder_list_metadata_get, and appbuilder_component_list for DataReport, DataList, Document and FormNewReport in the target application. Each entry is {call:{tool,args},response} and uses the registered tool name. For claim use objectKind DataReport and operation Create, reusing the original allocation and refreshing discovery and source reads. Use DataReport/SaveGraph in an Update step for a saved report. Supply the original component-get and old and new source metadata. Supply only changed name, description or schedule, or the intended graph using the existing node and field IDs for retained elements. Provide fieldIds for new backing fields. Include title discovery when renaming. Keep unedited settings, backing fields and layouts. Report the accepted save and any separately requested data execution from their respective receipts.

For Data Report source preflight, `Ready` means metadata inspection completed. Select only fields whose `unsupportedReason` is null. Use the original `FieldName` and the preflight `controlType` for each graph input, including calculated columns. Date and Date Time columns use `datepicker`. Report backing fields use `Datetime` and inherit the source picker format.

For a new Dashboard table, use the `data-list` sample in `dashboardSaveInput.intent.create.page` and include its ID in `controlIds`. Bind `attrs.data.list` to the selected ordinary Data List. Populate `attrs.listarr` in display order using the source `FieldName` as each column's `Field` and the source display name as its column `FieldName`. Include the selected fields from the original list metadata in `create.source`, including `Title` when requested. SDK callers can use `projectDashboardTableSource(response, fieldIds)` to build that source.

For `Dashboard/SaveTechnicalPage`, dispatch the claimed save once and pass its original response to `dashboard store-accept-save-response`. A successful receipt confirms the saved Dashboard.

For the classic background color of a saved Dashboard, use `Dashboard/UpdateScoped` with `report-designer prepare-dashboard` and `edits: [{kind: "PageBackgroundColor", value: "#RRGGBB"}]`. Keep the saved source binding and include its metadata for a data-bound page.

For the saved Dashboard's system title bar, use `Dashboard/UpdateScoped` with `report-designer prepare-dashboard` and `reportInput.edits: [{kind: "PageHideHeaderAll", value: false}]` to clear Hide for everyone. Use `true` to set it. Preserve `attrs.hideHeader` and include the saved source List metadata for a data-bound page.

For a saved Dashboard CodeIn, use `report-designer prepare-dashboard` with `edits: [{kind: "ReplaceControl", controlId, control}]` to replace that CodeIn while keeping its ID, or `{kind: "RemoveControl", controlId}` to remove it. These edits target CodeIn controls only. The prepare step rejects new or changed CodeIn scripts that call React Hooks and reports the affected control ID. Use the documented React 15.6 class-component API.

To append non-default views to a saved Form Report, use `FormReport/UpdateScoped` and `report-designer prepare-form-report`. Supply `reportInput` with `target`, the saved `workflowId` and either `appendListView: { type, title, columnFieldIds }` for one view or `appendViews` with an ordered array of those objects for one save. Omitted type means list. For six new types use list (0), gallery (999), calendar (100), news (998), Gantt (105) and timeline (102). Give each a unique title. Do not count an existing default toward the requested additions.

Use ordered saved FieldIDs. List and gallery show the selected fields. Put the intended input field first for the title or task name. Calendar, Gantt and timeline take the first selected datepicker. Calendar and Gantt use the second datepicker for the end when available, otherwise the same field for both endpoints. Explain that choice in the plan. Gantt requires non-system date fields. If a required field is unavailable, identify the affected view and prepare the supported subset separately. Include the original component and workflow reads and one `utils_generate_ids` response with count equal to the number of new views in `reportReads`. Reuse those reads when claiming the approved request. Verify every appended ID, type, field mapping and the unchanged original layouts by reading the same report after saving.

To configure an existing Form Report list view, use the same action with `updateListView: { viewId, columnFieldIds }`. Supply the complete ordered list of desired saved FieldIDs, including every existing column to retain. If the saved view has no explicit column list, first establish the desired complete list; do not assume its implicit displayed columns.

For a missing display field, first match the report mapping Key and backing InternalName. A physical FieldName such as Text6 can belong to an unrelated attachment. For a saved mapping use its FieldID. For a missing mapping add `appendMappings` to `updateListView` with only the requested new selections, e.g. `[{"kind":"System","key":"Department","label":"部门"}]` for the system department or `[{"kind":"Variable","variableId":"field_6","label":"text6"}]` for a verified workflow variable. Use the actual variable ID from the published workflow. Include one utils_generate_ids response for the number of additions. The same save appends mappings, backing fields and visible columns after the ordered existing FieldIDs. Verify all three by reading the original report.

To return a view to its original implicit column mode after an explicit edit, verify the retained original omitted layout, then use `updateListView: { viewId, columnFieldIds: [], restoreImplicit: true }`. This removes only the explicit column layout. It retains any newly created mappings and report fields. An empty list alone is invalid.

Dashboard/UpdateScoped accepts a standalone ReorderControls edit with the complete ordered controlIds of the current siblings and optional container parentId. FormReport/UpdateScoped supports an optional title together with updateListView.viewId and columnFieldIds. DataReport/SaveGraph accepts name or description alone or together for metadata changes without rebuilding graph or fields.
