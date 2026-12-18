import { isNativeDesignPlanAppChild } from './native-validator-support.js';
import { NativeComponentPermissionRules } from '../permissions/native-component-permission-rules.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable, mapNativeListSequence as select, filterNativeListSequence as where, concatNativeListSequence as concat, anyNativeListSequence as any, allNativeListSequence as all } from '../list/native-definition-projection.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
/** All members of the original ResourcePermissionChanges record; persisted DTO/metadata remain in permission-json. */
export class NativeResourcePermissionChanges {
    Rules;
    BreakInherit;
    IsRestricted;
    DirectGrants;
    Export;
    constructor(Rules, data = {}) {
        this.Rules = Rules;
        this.BreakInherit = data.BreakInherit === undefined ? null : data.BreakInherit;
        this.IsRestricted = data.IsRestricted === undefined ? null : data.IsRestricted;
        this.DirectGrants = data.DirectGrants === undefined ? null : data.DirectGrants;
        this.Export = data.Export === undefined ? null : data.Export;
    }
    static FromData(data, rules) {
        return new NativeResourcePermissionChanges(rules, n(data));
    }
    get ReportBreakInherit() {
        return this.BreakInherit ?? (this.DirectGrants !== null && this.DirectGrants.length > 0 ? true : null);
    }
    get GroupRefs() {
        const refs = select(where(this.Principals(), principal => principal?.Ref != null), principal => n(principal).Ref);
        const primitives = this.Rules.Primitives;
        return (function* () {
            const seen = primitives.NewOrdinalStringSet();
            for (const reference of refs)
                if (primitives.Add(seen, reference))
                    yield reference;
        })();
    }
    static Component(kind) {
        switch (kind) {
            case 'dashboard-plan': return 'Dashboard';
            case 'datareport-plan': return 'DataReport';
            case 'formreport-plan': return 'FormReport';
            default: return argument('Component permissions belong to Dashboard, Data Report or Form Report plans.');
        }
    }
    Principals() {
        return concat(select(where(this.DirectGrants ?? [], grant => grant !== null), grant => n(grant).Principal), this.Export?.Members ?? []);
    }
    Validate(kind, scope) {
        const component = NativeResourcePermissionChanges.Component(kind), dashboard = component === 'Dashboard';
        if (dashboard ? this.BreakInherit !== null || this.Export !== null || this.IsRestricted === null && this.DirectGrants === null
            : this.IsRestricted !== null || this.BreakInherit === null && this.DirectGrants === null && this.Export === null)
            argument('Supply only permission changes supported by this component.');
        if ((dashboard ? this.IsRestricted === true : this.BreakInherit === true) && this.DirectGrants === null)
            argument('Provide complete DirectGrants when enabling independent or restricted access.');
        if (this.DirectGrants !== null && any(this.DirectGrants, grant => grant === null || grant.Principal === null)
            || this.Export !== null && this.Export.Members === null || this.Export !== null && any(this.Export.Members, principal => principal === null))
            argument('Complete valid permission memberships are required.');
        const checkRefs = (members, active) => {
            const refs = this.Rules.Primitives.NewOrdinalStringSet();
            for (const value of where(members, principal => n(principal).Ref !== null)) {
                const principal = n(value);
                if (!active || principal.Kind !== 'Group' || principal.ID !== null
                    || principal.GroupScope !== null && principal.GroupScope !== 'Application'
                    || principal.GroupApplication !== null && (principal.GroupApplication.AppID !== n(scope).AppId || principal.GroupApplication.ListSetID !== scope.ListSetId)
                    || principal.Ref === null || isBuilderWhitespace(principal.Ref) || principal.Ref.length > 128
                    || this.Rules.Primitives.TryParseInt64InvariantNone(principal.Ref).Success || !this.Rules.Primitives.Add(refs, principal.Ref))
                    argument('Ref must identify a unique planned application group, without an ID.');
            }
        };
        checkRefs(select(this.DirectGrants ?? [], grant => n(grant).Principal), dashboard ? this.IsRestricted !== false : this.BreakInherit !== false);
        checkRefs(this.Export?.Members ?? [], this.Export?.Mode === 'Selected');
        if (this.DirectGrants !== null && this.DirectGrants.length > NativeComponentPermissionRules.MaxPrincipals
            || this.Export !== null && n(this.Export.Members).length > NativeComponentPermissionRules.MaxPrincipals
            || this.DirectGrants !== null && any(this.DirectGrants, grant => n(n(grant).Principal).Ref !== null
                && (dashboard ? n(grant).Role !== 'Read' : n(grant).Role !== 'Read' && n(grant).Role !== 'Manage')))
            argument('Invalid permission roles or membership size.');
        const physical = this.Rules.Primitives.WithRecord(this, () => ({
            DirectGrants: this.DirectGrants === null ? null : Array.from(where(this.DirectGrants, grant => n(n(grant).Principal).Ref === null)),
            Export: this.Export === null ? null : this.Rules.Primitives.WithRecord(this.Export, () => ({
                Members: Array.from(where(n(this.Export).Members, principal => n(principal).Ref === null)),
            })),
        }));
        const initial = dashboard ? { Type: 'LayoutRoles', IsRestricted: true, DirectGrants: [] }
            : { Type: 'ReportRoles', BreakInherit: false, DirectGrants: [], Export: { Mode: 'Disabled', Members: [] } };
        this.Rules.ValidateConfiguration({ Component: component, AppID: n(scope).AppId, ListSetID: scope.ListSetId, ID: '1', ParentListID: null }, physical.Merge(initial));
    }
    ValidateGroupDependencies(tree, node) {
        if (!any(this.GroupRefs, () => true))
            return;
        if (!isNativeDesignPlanAppChild(tree, node))
            argument('Permission group references require an application user-groups dependency.');
        let count = 0;
        for (const dependency of nativeListEnumerable(n(tree).Nodes)) {
            if (any(n(node).ExecutionDependsOn, id => id === n(dependency).NodeId)
                && n(dependency).ParentNodeId === node.ParentNodeId && n(dependency).Kind === 'app-user-groups-plan')
                count++;
        }
        if (count !== 1)
            argument('Permission group references require an application user-groups dependency.');
    }
    BindGroups(bindings, scope) {
        const bind = (principal) => {
            const reference = n(principal).Ref;
            return reference === null ? principal : this.Rules.Primitives.WithRecord(n(principal), () => ({
                Ref: null, ID: n(bindings).Get(reference), GroupScope: 'Application',
                GroupApplication: { AppID: n(scope).AppId, ListSetID: scope.ListSetId },
            }));
        };
        return this.Rules.Primitives.WithRecord(this, () => ({
            DirectGrants: this.DirectGrants === null ? null : Array.from(select(this.DirectGrants, grant => this.Rules.Primitives.WithRecord(n(grant), () => ({ Principal: bind(n(grant).Principal) })))),
            Export: this.Export === null ? null : this.Rules.Primitives.WithRecord(this.Export, () => ({ Members: Array.from(select(n(this.Export).Members, bind)) })),
        }));
    }
    Merge(current) {
        const primitives = this.Rules.Primitives;
        if (primitives.IsConfiguration(current, 'LayoutRolePermissionConfiguration'))
            return primitives.WithRecord(current, () => ({
                IsRestricted: this.IsRestricted ?? current.IsRestricted, DirectGrants: this.IsRestricted === false ? [] : this.DirectGrants ?? current.DirectGrants,
            }));
        if (primitives.IsConfiguration(current, 'ReportRolePermissionConfiguration'))
            return primitives.WithRecord(current, () => ({
                BreakInherit: this.ReportBreakInherit ?? current.BreakInherit,
                DirectGrants: this.BreakInherit === false ? [] : this.DirectGrants ?? current.DirectGrants, Export: this.Export ?? current.Export,
            }));
        return argument('Unsupported component permission configuration.');
    }
    MatchesPrepared(actual) {
        const primitives = this.Rules.Primitives;
        const members = (requested, prepared) => {
            const physical = primitives.ToOrdinalStringSet(select(where(requested, principal => n(principal).Ref === null), principal => this.Rules.PrincipalKey(principal)));
            const remaining = Array.from(where(prepared, principal => !physical.has(this.Rules.PrincipalKey(principal))));
            let logical = 0;
            const subset = primitives.IsSubsetOf(physical, select(prepared, principal => this.Rules.PrincipalKey(principal)));
            if (!subset)
                return false;
            for (const principal of nativeListEnumerable(requested))
                if (n(principal).Ref !== null)
                    logical++;
            return remaining.length === logical && all(remaining, principal => n(principal).Kind === 'Group' && n(principal).GroupScope === 'Application');
        };
        const grants = (prepared) => this.DirectGrants === null
            || all(primitives.GetPermissionRoles(), role => members(select(where(this.DirectGrants, grant => n(grant).Role === role), grant => n(grant).Principal), select(where(prepared, grant => n(grant).Role === role), grant => n(grant).Principal)));
        if (primitives.IsConfiguration(actual, 'LayoutRolePermissionConfiguration'))
            return (this.IsRestricted === null || actual.IsRestricted === this.IsRestricted)
                && (this.IsRestricted === false ? n(actual.DirectGrants).length === 0 : grants(actual.DirectGrants));
        if (primitives.IsConfiguration(actual, 'ReportRolePermissionConfiguration'))
            return (this.ReportBreakInherit === null || actual.BreakInherit === this.ReportBreakInherit)
                && (this.BreakInherit === false ? n(actual.DirectGrants).length === 0 : grants(actual.DirectGrants))
                && (this.Export === null || n(actual.Export).Mode === this.Export.Mode && members(this.Export.Members, n(actual.Export).Members));
        return false;
    }
}
