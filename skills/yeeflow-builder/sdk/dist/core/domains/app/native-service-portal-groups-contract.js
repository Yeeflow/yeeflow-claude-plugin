import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomObject, NativeJsonDomArray } from '../../native-json-dom.js';
import { NativeListGroupInfo } from '../../service-portal-json.js';
import { validateNativeServicePortalGroupTargets, validateNativeServicePortalGroupRemoval } from '../design-plan/native-service-portal-sections.js';
import { NativeAppSharedSettingsBatch } from './native-shared-settings-batch.js';
import { createNativeAppGroupDefinition } from './native-shared-settings-models.js';
import { NativeAppGroupChange, NativeAppUserGroupsChanges } from './native-settings-batch-changes.js';
import { nativeListObject as n, nativeListEnumerable as source, filterNativeListSequence as where } from '../list/native-definition-projection.js';
/** Entire ServicePortalGroupsContract business, calling the sole complete AppSharedSettingsBatch.Groups. */
export class NativeServicePortalGroupsContract {
    Primitives;
    SharedSettings;
    constructor(Primitives, SharedSettings) {
        this.Primitives = Primitives;
        this.SharedSettings = SharedSettings;
    }
    Apply(portal, supplied, idGenerator) {
        if (!(supplied instanceof NativeJsonDomArray))
            throw new NativeChildRuntimeError('ArgumentException', 'Portal.Groups must be an array.');
        const value = n(portal).get('Groups'), existing = value instanceof NativeJsonDomArray ? this.Primitives.DeserializeGroups(value) : null;
        if (existing === null)
            throw new NativeChildRuntimeError('ArgumentException', 'Existing Portal.Groups must be an array.');
        const requested = this.Primitives.DeserializeChanges(supplied);
        this.ValidateTargets(requested, existing);
        const byId = this.Primitives.ToDictionaryOrdinal(existing, group => this.Primitives.FormatInt64Invariant(n(group).ID)), upserts = [];
        for (const value of where(requested, change => !n(change).Delete)) {
            const change = n(value), original = change.ID !== null ? byId.Get(change.ID) : null;
            const name = change.Name === original?.Name ? null : change.Name, description = change.Description === original?.Description ? null : change.Description;
            if (original === null || name !== null || description !== null)
                upserts.push(new NativeAppGroupChange(null, change.ID, name, description));
        }
        if (upserts.length > 0) {
            const records = existing.map(group => createNativeAppGroupDefinition({ ID: n(group).ID, Code: group.Code, Name: group.Name, Description: group.Description }));
            const changes = new NativeAppUserGroupsChanges(upserts), generator = n(idGenerator);
            const result = this.SharedSettings.Groups(records, changes, () => generator.NextId());
            for (const value of source(result.Records)) {
                const record = n(value), lookup = byId.TryGetValue(this.Primitives.FormatInt64Invariant(record.ID));
                if (lookup.found) {
                    const group = n(lookup.value);
                    group.Name = record.Name;
                    group.Description = record.Description;
                }
                else {
                    const group = new NativeListGroupInfo();
                    group.ID = record.ID;
                    group.Code = record.Code;
                    group.Name = record.Name;
                    group.Description = record.Description;
                    existing.push(group);
                }
            }
        }
        const deletes = new Set(Array.from(where(requested, change => n(change).Delete), change => n(byId.Get(n(change).ID)).ID));
        this.Primitives.RemoveAllGroups(existing, group => deletes.has(n(group).ID));
        portal.set('Groups', this.Primitives.SerializeGroupsToNode(existing));
    }
    ValidateTargets(changes, existing) {
        validateNativeServicePortalGroupTargets(n(changes), existing, this.Primitives);
    }
    ValidateRemoval(id, defaultGroupId, permissions) {
        validateNativeServicePortalGroupRemoval(id, defaultGroupId, permissions, this.Primitives);
    }
}
