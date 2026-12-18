// Frozen T21 UAT contract and resource hashes. Checked by check:scheduled-workflow-inputs.
const pins = {
    "task": "T21",
    "date": "2026-11-07",
    "endpoint": "https://uat.yeeflow.cn/openapi/v1/mcp",
    "connector": "yeeflow_mcp",
    "applicationId": "2115949048789471233",
    "contract": {
        "Type": "ScheduleForm",
        "PayloadProperty": "detail",
        "PayloadType": "ProcessFormInfo",
        "Schema": {
            "Type": "object",
            "Properties": {
                "Category": {
                    "Type": "string",
                    "Format": "String"
                },
                "Name": {
                    "Type": "string",
                    "Format": "String"
                },
                "Key": {
                    "Type": "string",
                    "Format": "String",
                    "Description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}."
                },
                "IsItemPerm": {
                    "Type": "boolean"
                },
                "AppID": {
                    "Type": "number",
                    "Format": "Int32"
                },
                "ListID": {
                    "Type": "string",
                    "Format": "Int64"
                },
                "ProcModelID": {
                    "Type": "string",
                    "Format": "Int64",
                    "Description": "ID generated using the Snowflake algorithm."
                },
                "Description": {
                    "Type": "string",
                    "Format": "String"
                },
                "Ext": {
                    "Type": "string",
                    "Format": "String"
                },
                "DefResourceID": {
                    "Type": "string",
                    "Format": "Int64"
                },
                "DefResource": {
                    "Type": "string",
                    "Format": "byte",
                    "ContentEncoding": "base64",
                    "ContentMediaType": "application/octet-stream",
                    "Description": "Base64-encoded Brotli definition. Use 'utils_compress_resource' to create it and 'utils_decompress_resource' to read it."
                },
                "Status": {
                    "Type": "number",
                    "Format": "Int32"
                },
                "DeployedDefID": {
                    "Type": "string",
                    "Format": "Int64"
                },
                "WorkflowType": {
                    "Type": "number",
                    "Format": "Int32",
                    "Description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow."
                },
                "Settings": {
                    "Type": "string",
                    "Format": "String"
                },
                "Deployed": {
                    "Type": "boolean"
                },
                "NoRule": {
                    "Type": "object",
                    "Properties": {
                        "Prefix": {
                            "Type": "string",
                            "Format": "String"
                        },
                        "StartIndex": {
                            "Type": "number",
                            "Format": "Int32"
                        },
                        "CustomLength": {
                            "Type": "number",
                            "Format": "Int32"
                        },
                        "AutoIncrement": {
                            "Type": "number",
                            "Format": "Int32"
                        }
                    }
                },
                "Perms": {
                    "Type": "array",
                    "Items": {
                        "Type": "object",
                        "Properties": {
                            "Perm": {
                                "Type": "number",
                                "Format": "Int32",
                                "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage."
                            },
                            "PermType": {
                                "Type": "number",
                                "Format": "Int32",
                                "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group."
                            },
                            "PermObjID": {
                                "Type": "string",
                                "Format": "Int64",
                                "Description": "ID of the permission subject identified by PermType."
                            }
                        }
                    }
                }
            }
        }
    },
    "contractHash": "d35c455ec1abb18fa709c15c14b72d8d98df8825d9f2ef71a612e1b25706cbe7",
    "tools": {
        "appbuilder_component_contract": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };",
            "declarationHash": "b1e480d9c33e9f97f0f56c34715c841e8c60a811c63f709db163da2f09d185d5"
        },
        "appbuilder_component_list": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };",
            "declarationHash": "d6aa221bb72ee8de59d7be4daeb554ce22eb8313f3c023d12a09e3abfebadee5"
        },
        "appbuilder_component_publish": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_publish(args: { applicationId: string; kind: \"Workflow\" | \"DataReport\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; resourceId: string; }): Promise<CallToolResult<{ Code?: string | null; Message?: string | null; ResourceId: string | null; Status: \"Published\" | \"Failed\" | \"Unknown\"; }>>; };",
            "declarationHash": "28d28325b58805819935d506ae3d679be4f96443432cfe4bf2ab5c0df637f40b"
        },
        "appbuilder_component_save": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };",
            "declarationHash": "83efc9d1e81cd459b1dc33c742a6860802cf24e774111dd093c757cad8e0c276"
        },
        "appbuilder_component_types": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_types(args: { [key: string]: unknown; }): Promise<CallToolResult<{ result: Array<string>; }>>; };",
            "declarationHash": "c9acc432ee7acea7e156f65d9b12ed40cc5f8a996112de99ae841caddb732989"
        },
        "appbuilder_workflow_key_check": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_key_check(args: { applicationId: string; key: string; }): Promise<CallToolResult<{\n  // Tenant-level conflict check; no foreign application details are returned. A lookup failure never means available.\n  Exists: boolean;\n  Key: string | null;\n}>>; };",
            "declarationHash": "d16a8c2dd46febe49581da47e1817cf66bf2b3f9da4a5131699d1d536d034907"
        },
        "appbuilder_workflow_metadata_get": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_metadata_get(args: { applicationId: string; key: string; }): Promise<CallToolResult<{ AppId: number; Forms: Array<{ Id: string | null; Name: string | null; Type: number; }> | null; Key: string | null; ListId: string | null; ListSetId: string | null; Name: string | null; ProcessModelId: string | null; Published: boolean; Variables: unknown; WorkflowType: number; WorkflowTypeName: string | null; }>>; };",
            "declarationHash": "96d3b7f310cfe36e35349d1840bf2188f6bbb70b505c7e7a4a2f1bad2442a17a"
        },
        "appbuilder_component_get": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };",
            "declarationHash": "eb3aaefa77542e5e4c6cd86ccfa60b908e674542cb882e2e284afa9e14213d9e"
        }
    },
    "release": {
        "formatVersion": "1.0",
        "resourceVersion": "uat-03d6b3f46d3053055451191ac7375dd98083643a96653a9d64e1e17e053ebc66",
        "packageSha256": "1809462c765493d8ca988556e1c9bf0ef208ea37e254840b8a8197058a44a38e",
        "manifestSha256": "75980dee82061c463c5788b45c81b2afe51d31ffac681aeb5f9aa74d7cb77c36",
        "sourceRevision": "4c840cdd42359875095ee1ed535ebe3546c47047",
        "sdkVersion": "0.1.0",
        "protocolVersion": "1.0"
    },
    "resourceHashes": {
        "samples/workflow/node/EndNoneEvent/without-email.json": "3e2d70df51532e295ff71f06d5ce38310d2bbb7d671f520a8c38f97abcd0d41d",
        "samples/workflow/node/SequenceFlow/default.json": "5e4bae8f4029e92fc00bfdcb13059860101b3bdee09c8ea37c805e9775b4d34d",
        "samples/workflow/node/StartNoneEvent/default.json": "7bb310b5a9f9218f63a99bc08cab8bb5a63a5368c0648df81b87d8af4318a179",
        "schemas/workflow/node/EndNoneEvent/schema.json": "5de495f60757a1e03b8cfed33f8db9de3626c43ec7ed4c919e6e99fb5a06d16d",
        "schemas/workflow/node/SequenceFlow/schema.json": "410123f6dc11d8ae860200d7b307793881c576b8830ead64c5f12879c97cfeba",
        "schemas/workflow/node/StartNoneEvent/schema.json": "9ac5ff46b9a2377d3c7ad86bd4a6026d9bb3a5d2766a8dd161aba63fe08fa8a7",
        "schemas/workflow/scheduled-settings/schema.json": "a9eaf441ddf8a973e2f47c83f0f6ad0a10ea44189aa82e9be6b99d182da3698a",
        "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e",
        "timezone/timezone.json": "0d2a7f903d3d7f26deb6f398e2f4a46bc41724ec109f231d9428fd89a02fbcae"
    },
    "saveSemantics": {
        "scheduledDraftOnly": "unconfirmed",
        "compressedDefinitionMapping": "unconfirmed",
        "formalIdentityReceipt": "unconfirmed",
        "scheduleEnablement": "unconfirmed",
        "definitionPublication": "separate component_publish; not authorized in T21"
    }
};
export default pins;
