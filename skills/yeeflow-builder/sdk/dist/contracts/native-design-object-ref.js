/** Complete DesignPlans/DesignPlanModels.cs DesignObjectRef positional record. */
export class NativeDesignObjectRef {
    Kind;
    Id;
    constructor(Kind, Id) {
        this.Kind = Kind;
        this.Id = Id;
    }
}
/** Original sealed-record value equality, including CLR null reference members. */
export function nativeDesignObjectRefEquals(left, right) {
    return left === right || left !== null && right !== null && left.Kind === right.Kind && left.Id === right.Id;
}
