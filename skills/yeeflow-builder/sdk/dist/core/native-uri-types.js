// System.Private.Uri enums, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
export const NativeUriKind = { RelativeOrAbsolute: 0, Absolute: 1, Relative: 2 };
export const NativeUriComponents = { Scheme: 1, UserInfo: 2, Host: 4, Port: 8, Path: 16, Query: 32, Fragment: 64,
    StrongPort: 128, NormalizedHost: 256, KeepDelimiter: 0x40000000, SerializationInfoString: -2147483648,
    AbsoluteUri: 127, HostAndPort: 132, StrongAuthority: 134, SchemeAndServer: 13, HttpRequestUrl: 61, PathAndQuery: 48 };
export const NativeUriFormat = { UriEscaped: 1, Unescaped: 2, SafeUnescaped: 3, V1ToStringUnescape: 0x7fff };
export const NativeUriUnescapeMode = { CopyOnly: 0, Escape: 1, Unescape: 2, EscapeUnescape: 3,
    V1ToStringFlag: 4, UnescapeAll: 8, UnescapeAllOrThrow: 24 };
export const NativeUriParsingError = { None: 0, BadFormat: 1, BadScheme: 2, BadAuthority: 3, EmptyUriString: 4,
    LastRelativeUriOkErrIndex: 4, SchemeLimit: 5, SizeLimit: 6, MustRootedPath: 7, BadHostName: 8,
    NonEmptyHost: 9, BadPort: 10, BadAuthorityTerminator: 11, CannotCreateRelative: 12 };
