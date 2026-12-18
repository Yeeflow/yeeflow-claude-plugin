import { NativeComponentPermissionRules, nativePermissionMemberType } from './native-component-permission-rules.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, mapNativeListSequence as select } from '../list/native-definition-projection.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
/** Whole original identity record, including its sole static All instance. Serialization remains in permission-json. */
export class NativeDataListPermissionIdentity {
    static All = new NativeDataListPermissionIdentity({ ID: NativeComponentPermissionRules.AllIdentityId, Name: 'All', Type: 2 });
    ID;
    Name;
    Type;
    CurrentApplicationGroup;
    constructor(data = {}) {
        this.ID = data.ID === undefined ? null : data.ID;
        this.Name = data.Name === undefined ? null : data.Name;
        this.Type = data.Type === undefined ? 0 : data.Type;
        this.CurrentApplicationGroup = data.CurrentApplicationGroup === undefined ? false : data.CurrentApplicationGroup;
    }
}
/** Entire DataListPermissionsDefinition Source, not the compatibility JSON-input algorithms. */
export class NativeDataListPermissionsDefinition {
    Rules;
    Primitives;
    Manage;
    Read;
    Write;
    constructor(Rules, Primitives, data = {}) {
        this.Rules = Rules;
        this.Primitives = Primitives;
        this.Manage = data.Manage === undefined ? [] : data.Manage;
        this.Read = data.Read === undefined ? [] : data.Read;
        this.Write = data.Write === undefined ? [] : data.Write;
    }
    Validate() { for (const [role, members] of this.Roles())
        this.ValidateRole(role, members); }
    ValidateRole(role, members) {
        const roleText = () => this.Rules.Primitives.EnumToString(role, nativePermissionMemberType('PermissionGrant', 'Role'));
        if (members === null || members.length > NativeComponentPermissionRules.MaxPrincipals)
            argument(`permissions.${roleText()} requires valid memberships.`);
        const keys = this.Rules.Primitives.NewOrdinalStringSet();
        for (const member of n(members)) {
            if (member === null || isBuilderWhitespace(member.Name ?? '') || member.Type < 1 || member.Type > 3 || member.CurrentApplicationGroup && member.Type !== 3)
                argument(`permissions.${roleText()} requires ID, Name and Type 1, 2 or 3.`);
            this.Rules.PositiveID(n(member).ID);
            if (!this.Rules.Primitives.Add(keys, `${this.Rules.Primitives.FormatInt32CurrentCulture(n(member).Type)}:${member.ID ?? ''}:${member.CurrentApplicationGroup ? 'True' : 'False'}`))
                argument(`permissions.${roleText()} contains duplicate identities.`);
            if (member.ID === NativeComponentPermissionRules.AllIdentityId && (role === 'Manage' || n(members).length !== 1 || member.Name !== 'All' || member.Type !== 2))
                argument('All must be the sole canonical identity in Read or Write; Manage forbids All.');
        }
    }
    ToConfiguration(application) {
        this.Validate();
        return { Type: 'ListRoles', BreakInherit: true, DirectGrants: this.HighestRoles(this.Primitives.SelectMany(this.Roles(), ([role, members]) => this.ToGrants(role, members, application))) };
    }
    ToGrants(role, members, application) {
        return select(members, member => ({ Role: role, Principal: {
                Kind: n(member).ID === NativeComponentPermissionRules.AllIdentityId ? 'Everyone' : member.Type === 1 ? 'User' : member.Type === 2 ? 'Organization' : 'Group',
                ID: member.ID === NativeComponentPermissionRules.AllIdentityId ? null : member.ID, Name: member.Name,
                GroupScope: member.Type === 3 ? member.CurrentApplicationGroup ? 'Application' : 'Global' : null,
                GroupApplication: member.CurrentApplicationGroup ? application : null, Ref: null,
            } }));
    }
    HighestRoles(grants) {
        return [...select(this.Primitives.GroupByOrdinal(grants, grant => this.Rules.PrincipalKey(n(grant).Principal)), group => this.Primitives.First(this.Primitives.OrderPermissionGrantsDescending(group)))];
    }
    Roles() { return [['Manage', this.Manage], ['Write', this.Write], ['Read', this.Read]]; }
}
