import { nativeContextFramesJsonType } from '../../native-context-json.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
export const nativeDashboardDesignerScopeJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DashboardDesignerScope', constructorParameters: true, members: [
        { name: 'DashboardID', jsonName: 'dashboardID', type: { kind: 'string' } }, { name: 'Frames', jsonName: 'frames', type: nativeContextFramesJsonType },
    ] };
export function readNativeDashboardDesignerScopeData(json) {
    return deserializeNativeJson(json, nativeDashboardDesignerScopeJsonType, 'context');
}
export function writeNativeDashboardDesignerScopeData(value) {
    return serializeNativeJson(value, nativeDashboardDesignerScopeJsonType, 'context');
}
