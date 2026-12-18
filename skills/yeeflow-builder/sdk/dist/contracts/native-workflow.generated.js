// Frozen T20 UAT contract and resource hashes. Checked by check:workflow-inputs.
const pins = {
    "adapterBinding": "codex-native-workflow-v1",
    "capturedAt": "2026-11-06",
    "contract": {
        "PayloadProperty": "detail",
        "PayloadType": "ProcessFormInfo",
        "Schema": {
            "Properties": {
                "AppID": {
                    "Format": "Int32",
                    "Type": "number"
                },
                "Category": {
                    "Format": "String",
                    "Type": "string"
                },
                "DefResource": {
                    "ContentEncoding": "base64",
                    "ContentMediaType": "application/octet-stream",
                    "Description": "Base64-encoded Brotli definition. Use 'utils_compress_resource' to create it and 'utils_decompress_resource' to read it.",
                    "Format": "byte",
                    "Type": "string"
                },
                "DefResourceID": {
                    "Format": "Int64",
                    "Type": "string"
                },
                "Deployed": {
                    "Type": "boolean"
                },
                "DeployedDefID": {
                    "Format": "Int64",
                    "Type": "string"
                },
                "Description": {
                    "Format": "String",
                    "Type": "string"
                },
                "Ext": {
                    "Format": "String",
                    "Type": "string"
                },
                "IsItemPerm": {
                    "Type": "boolean"
                },
                "Key": {
                    "Description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.",
                    "Format": "String",
                    "Type": "string"
                },
                "ListID": {
                    "Format": "Int64",
                    "Type": "string"
                },
                "Name": {
                    "Format": "String",
                    "Type": "string"
                },
                "NoRule": {
                    "Properties": {
                        "AutoIncrement": {
                            "Format": "Int32",
                            "Type": "number"
                        },
                        "CustomLength": {
                            "Format": "Int32",
                            "Type": "number"
                        },
                        "Prefix": {
                            "Format": "String",
                            "Type": "string"
                        },
                        "StartIndex": {
                            "Format": "Int32",
                            "Type": "number"
                        }
                    },
                    "Type": "object"
                },
                "Perms": {
                    "Items": {
                        "Properties": {
                            "Perm": {
                                "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                                "Format": "Int32",
                                "Type": "number"
                            },
                            "PermObjID": {
                                "Description": "ID of the permission subject identified by PermType.",
                                "Format": "Int64",
                                "Type": "string"
                            },
                            "PermType": {
                                "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                                "Format": "Int32",
                                "Type": "number"
                            }
                        },
                        "Type": "object"
                    },
                    "Type": "array"
                },
                "ProcModelID": {
                    "Description": "ID generated using the Snowflake algorithm.",
                    "Format": "Int64",
                    "Type": "string"
                },
                "Settings": {
                    "Format": "String",
                    "Type": "string"
                },
                "Status": {
                    "Format": "Int32",
                    "Type": "number"
                },
                "WorkflowType": {
                    "Description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.",
                    "Format": "Int32",
                    "Type": "number"
                }
            },
            "Type": "object"
        },
        "Type": "ApprovalForm"
    },
    "contractHash": "4cf1a0cb094cc3f3cb595eb0376ca680e43ac1c82a2072429f7da85689ca7ea4",
    "endpoint": "https://uat.yeeflow.cn/openapi/v1/mcp",
    "formatVersion": "1.0",
    "resourceHashes": {
        "samples/control/input/default.json": "e292308680ccdc0549a90656e9ca2f687435ece22c000051f515eb3843e0a80f",
        "samples/workflow/form/default.json": "03b38277e4d3891d20ed4922f30637db41a21c1c3b1fc8fc8011283fa3be3f84",
        "samples/workflow/node/EndNoneEvent/without-email.json": "3e2d70df51532e295ff71f06d5ce38310d2bbb7d671f520a8c38f97abcd0d41d",
        "samples/workflow/node/MultiAssignmentTask/default.json": "0fef3125c123fee45a5815472f31d7c12e23c4f4a2eae29fb4dfd58aa5ce1d09",
        "samples/workflow/node/MultiAssignmentTask/direct-assignment-approval.json": "97e39fa7f7ddedcab91c52130100a5c2c949e5a12e5215254c8019192ff58b7b",
        "samples/workflow/node/SequenceFlow/conditional.json": "fc34a14e4ccf3e9c8e150fe595b04cca23a1f1b61337bfd391067c9ebe27c75e",
        "samples/workflow/node/SequenceFlow/default.json": "5e4bae8f4029e92fc00bfdcb13059860101b3bdee09c8ea37c805e9775b4d34d",
        "samples/workflow/node/StartNoneEvent/default.json": "7bb310b5a9f9218f63a99bc08cab8bb5a63a5368c0648df81b87d8af4318a179",
        "schemas/control/input/schema.json": "8a9f4cb03bff47d51cb9bf596b780a72b17b75dc740934e5aadd6c3634ba3a4e",
        "schemas/workflow/form/schema.json": "5487850e426e760b5cff0a1c40129ee8534cdd592c6a3168e091e0b6a40d5792",
        "schemas/workflow/node/EndNoneEvent/schema.json": "5de495f60757a1e03b8cfed33f8db9de3626c43ec7ed4c919e6e99fb5a06d16d",
        "schemas/workflow/node/MultiAssignmentTask/schema.json": "2f82d79bb4a107d08c8f7b88d5b2afa89a15fab057dc4bafc4b352ce9ef8606f",
        "schemas/workflow/node/SequenceFlow/schema.json": "410123f6dc11d8ae860200d7b307793881c576b8830ead64c5f12879c97cfeba",
        "schemas/workflow/node/StartNoneEvent/schema.json": "9ac5ff46b9a2377d3c7ad86bd4a6026d9bb3a5d2766a8dd161aba63fe08fa8a7",
        "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e"
    },
    "saveSemantics": {
        "compressedDefinitionMapping": "unconfirmed",
        "draftOnlySave": "unconfirmed",
        "formalIdentity": "unconfirmed",
        "receiptContract": "Boolean declaration only"
    },
    "tools": {
        "mcp__yeeflow_mcp__appbuilder_component_contract": {
            "declaration": "Returns the static JSON payload contract required by appbuilder_component_save for a component type. It does not depend on application data, so it is available when the application has no components.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };\n```",
            "declarationHash": "5bf64011cb8f07e4979317824ca22098baa3fe00f085aee99e3a0d22be2aae15"
        },
        "mcp__yeeflow_mcp__appbuilder_component_get": {
            "declaration": "Gets the complete definition of one App Builder component. The response data is a JSON object.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "cfa5fb3a3c5e6239ca8188d6f7b050082e9a4ff7d6c02c8e84dc9f99fd2e61e6"
        },
        "mcp__yeeflow_mcp__appbuilder_component_list": {
            "declaration": "Lists components in an application for one component type.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "2404f23a112f14d7fa91acc73d487d9fb1b39feeaede65943c2d5534d1ff657d"
        },
        "mcp__yeeflow_mcp__appbuilder_component_save": {
            "declaration": "Creates or saves an App Builder component. detail must be a JSON object. For creation, first call appbuilder_component_contract to obtain the type contract; it is available even when no component exists. For updates, first call appbuilder_component_get and preserve fields not being changed. When deleteMissing is true, existing data missing from the submitted component is deleted; the default is false.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "59c84c2f73195266bc71b9a458ec762050b3d7a85571ebd980c217fe04f3dc1a"
        },
        "mcp__yeeflow_mcp__appbuilder_workflow_key_check": {
            "declaration": "Checks tenant-wide Workflow key existence after authorizing the requested application. Exists=true means the key is already used, including another application; foreign object details are not returned. Lookup errors never imply availability. This check does not reserve the key or eliminate concurrent save conflicts.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_key_check(args: { applicationId: string; key: string; }): Promise<CallToolResult<{\n  // Tenant-level conflict check; no foreign application details are returned. A lookup failure never means available.\n  Exists: boolean;\n  Key: string | null;\n}>>; };\n```",
            "declarationHash": "4e5b55c98b1c474a30a4e43e44661593966c389976a7ece25dd38ec832c5e4b6"
        },
        "mcp__yeeflow_mcp__appbuilder_workflow_metadata_get": {
            "declaration": "Reads saved Workflow identity, persisted WorkflowType, variables, page metadata and whether a published definition exists. Requires application access and matching persisted application ownership. Returns null only after a successful lookup finds no Workflow. Lookup/resource errors are errors, not empty metadata. Published does not mean the current draft is published.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_metadata_get(args: { applicationId: string; key: string; }): Promise<CallToolResult<{ AppId: number; Forms: Array<{ Id: string | null; Name: string | null; Type: number; }> | null; Key: string | null; ListId: string | null; ListSetId: string | null; Name: string | null; ProcessModelId: string | null; Published: boolean; Variables: unknown; WorkflowType: number; WorkflowTypeName: string | null; }>>; };\n```",
            "declarationHash": "bd72db6b884597be94eb7301627c5d53a70221e19300a2546376ab7bbb65bd0b"
        },
        "mcp__yeeflow_mcp__current_user_get": {
            "declaration": "Gets profile information for the authenticated user.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__current_user_get(args: { [key: string]: unknown; }): Promise<CallToolResult<{ Data?: { AccountID?: string; Attrs?: { [key: string]: string; } | null; Created?: string; CreatedBy?: string; Deleted?: boolean; DepartmentID?: string; Email?: string | null; EmployeeNo?: string | null; Extends1?: string | null; Extends2?: string | null; Extends3?: string | null; IsAdmin?: boolean; JobGrade?: number; JobTitle?: string | null; LastLoginTime?: string; LatestHireDate?: string; LineManager?: string; LocationID?: string; Mobile?: string | null; Modified?: string; ModifiedBy?: string; Name?: string | null; OfficeAddress?: string | null; Phone?: string | null; Photo?: string | null; Remark?: string | null; SPAccount?: string | null; ServiceStartDate?: string; Status?: \"Enabled\" | \"Disabled\" | \"Deleted\"; Telephone?: string | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "df4f2768383cbed26d22305ddbb5ac91d1c95bcf1a8745d3c1893d4cbb776c15"
        }
    }
};
export default pins;
