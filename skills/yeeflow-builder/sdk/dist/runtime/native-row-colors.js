import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDomNode, nativeListObject, nativeListEnumerable, normalizeNativeRowColors, readNativeDataListLayoutDefinition, writeNativeDataListLayoutDefinition, validateAllNativeDataListLayouts } from '../core/index.js';
import { NativeListLayoutAgentContext } from './native-list-layout-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { NativeChildRuntimeError, nativeChildArgument } from './native-child-errors.js';
export class NativeDataListRowColorHandler {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    async ExecuteAsync(rowColors, signal) {
        if (rowColors.valueKind !== 'Array')
            nativeChildArgument('rowColors must be an array.', 'rowColors');
        const context = this.Services.AgentContext.GetRequired(this.Services.ContextType), state = context.State.Definition;
        const layout = (state === null ? null : readNativeDataListLayoutDefinition(state.getRawText())) ?? context.Requirements.ExistingLayout;
        if (layout === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Configure or load the target layout before configuring row colors.');
        if (layout.Type === 100 || layout.Type === 102)
            return NativeToolExecutionResult.Reject('datalist_row_color_not_supported', 'Calendar (Type 100) and Timeline (Type 102) use DefaultColor, ColorClass, and ColorClassSetting instead of rowColor.');
        const normalized = normalizeNativeRowColors(rowColors, context.Requirements.Fields, () => this.Services.NewGuidString(), this.Services.HashContext);
        const view = NativeJsonDomNode.parse(layout.LayoutView.getRawText(), undefined, {}, this.Services.HashContext)?.asObject() ?? null;
        if (view === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'Current LayoutView must be a JSON object.');
        view.set('rowColor', normalized);
        const result = { ...layout, LayoutView: new NativeJsonElement(view.toJsonString('context'), { maxDepth: 224 }) };
        const allLayouts = [...nativeListEnumerable(context.Requirements.Layouts)].filter(item => nativeListObject(item).LayoutId !== result.LayoutId).map(nativeListObject);
        allLayouts.push(result);
        validateAllNativeDataListLayouts(allLayouts, nativeListObject(context.Requirements.ListInfo).Type, false);
        await this.Services.AgentContext.SetDefinitionAsync(new NativeJsonElement(writeNativeDataListLayoutDefinition(result), { maxDepth: 224 }), signal);
        return NativeToolExecutionResult.Ok({ configured: true, rowColorCount: normalized.count });
    }
}
export const nativeRowColorParameters = [
    { Name: 'rowColors', ClrType: 'System.Text.Json.JsonElement', Description: null, Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Full Source overrides, with one shared Base/Factory and the actual strongly typed CLR delegate binding. */
export class NativeDataListLayoutRowColorConfigureTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'list_layout_configure_row_color';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeDataListLayoutRowColorConfigureTool.ToolName; }
    get EventDisplayName() { return 'Configure Data List Row Colors'; }
    get Description() { return 'Replace conditional row-color rules on the current layout view. Each rule uses a trusted FieldName and a comparison supported by that field Type.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Parameters() { return nativeRowColorParameters; }
    get InputSchemaJson() { return nativeRowColorInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['rowColors']); }
    CreateHandler(context) {
        const handler = new NativeDataListRowColorHandler(this.bindings.GetExecutionServices(context));
        return this.bindings.BindHandler((rowColors, cancellationToken) => handler.ExecuteAsync(rowColors, cancellationToken), this.Parameters);
    }
}
export const nativeRowColorInputSchema = "{\n          \"type\":\"object\", \"additionalProperties\":false, \"required\":[\"rowColors\"],\n          \"properties\": {\n            \"rowColors\":{\"type\":\"array\",\"items\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"color\",\"conditions\"],\"properties\":{\n              \"id\":{\"type\":\"string\",\"description\":\"Existing row-color UUID to preserve during replacement. Omit for a new rule.\"},\n              \"color\":{\"type\":\"string\",\"description\":\"Row background colour in #RRGGBB format.\"},\n              \"conditions\":{\"type\":\"array\",\"minItems\":1,\"items\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"fieldName\",\"compare\"],\"properties\":{\n                \"fieldName\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Trusted Data List FieldName.\"},\n                \"compare\":{\"type\":\"integer\",\"description\":\"Type-specific ContentListWhereType comparison code.\"},\n                \"value\":{\"description\":\"Comparison value. Omit for null, not-null, current-user, and contains-current-user comparisons.\"}\n              }}}\n            }}}\n          }\n        }";
