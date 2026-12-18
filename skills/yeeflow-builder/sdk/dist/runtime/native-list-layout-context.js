import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeBuilderResourceKind } from '../contracts/native-agent-resources.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeDataListViewIndexFromLayouts, readNativeDataListViewIndex, nativeListEnumerable, nativeListObject, tryNativeListJsonInteger, nativeDataListLayoutContract, createNativeListLayoutRuntimeContract, nativeListLayoutAgentContextFrameJsonType, resolveNativeListDelegatedIntent } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, createNativeContextFrame, appendNativeContextFrame, appendNativeContextFrames } from './native-context-scope.js';
import { NativeListAgentContext, createNativeListFrame, inheritNativeDataListScope } from './native-list-context.js';
import { NativeChildRuntimeError, nativeExecutionStateError } from './native-child-errors.js';
export function nativeListLayoutAgentRequirements(Intent, ListInfo, Fields, Layouts, ExistingLayout, AppId = null, ListSetId = null) {
    return { Intent, ListInfo, Fields, Layouts, ExistingLayout, AppId, ListSetId, ViewIndex: nativeDataListViewIndexFromLayouts(Layouts), ContextScope: emptyNativeContextScope };
}
export class NativeListLayoutAgentState {
    Definition;
    constructor(Definition = null) {
        this.Definition = Definition;
    }
    WithDefinition(definition) { return new NativeListLayoutAgentState(definition.clone()); }
}
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function readOptionalString(source, property) {
    const value = source.tryGetProperty(property);
    return value?.valueKind === 'String' && !isBuilderWhitespace(value.getString()) ? trimBuilderWhitespace(value.getString()) : null;
}
export function readNativeListLayoutOptionalInteger(source, property) {
    const value = source.tryGetProperty(property);
    return value?.valueKind === 'Number' ? tryNativeListJsonInteger(value, 'System.Int32') : null;
}
export const readNativeListLayoutBoolean = (source, property) => source.tryGetProperty(property)?.valueKind === 'True';
export const isNativeListLayoutUpdate = (intent) => { const operation = readOptionalString(intent, 'operation'); return operation !== null && ordinalIgnoreCaseKey(operation) === 'UPDATE'; };
export const isNativeListLayoutDefaultViewUpdate = (intent) => isNativeListLayoutUpdate(intent)
    && (readNativeListLayoutBoolean(intent, 'targetDefault') || readNativeListLayoutBoolean(intent, 'isDefault') || readNativeListLayoutBoolean(intent, 'default'));
export function createNativeListLayoutChildRequirements(creation, host) {
    const parent = creation.ParentContext, listParent = parent instanceof NativeListAgentContext ? parent : null;
    const definition = listParent !== null ? listParent.State.ListDefinition ?? invalidOperation('Data List definition must be initialized before a layout Agent is delegated.')
        : host.IsFormReportContext(parent) ? host.GetFormReportDataListDefinition(parent)
            : host.IsDataReportContext(parent) ? host.GetDataReportDataListDefinition(parent)
                : invalidOperation('ListLayoutAgent must be created by ListAgent, FormReportAgent or DataReportAgent.');
    const appId = listParent?.Requirements.AppId ?? null, listSetId = listParent?.Requirements.ListSetId ?? null;
    const intent = resolveNativeListDelegatedIntent(creation);
    let layoutId = creation.TargetObjectKey ?? readOptionalString(intent, 'layoutId');
    let existing = null;
    if (layoutId !== null)
        for (const item of nativeListEnumerable(definition.Layouts)) {
            const layout = nativeListObject(item);
            if (layout.LayoutId === layoutId) {
                existing = layout;
                break;
            }
        }
    if (layoutId === null && isNativeListLayoutDefaultViewUpdate(intent)) {
        const defaults = [...nativeListEnumerable(definition.Layouts)].filter(item => nativeListObject(item).IsDefault);
        if (defaults.length !== 1)
            nativeExecutionStateError('Updating the default view requires exactly one current default view.');
        existing = nativeListObject(defaults[0]);
        layoutId = existing.LayoutId;
    }
    if (layoutId === null && isNativeListLayoutUpdate(intent))
        nativeExecutionStateError('Updating a Data List view requires a target LayoutID, unless the request explicitly targets the default view.');
    if (layoutId !== null && existing === null)
        nativeExecutionStateError(`Data List view '${layoutId}' was not found.`);
    const key = existing?.LayoutId ?? layoutId ?? `new:${creation.Task.RunId}`;
    const requirements = nativeListLayoutAgentRequirements(intent.clone(), definition.ListInfo, definition.Fields, definition.Layouts, existing, appId, listSetId);
    const ViewIndex = readNativeDataListViewIndex(definition);
    const inherited = listParent !== null ? inheritNativeDataListScope(creation, host.ListHost)
        : appendNativeContextFrame(host.ListHost.GetScopedRequirements(parent.RequirementsObject)?.ContextScope ?? emptyNativeContextScope, createNativeListFrame(definition));
    const ContextScope = appendNativeContextFrame(appendNativeContextFrames(inherited, creation.AdditionalContextFrames), createNativeContextFrame('datalist.layout', key, { value: { Intent: intent, TargetLayout: existing }, type: nativeListLayoutAgentContextFrameJsonType }));
    return { ...requirements, ViewIndex, ContextScope };
}
function singleLayout(layouts, id) {
    let found = null;
    for (const item of nativeListEnumerable(layouts)) {
        const layout = nativeListObject(item);
        if (layout.LayoutId !== id)
            continue;
        if (found !== null)
            invalidOperation('Sequence contains more than one matching element');
        found = layout;
    }
    return found;
}
export class NativeListLayoutAgentContext extends NativeAgentContextRuntime {
    Host;
    static FrameKind = 'datalist.layout';
    AgentType = 'ListLayoutAgent';
    constructor(execution, requirements, state, Host) {
        super(execution, requirements, state, Host.RequirementsType, Host.StateType, Host.HashContext, Host.InstructionSerializer);
        this.Host = Host;
    }
    BuildModelInstructions(snapshot) {
        const base = super.BuildModelInstructions(snapshot), requirements = this.Requirements;
        const selectedType = requirements.ExistingLayout?.Type ?? readNativeListLayoutOptionalInteger(requirements.Intent, 'type');
        const layoutSchemaPath = selectedType !== null && nativeDataListLayoutContract.IsKnownType(selectedType) ? nativeDataListLayoutContract.GetSchemaPath(selectedType) : null;
        const schema = layoutSchemaPath === null ? null : snapshot.Resources.find(resource => nativeListObject(resource).Kind === NativeBuilderResourceKind.Schema && resource.RelativePath === layoutSchemaPath) ?? null;
        const layoutContract = selectedType !== null && nativeDataListLayoutContract.IsKnownType(selectedType) && schema !== null ? createNativeListLayoutRuntimeContract(selectedType, schema.Content, this.Host.ListHost.Numbers) : null;
        const supportedLayoutTypes = [...nativeDataListLayoutContract.GetSupportedTypes(nativeListObject(requirements.ListInfo).Type)].sort((a, b) => a - b);
        const index = nativeListEnumerable(requirements.ViewIndex);
        const layouts = (function* () {
            for (const value of index) {
                const item = nativeListObject(value);
                yield {
                    LayoutId: item.LayoutId, type: singleLayout(requirements.Layouts, item.LayoutId)?.Type ?? null, Title: item.Title, url: item.Url, IsDefault: item.IsDefault,
                };
            }
        })();
        const trusted = { supportedLayoutTypes, layoutSchemaPath, layoutContract, layouts,
            currentApplicationUserGroupCategory: requirements.AppId !== null && requirements.AppId > 0n && !isBuilderWhitespace(requirements.ListSetId ?? '') ? `${requirements.AppId}_${requirements.ListSetId}` : null,
            state: this.State.Definition };
        return base + '\n\nLayout runtime constraints and state (immutable trusted data):\n' + this.Host.SerializeTrustedData(trusted);
    }
}
export function createNativeListLayoutContextRegistration(host) {
    return NativeAgentContextRegistrationRuntime.Create('ListLayoutAgent', (execution, requirements, state) => new NativeListLayoutAgentContext(execution, requirements, state, host), NativeListLayoutAgentState, {
        requirementsType: host.RequirementsType, stateType: host.StateType, getRuntimeTypeName: value => host.GetRuntimeTypeName(value),
        rootRequirementsFactory: () => invalidOperation('ListLayoutAgent must be created by ListAgent.'),
        childRequirementsFactory: creation => createNativeListLayoutChildRequirements(creation, host),
        stateContextIs: context => context instanceof NativeListLayoutAgentContext,
        artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
    });
}
