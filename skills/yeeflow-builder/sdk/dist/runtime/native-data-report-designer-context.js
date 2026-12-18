import { NativeDesignerChatScopeSupport } from './native-designer-chat-scope.js';
import { NativeDomainDesignerChatContext, NativeDesignerChatRequirements, NativeDesignerChatState } from './native-designer-chat-context.js';
import { NativeAgentContextRegistrationRuntime } from './native-context-scope.js';
/** Entire original DataReportDesignerScope record and Validate. Frames retain their whole owning SDK type. */
export class NativeDataReportDesignerScope {
    ReportID;
    Frames;
    constructor(ReportID, Frames) {
        this.ReportID = ReportID;
        this.Frames = Frames;
    }
    Validate() { NativeDesignerChatScopeSupport.RequireIdentity(this.ReportID, 'reportID'); }
}
export function nativeDataReportDesignerScopeJsonType(frameType) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.DataReportDesignerScope', constructorParameters: true, members: [
            { name: 'ReportID', jsonName: 'reportID', type: { kind: 'string' } }, { name: 'Frames', jsonName: 'frames', type: { kind: 'array', element: frameType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
        ] };
}
/** Entire original Context constructor/registration over the sole generic Designer Context and State. */
export class NativeDataReportDesignerChatAgentContext extends NativeDomainDesignerChatContext {
    AgentType = 'DataReportDesignerChatAgent';
    constructor(execution, requirements, state, bindings) { super(execution, requirements, state, bindings); }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('DataReportDesignerChatAgent', (execution, requirements, state) => new NativeDataReportDesignerChatAgentContext(execution, requirements, state, bindings), NativeDesignerChatState, { requirementsType: bindings.RequirementsType, stateType: bindings.StateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value), stateContextIs: context => bindings.IsDesignerChatStateContext(context) });
    }
}
export function createNativeDataReportDesignerContextType(bindings) {
    return { name: 'DataReportDesignerChatAgentContext', is: (value) => value instanceof NativeDataReportDesignerChatAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
