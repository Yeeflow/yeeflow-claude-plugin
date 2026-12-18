import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
/** Complete original private Handler.CreateAsync, including guards outside its exception handler. */
export class NativeCreateAppHandler {
    Host;
    Bindings;
    constructor(Host, Bindings) {
        this.Host = Host;
        this.Bindings = Bindings;
    }
    async CreateAsync(name, description = null, cancellationToken) {
        const b = this.Bindings, context = b.Factory;
        if (b.AgentContext(context).GetRequired(b.AppContextType).Requirements.PlanRef !== null)
            return NativeToolExecutionResult.Reject('approved_app_creation_not_supported', 'The approved application plan authorizes resources in the current application. Create a new application through its separate host flow.');
        if (name === null || isBuilderWhitespace(name))
            return NativeToolExecutionResult.Reject('app_name_required', 'name is required.');
        try {
            const request = {
                ID: b.NextId(context), Title: trimBuilderWhitespace(name),
                Description: description === null || isBuilderWhitespace(description) ? null : trimBuilderWhitespace(description),
                IconUrl: null, WorkspaceID: null, LayoutView: null, Perms: [], Themes: [],
            };
            const result = await this.Host.SaveAppAsync(request, cancellationToken);
            if (result === null || result.AppId < 0 || result.ListSetId === null || isBuilderWhitespace(result.ListSetId)
                || result.Name === null || isBuilderWhitespace(result.Name))
                return NativeToolExecutionResult.Reject('app_create_result_invalid', 'The host did not return a valid application identity.');
            return new NativeToolExecutionResult(result);
        }
        catch (error) {
            if (b.ExceptionIs(error, 'OperationCanceledException') && b.IsCancellationRequested(cancellationToken))
                throw error;
            n(b.Logger(context)).LogError(error, 'Application creation failed.');
            return NativeToolExecutionResult.Reject('app_create_failed', 'The application could not be created. Check host state before retrying.');
        }
    }
}
export const nativeCreateAppParameters = [
    { Name: 'name', ClrType: 'System.String', Description: 'Application name.', Optional: false },
    { Name: 'description', ClrType: 'System.String', Description: 'Optional application description.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Entire original CreateAppTool; registration, schema and delegate construction use the sole full Base/Factory. */
export class NativeCreateAppTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'create_app';
    policy;
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
        this.policy = platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false));
    }
    get Name() { return NativeCreateAppTool.ToolName; }
    get EventDisplayName() { return 'Create Application'; }
    get Description() { return 'Create an application in the authenticated host scope and return its actual app and list-set identifiers.'; }
    get Policy() { return this.policy; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['name']); }
    CreateHandler(context) {
        const bindings = this.Operations.GetBindings(context);
        const host = bindings.Host(context) ?? (() => {
            throw new NativeChildRuntimeError('InvalidOperationException', 'The host must provide IAppResourceService before enabling create_app.');
        })();
        return this.Operations.MaterializeHandler(new NativeCreateAppHandler(host, bindings), nativeCreateAppParameters);
    }
}
