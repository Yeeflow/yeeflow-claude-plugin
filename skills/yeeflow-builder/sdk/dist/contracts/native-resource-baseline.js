/** Entire original positional ResourceBaselineRef record; the referenced resource is the complete shared record. */
export class NativeResourceBaselineRef {
    OwnerRevisionId;
    BaselineId;
    ResourceRef;
    ContentHash;
    constructor(OwnerRevisionId, BaselineId, ResourceRef, ContentHash) {
        this.OwnerRevisionId = OwnerRevisionId;
        this.BaselineId = BaselineId;
        this.ResourceRef = ResourceRef;
        this.ContentHash = ContentHash;
    }
}
