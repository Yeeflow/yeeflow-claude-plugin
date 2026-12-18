/** Complete original DomainDesignerAddress positional record and wire property names. */
export class NativeDomainDesignerAddress {
    Kind;
    Id;
    constructor(Kind, Id) {
        this.Kind = Kind;
        this.Id = Id;
    }
}
export const nativeDomainDesignerAddressJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DomainDesignerAddress', constructorParameters: true,
    members: [{ name: 'Kind', jsonName: 'kind', type: { kind: 'string' } }, { name: 'Id', jsonName: 'id', type: { kind: 'string' } }] };
export class NativeDomainDesignerGraphImpact {
    TargetNodeId;
    AffectedNodes;
    constructor(TargetNodeId, AffectedNodes) {
        this.TargetNodeId = TargetNodeId;
        this.AffectedNodes = AffectedNodes;
    }
}
export class NativeDomainDesignerOperationState {
    Target;
    Requirement;
    Version;
    Phase;
    NodeId;
    Baseline;
    Revision;
    Candidate;
    Receipt;
    Summary;
    constructor(Target, Requirement, values = {}) {
        this.Target = Target;
        this.Requirement = Requirement;
        this.Version = values.Version === undefined ? 1 : values.Version;
        this.Phase = values.Phase === undefined ? 'Reading' : values.Phase;
        this.NodeId = values.NodeId === undefined ? null : values.NodeId;
        this.Baseline = values.Baseline === undefined ? null : values.Baseline;
        this.Revision = values.Revision === undefined ? null : values.Revision;
        this.Candidate = values.Candidate === undefined ? null : values.Candidate;
        this.Receipt = values.Receipt === undefined ? null : values.Receipt;
        this.Summary = values.Summary === undefined ? null : values.Summary;
    }
    With(values) {
        return new NativeDomainDesignerOperationState(values.Target === undefined ? this.Target : values.Target, values.Requirement === undefined ? this.Requirement : values.Requirement, { ...this, ...values });
    }
}
export const nativeDomainDesignerOperationStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DomainDesignerOperationState', members: [
        { name: 'Version', type: { kind: 'int32' }, defaultValue: 1 }, { name: 'Phase', type: { kind: 'string' }, defaultValue: 'Reading' },
        { name: 'Target', type: nativeDomainDesignerAddressJsonType, required: true }, { name: 'Requirement', type: { kind: 'string' }, required: true },
        { name: 'NodeId', type: { kind: 'string', nullable: true } }, { name: 'Baseline', type: { kind: 'json-element', nullable: true } },
        { name: 'Revision', type: { kind: 'string', nullable: true } }, { name: 'Candidate', type: { kind: 'json-element', nullable: true } },
        { name: 'Receipt', type: { kind: 'json-element', nullable: true } }, { name: 'Summary', type: { kind: 'string', nullable: true } },
    ] };
