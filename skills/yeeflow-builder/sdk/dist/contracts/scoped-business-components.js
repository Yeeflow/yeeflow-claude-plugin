import { exact, int64, requireValue } from './values.js';
export function checkBusinessComponentScope(scope) {
    exact(scope, ['applicationId', 'appId', 'listSetId'], [], 'scope');
    requireValue(int64(scope.applicationId) === int64(scope.listSetId) && Number.isSafeInteger(scope.appId)
        && scope.appId >= 0 && scope.appId <= 2147483647, 'BusinessComponentScopeMismatch', 'scope');
}
