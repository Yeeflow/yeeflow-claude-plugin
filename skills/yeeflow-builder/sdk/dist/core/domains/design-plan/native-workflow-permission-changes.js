import { nativeDesignPlanWorkflowPermissionGroupRefs, validateNativeDesignPlanWorkflowPermissionGroupDependencies } from './native-validator-support.js';
import { NativeComponentPermissionRules } from '../permissions/native-component-permission-rules.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, allNativeListSequence as all } from '../list/native-definition-projection.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
/** Complete original record, using the existing sole persisted DTO/metadata and complete shared dependency checks. */
export class NativeWorkflowPermissionChanges {
    Rules;
    Submit;
    ViewApplication;
    constructor(Rules, data = {}) {
        this.Rules = Rules;
        this.Submit = data.Submit === undefined ? null : data.Submit;
        this.ViewApplication = data.ViewApplication === undefined ? null : data.ViewApplication;
    }
    static FromData(data, rules) { return new NativeWorkflowPermissionChanges(rules, data); }
    get GroupRefs() { return nativeDesignPlanWorkflowPermissionGroupRefs(this); }
    Validate(scope) {
        if (this.Submit === null && this.ViewApplication === null)
            argument('Specify at least one workflow permission audience.');
        const validateAudience = (audience) => {
            if (n(audience).Members === null || n(n(audience).Members).length > NativeComponentPermissionRules.MaxPrincipals)
                argument('A complete valid audience is required.');
            const refs = this.Rules.Primitives.NewOrdinalStringSet();
            for (const value of where(n(audience).Members, principal => principal !== null && principal.Ref !== null)) {
                const principal = n(value);
                if (n(audience).Mode !== 'Selected' || principal.Kind !== 'Group' || principal.ID !== null
                    || principal.GroupScope !== null && principal.GroupScope !== 'Application'
                    || principal.GroupApplication !== null && (principal.GroupApplication.AppID !== n(scope).AppId || principal.GroupApplication.ListSetID !== scope.ListSetId)
                    || isBuilderWhitespace(principal.Ref ?? '') || n(principal.Ref).length > 128 || this.Rules.Primitives.TryParseInt64InvariantNone(principal.Ref).Success
                    || !this.Rules.Primitives.Add(refs, principal.Ref))
                    argument('A Ref must identify a unique planned application group in a Selected audience, without an ID.');
            }
            const members = [...where(n(audience).Members, principal => principal === null || principal.Ref === null)];
            return this.Rules.Primitives.WithRecord(n(audience), () => ({ Members: members, Mode: refs.size > 0 && members.length === 0 ? 'Unrestricted' : n(audience).Mode }));
        };
        const configuration = this.Merge({ Type: 'WorkflowActions', Submit: { Mode: 'Unrestricted', Members: [] }, ViewApplication: { Mode: 'Unrestricted', Members: [] } });
        const target = { Component: 'ApprovalForm', AppID: n(scope).AppId, ListSetID: scope.ListSetId, ID: '1', ParentListID: null };
        this.Rules.ValidateConfiguration(target, this.Rules.Primitives.WithRecord(configuration, () => ({ Submit: validateAudience(configuration.Submit), ViewApplication: validateAudience(configuration.ViewApplication) })));
    }
    ValidateGroupDependencies(tree, node) {
        validateNativeDesignPlanWorkflowPermissionGroupDependencies(this, tree, node);
    }
    BindGroups(bindings, scope) {
        this.Validate(scope);
        const bind = (audience) => audience === null ? null : this.Rules.Primitives.WithRecord(audience, () => ({
            Members: [...select(audience.Members, principal => {
                    const reference = n(principal).Ref;
                    return reference === null ? principal : this.Rules.Primitives.WithRecord(n(principal), () => ({
                        ID: n(bindings).Get(reference), Ref: null, GroupScope: 'Application', GroupApplication: { AppID: n(scope).AppId, ListSetID: scope.ListSetId },
                    }));
                })],
        }));
        const resolved = this.Rules.Primitives.WithRecord(this, () => ({ Submit: bind(this.Submit), ViewApplication: bind(this.ViewApplication) }));
        resolved.Validate(scope);
        return resolved;
    }
    MatchesPrepared(configuration) {
        const matches = (requested, actual) => {
            if (requested === null)
                return true;
            const physical = this.Rules.Primitives.ToOrdinalStringSet(select(where(requested.Members, principal => n(principal).Ref === null), principal => this.Rules.PrincipalKey(principal)));
            const remaining = [...where(n(actual).Members, principal => !physical.has(this.Rules.PrincipalKey(principal)))];
            if (requested.Mode !== n(actual).Mode || !this.Rules.Primitives.IsSubsetOf(physical, select(actual.Members, principal => this.Rules.PrincipalKey(principal))))
                return false;
            let count = 0;
            for (const principal of nativeListEnumerable(requested.Members))
                if (n(principal).Ref !== null)
                    count++;
            return remaining.length === count && all(remaining, principal => n(principal).Kind === 'Group' && n(principal).GroupScope === 'Application');
        };
        return matches(this.Submit, n(configuration).Submit) && matches(this.ViewApplication, n(configuration).ViewApplication);
    }
    Merge(current) {
        return this.Rules.Primitives.WithRecord(n(current), () => ({ Submit: this.Submit ?? n(current).Submit, ViewApplication: this.ViewApplication ?? n(current).ViewApplication }));
    }
}
