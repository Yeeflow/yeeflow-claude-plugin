/** All original DataReportDraft.cs records, including post-constructor defaults and Operation.TargetKey. */
export class NativeDataReportDraftMetadata {
    Name;
    Description;
    Schedules;
    ScheduleTimes;
    constructor(Name, Description, Schedules, ScheduleTimes) {
        this.Name = Name;
        this.Description = Description;
        this.Schedules = Schedules;
        this.ScheduleTimes = ScheduleTimes;
    }
}
export class NativeDataReportGraphDraft {
    DraftId;
    Resource;
    Nodes;
    Operations;
    ResourceHash = '';
    BaselineResourceHash = null;
    Mutations = [];
    constructor(DraftId, Resource, Nodes, Operations) {
        this.DraftId = DraftId;
        this.Resource = Resource;
        this.Nodes = Nodes;
        this.Operations = Operations;
    }
}
export class NativeDataReportDraftMutation {
    Kind;
    TargetKey;
    ChangedProperties;
    constructor(Kind, TargetKey, ChangedProperties) {
        this.Kind = Kind;
        this.TargetKey = TargetKey;
        this.ChangedProperties = ChangedProperties;
    }
}
export class NativeDataReportDraftNode {
    NodeId;
    Stencil;
    Inputs;
    Fields;
    SourceFields;
    constructor(NodeId, Stencil, Inputs, Fields, SourceFields) {
        this.NodeId = NodeId;
        this.Stencil = Stencil;
        this.Inputs = Inputs;
        this.Fields = Fields;
        this.SourceFields = SourceFields;
    }
}
export class NativeDataReportDraftField {
    Id;
    Name;
    Type;
    Rules;
    constructor(Id, Name, Type, Rules) {
        this.Id = Id;
        this.Name = Name;
        this.Type = Type;
        this.Rules = Rules;
    }
}
export class NativeDataReportDraftOperation {
    NodeId;
    Kind;
    FieldId;
    ChildRunId;
    AppliedContentHash;
    RequirementHash;
    Mode;
    constructor(NodeId, Kind, FieldId = null, ChildRunId = null, AppliedContentHash = null, RequirementHash = null, Mode = 'create') {
        this.NodeId = NodeId;
        this.Kind = Kind;
        this.FieldId = FieldId;
        this.ChildRunId = ChildRunId;
        this.AppliedContentHash = AppliedContentHash;
        this.RequirementHash = RequirementHash;
        this.Mode = Mode;
    }
    get TargetKey() { return this.FieldId === null ? this.NodeId : `${this.NodeId ?? ''}/${this.FieldId}`; }
}
