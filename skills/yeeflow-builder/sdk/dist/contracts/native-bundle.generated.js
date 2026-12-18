// Frozen T15 UAT contract and resource hashes. Checked by check:bundle-inputs.
const pins = {
    "adapterBinding": "codex-native-list-workflow-bundle-v1",
    "capturedAt": "2026-11-06",
    "contractHash": "a0305590189bf052c39fd4ccc0036b76229a6ecc1059bc978bd6eebadd162c12",
    "createOperation": {
        "DefinitionMember": "WorkflowBundle",
        "InputSchema": {
            "properties": {
                "applicationId": {
                    "type": "string"
                },
                "input": {
                    "properties": {
                        "Definition": {
                            "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.",
                            "properties": {
                                "Layout": {
                                    "properties": {
                                        "Ext1": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Ext2": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Ext3": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "IsDefault": {
                                            "type": "boolean"
                                        },
                                        "IsItemPerm": {
                                            "type": "boolean"
                                        },
                                        "LayoutID": {
                                            "description": "ID generated using the Snowflake algorithm.",
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "LayoutInResources": {
                                            "items": {
                                                "properties": {
                                                    "ID": {
                                                        "description": "ID generated using the Snowflake algorithm.",
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "RefId": {
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "Resource": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    }
                                                },
                                                "type": "object"
                                            },
                                            "type": [
                                                "array",
                                                "null"
                                            ]
                                        },
                                        "LayoutView": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "ListID": {
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "Perms": {
                                            "items": {
                                                "properties": {
                                                    "Perm": {
                                                        "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                                                        "type": "integer"
                                                    },
                                                    "PermObjID": {
                                                        "description": "ID of the permission subject identified by PermType.",
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "PermType": {
                                                        "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                                                        "type": "integer"
                                                    }
                                                },
                                                "type": "object"
                                            },
                                            "type": [
                                                "array",
                                                "null"
                                            ]
                                        },
                                        "Title": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Type": {
                                            "type": "integer"
                                        }
                                    },
                                    "type": [
                                        "object",
                                        "null"
                                    ]
                                },
                                "Notification": {
                                    "properties": {
                                        "CategoryID": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Content": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "From": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "ID": {
                                            "description": "ID generated using the Snowflake algorithm.",
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "ListID": {
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "Receiver": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Rules": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "SendType": {
                                            "type": "integer"
                                        },
                                        "Status": {
                                            "type": "integer"
                                        },
                                        "Subject": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Title": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Type": {
                                            "type": "integer"
                                        }
                                    },
                                    "type": [
                                        "object",
                                        "null"
                                    ]
                                },
                                "PublicForm": {
                                    "properties": {
                                        "Code": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Desc": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Ext": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "ID": {
                                            "description": "ID generated using the Snowflake algorithm.",
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "ListID": {
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "Name": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "RefId": {
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "Resource": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Status": {
                                            "type": "integer"
                                        },
                                        "Type": {
                                            "type": "integer"
                                        }
                                    },
                                    "type": [
                                        "object",
                                        "null"
                                    ]
                                },
                                "WorkflowBundle": {
                                    "properties": {
                                        "Mapping": {
                                            "properties": {
                                                "DefKey": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Ext1": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Ext2": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Ext3": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "FieldName": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "ID": {
                                                    "description": "ID generated using the Snowflake algorithm.",
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "ListID": {
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Method": {
                                                    "type": "integer"
                                                },
                                                "Setting": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Title": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                }
                                            },
                                            "type": [
                                                "object",
                                                "null"
                                            ]
                                        },
                                        "Triggers": {
                                            "items": {
                                                "properties": {
                                                    "CategoryID": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "Content": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "From": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "ID": {
                                                        "description": "ID generated using the Snowflake algorithm.",
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "ListID": {
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "Receiver": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "Rules": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "SendType": {
                                                        "type": "integer"
                                                    },
                                                    "Status": {
                                                        "type": "integer"
                                                    },
                                                    "Subject": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "Title": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "Type": {
                                                        "type": "integer"
                                                    }
                                                },
                                                "type": "object"
                                            },
                                            "type": [
                                                "array",
                                                "null"
                                            ]
                                        },
                                        "Workflow": {
                                            "properties": {
                                                "AppID": {
                                                    "type": "integer"
                                                },
                                                "Category": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "DefResource": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "DefResourceID": {
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Deployed": {
                                                    "type": "boolean"
                                                },
                                                "DeployedDefID": {
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Description": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Ext": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "IsItemPerm": {
                                                    "type": "boolean"
                                                },
                                                "Key": {
                                                    "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.",
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "ListID": {
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Name": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "NoRule": {
                                                    "properties": {
                                                        "AutoIncrement": {
                                                            "type": "integer"
                                                        },
                                                        "CustomLength": {
                                                            "type": "integer"
                                                        },
                                                        "Prefix": {
                                                            "type": [
                                                                "string",
                                                                "null"
                                                            ]
                                                        },
                                                        "StartIndex": {
                                                            "type": "integer"
                                                        }
                                                    },
                                                    "type": [
                                                        "object",
                                                        "null"
                                                    ]
                                                },
                                                "Perms": {
                                                    "items": {
                                                        "properties": {
                                                            "Perm": {
                                                                "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                                                                "type": "integer"
                                                            },
                                                            "PermObjID": {
                                                                "description": "ID of the permission subject identified by PermType.",
                                                                "format": "int64",
                                                                "type": "string"
                                                            },
                                                            "PermType": {
                                                                "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                                                                "type": "integer"
                                                            }
                                                        },
                                                        "type": "object"
                                                    },
                                                    "type": [
                                                        "array",
                                                        "null"
                                                    ]
                                                },
                                                "ProcModelID": {
                                                    "description": "ID generated using the Snowflake algorithm.",
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Settings": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Status": {
                                                    "type": "integer"
                                                },
                                                "WorkflowType": {
                                                    "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.",
                                                    "type": "integer"
                                                }
                                            },
                                            "type": [
                                                "object",
                                                "null"
                                            ]
                                        }
                                    },
                                    "type": [
                                        "object",
                                        "null"
                                    ]
                                }
                            },
                            "type": [
                                "object",
                                "null"
                            ]
                        },
                        "DeleteIds": {
                            "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.",
                            "items": {
                                "type": "string"
                            },
                            "type": [
                                "array",
                                "null"
                            ]
                        },
                        "Mode": {
                            "enum": [
                                "Create",
                                "Update",
                                "Delete"
                            ],
                            "type": "string"
                        },
                        "ObjectId": {
                            "description": "Required for Create/Update. ID must match the definition. Omit on Delete.",
                            "type": [
                                "string",
                                "null"
                            ]
                        }
                    },
                    "required": [
                        "Mode"
                    ],
                    "type": "object"
                },
                "kind": {
                    "enum": [
                        "View",
                        "Form",
                        "Notification",
                        "WorkflowBundle",
                        "PublicForm"
                    ],
                    "type": "string"
                },
                "listId": {
                    "type": "string"
                }
            },
            "required": [
                "applicationId",
                "listId",
                "kind",
                "input"
            ],
            "type": "object"
        },
        "Mode": "Create",
        "Rules": "input.Definition.WorkflowBundle requires matching Workflow and Mapping plus a complete Triggers array ([] clears). ObjectId is Mapping.ID; Workflow.ListID and Mapping.ListID match listId; Workflow.Key equals Mapping.DefKey. Trigger.CategoryID is the mapping ID. Saves atomically; publishing is separate. Delete removes mapping, workflow and triggers. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract.",
        "Target": "WorkflowBundle",
        "ToolName": "appbuilder_list_object_write"
    },
    "endpoint": "https://uat.yeeflow.cn/openapi/v1/mcp",
    "fieldBindingHash": "dcc9f757aa44b42205999d8c685eef06e4ac15434fff05d6158040385a0a6d1a",
    "formatVersion": "1.0",
    "release": {
        "formatVersion": "1.0",
        "manifestSha256": "96a6b212a470d6b7138cd581e8d398e603b8f2b3a561ba0db6fa43ddc23f5701",
        "packageSha256": "1154f38d6db8edd8d372c5a15bf1d5730ea8dca749a29e570a72c071d66476e5",
        "protocolVersion": "1.0",
        "resourceVersion": "uat-562f399d18b4afc33de21c5c06d43d4259a8610d5618a0540bbde5110bc7a43d",
        "sdkVersion": "0.1.0",
        "sourceRevision": "c3c74c42b79ee320ca25d8d7b79059793b23fbb3"
    },
    "resourceHashes": {
        "samples/datalist/listflowmapping/new-item.json": "645be6ddb768c3fdce6402cf417190413f6378042a6e53c0041aa9a4ce35c9d4",
        "samples/datalist/notification/workflow-date-field.json": "3a2ad15249d4f1cdf563ea4f00edf39337639542d6e6072af9bb4f1d2239513e",
        "samples/datalist/notification/workflow-item-added.json": "4e5ad585132449bbf4b05a123869a76862d0f25926385f46d70ed5bef12abf56",
        "samples/datalist/notification/workflow-item-changed.json": "abbc48abccd5575fec184630840755263c747f97ce79ebdd6aa69461fc41c234",
        "samples/workflow/node/EndNoneEvent/without-email.json": "3e2d70df51532e295ff71f06d5ce38310d2bbb7d671f520a8c38f97abcd0d41d",
        "samples/workflow/node/SequenceFlow/default.json": "5e4bae8f4029e92fc00bfdcb13059860101b3bdee09c8ea37c805e9775b4d34d",
        "samples/workflow/node/StartNoneEvent/default.json": "7bb310b5a9f9218f63a99bc08cab8bb5a63a5368c0648df81b87d8af4318a179",
        "schemas/datalist/listflowmapping/schema.json": "e6db73698c1a30ee1b2d8ca1d99658c373ad8d0e08934dee6a320ce1591bffea",
        "schemas/datalist/notification/schema.json": "dd200955e11c0d24b9c6987d7b6c2c62e6eb73456eb58a38e3bd71a049e1c42f",
        "schemas/workflow/node/EndNoneEvent/schema.json": "5de495f60757a1e03b8cfed33f8db9de3626c43ec7ed4c919e6e99fb5a06d16d",
        "schemas/workflow/node/SequenceFlow/schema.json": "410123f6dc11d8ae860200d7b307793881c576b8830ead64c5f12879c97cfeba",
        "schemas/workflow/node/StartNoneEvent/schema.json": "9ac5ff46b9a2377d3c7ad86bd4a6026d9bb3a5d2766a8dd161aba63fe08fa8a7",
        "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e"
    },
    "saveSemantics": {
        "atomicBundle": "confirmed by actual contract",
        "completeTriggers": "replacement; omitted prior triggers removed",
        "compressedDefinitionAndOwnership": "unconfirmed",
        "draftOnlySave": "unconfirmed",
        "mappingDescription": "domain property absent from native input",
        "publishing": "separate",
        "triggerStatus": "product requires 1 enabled",
        "workflowIdentityReceipt": "not explicitly specified in Bundle Receipt"
    },
    "tools": {
        "mcp__yeeflow_mcp__appbuilder_component_publish": {
            "declaration": "Publishes the current saved Workflow, DataReport, AIAgent, Copilot or CustomService in an application after administration/ownership checks. Workflow subtype is read from storage; types 1/2/3 are supported. Inspect Status: Published confirms definition publication; Failed is a known failure; Unknown requires state reconciliation before retrying. Publishing does not run workflows, refresh report data or deploy a Copilot to another app. CopilotDeployment publishing is not supported here.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_publish(args: { applicationId: string; kind: \"Workflow\" | \"DataReport\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; resourceId: string; }): Promise<CallToolResult<{ Code?: string | null; Message?: string | null; ResourceId: string | null; Status: \"Published\" | \"Failed\" | \"Unknown\"; }>>; };\n```",
            "declarationHash": "e552953cf80a49010231a628bdf984800240d56da0d1705ba8d5fe4f845dcd26"
        },
        "mcp__yeeflow_mcp__appbuilder_list_contract": {
            "declaration": "Returns the actual write-tool input schema and target/mode rules for List, Fields, View, Form, Notification, WorkflowBundle, PublicForm or SampleRecords. Available before objects exist. IDs are positive numeric strings; use utils_generate_ids for new IDs. List supports Create/Update only; SampleRecords supports Create only.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_contract(args: { mode: \"Create\" | \"Update\" | \"Delete\"; target: \"List\" | \"Fields\" | \"View\" | \"Form\" | \"Notification\" | \"WorkflowBundle\" | \"PublicForm\" | \"SampleRecords\"; }): Promise<CallToolResult<{ DefinitionMember: string | null; InputSchema: unknown; Mode: \"Create\" | \"Update\" | \"Delete\"; Rules: string | null; Target: \"List\" | \"Fields\" | \"View\" | \"Form\" | \"Notification\" | \"WorkflowBundle\" | \"PublicForm\" | \"SampleRecords\"; ToolName: string | null; }>>; };\n```",
            "declarationHash": "8c7f56f19919d8d68b1bb26c1dbb07e4e5ef2e6395ab9a8eb098f593337a81f8"
        },
        "mcp__yeeflow_mcp__appbuilder_list_object_get": {
            "declaration": "Reads one complete child object by kind and ID. WorkflowBundle objectId is its mapping ID and includes Workflow, Mapping and all Triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_get(args: { applicationId: string; kind: \"View\" | \"Form\" | \"Notification\" | \"WorkflowBundle\" | \"PublicForm\"; listId: string; objectId: string; }): Promise<CallToolResult<{ Data?: { Layout?: {\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  IsDefault?: boolean;\n  IsItemPerm?: boolean;\n  // ID generated using the Snowflake algorithm.\n  LayoutID?: string;\n  LayoutInResources?: Array<{\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  RefId?: string;\n  Resource?: string | null;\n}> | null;\n  LayoutView?: string | null;\n  ListID?: string;\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  Title?: string | null;\n  Type?: number;\n} | null; Notification?: {\n  CategoryID?: string | null;\n  Content?: string | null;\n  From?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Receiver?: string | null;\n  Rules?: string | null;\n  SendType?: number;\n  Status?: number;\n  Subject?: string | null;\n  Title?: string | null;\n  Type?: number;\n} | null; PublicForm?: {\n  Code?: string | null;\n  Desc?: string | null;\n  Ext?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Name?: string | null;\n  RefId?: string;\n  Resource?: string | null;\n  Status?: number;\n  Type?: number;\n} | null; WorkflowBundle?: { Mapping?: {\n  DefKey?: string | null;\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  FieldName?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Method?: number;\n  Setting?: string | null;\n  Title?: string | null;\n} | null; Triggers?: Array<{\n  CategoryID?: string | null;\n  Content?: string | null;\n  From?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Receiver?: string | null;\n  Rules?: string | null;\n  SendType?: number;\n  Status?: number;\n  Subject?: string | null;\n  Title?: string | null;\n  Type?: number;\n}> | null; Workflow?: {\n  AppID?: number;\n  Category?: string | null;\n  DefResource?: string | null;\n  DefResourceID?: string;\n  Deployed?: boolean;\n  DeployedDefID?: string;\n  Description?: string | null;\n  Ext?: string | null;\n  IsItemPerm?: boolean;\n  // Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.\n  Key?: string | null;\n  ListID?: string;\n  Name?: string | null;\n  NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null;\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  // ID generated using the Snowflake algorithm.\n  ProcModelID?: string;\n  Settings?: string | null;\n  Status?: number;\n  // Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.\n  WorkflowType?: number;\n} | null; } | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "0ae590a69d012f881cddbfca52c9b70974f9015c09256d5471f6cec891779ef0"
        },
        "mcp__yeeflow_mcp__appbuilder_list_object_write": {
            "declaration": "Creates, updates or explicitly deletes child objects. Data Lists and Document Libraries use their supported kinds; bound Portal user lists support only View/Form. Reports are read-only on this surface. Call appbuilder_list_contract for the target kind/mode first. Update replaces the complete target object: read it first and preserve unedited properties. Other objects remain unchanged except that setting a default View retires the previous default. WorkflowBundle commits Workflow, Mapping and the complete Triggers array atomically; omitted prior triggers are removed. Publishing is separate. DeleteIds explicitly selects objects; deleting a WorkflowBundle also removes its workflow and triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_write(args: { applicationId: string; input: { Definition?: { Layout?: { Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; IsDefault?: boolean; IsItemPerm?: boolean; LayoutID?: string; LayoutInResources?: Array<{ ID?: string; RefId?: string; Resource?: string | null; }> | null; LayoutView?: string | null; ListID?: string; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; Title?: string | null; Type?: number; } | null; Notification?: { CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; } | null; PublicForm?: { Code?: string | null; Desc?: string | null; Ext?: string | null; ID?: string; ListID?: string; Name?: string | null; RefId?: string; Resource?: string | null; Status?: number; Type?: number; } | null; WorkflowBundle?: { Mapping?: { DefKey?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldName?: string | null; ID?: string; ListID?: string; Method?: number; Setting?: string | null; Title?: string | null; } | null; Triggers?: Array<{ CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; }> | null; Workflow?: { AppID?: number; Category?: string | null; DefResource?: string | null; DefResourceID?: string; Deployed?: boolean; DeployedDefID?: string; Description?: string | null; Ext?: string | null; IsItemPerm?: boolean; Key?: string | null; ListID?: string; Name?: string | null; NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; ProcModelID?: string; Settings?: string | null; Status?: number; WorkflowType?: number; } | null; } | null; } | null; DeleteIds?: Array<string> | null; Mode: \"Create\" | \"Update\" | \"Delete\"; ObjectId?: string | null; }; kind: \"View\" | \"Form\" | \"Notification\" | \"WorkflowBundle\" | \"PublicForm\"; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };\n```",
            "declarationHash": "45bc5969754df0a3d9c4fedac111d3a69e0d8db0ff8878757c7c3d622ec2bbf5"
        },
        "mcp__yeeflow_mcp__appbuilder_list_objects_list": {
            "declaration": "Returns child View, Form, Notification, WorkflowBundle and PublicForm summaries without definition bodies. Use appbuilder_list_object_get to read a target before editing.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_objects_list(args: { applicationId: string; listId: string; }): Promise<CallToolResult<{ Data?: { Items?: Array<{ IsDefault?: boolean; Kind?: \"View\" | \"Form\" | \"Notification\" | \"WorkflowBundle\" | \"PublicForm\"; MappingID?: string | null; ObjectID?: string; Title?: string | null; Type?: number; Url?: string | null; WorkflowID?: string | null; WorkflowKey?: string | null; }> | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "9e8516d22473d879a40c936c9033c53c20ac13f86ab0c44aa2b0a46a2875920f"
        },
        "mcp__yeeflow_mcp__appbuilder_workflow_key_check": {
            "declaration": "Checks tenant-wide Workflow key existence after authorizing the requested application. Exists=true means the key is already used, including another application; foreign object details are not returned. Lookup errors never imply availability. This check does not reserve the key or eliminate concurrent save conflicts.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_key_check(args: { applicationId: string; key: string; }): Promise<CallToolResult<{\n  // Tenant-level conflict check; no foreign application details are returned. A lookup failure never means available.\n  Exists: boolean;\n  Key: string | null;\n}>>; };\n```",
            "declarationHash": "4e5b55c98b1c474a30a4e43e44661593966c389976a7ece25dd38ec832c5e4b6"
        }
    },
    "updateOperation": {
        "DefinitionMember": "WorkflowBundle",
        "InputSchema": {
            "properties": {
                "applicationId": {
                    "type": "string"
                },
                "input": {
                    "properties": {
                        "Definition": {
                            "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.",
                            "properties": {
                                "Layout": {
                                    "properties": {
                                        "Ext1": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Ext2": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Ext3": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "IsDefault": {
                                            "type": "boolean"
                                        },
                                        "IsItemPerm": {
                                            "type": "boolean"
                                        },
                                        "LayoutID": {
                                            "description": "ID generated using the Snowflake algorithm.",
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "LayoutInResources": {
                                            "items": {
                                                "properties": {
                                                    "ID": {
                                                        "description": "ID generated using the Snowflake algorithm.",
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "RefId": {
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "Resource": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    }
                                                },
                                                "type": "object"
                                            },
                                            "type": [
                                                "array",
                                                "null"
                                            ]
                                        },
                                        "LayoutView": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "ListID": {
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "Perms": {
                                            "items": {
                                                "properties": {
                                                    "Perm": {
                                                        "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                                                        "type": "integer"
                                                    },
                                                    "PermObjID": {
                                                        "description": "ID of the permission subject identified by PermType.",
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "PermType": {
                                                        "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                                                        "type": "integer"
                                                    }
                                                },
                                                "type": "object"
                                            },
                                            "type": [
                                                "array",
                                                "null"
                                            ]
                                        },
                                        "Title": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Type": {
                                            "type": "integer"
                                        }
                                    },
                                    "type": [
                                        "object",
                                        "null"
                                    ]
                                },
                                "Notification": {
                                    "properties": {
                                        "CategoryID": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Content": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "From": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "ID": {
                                            "description": "ID generated using the Snowflake algorithm.",
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "ListID": {
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "Receiver": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Rules": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "SendType": {
                                            "type": "integer"
                                        },
                                        "Status": {
                                            "type": "integer"
                                        },
                                        "Subject": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Title": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Type": {
                                            "type": "integer"
                                        }
                                    },
                                    "type": [
                                        "object",
                                        "null"
                                    ]
                                },
                                "PublicForm": {
                                    "properties": {
                                        "Code": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Desc": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Ext": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "ID": {
                                            "description": "ID generated using the Snowflake algorithm.",
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "ListID": {
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "Name": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "RefId": {
                                            "format": "int64",
                                            "type": "string"
                                        },
                                        "Resource": {
                                            "type": [
                                                "string",
                                                "null"
                                            ]
                                        },
                                        "Status": {
                                            "type": "integer"
                                        },
                                        "Type": {
                                            "type": "integer"
                                        }
                                    },
                                    "type": [
                                        "object",
                                        "null"
                                    ]
                                },
                                "WorkflowBundle": {
                                    "properties": {
                                        "Mapping": {
                                            "properties": {
                                                "DefKey": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Ext1": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Ext2": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Ext3": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "FieldName": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "ID": {
                                                    "description": "ID generated using the Snowflake algorithm.",
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "ListID": {
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Method": {
                                                    "type": "integer"
                                                },
                                                "Setting": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Title": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                }
                                            },
                                            "type": [
                                                "object",
                                                "null"
                                            ]
                                        },
                                        "Triggers": {
                                            "items": {
                                                "properties": {
                                                    "CategoryID": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "Content": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "From": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "ID": {
                                                        "description": "ID generated using the Snowflake algorithm.",
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "ListID": {
                                                        "format": "int64",
                                                        "type": "string"
                                                    },
                                                    "Receiver": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "Rules": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "SendType": {
                                                        "type": "integer"
                                                    },
                                                    "Status": {
                                                        "type": "integer"
                                                    },
                                                    "Subject": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "Title": {
                                                        "type": [
                                                            "string",
                                                            "null"
                                                        ]
                                                    },
                                                    "Type": {
                                                        "type": "integer"
                                                    }
                                                },
                                                "type": "object"
                                            },
                                            "type": [
                                                "array",
                                                "null"
                                            ]
                                        },
                                        "Workflow": {
                                            "properties": {
                                                "AppID": {
                                                    "type": "integer"
                                                },
                                                "Category": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "DefResource": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "DefResourceID": {
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Deployed": {
                                                    "type": "boolean"
                                                },
                                                "DeployedDefID": {
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Description": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Ext": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "IsItemPerm": {
                                                    "type": "boolean"
                                                },
                                                "Key": {
                                                    "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.",
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "ListID": {
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Name": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "NoRule": {
                                                    "properties": {
                                                        "AutoIncrement": {
                                                            "type": "integer"
                                                        },
                                                        "CustomLength": {
                                                            "type": "integer"
                                                        },
                                                        "Prefix": {
                                                            "type": [
                                                                "string",
                                                                "null"
                                                            ]
                                                        },
                                                        "StartIndex": {
                                                            "type": "integer"
                                                        }
                                                    },
                                                    "type": [
                                                        "object",
                                                        "null"
                                                    ]
                                                },
                                                "Perms": {
                                                    "items": {
                                                        "properties": {
                                                            "Perm": {
                                                                "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                                                                "type": "integer"
                                                            },
                                                            "PermObjID": {
                                                                "description": "ID of the permission subject identified by PermType.",
                                                                "format": "int64",
                                                                "type": "string"
                                                            },
                                                            "PermType": {
                                                                "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                                                                "type": "integer"
                                                            }
                                                        },
                                                        "type": "object"
                                                    },
                                                    "type": [
                                                        "array",
                                                        "null"
                                                    ]
                                                },
                                                "ProcModelID": {
                                                    "description": "ID generated using the Snowflake algorithm.",
                                                    "format": "int64",
                                                    "type": "string"
                                                },
                                                "Settings": {
                                                    "type": [
                                                        "string",
                                                        "null"
                                                    ]
                                                },
                                                "Status": {
                                                    "type": "integer"
                                                },
                                                "WorkflowType": {
                                                    "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.",
                                                    "type": "integer"
                                                }
                                            },
                                            "type": [
                                                "object",
                                                "null"
                                            ]
                                        }
                                    },
                                    "type": [
                                        "object",
                                        "null"
                                    ]
                                }
                            },
                            "type": [
                                "object",
                                "null"
                            ]
                        },
                        "DeleteIds": {
                            "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.",
                            "items": {
                                "type": "string"
                            },
                            "type": [
                                "array",
                                "null"
                            ]
                        },
                        "Mode": {
                            "enum": [
                                "Create",
                                "Update",
                                "Delete"
                            ],
                            "type": "string"
                        },
                        "ObjectId": {
                            "description": "Required for Create/Update. ID must match the definition. Omit on Delete.",
                            "type": [
                                "string",
                                "null"
                            ]
                        }
                    },
                    "required": [
                        "Mode"
                    ],
                    "type": "object"
                },
                "kind": {
                    "enum": [
                        "View",
                        "Form",
                        "Notification",
                        "WorkflowBundle",
                        "PublicForm"
                    ],
                    "type": "string"
                },
                "listId": {
                    "type": "string"
                }
            },
            "required": [
                "applicationId",
                "listId",
                "kind",
                "input"
            ],
            "type": "object"
        },
        "Mode": "Update",
        "Rules": "input.Definition.WorkflowBundle requires matching Workflow and Mapping plus a complete Triggers array ([] clears). ObjectId is Mapping.ID; Workflow.ListID and Mapping.ListID match listId; Workflow.Key equals Mapping.DefKey. Trigger.CategoryID is the mapping ID. Saves atomically; publishing is separate. Delete removes mapping, workflow and triggers. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract.",
        "Target": "WorkflowBundle",
        "ToolName": "appbuilder_list_object_write"
    }
};
export default pins;
