/** Complete original DesignPlanReader.cs positional records. */
export class NativeDesignPlanDirectory {
    RevisionId;
    TreeHash;
    RootNode;
    constructor(RevisionId, TreeHash, RootNode) {
        this.RevisionId = RevisionId;
        this.TreeHash = TreeHash;
        this.RootNode = RootNode;
    }
}
export class NativeDesignPlanDirectoryNode {
    NodeId;
    Kind;
    Title;
    Summary;
    ContentHash;
    Children;
    constructor(NodeId, Kind, Title, Summary, ContentHash, Children) {
        this.NodeId = NodeId;
        this.Kind = Kind;
        this.Title = Title;
        this.Summary = Summary;
        this.ContentHash = ContentHash;
        this.Children = Children;
    }
}
export class NativeDesignPlanNodeDetail {
    RevisionId;
    TreeHash;
    NodeId;
    ContentHash;
    Kind;
    Title;
    Summary;
    Markdown;
    constructor(RevisionId, TreeHash, NodeId, ContentHash, Kind, Title, Summary, Markdown) {
        this.RevisionId = RevisionId;
        this.TreeHash = TreeHash;
        this.NodeId = NodeId;
        this.ContentHash = ContentHash;
        this.Kind = Kind;
        this.Title = Title;
        this.Summary = Summary;
        this.Markdown = Markdown;
    }
}
const text = { kind: 'string' };
const record = (name, names) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.' + name,
    constructorParameters: true, members: names.map(name => ({ name, type: text })) });
export const nativeDesignPlanDirectoryNodeJsonType = record('DesignPlanDirectoryNode', ['NodeId', 'Kind', 'Title', 'Summary', 'ContentHash']);
nativeDesignPlanDirectoryNodeJsonType.members = [...nativeDesignPlanDirectoryNodeJsonType.members,
    { name: 'Children', type: { kind: 'array', element: nativeDesignPlanDirectoryNodeJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } }];
const directory = record('DesignPlanDirectory', ['RevisionId', 'TreeHash']);
export const nativeDesignPlanDirectoryJsonType = { ...directory,
    members: [...directory.members, { name: 'RootNode', type: nativeDesignPlanDirectoryNodeJsonType }] };
export const nativeDesignPlanNodeDetailJsonType = record('DesignPlanNodeDetail', ['RevisionId', 'TreeHash', 'NodeId', 'ContentHash', 'Kind', 'Title', 'Summary', 'Markdown']);
