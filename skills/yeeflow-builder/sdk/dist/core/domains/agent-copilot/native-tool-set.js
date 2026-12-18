/** Original AkAgentToolSet registration order and exact AIAgentTypes scopes. */
export const completeNativeAkAgentToolSetName = 'AkAgentToolSet';
/** Factories bind the actual complete shared tool registration and BuiltInToolBinding constructors.
 * The shared Registry calls this once at the original singleton lifecycle; no domain registry or mini tool DTO is created.
 */
export function createCompleteNativeAkAgentToolBindings(createRegistration, createBinding) {
    const types = ['JsonDocumentSymbolsTool', 'JsonDocumentReadTool', 'CopilotDelegateResponseTool',
        'DataFilterConfigureTool', 'AkAgentInitializeTool', 'AkAgentUpdateTool', 'AkAgentComponentConfigureTool'];
    return types.map(type => createBinding(createRegistration(type), type === 'CopilotDelegateResponseTool' ? ['Copilot'] : ['AkAgent', 'Copilot']));
}
