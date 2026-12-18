import { NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { nativeListObject as n, mapNativeListSequence as select, anyNativeListSequence as any, NativeJsonDomNode as Node, NativeJsonSerializerError, nativeJsonElementDeepEquals, deserializeNativeJson, nativeDataReportDefinitionJsonType, NativeDataReportDraftField } from '../core/index.js';
import { NativeDesignerChatScopeSupport } from './native-designer-chat-scope.js';
import { nativeChildValidationError } from './native-child-errors.js';
/** Every original DataReportDesignerBaseline member; native graph and retained complete definitions share their Source checks. */
export class NativeDataReportDesignerBaseline {
    Primitives;
    HashContext;
    static ResultSchemaPath = 'schemas/datareport/designer-update.schema.json';
    constructor(Primitives, HashContext) {
        this.Primitives = Primitives;
        this.HashContext = HashContext;
    }
    OutputFields(graph) {
        return [...select(n(graph).OutputFields, field => new NativeDataReportDraftField(n(field).Id, field.Name, field.ControlType, field.Rules))];
    }
    SameOutput(before, after) {
        if (n(before).length !== n(after).length)
            return false;
        for (let index = 0; index < before.length; index++) {
            const first = before[index], second = after[index];
            if (n(first).Id !== n(second).Id || first.Name !== second.Name || first.Type !== second.Type || !nativeJsonElementDeepEquals(first.Rules, second.Rules))
                return false;
        }
        return true;
    }
    IsResource(source) { return source.valueKind === 'Object' && source.tryGetProperty('childshapes') !== undefined; }
    ReadResource(source, reportId) {
        NativeDesignerChatScopeSupport.RequireIdentity(reportId, 'reportID');
        if (!this.IsResource(source)) {
            const document = new NativeJsonDocument(n(this.Read(source, reportId).DataReport).Resource);
            try {
                return document.rootElement.clone();
            }
            finally {
                document.dispose();
            }
        }
        let lineType;
        if (source.getProperty('childshapes').valueKind !== 'Array' || (lineType = source.tryGetProperty('lineType')) === undefined || lineType.valueKind !== 'String' || !['normal', 'rounded', 'smooth'].includes(lineType.getString())
            || any(source.enumerateObject(), property => !['childshapes', 'lineType'].includes(property.name)))
            nativeChildValidationError('INVALID_ARGUMENT: Data Report Resource requires only childshapes and a supported lineType.');
        return source.clone();
    }
    Read(source, reportId) {
        NativeDesignerChatScopeSupport.RequireIdentity(reportId, 'reportID');
        try {
            let list, fields, views, report;
            if (source.valueKind !== 'Object' || (list = source.tryGetProperty('listInfo')) === undefined || list.valueKind !== 'Object'
                || (fields = source.tryGetProperty('fields')) === undefined || fields.valueKind !== 'Array'
                || (views = source.tryGetProperty('views')) === undefined || views.valueKind !== 'Array'
                || (report = source.tryGetProperty('datareport')) === undefined || report.valueKind !== 'Object')
                this.Json('Provide the complete listInfo, fields, views and datareport baseline.');
            const definition = deserializeNativeJson(source.getRawText(), nativeDataReportDefinitionJsonType, 'context');
            if (definition === null)
                this.Json('Data Report baseline is missing.');
            if (definition.DataReport === null || definition.ListInfo === null || definition.DataReport.Id !== reportId || definition.ListInfo.ListId !== reportId)
                this.Json('Report and backing List identities must match the trusted reportID.');
            const graph = new NativeJsonDocument(n(definition.DataReport).Resource);
            try {
                const root = graph.rootElement;
                let shapes, lineType;
                if (root.valueKind !== 'Object' || (shapes = root.tryGetProperty('childshapes')) === undefined || shapes.valueKind !== 'Array'
                    || (lineType = root.tryGetProperty('lineType')) === undefined || lineType.valueKind !== 'String' || !['normal', 'rounded', 'smooth'].includes(lineType.getString())
                    || any(root.enumerateObject(), property => !['childshapes', 'lineType'].includes(property.name)))
                    this.Json('Data Report Resource requires native childshapes and a supported lineType.');
                return definition;
            }
            finally {
                graph.dispose();
            }
        }
        catch (error) {
            if (this.Is(error, 'JsonException') || this.Is(error, 'InvalidOperationException') || this.Is(error, 'ArgumentException'))
                nativeChildValidationError(`INVALID_ARGUMENT: Invalid Data Report Designer baseline: ${this.Primitives.ExceptionMessage(error)}`);
            throw error;
        }
    }
    ValidatePreservedMetadata(baseline, candidate, reportId) {
        if (this.IsResource(baseline)) {
            this.ReadResource(baseline, reportId);
            if (!this.IsResource(candidate))
                nativeChildValidationError('INVALID_ARGUMENT: A Resource edit must return a Resource graph.');
            this.ReadResource(candidate, reportId);
            if (!nativeJsonElementDeepEquals(baseline.getProperty('lineType'), candidate.getProperty('lineType')))
                nativeChildValidationError('INVALID_ARGUMENT: The graph editor retains the current lineType.');
            return;
        }
        this.Read(baseline, reportId);
        this.Read(candidate, reportId);
        const before = n(Node.parse(baseline.getRawText(), undefined, {}, this.HashContext)).asObject(), after = n(Node.parse(candidate.getRawText(), undefined, {}, this.HashContext)).asObject();
        for (const value of [before, after])
            n(value.get('datareport')).asObject().remove('Resource');
        if (!Node.deepEquals(before, after))
            nativeChildValidationError('IDENTITY_MISMATCH: A Data Report graph edit cannot change metadata or retained views.');
    }
    Json(message) { throw new NativeChildRuntimeError('JsonException', message); }
    Is(error, family) {
        if (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError)
            if (error.exceptionType === family || family === 'ArgumentException' && ['ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType))
                return true;
        return this.Primitives.ExceptionIs(error, family);
    }
}
