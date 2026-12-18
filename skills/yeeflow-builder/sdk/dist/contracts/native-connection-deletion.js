/** Complete HostServices/ConnectionDeletionRequest.cs positional sealed record. */
export class NativeConnectionDeletionReceipt {
    Phase;
    Verification;
    constructor(Phase, Verification = null) {
        this.Phase = Phase;
        this.Verification = Verification;
    }
}
export const nativeConnectionDeletionReceiptJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.ConnectionDeletionReceipt', constructorParameters: true,
    members: [{ name: 'Phase', type: { kind: 'string' } }, { name: 'Verification', type: { kind: 'string' } }],
};
