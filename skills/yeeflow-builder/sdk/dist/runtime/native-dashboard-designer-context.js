import { readNativeDashboardDesignerScopeData, writeNativeDashboardDesignerScopeData } from '../core/index.js';
import { NativeDesignerChatScopeSupport } from './native-designer-chat-scope.js';
import { NativeDomainDesignerChatContext, NativeDesignerChatRequirements, NativeDesignerChatState } from './native-designer-chat-context.js';
import { NativeAgentContextRegistrationRuntime } from './native-context-scope.js';
/** Entire original DashboardDesignerScope constructor/Validate, using the sole shared identity rule. */
export class NativeDashboardDesignerScope {
    DashboardID;
    Frames;
    constructor(DashboardID, Frames) {
        this.DashboardID = DashboardID;
        this.Frames = Frames;
    }
    Validate() { NativeDesignerChatScopeSupport.RequireIdentity(this.DashboardID, 'dashboardID'); }
}
export const nativeDashboardDesignerScopeType = {
    name: 'DashboardDesignerScope', is: (value) => value instanceof NativeDashboardDesignerScope,
    serialize: writeNativeDashboardDesignerScopeData, deserialize: json => { const data = readNativeDashboardDesignerScopeData(json); return data === null ? null : new NativeDashboardDesignerScope(data.DashboardID, data.Frames); },
};
/** Entire original DashboardDesignerChatAgentContext over the sole complete generic designer SDK. */
export class NativeDashboardDesignerChatAgentContext extends NativeDomainDesignerChatContext {
    AgentType = 'DashboardDesignerChatAgent';
    constructor(execution, requirements, state, bindings) {
        super(execution, requirements, state, bindings);
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('DashboardDesignerChatAgent', (execution, requirements, state) => new NativeDashboardDesignerChatAgentContext(execution, requirements, state, bindings), NativeDesignerChatState, { requirementsType: bindings.RequirementsType, stateType: bindings.StateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            stateContextIs: context => bindings.IsDesignerChatStateContext(context) });
    }
}
export function createNativeDashboardDesignerChatContextType(bindings) {
    return { name: 'DashboardDesignerChatAgentContext', is: (value) => value instanceof NativeDashboardDesignerChatAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
