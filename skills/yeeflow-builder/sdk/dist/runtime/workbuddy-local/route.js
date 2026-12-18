import { exact, object, requireValue, text } from '../../contracts/values.js';
export function selectWorkBuddyRoute(input, publication, environment) {
    const { object: requestedObject, operation, targetEnvironment } = exact(input, ['object', 'operation'], ['targetEnvironment'], 'input');
    const objectName = text(requestedObject, 'object');
    const operationName = text(operation, 'operation');
    requireValue(targetEnvironment === undefined || targetEnvironment === 'uat' || targetEnvironment === 'production', 'WorkBuddyInvalidTargetEnvironment', 'targetEnvironment');
    requireValue(targetEnvironment === undefined || targetEnvironment === environment, 'WorkBuddyTargetEnvironmentMismatch', 'targetEnvironment');
    requireValue(publication, 'WorkBuddyObjectRoutesUnavailable', 'objectRoutes');
    const index = object(publication, 'objectRoutes');
    requireValue(Array.isArray(index.routes), 'WorkBuddyObjectRoutesUnavailable', 'routes');
    const route = index.routes.find(row => row.object === objectName);
    requireValue(route, 'WorkBuddyObjectRouteNotFound', 'object');
    const operations = object(route.operations, 'operations');
    requireValue(Object.hasOwn(operations, operationName), 'WorkBuddyObjectRouteNotFound', 'operation');
    const { entry, planner, execution } = route.operations[operationName].profiles ?? route;
    const names = [...entry, planner, ...execution];
    const profiles = object(index.agents, 'agents');
    const profilePaths = Object.fromEntries([...new Set(names)].map(agent => {
        const profile = object(profiles[agent], 'agent');
        return [agent, text(profile.profile, 'profile')];
    }));
    return { object: objectName, operation: operationName, entry, planner, execution, ...(route.parentPlanners && { parentPlanners: route.parentPlanners }),
        profilePaths, resourceVersion: index.resourceVersion, targetEnvironmentConfirmed: targetEnvironment !== undefined,
        available: operations[operationName] };
}
