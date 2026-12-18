import { registeredTool } from './tool-names.js';
export const permissionToolNames = Object.freeze({
    get: registeredTool('appbuilder_component_permissions_get'),
    apply: registeredTool('appbuilder_component_permissions_apply')
});
