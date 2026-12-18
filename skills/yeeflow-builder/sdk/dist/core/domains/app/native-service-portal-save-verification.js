import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
function* objects(values) { for (const value of values)
    if (value instanceof NativeJsonDomObject)
        yield value; }
/** Entire original ServicePortalSaveVerification.cs; only visible credential values participate in final equivalence. */
export class NativeServicePortalSaveVerification {
    HashContext;
    Primitives;
    constructor(HashContext, Primitives) {
        this.HashContext = HashContext;
        this.Primitives = Primitives;
    }
    Equivalent(actual, expected, baseline) {
        const left = NativeJsonDomNode.parse(actual.getRawText(), undefined, {}, this.HashContext), right = NativeJsonDomNode.parse(expected.getRawText(), undefined, {}, this.HashContext);
        if (baseline !== null) {
            const returned = n(left).get('Portal')?.get('LoginAuths');
            if (returned instanceof NativeJsonDomArray) {
                const requested = n(right).get('Portal')?.get('LoginAuths');
                if (requested instanceof NativeJsonDomArray)
                    for (const auth of objects(requested)) {
                        const logins = n(baseline.Portal).LoginAuths;
                        const original = logins === null ? null : this.Primitives.SingleOrDefault(logins, item => this.Primitives.FormatInt64Invariant(n(item).ID) === (auth.get('ID')?.toString() ?? null));
                        const saved = this.Primitives.SingleOrDefault(objects(returned), item => NativeJsonDomNode.deepEquals(item.get('ID'), auth.get('ID')));
                        if (original === null || saved === null || !NativeJsonDomNode.deepEquals(auth.get('Config'), this.Node(original.Config)))
                            continue;
                        if (!this.MatchesVisible(saved.get('Config'), auth.get('Config')))
                            return false;
                        saved.remove('Config');
                        auth.remove('Config');
                    }
            }
        }
        return NativeJsonDomNode.deepEquals(left, right);
    }
    Node(value) { return value === null ? null : NativeJsonDomNode.parse(value.getRawText(), undefined, {}, this.HashContext); }
    MatchesVisible(actual, expected) {
        if (actual === null || expected === null || this.IsMask(actual) || this.IsMask(expected))
            return true;
        if (actual instanceof NativeJsonDomObject && expected instanceof NativeJsonDomObject) {
            for (const [key, value] of actual)
                if (expected.containsKey(key) && !this.MatchesVisible(value, expected.get(key)))
                    return false;
            return true;
        }
        return NativeJsonDomNode.deepEquals(actual, expected);
    }
    IsMask(value) {
        if (!(value instanceof NativeJsonDomValue))
            return false;
        const read = value.tryGetValue(nativeJsonDomTypes.string);
        if (!read.success)
            return false;
        const text = n(read.value);
        if (text.length === 0)
            return false;
        for (let index = 0; index < text.length; index++)
            if (text.charCodeAt(index) !== 42)
                return false;
        return true;
    }
}
