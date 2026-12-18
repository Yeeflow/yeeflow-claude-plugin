// UriSyntax default parser flags and cache, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
export const NativeUriSyntaxFlags = {
    None: 0, MustHaveAuthority: 1, OptionalAuthority: 2, MayHaveUserInfo: 4, MayHavePort: 8,
    MayHavePath: 0x10, MayHaveQuery: 0x20, MayHaveFragment: 0x40, AllowEmptyHost: 0x80,
    AllowUncHost: 0x100, AllowDnsHost: 0x200, AllowIPv4Host: 0x400, AllowIPv6Host: 0x800,
    AllowAnInternetHost: 0xe00, AllowAnyOtherHost: 0x1000, FileLikeUri: 0x2000, MailToLikeUri: 0x4000,
    V1UnknownUri: 0x10000, SimpleUserSyntax: 0x20000, BuiltInSyntax: 0x40000, ParserSchemeOnly: 0x80000,
    AllowDOSPath: 0x100000, PathIsRooted: 0x200000, ConvertPathSlashes: 0x400000, CompressPath: 0x800000,
    CanonicalizeAsFilePath: 0x1000000, UnEscapeDotsAndSlashes: 0x2000000, AllowIdn: 0x4000000, AllowIriParsing: 0x10000000,
};
export const NativeUriGenericParserOptions = {
    Default: 0, GenericAuthority: 1, AllowEmptyAuthority: 2, NoUserInfo: 4, NoPort: 8, NoQuery: 0x10, NoFragment: 0x20,
    DontConvertPathBackslashes: 0x40, DontCompressPath: 0x80, DontUnescapePathDotsAndSlashes: 0x100,
    Idn: 0x200, IriParsing: 0x400,
};
const F = NativeUriSyntaxFlags;
const parts = F.MayHaveUserInfo | F.MayHavePort | F.MayHavePath | F.MayHaveQuery | F.MayHaveFragment;
const internet = F.AllowUncHost | F.AllowAnInternetHost;
const iri = F.AllowIdn | F.AllowIriParsing;
const compressed = F.ConvertPathSlashes | F.CompressPath | F.CanonicalizeAsFilePath;
const http = F.MustHaveAuthority | parts | internet | F.PathIsRooted | compressed | iri;
const ftp = http & ~F.MayHaveQuery;
const file = F.MustHaveAuthority | F.AllowEmptyHost | internet | F.MayHavePath | F.MayHaveFragment | F.MayHaveQuery
    | F.FileLikeUri | F.PathIsRooted | F.AllowDOSPath | compressed | F.UnEscapeDotsAndSlashes | iri;
const gopher = F.MustHaveAuthority | (parts & ~F.MayHaveQuery) | internet | F.PathIsRooted | iri;
const news = F.MayHavePath | F.MayHaveFragment | F.AllowIriParsing;
const ldap = F.MustHaveAuthority | parts | F.AllowEmptyHost | internet | F.PathIsRooted | iri;
const mailto = parts | F.AllowEmptyHost | internet | F.MailToLikeUri | iri;
const netPipe = F.MustHaveAuthority | F.MayHavePath | F.MayHaveQuery | F.MayHaveFragment | F.AllowAnInternetHost
    | F.PathIsRooted | compressed | F.UnEscapeDotsAndSlashes | iri;
const vsmacros = F.MustHaveAuthority | F.AllowEmptyHost | internet | F.MayHavePath | F.MayHaveFragment | F.FileLikeUri
    | F.AllowDOSPath | compressed | F.UnEscapeDotsAndSlashes | iri;
const unknown = F.V1UnknownUri | F.OptionalAuthority | parts | F.AllowEmptyHost | internet | F.PathIsRooted
    | F.AllowDOSPath | F.ConvertPathSlashes | F.CompressPath | iri;
/** The GenericUriParser constructor does not register a scheme or mark the parser simple. */
export function mapNativeUriGenericParserOptions(options) {
    const O = NativeUriGenericParserOptions;
    let flags = F.MustHaveAuthority | parts | internet | F.PathIsRooted | compressed | F.UnEscapeDotsAndSlashes;
    if ((options & O.GenericAuthority) !== 0) {
        flags &= ~(F.MayHaveUserInfo | F.MayHavePort | F.AllowUncHost | F.AllowAnInternetHost);
        flags |= F.AllowAnyOtherHost;
    }
    if ((options & O.AllowEmptyAuthority) !== 0)
        flags |= F.AllowEmptyHost;
    if ((options & O.NoUserInfo) !== 0)
        flags &= ~F.MayHaveUserInfo;
    if ((options & O.NoPort) !== 0)
        flags &= ~F.MayHavePort;
    if ((options & O.NoQuery) !== 0)
        flags &= ~F.MayHaveQuery;
    if ((options & O.NoFragment) !== 0)
        flags &= ~F.MayHaveFragment;
    if ((options & O.DontConvertPathBackslashes) !== 0)
        flags &= ~F.ConvertPathSlashes;
    if ((options & O.DontCompressPath) !== 0)
        flags &= ~(F.CompressPath | F.CanonicalizeAsFilePath);
    if ((options & O.DontUnescapePathDotsAndSlashes) !== 0)
        flags &= ~F.UnEscapeDotsAndSlashes;
    if ((options & O.Idn) !== 0)
        flags |= F.AllowIdn;
    if ((options & O.IriParsing) !== 0)
        flags |= F.AllowIriParsing;
    return flags;
}
const builtin = (scheme, defaultPort, flags) => Object.freeze({ scheme, defaultPort, flags: flags | F.SimpleUserSyntax | F.BuiltInSyntax });
export const nativeUriBuiltinSyntax = Object.freeze({
    http: builtin('http', 80, http), https: builtin('https', 443, http), ws: builtin('ws', 80, http), wss: builtin('wss', 443, http),
    ftp: builtin('ftp', 21, ftp), file: builtin('file', -1, file), unixFile: builtin('file', -1, file & ~F.ConvertPathSlashes),
    gopher: builtin('gopher', 70, gopher), nntp: builtin('nntp', 119, gopher), news: builtin('news', -1, news), uuid: builtin('uuid', -1, news),
    mailto: builtin('mailto', 25, mailto), telnet: builtin('telnet', 23, gopher), ldap: builtin('ldap', 389, ldap),
    netTcp: builtin('net.tcp', 808, netPipe | F.MayHavePort), netPipe: builtin('net.pipe', -1, netPipe),
    vsmacros: builtin('vsmacros', -1, vsmacros),
});
const permanent = new Map(Object.values(nativeUriBuiltinSyntax).filter(value => value !== nativeUriBuiltinSyntax.unixFile)
    .map(value => [value.scheme, value]));
let temporary = new Map();
/** Internal default-parser cache; the full custom Register/OnRegister lifecycle is a separate dependency. */
export function getDefaultNativeUriSyntax(lowerCaseScheme) {
    return permanent.get(lowerCaseScheme) ?? temporary.get(lowerCaseScheme);
}
export function findOrFetchUnknownNativeUriSyntax(lowerCaseScheme) {
    const found = getDefaultNativeUriSyntax(lowerCaseScheme);
    if (found)
        return found;
    if (temporary.size >= 512)
        temporary = new Map();
    const syntax = builtin(lowerCaseScheme, -1, unknown);
    temporary.set(lowerCaseScheme, syntax);
    return syntax;
}
