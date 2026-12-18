export const WORKFLOW_BUILDER_PHASES = [
    { agentType: 'WorkflowAgent', sourcePath: 'agents/workflow-agent/definition.json', paths: ['schemas/workflow/variables/schema.json'] },
    { agentType: 'WorkflowNodeAgent', sourcePath: 'agents/workflow-agent/node-agent/definition.json', paths: ['schemas/workflow/node', 'samples/workflow/node'] },
    { agentType: 'WorkflowFormAgent', sourcePath: 'agents/workflow-agent/form-agent/definition.json', paths: ['schemas/workflow/form', 'samples/workflow/form', 'schemas/control', 'samples/control'] }
];
