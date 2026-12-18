import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeServicePortalSections, nativeJsonDomTypes, NativeJsonDomValue, nativeListObject as n, nativeListEnumerable as source, filterNativeListSequence as where, resolveNativeJsonSerializerPolicy } from '../core/index.js';
import { nativeServicePortalSectionFromSchema } from './native-service-portal-sections.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Entire ServicePortalPlanExecution: fixed-plan resolution, ordered durable patches and default-group application. */
export class NativeServicePortalPlanExecution {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ResolveAsync(factory, ct) {
        const execution = this.Bindings.Runtime.Execution, approved = await execution.Bindings.ObjectExecution.ValidatePlanAsync(factory, ct);
        const agent = factory.AgentContext.GetRequired(execution.Bindings.ContextType);
        if (approved === null)
            return agent.Requirements.ApprovedSections;
        return (n(approved.Node.Contract).ServicePortalSections ?? invalid('The approved Portal plan has no structured section contract; replan before execution.')).ResolveReferences(approved.Tree, approved.Node, true);
    }
    async ApplyAsync(factory, sections, ct) {
        const b = this.Bindings, execution = b.Runtime.Execution, agent = factory.AgentContext.GetRequired(execution.Bindings.ContextType);
        if (agent.State.ExecutionResult !== null)
            return;
        await b.UserChanges.ApplyFieldsAsync(factory, sections, ct);
        const deferred = agent.State.DeferredSectionInputs;
        for (const [key, schema, supplied] of NativeServicePortalSections.OrderedRequests(sections, b.Sections)) {
            const section = nativeServicePortalSectionFromSchema(schema, b.Runtime);
            let input = supplied !== null && supplied.valueKind !== 'Null' ? supplied : null;
            const legacy = n(deferred).get(key);
            if (legacy !== undefined) {
                if (input !== null && !execution.Bindings.ObjectExecution.Bindings.ObjectSupport.Equal(input, legacy, execution.Bindings.ObjectExecution.Bindings.Primitives.Types.Element))
                    invalid('The deferred Portal section differs from the approved contract; replan the operation.');
                input ??= legacy;
            }
            if (input !== null) {
                if (key === 'user-view') {
                    const id = sections?.UserViewId;
                    if (id != null) {
                        const configuration = factory.AgentContext.GetRequired(execution.Bindings.ContextType).State.PortalConfiguration;
                        const layout = configuration === null ? null : b.Primitives.SingleOrDefaultLayout(n(configuration.PortalUser).Layouts);
                        if (layout?.LayoutId !== id)
                            invalid('The PortalUser view differs from the approved target.');
                    }
                }
                const result = await section.ApplyAsync(factory, input, ct);
                if (n(result).Status !== NativeToolExecutionStatus.Completed)
                    invalid(result.Error?.Message ?? 'The approved Portal section could not be saved.');
            }
            if (key === 'groups') {
                const target = sections?.DefaultGroupId;
                if (target != null)
                    await this.ApplyDefaultGroupAsync(factory, target, ct);
            }
        }
    }
    async ApplyDefaultGroupAsync(factory, target, ct) {
        const b = this.Bindings, execution = b.Runtime.Execution, p = b.Primitives;
        const result = await execution.ApplyAsync(factory, 'default-group', 'defaultGroupId', p.SerializeDefaultStringToElement(target), '{"type":"object","required":["defaultGroupId"],"additionalProperties":false,"properties":{"defaultGroupId":{"type":"string"}}}', packageValue => {
            let id = target;
            if (n(target).startsWith('ref:')) {
                const agent = factory.AgentContext.GetRequired(execution.Bindings.ContextType), original = agent.Requirements.ExistingPortal ?? agent.State.NativeCreation ?? invalid('The original Portal group identities are unavailable.');
                const originalIds = new Set(Array.from(source(n(original.Portal).Groups), group => n(group).ID));
                const groups = p.DeserializeGroupsNode(n(n(packageValue.get('Portal')).get('Groups')), execution.Bindings.ObjectExecution.Bindings.Primitives.Types.GroupList, resolveNativeJsonSerializerPolicy('context'));
                const matches = Array.from(where(groups, group => !originalIds.has(n(group).ID) && group.Name === target.slice(4)));
                if (matches.length !== 1)
                    invalid('The approved new default group has no unique saved identity.');
                id = p.FormatInt64Invariant(n(matches[0]).ID);
            }
            n(packageValue.get('Portal')).set('DefaultGroupId', NativeJsonDomValue.create(id, nativeJsonDomTypes.string));
        }, saved => ({ defaultGroupId: p.FormatInt64Invariant(n(saved.Portal).DefaultGroupId) }), ct);
        if (n(result).Status !== NativeToolExecutionStatus.Completed)
            invalid(result.Error?.Message ?? 'The default Portal group could not be saved.');
    }
}
