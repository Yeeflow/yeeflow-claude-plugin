export class NativeWorkflowWrappedLevelSlot {
    Row;
    Column;
    RowLength;
    constructor(Row, Column, RowLength) {
        this.Row = Row;
        this.Column = Column;
        this.RowLength = RowLength;
    }
}
export class NativeWorkflowStructuredGatewayBranch {
    StartId;
    Path;
    constructor(StartId, Path) {
        this.StartId = StartId;
        this.Path = Path;
    }
}
export class NativeWorkflowStructuredGatewayRegion {
    GatewayId;
    JoinId;
    Branches;
    constructor(GatewayId, JoinId, Branches) {
        this.GatewayId = GatewayId;
        this.JoinId = JoinId;
        this.Branches = Branches;
    }
}
export class NativeWorkflowStructuredGatewayMergeRegion {
    SplitId;
    GatewayId;
    SourceIds;
    constructor(SplitId, GatewayId, SourceIds) {
        this.SplitId = SplitId;
        this.GatewayId = GatewayId;
        this.SourceIds = SourceIds;
    }
}
export class NativeWorkflowRoutePoint {
    X;
    Y;
    constructor(X, Y) {
        this.X = X;
        this.Y = Y;
    }
}
export var NativeWorkflowAlignedRouteOrientation;
(function (NativeWorkflowAlignedRouteOrientation) {
    NativeWorkflowAlignedRouteOrientation[NativeWorkflowAlignedRouteOrientation["Horizontal"] = 0] = "Horizontal";
    NativeWorkflowAlignedRouteOrientation[NativeWorkflowAlignedRouteOrientation["Vertical"] = 1] = "Vertical";
})(NativeWorkflowAlignedRouteOrientation || (NativeWorkflowAlignedRouteOrientation = {}));
export class NativeWorkflowAxisBand {
    Start;
    End;
    constructor(Start, End) {
        this.Start = Start;
        this.End = End;
    }
}
export class NativeWorkflowLayoutRect {
    Left;
    Top;
    Right;
    Bottom;
    constructor(Left, Top, Right, Bottom) {
        this.Left = Left;
        this.Top = Top;
        this.Right = Right;
        this.Bottom = Bottom;
    }
}
export class NativeWorkflowNodePositionAdjustment {
    Alias;
    PreviousX;
    PreviousY;
    X;
    Y;
    constructor(Alias, PreviousX, PreviousY, X, Y) {
        this.Alias = Alias;
        this.PreviousX = PreviousX;
        this.PreviousY = PreviousY;
        this.X = X;
        this.Y = Y;
    }
}
export class NativeWorkflowTerminalRoute {
    SourceId;
    TargetId;
    Segments;
    constructor(SourceId, TargetId, Segments) {
        this.SourceId = SourceId;
        this.TargetId = TargetId;
        this.Segments = Segments;
    }
}
export class NativeWorkflowAlignedFlowRoute {
    Flow;
    SourceId;
    TargetId;
    Source;
    Target;
    DirectSegments;
    Blockers;
    Vertical;
    constructor(Flow, SourceId, TargetId, Source, Target, DirectSegments, Blockers, Vertical) {
        this.Flow = Flow;
        this.SourceId = SourceId;
        this.TargetId = TargetId;
        this.Source = Source;
        this.Target = Target;
        this.DirectSegments = DirectSegments;
        this.Blockers = Blockers;
        this.Vertical = Vertical;
    }
}
export class NativeWorkflowOccupiedRoute {
    ComponentIndex;
    SourceId;
    TargetId;
    Segments;
    constructor(ComponentIndex, SourceId, TargetId, Segments) {
        this.ComponentIndex = ComponentIndex;
        this.SourceId = SourceId;
        this.TargetId = TargetId;
        this.Segments = Segments;
    }
}
export class NativeWorkflowRouteSegment {
    Start;
    End;
    constructor(Start, End) {
        this.Start = Start;
        this.End = End;
    }
    get IsHorizontal() { return Math.abs(this.Start.Y - this.End.Y) <= 1; }
    get IsVertical() { return Math.abs(this.Start.X - this.End.X) <= 1; }
    get MinX() { return Math.min(this.Start.X, this.End.X); }
    get MaxX() { return Math.max(this.Start.X, this.End.X); }
    get MinY() { return Math.min(this.Start.Y, this.End.Y); }
    get MaxY() { return Math.max(this.Start.Y, this.End.Y); }
    get Length() { return Math.abs(this.End.X - this.Start.X) + Math.abs(this.End.Y - this.Start.Y); }
}
/** Only this internal record is emitted by original LayoutAsync; private working records are never serialized there. */
export const nativeWorkflowNodePositionAdjustmentJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodesLayoutTool+WorkflowNodePositionAdjustment', constructorParameters: true,
    members: [{ name: 'Alias', type: { kind: 'string' } },
        ...['PreviousX', 'PreviousY', 'X', 'Y'].map(name => ({ name, type: { kind: 'double' } }))],
};
