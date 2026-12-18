import { nativeDesignObjectRefEquals } from '../../../contracts/native-design-object-ref.js';
import { nativePlanRefEquals } from '../../../contracts/native-task-runtime-state.js';
export { nativeDesignObjectRefEquals, nativePlanRefEquals };
const plans = 'Akmii.AIBuilder.Engine.DesignPlans.';
export const NativeDesignPlanStatus = { Draft: 0n, ReadyForReview: 1n, AwaitingApproval: 2n, Approved: 3n, Superseded: 4n, Cancelled: 5n, Failed: 6n };
export const NativeDesignPlanNodeStatus = { Declared: 0n, Generating: 1n, Finalized: 2n, Failed: 3n };
function enumType(name, values) {
    return { kind: 'clr-enum', name: plans + name, enumName: name, underlying: 'int32', flags: false,
        fields: Object.entries(values).map(([name, value]) => ({ name, value })),
        converter: { allowStrings: true, allowNumbers: true, namingPolicy: 'none' } };
}
export const nativeDesignPlanStatusJsonType = enumType('DesignPlanStatus', NativeDesignPlanStatus);
export const nativeDesignPlanNodeStatusJsonType = enumType('DesignPlanNodeStatus', NativeDesignPlanNodeStatus);
export const nativeDesignObjectRefJsonType = { kind: 'object', name: plans + 'DesignObjectRef', constructorParameters: true,
    members: [{ name: 'Kind', type: { kind: 'string' } }, { name: 'Id', type: { kind: 'string' } }] };
export function nativePlanRefGetHashCode(reference, primitives) {
    return primitives.CombineStrings(reference.RevisionId, reference.NodeId);
}
export function createNativePlanRef(RevisionId, NodeId, ContentHash = '') { return { RevisionId, NodeId, ContentHash }; }
export class NativeRequirementSource {
    Id;
    Kind;
    Text;
    constructor(Id, Kind, Text) {
        this.Id = Id;
        this.Kind = Kind;
        this.Text = Text;
    }
}
export class NativeDesignRequirement {
    Id;
    SourceRefs;
    SourceText;
    NormalizedMeaning;
    Status;
    constructor(Id, SourceRefs, SourceText, NormalizedMeaning, Status) {
        this.Id = Id;
        this.SourceRefs = SourceRefs;
        this.SourceText = SourceText;
        this.NormalizedMeaning = NormalizedMeaning;
        this.Status = Status;
    }
}
export class NativeWorkflowReportField {
    Key;
    Name;
    Type;
    SetBy;
    constructor(Key, Name, Type, SetBy = null) {
        this.Key = Key;
        this.Name = Name;
        this.Type = Type;
        this.SetBy = SetBy;
    }
}
export class NativeWorkflowReportSource {
    WorkflowKey;
    Fields;
    constructor(WorkflowKey, Fields) {
        this.WorkflowKey = WorkflowKey;
        this.Fields = Fields;
    }
}
/** Complete DesignPlans/DataReportPlanFlow.cs pure positional records. */
export class NativeDataReportPlanField {
    Key;
    Name;
    constructor(Key, Name) {
        this.Key = Key;
        this.Name = Name;
    }
}
export class NativeDataReportPlanJoinKey {
    Left;
    Right;
    constructor(Left, Right) {
        this.Left = Left;
        this.Right = Right;
    }
}
export class NativeDataReportPlanJoin {
    Kind;
    MergeFields;
    Keys;
    constructor(Kind, MergeFields, Keys) {
        this.Kind = Kind;
        this.MergeFields = MergeFields;
        this.Keys = Keys;
    }
}
export class NativeDataReportPlanComponent {
    Key;
    Name;
    Type;
    Inputs;
    Fields;
    SourceListId;
    Join;
    DistinctKeys;
    GroupKeys;
    constructor(Key, Name, Type, Inputs, Fields, SourceListId = null, Join = null, DistinctKeys = null, GroupKeys = null) {
        this.Key = Key;
        this.Name = Name;
        this.Type = Type;
        this.Inputs = Inputs;
        this.Fields = Fields;
        this.SourceListId = SourceListId;
        this.Join = Join;
        this.DistinctKeys = DistinctKeys;
        this.GroupKeys = GroupKeys;
    }
}
export class NativeDataReportPlanFlow {
    Components;
    constructor(Components) {
        this.Components = Components;
    }
}
export class NativeWorkflowPermissionSave {
    Target;
    Configuration;
    Status;
    constructor(Target, Configuration, Status) {
        this.Target = Target;
        this.Configuration = Configuration;
        this.Status = Status;
    }
}
export class NativeDataListPermissionSave {
    Target;
    Configuration;
    Status;
    constructor(Target, Configuration, Status) {
        this.Target = Target;
        this.Configuration = Configuration;
        this.Status = Status;
    }
}
export class NativeResourcePermissionSave {
    Target;
    Configuration;
    Status;
    constructor(Target, Configuration, Status) {
        this.Target = Target;
        this.Configuration = Configuration;
        this.Status = Status;
    }
}
/** Complete HostServices/AppPublication.cs DTOs, including native unnamed enum values and the deployment receipt. */
export const NativeAppPublishKind = { Workflow: 0n, DataReport: 1n, AIAgent: 2n, Copilot: 3n, CustomService: 4n, CopilotDeployment: 5n };
export const NativeAppPublishStatus = { Published: 0n, Failed: 1n, Unknown: 2n };
export class NativeAppPublishRequest {
    ResourceType;
    ResourceId;
    DeploymentCategory;
    constructor(ResourceType, ResourceId, DeploymentCategory = null) {
        this.ResourceType = ResourceType;
        this.ResourceId = ResourceId;
        this.DeploymentCategory = DeploymentCategory;
    }
}
export class NativeAppPublishError {
    Code;
    Message;
    Retryable;
    constructor(Code, Message, Retryable = false) {
        this.Code = Code;
        this.Message = Message;
        this.Retryable = Retryable;
    }
}
export class NativeAppPublishResult {
    Status;
    Error;
    constructor(Status, Error = null) {
        this.Status = Status;
        this.Error = Error;
    }
}
export class NativeAppPublication {
    Request;
    Result;
    DeploymentResult;
    constructor(Request, Result, DeploymentResult = null) {
        this.Request = Request;
        this.Result = Result;
        this.DeploymentResult = DeploymentResult;
    }
}
export class NativeDesignPlanNestedWorkflowResult {
    PlanRef;
    RunId;
    WorkflowId;
    DefinitionHash;
    constructor(PlanRef, RunId, WorkflowId, DefinitionHash) {
        this.PlanRef = PlanRef;
        this.RunId = RunId;
        this.WorkflowId = WorkflowId;
        this.DefinitionHash = DefinitionHash;
    }
}
export class NativeDesignPlanSaveResult {
    RunId;
    ObjectRef;
    constructor(RunId, ObjectRef) {
        this.RunId = RunId;
        this.ObjectRef = ObjectRef;
    }
}
export class NativeDesignPlanTree {
    Revision;
    Nodes;
    constructor(Revision, Nodes) {
        this.Revision = Revision;
        this.Nodes = Nodes;
    }
}
export function createNativeDesignPlanContract(values = {}) {
    return { ServicePortalSections: null, ServicePortalDomain: null, ServicePortalType: null, ServicePortalStatus: null, DeleteConnection: false,
        SkipPublish: false, ConnectionConfiguration: null, ConnectionType: null, ConnectionSchemaResources: null, AccessAppResourceSources: null,
        Baseline: null, TargetRef: null, CallApiConnections: null, AkAgentType: null, AkAgentModel: null, AkAgentModelAllowTemperature: null,
        AkAgentUpdate: null, CopilotDeployment: null, CopilotDeployments: null, DataListPermissions: null, DataListDeletion: null,
        ContractVersion: '1.0', WorkflowMode: null, WorkflowKey: null, WorkflowReportSource: null, WorkflowPermissions: null, ComponentPermissions: null,
        FormReportName: null, FormReportFieldKeys: null, FormReportFieldNames: null, FormReportViews: null, DataReportName: null,
        DataReportFlow: null, ReportViews: null, ResourceRefs: [], ...values };
}
export function createNativeDesignPlanGenerationState(values = {}) {
    return { RootRunId: 0n, InputEpoch: 0, ActiveRuns: new Map(), RepairCounts: new Map(), CardMessageId: null, PublicationReceipt: null, ...values };
}
export function createNativeDesignPlanExecutionState(values = {}) {
    return { NestedWorkflowResults: new Map(), Operations: new Map(), PreparedAppSettings: new Map(), Status: 'NotStarted', ActiveRootRunId: null,
        ReservedObjectIds: new Map(), SavedObjects: new Map(), ...values };
}
export function createNativeDesignPlanRevision(clock, values) {
    const Generation = createNativeDesignPlanGenerationState(), Execution = createNativeDesignPlanExecutionState();
    const CreatedAt = clock.UtcNow(), UpdatedAt = clock.UtcNow();
    return { Baselines: null, Sources: [], Requirements: [], TargetRef: null, Generation, Execution, Status: NativeDesignPlanStatus.Draft,
        TreeHash: null, CardMessageId: null, ApprovedByUserId: null, ApprovedAt: null, BasedOnRevisionId: null, VersionNo: 0n, CreatedAt, UpdatedAt, ...values };
}
export function createNativeDesignPlanNode(values) {
    return { ParentNodeId: null, SortOrder: 0, Status: NativeDesignPlanNodeStatus.Declared, Title: '', Summary: '', Markdown: '',
        Contract: createNativeDesignPlanContract(), PlanningDependsOn: [], ExecutionDependsOn: [], RequirementRefs: [],
        InputHash: null, ContentHash: null, ProducerRunId: null, VersionNo: 0n, ...values };
}
export function createNativeDesignPlanOperationRecord(values) {
    return { ResourceRef: null, PreparedDefinition: null, RequestHash: null, SavedDefinition: null, Verification: null, Publications: null,
        WorkflowPermissions: null, DataListPermissions: null, ComponentPermissions: null, PermissionsApplied: false, ...values };
}
