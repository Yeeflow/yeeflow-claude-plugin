import {
  AKAGENT_RESOURCE_REQUIREMENTS,
  APP_SCHEMA_PATHS,
  DASHBOARD_BAR_CHART_SCHEMA,
  DASHBOARD_DATA_LIST_SCHEMA,
  DASHBOARD_PIE_CHART_SCHEMA,
  DASHBOARD_RESOURCE_REQUIREMENTS,
  DATA_LIST_FIELD_METADATA,
  DATA_REPORT_GRAPH_REQUIREMENTS,
  DATA_REPORT_RESOURCE_REQUIREMENTS,
  DOCUMENT_LAYOUT_CARRIER_PATH,
  DOCUMENT_MCP_CONTRACT_HASHES,
  DOCUMENT_SAMPLE_PATH,
  DataReportValidationError,
  DocumentLibraryFacade,
  FORM_REPORT_DRAFT_REQUIREMENTS,
  FORM_REPORT_RESOURCE_REQUIREMENTS,
  FORM_REPORT_STATUS_REPAIR_REQUIREMENTS,
  FormMutationError,
  JsonSchemaValidationError,
  LIST_FORM_SECTION_SAMPLE,
  LIST_WORKFLOW_NAME,
  LIST_WORKFLOW_RESOURCE_PATHS,
  ListFieldFormulaError,
  NativeAgentArtifactSource,
  NativeAkAgentBaselineComponent,
  NativeAkAgentBaselineDirectory,
  NativeAkAgentUpdatePlan,
  NativeChildAgentSequence,
  NativeChildAgentStartMode,
  NativeChildRuntimeError,
  NativeCollectionSceneToolSupport,
  NativeControlOperationKind,
  NativeDesignPlanAgentTypes,
  NativeDesignPlanBaselineContextCore,
  NativeDesignPlanBaselineFrame,
  NativeDesignerClientToolBridgeCore,
  NativeDesignerClientToolCall,
  NativeDesignerClientToolOptions,
  NativeDesignerClientToolStatus,
  NativeDirectFormulaBuildError,
  NativeFilterClarificationError,
  NativeFilterHostException,
  NativeFilterNullReferenceError,
  NativeFormJsonPointer,
  NativeFormPropertySchemaCore,
  NativeFormTreeVisitAction,
  NativeJsonDictionary,
  NativeJsonDocument,
  NativeJsonDomArray,
  NativeJsonDomHashContext,
  NativeJsonDomNode,
  NativeJsonDomObject,
  NativeJsonDomValue,
  NativeJsonElement,
  NativeJsonParseError,
  NativeJsonValueError,
  NativeLookupControlFieldError,
  NativePlanConfirmationStatus,
  NativeServicePortalDefinitionValidator,
  NativeServicePortalResourceConstants,
  NativeSuspendReason,
  NativeTaskStatus,
  NativeTodoStatus,
  NativeToolChildAgentWait,
  NativeToolChildAgentWaitItem,
  NativeToolExecutionErrorValue,
  NativeToolExecutionStatus,
  NativeToolRecoveryWait,
  NativeWorkflowAlignedRouteOrientation,
  NativeWorkflowNodeLayoutFlowTopology,
  NativeWorkflowNodeLayoutGatewayRouting,
  NativeWorkflowNodeLayoutGateways,
  NativeWorkflowNodeLayoutObstacleRouting,
  NativeWorkflowNodeLayoutOverlays,
  NativeWorkflowNodeLayoutRejection,
  NativeWorkflowNodeLayoutReverseRouting,
  NativeWorkflowNodeLayoutWrapping,
  NativeWorkflowStructuredGatewayMergeRegion,
  NativeWorkflowWrappedLevelSlot,
  PORTAL_SETTINGS_RESOURCE_PATHS,
  PROTOCOL_VERSION,
  PUBLIC_FORM_SECTION_SAMPLE,
  ProtocolError,
  REAL_SOURCE_FORM_REPORT_REQUIREMENTS,
  SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS,
  SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS,
  SCHEDULED_WORKFLOW_NAME,
  SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS,
  SDK_VERSION,
  WORKFLOW_BUILDER_PHASES,
  WORKFLOW_EXPRESSION_RESOURCES,
  WORKFLOW_LIFECYCLE_TOOLS,
  WORKFLOW_RESOURCE_PATHS,
  WORKFLOW_SAVE_CONTRACT,
  WORKFLOW_VARIABLE_SCHEMA,
  WorkflowExpressionSubmitValidator,
  WorkflowFormulaValidator,
  WorkflowGraphValidationError,
  WorkflowNodeContracts,
  __template,
  allocateReportBackingField,
  allocateStandardListDefaultFormControls,
  anyNativeListSequence,
  appResourceWriteItems,
  applyFormActionArtifact,
  applyNativeControlToolOverrides,
  applyNativeFilterRawSchema,
  applyNativeFormControlOverrides,
  applyNativeFormControlPresentationDefaults,
  applyNativeFormControlRunContextDefaults,
  assertAkAgentSecretFree,
  assertJson,
  assertResourceReleaseIdentity,
  buildBuilderInstructions,
  buildFormReportListView,
  buildNativeControlToolContract,
  buildNativeFormCodeInitialDefinition,
  buildNativeFormFormulaInitialDefinition,
  buildNativeTogglePanelControlToolContract,
  buildViewCreate,
  buildViewFilter,
  buildWorkflowExpressionCatalog,
  candidate,
  canonicalFormControlType,
  canonicalJson,
  checkAkAgentExecutionTarget,
  checkAppExecutionTarget,
  checkComponentPermissionExecutionTarget,
  checkDashboardExecutionTarget,
  checkDataReportParentExecutionTarget,
  checkFormReportExecutionTarget,
  checkListWorkflowExecutionTarget,
  checkRealSourceFormReportExecutionTarget,
  checkScheduledWorkflowTarget,
  checkViewCreateInput,
  checkViewPrepareInput,
  checkWorkflowExecutionTarget,
  checkedAkAgentExecutionInput,
  checkedAkAgentNativeSaveInput,
  checkedAppExecutionInput,
  checkedComponentPermissionExecutionInput,
  checkedDashboardExecutionInput,
  checkedDashboardNativeSaveInput,
  checkedDataReportExecutionInput,
  checkedFormReportExecutionInput,
  checkedListWorkflowExecutionInput,
  checkedWorkflowExecutionInput,
  collectFieldLookupBindings,
  collectNativeFilterFormulaExpressions,
  collectNativeFilterFormulaFunctions,
  compileJsonSchema,
  compileNativeFilterOutputSchema,
  compileNativeJsonSchemaRaw,
  compileViewFilterSchema,
  completeNativeAkAgentSelectedSourceBindings,
  concatNativeListSequence,
  configureDataListFields,
  configureScheduledWorkflowSettings,
  containsNativeFilterFormulaRequirement,
  contentDigest,
  controlTreeEntries,
  createWorkflowDefinitionValidationContext,
  customServiceFromHost,
  dashboardActionSteps,
  dashboardCollectionStepTypes,
  dashboardControlTypes,
  dashboardOptionalControls,
  dashboardResourceRequirements,
  dashboardSaveContractHash,
  dashboardStepTypes,
  dashboardStorageType,
  dataListLookupSourceIssue,
  dataReportCalculatedSourceType,
  dataReportGraphSaveRequirements,
  dataReportGraphStorageType,
  datePickerMode,
  datePickerTimeZoneResource,
  deepFreeze,
  defaultViewColumns,
  deserializeNativeJson,
  deserializePermissionJson,
  editListWorkflowTrigger,
  emptyNativeContextScope,
  encodeNativeViewFilterDateRights,
  enumerateWorkflowEmailReferences,
  evaluateEmbeddedSchema,
  evaluateListNotificationMetadata,
  evaluateWorkflowFormulaSubmission,
  exact,
  filterSequence,
  findNativeFormControlLocation,
  findNativeFormRequiredControl,
  findNativeWorkflowDirectTaskOutcomeRoutingErrors,
  finishViewCreate,
  finishViewFilter,
  fixedFormReportSource,
  formPointerSet,
  formReportBackingRules,
  formReportListViewSample,
  formReportSourceAppId,
  formReportViewSample,
  frame,
  getFormActions,
  hasCalculatedFieldFormula,
  hasDashboardSourceExtension,
  inactiveReportSchedule,
  initializeCompleteDashboardForm,
  initializeCompleteNativeAkAgentDocumentSettings,
  initializeCompleteNativeAkAgentListBindings,
  initializeWorkflowDefinition,
  int64,
  isActiveDataReportSourceField,
  isAkAgentKind,
  isBuilderWhitespace,
  isDashboardSystemField,
  isFieldWriteAcknowledgement,
  isNativeFormAgentProperty,
  isNativeFormAnalyticsControlType,
  isNativeGuid,
  isNativeHost,
  isScheduledWorkflowExecutionInput,
  isViewCreateInput,
  listWorkflowCaseLabel,
  listWorkflowInitialLayout,
  listWorkflowLogicalTarget,
  logicalTool,
  mapNativeListSequence,
  matchesMcpEndpoint,
  matchesNotificationSender,
  materializeNativeWorkflowGuidFields,
  nativeAIJsonStorageOptions,
  nativeChildAgentRequest,
  nativeContextFramesJsonType,
  nativeContextScopeChainJsonType,
  nativeControlExpressionArtifactJsonType,
  nativeControlFormulaArtifactJsonType,
  nativeControlSortingProducerContextJsonType,
  nativeControlStyleParentContextJsonType,
  nativeControlStyleParentFrameKind,
  nativeDataListFieldDefinitionJsonType,
  nativeDataListInfoDefinitionJsonType,
  nativeDataListLayoutDefinitionJsonType,
  nativeDataListMetadataJsonTypes,
  nativeDataListPublicFormInfoJsonType,
  nativeDesignPlanJsonPolicy,
  nativeDesignerClientToolBridgeMaxResultBytes,
  nativeDesignerJsonPayloadWireOptions,
  nativeFilterAllowedOperators,
  nativeFilterEffectiveType,
  nativeFilterExceptionMessage,
  nativeFilterExceptionType,
  nativeFilterFieldContractJsonType,
  nativeFilterInputJsonType,
  nativeFilterJsonOptions,
  nativeFilterPlanJsonType,
  nativeFilterScopeFields,
  nativeFilterSourceFields,
  nativeFormDomNode,
  nativeFormDomView,
  nativeFormSchemaTypesContain,
  nativeFormTraverse,
  nativeFormulaWorkflowFrameValue,
  nativeJsonDomTypes,
  nativeJsonNodeDeepEquals,
  nativeLayoutResources,
  nativeLayoutTypes,
  nativeListAgentFrameFromDefinition,
  nativeListEnumerable,
  nativeListFlowMappingInfoJsonType,
  nativeListObject,
  nativeListReminderMetadataJsonType,
  nativeListTriggerBindingJsonType,
  nativeLookupControlAttrs,
  nativeNodeObject,
  nativePlanRefEquals,
  nativePlanRefJsonType,
  nativeTaskRuntimeState,
  nativeTaskStep,
  nativeWorkflowControlSchemaContextJsonType,
  nativeWorkflowDefaultNodeHeight,
  nativeWorkflowDefaultNodeWidth,
  nativeWorkflowGatewayHeight,
  nativeWorkflowGatewayWidth,
  nativeWorkflowLayoutAliasOf,
  nativeWorkflowNodeCenterX,
  nativeWorkflowNodeCenterY,
  nativeWorkflowNodeHeight,
  nativeWorkflowNodeTop,
  nativeWorkflowNodeWidth,
  nativeWorkflowSupportedStencilTypes,
  native_form_report_generated_default,
  normalizeDataListFieldDefault,
  normalizeNativeFilterCurrentElement,
  normalizeNativeFilterPlanRequirement,
  normalizeNativeLookupFilterFields,
  normalizePermissionConfiguration,
  normalizeWorkflowAgentInputs,
  normalizedScopes,
  notificationDateFields,
  notificationSamplePath,
  object,
  objectPlanId,
  ordinalIgnoreCaseKey,
  parseNativeFormControlBuildContract,
  parseNativeFormControlRequest,
  parseNativeGuidExact,
  parseProviderJson,
  permissionPrincipalKey,
  pinnedTool,
  prepareAkAgentCreate,
  prepareAkAgentNativeDomain,
  prepareAkAgentUpdate,
  prepareAppCreate,
  prepareAppResources,
  prepareAppSettings,
  prepareApprovalWorkflow,
  prepareApprovalWorkflowDefinition,
  prepareApprovalWorkflowUpdate,
  prepareBasicList,
  prepareCompleteCustomServiceSave,
  prepareCompleteDataReportGraph,
  prepareCompleteForm,
  prepareCompleteFormUpdate,
  prepareCompleteNativeAkAgentSelectedSource,
  prepareCompletePublicForm,
  prepareCompletePublicFormUpdate,
  prepareComponentPermissionChanges,
  prepareCustomServiceDefinitionSave,
  prepareDashboardNativeDomain,
  prepareDashboardPage,
  prepareDashboardPageUpdate,
  prepareDataReport,
  prepareDataReportDraftDomain,
  prepareDataReportGraphSaveDefinition,
  prepareDataReportParentDomain,
  prepareDataReportUpdate,
  prepareFields,
  prepareForm,
  prepareFormDisplay,
  prepareFormFieldInsertion,
  prepareFormReport,
  prepareFormReportMapping,
  prepareFormReportUpdate,
  prepareKnowledgeDefinition,
  prepareListViewColumns,
  prepareListWorkflowBundle,
  prepareListWorkflowBundleUpdate,
  prepareListWorkflowTrigger,
  prepareLocalApprovalWorkflow,
  prepareNativeFormControlReplacement,
  prepareNativeLegacyFormControlForEdit,
  prepareNotification,
  prepareNotificationUpdate,
  preparePortalSettings,
  preparePublicForm,
  prepareRealSourceFormReport,
  prepareScheduledWorkflow,
  prepareScheduledWorkflowUpdate,
  prepareStandardListDefaultForm,
  prepareViewLayoutUpdate,
  product,
  projectNativeFormControlDetails,
  projectReportVariables,
  publishNativeFormControlNode,
  readControlSchemaBehavior,
  readJsonPointer,
  readNativeAkAgentDefinition,
  readNativeContextFrame,
  readNativeFilterCheckpointMetadata,
  readNativeFilterConfigureState,
  readNativeFilterPlanArtifact,
  readNativeFilterTrustedControlFields,
  readNativeFormDefinition,
  readNativeFormParentId,
  readNativeFormRequiredString,
  readNativeFormulaWorkflowFrame,
  readNativeWorkflowFormContextFrame,
  readNativeWorkflowNodeBuildContract,
  readNativeWorkflowNodeStencil,
  realSourceFormReportSchema,
  rebuildListWorkflowBundleCreate,
  rebuildPreservedFinalizedWorkflow,
  regenerateInsertedControlIds,
  registeredTool,
  replaceListWorkflowConditions,
  reportStorageType,
  requireFixedResource,
  requireFixedResources,
  requireNativeFilterMetadataSequence,
  requireNativeFilterMetadataValue,
  requirePublicFormTitlesWithoutReadback,
  requireValue,
  resolveComponentPermissionToolTarget,
  resolveJsonProperty,
  resolveNativeFilterMetadata,
  resolveNativeFormControlAgentType,
  resolveNativeFormRoot,
  resolveNativeJsonSerializerPolicy,
  resolveNativeLookupControlSourceFields,
  resolveNativeWorkflowDelegatedIntent,
  resourcePath,
  routeNativeFilterTarget,
  scanNativeJson,
  scheduledDraftContractHash,
  scopeAllows,
  selectFieldAdditions,
  serializeNativeJson,
  serializeNativeJsonString,
  serializePermissionJson,
  serializeProviderJsonNode,
  serializeWorkflowExpression,
  setNativeFormControlOneRow,
  setNativeWorkflowNodeLayoutCoordinate,
  sha256,
  submittedAppIds,
  text,
  toolPrefix,
  topologicalOrder,
  trimBuilderWhitespace,
  tryCreateNativeWorkflowFormContextFrame,
  tryReadNativeJsonDecimal,
  updateListMetadata,
  validateAkAgentReferences,
  validateAkAgentResources,
  validateAppBaseline,
  validateAppIdentity,
  validateAppWorkspace,
  validateApprovalWorkflow,
  validateCalculatedFieldFormulas,
  validateCompleteFormReportSettings,
  validateCompleteNativeAkAgentArtifact,
  validateComponentPermissionSnapshot,
  validateControlIds,
  validateCustomCode,
  validateDashboardResources,
  validateDashboardTableSource,
  validateDataListFieldRules,
  validateDataReportGraphSource,
  validateDataReportParentDomain,
  validateDataReportResources,
  validateDocumentMetadata,
  validateEditedVariableBindings,
  validateFinalizedApprovalDefinition,
  validateFinalizedApprovalDefinitionStages,
  validateFormReportDraftResources,
  validateFormReportResources,
  validateFormReportSource,
  validateFormReportStatusRepairResources,
  validateHostModelOptions,
  validateListFieldCreateRules,
  validateListWorkflowBundle,
  validateNativeFilterOutputRawSchema,
  validateNativeFormControlTypeName,
  validateNativeLookupListBindings,
  validateNativeWorkflowFormPropertyIssues,
  validateNotificationDelivery,
  validateNotificationRules,
  validateOfflineAkAgentCandidate,
  validateOfflineDashboardCandidate,
  validateOfflineDataReportCandidate,
  validateOfflineFormReportCandidate,
  validatePermissionApplication,
  validatePermissionConfiguration,
  validatePermissionPreparationContext,
  validateRealSourceFormReportResources,
  validateResourceContents,
  validateScheduledWorkflow,
  validateScheduledWorkflowConstructionResources,
  validateScheduledWorkflowDraftResources,
  validateScheduledWorkflowResources,
  validateSpecifiedDatePickerDefault,
  validateViewFilter,
  validateWorkflowPermissionSnapshot,
  verifyPortalBasicPatch,
  withNativeFilterDateSource,
  workflowDocumentReferenceErrors,
  workflowExpressionHtmlEncode,
  workflowGraphElements,
  workflowIdentifier,
  workflowNodeSemanticErrors,
  workflowPathValues,
  writeNativeWorkflowFormContextFrame
} from "../shared/chunk-5XZBM7YQ.js";

// dist/contracts/native-permission-tools.generated.js
var native_permission_tools_generated_default = { "formatVersion": "native-permission-tools-1.0", "get": { "name": "mcp__yeeflow_mcp__appbuilder_component_permissions_get", "description": 'Reads complete direct and inherited permissions for a target in the application. Component selects Application, DataList, DocumentLibrary, DataReport, FormReport, Dashboard, View, ApprovalForm (approval Workflow only), or CopilotDeployment. CopilotDeployment resolves the actual authorized application by deployment ID; use the returned Target for application-scoped groups. View requires parentListId; other types forbid it. Application componentId must equal applicationId. AppID and user identity come from the server. Scheduled Workflows have no Submit/ViewApplication action-permission configuration.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_permissions_get(args: { applicationId: string; component: "ApprovalForm" | "DataList" | "DocumentLibrary" | "DataReport" | "FormReport" | "Dashboard" | "View" | "CopilotDeployment" | "Application"; componentId: string; parentListId?: string; }): Promise<CallToolResult<{ Configuration: { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Type: "ApplicationRoles"; } | { BreakInherit: boolean; DirectGrants?: unknown; Type: "ListRoles"; } | { BreakInherit: boolean; DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Export: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Disabled" | "AllViewers" | "Selected"; }; Type: "ReportRoles"; } | { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; IsRestricted: boolean; Type: "LayoutRoles"; } | { Submit: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Unrestricted" | "Selected"; }; Type: "WorkflowActions"; ViewApplication: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Unrestricted" | "Selected"; }; } | { Mode: "Application" | "Custom"; Read: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Type: "DeploymentAccess"; }; InheritedFrom?: { AppID: number; ListSetID: string; } | null; InheritedGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Target: { AppID: number; Component: "ApprovalForm" | "DataList" | "DocumentLibrary" | "DataReport" | "FormReport" | "Dashboard" | "View" | "CopilotDeployment" | "Application"; ID: string; ListSetID: string; ParentListID?: string | null; }; }>>; };\n```' }, "apply": { "name": "mcp__yeeflow_mcp__appbuilder_component_permissions_apply", "description": 'Replaces the complete permission configuration after application-administration and identity checks. Read permissions_get first and preserve unedited settings. configuration.Type selects ApplicationRoles, ListRoles, ReportRoles, LayoutRoles, WorkflowActions or DeploymentAccess, matching component. Supply complete memberships for the selected mode. ListRoles BreakInherit=false discards supplied DirectGrants. Null does not mean preserve; empty memberships can revoke access. Application groups must include GroupScope=Application and matching GroupApplication; global groups use Global. Inspect returned Status Applied/Rejected/Failed/Unknown; Unknown must be reconciled by reading permissions before any retry. ApprovalForm supports approval Workflow only; View requires parentListId.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_permissions_apply(args: { applicationId: string; component: "ApprovalForm" | "DataList" | "DocumentLibrary" | "DataReport" | "FormReport" | "Dashboard" | "View" | "CopilotDeployment" | "Application"; componentId: string; configuration: { DirectGrants: unknown; Type: "ApplicationRoles"; } | { BreakInherit: boolean; DirectGrants?: unknown; Type: "ListRoles"; } | { BreakInherit: boolean; DirectGrants: unknown; Export: unknown; Type: "ReportRoles"; } | { DirectGrants: unknown; IsRestricted: boolean; Type: "LayoutRoles"; } | { Submit: unknown; Type: "WorkflowActions"; ViewApplication: unknown; } | { Mode: "Application" | "Custom"; Read: unknown; Type: "DeploymentAccess"; }; parentListId?: string; }): Promise<CallToolResult<{ Error?: { Code: string; Message: string; } | null; Status: "Applied" | "Rejected" | "Failed" | "Unknown"; }>>; };\n```' } };

// dist/contracts/permission-tool-names.js
var permissionToolNames = Object.freeze({
  get: registeredTool("appbuilder_component_permissions_get"),
  apply: registeredTool("appbuilder_component_permissions_apply")
});

// dist/adapters/native-carrier.js
function validateReflectionCarrierShape(value, raw2, path, prefix2 = "Report") {
  const s = object(raw2, "schema"), type3 = String(s.Type).toLowerCase();
  requireValue(value !== null && (type3 === "object" ? typeof value === "object" && !Array.isArray(value) : type3 === "array" ? Array.isArray(value) : typeof value === type3), prefix2 + "CarrierType", path);
  if (s.Format === "Int64")
    int64(value, path);
  if (s.Format === "Int32")
    requireValue(Number.isInteger(value) && Number(value) >= -2147483648 && Number(value) <= 2147483647, prefix2 + "CarrierType", path);
  if (Array.isArray(value))
    value.forEach((v, i) => validateReflectionCarrierShape(v, s.Items, path + "/" + i, prefix2));
  else if (type3 === "object") {
    const props = s.Properties ? object(s.Properties, "Properties") : {};
    for (const key2 of s.Required ?? [])
      requireValue(Object.hasOwn(value, key2), prefix2 + "CarrierRequired", path + "/" + key2);
    for (const [key2, child3] of Object.entries(object(value, path))) {
      const childSchema = props[key2] ?? s.AdditionalProperties;
      requireValue(childSchema !== void 0, prefix2 + "CarrierExtensionNotExpressible", path + "/" + key2);
      validateReflectionCarrierShape(child3, childSchema, path + "/" + key2, prefix2);
    }
  }
}

// dist/adapters/native-file-host.js
var NativeFileHostAdapter = class {
  evidence;
  pluginIdentity;
  constructor(host, evidence) {
    this.pluginIdentity = product.plugins[host];
    if (evidence) {
      exact(evidence, ["mode", "pluginIdentity", "connector", "connection", "binding", "capabilities"], [], "host");
      requireValue(evidence.mode === "offline-simulation" && evidence.pluginIdentity === this.pluginIdentity && evidence.connector === product.connector && matchesMcpEndpoint(evidence.connection) && evidence.binding.environment === evidence.connection.environment && evidence.connection.host === host && evidence.binding.host === host, "UntrustedHostEvidence", "host");
      exact(evidence.capabilities, ["fileRead", "fileWrite", "execution", "confirmation", "cancellation"], [], "capabilities");
      requireValue(Object.values(evidence.capabilities).every((value) => typeof value === "boolean"), "InvalidHostCapabilities", "host");
      this.evidence = deepFreeze(structuredClone(evidence));
    }
  }
  capabilities() {
    return {
      pluginIdentity: this.pluginIdentity,
      connector: product.connector,
      authentication: "host-managed",
      liveAdapter: "unsupported",
      namespace: "unavailable",
      connectionSelection: "unavailable",
      hostTools: this.evidence?.capabilities ?? "unavailable",
      execution: this.evidence ? "offline-simulation" : "unsupported"
    };
  }
  requireHandoff(write) {
    const evidence = this.evidence;
    requireValue(evidence, "TrustedHostUnavailable", "host");
    requireValue(evidence.capabilities.fileRead && evidence.capabilities.fileWrite && evidence.capabilities.execution && (!write || evidence.capabilities.confirmation && evidence.capabilities.cancellation), "RequiredHostCapabilityUnavailable", "host");
    return evidence;
  }
};

// dist/adapters/codex.js
var CodexHostAdapter = class extends NativeFileHostAdapter {
  constructor(evidence) {
    super("codex", evidence);
  }
};

// dist/adapters/view-read-json.js
function parseViewReadJson(raw2) {
  const result = JSON.parse(raw2, (key2, value, context2) => {
    if (typeof value === "number" && Number.isInteger(value) && !Number.isSafeInteger(value))
      return int64(context2?.source, key2);
    return value;
  });
  assertJson(result);
  return result;
}

// dist/adapters/uat-view-contract.generated.js
var uat_view_contract_generated_default = { "environment": "uat", "endpoint": "disabled:test-endpoint", "checkedOn": "2026-11-05", "tools": { "appbuilder_list_object_get": { "inputSchemaHash": "65d68a10d007ae91642e66df8f3f9381baa479de0d01161e5b0ac039e500b028", "outputSchemaHash": "b74731e60c46fbc8a2d663d2bc37b11e7dc21610e8ca599d649837d032488a7c", "safeContentHash": "3f8c9d1d5b9e2fd0fe1474cd27af6a832fdab17e77584d6e31259832bd70c1f4" }, "appbuilder_list_metadata_get": { "inputSchemaHash": "2ec658f406a3a30c9234134b326f18e78d571da2879abedb77c52062b9aa4236", "outputSchemaHash": "2171dc250a28b27f6eab190274e6e720c2003079cc866fe0a8d07152b514aac6", "safeContentHash": "1f705e74b9a4e6324fa10a6576c1ddbd5f8789256c919d1c87911ac349b44dba" }, "appbuilder_list_contract": { "inputSchemaHash": "9341cf788da84a66a747bffe9c57b920105b460e0148ccd7f5cf5e4b1cf7b90e", "outputSchemaHash": "22f9e06b58606fabcd0411113875d6494ae24ef5f4d1e5763f1a82e3daab8785", "safeContentHash": "a776260f294a7795461a05083fb4f52215dc4248e7c1526d94a0f998a63c72bc" }, "appbuilder_list_object_write": { "inputSchemaHash": "2d43cef616c75c3ed89bb21587d214098cff8651e264b0196abf7cf75cf81779", "outputSchemaHash": "ac5355f716453c49a71028e762f0088bbd03f0398654606baf72f86d6f19ce67", "safeContentHash": "575350e0faa88f2d760955008b4591d399371cfa31232421898a3e142b23a058" } }, "operationHash": "813b43bd49e84fa290c6b316a8b28f1b1661aa145700109e762528d531246424", "layoutReadSchema": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "layoutWriteSchema": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "fieldReadSchema": { "type": ["object", "null"], "properties": { "FieldID": { "type": "string", "format": "int64" }, "FieldName": { "type": ["string", "null"] }, "FieldType": { "type": ["string", "null"] }, "FieldIndex": { "type": "integer" }, "ListID": { "type": "string", "format": "int64" }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "DisplayName": { "type": ["string", "null"] }, "InternalName": { "type": ["string", "null"] }, "Type": { "type": ["string", "null"] }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsIndex": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Created": { "type": "string", "format": "date-time" }, "Modified": { "type": "string", "format": "date-time" }, "CreatedBy": { "type": ["string", "null"] }, "ModifiedBy": { "type": ["string", "null"] } } } };

// dist/contracts/view-create-source.generated.js
var view_create_source_generated_default = { "operationHash": "bd4bf13ee4039b8a80161845211d2d3bf5973da9f11a28000fb8e7cb91beb9e9", "layoutWriteSchema": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "rules": "input.Definition.Layout must match listId and ObjectId (LayoutID). Form Type must be 1; View Type must not be 1. Update replaces the complete layout including its permissions. Setting a default View retires the previous default. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions.", "sources": [{ "path": "src/Akmii.AIBuilder.Engine/Context/Agents/DataList/Definitions/DataListViewDescriptors.cs", "sha256": "8d41c678768b5257f03e38df696f30d979a85a6b06a7b616a17f99b3383af939" }, { "path": "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/DataListLayoutConfigureTool.cs", "sha256": "1a84cd3f05890fb921569c1d2e85de4b7f404e265aea48ea9ee637ffe73357c5" }, { "path": "src/Akmii.AIBuilder.Engine/Context/Agents/DataList/Definitions/DataListLayoutDefinitionValidator.cs", "sha256": "558e4b7d0df788bf3906746d07f981707006e3ddbceb15a9aa5b8e75433cdcd9" }, { "path": "resources/schemas/datalist/layout/list/schema.json", "sha256": "b0d0712a4c65bddb80fa1a95e56cb0b0b5b946a41328ebd8de29400e9e05ee4a" }], "rulesHash": "4a6ba82c9d31c472ee2f0ee63c17f747d2eaf22f38d5924b066d46a676a5bcb4" };

// dist/adapters/uat-list-view.js
var UAT_VIEW_CONTRACT = deepFreeze(uat_view_contract_generated_default);
var UAT_VIEW_CREATE_CONTRACT = deepFreeze(view_create_source_generated_default);
var json = (value) => {
  assertJson(value);
  return value;
};
var equal = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
function schemaTypes(value, schema, path) {
  const s = object(schema, path + ".schema");
  const types2 = Array.isArray(s.type) ? s.type : [s.type];
  const actual = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  requireValue(types2.includes(actual) || actual === "number" && types2.includes("integer") && Number.isSafeInteger(value), "WireSchemaType", path);
  if (s.format === "int64")
    int64(value, path);
  if (s.enum)
    requireValue(s.enum.includes(value), "WireSchemaEnum", path);
  if (value !== null && typeof value === "object") {
    if (Array.isArray(value))
      for (const [i, child3] of value.entries())
        schemaTypes(child3, s.items, path + "/" + i);
    else
      for (const [key2, child3] of Object.entries(value)) {
        const properties2 = s.properties;
        if (properties2 && Object.hasOwn(properties2, key2))
          schemaTypes(child3, properties2[key2], path + "/" + key2);
      }
  }
}
function parseMcpText(value) {
  try {
    return JSON.parse(value);
  } catch {
    requireValue(false, "InvalidMcpEvidenceJson", "content");
  }
}
function parseMcpBody(response3) {
  requireValue(response3.isError === void 0 || response3.isError === false, "McpIsError", "isError");
  let body;
  if (response3.structuredContent !== void 0)
    body = response3.structuredContent;
  const texts = response3.content?.filter((c) => c.type === "text") ?? [];
  if (body === void 0) {
    requireValue(texts.length === 1 && typeof texts[0]?.text === "string", "InvalidMcpContent", "content");
    body = parseMcpText(texts[0].text);
  } else if (texts.length) {
    requireValue(texts.length === 1 && typeof texts[0]?.text === "string" && equal(parseMcpText(texts[0].text), body), "ConflictingMcpContent", "content");
  }
  return json(body);
}
function decodeUatView(value, target2) {
  const layout = object(value, "Data.Layout");
  json(layout);
  schemaTypes(layout, uat_view_contract_generated_default.layoutReadSchema, "Data.Layout");
  for (const key2 of ["ListID", "LayoutID", "Type", "Title", "LayoutView", "IsDefault", "IsItemPerm"])
    requireValue(Object.hasOwn(layout, key2), "IncompleteView", key2);
  requireValue(int64(layout.ListID) === target2.listId && int64(layout.LayoutID) === target2.objectId, "ViewOwnerMismatch", "ListID/LayoutID");
  int64(target2.applicationId);
  requireValue(nativeLayoutTypes(target2.listType).includes(Number(layout.Type)), "ViewScopeUnsupported", "Type");
  requireValue(typeof layout.Title === "string" && typeof layout.LayoutView === "string" && !Object.hasOwn(layout, "Read"), "ViewCodecUnsupported", "Title/LayoutView/Read");
  const definition = structuredClone(layout);
  definition.LayoutView = json(parseViewReadJson(layout.LayoutView));
  object(definition.LayoutView, "LayoutView");
  if (layout.Ext1 !== void 0 && layout.Ext1 !== null) {
    requireValue(typeof layout.Ext1 === "string", "ViewCodecUnsupported", "Ext1");
    definition.Ext1 = json(parseViewReadJson(layout.Ext1));
    object(definition.Ext1, "Ext1");
  }
  const perms = layout.Perms;
  requireValue(perms === void 0 || perms === null || Array.isArray(perms), "PermissionCodecUnsupported", "Perms");
  const read3 = (Array.isArray(perms) ? perms : []).map((value2, i) => {
    const p = object(value2, "Perms/" + i);
    requireValue(p.Perm === 1 && [1, 2, 3].includes(Number(p.PermType)), "PermissionCodecUnsupported", "Perms/" + i);
    return { ID: int64(p.PermObjID), Type: p.PermType };
  });
  requireValue(new Set(read3.map((p) => p.Type + ":" + p.ID)).size === read3.length, "DuplicatePermissionSubject", "Perms");
  requireValue(layout.IsItemPerm === true || read3.length === 0, "PermissionCodecUnsupported", "IsItemPerm");
  delete definition.Perms;
  definition.Read = read3;
  if (Array.isArray(layout.LayoutInResources)) {
    const ids = layout.LayoutInResources.map((r) => int64(object(r, "LayoutInResources").ID));
    requireValue(new Set(ids).size === ids.length, "DuplicateResourceId", "LayoutInResources");
  }
  return deepFreeze({ target: structuredClone(target2), wire: structuredClone(layout), definition });
}
function encodeUatView(decoded, definition, path = "/LayoutView/filter", layoutViewText) {
  requireValue(path.startsWith("/LayoutView/"), "CodecChangeOutsideFilter", "path");
  return encodeUatViewPart(decoded, definition, path, layoutViewText);
}
function encodeUatViewColumns(decoded, definition) {
  return encodeUatViewPart(decoded, definition, "/LayoutView/layout");
}
function validateGalleryFieldDescriptors(ext2, previousExt) {
  const settings = object(ext2 ?? {}, "Ext1");
  const previous = object(previousExt ?? {}, "Ext1");
  for (const key2 of ["TitleField", "CoverField"]) {
    const value = settings[key2];
    if (value == null || equal(value, previous[key2] ?? null))
      continue;
    const path = "Ext1." + key2;
    const descriptor = object(value, path);
    text(descriptor.DisplayName, path + ".DisplayName");
    text(descriptor.FieldName, path + ".FieldName");
    int64(descriptor.FieldID, path + ".FieldID");
  }
}
function encodeUatViewLayoutUpdate(decoded, definition) {
  const original = decodeUatView(decoded.wire, decoded.target);
  requireValue(equal(decoded.definition, original.definition), "BaselineCodecMismatch", "definition");
  const next = structuredClone(definition), prior = structuredClone(original.definition);
  const keys2 = ["LayoutView", "Ext1", "Title", "IsDefault"];
  for (const key2 of keys2) {
    delete next[key2];
    delete prior[key2];
  }
  requireValue(equal(next, prior), "CodecChangeOutsideLayoutSettings", "definition");
  if (definition.Type === 999)
    validateGalleryFieldDescriptors(definition.Ext1, original.definition.Ext1);
  const wire = structuredClone(original.wire);
  for (const key2 of keys2)
    if (!equal(definition[key2] ?? null, original.definition[key2] ?? null)) {
      requireValue(definition[key2] !== void 0, "IncompleteView", key2);
      if ((key2 === "LayoutView" || key2 === "Ext1") && typeof wire[key2] === "string")
        assertJson(JSON.parse(wire[key2]));
      wire[key2] = key2 === "LayoutView" || key2 === "Ext1" ? canonicalJson(definition[key2]) : definition[key2];
    }
  schemaTypes(wire, uat_view_contract_generated_default.layoutWriteSchema, "input.Definition.Layout");
  requireValue(equal(decodeUatView(wire, decoded.target).definition, definition), "LayoutUpdateCodecMismatch", "definition");
  return wire;
}
function encodeUatViewPart(decoded, definition, path, layoutViewText) {
  const original = decodeUatView(decoded.wire, decoded.target);
  requireValue(equal(decoded.definition, original.definition), "BaselineCodecMismatch", "definition");
  const restored = resolveJsonProperty(definition, path), prior = resolveJsonProperty(original.definition, path);
  delete restored.parent[restored.property];
  delete prior.parent[prior.property];
  requireValue(equal(restored.root, prior.root), path !== "/LayoutView/layout" ? "CodecChangeOutsideFilter" : "CodecChangeOutsideColumns", "definition");
  const wire = structuredClone(decoded.wire);
  if (layoutViewText !== void 0 || !equal(definition.LayoutView, original.definition.LayoutView))
    assertJson(JSON.parse(wire.LayoutView));
  if (layoutViewText !== void 0) {
    requireValue(equal(JSON.parse(layoutViewText), definition.LayoutView), "CodecCandidateMismatch", "LayoutView");
    wire.LayoutView = layoutViewText;
  } else if (!equal(definition.LayoutView, original.definition.LayoutView))
    wire.LayoutView = canonicalJson(definition.LayoutView);
  schemaTypes(wire, uat_view_contract_generated_default.layoutWriteSchema, "input.Definition.Layout");
  return wire;
}
function encodeUatViewCreate(definition, target2, isDefault = false) {
  const dto3 = exact(definition, ["LayoutID", "Type", "Title", "LayoutView", "Ext1", "IsDefault", "IsItemPerm", "Read"], [], "create.definition");
  requireValue(int64(dto3.LayoutID) === target2.objectId && nativeLayoutTypes(target2.listType).includes(Number(dto3.Type)) && dto3.IsDefault === isDefault, "ViewScopeUnsupported", "Create");
  text(dto3.Title, "Title");
  object(dto3.LayoutView, "LayoutView");
  text(object(dto3.Ext1, "Ext1").Url, "Url");
  if (dto3.Type === 999)
    validateGalleryFieldDescriptors(dto3.Ext1);
  requireValue(Array.isArray(dto3.Read) && typeof dto3.IsItemPerm === "boolean" && (dto3.IsItemPerm || dto3.Read.length === 0), "PermissionCodecUnsupported", "Read");
  const perms = dto3.Read.map((p) => {
    const principal = exact(p, ["ID", "Type"], [], "Read");
    int64(principal.ID);
    requireValue([1, 2, 3].includes(Number(principal.Type)) && Number.isInteger(principal.Type), "PermissionCodecUnsupported", "Read.Type");
    return { Perm: 1, PermType: principal.Type, PermObjID: principal.ID };
  });
  requireValue(new Set(perms.map((p) => p.PermType + ":" + p.PermObjID)).size === perms.length, "DuplicatePermissionSubject", "Read");
  const { Read, ...rest } = definition;
  const wire = { ...rest, ListID: target2.listId, LayoutView: canonicalJson(definition.LayoutView), Ext1: canonicalJson(definition.Ext1), Perms: perms };
  schemaTypes(wire, view_create_source_generated_default.layoutWriteSchema, "input.Definition.Layout");
  const { ListID, ...roundTrip } = decodeUatView(wire, target2).definition;
  requireValue(equal(roundTrip, definition), "CreateCodecMismatch", "definition");
  return json(wire);
}

// dist/adapters/mcp-permission-denial.js
function denialCode(value) {
  return value === 403 || typeof value === "string" && ["403", "forbidden", "permissiondenied", "accessdenied", "nopermission", "无权限", "没有权限", "权限不足"].includes(value.trim().toLowerCase().replace(/[.。]$/, "").replace(/[_ -]/g, ""));
}
function isMcpPermissionDenied(response3) {
  try {
    const body = object(parseMcpBody({ ...response3, isError: false }), "response");
    const statuses = [body.Status, body.status];
    if (body.Data === true || body.Success === true || body.success === true || statuses.some((value) => [0, "0", 200, "200", "Succeeded", "Published", "Deployed", "Applied", "Unknown"].some((status) => status === value)))
      return false;
    const error2 = body.Error ?? body.error;
    const nested = error2 && typeof error2 === "object" && !Array.isArray(error2) ? object(error2, "error") : {};
    return [...statuses, body.Code, body.code, body.Message, body.message, error2, nested.Code, nested.code, nested.Message, nested.message].some(denialCode);
  } catch {
    const texts = response3.content?.filter((part) => part.type === "text");
    return response3.isError === true && response3.structuredContent === void 0 && texts?.length === 1 && denialCode(texts[0]?.text);
  }
}

// dist/contracts/uat-view-read-extension.generated.js
var uat_view_read_extension_generated_default = { "formatVersion": "uat-view-read-extension-1.0", "environment": "uat", "endpoint": "disabled:test-endpoint", "origin": { "baselinePath": "docs/plugins/shared-builder/Mcp-contract-baseline.uat.json", "baselineSha256": "ab3cc4b72c9604547f6836f6046b7531d5c86bbdaa5d122d1b05fb841a61054c", "registrationInputPath": "clients/shared-builder-plugin/config/registration-audit-inputs.json", "registrationInputSha256": "7c05d9d620164149a727bc7bfcea169d744f3a054360d58fe504a143c7acf42b", "historicalRawAuditAvailable": false, "scope": "Frozen registered read metadata; status semantics require the actual host policy." }, "tools": { "appbuilder_list_objects_list": { "inputSchemaHash": "2ec658f406a3a30c9234134b326f18e78d571da2879abedb77c52062b9aa4236", "outputSchemaHash": "2ba01c471cddcd04b1952877926ab1071bae191aa7c27102d0b04ad8b393cc6b", "safeContentHash": "27465adf592cc442e9668ba1ac0537982cae332cc383eccfde5ebf6a61f19fee" } } };

// dist/adapters/uat-view-read-extension.js
var UAT_VIEW_READ_EXTENSION = deepFreeze(uat_view_read_extension_generated_default);

// dist/adapters/uat-metadata-read-v2.js
var UAT_METADATA_READ_VERSION = "2.0";
var systemNames = { "-1": "ListDataID", "-2": "CreatedBy", "-3": "ModifiedBy", "-4": "Created", "-5": "Modified" };
function viewCreateFields(metadata2) {
  const system = metadata2.systemFields.flatMap(({ fieldId, fieldName }) => {
    const definition = metadata2.definitions.find(({ Definition }) => Definition.FieldID === fieldId).Definition;
    const field = metadata2.updateFields.find((value) => value.fieldName === fieldName);
    return typeof definition.DisplayName === "string" && definition.DisplayName.length > 0 ? [{ ...field, fieldId, displayName: definition.DisplayName }] : [];
  });
  return [...metadata2.listFields, ...system];
}
function decodeUatMetadataReadV2(value, expected) {
  const decoded = decodeMetadata(value, { ...expected, listType: 1 });
  return deepFreeze({ ...decoded, version: UAT_METADATA_READ_VERSION, owner: { ...decoded.owner, listType: 1 } });
}
function decodeUatLayoutMetadataRead(value, expected) {
  requireValue(expected.listType === 1 || expected.listType === 16, "MetadataOwnerMismatch", "listType");
  return deepFreeze({ ...decodeMetadata(value, expected), version: "layout-1.0" });
}
function decodeMetadata(value, expected) {
  assertJson(value);
  const data3 = object(value, "Data"), applicationId = int64(expected.applicationId), listId = int64(expected.listId);
  requireValue(data3.ListSetId === applicationId && data3.ListId === listId && data3.Type === expected.listType, "MetadataOwnerMismatch", "Data");
  requireValue(Number.isSafeInteger(data3.AppId) && Number(data3.AppId) > 0, "InvalidMetadataAppId", "AppId");
  requireValue(typeof data3.ReadOnly === "boolean" && Array.isArray(data3.Fields), "IncompleteMetadata", "ReadOnly/Fields");
  const listFields = [], updateFields = [], systemFields = [];
  const ids = /* @__PURE__ */ new Set(), names = /* @__PURE__ */ new Set();
  for (const [index, raw2] of data3.Fields.entries()) {
    const wrapper = object(raw2, "Fields/" + index), f = object(wrapper.Definition, "Fields/" + index + "/Definition");
    requireValue(typeof wrapper.ReadOnly === "boolean" && typeof f.IsSystem === "boolean", "IncompleteField", "ReadOnly/IsSystem");
    const id2 = text(f.FieldID, "FieldID"), name = text(f.FieldName, "FieldName"), type3 = text(f.Type, "Type");
    requireValue(!ids.has(id2) && !names.has(name), "DuplicateField", "Fields");
    ids.add(id2);
    names.add(name);
    let rules = null;
    if (f.Rules !== void 0 && f.Rules !== null) {
      requireValue(typeof f.Rules === "string", "FieldCodecUnsupported", "Rules");
      rules = parseViewReadJson(f.Rules);
      assertJson(rules);
    }
    const field = { fieldName: name, type: type3, rules };
    updateFields.push(field);
    if (id2.startsWith("-")) {
      requireValue(Object.hasOwn(systemNames, id2) && systemNames[id2] === name && f.ListID === "0" && wrapper.ReadOnly === true && f.IsSystem === true, "UnsupportedSystemFieldBinding", "Fields/" + index);
      systemFields.push({ fieldId: id2, fieldName: name, contextualOwnerId: listId });
    } else {
      requireValue(f.ListID === listId, "FieldOwnerMismatch", "ListID");
      listFields.push({ ...field, fieldId: int64(id2), displayName: text(f.DisplayName, "DisplayName") });
    }
  }
  return {
    owner: { applicationId, listSetId: applicationId, listId, listType: expected.listType, scope: "Application" },
    metadataAppId: Number(data3.AppId),
    readOnly: data3.ReadOnly,
    listFields,
    updateFields,
    systemFields,
    definitions: structuredClone(data3.Fields),
    wire: structuredClone(value)
  };
}

// dist/adapters/uat-fields.js
function decodeFieldsReads(metadata2, fields, target2) {
  const m = exact(parseMcpBody(metadata2), ["Status", "Data"], ["Message", "TotalCount"], "metadata");
  const f = exact(parseMcpBody(fields), ["Status", "Data"], ["Message", "TotalCount"], "fields");
  requireValue(m.Status === 0 && f.Status === 0 && Array.isArray(f.Data), "FieldsReadUnavailable", "Status/Data");
  const decoded = decodeUatMetadataReadV2(m.Data, target2);
  requireValue(!decoded.readOnly, "ReadOnlyFields", "metadata");
  const definitions = decoded.definitions.map((w) => w.Definition);
  assertJson(definitions);
  assertJson(f.Data);
  requireValue(canonicalJson(definitions) === canonicalJson(f.Data), "FieldsMetadataMismatch", "Fields");
  assertJson(f.Data);
  return deepFreeze({ definitions: structuredClone(f.Data) });
}
function decodeFieldLookupSources(responses) {
  requireValue(Array.isArray(responses), "InvalidLookupSourceReads", "lookupSources");
  const ids = /* @__PURE__ */ new Set();
  return responses.map((response3) => {
    const envelope = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], "lookupSource");
    requireValue(envelope.Status === 0, "LookupSourceReadUnavailable", "lookupSource.Status");
    const data3 = object(envelope.Data, "lookupSource.Data");
    const ListId = int64(data3.ListId, "ListId"), ListSetId = int64(data3.ListSetId, "ListSetId");
    requireValue(!ids.has(ListId), "DuplicateLookupSourceRead", "lookupSource.ListId");
    ids.add(ListId);
    requireValue(data3.Type === 1 || data3.Type === 16, "UnsupportedLookupSourceReadType", "lookupSource.Type");
    const checked = decodeUatLayoutMetadataRead(data3, { applicationId: ListSetId, listId: ListId, listType: data3.Type });
    return {
      AppId: checked.metadataAppId,
      ListId,
      ListSetId,
      Fields: checked.definitions.map(({ Definition }) => ({ FieldName: text(Definition.FieldName, "FieldName"), InternalName: text(Definition.InternalName, "InternalName") }))
    };
  });
}
function encodeFields(fields, target2) {
  int64(target2.applicationId, "applicationId");
  int64(target2.listId, "listId");
  int64(target2.objectId, "objectId");
  requireValue((target2.listType === 1 || target2.listType === 16) && target2.objectId === target2.listId, "FieldsOwnerMismatch", "target");
  requireValue(Array.isArray(fields) && fields.length > 0, "EmptyFieldUpserts", "Fields.Upserts");
  const ids = /* @__PURE__ */ new Set(), names = /* @__PURE__ */ new Set(), internalNames = /* @__PURE__ */ new Set(), indexes = /* @__PURE__ */ new Set();
  for (const field of fields) {
    int64(field.FieldID, "FieldID");
    text(field.FieldName, "FieldName");
    text(field.InternalName, "InternalName");
    requireValue(field.IsSystem === false && typeof field.IsUnique === "boolean" && Number.isInteger(field.Status) && Number.isSafeInteger(field.FieldIndex) && field.FieldIndex > 0 && typeof field.FieldType === "string" && field.FieldType.length > 0 && typeof field.Type === "string" && field.Type.length > 0, "InvalidFieldUpsert", "Fields.Upserts");
    assertJson(field.Rules);
    if (field.DefaultValue !== void 0)
      assertJson(field.DefaultValue);
    const indexKey = field.FieldType + ":" + field.FieldIndex;
    requireValue(!ids.has(field.FieldID) && !names.has(field.FieldName) && !internalNames.has(field.InternalName) && !indexes.has(indexKey), "DuplicateFieldUpsertIdentity", "Fields.Upserts");
    ids.add(field.FieldID);
    names.add(field.FieldName);
    internalNames.add(field.InternalName);
    indexes.add(indexKey);
  }
  return { applicationId: target2.applicationId, listId: target2.listId, input: { Mode: "Create", Fields: { Upserts: fields.map((f) => ({
    Type: f.Type,
    DisplayName: f.DisplayName,
    FieldID: f.FieldID,
    FieldName: f.FieldName,
    FieldType: f.FieldType,
    FieldIndex: f.FieldIndex,
    InternalName: f.InternalName,
    IsSystem: false,
    IsUnique: f.IsUnique,
    Status: f.Status,
    ListID: target2.listId,
    DefaultValue: f.DefaultValue ?? null,
    Rules: JSON.stringify(f.Rules)
  })) } } };
}

// dist/contracts/native-form.generated.js
var native_form_generated_default = { "version": "codex-native-form-v1", "adapterBinding": "codex-native-form-display-v1", "endpoint": "disabled:test-endpoint", "sourceRevision": "e6ada5fe2353f08fa01ce4c1f2ed96a70402c03f", "sources": { "resources/samples/datalist/form/default.json": "1e85378b44a1fd4296662ea089ef2d5320776022e4a03f7005fe50e8a150e47b", "resources/schemas/datalist/form/schema.json": "2750f5f357aa96fbb9ddd40472a479f2d07cf847e4b5c6fb47cb774222e6249c", "resources/samples/dashboard/layout/section-template-1-column-w-grid.json": "1e2d3a8482da4279fa7fe407c136914b93c179a8ac513ba81c55e06a5ada757d", "resources/samples/control/input/default.json": "e292308680ccdc0549a90656e9ca2f687435ece22c000051f515eb3843e0a80f", "resources/samples/control/input_number/default.json": "119e9e9ad8bb20d09a5e27454cd309565ea1f9f853a4a5f5ddba18d8369c0311", "resources/schemas/control/input/schema.json": "8a9f4cb03bff47d51cb9bf596b780a72b17b75dc740934e5aadd6c3634ba3a4e", "resources/schemas/control/input_number/schema.json": "b86d6f3003cddf1f58069a4ce71ccaa6fe38f8397d899d40a27e9bb145ea9df5", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/Form/DataListFormSupport.cs": "2bbe1269263a32e0c9696ab5018488da8b7f00236b3490cbd36cdf84e6a8bdaa", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/Form/DataListFormInitTool.cs": "5dbb1b7a6a911a4cf6d71e14035720c32032470546fe496c1e7d68625f5ef266", "src/Akmii.AIBuilder.Engine/Context/Agents/DataList/Definitions/DataListFormBindings.cs": "47b9156dbbda54f9fb7f93273df5da9d209300db8258f14c67cace44e4f4d6f5" }, "tools": { "appbuilder_list_object_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_write", "description": 'Creates, updates or explicitly deletes child objects. Data Lists and Document Libraries use their supported kinds; bound Portal user lists support only View/Form. Reports are read-only on this surface. Call appbuilder_list_contract for the target kind/mode first. Update replaces the complete target object: read it first and preserve unedited properties. Other objects remain unchanged except that setting a default View retires the previous default. WorkflowBundle commits Workflow, Mapping and the complete Triggers array atomically; omitted prior triggers are removed. Publishing is separate. DeleteIds explicitly selects objects; deleting a WorkflowBundle also removes its workflow and triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_write(args: { applicationId: string; input: { Definition?: { Layout?: { Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; IsDefault?: boolean; IsItemPerm?: boolean; LayoutID?: string; LayoutInResources?: Array<{ ID?: string; RefId?: string; Resource?: string | null; }> | null; LayoutView?: string | null; ListID?: string; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; Title?: string | null; Type?: number; } | null; Notification?: { CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; } | null; PublicForm?: { Code?: string | null; Desc?: string | null; Ext?: string | null; ID?: string; ListID?: string; Name?: string | null; RefId?: string; Resource?: string | null; Status?: number; Type?: number; } | null; WorkflowBundle?: { Mapping?: { DefKey?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldName?: string | null; ID?: string; ListID?: string; Method?: number; Setting?: string | null; Title?: string | null; } | null; Triggers?: Array<{ CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; }> | null; Workflow?: { AppID?: number; Category?: string | null; DefResource?: string | null; DefResourceID?: string; Deployed?: boolean; DeployedDefID?: string; Description?: string | null; Ext?: string | null; IsItemPerm?: boolean; Key?: string | null; ListID?: string; Name?: string | null; NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; ProcModelID?: string; Settings?: string | null; Status?: number; WorkflowType?: number; } | null; } | null; } | null; DeleteIds?: Array<string> | null; Mode: "Create" | "Update" | "Delete"; ObjectId?: string | null; }; kind: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };\n```', "declarationHash": "45bc5969754df0a3d9c4fedac111d3a69e0d8db0ff8878757c7c3d622ec2bbf5" }, "appbuilder_list_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_write", "description": 'Creates or updates a Data List or Document Library. Call appbuilder_list_contract with target List first. Supply a generated listId on Create. Update merges non-null metadata properties into the current server definition; optional field changes commit atomically. Type is immutable. Unmentioned fields and child objects are retained. Read with lists_get/lists_fields_get before updating. Whole-list deletion uses appbuilder_component_delete.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_write(args: { applicationId: string; input: {\n  // Optional field changes committed atomically with metadata. Create permits additions only. Upserts are complete field definitions; omitted fields are retained.\n  Fields?: { Deletes?: Array<string> | null; Upserts?: Array<{\n  Category?: number;\n  DefaultValue?: string | null;\n  // Unique user-facing field name within the list.\n  DisplayName?: string | null;\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  // ID generated using the Snowflake algorithm.\n  FieldID?: string;\n  // Storage-type-specific index used with FieldType to form FieldName, such as Text1.\n  FieldIndex?: number;\n  // Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.\n  FieldName?: string | null;\n  // Storage type: Bigint, Text, Bit, Decimal, or Datetime.\n  FieldType?: string | null;\n  // Unique field identifier within the list, used by APIs, queries, and mappings.\n  InternalName?: string | null;\n  IsSort?: boolean;\n  IsSystem?: boolean;\n  IsUnique?: boolean;\n  ListID?: string;\n  Rules?: string | null;\n  Status?: number;\n  // Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.\n  Type?: string | null;\n}> | null; } | null;\n  // Metadata patch. Null properties preserve existing values. Status, flags, extensions and permissions are retained on Update.\n  Metadata?: {\n  // Omit or null to retain; empty string clears the description.\n  Description?: string | null;\n  HasComment?: boolean | null;\n  IconUrl?: string | null;\n  IsItemPerm?: boolean | null;\n  IsVerRecord?: boolean | null;\n  // Complete LayoutView JSON string. Omit or null to retain. This property is replaced, not deep merged.\n  LayoutView?: string | null;\n  // Required on Create. Omit or null on Update to retain the current title.\n  Title?: string | null;\n  // Create only: 1 = Data List, 16 = Document Library. Default 1; immutable on Update.\n  Type?: number | null;\n} | null;\n  Mode: "Create" | "Update";\n}; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };\n```', "declarationHash": "24080fe2b0d532d13f7e5d2f3567de5f93506c3f983868aeea29528d69963ee7" }, "appbuilder_list_metadata_get": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_metadata_get", "description": 'Reads Builder metadata, complete field definitions and child object summaries; verifies the list belongs to applicationId. ReadOnly describes definition mutability, not the user\'s effective permission. Does not load child definition bodies.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_metadata_get(args: { applicationId: string; listId: string; }): Promise<CallToolResult<{ Data?: {\n  AppId?: number;\n  Fields?: Array<{ Definition?: { Category?: number; Created?: string; CreatedBy?: string | null; DefaultValue?: string | null; DisplayName?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldID?: string; FieldIndex?: number; FieldName?: string | null; FieldType?: string | null; InternalName?: string | null; IsIndex?: boolean; IsSort?: boolean; IsSystem?: boolean; IsUnique?: boolean; ListID?: string; Modified?: string; ModifiedBy?: string | null; Rules?: string | null; Status?: number; Type?: string | null; } | null; ReadOnly?: boolean; }> | null;\n  IsVerRecord?: boolean;\n  LayoutView?: string | null;\n  ListId?: string | null;\n  ListSetId?: string | null;\n  ObjectIndex?: { Items?: Array<{ IsDefault?: boolean; Kind?: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; MappingID?: string | null; ObjectID?: string; Title?: string | null; Type?: number; Url?: string | null; WorkflowID?: string | null; WorkflowKey?: string | null; }> | null; } | null;\n  // Definition mutability, matching Builder HostService; not a substitute for user permission checks.\n  ReadOnly?: boolean;\n  Title?: string | null;\n  Type?: number;\n  TypeName?: string | null;\n} | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```', "declarationHash": "64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe" } }, "formOperation": { "ToolName": "appbuilder_list_object_write", "Target": "Form", "Mode": "Create", "DefinitionMember": "Layout", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "kind": { "type": "string", "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"] }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] }, "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "type": ["object", "null"], "properties": { "Layout": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "Notification": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } }, "WorkflowBundle": { "type": ["object", "null"], "properties": { "Workflow": { "type": ["object", "null"], "properties": { "Category": { "type": ["string", "null"] }, "Name": { "type": ["string", "null"] }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "AppID": { "type": "integer" }, "ListID": { "type": "string", "format": "int64" }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "DefResourceID": { "type": "string", "format": "int64" }, "DefResource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "DeployedDefID": { "type": "string", "format": "int64" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" }, "Settings": { "type": ["string", "null"] }, "Deployed": { "type": "boolean" }, "NoRule": { "type": ["object", "null"], "properties": { "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" }, "CustomLength": { "type": "integer" }, "AutoIncrement": { "type": "integer" } } }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } } } }, "Mapping": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "ListID": { "type": "string", "format": "int64" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "DefKey": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } }, "Triggers": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } } } } }, "PublicForm": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Name": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Code": { "type": ["string", "null"] }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "type": ["array", "null"], "items": { "type": "string" } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "kind", "input"] }, "Rules": "input.Definition.Layout must match listId and ObjectId (LayoutID). Form Type must be 1; View Type must not be 1. Update replaces the complete layout including its permissions. Setting a default View retires the previous default. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "listOperation": { "ToolName": "appbuilder_list_write", "Target": "List", "Mode": "Update", "DefinitionMember": "Metadata", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update"] }, "Metadata": { "description": "Metadata patch. Null properties preserve existing values. Status, flags, extensions and permissions are retained on Update.", "type": ["object", "null"], "properties": { "Title": { "description": "Required on Create. Omit or null on Update to retain the current title.", "type": ["string", "null"] }, "Description": { "description": "Omit or null to retain; empty string clears the description.", "type": ["string", "null"] }, "Type": { "description": "Create only: 1 = Data List, 16 = Document Library. Default 1; immutable on Update.", "type": ["integer", "null"] }, "IsVerRecord": { "type": ["boolean", "null"] }, "HasComment": { "type": ["boolean", "null"] }, "IsItemPerm": { "type": ["boolean", "null"] }, "LayoutView": { "description": "Complete LayoutView JSON string. Omit or null to retain. This property is replaced, not deep merged.", "type": ["string", "null"] }, "IconUrl": { "type": ["string", "null"] } }, "additionalProperties": false }, "Fields": { "description": "Optional field changes committed atomically with metadata. Create permits additions only. Upserts are complete field definitions; omitted fields are retained.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Metadata is required. Create requires Title; Type defaults to 1 (16 for Document Library). Update: null/omitted properties retain current values; empty Description/IconUrl clears. LayoutView is a complete JSON object string, replaced as a unit. Type is immutable. Status, flags, extensions and permissions are preserved. Optional Fields commit atomically; Create only adds. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "resourceCarrier": { "provenance": "Yeeflow data-list-generator custom Form export shape; native LayoutInResources contract", "LayoutView": null, "Ext2": '{"src":true}', "ID": "LayoutID", "RefId": "LayoutID", "Resource": "JSON string", "sourcePath": "skills/yeeflow-data-list-generator/SKILL.md", "sourceSha256": "24b4b0af63c13587eca6ce1ae1496b14cd15b47c8af08556e39904cd0e41bbaa" }, "bindingPaths": ["add", "edit", "view"], "confirmedFields": { "runId": "t12-fields-e43a398d-a9e7-4477-8e24-bb9e02a15e6d", "actionRef": "5a45e60f-1ffc-4197-b362-90deaf8d1544", "bindingsPath": ".ai-builder/test-runs/shared-builder/t12/20261106-fields/t13-bindings.json", "bindingsSha256": "dcc9f757aa44b42205999d8c685eef06e4ac15434fff05d6158040385a0a6d1a", "identities": [{ "fieldId": "2118594465856741376", "fieldName": "Text10", "internalName": "T12UATText" }, { "fieldId": "2118594465856741377", "fieldName": "Decimal1", "internalName": "T12UATAmount" }] } };

// dist/adapters/uat-form.js
var asJson = (value) => {
  assertJson(value);
  return value;
};
var same = (a, b) => canonicalJson(asJson(a)) === canonicalJson(asJson(b));
function encodeForm(definition, target2) {
  int64(target2.applicationId, "applicationId");
  int64(target2.listId, "listId");
  int64(target2.objectId, "objectId");
  requireValue((target2.listType === 1 || target2.listType === 16) && definition.LayoutID === target2.objectId && definition.Type === 1 && definition.IsDefault === false, "FormOwnerMismatch", "target/definition");
  requireValue(definition.Ext2 != null && object(definition.Ext2, "Ext2").src === true, "UnsupportedFormCarrier", "Ext2/src");
  return { applicationId: target2.applicationId, listId: target2.listId, kind: "Form", input: {
    Mode: "Create",
    ObjectId: target2.objectId,
    Definition: { Layout: {
      ListID: target2.listId,
      LayoutID: target2.objectId,
      Type: 1,
      Title: definition.Title,
      LayoutView: null,
      Ext2: JSON.stringify(definition.Ext2),
      IsDefault: false,
      IsItemPerm: false,
      LayoutInResources: [{ ID: target2.objectId, RefId: target2.objectId, Resource: JSON.stringify(definition.LayoutView) }]
    } }
  } };
}
function encodeFormDisplay(definition, target2) {
  int64(target2.applicationId, "applicationId");
  int64(target2.listId, "listId");
  requireValue((target2.listType === 1 || target2.listType === 16) && target2.objectId === target2.listId && definition.ListID === target2.listId && definition.Type === target2.listType, "FormDisplayOwnerMismatch", "target/definition");
  object(definition.LayoutView, "LayoutView");
  return { applicationId: target2.applicationId, listId: target2.listId, input: { Mode: "Update", Metadata: { LayoutView: JSON.stringify(definition.LayoutView) } } };
}
function decodeFormUpdateLayout(value, target2) {
  const wire = object(value, "Layout");
  asJson(wire);
  const args = { applicationId: target2.applicationId, listId: target2.listId, kind: "Form", input: { Mode: "Update", ObjectId: target2.objectId, Definition: { Layout: wire } } };
  validateFormWire(args, native_form_generated_default.formOperation.InputSchema);
  requireValue((target2.listType === 1 || target2.listType === 16) && wire.ListID === target2.listId && wire.LayoutID === target2.objectId && wire.Type === 1, "FormOwnerMismatch", "Layout");
  requireValue(typeof wire.Title === "string" && wire.IsDefault === false && typeof wire.IsItemPerm === "boolean" && typeof wire.Ext2 === "string" && Array.isArray(wire.LayoutInResources), "IncompleteFormBaseline", "Layout");
  const ext2 = object(JSON.parse(wire.Ext2), "Ext2");
  requireValue(ext2.src === true, "UnsupportedFormCarrier", "Ext2/src");
  const indexes = wire.LayoutInResources.flatMap((v, i) => {
    const r = object(v, "LayoutInResources");
    return r.ID === target2.objectId && r.RefId === target2.objectId ? [i] : [];
  });
  requireValue(indexes.length === 1, "AmbiguousFormResource", "LayoutInResources");
  const resourceIndex = indexes[0], resource = object(wire.LayoutInResources[resourceIndex], "Resource");
  requireValue(typeof resource.Resource === "string", "IncompleteFormBaseline", "Resource");
  const tree = object(JSON.parse(resource.Resource), "Resource");
  asJson(tree);
  const definition = { ...structuredClone(wire), LayoutView: tree, Ext2: ext2 };
  return deepFreeze({ target: structuredClone(target2), wire: structuredClone(wire), definition, resourceIndex });
}
function encodeFormUpdate(decoded, definition) {
  int64(decoded.target.applicationId, "applicationId");
  int64(decoded.target.listId, "listId");
  int64(decoded.target.objectId, "objectId");
  requireValue((decoded.target.listType === 1 || decoded.target.listType === 16) && definition.LayoutID === decoded.target.objectId && definition.Type === 1, "FormOwnerMismatch", "target/definition");
  const original = decodeFormUpdateLayout(decoded.wire, decoded.target);
  requireValue(same(original.definition, decoded.definition) && decoded.resourceIndex === original.resourceIndex, "BaselineCodecMismatch", "Form");
  const restored = { ...structuredClone(definition), Title: original.definition.Title, LayoutView: original.definition.LayoutView };
  requireValue(same(restored, original.definition), "FormCodecChangeOutsideTree", "definition");
  const wire = structuredClone(decoded.wire);
  if (definition.Title !== original.definition.Title) {
    requireValue(typeof definition.Title === "string" && definition.Title.trim().length > 0, "InvalidFormTitle", "Title");
    wire.Title = definition.Title;
  }
  if (!same(definition.LayoutView, original.definition.LayoutView)) {
    const resource = object(wire.LayoutInResources[decoded.resourceIndex], "Resource");
    resource.Resource = canonicalJson(asJson(definition.LayoutView));
    if (typeof wire.LayoutView === "string")
      wire.LayoutView = null;
  }
  const args = {
    applicationId: decoded.target.applicationId,
    listId: decoded.target.listId,
    kind: "Form",
    input: { Mode: "Update", ObjectId: decoded.target.objectId, Definition: { Layout: wire } }
  };
  validateFormWire(args, native_form_generated_default.formOperation.InputSchema);
  return args;
}
function validateFormWire(value, schemaValue, path = "arguments", compatibility) {
  const schema = object(schemaValue, "schema");
  const types2 = Array.isArray(schema.type) ? schema.type : [schema.type];
  const actual = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  requireValue(types2.includes(actual) || actual === "number" && types2.includes("integer") && Number.isSafeInteger(value), "FormWireType", path);
  if (schema.enum)
    requireValue(Array.isArray(schema.enum) && schema.enum.includes(value), "FormWireEnum", path);
  if (schema.format === "int64") {
    const retainedZero = compatibility?.unchangedWorkflowDeploymentZero === true && value === "0" && path === "arguments/input/Definition/WorkflowBundle/Workflow/DeployedDefID";
    if (!retainedZero)
      int64(value, path);
  }
  if (Array.isArray(value))
    for (const [i, child3] of value.entries())
      validateFormWire(child3, schema.items, path + "/" + i, compatibility);
  else if (value && typeof value === "object") {
    const record3 = object(value, path), properties2 = object(schema.properties, "properties");
    for (const key2 of schema.required ?? [])
      requireValue(Object.hasOwn(record3, key2), "FormWireRequired", path + "/" + key2);
    for (const [key2, child3] of Object.entries(record3)) {
      requireValue(Object.hasOwn(properties2, key2), "FormWireUnknownMember", path + "/" + key2);
      validateFormWire(child3, properties2[key2], path + "/" + key2, compatibility);
    }
  }
}

// dist/adapters/notification-rules.js
function decodeNotificationRules(value) {
  const rules = object(JSON.parse(value), "Rules");
  assertJson(rules);
  if (rules.Conditions !== void 0) {
    const conditions = object(rules.Conditions, "Conditions");
    if (typeof conditions.Data === "string" && conditions.Data !== "") {
      const data3 = JSON.parse(conditions.Data);
      requireValue(data3 !== null && typeof data3 === "object", "NotificationConditionDataInvalid", "Conditions.Data");
      assertJson(data3);
      conditions.Data = data3;
    }
  }
  return rules;
}

// dist/adapters/uat-notification.js
function encodeNotification(definition, target2, mode, baselineWire) {
  int64(target2.applicationId, "applicationId");
  int64(target2.listId, "listId");
  int64(target2.objectId, "objectId");
  requireValue((target2.listType === 1 || target2.listType === 16) && definition.ListID === target2.listId && definition.ID === target2.objectId && typeof definition.Title === "string" && definition.Title.trim().length > 0, "NotificationOwnerMismatch", "target/definition");
  requireValue(mode === "Update" || baselineWire === void 0, "NotificationBaselineOperationMismatch", "baseline");
  if (baselineWire)
    decodeNotification(baselineWire, target2);
  const wire = { ...structuredClone(definition) };
  for (const key2 of ["Rules", "Receiver"]) {
    const original = baselineWire?.[key2];
    const decode2 = key2 === "Rules" ? decodeNotificationRules : JSON.parse;
    wire[key2] = typeof original === "string" && JSON.stringify(decode2(original)) === JSON.stringify(definition[key2]) ? original : JSON.stringify(definition[key2]);
  }
  return { applicationId: target2.applicationId, listId: target2.listId, kind: "Notification", input: {
    Mode: mode,
    ObjectId: target2.objectId,
    Definition: { Notification: wire }
  } };
}
function decodeNotification(value, target2) {
  int64(target2.applicationId, "applicationId");
  int64(target2.listId, "listId");
  int64(target2.objectId, "objectId");
  requireValue(target2.listType === 1 || target2.listType === 16, "NotificationOwnerMismatch", "target");
  const raw2 = object(value, "Notification");
  for (const key2 of ["ID", "ListID", "Title", "SendType", "Type", "From", "Subject", "Content", "Rules", "Receiver", "Status"])
    requireValue(Object.hasOwn(raw2, key2), "IncompleteNotificationBaseline", key2);
  requireValue(int64(raw2.ID) === target2.objectId && int64(raw2.ListID) === target2.listId, "NotificationBaselineIdentityMismatch", "ID/ListID");
  requireValue(typeof raw2.Rules === "string" && typeof raw2.Receiver === "string", "IncompleteNotificationBaseline", "Rules/Receiver");
  return { ...structuredClone(raw2), Rules: decodeNotificationRules(raw2.Rules), Receiver: JSON.parse(raw2.Receiver) };
}

// dist/contracts/workflow-native-codec.generated.js
var workflow_native_codec_generated_default = {
  "formatVersion": "T20-NativeCodec-1.0",
  "environment": "uat",
  "workflowType": 2,
  "coverage": "One unassociated Type2, Start-MultiAssignment-End, Request/Task input/text pages. Diagnostic identity is not a save Receipt.",
  "marker": "::brotli::",
  "rootTemplate": {
    "flowPage": [],
    "ProcModelListID": null,
    "ProcModelListSetID": null,
    "iconURL": "",
    "lineType": "rounded",
    "graphposition": {
      "x": 100,
      "y": 400,
      "width": 910,
      "height": 60
    },
    "graphzoom": 1,
    "ext": {},
    "workflowType": 2,
    "graphver": 2,
    "properties": {}
  },
  "nullableDefaults": [
    "Category",
    "Ext",
    "Settings"
  ],
  "evidence": [
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/inputs.safe.json",
      "sha256": "eb5dafbf255c1ed5de9f056aeefeed8985139dc2119832cba14afe783749b9ae"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/native.definition.json",
      "sha256": "8c11004b87dac4dd5525ed75d720d43ccfc4571b667a2a84b2a5538c28bd69df"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/save.request.json",
      "sha256": "e757744fff34ae60b25091f8a264408b7e7caf4d8f3637956b766c72d66b54cb"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/save.response.json",
      "sha256": "6d569afc2d1ccc24f58c1a81431c9ce11ff1d135f1e57093836876b4cf174db4"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/saved-component.response.json",
      "sha256": "b631cb1ed03c754164d0a0a2950d35fd06b14a8b9f8fa97dd3c57459fc9041a5"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/published-component.response.json",
      "sha256": "51117d80dc408c95380b424b7df6cc0dad74bd63d90fe5ea8cb094af0b2909a3"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/name-update.request.json",
      "sha256": "1c45b6ea50ad1ba44491dc09472445a0086520a980ea2bea31aaac72b54241c6"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/updated-component.response.json",
      "sha256": "5b4d2c791fc06191a0faa743fc5100c40d04ad9d9bf96dd5ba7ec197f10f377e"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/name-update-no-publish.request.json",
      "sha256": "56358f47cc8d049f81f633892c96cb6a39b66f84110172f0e78c820d1c927a58"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/name-update-no-publish-component.response.json",
      "sha256": "b867d3307df4a16e703d7e4dbe3f4ad7b30169bdc69ccf6f257a2bca635f9c90"
    },
    {
      "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/verification.safe.json",
      "sha256": "a7b3e3871f2b58121c2b83681c642fcb43fc4507729d5b03ac3bb7cdc4866e10"
    }
  ],
  "fixture": {
    "path": ".ai-builder/test-runs/shared-builder/t20/native-codec-20261109/native-fixture.safe.json",
    "sha256": "c4dbfe091296804fa9d6e2ab509862465d8107c62111637b51e25fb21212839a"
  }
};

// dist/adapters/uat-workflow.js
function validateCarrierShape(value, schemaValue, path) {
  assertJson(value);
  const schema = object(schemaValue, "schema"), type3 = String(schema.Type).toLowerCase();
  requireValue(value === null ? false : type3 === "object" ? typeof value === "object" && !Array.isArray(value) : type3 === "array" ? Array.isArray(value) : typeof value === type3, "WorkflowCarrierType", path);
  if (schema.Format === "Int64")
    requireValue(typeof value === "string" && /^(?:0|-?[1-9]\d*)$/.test(value) && BigInt(value) >= -9223372036854775808n && BigInt(value) <= 9223372036854775807n, "WorkflowCarrierType", path);
  if (schema.Format === "Int32")
    requireValue(Number.isInteger(value) && Number(value) >= -2147483648 && Number(value) <= 2147483647, "WorkflowCarrierType", path);
  if (schema.ContentEncoding === "base64")
    requireValue(typeof value === "string" && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value), "WorkflowCarrierEncoding", path);
  if (type3 === "object") {
    const properties2 = object(schema.Properties, "Properties");
    for (const [key2, child3] of Object.entries(object(value, path))) {
      requireValue(Object.hasOwn(properties2, key2), "WorkflowCarrierExtensionNotExpressible", path + "/" + key2);
      validateCarrierShape(child3, properties2[key2], path + "/" + key2);
    }
  } else if (Array.isArray(value))
    value.forEach((child3, i) => validateCarrierShape(child3, schema.Items, path + "/" + i));
}
function validateWorkflowComponentCarrier(value, schemaValue, workflowType, path = "detail") {
  validateCarrierShape(value, schemaValue, path);
  if (path === "detail") {
    const detail = object(value, path);
    requireValue(detail.WorkflowType === workflowType, "WorkflowCarrierTypeMismatch", "WorkflowType");
    if (detail.ListID !== void 0) {
      if (workflowType === 2)
        requireValue(detail.ListID === "0", "ApprovalWorkflowListIdMustBeZero", "ListID");
      else
        int64(detail.ListID, "ListID");
    }
    if (detail.ProcModelID !== void 0)
      int64(detail.ProcModelID, "ProcModelID");
    if (detail.Key !== void 0)
      requireValue(typeof detail.Key === "string" && /^[a-zA-Z0-9_-]{1,200}$/.test(detail.Key), "WorkflowCarrierKey", "Key");
  }
}
function validateApprovalComponentCarrier(value, schemaValue, path = "detail") {
  validateWorkflowComponentCarrier(value, schemaValue, 2, path);
}
function normalizeApprovalComponentRead(value, schema) {
  assertJson(value);
  const result = structuredClone(value);
  for (const key2 of workflow_native_codec_generated_default.nullableDefaults)
    if (result[key2] === null)
      delete result[key2];
  const integer2 = (record3, key2) => {
    if (typeof record3[key2] !== "string")
      return;
    requireValue(/^(?:0|-?[1-9]\d*)$/.test(record3[key2]), "WorkflowReadInteger", key2);
    const parsed = Number(record3[key2]);
    requireValue(Number.isInteger(parsed) && parsed >= -2147483648 && parsed <= 2147483647, "WorkflowReadInteger", key2);
    record3[key2] = parsed;
  };
  for (const key2 of ["AppID", "Status", "WorkflowType"])
    integer2(result, key2);
  if (result.NoRule !== void 0) {
    const rule2 = object(result.NoRule, "NoRule");
    for (const key2 of ["StartIndex", "CustomLength", "AutoIncrement"])
      integer2(rule2, key2);
  }
  validateApprovalComponentCarrier(result, schema);
  for (const key2 of ["Name", "Key", "ProcModelID", "DefResource", "Deployed"])
    requireValue(Object.hasOwn(result, key2), "IncompleteWorkflowCarrier", key2);
  requireValue(typeof result.Name === "string" && result.Name.length > 0, "WorkflowCarrierNameMissing", "Name");
  return deepFreeze(result);
}
function prepareApprovalComponentRename(baseline, name, schema) {
  requireValue(typeof name === "string" && name.trim().length > 0, "WorkflowCarrierNameMissing", "Name");
  const normalized = normalizeApprovalComponentRead(baseline, schema);
  const detail = { ...structuredClone(normalized), Name: name, Deployed: false };
  validateApprovalComponentCarrier(detail, schema);
  return deepFreeze({
    kind: "ApprovalSaveOnlyRename",
    baseline: structuredClone(baseline),
    detail,
    publicationCommand: "SaveOnly",
    formalIdentity: null,
    nativeSubmit: false
  });
}

// dist/adapters/uat-scheduled-workflow.js
function decodeScheduledWorkflowSettings(raw2) {
  text(raw2, "Settings");
  const value = object(JSON.parse(raw2), "Settings");
  assertJson(value);
  return structuredClone(value);
}
function encodeScheduledWorkflowSettings(settings, original) {
  assertJson(settings);
  if (original !== void 0) {
    const prior = decodeScheduledWorkflowSettings(original);
    if (canonicalJson(prior) === canonicalJson(settings))
      return original;
  }
  return canonicalJson(settings);
}
function validateScheduledComponentCarrier(value, schema) {
  validateWorkflowComponentCarrier(value, schema, 3);
  const detail = object(value, "detail");
  requireValue(typeof detail.Settings === "string", "ScheduledSettingsWireStringRequired", "Settings");
  const settings = object(JSON.parse(detail.Settings), "Settings");
  assertJson(settings);
}
function renameScheduledComponentCarrier(baseline, name, schema) {
  validateScheduledComponentCarrier(baseline, schema);
  text(name, "Name");
  text(baseline.Name, "Name");
  for (const key2 of ["ListID", "ProcModelID", "Key", "DefResource", "WorkflowType", "Settings"])
    requireValue(Object.hasOwn(baseline, key2), "IncompleteScheduledCarrier", key2);
  return { ...structuredClone(baseline), Name: name };
}

// dist/adapters/uat-workflow-bundle.js
function validateWorkflowBundleCarrier(value, target2, mode, schema, baseline) {
  requireValue(["Create", "Update"].includes(mode), "WorkflowBundleCarrierModeUnsupported", "Mode");
  int64(target2.applicationId);
  int64(target2.listId);
  requireValue([1, 16].includes(target2.listType) && target2.applicationId !== target2.listId && target2.workflowId !== target2.objectId, "WorkflowBundleCarrierOutsideScope", "target");
  assertJson(value);
  const args = exact(value, ["applicationId", "listId", "kind", "input"], [], "arguments");
  const input2 = exact(args.input, ["Mode", "ObjectId", "Definition"], [], "input");
  const definition = exact(input2.Definition, ["WorkflowBundle"], [], "Definition");
  const bundle = exact(definition.WorkflowBundle, ["Workflow", "Mapping", "Triggers"], [], "WorkflowBundle");
  const workflow = object(bundle.Workflow, "Workflow"), mapping = object(bundle.Mapping, "Mapping");
  let compatibility;
  if (workflow.DeployedDefID === "0") {
    requireValue(mode === "Update" && workflow.Deployed === false, "WorkflowBundleDeploymentSentinelInvalid", "DeployedDefID");
    requireValue(baseline?.Workflow.Deployed === false && baseline.Workflow.DeployedDefID === "0" && baseline.Workflow.WorkflowType === 1 && baseline.Workflow.ProcModelID === target2.workflowId && baseline.Workflow.ListID === target2.listId && baseline.Workflow.Key === target2.key && baseline.Workflow.AppID === workflow.AppID && baseline.Mapping.ID === target2.objectId && baseline.Mapping.ListID === target2.listId && baseline.Mapping.DefKey.toUpperCase() === target2.key.toUpperCase(), "WorkflowBundleDeploymentBaselineMismatch", "baseline");
    compatibility = { unchangedWorkflowDeploymentZero: true };
  }
  validateFormWire(value, schema, "arguments", compatibility);
  requireValue(args.applicationId === target2.applicationId && args.listId === target2.listId && args.kind === "WorkflowBundle" && input2.Mode === mode && input2.ObjectId === target2.objectId && mapping.ID === target2.objectId && mapping.ListID === target2.listId && workflow.ListID === target2.listId && workflow.ProcModelID === target2.workflowId && workflow.WorkflowType === 1 && workflow.Key === target2.key && typeof mapping.DefKey === "string" && mapping.DefKey.toUpperCase() === target2.key.toUpperCase(), "WorkflowBundleCarrierIdentityMismatch", "Workflow/Mapping");
  requireValue(typeof workflow.DefResource === "string" && workflow.DefResource.length > 0 && typeof mapping.Setting === "string", "WorkflowBundleCarrierIncomplete", "DefResource/Setting");
  requireValue(Array.isArray(bundle.Triggers), "WorkflowBundleCarrierIncomplete", "Triggers");
  const ids = /* @__PURE__ */ new Set([target2.objectId, target2.workflowId]);
  for (const value2 of bundle.Triggers) {
    const trigger = object(value2, "Trigger");
    int64(trigger.ID);
    requireValue(!ids.has(trigger.ID) && trigger.ListID === target2.listId && trigger.CategoryID === target2.objectId && trigger.SendType === 16 && [1, 3, 4].includes(Number(trigger.Type)) && [0, 1].includes(Number(trigger.Status)) && trigger.From === "" && trigger.Subject === "" && trigger.Content === "" && !Object.hasOwn(trigger, "Receiver") && typeof trigger.Rules === "string", "WorkflowBundleCarrierTriggerMismatch", "Trigger");
    ids.add(trigger.ID);
    object(JSON.parse(trigger.Rules), "Rules");
  }
}
function encodeWorkflowTriggerCandidate(trigger, originalRules) {
  assertJson(trigger);
  if (originalRules !== void 0)
    requireValue(canonicalJson(decodeNotificationRules(originalRules)) === canonicalJson(trigger.Rules), "WorkflowTriggerOriginalRulesMismatch", "Rules");
  return deepFreeze({ ...structuredClone(object(trigger, "trigger")), Rules: originalRules ?? JSON.stringify(trigger.Rules) });
}

// dist/adapters/uat-public-form.js
function decodePublicForm(value, target2) {
  requireValue(target2.listType === 1, "PublicFormScopeUnsupported", "target.listType");
  const wire = structuredClone(object(value, "PublicForm"));
  requireValue(wire.ID === target2.objectId && wire.ListID === target2.listId && wire.Type === 0 && typeof wire.Status === "number" && [0, 1, 2].includes(wire.Status) && typeof wire.Name === "string" && wire.Name.length > 0 && typeof wire.Desc === "string" && typeof wire.Resource === "string" && typeof wire.Ext === "string", "IncompletePublicFormBaseline", "PublicForm");
  int64(wire.ID);
  int64(wire.ListID);
  const Resource = object(JSON.parse(wire.Resource), "Resource"), Ext = object(JSON.parse(wire.Ext), "Ext");
  requireValue(Array.isArray(Resource.children), "IncompletePublicFormResource", "Resource");
  return { wire, definition: { ...wire, ID: target2.objectId, ListID: target2.listId, Type: 0, Status: wire.Status, Name: wire.Name, Desc: wire.Desc, Resource, Ext } };
}
function encodePublicForm(definition, target2, operation4, baseline) {
  int64(target2.applicationId, "applicationId");
  int64(target2.listId, "listId");
  int64(target2.objectId, "objectId");
  requireValue(target2.listType === 1 && definition.RefId === target2.listId, "PublicFormScopeOrReferenceMismatch", "target/RefId");
  requireValue(definition.ID === target2.objectId && definition.ListID === target2.listId && definition.Type === 0 && [0, 1, 2].includes(definition.Status), "PublicFormIdentityOrStatusMismatch", "PublicForm");
  requireValue(operation4 === "Create" ? !baseline : !!baseline && baseline.definition.ID === target2.objectId && baseline.definition.ListID === target2.listId, "MissingPublicFormBaseline", "baseline");
  const wire = { ...baseline?.wire ?? {}, ...structuredClone(definition) };
  for (const key2 of ["Resource", "Ext"])
    wire[key2] = baseline && canonicalJson(definition[key2]) === canonicalJson(baseline.definition[key2]) ? baseline.wire[key2] : JSON.stringify(definition[key2]);
  return { applicationId: target2.applicationId, listId: target2.listId, kind: "PublicForm", input: { Mode: operation4, ObjectId: target2.objectId, Definition: { PublicForm: wire } } };
}

// dist/adapters/uat-basic-list.js
function encodeBasicList(definition, target2) {
  int64(target2.applicationId, "applicationId");
  int64(target2.listId, "listId");
  int64(target2.objectId, "objectId");
  requireValue(target2.listType === 1 && target2.objectId === target2.listId && definition.ListID === target2.listId && definition.Type === 1, "IdentityMismatch", "BasicList");
  if (definition.Fields !== void 0) {
    requireValue(Array.isArray(definition.Fields) && definition.Fields.length > 0, "EmptyBasicListFields", "Fields");
    const ids = /* @__PURE__ */ new Set(), names = /* @__PURE__ */ new Set(), internalNames = /* @__PURE__ */ new Set(), indexes = /* @__PURE__ */ new Set();
    for (const field of definition.Fields) {
      int64(field.FieldID, "FieldID");
      text(field.FieldName, "FieldName");
      text(field.InternalName, "InternalName");
      requireValue(field.ListID === void 0 || field.ListID === target2.listId, "FieldOwnerMismatch", "ListID");
      requireValue(Number.isSafeInteger(field.FieldIndex) && field.FieldIndex > 0 && typeof field.FieldType === "string" && field.FieldType.length > 0 && typeof field.Type === "string" && field.Type.length > 0 && Number.isInteger(field.Status) && typeof field.IsSystem === "boolean" && typeof field.IsUnique === "boolean", "InvalidBasicListField", "Fields");
      const indexKey = field.FieldType + ":" + field.FieldIndex;
      requireValue(!ids.has(field.FieldID) && !names.has(field.FieldName) && !internalNames.has(field.InternalName) && !indexes.has(indexKey), "DuplicateBasicListFieldIdentity", "Fields");
      ids.add(field.FieldID);
      names.add(field.FieldName);
      internalNames.add(field.InternalName);
      indexes.add(indexKey);
    }
  }
  return { applicationId: target2.applicationId, listId: target2.listId, input: {
    Mode: "Create",
    Metadata: { Type: 1, Title: definition.Title, Description: definition.Description },
    ...definition.Fields ? { Fields: { Upserts: definition.Fields.map((f) => ({
      ListID: target2.listId,
      FieldID: f.FieldID,
      FieldName: f.FieldName,
      FieldType: f.FieldType,
      FieldIndex: f.FieldIndex,
      DisplayName: f.DisplayName,
      InternalName: f.InternalName,
      Type: f.Type,
      Status: f.Status,
      IsSystem: f.IsSystem,
      IsUnique: f.IsUnique,
      DefaultValue: f.DefaultValue ?? null,
      Rules: JSON.stringify(f.Rules)
    })) } } : {}
  } };
}

// dist/contracts/app-native-read-shapes.generated.js
var app_native_read_shapes_generated_default = { "formatVersion": "T18-AppNativeReadShapes-1.0", "nullableTextPaths": { "Group": ["Code", "Description"], "Metadata": ["Code", "Description", "Metadatas/*/Code", "Metadatas/*/Description"], "Tag": ["Description"] }, "nullableJsonPaths": { "Metadata": ["Ext", "Metadatas/*/Ext"], "Tag": ["Ext", "Tags/*/Ext"] }, "int32ReadStrings": "Canonical signed Int32 only; decode by reflected Format=Int32, preserve raw wire; never decode Int64 IDs or dynamic JSON" };

// dist/contracts/native-app.generated.js
var native_app_generated_default = { "formatVersion": "1.0", "task": "T18", "endpoint": "disabled:test-endpoint", "adapterBinding": "codex-native-app-t18-v1", "tools": [{ "name": "mcp__yeeflow_mcp__appbuilder_application_get", "description": "Gets an App Builder application by ID.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_application_get(args: { applicationId: string; }): Promise<CallToolResult<{ Data?: {\n  // Application description.\n  Description?: string | null;\n  // Application ID.\n  ID?: string;\n  // Application icon URL.\n  IconUrl?: string | null;\n  // Serialized application layout configuration.\n  LayoutView?: string | null;\n  // Application permissions.\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  // Themes available to the application.\n  Themes?: Array<{\n  Config?: string | null;\n  Description?: string | null;\n  Ext?: string | null;\n  // Theme ID. Use GlobalStyle_bd3334deb556 when Type is 0; otherwise, use a GUID in xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx format.\n  ID?: string | null;\n  Name?: string | null;\n  // Theme type: 0 = Master, 1 = Control.\n  Type?: number;\n}> | null;\n  // Application title.\n  Title?: string | null;\n  // Workspace ID containing the application.\n  WorkspaceID?: string | null;\n} | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```" }, { "name": "mcp__yeeflow_mcp__appbuilder_resource_contract", "description": 'Returns the static JSON array item contract required by appbuilder_resource_save for a resource type. It does not depend on application data, so it is available when the application has no resources.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_resource_contract(args: { resourceType: "Theme" | "Component" | "Group" | "Credential" | "Tag" | "Metadata" | "Connection"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };\n```' }, { "name": "mcp__yeeflow_mcp__appbuilder_resource_get", "description": 'Gets all resources of one type in an App Builder application. The response data is a JSON array.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_resource_get(args: { applicationId: string; resourceType: "Theme" | "Component" | "Group" | "Credential" | "Tag" | "Metadata" | "Connection"; }): Promise<CallToolResult<{ Data?: Array<unknown> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```' }, { "name": "mcp__yeeflow_mcp__appbuilder_resource_save", "description": 'Creates or saves a batch of App Builder resources. items must be a JSON array. For creation, first call appbuilder_resource_contract; it is available even when no resource exists. For updates, first call appbuilder_resource_get and preserve fields not being changed. When deleteMissing is true, existing resources missing from items are deleted; the default is false.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_resource_save(args: { applicationId: string; deleteMissing?: boolean; items: Array<{ [key: string]: unknown; }>; resourceType: "Theme" | "Component" | "Group" | "Credential" | "Tag" | "Metadata" | "Connection"; }): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```' }, { "name": "mcp__yeeflow_mcp__appbuilder_workspace_application_create", "description": "Creates or updates an application by application.ID. A missing ID is generated, and the final ID is returned. Existing themes are kept unless DeleteMissing is true.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_workspace_application_create(args: {\n  // Application definition. Title is required; an existing ID updates the application, while an omitted ID creates it.\n  application: {\n  DeleteMissing?: boolean;\n  // Application description.\n  Description?: string | null;\n  // Application ID.\n  ID?: string;\n  // Application icon URL.\n  IconUrl?: string | null;\n  // Serialized application layout configuration.\n  LayoutView?: string | null;\n  // Application permissions.\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  // Themes available to the application.\n  Themes?: Array<{\n  Config?: string | null;\n  Description?: string | null;\n  Ext?: string | null;\n  // Theme ID. Use GlobalStyle_bd3334deb556 when Type is 0; otherwise, use a GUID in xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx format.\n  ID?: string | null;\n  Name?: string | null;\n  // Theme type: 0 = Master, 1 = Control.\n  Type?: number;\n}> | null;\n  // Application title.\n  Title?: string | null;\n  // Workspace ID containing the application.\n  WorkspaceID?: string | null;\n};\n  // Target workspace ID.\n  workspaceId: string;\n}): Promise<CallToolResult<{ Data?: string | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```" }, { "name": "mcp__yeeflow_mcp__appbuilder_workspace_application_list", "description": "Lists applications in one App Builder workspace. keywords is optional.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_workspace_application_list(args: { keywords?: string; workspaceId: string; }): Promise<CallToolResult<{ Data?: Array<{ Description?: string | null; ID?: string | null; IconUrl?: string | null; Status?: number; Title?: string | null; }> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```" }, { "name": "mcp__yeeflow_mcp__workspace_list", "description": "Lists the current user's workspaces.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workspace_list(args: { [key: string]: unknown; }): Promise<CallToolResult<{ Data?: Array<{ Category?: string | null; Created?: string; CreatedBy?: string; Description?: string | null; ID?: string | null; IsItemPerm?: boolean; Modified?: string; ModifiedBy?: string; Owners?: Array<unknown> | null; Perm?: number; Settings?: string | null; SortIndex?: number; Status?: number; TenantID?: string; Title?: string | null; }> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```" }], "staticContracts": { "Theme": { "Type": "Theme", "PayloadProperty": "items", "PayloadType": "AppThemeInfo", "Schema": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "String", "Description": "Theme ID. Use GlobalStyle_bd3334deb556 when Type is 0; otherwise, use a GUID in xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx format." }, "Type": { "Type": "number", "Format": "Int32", "Description": "Theme type: 0 = Master, 1 = Control." }, "Name": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" }, "Config": { "Type": "string", "Format": "String" }, "Ext": { "Type": "string", "Format": "String" } } } } }, "Group": { "Type": "Group", "PayloadProperty": "items", "PayloadType": "ListGroupInfo", "Schema": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "Code": { "Type": "string", "Format": "String" }, "Name": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" } } } } }, "Metadata": { "Type": "Metadata", "PayloadProperty": "items", "PayloadType": "MetadataCategoryInfo", "Schema": { "Type": "array", "Items": { "Type": "object", "Properties": { "CategoryID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "Name": { "Type": "string", "Format": "String" }, "Code": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" }, "Ext": { "Type": "string", "Format": "String" }, "Status": { "Type": "number", "Format": "Int32" }, "Metadatas": { "Type": "array", "Items": { "Type": "object", "Properties": { "Order": { "Type": "number", "Format": "Int32" }, "ID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "ParentID": { "Type": "string", "Format": "Int64" }, "Name": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" }, "Code": { "Type": "string", "Format": "String" }, "Ext": { "Type": "string", "Format": "String" }, "Status": { "Type": "number", "Format": "Int32" } } } } } } } }, "Tag": { "Type": "Tag", "PayloadProperty": "items", "PayloadType": "TagCategoryInfo", "Schema": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "Name": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" }, "Ext": { "Type": "string", "Format": "String" }, "Status": { "Type": "number", "Format": "Int32" }, "Tags": { "Type": "array", "Items": { "Type": "object", "Properties": { "TagID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "TagName": { "Type": "string", "Format": "String" }, "Ext": { "Type": "string", "Format": "String" }, "Status": { "Type": "number", "Format": "Int32" }, "TargetTagIDs": { "Type": "array", "Items": { "Type": "string", "Format": "Int64" } } } } } } } } }, "Component": { "Type": "Component", "PayloadProperty": "items", "PayloadType": "AppComponentInfo", "Schema": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "String", "Description": "Component ID as a GUID in xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx format." }, "Type": { "Type": "string", "Format": "String", "Description": 'Component type: "0" = List, "1" = Form.' }, "Name": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" }, "Ext": { "Type": "string", "Format": "String" }, "Config": { "Type": "string", "Format": "String" } } } } }, "Connection": { "Type": "Connection", "PayloadProperty": "items", "PayloadType": "ConnectionInfo", "Schema": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "Type": { "Type": "number", "Format": "Int32", "Description": "Connection type: 0 Akmii; 1 AzureAIDocRecognition; 2 Outlook; 3 Teams; 4 AdobeSign; 5 ChatGPT; 6 OpenAI; 7 DocuSign; 8 PandaDoc; 9 AzureOpenAI; 10 HTTPAPI; 11 OAuth2_0_API; 12 GoogleGeminiAI; 13 AnthropicClaudeAI; 14 ByteDanceDoubaoAI; 15 AliyunQwenAI; 16 DeepSeekAI; 17 CustomAI; 99 Yeeflow; 100 YeeOffice." }, "Name": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" }, "Config": { "Type": "any", "Description": "Dynamic JSON; follow the product contract for its value shape." }, "Status": { "Type": "number", "Format": "Int32", "Description": "Connection status: 0 UnConnected; 1 Connected; 2 Failed; 4 Disabled; 5 Expired." } } } } }, "Credential": { "Type": "Credential", "PayloadProperty": "items", "PayloadType": "AppCredentialInfo", "Schema": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "OAuthUserID": { "Type": "string", "Format": "Int64" }, "Name": { "Type": "string", "Format": "String" }, "OwnerName": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" }, "AppType": { "Type": "number", "Format": "Int32" }, "ClientID": { "Type": "string", "Format": "String" }, "Status": { "Type": "number", "Format": "Int32" }, "AccessTokenLifetime": { "Type": "number", "Format": "Int32" }, "ExpiresAt": { "Type": "string", "Format": "DateTime" }, "IconUrl": { "Type": "string", "Format": "String" }, "RedirectUris": { "Type": "array", "Items": { "Type": "string", "Format": "String" } }, "Scopes": { "Type": "string", "Format": "String" }, "ExtData": { "Type": "string", "Format": "String" }, "Ver": { "Type": "number", "Format": "Int32" } } } } } }, "safety": { "formalAppIdentity": "unconfirmed-appID-listSetID", "nativeSubmit": false, "issueId": "AUTO-008", "groupMembers": "not-provided", "permissionGrants": false, "secrets": "host-owned", "themeMasterId": "GlobalStyle_bd3334deb556" }, "sources": { "resources/schemas/app/app-info/schema.json": "a7996f2290a768108ead7403006d6182d26c65974610f88b1c9aec4740066141", "resources/schemas/app/appearance/schema.json": "70dfdb9b68855512619ca4284fafd580357b6785ebe6b44bc708215e0d996ccb", "resources/schemas/app/menus/schema.json": "4ed6492e281d74547016e350cb6647cd4eb0e56b377cc7d6a1c84f7dfb1eeffb", "resources/schemas/app/styles/schema.json": "4a15ccbe9adbd0d078f7633040952b9cd2ef19af2ba54627a8483b9460712f6a", "resources/schemas/app/user-groups/schema.json": "48bee858f02ae9f6d6548ee67d580dbe3c17dba13cd06f637adcb8321c16f492", "resources/schemas/app/metadata/schema.json": "a484c1be7cbb0630d0e410d32a2488710bd805efdd5f6c69655b40e9cb2f6769", "resources/schemas/app/tags/schema.json": "62dd28be123c43b26bb0903ca7bb437d9fe081aee1d112792a1ecc7ce1f5562a", "src/Akmii.AIBuilder.Engine/HostServices/AppDefinition.cs": "7bbe454a4bb4492e06aac0235d6e5003d2a64622692f588d04dd4473f24e5a39", "src/Akmii.AIBuilder.Engine/Context/Agents/App/Definitions/AppMenusDefinition.cs": "e1689fa3b7abca361dc4f24d8ee7dcf6f5f09e5b3892bc6726e90f638b090013", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/App/AppSettingsBatchPersistence.Layout.cs": "11d3eda17e2f0cf62e6dd155b12b9e0265a048e044a7b9f0f1a2fe6f93e32c0c", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/App/AppSharedSettingsBatch.cs": "d7dd656d75d21ebf039ad055b15bdad48d9b468d2f0500f018234915cc2b4bb2", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/App/AppSharedResources.cs": "9a7264587f76057af2da302efe0d8232a4ef210af3b68c401b808e2798f1e100", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/App/AppAppearanceAssembly.cs": "9dd9f2422a760ce5f86172caa60d68c54555f3ef16608322ddbb9daa60e325fd", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/App/AppMenusAssembly.cs": "f0be4600333833a4c17d11edd716f6d2e35c4aea63b75784f4a2fef86f52979a" }, "resourceHashes": { "schemas/app/app-info/schema.json": "a7996f2290a768108ead7403006d6182d26c65974610f88b1c9aec4740066141", "schemas/app/appearance/schema.json": "70dfdb9b68855512619ca4284fafd580357b6785ebe6b44bc708215e0d996ccb", "schemas/app/menus/schema.json": "4ed6492e281d74547016e350cb6647cd4eb0e56b377cc7d6a1c84f7dfb1eeffb", "schemas/app/styles/schema.json": "4a15ccbe9adbd0d078f7633040952b9cd2ef19af2ba54627a8483b9460712f6a", "schemas/app/user-groups/schema.json": "48bee858f02ae9f6d6548ee67d580dbe3c17dba13cd06f637adcb8321c16f492", "schemas/app/metadata/schema.json": "a484c1be7cbb0630d0e410d32a2488710bd805efdd5f6c69655b40e9cb2f6769", "schemas/app/tags/schema.json": "62dd28be123c43b26bb0903ca7bb437d9fe081aee1d112792a1ecc7ce1f5562a" } };

// dist/adapters/uat-app.js
var json2 = (value) => {
  assertJson(value);
  return value;
};
var same2 = (a, b) => a === b || a !== void 0 && b !== void 0 && canonicalJson(json2(a)) === canonicalJson(json2(b));
function carrier(value, rawSchema, path, category2) {
  const schema = object(rawSchema, "schema"), type3 = String(schema.Type);
  const memberPath = path.replace(/^(?:items|baseline)\/\d+\//, "").replace(/\/\d+(?=\/|$)/g, "/*");
  const nullable2 = app_native_read_shapes_generated_default.nullableTextPaths[category2];
  if (value === null && type3 === "string" && schema.Format === "String" && nullable2?.includes(memberPath))
    return;
  const nullableJson = app_native_read_shapes_generated_default.nullableJsonPaths[category2];
  if (value === null && type3 === "string" && schema.Format === "String" && nullableJson?.includes(memberPath))
    return;
  requireValue(type3 === "any" || (type3 === "array" ? Array.isArray(value) : type3 === "object" ? value !== null && typeof value === "object" && !Array.isArray(value) : typeof value === type3), "AppWireType", path);
  if (schema.Format === "Int64")
    int64(value, path);
  if (schema.Format === "Int32")
    requireValue(Number.isInteger(value) && Number(value) >= -2147483648 && Number(value) <= 2147483647, "AppWireInt32", path);
  if (Array.isArray(value))
    value.forEach((v, i) => carrier(v, schema.Items, path + "/" + i, category2));
  else if (type3 === "object") {
    const properties2 = object(schema.Properties, "properties");
    for (const [key2, v] of Object.entries(object(value, path))) {
      requireValue(Object.hasOwn(properties2, key2), "AppWireUnknownMember", path + "/" + key2);
      carrier(json2(v), properties2[key2], path + "/" + key2, category2);
    }
  }
}
function decodeAppBaseline(wireValue, identity2, responseHash) {
  const wire = structuredClone(object(wireValue, "Data"));
  requireValue(wire.ID === identity2.applicationId && wire.WorkspaceID === identity2.workspaceId && typeof wire.Title === "string", "AppBaselineOwnerMismatch", "Data");
  const definition = { ...wire };
  if (typeof wire.LayoutView === "string")
    definition.LayoutView = json2(object(JSON.parse(wire.LayoutView), "LayoutView"));
  else
    requireValue(wire.LayoutView === void 0 || wire.LayoutView === null, "AppLayoutEncodingMismatch", "LayoutView");
  return { identity: structuredClone(identity2), definition, wire, responseHash, complete: true, source: "IndependentMcpRead" };
}
function encodeApp(prepared2, baseline) {
  requireValue(!Array.isArray(prepared2.definition) && ["Info", "Appearance", "Menus", "Css"].includes(prepared2.category), "WrongAppCodecCategory", "category");
  const definition = prepared2.definition;
  requireValue(prepared2.operation === "Create" ? !baseline && !prepared2.identity && !Object.hasOwn(definition, "ID") : !!baseline && !!prepared2.identity && same2(prepared2.identity, baseline.identity) && same2(prepared2.baseline, baseline.definition) && definition.ID === prepared2.identity.applicationId, "AppCodecIdentityMismatch", "baseline");
  const wire = { ...structuredClone(baseline?.wire ?? {}), ...structuredClone(definition) };
  if (Object.hasOwn(definition, "LayoutView"))
    wire.LayoutView = baseline && same2(definition.LayoutView, baseline.definition.LayoutView) ? baseline.wire.LayoutView : definition.LayoutView === null ? null : JSON.stringify(definition.LayoutView);
  exact(wire, ["Title", "WorkspaceID"], ["ID", "Description", "IconUrl", "LayoutView", "Perms", "Themes"], "application");
  requireValue(wire.WorkspaceID === prepared2.workspaceId && typeof wire.Title === "string" && wire.Title.trim().length > 0, "AppCodecWorkspaceMismatch", "WorkspaceID");
  for (const key2 of ["Description", "IconUrl", "LayoutView"])
    requireValue(wire[key2] === void 0 || wire[key2] === null || typeof wire[key2] === "string", "AppWireType", key2);
  if (Object.hasOwn(wire, "ID"))
    int64(wire.ID);
  if (wire.Perms !== void 0 && wire.Perms !== null) {
    requireValue(Array.isArray(wire.Perms), "AppWireType", "Perms");
    for (const raw2 of wire.Perms) {
      const perm = exact(raw2, ["Perm", "PermType", "PermObjID"], [], "Perms");
      int64(perm.PermObjID);
      requireValue(typeof perm.Perm === "number" && [1, 2, 4].includes(perm.Perm) && typeof perm.PermType === "number" && [1, 2, 3].includes(perm.PermType), "AppWirePermissionLevel", "Perms");
    }
  }
  if (wire.Themes !== void 0 && wire.Themes !== null) {
    requireValue(Array.isArray(wire.Themes), "AppWireType", "Themes");
    for (const raw2 of wire.Themes) {
      const theme = exact(raw2, [], ["ID", "Type", "Name", "Description", "Config", "Ext"], "Themes");
      for (const key2 of ["ID", "Name", "Description", "Config", "Ext"])
        requireValue(theme[key2] === void 0 || theme[key2] === null || typeof theme[key2] === "string", "AppWireType", "Themes/" + key2);
      requireValue(theme.Type === void 0 || theme.Type === 0 || theme.Type === 1, "AppWireThemeType", "Themes/Type");
    }
  }
  if (baseline)
    for (const key2 of ["Perms", "Themes"])
      requireValue(same2(wire[key2] ?? null, baseline.wire[key2] ?? null), "AppUnapprovedPermissionOrThemeChange", key2);
  else
    requireValue(!Object.hasOwn(wire, "Perms") && !Object.hasOwn(wire, "Themes") && !Object.hasOwn(wire, "LayoutView"), "AppCreateShellOnly", "application");
  return json2({ workspaceId: prepared2.workspaceId, application: wire });
}
function strings(record3, properties2, baseline, domain) {
  for (const key2 of ["Config", "Ext"])
    if (Object.hasOwn(record3, key2) && properties2[key2] && object(properties2[key2], key2).Type === "string")
      record3[key2] = baseline && domain && same2(record3[key2], domain[key2]) ? baseline[key2] : typeof record3[key2] === "string" || record3[key2] === null ? record3[key2] : JSON.stringify(record3[key2]);
}
function nativeReadScalars(value, rawSchema, path) {
  const schema = object(rawSchema, "schema");
  if (schema.Format === "Int32") {
    let numeric = value;
    if (typeof value === "string") {
      requireValue(/^(?:0|[1-9][0-9]*|-[1-9][0-9]*)$/.test(value) && value.length <= 11, "AppNativeInt32Read", path);
      numeric = Number(value);
    }
    requireValue(typeof numeric === "number" && Number.isInteger(numeric) && numeric >= -2147483648 && numeric <= 2147483647, "AppNativeInt32Read", path);
    return numeric;
  }
  if (schema.Type === "array" && Array.isArray(value))
    return value.map((v, index) => nativeReadScalars(v, schema.Items, path + "/" + index));
  if (schema.Type === "object" && value !== null && typeof value === "object" && !Array.isArray(value)) {
    const properties2 = object(schema.Properties, "properties"), result = structuredClone(value);
    for (const [key2, v] of Object.entries(result))
      if (properties2[key2])
        result[key2] = nativeReadScalars(v, properties2[key2], path + "/" + key2);
    return result;
  }
  return structuredClone(value);
}
function decodeAppResourceBaseline(category2, value) {
  requireValue(["Theme", "Group", "Metadata", "Tag"].includes(category2) && Array.isArray(value), "IncompleteAppResourceBaseline", "Data");
  const wire = structuredClone(value).map((v) => {
    assertJson(v);
    return object(v, "item");
  });
  const definition = nativeReadScalars(json2(wire), native_app_generated_default.staticContracts[category2].Schema, "baseline");
  if (category2 === "Theme")
    for (const item of definition.filter((v) => v.Type === 0))
      for (const key2 of ["Config", "Ext"]) {
        requireValue(typeof item[key2] === "string", "AppThemeEncodingMismatch", key2);
        item[key2] = json2(object(JSON.parse(item[key2]), key2));
      }
  return { category: category2, wire, definition };
}
function encodeAppResources(prepared2, baseline, mode = "FullBatch") {
  requireValue(prepared2.operation === "Update" && prepared2.identity && Array.isArray(prepared2.definition) && prepared2.category === baseline.category && same2(prepared2.baseline, baseline.definition), "AppResourceCodecMismatch", "baseline");
  requireValue(same2(decodeAppResourceBaseline(baseline.category, baseline.wire).definition, baseline.definition), "AppResourceBaselineDefinitionMismatch", "baseline");
  requireValue(mode === "FullBatch" || mode === "ChangedOnly", "AppResourceWriteMode", "mode");
  if (mode === "FullBatch")
    carrier(nativeReadScalars(json2(baseline.wire), native_app_generated_default.staticContracts[baseline.category].Schema, "baseline"), native_app_generated_default.staticContracts[baseline.category].Schema, "baseline", baseline.category);
  const category2 = baseline.category, idKey = category2 === "Metadata" ? "CategoryID" : "ID", items2 = structuredClone(mode === "ChangedOnly" ? appResourceWriteItems(prepared2) : prepared2.definition);
  for (const record3 of items2) {
    const index = baseline.wire.findIndex((v) => v[idKey] === record3[idKey]);
    const properties2 = object(native_app_generated_default.staticContracts[category2].Schema.Items.Properties, "properties");
    strings(record3, properties2, baseline.wire[index], baseline.definition[index]);
    const nested = category2 === "Metadata" ? "Metadatas" : category2 === "Tag" ? "Tags" : void 0;
    if (nested) {
      const childProperties = object(object(object(properties2[nested], nested).Items, "items").Properties, "properties");
      for (const raw2 of record3[nested])
        strings(object(raw2, "item"), childProperties);
    }
  }
  carrier(json2(items2), native_app_generated_default.staticContracts[category2].Schema, "items", category2);
  return json2({ applicationId: prepared2.identity.applicationId, resourceType: category2, items: items2, deleteMissing: false });
}

// dist/contracts/native-document-library.generated.js
var native_document_library_generated_default = { "version": "1.0", "task": "T19", "endpoint": "disabled:test-endpoint", "adapterBinding": "codex-native-document-library-v1", "createOperation": { "ToolName": "appbuilder_list_write", "Target": "List", "Mode": "Create", "DefinitionMember": "Metadata", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update"] }, "Metadata": { "description": "Metadata patch. Null properties preserve existing values. Status, flags, extensions and permissions are retained on Update.", "type": ["object", "null"], "properties": { "Title": { "description": "Required on Create. Omit or null on Update to retain the current title.", "type": ["string", "null"] }, "Description": { "description": "Omit or null to retain; empty string clears the description.", "type": ["string", "null"] }, "Type": { "description": "Create only: 1 = Data List, 16 = Document Library. Default 1; immutable on Update.", "type": ["integer", "null"] }, "IsVerRecord": { "type": ["boolean", "null"] }, "HasComment": { "type": ["boolean", "null"] }, "IsItemPerm": { "type": ["boolean", "null"] }, "LayoutView": { "description": "Complete LayoutView JSON string. Omit or null to retain. This property is replaced, not deep merged.", "type": ["string", "null"] }, "IconUrl": { "type": ["string", "null"] } }, "additionalProperties": false }, "Fields": { "description": "Optional field changes committed atomically with metadata. Create permits additions only. Upserts are complete field definitions; omitted fields are retained.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Metadata is required. Create requires Title; Type defaults to 1 (16 for Document Library). Update: null/omitted properties retain current values; empty Description/IconUrl clears. LayoutView is a complete JSON object string, replaced as a unit. Type is immutable. Status, flags, extensions and permissions are preserved. Optional Fields commit atomically; Create only adds. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "updateOperation": { "ToolName": "appbuilder_list_write", "Target": "List", "Mode": "Update", "DefinitionMember": "Metadata", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update"] }, "Metadata": { "description": "Metadata patch. Null properties preserve existing values. Status, flags, extensions and permissions are retained on Update.", "type": ["object", "null"], "properties": { "Title": { "description": "Required on Create. Omit or null on Update to retain the current title.", "type": ["string", "null"] }, "Description": { "description": "Omit or null to retain; empty string clears the description.", "type": ["string", "null"] }, "Type": { "description": "Create only: 1 = Data List, 16 = Document Library. Default 1; immutable on Update.", "type": ["integer", "null"] }, "IsVerRecord": { "type": ["boolean", "null"] }, "HasComment": { "type": ["boolean", "null"] }, "IsItemPerm": { "type": ["boolean", "null"] }, "LayoutView": { "description": "Complete LayoutView JSON string. Omit or null to retain. This property is replaced, not deep merged.", "type": ["string", "null"] }, "IconUrl": { "type": ["string", "null"] } }, "additionalProperties": false }, "Fields": { "description": "Optional field changes committed atomically with metadata. Create permits additions only. Upserts are complete field definitions; omitted fields are retained.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Metadata is required. Create requires Title; Type defaults to 1 (16 for Document Library). Update: null/omitted properties retain current values; empty Description/IconUrl clears. LayoutView is a complete JSON object string, replaced as a unit. Type is immutable. Status, flags, extensions and permissions are preserved. Optional Fields commit atomically; Create only adds. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "operations": { "Fields": { "ToolName": "appbuilder_list_fields_write", "Target": "Fields", "Mode": "Create", "DefinitionMember": "Fields", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "Fields": { "description": "Explicit Upserts and Deletes. Create only adds; Update allows mixed changes; Delete accepts only Deletes. Upserts contain complete field definitions.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Fields must contain changes. Upserts are complete fields with matching ListID, FieldID, FieldName, FieldType, FieldIndex, InternalName, DisplayName and Type. Read existing fields first. Unmentioned fields are retained. System fields cannot be edited. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "View": { "ToolName": "appbuilder_list_object_write", "Target": "View", "Mode": "Update", "DefinitionMember": "Layout", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "kind": { "type": "string", "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"] }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] }, "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "type": ["object", "null"], "properties": { "Layout": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "Notification": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } }, "WorkflowBundle": { "type": ["object", "null"], "properties": { "Workflow": { "type": ["object", "null"], "properties": { "Category": { "type": ["string", "null"] }, "Name": { "type": ["string", "null"] }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "AppID": { "type": "integer" }, "ListID": { "type": "string", "format": "int64" }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "DefResourceID": { "type": "string", "format": "int64" }, "DefResource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "DeployedDefID": { "type": "string", "format": "int64" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" }, "Settings": { "type": ["string", "null"] }, "Deployed": { "type": "boolean" }, "NoRule": { "type": ["object", "null"], "properties": { "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" }, "CustomLength": { "type": "integer" }, "AutoIncrement": { "type": "integer" } } }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } } } }, "Mapping": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "ListID": { "type": "string", "format": "int64" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "DefKey": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } }, "Triggers": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } } } } }, "PublicForm": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Name": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Code": { "type": ["string", "null"] }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "type": ["array", "null"], "items": { "type": "string" } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "kind", "input"] }, "Rules": "input.Definition.Layout must match listId and ObjectId (LayoutID). Form Type must be 1; View Type must not be 1. Update replaces the complete layout including its permissions. Setting a default View retires the previous default. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "Form": { "ToolName": "appbuilder_list_object_write", "Target": "Form", "Mode": "Update", "DefinitionMember": "Layout", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "kind": { "type": "string", "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"] }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] }, "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "type": ["object", "null"], "properties": { "Layout": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "Notification": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } }, "WorkflowBundle": { "type": ["object", "null"], "properties": { "Workflow": { "type": ["object", "null"], "properties": { "Category": { "type": ["string", "null"] }, "Name": { "type": ["string", "null"] }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "AppID": { "type": "integer" }, "ListID": { "type": "string", "format": "int64" }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "DefResourceID": { "type": "string", "format": "int64" }, "DefResource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "DeployedDefID": { "type": "string", "format": "int64" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" }, "Settings": { "type": ["string", "null"] }, "Deployed": { "type": "boolean" }, "NoRule": { "type": ["object", "null"], "properties": { "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" }, "CustomLength": { "type": "integer" }, "AutoIncrement": { "type": "integer" } } }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } } } }, "Mapping": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "ListID": { "type": "string", "format": "int64" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "DefKey": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } }, "Triggers": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } } } } }, "PublicForm": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Name": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Code": { "type": ["string", "null"] }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "type": ["array", "null"], "items": { "type": "string" } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "kind", "input"] }, "Rules": "input.Definition.Layout must match listId and ObjectId (LayoutID). Form Type must be 1; View Type must not be 1. Update replaces the complete layout including its permissions. Setting a default View retires the previous default. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "Notification": { "ToolName": "appbuilder_list_object_write", "Target": "Notification", "Mode": "Create", "DefinitionMember": "Notification", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "kind": { "type": "string", "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"] }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] }, "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "type": ["object", "null"], "properties": { "Layout": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "Notification": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } }, "WorkflowBundle": { "type": ["object", "null"], "properties": { "Workflow": { "type": ["object", "null"], "properties": { "Category": { "type": ["string", "null"] }, "Name": { "type": ["string", "null"] }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "AppID": { "type": "integer" }, "ListID": { "type": "string", "format": "int64" }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "DefResourceID": { "type": "string", "format": "int64" }, "DefResource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "DeployedDefID": { "type": "string", "format": "int64" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" }, "Settings": { "type": ["string", "null"] }, "Deployed": { "type": "boolean" }, "NoRule": { "type": ["object", "null"], "properties": { "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" }, "CustomLength": { "type": "integer" }, "AutoIncrement": { "type": "integer" } } }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } } } }, "Mapping": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "ListID": { "type": "string", "format": "int64" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "DefKey": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } }, "Triggers": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } } } } }, "PublicForm": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Name": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Code": { "type": ["string", "null"] }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "type": ["array", "null"], "items": { "type": "string" } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "kind", "input"] }, "Rules": "input.Definition.Notification must match listId and ObjectId (ID). Update replaces the complete object. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "NotificationUpdate": { "ToolName": "appbuilder_list_object_write", "Target": "Notification", "Mode": "Update", "DefinitionMember": "Notification", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "kind": { "type": "string", "enum": ["View", "Form", "Notification", "WorkflowBundle", "PublicForm"] }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "ObjectId": { "description": "Required for Create/Update. ID must match the definition. Omit on Delete.", "type": ["string", "null"] }, "Definition": { "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.", "type": ["object", "null"], "properties": { "Layout": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "LayoutID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Title": { "type": ["string", "null"] }, "LayoutView": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] }, "IsDefault": { "type": "boolean" }, "IsItemPerm": { "type": "boolean" }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } }, "LayoutInResources": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } } }, "Notification": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } }, "WorkflowBundle": { "type": ["object", "null"], "properties": { "Workflow": { "type": ["object", "null"], "properties": { "Category": { "type": ["string", "null"] }, "Name": { "type": ["string", "null"] }, "Key": { "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.", "type": ["string", "null"] }, "IsItemPerm": { "type": "boolean" }, "AppID": { "type": "integer" }, "ListID": { "type": "string", "format": "int64" }, "ProcModelID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Description": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "DefResourceID": { "type": "string", "format": "int64" }, "DefResource": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "DeployedDefID": { "type": "string", "format": "int64" }, "WorkflowType": { "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.", "type": "integer" }, "Settings": { "type": ["string", "null"] }, "Deployed": { "type": "boolean" }, "NoRule": { "type": ["object", "null"], "properties": { "Prefix": { "type": ["string", "null"] }, "StartIndex": { "type": "integer" }, "CustomLength": { "type": "integer" }, "AutoIncrement": { "type": "integer" } } }, "Perms": { "type": ["array", "null"], "items": { "type": "object", "properties": { "Perm": { "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.", "type": "integer" }, "PermType": { "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.", "type": "integer" }, "PermObjID": { "description": "ID of the permission subject identified by PermType.", "type": "string", "format": "int64" } } } } } }, "Mapping": { "type": ["object", "null"], "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "ListID": { "type": "string", "format": "int64" }, "Method": { "type": "integer" }, "Setting": { "type": ["string", "null"] }, "Title": { "type": ["string", "null"] }, "DefKey": { "type": ["string", "null"] }, "FieldName": { "type": ["string", "null"] }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } }, "Triggers": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "CategoryID": { "type": ["string", "null"] }, "ListID": { "type": "string", "format": "int64" }, "Title": { "type": ["string", "null"] }, "SendType": { "type": "integer" }, "Type": { "type": "integer" }, "From": { "type": ["string", "null"] }, "Subject": { "type": ["string", "null"] }, "Content": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "Receiver": { "type": ["string", "null"] }, "Status": { "type": "integer" } } } } } }, "PublicForm": { "type": ["object", "null"], "properties": { "ListID": { "type": "string", "format": "int64" }, "ID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "Type": { "type": "integer" }, "Name": { "type": ["string", "null"] }, "Desc": { "type": ["string", "null"] }, "Ext": { "type": ["string", "null"] }, "Status": { "type": "integer" }, "Code": { "type": ["string", "null"] }, "RefId": { "type": "string", "format": "int64" }, "Resource": { "type": ["string", "null"] } } } } }, "DeleteIds": { "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.", "type": ["array", "null"], "items": { "type": "string" } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "kind", "input"] }, "Rules": "input.Definition.Notification must match listId and ObjectId (ID). Update replaces the complete object. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." } }, "documentContract": { "Type": "Document", "PayloadProperty": "detail", "PayloadType": "DocumentPackageInfo", "Schema": { "Type": "object", "Properties": { "List": { "Type": "object", "Properties": { "ListID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "Title": { "Type": "string", "Format": "String" }, "Description": { "Type": "string", "Format": "String" }, "Status": { "Type": "number", "Format": "Int32" }, "IsItemPerm": { "Type": "boolean" }, "IsVerRecord": { "Type": "boolean" }, "HasComment": { "Type": "boolean" }, "IconUrl": { "Type": "string", "Format": "String" }, "TableCode": { "Type": "string", "Format": "String" }, "Ext1": { "Type": "string", "Format": "String" }, "Ext2": { "Type": "string", "Format": "String" }, "Ext3": { "Type": "string", "Format": "String" }, "Type": { "Type": "number", "Format": "Int32" }, "Flags": { "Type": "number", "Format": "Int32" }, "LayoutView": { "Type": "string", "Format": "String" }, "Perms": { "Type": "array", "Items": { "Type": "object", "Properties": { "Perm": { "Type": "number", "Format": "Int32", "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage." }, "PermType": { "Type": "number", "Format": "Int32", "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group." }, "PermObjID": { "Type": "string", "Format": "Int64", "Description": "ID of the permission subject identified by PermType." } } } }, "AdvancePerms": { "Type": "array", "Items": { "Type": "object", "Properties": { "Perm": { "Type": "number", "Format": "Int32", "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage, 8 = Create, 16 = Edit, 32 = Delete, 64 = Export, 128 = Import." }, "PermType": { "Type": "number", "Format": "Int32", "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group, 999 = Custom field." }, "PermObjID": { "Type": "string", "Format": "String", "Description": "ID of the permission subject; use the custom field identifier when PermType is 999." } } } }, "Items": { "Type": "object", "AdditionalProperties": { "Type": "object", "AdditionalProperties": { "Type": "string", "Format": "String" } }, "Description": 'Initial list data in the format { "itemId": { "fieldName": "fieldValue" } }; complex field values may be JSON strings.' } }, "Description": "Document library definition and settings." }, "Fields": { "Type": "array", "Items": { "Type": "object", "Properties": { "ListID": { "Type": "string", "Format": "Int64" }, "FieldID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "FieldName": { "Type": "string", "Format": "String", "Description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1." }, "FieldType": { "Type": "string", "Format": "String", "Description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime." }, "FieldIndex": { "Type": "number", "Format": "Int32", "Description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1." }, "DisplayName": { "Type": "string", "Format": "String", "Description": "Unique user-facing field name within the list." }, "InternalName": { "Type": "string", "Format": "String", "Description": "Unique field identifier within the list, used by APIs, queries, and mappings." }, "Type": { "Type": "string", "Format": "String", "Description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number." }, "Status": { "Type": "number", "Format": "Int32" }, "Category": { "Type": "number", "Format": "Int32" }, "DefaultValue": { "Type": "string", "Format": "String" }, "Rules": { "Type": "string", "Format": "String" }, "IsSort": { "Type": "boolean" }, "IsSystem": { "Type": "boolean" }, "IsUnique": { "Type": "boolean" }, "Ext1": { "Type": "string", "Format": "String" }, "Ext2": { "Type": "string", "Format": "String" }, "Ext3": { "Type": "string", "Format": "String" } } }, "Description": "Field definitions belonging to the document library." }, "Layouts": { "Type": "array", "Items": { "Type": "object", "Properties": { "ListID": { "Type": "string", "Format": "Int64" }, "LayoutID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "Type": { "Type": "number", "Format": "Int32" }, "Title": { "Type": "string", "Format": "String" }, "LayoutView": { "Type": "string", "Format": "String" }, "Ext1": { "Type": "string", "Format": "String" }, "Ext2": { "Type": "string", "Format": "String" }, "Ext3": { "Type": "string", "Format": "String" }, "IsDefault": { "Type": "boolean" }, "IsItemPerm": { "Type": "boolean" }, "Perms": { "Type": "array", "Items": { "Type": "object", "Properties": { "Perm": { "Type": "number", "Format": "Int32", "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage." }, "PermType": { "Type": "number", "Format": "Int32", "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group." }, "PermObjID": { "Type": "string", "Format": "Int64", "Description": "ID of the permission subject identified by PermType." } } } }, "LayoutInResources": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "RefId": { "Type": "string", "Format": "Int64" }, "Resource": { "Type": "string", "Format": "String" } } } } } }, "Description": "Layout definitions belonging to the document library." }, "RemindRules": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "CategoryID": { "Type": "string", "Format": "String" }, "ListID": { "Type": "string", "Format": "Int64" }, "Title": { "Type": "string", "Format": "String" }, "SendType": { "Type": "number", "Format": "Int32" }, "Type": { "Type": "number", "Format": "Int32" }, "From": { "Type": "string", "Format": "String" }, "Subject": { "Type": "string", "Format": "String" }, "Content": { "Type": "string", "Format": "String" }, "Rules": { "Type": "string", "Format": "String" }, "Receiver": { "Type": "string", "Format": "String" }, "Status": { "Type": "number", "Format": "Int32" } } }, "Description": "Reminder rules belonging to the document library." }, "FlowMappings": { "Type": "array", "Items": { "Type": "object", "Properties": { "ID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "ListID": { "Type": "string", "Format": "Int64" }, "Method": { "Type": "number", "Format": "Int32" }, "Setting": { "Type": "string", "Format": "String" }, "Title": { "Type": "string", "Format": "String" }, "DefKey": { "Type": "string", "Format": "String" }, "FieldName": { "Type": "string", "Format": "String" }, "Ext1": { "Type": "string", "Format": "String" }, "Ext2": { "Type": "string", "Format": "String" }, "Ext3": { "Type": "string", "Format": "String" } } }, "Description": "Workflow field mappings belonging to the document library." }, "Workflows": { "Type": "array", "Items": { "Type": "object", "Properties": { "Category": { "Type": "string", "Format": "String" }, "Name": { "Type": "string", "Format": "String" }, "Key": { "Type": "string", "Format": "String", "Description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}." }, "IsItemPerm": { "Type": "boolean" }, "AppID": { "Type": "number", "Format": "Int32" }, "ListID": { "Type": "string", "Format": "Int64" }, "ProcModelID": { "Type": "string", "Format": "Int64", "Description": "ID generated using the Snowflake algorithm." }, "Description": { "Type": "string", "Format": "String" }, "Ext": { "Type": "string", "Format": "String" }, "DefResourceID": { "Type": "string", "Format": "Int64" }, "DefResource": { "Type": "string", "Format": "byte", "ContentEncoding": "base64", "ContentMediaType": "application/octet-stream", "Description": "Base64-encoded Brotli definition. Use 'utils_compress_resource' to create it and 'utils_decompress_resource' to read it." }, "Status": { "Type": "number", "Format": "Int32" }, "DeployedDefID": { "Type": "string", "Format": "Int64" }, "WorkflowType": { "Type": "number", "Format": "Int32", "Description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow." }, "Settings": { "Type": "string", "Format": "String" }, "Deployed": { "Type": "boolean" }, "NoRule": { "Type": "object", "Properties": { "Prefix": { "Type": "string", "Format": "String" }, "StartIndex": { "Type": "number", "Format": "Int32" }, "CustomLength": { "Type": "number", "Format": "Int32" }, "AutoIncrement": { "Type": "number", "Format": "Int32" } } }, "Perms": { "Type": "array", "Items": { "Type": "object", "Properties": { "Perm": { "Type": "number", "Format": "Int32", "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage." }, "PermType": { "Type": "number", "Format": "Int32", "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group." }, "PermObjID": { "Type": "string", "Format": "Int64", "Description": "ID of the permission subject identified by PermType." } } } } } }, "Description": "Workflows associated with the document library." } }, "Required": ["Fields"] } }, "safety": { "nativeDefaults": "unconfirmed", "intermediateState": "unconfirmed", "issueId": "AUTO-010" }, "tools": { "appbuilder_list_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_write", "declarationHash": "24080fe2b0d532d13f7e5d2f3567de5f93506c3f983868aeea29528d69963ee7" }, "appbuilder_list_fields_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_fields_write", "declarationHash": "1920893fd389bcd48fe13947a3c3662520f975e23ed22554d4b9386cc82b164b" }, "appbuilder_list_object_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_write", "declarationHash": "45bc5969754df0a3d9c4fedac111d3a69e0d8db0ff8878757c7c3d622ec2bbf5" }, "appbuilder_list_metadata_get": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_metadata_get", "declarationHash": "64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe" }, "appbuilder_list_object_get": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_get", "declarationHash": "0ae590a69d012f881cddbfca52c9b70974f9015c09256d5471f6cec891779ef0" }, "lists_get": { "registeredName": "mcp__yeeflow_mcp__lists_get", "declarationHash": "aefbf063daa85e90bee259cd6caa74fe90019d7b5bc7a5c4969208af4a0aabb1" }, "lists_fields_get": { "registeredName": "mcp__yeeflow_mcp__lists_fields_get", "declarationHash": "f0a9f257ad3a132cd7ed5df0827da3e7f66384171f7966d11e4c536b2dd652f7" }, "appbuilder_component_list": { "registeredName": "mcp__yeeflow_mcp__appbuilder_component_list", "declarationHash": "2404f23a112f14d7fa91acc73d487d9fb1b39feeaede65943c2d5534d1ff657d" }, "appbuilder_component_contract": { "registeredName": "mcp__yeeflow_mcp__appbuilder_component_contract", "declarationHash": "5bf64011cb8f07e4979317824ca22098baa3fe00f085aee99e3a0d22be2aae15" }, "lists_library_file_add": { "registeredName": "mcp__yeeflow_mcp__lists_library_file_add", "declarationHash": "f4a8a5e4d3ea0e96ecfe7509812c6c0c80645676a1599e8856994d8072709773" }, "lists_library_file_content_get": { "registeredName": "mcp__yeeflow_mcp__lists_library_file_content_get", "declarationHash": "7fdc6d7fba3fbdf31f2ee9148afec425fecab4a46a464a2ede2dd262f08677a2" } }, "sources": { "resources/samples/datalist/listinfo/library-list-system-fields.json": "13d8bf582e1c4fbfa470c8024c413268d2b9211af083eb27873402b62ea609d8", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/DataListDefinitionValidator.cs": "9c302da72a4025e5b653c3533a77f2e1e33c21c51fccf82061b8391af97b077d", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/DataListDefaultViewFields.cs": "b457c3e4efdd9d0e437fee6f11786aca386ed51dc0874712b60ec3981ef205cd", "resources/samples/datalist/field/input/default.json": "e7e6e75dff5082c2fb3f91e584755af3440079e8ab202c056874f4f0a03b8066", "resources/schemas/datalist/field/input/schema.json": "b9790b2a97c2ef94b0d7c5ffd3342fc6d906333416fe1e82af99369eea62192e", "resources/samples/datalist/field/input_number/default.json": "867cc975e48489d22c3ed7d27aea358c7b7592a690ab01548bcb75afb0e51fa7", "resources/schemas/datalist/field/input_number/schema.json": "c523250842f66cc7f5b6676831c8877f9dd131e3732afcbdd743b1e2d5b23aac", "resources/samples/datalist/notification/item-added.json": "b9417c95551c2ed3c61308f5917c1946c9ca7a112c5b005f665131fd79449d02", "resources/schemas/datalist/notification/schema.json": "dd200955e11c0d24b9c6987d7b6c2c62e6eb73456eb58a38e3bd71a049e1c42f", "resources/agents/design-plans/DocmentLibraryPlanAgent/definition.json": "8c04f108461d9a3bd8ab1b4a9c18d7f5ff5e8fc1f2a5f75e814cb2293ab174eb", "resources/samples/datalist/listinfo/library-list.json": "caf72cd6cf1f66c4a406ffc79b6c260edfa63f96d75f34e5f76886af72b55201" }, "resourceHashes": { "samples/datalist/listinfo/library-list-system-fields.json": "13d8bf582e1c4fbfa470c8024c413268d2b9211af083eb27873402b62ea609d8", "samples/datalist/field/input/default.json": "e7e6e75dff5082c2fb3f91e584755af3440079e8ab202c056874f4f0a03b8066", "schemas/datalist/field/input/schema.json": "b9790b2a97c2ef94b0d7c5ffd3342fc6d906333416fe1e82af99369eea62192e", "samples/datalist/field/input_number/default.json": "867cc975e48489d22c3ed7d27aea358c7b7592a690ab01548bcb75afb0e51fa7", "schemas/datalist/field/input_number/schema.json": "c523250842f66cc7f5b6676831c8877f9dd131e3732afcbdd743b1e2d5b23aac", "samples/datalist/notification/item-added.json": "b9417c95551c2ed3c61308f5917c1946c9ca7a112c5b005f665131fd79449d02", "schemas/datalist/notification/schema.json": "dd200955e11c0d24b9c6987d7b6c2c62e6eb73456eb58a38e3bd71a049e1c42f" }, "referenceNotes": { "agent": "DocmentLibraryPlanAgent remains planning.mode=disabled; not enabled or delegated", "libraryList": "Offline native sample includes add=default; sample list/form IDs and permission flags are not target defaults or safe Create authority" } };

// dist/adapters/uat-document-library.js
function documentReadBody(response3) {
  const body = object(parseMcpBody(response3), "response");
  requireValue(body.Status === 0, "DocumentReadUnavailable", "Status");
  return object(body.Data, "Data");
}
function decodeDocumentList(response3, target2) {
  requireValue(target2.listType === 16 && target2.objectId === target2.listId, "DocumentIdentityMismatch", "target");
  const value = documentReadBody(response3);
  assertJson(value);
  requireValue(value.ListID === target2.listId && value.Type === 16 && typeof value.Title === "string" && (value.Description === null || typeof value.Description === "string") && Number.isInteger(value.Status) && Number.isInteger(value.Flags) && (value.LayoutView === null || typeof value.LayoutView === "string"), "DocumentListBaselineIncomplete", "List");
  return deepFreeze(structuredClone(value));
}
function decodeDocumentLayout(response3, target2, kind) {
  requireValue(target2.listType === 16, "DocumentIdentityMismatch", "target");
  const layout = object(documentReadBody(response3).Layout, "Layout");
  assertJson(layout);
  requireValue(layout.LayoutID === target2.objectId && layout.ListID === target2.listId && Number.isInteger(layout.Type) && (kind === "Form" ? layout.Type === 1 : nativeLayoutTypes(16).includes(Number(layout.Type))) && typeof layout.Title === "string" && Object.hasOwn(layout, "LayoutView") && typeof layout.IsDefault === "boolean" && typeof layout.IsItemPerm === "boolean", "DocumentLayoutBaselineIncomplete", "Layout");
  return deepFreeze(structuredClone(layout));
}
function encodeDocument(candidate3) {
  const input2 = candidate3.input, target2 = input2.target;
  requireValue(target2.listType === 16, "DocumentIdentityMismatch", "target");
  validateResourceContents(input2.resources);
  let args, schema;
  if (input2.objectKind === "DocumentLibrary") {
    requireValue(target2.objectId === target2.listId && input2.definition.ListID === target2.listId && input2.definition.Type === 16, "DocumentIdentityMismatch", "definition");
    const d = input2.definition;
    requireValue(input2.operation === "Create" || input2.operation === "Update", "DocumentOperationUnsupported", "operation");
    if (input2.operation === "Update")
      requireValue(Array.isArray(input2.changedPaths) && input2.changedPaths.length > 0 && input2.changedPaths.every((path) => ["/Title", "/Description", "/IsVerRecord", "/HasComment", "/IsItemPerm", "/LayoutView"].includes(path)), "DocumentMetadataChangeOutsideScope", "changedPaths");
    const metadata2 = input2.operation === "Create" ? { Type: 16, Title: d.Title, Description: d.Description } : Object.fromEntries(input2.changedPaths.map((p) => [p.slice(1), d[p.slice(1)]]));
    args = { applicationId: target2.applicationId, listId: target2.listId, input: { Mode: input2.operation, Metadata: metadata2 } };
    schema = input2.operation === "Create" ? native_document_library_generated_default.createOperation.InputSchema : native_document_library_generated_default.updateOperation.InputSchema;
  } else if (input2.objectKind === "View" || input2.objectKind === "Form") {
    requireValue(input2.operation === "Update", "DocumentNativeLayoutCreateUnconfirmed", "operation");
    requireValue(input2.definition.LayoutID === target2.objectId && (input2.objectKind === "Form" ? input2.definition.Type === 1 : nativeLayoutTypes(16).includes(input2.definition.Type)) && Array.isArray(input2.changedPaths) && input2.changedPaths.length > 0, "DocumentLayoutIdentityOrTypeMismatch", "definition");
    let layout = input2.definition;
    if (!input2.changedPaths.every((p) => p === "/Title")) {
      const carrier2 = JSON.parse(requireFixedResource(input2.resources, DOCUMENT_LAYOUT_CARRIER_PATH, "Default").content);
      if (input2.objectKind === "Form") {
        requireValue(input2.changedPaths.every((p) => p.startsWith("/LayoutView/children/")), "DocumentLayoutOutsideScope", "changedPaths");
        const decoded2 = decodeFormUpdateLayout(carrier2, target2);
        requireValue(canonicalJson(input2.baseline) === canonicalJson(decoded2.definition), "DocumentLayoutBaselineMismatch", "baseline");
        args = encodeFormUpdate(decoded2, input2.definition);
        validateFormWire(args, native_document_library_generated_default.operations.Form.InputSchema);
        return args;
      }
      requireValue(input2.changedPaths.every((p) => ["/Title", "/IsDefault", "/LayoutView", "/Ext1"].includes(p) || p.startsWith("/LayoutView/")), "DocumentLayoutOutsideScope", "changedPaths");
      const decoded = decodeUatView(carrier2, target2);
      requireValue(canonicalJson(input2.baseline) === canonicalJson(decoded.definition), "DocumentLayoutBaselineMismatch", "baseline");
      const settingsUpdate = input2.changedPaths.some((p) => ["/IsDefault", "/LayoutView", "/Ext1"].includes(p));
      requireValue(settingsUpdate || input2.changedPaths.length === 1, "DocumentLayoutOutsideScope", "changedPaths");
      layout = settingsUpdate ? encodeUatViewLayoutUpdate(decoded, input2.definition) : input2.changedPaths[0] === "/LayoutView/layout" ? encodeUatViewColumns(decoded, input2.definition) : encodeUatView(decoded, input2.definition, input2.changedPaths[0]);
    }
    args = {
      applicationId: target2.applicationId,
      listId: target2.listId,
      kind: input2.objectKind,
      input: { Mode: "Update", ObjectId: target2.objectId, Definition: { Layout: layout } }
    };
    schema = native_document_library_generated_default.operations[input2.objectKind].InputSchema;
  } else if (input2.objectKind === "Fields") {
    requireValue(input2.operation === "Create", "DocumentFieldOperationUnsupported", "operation");
    args = encodeFields(input2.definition.Upserts, target2);
    schema = native_document_library_generated_default.operations.Fields.InputSchema;
  } else if (input2.objectKind === "Notification") {
    requireValue(input2.operation === "Create" || input2.operation === "Update", "DocumentNotificationOperationUnsupported", "operation");
    args = encodeNotification(input2.definition, target2, input2.operation);
    schema = (input2.operation === "Create" ? native_document_library_generated_default.operations.Notification : native_document_library_generated_default.operations.NotificationUpdate).InputSchema;
  } else {
    requireValue(false, "DocumentNativeOperationNotMigrated", input2.objectKind);
  }
  validateFormWire(args, schema);
  return args;
}

// dist/adapters/uat-form-report.js
function decodeFormReportCarrier(value, schema) {
  assertJson(value);
  const d = object(structuredClone(value), "detail");
  const list = object(d.List, "List");
  const validationCopy = (value2, rawSchema) => {
    const s = object(rawSchema, "schema");
    if (s.Format === "Int32" && typeof value2 === "string" && /^-?(0|[1-9]\d*)$/.test(value2))
      return Number(value2);
    if (Array.isArray(value2))
      return value2.map((item) => validationCopy(item, s.Items));
    if (value2 !== null && typeof value2 === "object") {
      const props = s.Properties ? object(s.Properties, "Properties") : {};
      const required3 = Array.isArray(s.Required) ? s.Required : [];
      return Object.fromEntries(Object.entries(value2).filter(([key2, child3]) => {
        const property = props[key2] ?? s.AdditionalProperties;
        if (child3 !== null || required3.includes(key2) || !property)
          return true;
        return !["string", "object", "array"].includes(String(object(property, "schema").Type).toLowerCase());
      }).map(([key2, child3]) => [key2, props[key2] || s.AdditionalProperties ? validationCopy(child3, props[key2] ?? s.AdditionalProperties) : child3]));
    }
    return value2;
  };
  validateReflectionCarrierShape(validationCopy(d, schema), schema, "detail");
  const model = object(d.Model, "Model");
  int64(model.ID, "Model/ID");
  int64(list.ListID, "List/ListID");
  text(model.DefKey, "DefKey");
  text(model.Name, "Name");
  requireValue(model.ID === list.ListID && Number(list.Type) === 32 && Array.isArray(d.Fields) && d.Fields.length > 0 && Array.isArray(d.Layouts), "FormReportCarrierIdentityMismatch", "Model/List/Fields/Layouts");
  for (const key2 of ["Attr", "Settings"])
    object(JSON.parse(text(model[key2], "Model/" + key2)), key2);
  const settings = object(JSON.parse(model.Settings), "Settings");
  requireValue(Array.isArray(settings.Fields) && settings.Fields.length > 0 && typeof settings.SubListID === "string", "ReportCarrierSettingsIncomplete", "Settings");
  const ids = /* @__PURE__ */ new Set([model.ID]);
  for (const [kind, entries] of [["Fields", d.Fields], ["Layouts", d.Layouts]]) {
    for (const item of entries) {
      const entry = object(item, kind), id2 = int64(entry[kind === "Fields" ? "FieldID" : "LayoutID"], kind + "/ID");
      requireValue(entry.ListID === model.ID && !ids.has(id2), "ReportCarrierChildIdentityMismatch", kind);
      ids.add(id2);
    }
  }
  return d;
}
function encodeFormReportCarrier(value, schema) {
  return decodeFormReportCarrier(value, schema);
}

// dist/adapters/uat-data-report.js
function decodeDataReportCarrier(value, schema) {
  assertJson(value);
  validateReflectionCarrierShape(value, schema, "detail", "DataReport");
  const d = object(value, "detail"), m = object(d.Model, "Model"), l = object(d.List, "List");
  int64(m.ID, "Model/ID");
  int64(l.ListID, "List/ListID");
  text(m.Name, "Model/Name");
  requireValue(m.ID === l.ListID && l.Type === 64 && m.Name === l.Title && Array.isArray(d.Fields) && d.Fields.length > 0 && Array.isArray(d.Layouts), "DataReportCarrierIdentityMismatch", "Model/List");
  const graph = object(JSON.parse(text(m.ResourceDraft, "Model/ResourceDraft")), "ResourceDraft");
  requireValue(Array.isArray(graph.childshapes) && typeof graph.lineType === "string", "DataReportCarrierGraphInvalid", "ResourceDraft");
  for (const k of ["Attr", "Settings", "Schedules"])
    if (m[k] !== void 0)
      object(JSON.parse(text(m[k], "Model/" + k)), k);
  if (m.ScheduleTimes !== void 0)
    requireValue(Array.isArray(JSON.parse(text(m.ScheduleTimes, "ScheduleTimes"))), "DataReportCarrierScheduleInvalid", "ScheduleTimes");
  const ids = /* @__PURE__ */ new Set([m.ID]);
  for (const [kind, entries] of [["Fields", d.Fields], ["Layouts", d.Layouts]]) {
    for (const raw2 of entries) {
      const item = object(raw2, kind), id2 = int64(item[kind === "Fields" ? "FieldID" : "LayoutID"], kind + "/id");
      requireValue(item.ListID === m.ID && !ids.has(id2), "DataReportCarrierChildMismatch", kind);
      ids.add(id2);
    }
  }
  return structuredClone(value);
}
var encodeDataReportCarrier = (value, schema) => decodeDataReportCarrier(value, schema);

// dist/adapters/uat-dashboard-page.js
function carrierJson(value, path) {
  try {
    const parsed = JSON.parse(value);
    assertJson(parsed);
    return parsed;
  } catch (error2) {
    if (error2 instanceof ProtocolError)
      throw error2;
    throw new ProtocolError("DashboardJsonInvalid", path);
  }
}
function pageJson(value, path) {
  return object(carrierJson(value, path), path);
}
function requireDashboardCarrierSourceExtension(carrier2) {
  requireValue(typeof carrier2.Ext2 === "string", "DashboardSourceExtensionRequired", "Ext2");
  const extension = carrierJson(carrier2.Ext2, "Ext2");
  requireValue(typeof extension === "object" && hasDashboardSourceExtension(extension), "DashboardSourceExtensionRequired", "Ext2");
}
function validateDashboardCarrier(carrier2, schema) {
  assertJson(carrier2);
  object(carrier2, "carrier");
  int64(carrier2.ListID);
  int64(carrier2.LayoutID);
  requireValue([103, "103"].includes(carrier2.Type) && typeof carrier2.Title === "string" && typeof carrier2.IsDefault === "boolean" && typeof carrier2.IsItemPerm === "boolean" && Array.isArray(carrier2.LayoutInResources), "DashboardCarrierInvalid", "carrier");
  const projection2 = structuredClone(carrier2), ignored = [];
  if (projection2.Type === "103") {
    projection2.Type = 103;
    ignored.push("/Type");
  }
  for (const k of ["LayoutView", "Ext1", "Ext2", "Ext3", "Perms"])
    if (projection2[k] === null) {
      delete projection2[k];
      ignored.push("/" + k);
    }
  validateReflectionCarrierShape(projection2, schema, "", "Dashboard");
  const ids = /* @__PURE__ */ new Set();
  for (const r of carrier2.LayoutInResources) {
    object(r, "LayoutInResources");
    int64(r.ID);
    requireValue(r.RefId === carrier2.LayoutID && !ids.has(r.ID) && typeof r.Resource === "string", "DashboardResourceOwnershipInvalid", "LayoutInResources");
    ids.add(r.ID);
    const page = pageJson(r.Resource, "Resource");
    requireValue(page.ver === 2 && Array.isArray(page.children) && typeof page.title === "string", "DashboardResourceRootInvalid", "Resource");
    requireValue(page.pagetype === void 0 && page.childshapes === void 0 && page.listInfo === void 0, "DashboardResourceRootMixed", "Resource");
  }
  const primary = carrier2.LayoutInResources.filter((r) => r.ID === carrier2.LayoutID);
  requireValue(primary.length === 1 || typeof carrier2.LayoutView === "string", "DashboardPrimaryResourceMissing", "carrier");
  if (typeof carrier2.LayoutView === "string") {
    const page = pageJson(carrier2.LayoutView, "LayoutView");
    requireValue(page.ver === 2 && Array.isArray(page.children) && page.pagetype === void 0 && page.childshapes === void 0, "DashboardResourceRootMixed", "LayoutView");
    requireValue(primary.length === 0 || canonicalJson(pageJson(primary[0].Resource, "Resource")) === canonicalJson(page), "DashboardAmbiguousRoot", "LayoutView");
  }
  return ignored;
}
function decodeDashboardCarrier(value, schema) {
  const carrier2 = object(value, "carrier");
  validateDashboardCarrier(carrier2, schema);
  return deepFreeze(structuredClone(carrier2));
}
function encodeDashboardCarrier(carrier2, schema) {
  validateDashboardCarrier(carrier2, schema);
  return deepFreeze(structuredClone(carrier2));
}
function validateDashboardWriteCarrier(carrier2, schema) {
  validateDashboardCarrier(carrier2, schema);
  requireDashboardCarrierSourceExtension(carrier2);
  requireValue(carrier2.LayoutView === null && carrier2.LayoutInResources.some((r) => r.ID === carrier2.LayoutID), "DashboardWriteResourceRequired", "LayoutInResources");
}
var same3 = (a, b) => {
  if (a === b)
    return true;
  if (a === void 0 || b === void 0)
    return false;
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function encodeDashboardCandidate(candidate3, schema, baseline) {
  requireValue(candidate3.kind === "DashboardPageCandidate" && ["Create", "Update"].includes(candidate3.operation) && candidate3.definition.Type === 103, "DashboardCandidateInvalid", "candidate");
  const d = candidate3.definition;
  assertJson(d);
  const resource = JSON.stringify(d.LayoutView);
  if (candidate3.operation === "Create") {
    const resources = structuredClone(d.LayoutInResources), primary2 = resources.find((item) => item.ID === d.LayoutID);
    if (primary2)
      requireValue(same3(pageJson(primary2.Resource, "Resource"), d.LayoutView), "DashboardAmbiguousRoot", "Resource");
    else
      resources.unshift({ ID: d.LayoutID, RefId: d.LayoutID, Resource: resource });
    const carrier3 = { ...structuredClone(d), LayoutView: null, Ext2: JSON.stringify(d.Ext2), LayoutInResources: resources };
    validateDashboardWriteCarrier(carrier3, schema);
    return encodeDashboardCarrier(carrier3, schema);
  }
  requireValue(baseline && candidate3.baseline, "DashboardUpdateBaselineRequired", "candidate");
  const carrier2 = structuredClone(decodeDashboardCarrier(baseline, schema)), before = candidate3.baseline.definition;
  requireDashboardCarrierSourceExtension(carrier2);
  const primary = carrier2.LayoutInResources.filter((item) => item.ID === carrier2.LayoutID);
  const page = pageJson(typeof carrier2.LayoutView === "string" ? carrier2.LayoutView : primary[0].Resource, "LayoutView");
  requireValue(d.ListID === before.ListID && d.LayoutID === before.LayoutID && d.Type === before.Type, "DashboardIdentityChanged", "definition");
  for (const [key2, value] of Object.entries(before)) {
    let native = carrier2[key2];
    if (key2 === "Type")
      native = Number(carrier2.Type);
    else if (key2 === "LayoutView")
      native = page;
    else if (key2 === "Ext2" && typeof value !== "string")
      native = carrierJson(carrier2.Ext2, "Ext2");
    else if (key2 === "LayoutInResources" && !before.LayoutInResources.some((item) => item.ID === carrier2.LayoutID))
      native = carrier2.LayoutInResources.filter((item) => item.ID !== carrier2.LayoutID);
    requireValue(native !== void 0 && same3(native, value), "DashboardNativeBaselineMismatch", "/" + key2);
    requireValue(Object.hasOwn(d, key2), "DashboardPropertyRemovalNotExpressible", "/" + key2);
  }
  for (const [key2, value] of Object.entries(d)) {
    if (key2 === "LayoutView" || key2 === "LayoutInResources" || same3(before[key2], value))
      continue;
    carrier2[key2] = key2 === "Ext2" && !(typeof before.Ext2 === "string" && typeof value === "string") ? JSON.stringify(value) : structuredClone(value);
  }
  if (!same3(before.LayoutInResources, d.LayoutInResources)) {
    carrier2.LayoutInResources = structuredClone(d.LayoutInResources);
    const replacement = carrier2.LayoutInResources.find((item) => item.ID === carrier2.LayoutID);
    if (replacement)
      requireValue(same3(pageJson(replacement.Resource, "Resource"), d.LayoutView), "DashboardAmbiguousRoot", "Resource");
    else
      carrier2.LayoutInResources.unshift(...primary);
  }
  if (!same3(before.LayoutView, d.LayoutView)) {
    for (const item of carrier2.LayoutInResources)
      if (item.ID === carrier2.LayoutID)
        item.Resource = resource;
  }
  carrier2.LayoutView = null;
  validateDashboardWriteCarrier(carrier2, schema);
  return encodeDashboardCarrier(carrier2, schema);
}
export { exact, requireValue, int64, canonicalJson, parseMcpBody, object, assertJson, assertAkAgentSecretFree, text, validateReflectionCarrierShape, deepFreeze, decodeDataReportCarrier, NativeFileHostAdapter, product, toolPrefix, parseViewReadJson, sha256, checkComponentPermissionExecutionTarget, native_permission_tools_generated_default, permissionToolNames, scanNativeJson, deserializePermissionJson, serializePermissionJson, validatePermissionPreparationContext, resolveComponentPermissionToolTarget, validateComponentPermissionSnapshot, prepareComponentPermissionChanges, isMcpPermissionDenied, normalizePermissionConfiguration, permissionPrincipalKey, checkedComponentPermissionExecutionInput, matchesMcpEndpoint, isBuilderWhitespace, ordinalIgnoreCaseKey, parseProviderJson, contentDigest, serializeProviderJsonNode, scopeAllows, trimBuilderWhitespace, validateAkAgentResources, validateAkAgentReferences, validateOfflineAkAgentCandidate, pinnedTool, checkedAkAgentExecutionInput, assertResourceReleaseIdentity, isNativeHost, normalizedScopes, AKAGENT_RESOURCE_REQUIREMENTS, isAkAgentKind, prepareAkAgentNativeDomain, checkedAkAgentNativeSaveInput, prepareDashboardNativeDomain, encodeDashboardCandidate, decodeDashboardCarrier, requireDashboardCarrierSourceExtension, controlTreeEntries, validateDashboardWriteCarrier, encodeDashboardCarrier, dashboardSaveContractHash, checkedDashboardNativeSaveInput, inactiveReportSchedule, resourcePath, ProtocolError, buildBuilderInstructions, DATA_REPORT_RESOURCE_REQUIREMENTS, validateDataReportResources, DATA_REPORT_GRAPH_REQUIREMENTS, prepareCompleteDataReportGraph, DataReportValidationError, dataReportGraphSaveRequirements, prepareDataReportGraphSaveDefinition, prepareDataReportDraftDomain, registeredTool, checkedDataReportExecutionInput, prepareDataReportParentDomain, validateDataReportParentDomain, native_form_report_generated_default, validateOfflineFormReportCandidate, prepareRealSourceFormReport, realSourceFormReportSchema, decodeFormReportCarrier, encodeFormReportCarrier, prepareFormReportUpdate, buildFormReportListView, prepareFormReportMapping, allocateReportBackingField, reportStorageType, formReportBackingRules, validateCompleteFormReportSettings, checkedFormReportExecutionInput, FORM_REPORT_RESOURCE_REQUIREMENTS, REAL_SOURCE_FORM_REPORT_REQUIREMENTS, formReportSourceAppId, validateFormReportDraftResources, validateFormReportStatusRepairResources, fixedFormReportSource, FORM_REPORT_STATUS_REPAIR_REQUIREMENTS, FORM_REPORT_DRAFT_REQUIREMENTS, checkScheduledWorkflowTarget, validateScheduledWorkflowResources, renameScheduledComponentCarrier, checkedWorkflowExecutionInput, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, SCHEDULED_WORKFLOW_NAME, validateScheduledWorkflowConstructionResources, validateScheduledComponentCarrier, prepareScheduledWorkflow, encodeScheduledWorkflowSettings, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, scheduledDraftContractHash, validateScheduledWorkflowDraftResources, decodeScheduledWorkflowSettings, configureScheduledWorkflowSettings, parseNativeGuidExact, validateScheduledWorkflow, validateEditedVariableBindings, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, validateOfflineDashboardCandidate, checkedDashboardExecutionInput, validateOfflineDataReportCandidate, encodeDataReportCarrier, WorkflowExpressionSubmitValidator, serializeWorkflowExpression, requireFixedResource, WorkflowFormulaValidator, workflowGraphElements, WorkflowNodeContracts, WORKFLOW_EXPRESSION_RESOURCES, workflowPathValues, workflowNodeSemanticErrors, workflowDocumentReferenceErrors, buildWorkflowExpressionCatalog, enumerateWorkflowEmailReferences, createWorkflowDefinitionValidationContext, validateFinalizedApprovalDefinition, nativeWorkflowSupportedStencilTypes, nativeWorkflowGatewayWidth, nativeWorkflowDefaultNodeWidth, nativeWorkflowGatewayHeight, nativeWorkflowDefaultNodeHeight, workflow_native_codec_generated_default, validateApprovalComponentCarrier, validateApprovalWorkflow, validateFinalizedApprovalDefinitionStages, normalizeApprovalComponentRead, prepareApprovalComponentRename, WORKFLOW_SAVE_CONTRACT, isScheduledWorkflowExecutionInput, WORKFLOW_RESOURCE_PATHS, rebuildPreservedFinalizedWorkflow, prepareApprovalWorkflow, listWorkflowInitialLayout, decodeNotificationRules, validateListWorkflowBundle, validateWorkflowBundleCarrier, replaceListWorkflowConditions, editListWorkflowTrigger, prepareListWorkflowTrigger, encodeWorkflowTriggerCandidate, rebuildListWorkflowBundleCreate, prepareListWorkflowBundleUpdate, listWorkflowCaseLabel, LIST_WORKFLOW_NAME, checkedListWorkflowExecutionInput, listWorkflowLogicalTarget, prepareListWorkflowBundle, native_app_generated_default, dashboardStepTypes, dashboardControlTypes, dashboardCollectionStepTypes, canonicalFormControlType, isNativeGuid, SDK_VERSION, PROTOCOL_VERSION, logicalTool, native_form_generated_default, checkedAppExecutionInput, prepareAppCreate, prepareAppSettings, prepareAppResources, encodeAppResources, encodeApp, submittedAppIds, native_document_library_generated_default, DOCUMENT_MCP_CONTRACT_HASHES, decodeUatMetadataReadV2, decodeFormUpdateLayout, decodeUatView, decodeFieldsReads, encodeFields, candidate, UAT_VIEW_CONTRACT, encodeBasicList, view_create_source_generated_default, WORKFLOW_LIFECYCLE_TOOLS, checkAkAgentExecutionTarget, checkDashboardExecutionTarget, checkDataReportParentExecutionTarget, checkRealSourceFormReportExecutionTarget, checkFormReportExecutionTarget, checkListWorkflowExecutionTarget, checkWorkflowExecutionTarget, checkAppExecutionTarget, objectPlanId, compileJsonSchema, readJsonPointer, readNativeFilterCheckpointMetadata, nativeFilterEffectiveType, nativeFilterAllowedOperators, NativeFilterClarificationError, requireNativeFilterMetadataValue, requireNativeFilterMetadataSequence, NativeFilterHostException, nativeFilterExceptionType, nativeFilterExceptionMessage, routeNativeFilterTarget, collectNativeFilterFormulaExpressions, collectNativeFilterFormulaFunctions, NativeJsonValueError, serializeNativeJson, nativeDataListMetadataJsonTypes, NativeFilterNullReferenceError, NativeJsonElement, normalizeNativeFilterCurrentElement, nativeFilterSourceFields, nativeFilterScopeFields, readNativeFilterTrustedControlFields, containsNativeFilterFormulaRequirement, nativeFilterFieldContractJsonType, nativeChildAgentRequest, nativeFilterJsonOptions, normalizeNativeFilterPlanRequirement, deserializeNativeJson, nativeFilterInputJsonType, nativeFilterPlanJsonType, readNativeFilterConfigureState, readNativeFilterPlanArtifact, normalizeNativeLookupFilterFields, applyNativeFilterRawSchema, resolveNativeFilterMetadata, validateNativeFilterOutputRawSchema, nativeLayoutResources, prepareViewLayoutUpdate, checkViewPrepareInput, compileViewFilterSchema, buildViewFilter, encodeNativeViewFilterDateRights, withNativeFilterDateSource, validateViewFilter, finishViewFilter, resolveJsonProperty, checkViewCreateInput, buildViewCreate, finishViewCreate, isViewCreateInput, JsonSchemaValidationError, encodeUatViewCreate, encodeUatView, defaultViewColumns, prepareBasicList, prepareFields, validateFormWire, WORKFLOW_BUILDER_PHASES, validateResourceContents, datePickerTimeZoneResource, PUBLIC_FORM_SECTION_SAMPLE, LIST_FORM_SECTION_SAMPLE, viewCreateFields, decodeUatLayoutMetadataRead, encodeUatViewLayoutUpdate, prepareListViewColumns, encodeUatViewColumns, hasCalculatedFieldFormula, DATA_LIST_FIELD_METADATA, validateListFieldCreateRules, decodeFieldLookupSources, selectFieldAdditions, DOCUMENT_SAMPLE_PATH, getFormActions, applyFormActionArtifact, isFieldWriteAcknowledgement, encodeFormUpdate, encodeForm, encodeFormDisplay, prepareCompleteForm, prepareForm, prepareStandardListDefaultForm, prepareCompleteFormUpdate, prepareFormFieldInsertion, prepareFormDisplay, decodeNotification, matchesNotificationSender, notificationSamplePath, notificationDateFields, encodeNotification, prepareNotification, prepareNotificationUpdate, normalizeWorkflowAgentInputs, NativeChildRuntimeError, NativeAgentArtifactSource, resolveNativeJsonSerializerPolicy, NativeJsonDomNode, NativeJsonDomObject, nativeContextFramesJsonType, nativeContextScopeChainJsonType, nativePlanRefJsonType, NativeTodoStatus, serializeNativeJsonString, nativeTaskRuntimeState, NativePlanConfirmationStatus, nativePlanRefEquals, nativeAIJsonStorageOptions, NativeToolExecutionStatus, NativeToolRecoveryWait, NativeToolExecutionErrorValue, NativeChildAgentSequence, NativeToolChildAgentWaitItem, NativeToolChildAgentWait, nativeJsonDomTypes, nativeListObject, filterSequence, mapNativeListSequence, readNativeWorkflowNodeStencil, findNativeWorkflowDirectTaskOutcomeRoutingErrors, NativeWorkflowNodeLayoutFlowTopology, NativeWorkflowNodeLayoutGateways, NativeWorkflowNodeLayoutWrapping, NativeWorkflowNodeLayoutRejection, NativeWorkflowNodeLayoutOverlays, NativeWorkflowNodeLayoutGatewayRouting, NativeWorkflowNodeLayoutObstacleRouting, NativeWorkflowNodeLayoutReverseRouting, anyNativeListSequence, nativeWorkflowLayoutAliasOf, nativeWorkflowNodeHeight, NativeJsonDomValue, setNativeWorkflowNodeLayoutCoordinate, concatNativeListSequence, NativeWorkflowStructuredGatewayMergeRegion, nativeWorkflowNodeCenterX, nativeWorkflowNodeCenterY, nativeWorkflowNodeWidth, NativeJsonDomArray, nativeListEnumerable, nativeWorkflowNodeTop, materializeNativeWorkflowGuidFields, NativeWorkflowWrappedLevelSlot, NativeWorkflowAlignedRouteOrientation, NativeJsonDomHashContext, workflowExpressionHtmlEncode, readNativeWorkflowNodeBuildContract, tryReadNativeJsonDecimal, WORKFLOW_VARIABLE_SCHEMA, initializeWorkflowDefinition, evaluateWorkflowFormulaSubmission, prepareApprovalWorkflowDefinition, prepareApprovalWorkflowUpdate, prepareScheduledWorkflowUpdate, LIST_WORKFLOW_RESOURCE_PATHS, requireFixedResources, decodePublicForm, encodePublicForm, prepareCompletePublicForm, preparePublicForm, prepareCompletePublicFormUpdate, requirePublicFormTitlesWithoutReadback, dataListLookupSourceIssue, collectFieldLookupBindings, allocateStandardListDefaultFormControls, nativeJsonNodeDeepEquals, NativeServicePortalDefinitionValidator, NativeServicePortalResourceConstants, verifyPortalBasicPatch, preparePortalSettings, APP_SCHEMA_PATHS, PORTAL_SETTINGS_RESOURCE_PATHS, topologicalOrder, validateAppWorkspace, validateAppIdentity, documentReadBody, validateDocumentMetadata, DocumentLibraryFacade, decodeDocumentList, decodeDocumentLayout, DOCUMENT_LAYOUT_CARRIER_PATH, encodeDocument, validateFormReportResources, projectReportVariables, validateFormReportSource, prepareFormReport, validateRealSourceFormReportResources, isDashboardSystemField, isActiveDataReportSourceField, dashboardStorageType, validateDashboardTableSource, validateDataReportGraphSource, dataReportGraphStorageType, dataReportCalculatedSourceType, prepareDataReport, prepareDataReportUpdate, DASHBOARD_RESOURCE_REQUIREMENTS, validateDashboardResources, dashboardResourceRequirements, prepareDashboardPage, prepareDashboardPageUpdate, DASHBOARD_BAR_CHART_SCHEMA, DASHBOARD_DATA_LIST_SCHEMA, DASHBOARD_PIE_CHART_SCHEMA, dashboardActionSteps, dashboardOptionalControls, prepareAkAgentCreate, prepareAkAgentUpdate, decodeAppBaseline, validateAppBaseline, validateCustomCode, readControlSchemaBehavior, validateWorkflowPermissionSnapshot, workflowIdentifier, formReportViewSample, formReportListViewSample, NativeDesignPlanAgentTypes, validatePermissionConfiguration, readNativeAkAgentDefinition, NativeAkAgentUpdatePlan, validateCompleteNativeAkAgentArtifact, compileNativeJsonSchemaRaw, prepareKnowledgeDefinition, compileNativeFilterOutputSchema, prepareCompleteCustomServiceSave, prepareCustomServiceDefinitionSave, customServiceFromHost, validatePermissionApplication, nativeNodeObject, completeNativeAkAgentSelectedSourceBindings, prepareCompleteNativeAkAgentSelectedSource, initializeCompleteNativeAkAgentListBindings, initializeCompleteNativeAkAgentDocumentSettings, validateHostModelOptions, updateListMetadata, normalizeDataListFieldDefault, datePickerMode, configureDataListFields, validateSpecifiedDatePickerDefault, ListFieldFormulaError, validateDataListFieldRules, validateCalculatedFieldFormulas, evaluateListNotificationMetadata, validateNotificationDelivery, validateNotificationRules, NativeChildAgentStartMode, nativeTaskStep, NativeTaskStatus, NativeSuspendReason, __template, nativeControlFormulaArtifactJsonType, emptyNativeContextScope, NativeJsonDictionary, resolveNativeWorkflowDelegatedIntent, tryCreateNativeWorkflowFormContextFrame, writeNativeWorkflowFormContextFrame, readNativeWorkflowFormContextFrame, NativeJsonParseError, readNativeContextFrame, nativeControlExpressionArtifactJsonType, nativeListAgentFrameFromDefinition, frame, readNativeFormDefinition, validateNativeFormControlTypeName, nativeFormSchemaTypesContain, buildNativeControlToolContract, buildNativeTogglePanelControlToolContract, applyNativeFormControlRunContextDefaults, publishNativeFormControlNode, nativeFormTraverse, nativeFormDomView, nativeFormDomNode, NativeFormTreeVisitAction, nativeControlSortingProducerContextJsonType, isNativeFormAnalyticsControlType, prepareNativeFormControlReplacement, nativeWorkflowControlSchemaContextJsonType, nativeControlStyleParentFrameKind, nativeControlStyleParentContextJsonType, projectNativeFormControlDetails, parseNativeFormControlBuildContract, buildNativeFormCodeInitialDefinition, buildNativeFormFormulaInitialDefinition, parseNativeFormControlRequest, resolveNativeFormControlAgentType, isNativeFormAgentProperty, setNativeFormControlOneRow, applyNativeFormControlOverrides, applyNativeFormControlPresentationDefaults, readNativeFormRequiredString, NativeFormJsonPointer, NativeDirectFormulaBuildError, nativeDataListInfoDefinitionJsonType, nativeDataListFieldDefinitionJsonType, nativeListFlowMappingInfoJsonType, nativeDataListPublicFormInfoJsonType, nativeDataListLayoutDefinitionJsonType, nativeListReminderMetadataJsonType, nativeListTriggerBindingJsonType, findNativeFormControlLocation, findNativeFormRequiredControl, readNativeFormParentId, NativeFormPropertySchemaCore, validateNativeWorkflowFormPropertyIssues, prepareNativeLegacyFormControlForEdit, nativeLookupControlAttrs, resolveNativeLookupControlSourceFields, validateNativeLookupListBindings, NativeLookupControlFieldError, applyNativeControlToolOverrides, resolveNativeFormRoot, evaluateEmbeddedSchema, formPointerSet, NativeDesignPlanBaselineContextCore, NativeAkAgentBaselineComponent, NativeAkAgentBaselineDirectory, NativeDesignPlanBaselineFrame, nativeDesignPlanJsonPolicy, nativeFormulaWorkflowFrameValue, readNativeFormulaWorkflowFrame, NativeDesignerClientToolBridgeCore, nativeDesignerClientToolBridgeMaxResultBytes, NativeDesignerClientToolOptions, NativeDesignerClientToolCall, nativeDesignerJsonPayloadWireOptions, NativeDesignerClientToolStatus, NativeJsonDocument, NativeControlOperationKind, NativeCollectionSceneToolSupport, initializeCompleteDashboardForm, regenerateInsertedControlIds, validateControlIds, WorkflowGraphValidationError, prepareLocalApprovalWorkflow, FormMutationError, CodexHostAdapter };
