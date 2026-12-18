import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, nativeListObject as n, isNativeUnconfiguredListInfoLayoutView, validateNativeDataListInfo, nativeListFormBindingsChanged, validateNativeDataListFormReferencesByIds, getNativeDataListFormIds } from '../core/index.js';
import { NativeListAgentContext, NativeListAgentState } from './native-list-context.js';
import { NativeChildRuntimeError, nativeChildArgument } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
export function mergeNativeListMetadataObject(target, patch) {
    for (const [key, value] of patch) {
        const existing = target.get(key);
        if (existing instanceof Obj && value instanceof Obj)
            mergeNativeListMetadataObject(existing, value);
        else
            target.set(key, value?.deepClone() ?? null);
    }
}
export function mergeNativeListMetadataLayout(current, patch, serialization, hashContext) {
    const target = isNativeUnconfiguredListInfoLayoutView(current) ? new Obj(undefined, undefined, hashContext) : Node.parse(current.getRawText(), undefined, {}, hashContext)?.asObject() ?? null;
    if (target === null)
        nativeChildArgument('Existing LayoutView must be an object.');
    mergeNativeListMetadataObject(target, n(Node.parse(patch.getRawText(), undefined, {}, hashContext)).asObject());
    return serialization.SerializeDefaultNodeToElement(target);
}
/** Complete original metadata Handler and recursive Merge; all other fields and State members survive. */
export class NativeListUpdateMetadataHandler {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    async ExecuteAsync(title = null, description = null, isVerRecord = null, hasComment = null, layoutView = null, cancellationToken) {
        if (title === null && description === null && isVerRecord === null && hasComment === null && layoutView === null)
            nativeChildArgument('At least one editable listInfo property is required.');
        if (title !== null && isBuilderWhitespace(title))
            nativeChildArgument('title cannot be empty.', 'title');
        if (layoutView !== null && layoutView.valueKind !== 'Object')
            nativeChildArgument('layoutView must be a JSON object.', 'layoutView');
        const context = this.Services.AgentContext.GetRequired(this.Services.ContextType), definition = context.State.ListDefinition;
        if (definition === null)
            throw new NativeChildRuntimeError('AIExecutionStateException', 'Data List definition must be initialized before metadata can be updated.', 'AI_EXECUTION_INVALID_STATE');
        const current = n(definition.ListInfo), updated = { ...current, Title: title === null ? current.Title : trimBuilderWhitespace(title), Description: description ?? current.Description,
            IsVerRecord: isVerRecord ?? current.IsVerRecord, HasComment: hasComment ?? current.HasComment, IsItemPerm: true,
            LayoutView: layoutView === null ? current.LayoutView : mergeNativeListMetadataLayout(current.LayoutView, layoutView, this.Services, this.Services.HashContext) };
        validateNativeDataListInfo(updated, current);
        if (nativeListFormBindingsChanged(updated, current, this.Services.HashContext))
            validateNativeDataListFormReferencesByIds(updated, getNativeDataListFormIds(definition), current);
        await this.Services.AgentContext.UpdateStateAsync(this.Services.ContextType, state => new NativeListAgentState(state.State.Codecs, { ...state.State, ListDefinition: { ...definition, ListInfo: updated } }), cancellationToken);
        return NativeToolExecutionResult.Ok({ updated: true, title: updated.Title, type: updated.Type, isVerRecord: updated.IsVerRecord, hasComment: updated.HasComment, isItemPerm: updated.IsItemPerm });
    }
}
export const nativeListMetadataParameters = [
    { Name: 'title', ClrType: 'System.String', Description: 'New non-empty Data List title.', Optional: true, DefaultValue: null },
    { Name: 'description', ClrType: 'System.String', Description: 'New Data List description; an empty string clears it.', Optional: true, DefaultValue: null },
    { Name: 'isVerRecord', ClrType: 'System.Nullable<System.Boolean>', Description: 'Whether record version history is enabled.', Optional: true, DefaultValue: null },
    { Name: 'hasComment', ClrType: 'System.Nullable<System.Boolean>', Description: 'Whether comments are enabled for records.', Optional: true, DefaultValue: null },
    { Name: 'layoutView', ClrType: 'System.Nullable<System.Text.Json.JsonElement>', Description: 'Partial LayoutView object; supplied properties are merged into the existing configuration. The resulting add, edit, and view values must be non-empty.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeListUpdateMetadataTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'list_update_metadata';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeListUpdateMetadataTool.ToolName; }
    get EventDisplayName() { return 'Update Data List Metadata'; }
    get Description() { return 'Update the mutable listInfo properties: title, description, version records, comments, and LayoutView. Type and identifiers are immutable.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['title', 'isVerRecord', 'hasComment']); }
    CreateHandler(context) {
        const handler = new NativeListUpdateMetadataHandler(this.bindings.GetExecutionServices(context));
        return this.bindings.BindHandler((...args) => handler.ExecuteAsync(...args), nativeListMetadataParameters);
    }
}
