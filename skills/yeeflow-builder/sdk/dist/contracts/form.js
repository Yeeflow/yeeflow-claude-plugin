/** Pre-rc.50 field bindings carry the earlier acknowledgement label. Neither proves a readback. */
export function isFieldWriteAcknowledgement(proof) {
    return proof === 'WriteAcknowledged' || proof === 'ReceiptConfirmedIdentity';
}
