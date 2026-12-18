import { NativeDesignerBusinessSchemas } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
import { NativeDesignerReadObjectsTool, NativeDesignerSearchObjectsTool } from './native-workflow-designer-chat-tools.js';
import { NativeWorkflowDesignerOperation } from './native-workflow-designer-operation.js';
const business = {
    designer_edit: { method: 'Edit', fields: ['target', 'requirement', 'replacementType'], event: 'Edit designer object',
        paths: ['target.kind', 'target.id'], description: 'Edit one exact draft control subtree, form, or workflow graph target using the user requirement. Use replacementType only for a single control type change.' },
    designer_manage_form: { method: 'ManageForm', fields: ['operation', 'formName', 'formType', 'requirement', 'sourceID', 'formID'], event: 'Manage designer Form',
        paths: ['operation', 'formID', 'sourceID'], description: 'Create, copy or delete one Form in the current draft. The Engine reserves new IDs and waits for client commit.' },
    designer_change_variables: { method: 'ChangeVariables', fields: ['operations'], event: 'Change workflow variables',
        paths: ['operations'], description: 'Change 1–100 variables atomically using the current Workflow frame. Group related basic and listref changes in one batch. Updates preserve unchanged fields.' },
};
class WorkflowDesignerBusinessTool extends NativeAIBuilderTool {
    Name;
    bindings;
    constructor(Name, bindings) {
        super(bindings.base);
        this.Name = Name;
        this.bindings = bindings;
    }
    get AgentContextType() { return this.bindings.contextType; }
    get Policy() { return this.Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false)); }
    get EventDisplayName() { return business[this.Name].event; }
    get Description() { return business[this.Name].description; }
    GetInputSchemaJson() { return this.bindings.schemas.For(this.Name); }
    CreateHandler(context) {
        const operation = this.bindings.CreateOperation(context), { method, fields } = business[this.Name];
        return this.bindings.BindBusiness(operation[method].bind(operation), fields);
    }
    CreateContinuationHandler(context) {
        return this.bindings.BindContinuation(this.bindings.CreateOperation(context));
    }
    CreateEventDescription(call) { return this.DescribeEvent(call, business[this.Name].paths); }
}
export class NativeWorkflowDesignerChatAgentToolSet {
    Bindings;
    constructor(platform) {
        const search = new NativeDesignerSearchObjectsTool(platform.search, context => {
            const scope = platform.CreateOperation(context).CurrentScope;
            return scope ? { scope, owner: { kind: 'workflow' } } : undefined;
        });
        const tools = [new NativeDesignerReadObjectsTool(platform.read), search,
            new WorkflowDesignerBusinessTool('designer_manage_form', platform)];
        if (platform.capabilities.childBridge)
            tools.push(new WorkflowDesignerBusinessTool('designer_edit', platform));
        if (platform.capabilities.variableSchema)
            tools.push(new WorkflowDesignerBusinessTool('designer_change_variables', platform));
        this.Bindings = tools.map(tool => platform.CreateBinding(tool.CreateRegistration(), ['WorkflowDesignerChatAgent']));
    }
}
