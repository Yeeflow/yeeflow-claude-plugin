import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeAppInfoDefinition, getRequiredApplicationScopeFromToolContext, nativeListObject as n } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
function invalid(message) {
    throw new NativeChildRuntimeError('InvalidDataException', message);
}
/** Entire original async delegate, including all six classifications and its precise exception filter. */
export class NativeGetAppSettingsHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Is(error, family) {
        return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.ExceptionIs(error, family);
    }
    async ExecuteAsync(section, ct) {
        const b = this.Bindings, context = b.Factory;
        try {
            const scope = getRequiredApplicationScopeFromToolContext(context), host = n(context.HostServices).AppResources ?? invalid('Application settings queries are unavailable.');
            let data;
            switch (section) {
                case 'app-info':
                case 'layout': {
                    const app = await host.GetAppAsync(ct) ?? invalid('The bound application does not exist.');
                    if (b.FormatInt64Invariant(app.ID) !== scope.ListSetId)
                        invalid('The application query returned another scope.');
                    data = section === 'app-info' ? new NativeAppInfoDefinition(() => ({
                        Title: app.Title, Description: app.Description, IconUrl: app.IconUrl, WorkspaceID: app.WorkspaceID ?? ''
                    })) : app.LayoutView;
                    break;
                }
                case 'styles':
                    data = b.Styles.Find(await host.GetAppThemesAsync(ct), scope);
                    break;
                case 'user-groups':
                    data = await host.GetAppGroupsAsync(ct);
                    break;
                case 'metadata':
                    data = await host.GetAppMetadatasAsync(ct);
                    break;
                case 'tags':
                    data = await host.GetAppTagsAsync(ct);
                    break;
                default: return Result.Reject('app_settings_section_invalid', 'Choose a supported settings classification.');
            }
            return Result.Ok({
                section, scope, data
            });
        }
        catch (error) {
            if (this.Is(error, 'OperationCanceledException') && b.IsCancellationRequested(ct))
                throw error;
            if (this.Is(error, 'ArgumentException') || this.Is(error, 'InvalidDataException') || this.Is(error, 'JsonException') || this.Is(error, 'NotSupportedException') || this.Is(error, 'AIBuilderValidationException'))
                return Result.Reject('app_settings_query_invalid', b.ExceptionMessage(error));
            throw error;
        }
    }
}
export const nativeGetAppSettingsParameters = [{
        Name: 'section', ClrType: 'System.String', Description: null, Optional: false
    }, {
        Name: 'ct', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
    }];
export class NativeGetAppSettingsTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'get_app_settings';
    readPolicy;
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
        this.readPolicy = platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, true, true));
    }
    get Name() {
        return NativeGetAppSettingsTool.ToolName;
    }
    get EventDisplayName() {
        return 'Read application settings';
    }
    get Description() {
        return 'Read one current application configuration classification: app-info, layout, styles, user-groups, metadata or tags. Use get_component_permissions for permissions. Use only when existing IDs/properties are needed; reuse already supplied facts. Returns authoritative native records, not save input. Does not create drafts, plans or resources.';
    }
    get Policy() {
        return this.readPolicy;
    }
    get InputSchemaJson() {
        return nativeGetAppSettingsInputSchema;
    }
    CreateEventDescription(_call) {
        return null;
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeGetAppSettingsHandler(this.Operations.GetExecutionBindings(context)), nativeGetAppSettingsParameters);
    }
}
export const nativeGetAppSettingsInputSchema = '{"type":"object","additionalProperties":false,"required":["section"],"properties":{"section":{"type":"string","enum":["app-info","layout","styles","user-groups","metadata","tags"]}}}';
