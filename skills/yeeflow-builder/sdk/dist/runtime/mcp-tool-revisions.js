import { pinnedTool } from '../contracts/tool-names.js';
import agentPins from '../contracts/native-agent-copilot.generated.js';
import appPins from '../contracts/native-app.generated.js';
import { bytesHash } from './content-hash.js';
// The current binding uses the same wire contract for creation and updates.
const applicationSaveContract = 'appbuilder_application_save({workspaceId,application}): omit application.ID to create, supply it to update; LayoutView is serialized JSON; Status=0 returns Data as the application ID';
export const applicationSaveToolHash = bytesHash(applicationSaveContract);
// The frozen declarations supply the unchanged request and response shapes.
const copilotDeployment = agentPins.tools[pinnedTool('appbuilder_copilot_deploy')];
export const copilotDeploymentSaveToolHash = bytesHash(copilotDeployment.declaration.replaceAll(pinnedTool('appbuilder_copilot_deploy'), pinnedTool('appbuilder_copilot_deployment_save')));
export const appResourceListToolHash = bytesHash(appPins.tools.find(tool => tool.name === pinnedTool('appbuilder_resource_get'))
    .description.replaceAll('appbuilder_resource_get', 'appbuilder_resource_list'));
