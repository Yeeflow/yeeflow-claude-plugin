import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeResourceBaselineRef } from '../contracts/native-resource-baseline.js';
import { NativeBusinessResourceBaselineCore, NativeDesignPlanRevisionInputs, NativeAppSettingsPlanCatalog, NativeDesignPlanTree as Tree, NativeDesignPlanStatus, NativeDesignPlanAgentTypes as Types, nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, assignNativeBusinessResourceBaseline, nativeDesignObjectRefEquals, createNativeResourceBaseline } from '../core/index.js';
import { nativeDesignPlanJsonPolicy } from '../core/index.js';
import { readNativeListFieldProjection } from './native-list-field-projection.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** All members of Source BusinessResourceBaselines, with the two pure methods delegated to their sole Core owner. */
export class NativeBusinessResourceBaselines {
    Validator;
    Bindings;
    Dependencies;
    RevisionInputs;
    constructor(Validator, Bindings, Dependencies) {
        this.Validator = Validator;
        this.Bindings = Bindings;
        this.Dependencies = Dependencies;
        this.RevisionInputs = new NativeDesignPlanRevisionInputs(Validator);
    }
    GetStore(context) {
        return n(context).DesignPlans ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', 'The host has not enabled design plan persistence.'); })();
    }
    async SaveTreeAsync(context, tree, ct) {
        if (!await this.GetStore(context).TrySaveAsync(tree, n(n(tree).Revision).VersionNo, ct))
            invalid('The plan changed concurrently. Retry with current state.');
    }
    async LoadPreviousAsync(context, current, ct) {
        const revisionId = n(n(current).Revision).BasedOnRevisionId;
        if (revisionId === null)
            return null;
        const previous = await this.GetStore(context).GetAsync(n(context.Task).TenantId, revisionId, ct) ?? invalid('The previous design revision is unavailable.');
        if (n(previous.Revision).TenantId !== current.Revision.TenantId || previous.Revision.ChatId !== current.Revision.ChatId
            || previous.Revision.EntryAgentType !== current.Revision.EntryAgentType)
            invalid('The previous design revision belongs to a different planning scope.');
        const recovery = n(current.Revision.Generation), prior = n(previous.Revision.Generation);
        if (recovery.RecoverySourceVersion != null && (previous.Revision.VersionNo !== recovery.RecoverySourceVersion
            || previous.Revision.Status !== NativeDesignPlanStatus.Draft || (prior.AppRecoveryScope ?? null) !== (recovery.AppRecoveryScope ?? null)
            || prior.RootRunId !== (recovery.RecoverySourceRootRunId ?? recovery.RootRunId)))
            invalid('The source draft changed after recovery started. Submit a new plan.');
        return previous;
    }
    ReadDataListDefinition(definition) {
        return this.Bindings.Serialization.Deserialize(definition, this.Bindings.DefinitionTypes.DataList, nativeDesignPlanJsonPolicy)
            ?? invalid('The fixed Data List definition is invalid.');
    }
    ReadWorkflowPermissionsAsync(context, tree, node, ct) { return this.ReadPermissionsAsync(context, tree, node, ct); }
    ReadDataListPermissionsAsync(context, tree, node, ct) { return this.ReadPermissionsAsync(context, tree, node, ct); }
    ReadComponentPermissionsAsync(context, tree, node, ct) { return this.ReadPermissionsAsync(context, tree, node, ct); }
    async ReadPermissionsAsync(context, tree, node, ct) {
        let section;
        switch (n(node).PlannerAgentType) {
            case Types.DataList:
            case Types.DocumentLibrary:
                section = 'datalist-permissions';
                break;
            case Types.ApprovalWorkflow:
                section = 'workflow-permissions';
                break;
            case Types.Dashboard:
            case Types.DataReport:
            case Types.FormReport:
                section = 'component-permissions';
                break;
            default: invalid('Permissions belong to the assigned resource Planner.');
        }
        const root = await this.ResolveAsync(context, tree, node, ct) ?? invalid('A new resource has no existing permissions baseline.');
        const find = (source) => {
            const values = n(n(source).Revision).Baselines;
            return values === null ? null : this.Validator.Bindings.Query.SingleOrDefault(values, item => {
                const value = n(item);
                return this.SameRef(value.ResourceRef, root.ResourceRef) && value.ApplicationSection === section && value.AppId === root.AppId && value.ListSetId === root.ListSetId;
            });
        };
        const existing = find(tree);
        if (existing !== null)
            return existing;
        if (n(tree.Revision).Status !== NativeDesignPlanStatus.Draft)
            invalid('Only draft plans may capture a permission baseline.');
        const previous = await this.LoadPreviousAsync(context, tree, ct);
        let prior = previous === null ? null : find(previous);
        if (prior === null && n(n(node.Contract).Baseline).OwnerRevisionId !== tree.Revision.RevisionId) {
            const owner = await this.GetStore(context).GetAsync(n(context.Task).TenantId, n(node.Contract.Baseline).OwnerRevisionId, ct)
                ?? invalid('The Workflow baseline owner is unavailable.');
            prior = find(owner);
        }
        let definition;
        if (prior !== null)
            definition = prior.Definition;
        else {
            const host = n(context.HostServices).AppResources ?? invalid('Resource permission queries are unavailable.');
            if (section === 'component-permissions') {
                const target = this.Dependencies.Permissions.Component.Target(context, node.Kind, n(root.ResourceRef).Id);
                definition = this.Serialize(await this.Dependencies.Permissions.Component.ReadAsync(host, target, ct), 'ComponentPermissionSnapshot');
            }
            else if (section === 'datalist-permissions') {
                const list = this.ReadDataListDefinition(root.Definition);
                definition = this.Serialize(await this.Dependencies.Permissions.DataList.ReadAsync(host, this.Dependencies.Permissions.DataList.Target(context, list), ct), 'ComponentPermissionSnapshot');
            }
            else {
                const workflow = this.Bindings.Serialization.Deserialize(root.Definition, this.Bindings.DefinitionTypes.Workflow, 'context')
                    ?? invalid('The fixed Workflow definition is invalid.');
                const target = await this.Dependencies.Permissions.Workflow.ResolveTargetAsync(context, workflow.Key, ct);
                definition = this.Serialize(await this.Dependencies.Permissions.Workflow.ReadAsync(host, target, ct), 'WorkflowPermissions');
            }
        }
        const baseline = { ...root, BaselineId: n(context.IdGenerator).NextStringId(), ApplicationSection: section,
            Definition: definition.clone(), ContentHash: this.Bindings.Integrity.Hash(definition), CapturedAt: prior?.CapturedAt ?? this.Bindings.Clock.UtcNow() };
        tree = this.AddBaseline(tree, baseline);
        this.Bindings.Integrity.Validate(tree, this.Validator.Bindings.Query);
        await this.SaveTreeAsync(context, tree, ct);
        return baseline;
    }
    async ReadApplicationSectionAsync(context, tree, node, section, ct) {
        if (n(node).PlannerAgentType !== Types.App || node.ParentNodeId !== null || !AppSettingsHasSection(section))
            invalid('Application classifications belong to the root application Planner.');
        const root = await this.ResolveAsync(context, tree, node, ct) ?? invalid('The application has no fixed existing baseline.');
        const find = (source) => n(n(source).Revision).Baselines === null ? null
            : this.Validator.Bindings.Query.SingleOrDefault(source.Revision.Baselines, value => this.SameRef(n(value).ResourceRef, root.ResourceRef) && value.ApplicationSection === section);
        const existing = find(tree);
        if (existing !== null)
            return existing;
        if (n(tree.Revision).Status !== NativeDesignPlanStatus.Draft)
            invalid('Only a draft application plan may capture a new classification baseline.');
        const owner = n(n(node.Contract).Baseline).OwnerRevisionId === tree.Revision.RevisionId ? tree
            : await this.GetStore(context).GetAsync(n(context.Task).TenantId, n(node.Contract.Baseline).OwnerRevisionId, ct) ?? invalid('The application baseline owner is unavailable.');
        const prior = find(owner), sectionNode = { ...node, Kind: 'app-' + (section ?? '') + '-plan' };
        const definition = prior?.Definition ?? await this.ReadCurrentAsync(context, sectionNode, root.ResourceRef, ct);
        const baseline = { ...root, BaselineId: n(context.IdGenerator).NextStringId(), ApplicationSection: section,
            Definition: definition.clone(), ContentHash: this.Bindings.Integrity.Hash(definition), CapturedAt: prior?.CapturedAt ?? this.Bindings.Clock.UtcNow() };
        tree = this.AddBaseline(tree, baseline);
        this.Bindings.Integrity.Validate(tree, this.Validator.Bindings.Query);
        await this.SaveTreeAsync(context, tree, ct);
        return baseline;
    }
    async CaptureAsync(context, tree, node, ct) {
        const target = NativeBusinessResourceBaselineCore.Target(tree, node);
        if (target !== null)
            NativeBusinessResourceBaselineCore.ValidateTarget(context, node, target);
        if (n(node.Contract).Baseline !== null) {
            await this.ResolveAsync(context, tree, node, ct);
            return tree;
        }
        if (target === null)
            return tree;
        if (n(tree.Revision).Status !== NativeDesignPlanStatus.Draft)
            invalid('Only draft plans may capture a business baseline.');
        const previous = await this.LoadPreviousAsync(context, tree, ct), priorFacts = this.RevisionInputs.ForNode(previous, tree, node);
        let priorNode = null;
        if (priorFacts !== null) {
            for (const value of nativeListEnumerable(priorFacts.Nodes)) {
                priorNode = value;
                break;
            }
        }
        if (priorNode !== null && n(priorNode.Contract).Baseline === null)
            invalid('The previous update plan has no fixed baseline; submit a new update plan.');
        let reference;
        const priorReference = priorNode === null ? null : n(priorNode.Contract).Baseline;
        if (priorReference !== null) {
            await this.ResolveAsync(context, n(previous), n(priorNode), ct);
            reference = priorReference;
        }
        else {
            const scope = NativeBusinessResourceBaselineCore.Scope(context), values = n(tree.Revision).Baselines;
            let existing = values === null ? null : this.Validator.Bindings.Query.SingleOrDefault(values, value => {
                const baseline = n(value);
                return this.SameRef(baseline.ResourceRef, target) && baseline.AppId === scope.AppId && baseline.ListSetId === scope.ListSetId
                    && baseline.ApplicationSection === NativeAppSettingsPlanCatalog.ConfigurationSection(node, this.Validator.Bindings.Query);
            });
            if (existing === null) {
                let definition;
                if (node.PlannerAgentType === Types.ListWorkflow && node.ParentNodeId !== null) {
                    const parentId = node.ParentNodeId, parent = n(this.Validator.Bindings.Query.Single(tree.Nodes, value => n(value).NodeId === parentId));
                    const parentBaseline = await this.ResolveAsync(context, tree, parent, ct) ?? invalid('An existing list workflow requires its parent list baseline.');
                    const list = this.ReadDataListDefinition(parentBaseline.Definition);
                    let workflow = this.Validator.Bindings.Query.SingleOrDefault(list.Workflows, value => n(value).Id === target.Id);
                    const indexJson = workflow === null ? n(list.AdditionalProperties).get('objectIndex') : undefined;
                    if (workflow === null && indexJson !== undefined) {
                        const index = this.Bindings.Serialization.Deserialize(indexJson, this.Bindings.DefinitionTypes.ObjectIndex, 'context') ?? invalid('The fixed parent List index is invalid.');
                        const entry = this.Validator.Bindings.Query.SingleOrDefault(index.Workflows, item => n(item).WorkflowId === target.Id) ?? invalid('The workflow target is outside the fixed parent List index.');
                        const bundle = await n(n(context.HostServices).DataLists).GetWorkflowBundleAsync(n(list.ListInfo).ListId, n(entry).MappingId, ct) ?? invalid('The target Workflow bundle is unavailable.');
                        if (n(bundle.Workflow).Id !== target.Id || this.Bindings.FormatInt64Invariant(n(bundle.Mapping).ID) !== n(entry).MappingId)
                            invalid('The Workflow bundle identity differs from the fixed parent List index.');
                        workflow = bundle.Workflow;
                    }
                    if (workflow === null)
                        invalid('The workflow target is outside the fixed parent Data List baseline.');
                    definition = this.Serialize(workflow, 'Workflow');
                }
                else {
                    definition = node.PlannerAgentType === Types.ServicePortal && n(node.Contract).ServicePortalSections === null
                        ? this.Serialize(await this.Dependencies.ServicePortalBaselineReader.ReadAsync(context, ct, false) ?? invalid('The resource is unavailable in the authenticated host scope.'), 'ServicePortal')
                        : await this.ReadCurrentAsync(context, node, target, ct);
                    if (target.Kind === 'connection' && !n(node.Contract).DeleteConnection)
                        definition = this.Dependencies.ConnectionSaveVerification.RedactBaseline(definition);
                }
                // The original constructor's UTC initializer runs before every object-initializer expression.
                const initialized = createNativeResourceBaseline({ BaselineId: null, ResourceRef: null, TenantId: 0n, ChatId: 0n, AppId: 0,
                    ListSetId: null, Definition: new NativeJsonElement(), ContentHash: null }, this.Bindings.Clock);
                existing = { ...initialized, BaselineId: n(context.IdGenerator).NextStringId(), ResourceRef: target,
                    ApplicationSection: NativeAppSettingsPlanCatalog.ConfigurationSection(node, this.Validator.Bindings.Query),
                    TenantId: n(tree.Revision).TenantId, ChatId: tree.Revision.ChatId, AppId: scope.AppId, ListSetId: scope.ListSetId,
                    Definition: definition.clone(), ContentHash: this.Bindings.Integrity.Hash(definition) };
                tree = this.AddBaseline(tree, existing);
            }
            reference = new NativeResourceBaselineRef(n(tree.Revision).RevisionId, n(existing).BaselineId, target, n(existing).ContentHash);
        }
        tree = assignNativeBusinessResourceBaseline(tree, node, target, reference);
        this.Bindings.Integrity.Validate(tree, this.Validator.Bindings.Query);
        return tree;
    }
    async ResolveAsync(context, tree, node, ct) {
        const reference = n(n(node).Contract).Baseline;
        if (reference === null)
            return null;
        NativeBusinessResourceBaselineCore.ValidateTarget(context, node, reference.ResourceRef);
        const owner = reference.OwnerRevisionId === n(n(tree).Revision).RevisionId ? tree
            : await this.GetStore(context).GetAsync(n(context.Task).TenantId, reference.OwnerRevisionId, ct) ?? invalid('The resource baseline owner is unavailable.');
        const scope = NativeBusinessResourceBaselineCore.Scope(context), values = n(owner.Revision).Baselines;
        const baseline = (values === null ? null : this.Validator.Bindings.Query.SingleOrDefault(values, value => n(value).BaselineId === reference.BaselineId))
            ?? invalid('The resource baseline is unavailable.');
        if (n(tree.Revision).TenantId !== n(context.Task).TenantId || tree.Revision.ChatId !== n(context.Task).ChatId
            || n(owner.Revision).TenantId !== tree.Revision.TenantId || owner.Revision.ChatId !== tree.Revision.ChatId
            || n(baseline).TenantId !== tree.Revision.TenantId || baseline.ChatId !== tree.Revision.ChatId
            || baseline.AppId !== scope.AppId || baseline.ListSetId !== scope.ListSetId
            || baseline.ApplicationSection !== NativeAppSettingsPlanCatalog.ConfigurationSection(node, this.Validator.Bindings.Query)
            || !this.SameRef(reference.ResourceRef, NativeBusinessResourceBaselineCore.Target(tree, node)) || !this.SameRef(baseline.ResourceRef, reference.ResourceRef)
            || baseline.ContentHash !== reference.ContentHash || baseline.ContentHash !== this.Bindings.Integrity.Hash(baseline.Definition))
            invalid('The baseline reference belongs to another scope or its content changed.');
        return baseline;
    }
    SameRef(left, right) {
        return nativeDesignObjectRefEquals(left, right);
    }
    AddBaseline(tree, baseline) {
        return new Tree({ ...n(tree.Revision), Baselines: [...tree.Revision.Baselines ?? [], baseline] }, tree.Nodes);
    }
    Serialize(value, type) {
        return this.Bindings.Serialization.SerializeToElement(value, this.Bindings.DefinitionTypes[type], 'context');
    }
    async ReadCurrentAsync(context, node, target, ct) {
        NativeBusinessResourceBaselineCore.ValidateTarget(context, node, target);
        const serialize = (value, type) => value === null ? invalid('The resource is unavailable in the authenticated host scope.') : this.Serialize(value, type);
        switch (target.Kind) {
            case 'workflow': {
                const workflowType = n(node).PlannerAgentType === Types.ScheduledWorkflow ? 3 : node.PlannerAgentType === Types.ListWorkflow ? 1 : 2;
                const host = n(context.HostServices).Workflows, workflow = host === null ? null : await host.GetWorkflowAsync(target.Id, workflowType, ct);
                if ((workflow?.Id ?? null) !== target.Id || n(workflow).WorkflowType !== workflowType)
                    invalid('Workflow target identity or type mismatch.');
                return serialize(workflow, 'Workflow');
            }
            case 'datalist': {
                const listTree = await this.GetStore(context).GetAsync(n(context.Task).TenantId, n(node).RevisionId, ct), host = n(context.HostServices).DataLists;
                const list = host === null ? null : node.PlannerAgentType === Types.DataListField
                    ? await readNativeListFieldProjection(host, target.Id, ct)
                    : await this.Dependencies.DataListObjectExecution.LoadProjectionAsync(context, listTree, node, target.Id, ct);
                if ((list === null ? null : n(list.ListInfo).ListId) !== target.Id)
                    invalid('Data List target identity mismatch.');
                if (node.PlannerAgentType === Types.DocumentLibrary && n(n(list).ListInfo).Type !== 16 || node.PlannerAgentType === Types.DataList && n(n(list).ListInfo).Type !== 1)
                    invalid('Data List target type mismatch.');
                return serialize(list, 'DataList');
            }
            case 'dashboard': {
                const host = n(context.HostServices).Dashboards, page = host === null ? null : await host.GetDashboardAsync(target.Id, ct);
                if ((page?.LayoutId ?? null) !== target.Id)
                    invalid('Dashboard target identity mismatch.');
                return serialize(page, 'Dashboard');
            }
            case 'formreport': {
                const host = n(context.HostServices).FormReports, report = host === null ? null : await host.GetFormReportAsync(target.Id, ct);
                if ((report === null ? null : n(report.FormReport).Id) !== target.Id)
                    invalid('Form Report target identity mismatch.');
                return serialize(report, 'FormReport');
            }
            case 'datareport': {
                const host = n(context.HostServices).DataReports, report = host === null ? null : await host.GetDataReportAsync(target.Id, ct);
                if ((report === null ? null : n(report.DataReport).Id) !== target.Id)
                    invalid('Data Report target identity mismatch.');
                return serialize(report, 'DataReport');
            }
            case 'knowledge': {
                const host = n(context.HostServices).Knowledge, value = host === null ? null : await host.GetKnowledgeAsync(target.Id, ct);
                if ((value === null ? null : this.Bindings.FormatInt64Invariant(value.ID)) !== target.Id)
                    invalid('Knowledge target identity mismatch.');
                return serialize(value, 'Knowledge');
            }
            case 'connection': {
                const host = n(context.HostServices).AppResources, connections = host === null ? [] : await host.GetAppConnectionsAsync(ct);
                const matches = [...where(connections, item => this.Bindings.FormatInt64Invariant(n(item).ID) === target.Id)];
                if (matches.length !== 1)
                    invalid('Connection target is missing or duplicated in the host inventory.');
                return serialize(n(matches[0]), 'Connection');
            }
            case 'custom-service': {
                const host = n(context.HostServices).CustomServices, value = host === null ? null : await host.GetCustomServiceAsync(target.Id, ct);
                if ((value === null ? null : this.Bindings.FormatInt64Invariant(value.ID)) !== target.Id)
                    invalid('Custom Service target identity mismatch.');
                return serialize(value, 'CustomService');
            }
            case 'akagent': {
                const host = n(context.HostServices).AIAgents, value = host === null ? null : await host.GetAgentAsync(target.Id, ct), scope = NativeBusinessResourceBaselineCore.Scope(context);
                if ((value === null ? null : this.Bindings.FormatInt64Invariant(value.ID)) !== target.Id
                    || n(value).AppId !== null && n(value).AppId !== scope.AppId
                    || n(value).ListSetId !== null && n(value).ListSetId !== scope.ListSetId)
                    invalid('AI Agent target identity or application scope mismatch.');
                return serialize(value, 'AkAgent');
            }
            case 'service-portal': return serialize(await this.Dependencies.ServicePortalBaselineReader.ReadAsync(context, ct), 'ServicePortal');
            case 'application': {
                const scope = NativeBusinessResourceBaselineCore.Scope(context);
                if (target.Id !== scope.AppCategory)
                    invalid('Application target scope mismatch.');
                const host = n(context.HostServices).AppResources ?? invalid('Application queries are unavailable.'), app = await host.GetAppAsync(ct);
                if ((app === null ? null : this.Bindings.FormatInt64Invariant(app.ID)) !== scope.ListSetId)
                    invalid('Application baseline belongs to another host scope.');
                switch (NativeAppSettingsPlanCatalog.ConfigurationSection(node, this.Validator.Bindings.Query)) {
                    case 'user-groups': return serialize({ Groups: await host.GetAppGroupsAsync(ct) }, 'Groups');
                    case 'metadata': return serialize({ Metadata: await host.GetAppMetadatasAsync(ct) }, 'Metadata');
                    case 'tags': return serialize({ Tags: await host.GetAppTagsAsync(ct) }, 'Tags');
                    case 'styles': return serialize({ Themes: await host.GetAppThemesAsync(ct) }, 'Themes');
                    default: return serialize(app, 'Application');
                }
            }
            default: return invalid('This resource domain has no baseline adapter.');
        }
    }
}
function AppSettingsHasSection(section) {
    for (const domain of NativeAppSettingsPlanCatalog.All)
        if (n(domain).Section === section)
            return true;
    return false;
}
