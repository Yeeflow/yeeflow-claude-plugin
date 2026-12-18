import { NativeExpressionGetSamplesTool } from './native-expression-samples-tool.js';
import { NativeExpressionSubmitTool } from './native-expression-submit-tool.js';
/** Complete original two-tool WorkflowExpressionAgentToolSet. */
export class NativeWorkflowExpressionAgentToolSet {
    Name = 'WorkflowExpressionAgentToolSet';
    Bindings;
    constructor(platform) {
        this.Bindings = [
            platform.CreateBinding(new NativeExpressionGetSamplesTool(platform.Samples).CreateRegistration(), ['WorkflowExpressionAgent']),
            platform.CreateBinding(new NativeExpressionSubmitTool(platform.Submit).CreateRegistration(), ['WorkflowExpressionAgent']),
        ];
    }
}
