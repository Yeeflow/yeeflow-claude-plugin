// System.Private.Uri error surface, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
export class NativeUriFormatError extends Error {
    exceptionType = 'UriFormatException';
    parameterName = null;
    nativeMessage;
    constructor(message) { super(message); this.nativeMessage = message; }
}
