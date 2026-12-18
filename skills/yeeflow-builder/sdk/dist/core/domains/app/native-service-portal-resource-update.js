import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode, NativeJsonDomArray, NativeJsonDomObject, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeServicePortalVerifiedResourceChange } from '../design-plan/native-app-execution-plan.js';
import { readNativeServicePortalResourceChanges } from '../design-plan/native-service-portal-sections.js';
import { NativeServicePortalResourceConstants as R } from './native-service-portal-resource-constants.js';
import { NativeServicePortalBasicConflictException } from './native-service-portal-object-support.js';
import { nativeListObject as n, filterNativeListSequence as where } from '../list/native-definition-projection.js';
function conflict(message) { throw new NativeServicePortalBasicConflictException(message); }
function* objects(rows) { for (const row of rows)
    if (row instanceof NativeJsonDomObject)
        yield row; }
/** Complete pure members of original ServicePortalResourceUpdate.cs. ReadChanges and Change reuse their sole Sections owner. */
export class NativeServicePortalResourceUpdate {
    HashContext;
    Primitives;
    constructor(HashContext, Primitives) {
        this.HashContext = HashContext;
        this.Primitives = Primitives;
    }
    ValidateChanges(input) { readNativeServicePortalResourceChanges(input, this.Primitives); }
    ConfirmChanges(input, projected, saved) {
        if (input === null || input.valueKind !== 'Object' || input.tryGetProperty('changes') === undefined)
            return null;
        if (!this.MatchesIntent(input, projected, saved))
            throw new NativeChildRuntimeError('InvalidDataException', 'The verified Portal resources do not match the approved changes.');
        return readNativeServicePortalResourceChanges(input, this.Primitives).map(change => new NativeServicePortalVerifiedResourceChange(change.Id, change.Type, change.Enabled));
    }
    MatchesIntent(input, expected, actual) {
        for (const collection of ['lists', 'dashboards', 'menus'])
            if (input.tryGetProperty(collection) !== undefined && !NativeJsonDomNode.deepEquals(this.ReadArray(expected, collection), this.ReadArray(actual, collection)))
                return false;
        const groups = new Map();
        for (const change of readNativeServicePortalResourceChanges(input, this.Primitives)) {
            const values = groups.get(change.Collection);
            if (values === undefined)
                groups.set(change.Collection, [change]);
            else
                values.push(change);
        }
        for (const [collection, changes] of groups) {
            const entries = this.ReadArray(actual, collection), other = this.ReadArray(actual, this.OtherCollection(collection));
            for (const change of changes) {
                const entry = this.Find(entries, change.Id);
                if (this.Find(other, change.Id) !== null || (change.Enabled ? entry === null || !this.HasType(entry, change.Type) : entry !== null))
                    return false;
            }
        }
        return true;
    }
    Conflict(target) { return conflict('Portal ' + target + ' changed after planning. Review its current value in a new plan.'); }
    OtherCollection(collection) { return collection === 'lists' ? 'dashboards' : 'lists'; }
    ReadArray(resources, collection) {
        const type = collection === 'menus' ? R.Menus.Type : R.PortalSource.Type, rows = Array.from(where(resources, row => n(row).Category === R.PortalSource.Category && row.Type === type));
        if (rows.length === 0)
            return new NativeJsonDomArray(undefined, undefined, this.HashContext);
        if (rows.length !== 1 || n(rows[0]).Content.valueKind !== 'Object')
            throw new NativeChildRuntimeError('InvalidDataException', "Portal resource '" + type + "' has invalid or ambiguous content.");
        const items = n(rows[0]).Content.tryGetProperty(collection);
        if (items === undefined || items.valueKind === 'Null')
            return new NativeJsonDomArray(undefined, undefined, this.HashContext);
        const parsed = NativeJsonDomNode.parse(items.getRawText(), undefined, {}, this.HashContext);
        if (!(parsed instanceof NativeJsonDomArray))
            throw new NativeChildRuntimeError('InvalidDataException', "Portal resource '" + collection + "' must be an array.");
        return parsed;
    }
    Find(rows, id) { return this.Primitives.SingleOrDefault(objects(rows), row => (row.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === id); }
    HasType(entry, type) { return (n(entry).get('type')?.toString() ?? null) === this.Primitives.FormatInt32Invariant(type); }
}
