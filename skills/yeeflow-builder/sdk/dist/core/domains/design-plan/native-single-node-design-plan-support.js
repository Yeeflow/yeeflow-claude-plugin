import { nativeListObject as n, nativeListEnumerable, anyNativeListSequence as any, mapNativeListSequence as select, filterNativeListSequence as where } from '../list/native-definition-projection.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeFormReportViewRequirementJsonType, nativeDataReportPlanFlowJsonType } from './native-model-json.js';
import { nativeDesignObjectRefJsonType } from './native-models.js';
/** Complete DesignPlanAgentTypes constants, including the original Docment spelling. */
export class NativeDesignPlanAgentTypes {
    constructor() { }
    static App = 'AppPlanAgent';
    static ApprovalWorkflow = 'ApprovalWorkflowPlanAgent';
    static ScheduledWorkflow = 'ScheduledWorkflowPlanAgent';
    static ListWorkflow = 'ListWorkflowPlanAgent';
    static DataList = 'DataListPlanAgent';
    static DocumentLibrary = 'DocmentLibraryPlanAgent';
    static Dashboard = 'DashboardPlanAgent';
    static FormReport = 'FormReportPlanAgent';
    static DataReport = 'DataReportPlanAgent';
    static DataListField = 'DataListFieldPlanAgent';
    static AkAgent = 'AkAgentPlanAgent';
    static Knowledge = 'KnowledgePlanAgent';
    static Connection = 'ConnectionPlanAgent';
    static CustomService = 'CustomServicePlanAgent';
    static ServicePortal = 'ServicePortalPlanAgent';
    static All = [NativeDesignPlanAgentTypes.App, NativeDesignPlanAgentTypes.ApprovalWorkflow, NativeDesignPlanAgentTypes.ScheduledWorkflow, NativeDesignPlanAgentTypes.ListWorkflow, NativeDesignPlanAgentTypes.DataList, NativeDesignPlanAgentTypes.DocumentLibrary, NativeDesignPlanAgentTypes.Dashboard, NativeDesignPlanAgentTypes.FormReport, NativeDesignPlanAgentTypes.DataReport, NativeDesignPlanAgentTypes.DataListField, NativeDesignPlanAgentTypes.AkAgent, NativeDesignPlanAgentTypes.Knowledge, NativeDesignPlanAgentTypes.ServicePortal, NativeDesignPlanAgentTypes.CustomService, NativeDesignPlanAgentTypes.Connection];
}
export const nativeDesignPlanAgentTypesAll = NativeDesignPlanAgentTypes.All;
/** Complete three directly required records from DesignPlanTools.cs:245–312. References are retained without cloning. */
export class NativeAppConfigurationDraft {
    Title;
    Summary;
    Markdown;
    ResourceRefs;
    constructor(Title, Summary, Markdown, ResourceRefs) {
        this.Title = Title;
        this.Summary = Summary;
        this.Markdown = Markdown;
        this.ResourceRefs = ResourceRefs;
    }
}
export class NativePlanChildDraft {
    Kind;
    Key;
    RequirementRefs;
    PlannerAgentType;
    DependsOn;
    TargetRef;
    Configuration;
    ConnectionType = null;
    DeleteConnection = null;
    ServicePortalOperation = null;
    constructor(Kind, Key, RequirementRefs, PlannerAgentType = null, DependsOn = null, TargetRef = null, Configuration = null, values = {}) {
        this.Kind = Kind;
        this.Key = Key;
        this.RequirementRefs = RequirementRefs;
        this.PlannerAgentType = PlannerAgentType;
        this.DependsOn = DependsOn;
        this.TargetRef = TargetRef;
        this.Configuration = Configuration;
        Object.assign(this, values);
    }
}
export class NativePlanNodeDraft {
    Title;
    Summary;
    Markdown;
    ResourceRefs;
    Children;
    WorkflowKey;
    FormReportName;
    DataReportName;
    FormReportFieldKeys;
    FormReportFieldNames;
    FormReportViews;
    DataReportFlow;
    ServicePortalSections = null;
    ServicePortalDomain = null;
    ServicePortalType = null;
    ServicePortalStatus = null;
    SkipPublish = false;
    ConnectionConfiguration = null;
    DataListPermissions = null;
    DataListDeletionTargets = null;
    DataListAdditionalChanges = null;
    DataListFieldReplacements = null;
    WorkflowPermissions = null;
    WorkflowReportSource = null;
    ComponentPermissions = null;
    ReportViews = [];
    AccessAppResourceSources = null;
    CallApiConnections = null;
    AkAgentType = null;
    AkAgentModel = null;
    AkAgentModelAllowTemperature = null;
    AkAgentUpdate = null;
    constructor(Title, Summary, Markdown, ResourceRefs, Children = null, WorkflowKey = null, FormReportName = null, DataReportName = null, FormReportFieldKeys = null, FormReportFieldNames = null, FormReportViews = null, DataReportFlow = null, values = {}) {
        this.Title = Title;
        this.Summary = Summary;
        this.Markdown = Markdown;
        this.ResourceRefs = ResourceRefs;
        this.Children = Children;
        this.WorkflowKey = WorkflowKey;
        this.FormReportName = FormReportName;
        this.DataReportName = DataReportName;
        this.FormReportFieldKeys = FormReportFieldKeys;
        this.FormReportFieldNames = FormReportFieldNames;
        this.FormReportViews = FormReportViews;
        this.DataReportFlow = DataReportFlow;
        Object.assign(this, values);
    }
}
export function resolveNativeAppPlanRequirements(tree, node, submitted) {
    if (n(node).ParentNodeId === null)
        return submitted;
    if (!any(n(tree).Nodes, parent => n(parent).NodeId === node.ParentNodeId)
        || n(node.RequirementRefs).length === 0 || new Set(nativeListEnumerable(node.RequirementRefs)).size !== node.RequirementRefs.length)
        throw new NativeChildRuntimeError('InvalidDataException', 'The child plan has invalid assigned requirement references.');
    return Array.from(select(node.RequirementRefs, id => {
        const matches = Array.from(where(n(tree.Revision).Requirements, requirement => n(requirement).Id === id));
        if (matches.length !== 1)
            throw new NativeChildRuntimeError('InvalidDataException', `Assigned requirement '${id ?? ''}' is missing or ambiguous.`);
        return matches[0];
    }));
}
/** Original directly called ValidateValue. Full Validate/ValidateDraftAsync remain with the AkAgent owner. */
export function validateNativeAkAgentTemperatureValue(temperature, allowTemperature) {
    if (!Number.isFinite(temperature) || temperature < 0 || temperature > 2)
        throw new NativeChildRuntimeError('InvalidDataException', '/Draft/Model/Temperature: must be a number between 0 and 2.');
    if (allowTemperature !== true)
        throw new NativeChildRuntimeError('InvalidDataException', "Temperature changes require the selected model's authoritative AllowTemperature=true.");
}
/** Complete JSON descriptors of all three Source records. Actual full deletion DTO descriptors are supplied by their sole owner. */
export function createNativePlanDraftJsonTypes(dependencies, models, deletionTarget, fieldReplacement) {
    const string = { kind: 'string' }, list = (element) => ({ kind: 'array', element });
    const create = (name, members) => ({ kind: 'object',
        name: 'Akmii.AIBuilder.Engine.DesignPlans.' + name, constructorParameters: true, members });
    const content = [{ name: 'Title', type: string }, { name: 'Summary', type: string }, { name: 'Markdown', type: string },
        { name: 'ResourceRefs', type: list(nativeDesignObjectRefJsonType) }];
    const AppConfigurationDraft = create('AppConfigurationDraft', content);
    const PlanChildDraft = create('PlanChildDraft', [{ name: 'Kind', type: string }, { name: 'Key', type: string },
        { name: 'RequirementRefs', type: list(string) }, { name: 'PlannerAgentType', type: string }, { name: 'DependsOn', type: list(string) },
        { name: 'TargetRef', type: nativeDesignObjectRefJsonType }, { name: 'Configuration', type: AppConfigurationDraft },
        { name: 'ConnectionType', type: { kind: 'int32', nullable: true }, constructorParameter: false },
        { name: 'DeleteConnection', type: { kind: 'boolean', nullable: true }, constructorParameter: false },
        { name: 'ServicePortalOperation', type: string, constructorParameter: false }]);
    const contractMembers = new Map(models.Contract.members.map(member => [member.name, member]));
    const init = (name, type = contractMembers.get(name).type, arrayDefault = false) => ({ name, type, constructorParameter: false, ...(arrayDefault ? { defaultValue: [] } : {}) });
    const PlanNodeDraft = create('PlanNodeDraft', [...content, { name: 'Children', type: list(PlanChildDraft) },
        { name: 'WorkflowKey', type: string }, { name: 'FormReportName', type: string }, { name: 'DataReportName', type: string },
        { name: 'FormReportFieldKeys', type: list(string) }, { name: 'FormReportFieldNames', type: list(string) },
        { name: 'FormReportViews', type: list(nativeFormReportViewRequirementJsonType) }, { name: 'DataReportFlow', type: nativeDataReportPlanFlowJsonType },
        init('ServicePortalSections', dependencies.ServicePortalSections), init('ServicePortalDomain'), init('ServicePortalType'), init('ServicePortalStatus'),
        init('WorkflowReportSource'), init('SkipPublish'), init('ConnectionConfiguration'), init('DataListPermissions'), init('DataListDeletionTargets', list(deletionTarget)),
        init('DataListAdditionalChanges', list(string)), init('DataListFieldReplacements', list(fieldReplacement)), init('WorkflowPermissions'),
        init('ComponentPermissions'), init('ReportViews', undefined, true), init('AccessAppResourceSources'), init('CallApiConnections'),
        init('AkAgentType'), init('AkAgentModel'), init('AkAgentModelAllowTemperature'), init('AkAgentUpdate', dependencies.AkAgentUpdatePlan)]);
    return { PlanNodeDraft, PlanChildDraft, AppConfigurationDraft };
}
/** Original code-side Description attributes; Tool input-schema registration remains a separate owning Source batch. */
export const nativePlanDraftSourceDescriptions = {
    "PlanNodeDraft": {
        "WorkflowKey": "Exact immutable key for new root Approval or Scheduled Workflows. Null for other domains, List Workflows, or existing targets.",
        "DataReportFlow": "Data Report only: complete semantic component graph, ordered output fields and merge keys, matching the Markdown tables. Not a Resource JSON definition.",
        "ServicePortalSections": "Service Portal only: approved group, default-group, resource and view changes matching Markdown. Null properties preserve existing values. Supply an object even when all properties are null. LoginAuths and field definitions are unsupported.",
        "SkipPublish": "Skip publication as explicitly requested; false keeps default behavior. Parent true applies to publishable descendants. Copilot deployment is controlled independently by copilotDeployments. Include the effective choice in Markdown.",
        "ConnectionConfiguration": "Connection only: Type, Name, Description and Config matching the selected Type branch. DefaultHeaders and CustomParams use key/value string-pair arrays in this tool only. Null Config fields mean no change. Name and the required non-empty Type 6 (OpenAI API) Description may be user-provided or AI-generated; other Types use an empty Description on creation. Omit ID. Keep credentials out of displayed Markdown. Missing/invalid fields prevent plan completion.",
        "DataListPermissions": "Data List/Document Library: explicitly requested permission changes only; null means no change, including on creation. Null roles preserve access; an empty array clears that role. All is allowed only as the sole Read/Write identity, never Manage. Use trusted identities; currentApplicationGroup:true only for application groups.",
        "DataListDeletionTargets": "Data List only: explicitly requested direct child deletions, each with its exact existing ID from the fixed baseline. Never include listInfo, the list itself, or nested controls/nodes. Null or empty means no deletion.",
        "DataListAdditionalChanges": "Only when dataListDeletionTargets is nonempty and the request also includes creates/edits beyond deletion: verbatim excerpts of those additional changes. Otherwise leave null or empty, including ordinary create/update and deletion-only requests. Never include cascade adjustments, assumptions, or invented operations. Each excerpt must occur in a fixed user input source.",
        "DataListFieldReplacements": "Data List replacement only: map each explicitly deleted oldFieldId to the new field's approved newInternalName. List required formulaRulePaths (calculated, prefix.variable, suffix.variable) so deletion waits for complete formulas. Preserve existing view positions and form control identities while rebinding. Requires deletion targets and verbatim additional changes.",
        "WorkflowPermissions": "Approval Workflow only: explicitly requested submit and/or view-application audiences. Null preserves an audience; null workflowPermissions means no permission change. Use confirmed identity IDs and group scopes, never names as IDs. Include the same access decisions in Markdown.",
        "WorkflowReportSource": "Approval Workflow only when a dependent Form Report needs its variables: exact immutable workflow key and final reportable fields with exact v_/vlist_ keys, names and types. Exclude system fields; [] means system fields only.",
        "ComponentPermissions": "Dashboard/Data Report/Form Report only: explicitly requested component permissions, separate from view settings. Null properties retain current access; DirectGrants replaces the entire direct role membership. Dashboard: IsRestricted and Read grants. Reports: BreakInherit, Read/Manage grants, Export (Disabled/AllViewers/Selected). Group Ref may identify an approved application user-groups dependency. Null means no permission operation; include requested access in Markdown.",
        "ReportViews": "Form/Data Report views requiring configuration, including standard/default views with requested sorting, columns, filtering, access or type-specific settings. [] only for unchanged/pure defaults. Preserve every approved setting and complete business requirement.",
        "AccessAppResourceSources": "AkAgent Access App Resources only: application scope resolved by search_apps and selected resource metadata from get_app_components. Freeze WorkspaceId/AppId/ListSetId and Resources (category, actual id/name, workflow key for approvalForms). Use empty Resources for all/no-access modes; never invent identities or copy sample IDs. Required when configuring subtype 10. Keep technical IDs out of displayed Markdown.",
        "CallApiConnections": "AkAgent only: non-secret Call API connection query details for execution. Omit from displayed Markdown.",
        "AkAgentType": "AkAgent application component only: required resource type, 0 for AI Agent or 1 for Copilot. Preserve the baseline type on update.",
        "AkAgentModel": "AI Agent/Copilot only: exact approved Model configuration. Platform Type is the outer provider key and Id is the inner model key from list_ai_agent_models, not the nested metadata Id. Required for an explicit model or Temperature change. Omit Reasoning for unsupported models. Include requested Temperature only when the selected model's queried AllowTemperature=true. This is selected configuration, not raw query results or Call API ConnectionDetails.",
        "AkAgentModelAllowTemperature": "AI Agent/Copilot only: copy AllowTemperature from the authoritative metadata of the exact model selected in akAgentModel, including its provider/connection identity. True permits the requested Temperature; false or null does not. Never infer true from the provider or model name.",
        "AkAgentUpdate": "Agent/Copilot update only: freeze the exact mutation scope from the fixed baseline. updatedPaths lists metadata JSON Pointers (e.g. /Draft/Prompt, /IconUrl/b; never /Draft, Components, identity or host scope). removedComponentIds and editedComponentIds are disjoint existing IDs. addedComponents lists approved Type/SubType/Name, without generated IDs. Include all dependent changes; empty arrays mean no operation. Omit for creation."
    },
    "PlanChildDraft": {
        "Configuration": "Complete application configuration authored by AppPlanAgent. Required for application setting sections; null for delegated resource plans.",
        "ConnectionType": "Required for every new ConnectionPlanAgent child: exact numeric Type fixed in the plan. Resolve an unclear Type before submitting the parent plan. Null for editing, deletion or other planners. Engine loads only that Type's Config schema before the child's first model request.",
        "DeleteConnection": "True only for explicitly requested deletion of an existing Connection. Supply its exact targetRef; leave connectionType null. Null or false for creation, editing and other resource kinds. The child plans only deletion, without Config or credential validation.",
        "ServicePortalOperation": "Service Portal child only: create for a new Portal, update for the current application's existing Portal. Set targetRef to null; Engine binds an update. Null for other children."
    },
    "AppConfigurationDraft": {}
};
