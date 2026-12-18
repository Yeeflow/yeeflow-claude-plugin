import { isBuilderWhitespace } from '../contracts/text.js';
/** Complete Models/AIBuilderImageLimits.cs constant. */
export const nativeBuilderImageMaxSizeBytes = 10 * 1024 * 1024;
/** Entire original attachment record and both internal inspection properties. */
export class NativeBuilderImageAttachment {
    Primitives;
    Url;
    Id;
    Name;
    MediaType;
    SizeBytes;
    Width;
    Height;
    ContentHash;
    constructor(Primitives, values) {
        this.Primitives = Primitives;
        this.Url = values.Url;
        this.Id = values.Id;
        this.Name = values.Name;
        this.MediaType = values.MediaType;
        this.SizeBytes = values.SizeBytes;
        this.Width = values.Width === undefined ? null : values.Width;
        this.Height = values.Height === undefined ? null : values.Height;
        this.ContentHash = values.ContentHash === undefined ? null : values.ContentHash;
    }
    get HasInspectionHash() {
        const hash = this.ContentHash;
        if (hash === null || hash.length !== 64)
            return false;
        for (let index = 0; index < hash.length; index++)
            if (!this.Primitives.UriIsHexDigit(hash[index]))
                return false;
        return true;
    }
    get HasCompleteInspection() {
        if (!this.HasInspectionHash)
            return false;
        const size = this.SizeBytes;
        if (size === null || size <= 0n || size > BigInt(nativeBuilderImageMaxSizeBytes))
            return false;
        const width = this.Width;
        if (width === null || width <= 0)
            return false;
        const height = this.Height;
        if (height === null || height <= 0)
            return false;
        const mediaType = this.MediaType;
        return mediaType !== null && !isBuilderWhitespace(mediaType);
    }
    With(values) {
        return new NativeBuilderImageAttachment(this.Primitives, { ...this, ...values });
    }
}
export const nativeBuilderImageAttachmentJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Models.AIBuilderImageAttachment', constructorParameters: true, members: [
        ...['Url', 'Id', 'Name', 'MediaType'].map(name => ({ name, type: { kind: 'string' } })),
        { name: 'SizeBytes', type: { kind: 'int64', nullable: true } },
        { name: 'Width', type: { kind: 'int32', nullable: true }, defaultValue: null },
        { name: 'Height', type: { kind: 'int32', nullable: true }, defaultValue: null },
        { name: 'ContentHash', type: { kind: 'string' }, ignore: 'null', constructorParameter: false },
    ],
};
