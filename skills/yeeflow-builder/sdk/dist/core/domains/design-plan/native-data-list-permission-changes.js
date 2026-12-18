import { equivalentNativeDataListPermissionConfigurations } from './native-data-list-permission-execution.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeListObject as n, filterNativeListSequence as where } from '../list/native-definition-projection.js';
/** Entire original DataListPermissionChanges record; full Definition owns ValidateRole/ToGrants/HighestRoles. */
export class NativeDataListPermissionChanges {
    Definition;
    Manage;
    Read;
    Write;
    constructor(Definition, data = {}) {
        this.Definition = Definition;
        this.Manage = data.Manage === undefined ? null : data.Manage;
        this.Read = data.Read === undefined ? null : data.Read;
        this.Write = data.Write === undefined ? null : data.Write;
    }
    static FromData(data, definition) { return new NativeDataListPermissionChanges(definition, data); }
    Validate() {
        if (this.Manage === null && this.Read === null && this.Write === null)
            throw new NativeChildRuntimeError('ArgumentException', 'Specify at least one Data List permission role.');
        for (const [role, members] of this.Roles())
            if (members !== null)
                this.Definition.ValidateRole(role, members);
    }
    Merge(current, inherited, application) {
        this.Validate();
        const existing = n(current).BreakInherit ? current.DirectGrants : inherited;
        const grants = this.Definition.Primitives.SelectMany(this.Roles(), ([role, members]) => members === null
            ? where(existing, grant => n(grant).Role === role) : this.Definition.ToGrants(role, members, application));
        return { Type: 'ListRoles', BreakInherit: true, DirectGrants: this.Definition.HighestRoles(grants) };
    }
    MatchesPrepared(configuration, application) {
        return equivalentNativeDataListPermissionConfigurations(configuration, this.Merge(configuration, [], application), this.Definition.Rules);
    }
    Roles() { return [['Manage', this.Manage], ['Write', this.Write], ['Read', this.Read]]; }
}
