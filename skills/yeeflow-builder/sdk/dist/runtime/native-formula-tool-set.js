import { NativeFormulaSearchResourcesTool, NativeFormulaGetResourcesTool } from './native-formula-resources.js';
import { NativeFormulaSubmitExpressionTool } from './native-formula-context.js';
export class NativeWorkflowFormulaAgentToolSet {
    Name = 'WorkflowFormulaAgentToolSet';
    Bindings;
    constructor(platform) {
        this.Bindings = [
            platform.CreateBinding(new NativeFormulaSearchResourcesTool(platform.Search).CreateRegistration(), ['WorkflowFormulaAgent']),
            platform.CreateBinding(new NativeFormulaGetResourcesTool(platform.Get).CreateRegistration(), ['WorkflowFormulaAgent']),
            platform.CreateBinding(new NativeFormulaSubmitExpressionTool(platform.Submit).CreateRegistration(), ['WorkflowFormulaAgent']),
        ];
    }
}
