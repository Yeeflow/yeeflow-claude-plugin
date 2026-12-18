import { NativeTodoStatus } from '../contracts/native-task-runtime-state.js';
import { NativeDesignObjectRef, nativeDesignObjectRefEquals } from '../contracts/native-design-object-ref.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeAppSettingsInputException, createNativePlanRef, nativeListObject as n, nativeListEnumerable as sequence, singleNativeListSequence, filterNativeListSequence as where, mapNativeListSequence as select, concatNativeListSequence as concat, anyNativeListSequence as any, NativeJsonDomValue as Val, nativeJsonDomTypes, getRequiredApplicationScopeFromToolContext } from '../core/index.js';
import { NativeAppSettingsBatchPersistence } from './native-app-settings-batch-persistence.js';
import { NativeSingleNodeDesignPlanRuntime } from './native-single-node-design-plan.js';
import { NativeDesignPlanProgress } from './native-design-plan-progress.js';
import { NativeAppDirectWriteGuard } from './native-app-direct-write-guard.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
function invalid(message) {
    throw new NativeChildRuntimeError('InvalidDataException', message);
}
export function nativeAppSettingsIsPlanOnlySection(section) {
    return section === 'styles' || section === 'user-groups' || section === 'metadata' || section === 'tags';
}
export class NativeSaveAppSettingsHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Is(error, family) {
        return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.ExceptionIs(error, family);
    }
    async ExecuteAsync(section, data, planRef = null, ct) {
        const b = this.Bindings, context = b.Factory;
        let writer = null, writing = false, saved = false;
        try {
            b.PersistenceBindings.InputSchema.Validate(context, section, data);
            planRef = await this.ValidateEntryAsync(section, planRef, ct);
            if (section === 'user-groups')
                await this.ValidateGroupRefsAsync(planRef, data, ct);
            const scope = getRequiredApplicationScopeFromToolContext(context), gate = b.GetOrAddWriter(b.Writers, [context.Task.TenantId, scope.AppId, scope.ListSetId], () => b.NewSemaphore(1, 1));
            await b.WaitAsync(gate, ct);
            writer = gate;
            const resource = new NativeDesignObjectRef('application-setting', scope.AppCategory + ':' + section);
            if (planRef !== null) {
                const tree = await n(context.DesignPlans).GetAsync(context.Task.TenantId, planRef.RevisionId, ct) ?? invalid('Approved settings plan is unavailable.');
                const previous = b.Progress.Bindings.Dictionary.TryGetValue(n(n(tree.Revision).Execution).SavedObjects, planRef.NodeId);
                if (previous.Found) {
                    if (!nativeDesignObjectRefEquals(n(previous.Value).ObjectRef, resource))
                        invalid('The saved settings target differs from the approved application.');
                    return Result.Ok({
                        saved: true, section, status: 'completed', replayed: true, scope, resourceRef: resource
                    });
                }
            }
            const persistence = new NativeAppSettingsBatchPersistence(context, b.PersistenceBindings), prepared = await persistence.PrepareAsync(section, data, ct);
            await this.ValidateEntryAsync(section, planRef, ct);
            writing = true;
            const result = await persistence.SaveAsync(section, prepared.Definition, ct);
            saved = true;
            await this.RegisterGroupsAsync(section, prepared, ct);
            if (planRef !== null) {
                await b.Progress.RecordSavedAsync(context, planRef, resource, context.Task.RunId, ct);
                const todo = b.PersistenceBindings.Primitives.FirstOrDefault(b.RuntimeState(context).GetTodoSnapshot().Items, item => {
                    const current = n(item);
                    if (current.Key !== 'node-' + n(planRef).NodeId)
                        return false;
                    const status = current.Status;
                    return status === NativeTodoStatus.Pending || status === NativeTodoStatus.InProgress;
                });
                if (todo !== null)
                    b.RuntimeState(context).Complete([{
                            Key: todo.Key, Reason: 'Application settings saved.'
                        }]);
            }
            return Result.Ok({
                saved: true, section, status: 'completed', replayed: false, scope, resourceRef: resource, verification: 'HostAcknowledged', result, bindings: prepared.Bindings
            });
        }
        catch (error) {
            if (this.Is(error, 'OperationCanceledException') && b.IsCancellationRequested(ct) || this.Is(error, 'OutOfMemoryException'))
                throw error;
            const status = saved ? 'saved_progress_pending' : writing ? 'outcome_unknown' : 'not_written';
            const input = this.Is(error, 'AppSettingsInputException'), unsupported = input ? false : this.Is(error, 'NotSupportedException');
            const invalidError = input || unsupported ? false : this.Is(error, 'JsonException') || this.Is(error, 'ArgumentException') || this.Is(error, 'InvalidDataException') || this.Is(error, 'AIBuilderValidationException');
            const code = input ? 'app_settings_input_invalid' : unsupported ? 'app_settings_host_capability_unavailable' : invalidError ? 'app_settings_invalid' : 'app_settings_execution_failed';
            const expected = this.Is(error, 'AppSettingsInputException') || this.Is(error, 'NotSupportedException') || this.Is(error, 'JsonException') || this.Is(error, 'ArgumentException') || this.Is(error, 'InvalidDataException') || this.Is(error, 'AIBuilderValidationException');
            if (!expected)
                b.LogError(context, error, 'Application settings execution failed. Section={Section}', section);
            return Result.Reject(code, expected ? b.ExceptionMessage(error) : 'Application settings execution could not finish; read the current settings to check the result.', {
                section, path: error instanceof NativeAppSettingsInputException ? error.Path : b.AppSettingsInputPath(error), writeStatus: status, correctable: !writing
            });
        }
        finally {
            if (writer !== null)
                b.Release(writer);
        }
    }
    async ValidateEntryAsync(section, planRef, ct) {
        const b = this.Bindings, context = b.Factory;
        if (context.Task.AgentType === 'AppAgent') {
            if (planRef === null)
                invalid('AppAgent must pass the approved classification planRef.');
            const { Tree: tree, Node: node } = await b.SingleNode.ResolveAsync(context, planRef, 'app-' + section, ct), target = n(node.Contract).TargetRef;
            if (target !== null && (target.Kind !== 'application' || target.Id !== getRequiredApplicationScopeFromToolContext(context).AppCategory))
                invalid('The approved settings target differs from the current application.');
            const application = n(tree.Revision).TargetRef;
            if (application?.Kind === 'application' && application.Id !== getRequiredApplicationScopeFromToolContext(context).AppCategory)
                invalid('The approved application scope differs from the current host.');
            return createNativePlanRef(n(node).RevisionId, node.NodeId, node.ContentHash);
        }
        if (context.Task.AgentType !== 'AppChatAgent' || context.Task.ParentRunId !== null || planRef !== null)
            invalid('Direct settings saves belong to the root AppChat request. Approved plans execute through AppAgent.');
        if (nativeAppSettingsIsPlanOnlySection(section))
            invalid("Use the application's style, group, metadata or tag management tool for direct changes to this section.");
        await b.DirectGuard.ValidateAsync(context, ct);
        return null;
    }
    async ValidateGroupRefsAsync(reference, data, ct) {
        if (reference === null)
            return;
        const b = this.Bindings, context = b.Factory, tree = await n(context.DesignPlans).GetAsync(context.Task.TenantId, reference.RevisionId, ct) ?? invalid('Approved group plan is unavailable.'), required = new Set();
        for (const nodeValue of sequence(tree.Nodes)) {
            const node = n(nodeValue);
            if (!any(node.ExecutionDependsOn, id => id === reference.NodeId))
                continue;
            const resources = where(n(node.Contract).ResourceRefs, value => {
                const kind = b.ToLowerInvariant(n(n(value).Kind));
                return kind === 'group' || kind === 'usergroup';
            });
            const selectedRefs = select(resources, resource => n(resource).Id);
            const workflow = n(node.Contract).WorkflowPermissions;
            const first = concat(selectedRefs, workflow === null ? [] : b.WorkflowPermissionGroupRefs(workflow) ?? []);
            const component = n(node.Contract).ComponentPermissions;
            const ids = concat(first, component === null ? [] : b.ComponentPermissionGroupRefs(component) ?? []);
            for (const id of ids)
                if (!b.TryParseInt64NoneInvariant(id))
                    required.add(id);
        }
        if (required.size === 0)
            return;
        const refs = [];
        for (const group of data.getProperty('groups').enumerateArray())
            if (group.tryGetProperty('ref') !== undefined)
                refs.push(group.getProperty('ref').getString());
        if ([...required].some(id => !refs.includes(id)))
            throw new NativeAppSettingsInputException('$.data.groups[].ref', 'Provide the exact dependent plan group references before saving: ' + [...required].map(id => id ?? '').join(', '));
    }
    async RegisterGroupsAsync(section, prepared, ct) {
        if (section !== 'user-groups')
            return;
        const b = this.Bindings, context = b.Factory, p = b.PersistenceBindings.Primitives, bindings = p.Deserialize(prepared.Bindings, p.BindingsType, 'context') ?? invalid('Saved group bindings are unavailable.'), groups = p.Deserialize(prepared.Definition, p.GroupsType, 'context') ?? invalid('Prepared group records are unavailable.'), resources = [];
        for (const value of sequence(bindings)) {
            const binding = n(value), reference = binding.Ref ?? 'group:' + (binding.Id ?? ''), id = binding.Id, name = n(singleNativeListSequence(groups, group => p.FormatInt64Invariant(n(group).ID) === binding.Id)).Name;
            resources.push(b.NewSharedResource(reference, 'usergroup', id, name, p.FormatInt64Invariant(context.Task.RunId), getRequiredApplicationScopeFromToolContext(context)));
        }
        await context.SharedResources.RegisterAsync(resources, ct);
    }
}
export const nativeSaveAppSettingsParameters = [
    {
        Name: 'section', ClrType: 'System.String', Description: null, Optional: false
    },
    {
        Name: 'data', ClrType: 'System.Text.Json.JsonElement', Description: null, Optional: false
    },
    {
        Name: 'planRef', ClrType: 'PlanRef', Description: null, Optional: true, DefaultValue: null
    },
    {
        Name: 'ct', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
    }
];
export class NativeSaveAppSettingsTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'save_app_settings';
    savePolicy;
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
        this.savePolicy = platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false, true));
    }
    get Name() {
        return NativeSaveAppSettingsTool.ToolName;
    }
    get EventDisplayName() {
        return 'Save application settings';
    }
    get Description() {
        return 'Save one application settings batch. AppChat can save app-info and layout directly. AppAgent passes the approved classification planRef. For a group used by a dependent plan, set groups[].ref to its exact logical reference. Omit IDs for new records. Layout attrs require translated defaultLabels; set reorderMenus only for explicit menu ordering.';
    }
    get AgentContextType() {
        return null;
    }
    get Policy() {
        return this.savePolicy;
    }
    CreateEventDescription(_call) {
        return null;
    }
    GetInputSchemaJson(context) {
        const b = this.Operations.GetExecutionBindings(context), schema = b.PersistenceBindings.InputSchema.Build(b.Factory);
        if (b.Factory.Task.AgentType === 'AppAgent')
            n(schema.get('required')).asArray().add(Val.create('planRef', nativeJsonDomTypes.string));
        else {
            const properties = n(schema.get('properties')).asObject();
            properties.remove('planRef');
            const sections = n(n(properties.get('section')).get('enum')).asArray();
            for (const section of Array.from(sections).filter(value => nativeAppSettingsIsPlanOnlySection(n(value).getValue(nativeJsonDomTypes.string))))
                sections.remove(section);
            const branches = n(schema.get('oneOf')).asArray();
            for (const branch of Array.from(branches).filter(value => nativeAppSettingsIsPlanOnlySection(n(n(n(n(value).get('properties')).get('section')).get('const')).getValue(nativeJsonDomTypes.string))))
                branches.remove(branch);
        }
        return schema.toJsonString();
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeSaveAppSettingsHandler(this.Operations.GetExecutionBindings(context)), nativeSaveAppSettingsParameters);
    }
}
