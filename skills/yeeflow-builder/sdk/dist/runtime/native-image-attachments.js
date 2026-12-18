import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeBuilderImageAttachment, NativeRequirementSource, nativeDesignPlanJsonPolicy, hashNativeDesignPlanValue, nativeListObject as n, nativeListEnumerable as sequence, filterNativeListSequence as where, anyNativeListSequence as any } from '../core/index.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
/** Entire Source AIBuilderImageAttachments, preserving authoritative inspection and record equality. */
export class NativeBuilderImageAttachments {
    Primitives;
    Framework;
    static SourceKind = 'user-attachments';
    static InspectedSourceKind = 'inspected-image-attachments';
    constructor(Primitives, Framework) {
        this.Primitives = Primitives;
        this.Framework = Framework;
    }
    Read(input) {
        let document;
        try {
            document = new NativeJsonDocument(input);
        }
        catch (error) {
            if (this.Primitives.ExceptionIs(error, 'JsonException'))
                return [];
            throw error;
        }
        try {
            const root = document.rootElement;
            if (root.valueKind !== 'Object')
                return [];
            const files = root.tryGetProperty('file');
            if (files?.valueKind !== 'Array')
                return [];
            const result = [];
            for (const file of files.enumerateArray()) {
                if (file.valueKind !== 'Object')
                    continue;
                const url = this.Text(file, 'imgUrl');
                if (url === null || isBuilderWhitespace(url))
                    continue;
                const item = file.tryGetProperty('info'), info = item?.valueKind === 'Object' ? item : file, name = this.Text(info, 'name');
                let mediaType = this.Text(file, 'mediaType') ?? this.Text(info, 'mediaType') ?? this.Text(info, 'contentType');
                if (mediaType === null) {
                    const extension = this.Primitives.ToLowerInvariant(this.Primitives.PathGetExtension(name ?? url));
                    mediaType = extension === '.png' ? 'image/png' : extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg' : extension === '.ico' ? 'image/x-icon'
                        : extension === '.gif' ? 'image/gif' : extension === '.webp' ? 'image/webp' : null;
                }
                const size = this.Size(info) ?? this.Size(file);
                result.push(new NativeBuilderImageAttachment(this.Primitives.Attachment, { Url: trimBuilderWhitespace(url), Id: this.Text(info, 'id'), Name: name,
                    MediaType: mediaType === null ? null : this.Primitives.ToLowerInvariant(trimBuilderWhitespace(mediaType)), SizeBytes: size,
                    Width: this.Dimension(info, 'width') ?? this.Dimension(file, 'width'), Height: this.Dimension(info, 'height') ?? this.Dimension(file, 'height') }));
            }
            return result;
        }
        finally {
            document.dispose();
        }
    }
    FromSources(sources) {
        // Source GroupBy preserves first-seen key order and every element's original order.
        const groups = new Map();
        for (const source of sequence(sources))
            for (const image of this.ReadSource(source)) {
                const key = n(image).Url, group = groups.get(key);
                if (group === undefined)
                    groups.set(key, [image]);
                else
                    group.push(image);
            }
        const images = [];
        for (const group of groups.values()) {
            // Original Grouping implements IList: LastOrDefault(predicate) scans backwards and stops at its first match.
            let last = null;
            for (let index = group.length - 1; index >= 0; index--)
                if (n(group[index]).HasCompleteInspection) {
                    last = n(group[index]);
                    break;
                }
            images.push(last ?? n(group[0]));
        }
        return images;
    }
    ReadSource(source) {
        if (n(source).Kind === 'agent-answer')
            return this.Read(source.Text);
        if (source.Kind !== NativeBuilderImageAttachments.SourceKind && source.Kind !== NativeBuilderImageAttachments.InspectedSourceKind)
            return [];
        let images;
        try {
            images = this.Primitives.Deserialize(source.Text, this.Primitives.AttachmentArrayType, nativeDesignPlanJsonPolicy) ?? [];
        }
        catch (error) {
            if (!this.Primitives.ExceptionIs(error, 'JsonException'))
                throw error;
            const invalid = new NativeChildRuntimeError('InvalidDataException', 'Image attachment source is invalid JSON.');
            invalid.cause = error;
            throw invalid;
        }
        if (any(images, image => image === null || image.Url === null || isBuilderWhitespace(image.Url)))
            throw new NativeChildRuntimeError('InvalidDataException', 'Image attachment source contains an invalid image reference.');
        if (source.Kind === NativeBuilderImageAttachments.InspectedSourceKind)
            return images;
        return (function* () { for (const image of sequence(images))
            yield n(image).With({ ContentHash: null }); })();
    }
    async InspectSourcesAsync(sources, reader, ct, refresh = false) {
        const inspected = [];
        for (const image of this.FromSources(sources)) {
            if (!refresh && image.HasCompleteInspection)
                continue;
            const facts = await n(reader).ReadAsync(image.Url, ct);
            inspected.push(image.With({ MediaType: facts.MediaType, SizeBytes: facts.SizeBytes, Width: facts.Width, Height: facts.Height, ContentHash: facts.ContentHash }));
        }
        if (inspected.length === 0)
            return sources;
        const data = this.Primitives.Serialize(inspected, this.Primitives.AttachmentArrayType, nativeDesignPlanJsonPolicy);
        const source = new NativeRequirementSource('image-inspection:' + hashNativeDesignPlanValue(data, { kind: 'string' }), NativeBuilderImageAttachments.InspectedSourceKind, data);
        return any(sources, item => n(item).Id === source.Id) ? sources : [...sequence(sources), source];
    }
    async CaptureAsync(context, ct) {
        const images = [...this.Read(n(n(context).Task).TaskInput)];
        if (context.ExecutionStore !== null) {
            const checkpoint = await context.ExecutionStore.GetCheckpointAsync(context.Task.TenantId, context.Task.RunId, ct);
            if (checkpoint !== null)
                for (const message of where(checkpoint.Messages, message => this.Framework.ChatRoleEquals(this.Framework.Role(message), this.Framework.UserRole())))
                    for (const content of sequence(this.Framework.Contents(message))) {
                        const text = this.Framework.AsTextContent(content);
                        if (text !== null)
                            images.push(...this.Read(this.Framework.Text(text)));
                    }
        }
        const distinct = [];
        for (const image of images) {
            let found = false;
            for (const prior of distinct)
                if (this.ImageEquals(prior, image)) {
                    found = true;
                    break;
                }
            if (!found)
                distinct.push(image);
        }
        return distinct;
    }
    Text(value, key) {
        if (value.valueKind !== 'Object')
            return null;
        const item = value.tryGetProperty(key);
        return item?.valueKind === 'String' ? item.getString() : null;
    }
    Size(value) {
        const size = value.tryGetProperty('fileSize');
        if (size === undefined)
            return null;
        const parsed = this.Primitives.TryParseInt64InvariantNone(size.toString());
        return parsed.Success ? parsed.Value : null;
    }
    Dimension(value, key) {
        const dimension = value.tryGetProperty(key);
        if (dimension === undefined)
            return null;
        const parsed = this.Primitives.TryParseInt32InvariantNone(dimension.toString());
        return parsed.Success ? parsed.Value : null;
    }
    ImageEquals(left, right) {
        return left === right || left.Url === right.Url && left.Id === right.Id && left.Name === right.Name && left.MediaType === right.MediaType && left.SizeBytes === right.SizeBytes
            && left.Width === right.Width && left.Height === right.Height && left.ContentHash === right.ContentHash;
    }
}
