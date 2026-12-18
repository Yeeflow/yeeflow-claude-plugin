import { NativeServicePortalGroupsSectionSchema, NativeServicePortalResourcesSectionSchema, NativeServicePortalListFormsSectionSchema, NativeServicePortalPermissionsSectionSchema, NativeServicePortalUserViewSectionSchema, nativeServicePortalAppliedInput, NativeJsonDomNode, nativeListObject as n, filterNativeListSequence as where, applyNativeServicePortalUserViewPatch, getRequiredApplicationScopeFromToolContext, NativeServicePortalResourceConstants as Resources } from '../core/index.js';
import { NativeServicePortalSectionExecution } from './native-service-portal-section-execution.js';
/** Complete Source abstract Section behavior; the sole Core schema implementation owns its raw schema and bool overload. */
export class NativeServicePortalSection {
    Bindings;
    Schema;
    constructor(Bindings, Schema) {
        this.Bindings = Bindings;
        this.Schema = Schema;
    }
    get Parameter() { return this.Schema.Parameter; }
    GetSchema(context) { return this.Schema.GetSchema(typeof context === 'boolean' ? context : false); }
}
export class NativeServicePortalGroupsSection extends NativeServicePortalSection {
    constructor(bindings, schema = new NativeServicePortalGroupsSectionSchema(bindings.Execution.Bindings.HashContext)) { super(bindings, schema); }
    GetSchema(context) {
        if (typeof context === 'boolean')
            return this.Schema.GetSchema(context);
        const b = this.Bindings.Execution.Bindings, agent = context.AgentContext.GetRequired(b.ContextType);
        return this.Schema.GetSchema(agent.Requirements.ExistingPortal !== null || nativeServicePortalAppliedInput(agent.State, 'groups', b.HashContext, b.Inputs) !== null);
    }
    ApplyAsync(context, groups, ct) {
        return this.Bindings.Execution.ApplyAsync(context, 'groups', 'groups', groups, this.GetSchema(context), packageValue => {
            this.Bindings.Groups.Apply(n(packageValue.get('Portal')).asObject(), NativeJsonDomNode.parse(groups.getRawText(), undefined, {}, this.Bindings.Execution.Bindings.HashContext), context.IdGenerator);
        }, saved => ({ applied: true, portalId: n(saved.Portal).ID, groups: n(saved.Portal).Groups }), ct);
    }
}
export class NativeServicePortalResourcesSection extends NativeServicePortalSection {
    constructor(bindings, schema = new NativeServicePortalResourcesSectionSchema(bindings.Execution.Bindings.HashContext)) { super(bindings, schema); }
    GetSchema(context) {
        if (typeof context === 'boolean')
            return this.Schema.GetSchema(context);
        const b = this.Bindings.Execution.Bindings, agent = context.AgentContext.GetRequired(b.ContextType);
        return this.Schema.GetSchema(agent.Requirements.ExistingPortal !== null || nativeServicePortalAppliedInput(agent.State, 'resources', b.HashContext, b.Inputs) !== null);
    }
    ApplyAsync(context, resource, ct) {
        const b = this.Bindings, schema = this.GetSchema(context);
        const change = (packageValue) => {
            const agent = context.AgentContext.GetRequired(b.Execution.Bindings.ContextType);
            b.Resources.Apply(n(packageValue.get('Portal')).asObject(), NativeJsonDomNode.parse(resource.getRawText(), undefined, {}, b.Execution.Bindings.HashContext), context.RunContext, agent.Requirements.ExistingPortal === null && nativeServicePortalAppliedInput(agent.State, 'resources', b.Execution.Bindings.HashContext, b.Execution.Bindings.Inputs) === null);
        };
        const prepare = b.ResourceUpdate.ShouldRefresh(context, resource) ? baseline => b.ResourceUpdate.PrepareAsync(context, baseline, resource, ct) : null;
        return b.Execution.ApplyAsync(context, 'resources', 'resource', resource, schema, change, saved => ({ applied: true, portalId: n(saved.Portal).ID,
            resources: Array.from(where(n(saved.Portal).Resources, item => n(item).Category === Resources.PortalSource.Category && (item.Type === Resources.PortalSource.Type || item.Type === Resources.Menus.Type))) }), ct, prepare);
    }
}
export class NativeServicePortalListFormsSection extends NativeServicePortalSection {
    constructor(bindings, schema = new NativeServicePortalListFormsSectionSchema(bindings.Execution.Bindings.HashContext)) { super(bindings, schema); }
    ApplyAsync(context, input, ct) {
        return this.Bindings.Execution.ApplyAsync(context, 'list-forms', this.Parameter, input, this.GetSchema(context), packageValue => this.Bindings.ListAccess.ApplyForms(n(packageValue.get('Portal')).asObject(), input, getRequiredApplicationScopeFromToolContext(context).AppId), saved => ({ applied: true, portalId: n(saved.Portal).ID }), ct);
    }
}
export class NativeServicePortalPermissionsSection extends NativeServicePortalSection {
    constructor(bindings, schema = new NativeServicePortalPermissionsSectionSchema(bindings.Execution.Bindings.HashContext)) { super(bindings, schema); }
    ApplyAsync(context, input, ct) {
        return this.Bindings.Execution.ApplyAsync(context, 'permissions', this.Parameter, input, this.GetSchema(context), packageValue => {
            const portal = n(packageValue.get('Portal')).asObject(), generator = n(context.IdGenerator);
            this.Bindings.ListAccess.ApplyPermissions(portal, input, () => generator.NextId());
        }, saved => ({ applied: true, portalId: n(saved.Portal).ID }), ct);
    }
}
export class NativeServicePortalUserViewSection extends NativeServicePortalSection {
    constructor(bindings, schema = new NativeServicePortalUserViewSectionSchema(bindings.Execution.Bindings.HashContext)) { super(bindings, schema); }
    ApplyAsync(context, layoutView, ct) {
        return this.Bindings.Execution.ApplyAsync(context, 'user-view', 'layoutView', layoutView, this.GetSchema(context), packageValue => {
            const agent = context.AgentContext.GetRequired(this.Bindings.Execution.Bindings.ContextType);
            this.ApplyPatch(n(packageValue.get('PortalUser')).asObject(), layoutView, agent.Requirements.ApprovedSections, agent.Requirements.ExistingPortal === null);
        }, saved => ({ applied: true, portalId: n(saved.Portal).ID, layouts: n(saved.PortalUser).Layouts }), ct);
    }
    ApplyPatch(users, layoutView, sections, creating) {
        applyNativeServicePortalUserViewPatch(users, layoutView, sections, creating, this.Bindings.User);
    }
}
/** Uses the sole OrderedRequests iterator's schema identity rather than duplicating its serialization or order. */
export function nativeServicePortalSectionFromSchema(schema, bindings) {
    if (schema instanceof NativeServicePortalGroupsSectionSchema)
        return new NativeServicePortalGroupsSection(bindings, schema);
    if (schema instanceof NativeServicePortalResourcesSectionSchema)
        return new NativeServicePortalResourcesSection(bindings, schema);
    if (schema instanceof NativeServicePortalListFormsSectionSchema)
        return new NativeServicePortalListFormsSection(bindings, schema);
    if (schema instanceof NativeServicePortalPermissionsSectionSchema)
        return new NativeServicePortalPermissionsSection(bindings, schema);
    if (schema instanceof NativeServicePortalUserViewSectionSchema)
        return new NativeServicePortalUserViewSection(bindings, schema);
    throw new TypeError('An original Portal section schema identity is required.');
}
