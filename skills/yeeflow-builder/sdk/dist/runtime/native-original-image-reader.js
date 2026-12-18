import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeImageFileFacts, NativeOriginalImageInfo, nativeBuilderImageMaxSizeBytes, nativeListObject as n, anyNativeListSequence as any } from '../core/index.js';
function invalid(message, inner) {
    const error = new NativeChildRuntimeError('InvalidDataException', message);
    if (inner !== undefined)
        error.cause = inner;
    return error;
}
/** Entire original reader, including client setup, DNS validation callback and all disposal/filter boundaries. */
export class NativeOriginalImageReader {
    Client;
    Primitives;
    Facts;
    constructor(Client, Primitives, Facts) {
        this.Client = Client;
        this.Primitives = Primitives;
        this.Facts = Facts;
    }
    /** The owner creates this once at the original static initialization point; no eager alternate client is created. */
    static CreateDefault(primitives, facts) {
        return new NativeOriginalImageReader(this.CreateClient(primitives), primitives, facts);
    }
    async ReadAsync(url, cancellationToken) {
        const p = this.Primitives, parsed = p.TryCreateAbsoluteUri(url), uri = parsed.Uri;
        if (!parsed.Success || p.UriScheme(n(uri)) !== 'https' || !p.UriIsDefaultPort(n(uri)) || n(p.UriUserInfo(n(uri))).length !== 0 || n(p.UriFragment(n(uri))).length !== 0
            || !['Dns', 'IPv4', 'IPv6'].includes(p.UriHostNameType(n(uri))))
            throw invalid('Original image URL must use public HTTPS on port 443, without credentials or fragments.');
        const literal = p.TryParseIPAddress(n(p.UriHost(n(uri))).replace(/^[\[\]]+|[\[\]]+$/g, ''));
        if (literal.Success && !NativeOriginalImageReader.IsPublic(n(literal.Address), p))
            throw invalid('Original image URL must use public HTTPS on port 443, without credentials or fragments.');
        const timeout = p.CreateLinkedTokenSource(cancellationToken);
        try {
            p.CancelAfterSeconds(timeout, 20);
            try {
                const request = p.CreateGetRequest(n(uri));
                try {
                    const response = await p.SendResponseHeadersReadAsync(this.Client, request, p.TimeoutToken(timeout));
                    try {
                        if (!p.IsSuccessStatusCode(n(response)))
                            throw invalid(`Original image could not be read (HTTP ${p.FormatCurrentCultureInt32(p.StatusCode(n(response)))}); redirects are not followed.`);
                        if (any(p.ContentEncoding(p.Content(n(response))), encoding => encoding !== 'identity'))
                            throw invalid('Original image must be returned without HTTP content encoding.');
                        const length = p.ContentLength(p.Content(n(response)));
                        if (length !== null && length > BigInt(nativeBuilderImageMaxSizeBytes))
                            throw this.TooLarge();
                        const stream = await p.ReadAsStreamAsync(p.Content(n(response)), p.TimeoutToken(timeout));
                        try {
                            const bytes = p.CreateMemoryStream();
                            try {
                                const buffer = new Uint8Array(81920);
                                while (true) {
                                    const read = await p.ReadAsync(n(stream), buffer, 0, Math.min(buffer.length, nativeBuilderImageMaxSizeBytes + 1 - Number(p.MemoryLength(bytes))), p.TimeoutToken(timeout));
                                    if (read === 0)
                                        break;
                                    p.MemoryWrite(bytes, buffer, 0, read);
                                    if (p.MemoryLength(bytes) > BigInt(nativeBuilderImageMaxSizeBytes))
                                        throw this.TooLarge();
                                }
                                if (length !== null && length !== p.MemoryLength(bytes))
                                    throw invalid('Original image response was incomplete or has an inconsistent Content-Length.');
                                const facts = this.Facts.Read(p.MemoryGetBuffer(bytes).subarray(0, Number(p.MemoryLength(bytes))));
                                const hash = p.SHA256HexLower(p.MemoryGetBuffer(bytes).subarray(0, Number(p.MemoryLength(bytes))));
                                return new NativeOriginalImageInfo(facts.MediaType, p.MemoryLength(bytes), facts.Width, facts.Height, hash);
                            }
                            finally {
                                p.DisposeMemory(bytes);
                            }
                        }
                        finally {
                            if (stream !== null)
                                await p.DisposeStreamAsync(stream);
                        }
                    }
                    finally {
                        if (response !== null)
                            p.DisposeResponse(response);
                    }
                }
                finally {
                    p.DisposeRequest(request);
                }
            }
            catch (error) {
                if (p.ExceptionIs(error, 'OperationCanceledException') && !p.IsCancellationRequested(cancellationToken))
                    throw invalid('Reading the original image timed out.');
                if (p.ExceptionIs(error, 'HttpRequestException') || p.ExceptionIs(error, 'IOException'))
                    throw invalid('Original image could not be read.', error);
                throw error;
            }
        }
        finally {
            p.DisposeTimeout(timeout);
        }
    }
    TooLarge() { return invalid(`Original image exceeds ${this.Primitives.FormatCurrentCultureInt64(BigInt(nativeBuilderImageMaxSizeBytes))} bytes (10 MiB).`); }
    static CreateClient(p) {
        const handler = p.CreateSocketsHttpHandler();
        p.SetAllowAutoRedirect(handler, false);
        p.SetUseCookies(handler, false);
        p.SetUseProxy(handler, false);
        p.SetConnectTimeoutSeconds(handler, 10);
        p.SetPooledConnectionLifetimeMinutes(handler, 2);
        p.SetConnectCallback(handler, async (context, ct) => {
            const addresses = await p.GetHostAddressesAsync(p.EndPointHost(p.DnsEndPoint(context)), ct);
            if (n(addresses).length === 0 || any(addresses, address => !NativeOriginalImageReader.IsPublic(n(address), p)))
                throw new NativeChildRuntimeError('HttpRequestException', 'Image URL resolves to a non-public network address.');
            const socket = p.CreateStreamTcpSocket();
            try {
                await p.SocketConnectAsync(socket, addresses, p.EndPointPort(p.DnsEndPoint(context)), ct);
                return p.CreateNetworkStream(socket, true);
            }
            catch (error) {
                p.DisposeSocket(socket);
                throw error;
            }
        });
        const client = p.CreateHttpClient(handler);
        p.SetHttpClientTimeoutInfinite(client);
        return client;
    }
    static IsPublic(address, p) {
        if (p.IsIPv4MappedToIPv6(address))
            return this.IsPublic(p.MapToIPv4(address), p);
        if (p.IsLoopback(address))
            return false;
        const b = p.GetAddressBytes(address);
        if (p.AddressFamily(address) === 'InterNetwork')
            return !(b[0] === 0 || b[0] === 10 || b[0] === 127 || b[0] >= 224
                || b[0] === 100 && b[1] >= 64 && b[1] <= 127 || b[0] === 169 && b[1] === 254 || b[0] === 172 && b[1] >= 16 && b[1] <= 31
                || b[0] === 192 && (b[1] === 168 || b[1] === 0 && (b[2] === 0 || b[2] === 2) || b[1] === 88 && b[2] === 99)
                || b[0] === 198 && (b[1] === 18 || b[1] === 19 || b[1] === 51 && b[2] === 100) || b[0] === 203 && b[1] === 0 && b[2] === 113);
        return p.AddressFamily(address) === 'InterNetworkV6' && (b[0] & 0xe0) === 0x20 && !(b[0] === 0x20 && b[1] === 0x02)
            && !(b[0] === 0x20 && b[1] === 0x01 && (b[2] < 2 || b[2] === 0x0d && b[3] === 0xb8));
    }
}
/** Source static-type state: create this namespace once at the actual CLR type initialization boundary.
 * Its Default is the same reader on every access. Binding timing stays with the existing host lifecycle.
 */
export class NativeOriginalImageReaderSource {
    Default;
    constructor(primitives, facts) { this.Default = NativeOriginalImageReader.CreateDefault(primitives, facts); }
}
