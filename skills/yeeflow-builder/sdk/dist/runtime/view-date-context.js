import { requireValue } from '../contracts/values.js';
import { nativeDateContextSnapshot, nativeDateParseEnvironment, restoreNativeDateContext } from './native-date-context.js';
import { resourceDigest } from './resource-release.js';
export const viewNativeDateContextPath = 'defaults/datalist/view/fixed-native-date-context.json';
export const viewRawFilterBaselinePath = 'defaults/datalist/view/fixed-filter-baseline.json';
export const viewRawFilterOutputPath = 'defaults/datalist/view/fixed-filter-output.json';
/** The serialized snapshot is retained evidence; only the original host restores its code capabilities. */
export function retainViewNativeDateContext(options, resources) {
    const { nativeDateContext: context, nativeDateContextIdentity: identity } = options;
    if (context === undefined && identity === undefined)
        return undefined;
    requireValue(context && identity, 'DependencyIncomplete', 'nativeDateContext');
    const snapshot = nativeDateContextSnapshot(context, identity), content = JSON.stringify(snapshot);
    resources.push({ relativePath: viewNativeDateContextPath, content, contentHash: resourceDigest(content), kind: 'Default' });
    return nativeDateParseEnvironment(context, identity);
}
export async function restoreViewNativeDateContext(service, identity, resources, signal) {
    const records = resources.filter(resource => resource.relativePath === viewNativeDateContextPath);
    if (records.length === 0)
        return undefined;
    requireValue(records.length === 1 && records[0].kind === 'Default' && resourceDigest(records[0].content) === records[0].contentHash, 'NativeDateSnapshotHashMismatch', 'dateContext');
    const snapshot = JSON.parse(records[0].content);
    const context = await restoreNativeDateContext(service, identity, snapshot, signal);
    return nativeDateParseEnvironment(context, identity);
}
