import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonDictionary } from '../../native-json-serializer.js';
import { nativeContextScopeChainJsonType } from '../../native-context-json.js';
import { nativeApplicationScopeJsonType } from '../../native-shared-resource.js';
import { nativeBuilderImageAttachmentJsonType } from '../../native-image-attachment.js';
const ns = 'Akmii.AIBuilder.Engine.Context.';
const string = { kind: 'string' }, element = { kind: 'json-element' }, nullableElement = { kind: 'json-element', nullable: true };
const array = (value) => ({ kind: 'array', element: value, collection: 'System.Collections.Generic.IReadOnlyList`1' });
const dictionary = (value, ordinal = false) => ({ kind: 'dictionary', value, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', ...(ordinal ? { comparer: 'ordinal' } : {}) });
/** Entire Source positional record, including the legacy checkpoint converter. */
export class NativePortalUserFormOperation {
    Title;
    Bindings;
    IsNew;
    constructor(Title, Bindings = null, IsNew = true) {
        this.Title = Title;
        this.Bindings = Bindings;
        this.IsNew = IsNew;
    }
}
export function readNativePortalUserFormOperation(value) {
    if (value.valueKind === 'String')
        return new NativePortalUserFormOperation(value.getString());
    const title = value.getProperty('title').getString();
    const bindings = value.tryGetProperty('bindings')?.clone() ?? null;
    const isNew = value.tryGetProperty('isNew');
    return new NativePortalUserFormOperation(title, bindings, isNew === undefined || isNew.getBoolean());
}
const operationWriteType = { kind: 'object', name: ns + 'PortalUserFormOperation', members: [
        { name: 'Title', jsonName: 'title', type: string, ignore: 'never' },
        { name: 'IsNew', jsonName: 'isNew', type: { kind: 'boolean' }, ignore: 'never' },
        { name: 'Bindings', jsonName: 'bindings', type: nullableElement, ignore: 'null' },
    ] };
export function writeNativePortalUserFormOperation(value, options) {
    return serializeNativeJson(value, operationWriteType, options);
}
export const nativePortalUserFormOperationJsonType = { kind: 'parse-value-converter', name: ns + 'PortalUserFormOperation', valueType: 'reference', handleNull: false,
    writerOperations: { serializeMembers: [], directMembers: ['Title', 'IsNew', 'Bindings'] }, converter: {
        Read: value => readNativePortalUserFormOperation(value),
        Write: (value, options) => writeNativePortalUserFormOperation(value, options),
    } };
export class NativeServicePortalResumeDefinition {
    ResumeState;
    constructor(ResumeState) {
        this.ResumeState = ResumeState;
    }
}
export class NativeServicePortalExecutionInput {
    Requirements;
    ApprovedDesign;
    constructor(Requirements, ApprovedDesign) {
        this.Requirements = Requirements;
        this.ApprovedDesign = ApprovedDesign;
    }
}
/** All eight Requirements and sixteen public State properties in declaration order.
 * Explicit IAIAgentState.Definition and internal SaveStatus are not reflected JSON properties.
 */
export function createNativeServicePortalAgentJsonTypes(dependencies) {
    const Requirements = { kind: 'object', name: ns + 'ServicePortalAgentRequirements', members: [
            { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] } },
            { name: 'Context', type: dictionary(element, true), defaultValue: new NativeJsonDictionary(element) },
            { name: 'ExistingPortal', type: dependencies.PortalDefinition }, { name: 'UploadedImages', type: array(nativeBuilderImageAttachmentJsonType), defaultValue: [] },
            { name: 'ApprovedDomain', type: string }, { name: 'ApprovedType', type: { kind: 'int32', nullable: true } }, { name: 'ApprovedStatus', type: { kind: 'int32', nullable: true } },
            { name: 'ApprovedSections', type: dependencies.Sections },
        ] };
    const State = { kind: 'object', name: ns + 'ServicePortalAgentState', members: [
            { name: 'PortalConfiguration', jsonName: 'portalConfiguration', type: dependencies.PortalDefinition },
            { name: 'AppliedChildArtifacts', type: dictionary(string, true), defaultValue: new NativeJsonDictionary(string) },
            { name: 'PendingForms', type: dictionary(nativePortalUserFormOperationJsonType, true), defaultValue: new NativeJsonDictionary(nativePortalUserFormOperationJsonType) },
            { name: 'UserFormIds', type: dictionary(string), defaultValue: new NativeJsonDictionary(string) },
            { name: 'CompletedUserFormKeys', type: array(string), defaultValue: [] }, { name: 'ExecutionScope', type: nativeApplicationScopeJsonType },
            { name: 'SavedConfiguration', type: dependencies.PortalDefinition }, { name: 'NativeCreation', type: dependencies.PortalDefinition },
            { name: 'NativeCreateStarted', type: { kind: 'boolean' } }, { name: 'InitializationInput', type: nullableElement },
            { name: 'SectionInputs', type: dictionary(element), defaultValue: new NativeJsonDictionary(element) },
            { name: 'DeferredSectionInputs', type: dictionary(element), defaultValue: new NativeJsonDictionary(element) },
            { name: 'PendingWrites', type: dictionary(element), defaultValue: new NativeJsonDictionary(element) },
            { name: 'ScopedResourceWrite', type: { kind: 'boolean' }, ignore: 'default' },
            { name: 'SavedObjects', type: array(dependencies.SavedObject), defaultValue: [] }, { name: 'ExecutionResult', type: dependencies.ExecutionResult },
        ] };
    return { ...dependencies, ImageAttachment: nativeBuilderImageAttachmentJsonType, Requirements, State,
        ResumeDefinition: { kind: 'object', name: ns + 'ServicePortalResumeDefinition', constructorParameters: true, members: [{ name: 'ResumeState', type: State }] },
        ExecutionInput: { kind: 'object', name: ns + 'ServicePortalExecutionInput', constructorParameters: true, members: [{ name: 'Requirements', type: Requirements }, { name: 'ApprovedDesign', type: string }] } };
}
export function readNativeServicePortalAgentRequirements(json, types) {
    return deserializeNativeJson(json, types.Requirements, 'context');
}
export function writeNativeServicePortalAgentRequirements(value, types) {
    return serializeNativeJson(value, types.Requirements, 'context');
}
export function readNativeServicePortalAgentState(json, types) {
    return deserializeNativeJson(json, types.State, 'context');
}
export function writeNativeServicePortalAgentState(value, types) {
    return serializeNativeJson(value, types.State, 'context');
}
