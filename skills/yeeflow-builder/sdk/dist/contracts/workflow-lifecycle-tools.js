/** Actual UAT MCP declarations captured for the finite T20 lifecycle. */
export const WORKFLOW_LIFECYCLE_TOOLS = {
    "mcp__yeeflow_mcp__appbuilder_component_publish": {
        "declaration": "Publishes the current saved Workflow, DataReport, AIAgent, Copilot or CustomService in an application after administration/ownership checks. Workflow subtype is read from storage; types 1/2/3 are supported. Inspect Status: Published confirms definition publication; Failed is a known failure; Unknown requires state reconciliation before retrying. Publishing does not run workflows, refresh report data or deploy a Copilot to another app. CopilotDeployment publishing is not supported here.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_publish(args: { applicationId: string; kind: \"Workflow\" | \"DataReport\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; resourceId: string; }): Promise<CallToolResult<{ Code?: string | null; Message?: string | null; ResourceId: string | null; Status: \"Published\" | \"Failed\" | \"Unknown\"; }>>; };\n```",
        "declarationHash": "e552953cf80a49010231a628bdf984800240d56da0d1705ba8d5fe4f845dcd26"
    },
    "mcp__yeeflow_mcp__workflow_form_start": {
        "declaration": "Starts a workflow form by key.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_form_start(args: {\n  // Workflow form key.\n  key: string;\n  // Initial form values and start options.\n  request: { ApplicantID?: string; Variables?: unknown; };\n}): Promise<CallToolResult<{ Data?: { ApplicationID?: string | null; FlowNo?: string | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
        "declarationHash": "95ce8f75ccbaaea2f35f222f983891a1592392cf970358ce6bbbefa3706d4492"
    },
    "mcp__yeeflow_mcp__workflow_form_variables_get": {
        "declaration": "Gets selected variables from a workflow form instance.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_form_variables_get(args: {\n  // 64-bit workflow application ID encoded as a string.\n  id: string;\n  // Comma-separated variable names; omit for all variables.\n  select?: string;\n}): Promise<CallToolResult<{ Data?: { [key: string]: string; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
        "declarationHash": "669167b28e1b25b0b08b83203eb3863757945ba19b5451f4f0750fe5aaee932b"
    },
    "mcp__yeeflow_mcp__workflow_task_handle": {
        "declaration": "Handles a workflow task with the requested action.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_task_handle(args: {\n  // 64-bit task ID encoded as a string.\n  id: string;\n  // Task action and form values.\n  request: { Comments?: string | null; Outcome?: string | null; Variables?: { [key: string]: string; } | null; };\n}): Promise<CallToolResult<{ Data?: string | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
        "declarationHash": "9b6e4171d430b09d3e30e0cfa47df415ceda5e72ee9ec4e0022967f7c85381b1"
    },
    "mcp__yeeflow_mcp__workflow_task_variables_get": {
        "declaration": "Gets variables for a workflow task.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_task_variables_get(args: {\n  // 64-bit task ID encoded as a string.\n  id: string;\n}): Promise<CallToolResult<{ Data?: { [key: string]: string; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
        "declarationHash": "cc19ed6b1f255814c132c5d11f59cd2bd9633fad79c227020c784e28e8f9e892"
    },
    "mcp__yeeflow_mcp__workflow_tasks_query": {
        "declaration": "Lists current user's Pending/Completed/Overdue tasks, reads one task, or lists Claimable tasks. Detail requires assignee, delegate owner or candidate access. Overdue does not support WorkflowKey filtering. Use workflow_task_handle for approval decisions.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_tasks_query(args: { input: { Action: \"List\"; PageIndex?: number; PageSize?: number; Status?: \"Pending\" | \"Completed\" | \"Overdue\"; WorkflowKey?: string | null; } | { Action: \"Get\"; TaskId: string; } | { Action: \"Claimable\"; PageIndex?: number; PageSize?: number; WorkflowKey?: string | null; }; }): Promise<CallToolResult<{ Data?: Array<{ ApplicationId: string | null; AssigneeId: string | null; CompletedAt: string | null; DueAt: string | null; InstanceId: string | null; Name: string | null; Outcome: string | null; StartedAt: string | null; TaskId: string | null; WorkflowKey: string | null; WorkflowName: string | null; }> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
        "declarationHash": "2ee4b20c191c6109fa33c65f0b7d3a83ca724decc0edec1ebc82020e934f0ca5"
    }
};
