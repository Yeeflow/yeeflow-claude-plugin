import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
/** Complete Source OriginalImageReader.cs positional record, preserving the original Int64 size. */
export class NativeOriginalImageInfo {
    MediaType;
    SizeBytes;
    Width;
    Height;
    ContentHash;
    constructor(MediaType, SizeBytes, Width, Height, ContentHash) {
        this.MediaType = MediaType;
        this.SizeBytes = SizeBytes;
        this.Width = Width;
        this.Height = Height;
        this.ContentHash = ContentHash;
    }
}
/** Complete original structural file parser. Endian readers are actual BinaryPrimitives operations. */
export class NativeImageFileFacts {
    Binary;
    constructor(Binary) {
        this.Binary = Binary;
    }
    Read(bytes) {
        if (this.IsPng(bytes)) {
            const size = this.Png(bytes);
            return { MediaType: 'image/png', ...size };
        }
        if (this.StartsWith(bytes, [0xff, 0xd8])) {
            const size = this.Jpeg(bytes);
            return { MediaType: 'image/jpeg', ...size };
        }
        if (this.StartsWith(bytes, [0, 0, 1, 0])) {
            const size = this.Ico(bytes);
            return { MediaType: 'image/x-icon', ...size };
        }
        throw this.Invalid('Unsupported original image format; only PNG, JPEG and ICO are supported.');
    }
    StartsWith(bytes, prefix) {
        if (bytes.length < prefix.length)
            return false;
        for (let i = 0; i < prefix.length; i++)
            if (bytes[i] !== prefix[i])
                return false;
        return true;
    }
    IsPng(bytes) { return this.StartsWith(bytes, [137, 80, 78, 71, 13, 10, 26, 10]); }
    Png(bytes) {
        if (bytes.length < 45 || this.Big(bytes.subarray(8)) !== 13 || !this.StartsWith(bytes.subarray(12, 16), [73, 72, 68, 82]))
            throw this.Invalid();
        const size = this.Positive(this.Big(bytes.subarray(16)), this.Big(bytes.subarray(20)));
        let data = false;
        for (let offset = 8; offset <= bytes.length - 12;) {
            const length = this.Big(bytes.subarray(offset));
            if (length > bytes.length - offset - 12)
                throw this.Invalid();
            const count = length, type = bytes.subarray(offset + 4, offset + 8);
            if (this.Crc(bytes.subarray(offset + 4, offset + count + 8)) !== this.Big(bytes.subarray(offset + count + 8)))
                throw this.Invalid();
            if (offset !== 8 && this.StartsWith(type, [73, 72, 68, 82]))
                throw this.Invalid();
            if (this.StartsWith(type, [73, 68, 65, 84]) && count > 0)
                data = true;
            offset += count + 12;
            if (this.StartsWith(type, [73, 69, 78, 68])) {
                if (!data || count !== 0 || offset !== bytes.length)
                    throw this.Invalid();
                return size;
            }
        }
        throw this.Invalid();
    }
    Jpeg(bytes) {
        let offset = 2, size = null, scan = false;
        while (offset < bytes.length) {
            if (bytes[offset++] !== 0xff)
                throw this.Invalid();
            while (offset < bytes.length && bytes[offset] === 0xff)
                offset++;
            if (offset === bytes.length)
                throw this.Invalid();
            const marker = bytes[offset++];
            if (marker === 0xd9) {
                if (scan && size !== null && offset === bytes.length)
                    return size;
                throw this.Invalid();
            }
            if (marker === 0 || marker === 0xd8 || marker >= 0xd0 && marker <= 0xd7 || offset > bytes.length - 2)
                throw this.Invalid();
            const length = this.Binary.ReadUInt16BigEndian(bytes.subarray(offset));
            if (length < 2 || length > bytes.length - offset)
                throw this.Invalid();
            if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
                if (length < 8 || length !== 8 + 3 * bytes[offset + 7])
                    throw this.Invalid();
                const found = this.Positive(this.Binary.ReadUInt16BigEndian(bytes.subarray(offset + 5)), this.Binary.ReadUInt16BigEndian(bytes.subarray(offset + 3)));
                if (size !== null && (size.Width !== found.Width || size.Height !== found.Height))
                    throw this.Invalid();
                size = found;
            }
            offset += length;
            if (marker !== 0xda)
                continue;
            if (size === null)
                throw this.Invalid();
            scan = true;
            while (offset < bytes.length - 1) {
                if (bytes[offset] !== 0xff) {
                    offset++;
                    continue;
                }
                let next = offset + 1;
                while (next < bytes.length && bytes[next] === 0xff)
                    next++;
                if (next === bytes.length)
                    throw this.Invalid();
                if (bytes[next] === 0 || bytes[next] >= 0xd0 && bytes[next] <= 0xd7) {
                    offset = next + 1;
                    continue;
                }
                break;
            }
        }
        throw this.Invalid();
    }
    Ico(bytes) {
        if (bytes.length < 6)
            throw this.Invalid();
        const count = this.Binary.ReadUInt16LittleEndian(bytes.subarray(4));
        if (count === 0 || count > (bytes.length - 6) / 16)
            throw this.Invalid();
        const entries = [];
        for (let i = 0; i < count; i++) {
            const entry = bytes.subarray(6 + 16 * i, 6 + 16 * i + 16), w = entry[0] === 0 ? 256 : entry[0], h = entry[1] === 0 ? 256 : entry[1];
            const length = this.Binary.ReadUInt32LittleEndian(entry.subarray(8)), offset = this.Binary.ReadUInt32LittleEndian(entry.subarray(12));
            if (entry[3] !== 0 || offset < 6 + 16 * count || offset > bytes.length || length === 0 || length > bytes.length - offset)
                throw this.Invalid();
            entries.push({ Offset: offset, Length: length, Width: w, Height: h });
        }
        const distinct = [];
        for (const entry of entries) {
            let seen = false;
            for (const prior of distinct)
                if (entry.Offset === prior.Offset && entry.Length === prior.Length && entry.Width === prior.Width && entry.Height === prior.Height) {
                    seen = true;
                    break;
                }
            if (!seen)
                distinct.push(entry);
        }
        let width = 0, height = 0, previousEnd = 6 + 16 * count;
        for (const { Offset: offset, Length: length, Width: w, Height: h } of distinct.sort((a, b) => a.Offset - b.Offset)) {
            if (offset < previousEnd)
                throw this.Invalid();
            previousEnd = offset + length;
            const image = bytes.subarray(offset, offset + length);
            if (this.IsPng(image)) {
                const size = this.Png(image);
                if (size.Width !== w || size.Height !== h)
                    throw this.Invalid();
            }
            else {
                if (image.length < 40 || this.Binary.ReadUInt32LittleEndian(image) < 40 || this.Binary.ReadUInt32LittleEndian(image) > image.length
                    || this.Binary.ReadInt32LittleEndian(image.subarray(4)) !== w || this.Binary.ReadInt32LittleEndian(image.subarray(8)) !== 2 * h)
                    throw this.Invalid();
                const bits = this.Binary.ReadUInt16LittleEndian(image.subarray(14));
                if (![1, 4, 8, 16, 24, 32].includes(bits) || image.length < 40 + (Math.floor((w * bits + 31) / 32) * 4) * h)
                    throw this.Invalid();
            }
            width = Math.max(width, w);
            height = Math.max(height, h);
        }
        return { Width: width, Height: height };
    }
    Big(bytes) { return this.Binary.ReadUInt32BigEndian(bytes); }
    Positive(width, height) {
        if (width > 0 && width <= 2147483647 && height > 0 && height <= 2147483647)
            return { Width: width, Height: height };
        throw this.Invalid();
    }
    Invalid(message = 'Original image is malformed or truncated.') { return new NativeChildRuntimeError('InvalidDataException', message); }
    Crc(bytes) {
        let crc = 0xffffffff;
        for (const byte of bytes) {
            crc = (crc ^ byte) >>> 0;
            for (let bit = 0; bit < 8; bit++)
                crc = ((crc >>> 1) ^ ((crc & 1) === 0 ? 0 : 0xedb88320)) >>> 0;
        }
        return (~crc) >>> 0;
    }
}
