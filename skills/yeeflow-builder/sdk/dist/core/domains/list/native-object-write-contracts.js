import { NativeDataListObjectWriteMode } from './native-definition.js';
/** Complete original HostServices object-write records. Generic definitions and Int64 sample IDs remain whole. */
export class NativeDataListObjectWrite {
    Mode;
    Definition;
    DeleteIds;
    constructor(Mode, Definition = null, DeleteIds = null) {
        this.Mode = Mode;
        this.Definition = Definition;
        this.DeleteIds = DeleteIds;
    }
}
export class NativeDataListObjectReceipt {
    ListId;
    ObjectId;
    constructor(ListId, ObjectId) {
        this.ListId = ListId;
        this.ObjectId = ObjectId;
    }
}
export class NativeDataListSampleRecord {
    Values;
    Id;
    constructor(Values, Id) {
        this.Values = Values;
        this.Id = Id;
    }
}
export class NativeDataListSampleBatch {
    Records;
    constructor(Records) {
        this.Records = Records;
    }
}
export class NativeDataListFieldChanges {
    Upserts;
    Deletes;
    constructor(Upserts = null, Deletes = null) {
        this.Upserts = Upserts;
        this.Deletes = Deletes;
    }
}
export class NativeDataListWriteDefinition {
    ListInfo;
    Fields;
    constructor(ListInfo, Fields = null) {
        this.ListInfo = ListInfo;
        this.Fields = Fields;
    }
}
