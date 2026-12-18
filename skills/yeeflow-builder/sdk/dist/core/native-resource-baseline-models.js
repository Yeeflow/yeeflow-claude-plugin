/** Original initializers execute even if an object initializer later supplies CapturedAt. */
export function createNativeResourceBaseline(values, clock) {
    const capturedAt = clock.UtcNow();
    return { ApplicationSection: null, FormatVersion: '1.0', CapturedAt: capturedAt, ...values };
}
export function createNativeResourceBaselineRefJsonType(designObjectRefType) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.ResourceBaselineRef', constructorParameters: true, members: [
            { name: 'OwnerRevisionId', type: { kind: 'string' } }, { name: 'BaselineId', type: { kind: 'string' } },
            { name: 'ResourceRef', type: designObjectRefType }, { name: 'ContentHash', type: { kind: 'string' } },
        ] };
}
/** The caller supplies the actual constructor's default UTC value; static/shared timestamps are not defaults. */
export function createNativeResourceBaselineJsonType(designObjectRefType, capturedAtDefault) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.ResourceBaseline', constructorParameters: false, members: [
            { name: 'BaselineId', type: { kind: 'string' }, required: true }, { name: 'ResourceRef', type: designObjectRefType, required: true },
            { name: 'ApplicationSection', type: { kind: 'string' } }, { name: 'TenantId', type: { kind: 'int64' }, required: true },
            { name: 'ChatId', type: { kind: 'int64' }, required: true }, { name: 'AppId', type: { kind: 'int32' }, required: true },
            { name: 'ListSetId', type: { kind: 'string' }, required: true }, { name: 'FormatVersion', type: { kind: 'string' }, defaultValue: '1.0' },
            { name: 'CapturedAt', type: { kind: 'date-time-offset' }, defaultValue: capturedAtDefault },
            { name: 'Definition', type: { kind: 'json-element' }, required: true }, { name: 'ContentHash', type: { kind: 'string' }, required: true },
        ] };
}
