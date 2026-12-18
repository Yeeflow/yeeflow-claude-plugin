// Frozen T25 UAT contracts and resources. Checked by check:agent-copilot-inputs.
const pins = {
    "task": "T25",
    "endpoint": "https://uat.yeeflow.cn/openapi/v1/mcp",
    "applicationId": "2115949048789471233",
    "appId": 41,
    "sourceListId": "2115956900214738944",
    "sourceSchemaHash": "b7d78f260a4fccbe23c3e192ee4a33038337ba49f45ff25104cdc23768520c79",
    "metadataEvidence": {
        "path": ".ai-builder/test-runs/shared-builder/t23/20261107-data-report/reads.safe.json",
        "contentHash": "2adc92d0933fb4aa66e1c37a4e43c4a17123363fef506be1af7c93e2b38411fc"
    },
    "release": {
        "formatVersion": "1.0",
        "resourceVersion": "uat-752fc8469785f581f9b73ac13dbc9112a0f1fc6c8aa80a23ed5e0d6f92c84458",
        "packageSha256": "31b3dd3870eed6ea6518e8c2927631de2fe850a658ebabd9d7b2362a00b0b58a",
        "manifestSha256": "ca42f28fca2e82907a3c89d4f718983e86fd4b8f25dc902f468f391fbc8dc0b6",
        "sourceRevision": "7baf5e2006455c2d3e3e568ba9cad6d383d00140",
        "sdkVersion": "0.1.0",
        "protocolVersion": "1.0"
    },
    "resourceHashes": {
        "samples/akagent/components/subtype-3.json": "a137b004002ff0406da65a2897d5f66492e2082078c3d64dcb87921ddf77c2e9",
        "schemas/akagent/components/subtype-3.schema.json": "7e326ae15db9b20f2f24180693933d21ac4e76c2e4754c47e86bd289e27ab862",
        "schemas/akagent/components/variable-value.schema.json": "dee63650e144881c467b15ce07008aa8e4fc05b7544f2c0b9b1da72a2dea2882",
        "schemas/akagent/schema.json": "87957d279bd4c232d1ad308b2be002282afa85674fc913113d619d300c991df5"
    },
    "evidenceHashes": {
        "reads.json": "36767e94d649fac37b931e9b7e2d0e0931cc573c113e3e49634867eff613bb89",
        "tool-declarations.json": "aa5a6b10bed6ea8baca986f1442560eff719295929bdc42be249c16707889d19",
        "selected-list.json": "def6aa6c1f133c5b2906b9e50f16747259576d1fcc9a5765dfefa0140d500063",
        "policy.json": "8538f43f97cc4387a7698efe88be1357ec1ca443ad32caf83602cd2489d6eea9"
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
        "mcp__yeeflow_mcp__appbuilder_component_permissions_apply": {
            "declaration": "Replaces the complete permission configuration after application-administration and identity checks. Read permissions_get first and preserve unedited settings. configuration.Type selects ApplicationRoles, ListRoles, ReportRoles, LayoutRoles, WorkflowActions or DeploymentAccess, matching component. Supply complete memberships for the selected mode. ListRoles BreakInherit=false discards supplied DirectGrants. Null does not mean preserve; empty memberships can revoke access. Application groups must include GroupScope=Application and matching GroupApplication; global groups use Global. Inspect returned Status Applied/Rejected/Failed/Unknown; Unknown must be reconciled by reading permissions before any retry. ApprovalForm supports approval Workflow only; View requires parentListId.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_permissions_apply(args: { applicationId: string; component: \"ApprovalForm\" | \"DataList\" | \"DocumentLibrary\" | \"DataReport\" | \"FormReport\" | \"Dashboard\" | \"View\" | \"CopilotDeployment\" | \"Application\"; componentId: string; configuration: { DirectGrants: unknown; Type: \"ApplicationRoles\"; } | { BreakInherit: boolean; DirectGrants?: unknown; Type: \"ListRoles\"; } | { BreakInherit: boolean; DirectGrants: unknown; Export: unknown; Type: \"ReportRoles\"; } | { DirectGrants: unknown; IsRestricted: boolean; Type: \"LayoutRoles\"; } | { Submit: unknown; Type: \"WorkflowActions\"; ViewApplication: unknown; } | { Mode: \"Application\" | \"Custom\"; Read: unknown; Type: \"DeploymentAccess\"; }; parentListId?: string; }): Promise<CallToolResult<{ Error?: { Code: string; Message: string; } | null; Status: \"Applied\" | \"Rejected\" | \"Failed\" | \"Unknown\"; }>>; };\n```",
            "declarationHash": "36129d11506a49a10d853ead39198e82d7668a39e5b44b42d13bc32c587e88dd"
        },
        "mcp__yeeflow_mcp__appbuilder_component_permissions_get": {
            "declaration": "Reads complete direct and inherited permissions for a target in the application. Component selects Application, DataList, DocumentLibrary, DataReport, FormReport, Dashboard, View, ApprovalForm (approval Workflow only), or CopilotDeployment. CopilotDeployment resolves the actual authorized application by deployment ID; use the returned Target for application-scoped groups. View requires parentListId; other types forbid it. Application componentId must equal applicationId. AppID and user identity come from the server. Scheduled Workflows have no Submit/ViewApplication action-permission configuration.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_permissions_get(args: { applicationId: string; component: \"ApprovalForm\" | \"DataList\" | \"DocumentLibrary\" | \"DataReport\" | \"FormReport\" | \"Dashboard\" | \"View\" | \"CopilotDeployment\" | \"Application\"; componentId: string; parentListId?: string; }): Promise<CallToolResult<{ Configuration: { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }; Role: \"Read\" | \"Write\" | \"Manage\"; }>; Type: \"ApplicationRoles\"; } | { BreakInherit: boolean; DirectGrants?: unknown; Type: \"ListRoles\"; } | { BreakInherit: boolean; DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }; Role: \"Read\" | \"Write\" | \"Manage\"; }>; Export: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }>; Mode: \"Disabled\" | \"AllViewers\" | \"Selected\"; }; Type: \"ReportRoles\"; } | { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }; Role: \"Read\" | \"Write\" | \"Manage\"; }>; IsRestricted: boolean; Type: \"LayoutRoles\"; } | { Submit: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }>; Mode: \"Unrestricted\" | \"Selected\"; }; Type: \"WorkflowActions\"; ViewApplication: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }>; Mode: \"Unrestricted\" | \"Selected\"; }; } | { Mode: \"Application\" | \"Custom\"; Read: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }>; Type: \"DeploymentAccess\"; }; InheritedFrom?: { AppID: number; ListSetID: string; } | null; InheritedGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }; Role: \"Read\" | \"Write\" | \"Manage\"; }>; Target: { AppID: number; Component: \"ApprovalForm\" | \"DataList\" | \"DocumentLibrary\" | \"DataReport\" | \"FormReport\" | \"Dashboard\" | \"View\" | \"CopilotDeployment\" | \"Application\"; ID: string; ListSetID: string; ParentListID?: string | null; }; }>>; };\n```",
            "declarationHash": "2e3dd51c94b6830e0695ee5ac6e7c08b21831c29eab4e9b0e7379b1690801385"
        },
        "mcp__yeeflow_mcp__appbuilder_component_publish": {
            "declaration": "Publishes the current saved Workflow, DataReport, AIAgent, Copilot or CustomService in an application after administration/ownership checks. Workflow subtype is read from storage; types 1/2/3 are supported. Inspect Status: Published confirms definition publication; Failed is a known failure; Unknown requires state reconciliation before retrying. Publishing does not run workflows, refresh report data or deploy a Copilot to another app. CopilotDeployment publishing is not supported here.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_publish(args: { applicationId: string; kind: \"Workflow\" | \"DataReport\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; resourceId: string; }): Promise<CallToolResult<{ Code?: string | null; Message?: string | null; ResourceId: string | null; Status: \"Published\" | \"Failed\" | \"Unknown\"; }>>; };\n```",
            "declarationHash": "e552953cf80a49010231a628bdf984800240d56da0d1705ba8d5fe4f845dcd26"
        },
        "mcp__yeeflow_mcp__appbuilder_component_save": {
            "declaration": "Creates or saves an App Builder component. detail must be a JSON object. For creation, first call appbuilder_component_contract to obtain the type contract; it is available even when no component exists. For updates, first call appbuilder_component_get and preserve fields not being changed. When deleteMissing is true, existing data missing from the submitted component is deleted; the default is false.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "59c84c2f73195266bc71b9a458ec762050b3d7a85571ebd980c217fe04f3dc1a"
        },
        "mcp__yeeflow_mcp__appbuilder_component_types": {
            "declaration": "Lists the supported App Builder component types. Call this before managing an unfamiliar component.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_types(args: { [key: string]: unknown; }): Promise<CallToolResult<{ result: Array<string>; }>>; };\n```",
            "declarationHash": "5958ad0e1f4c156d071d35bbf79d34f46ad63ed6e44a5f7c69e39c5b16216e8c"
        },
        "mcp__yeeflow_mcp__appbuilder_copilot_deploy": {
            "declaration": "Requires management of source and target applications and a published source Copilot. Omit deploymentId only for creation, which requires Disabled and never updates an existing deployment. Configure access with component_permissions_get/apply (CopilotDeployment), then enable using the returned deploymentId. Every update requires deploymentId, read exactly and checked against source/target before writing; capped lists are never used to decide existence. Updates retain complete permissions and settings; only status changes. Deployment uses the source published definition, not a pinned release version. Deployed confirms ID/source/target/status and permission read-back; Unknown requires reconciliation before retry. Creation and enabling are separate operations; this is not atomic or idempotent.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_copilot_deploy(args: { deploymentId?: string; sourceApplicationId: string; sourceCopilotId: string; status: \"Disabled\" | \"Enabled\"; targetApplicationId: string; }): Promise<CallToolResult<{ Deployment?: { Id: string | null; Name: string | null; SourceCopilotId: string | null; Status: \"Disabled\" | \"Enabled\"; TargetApplicationId: string | null; } | null; DeploymentId: string | null; Message?: string | null; Permissions?: { Configuration: { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }; Role: \"Read\" | \"Write\" | \"Manage\"; }>; Type: \"ApplicationRoles\"; } | { BreakInherit: boolean; DirectGrants?: unknown; Type: \"ListRoles\"; } | { BreakInherit: boolean; DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }; Role: \"Read\" | \"Write\" | \"Manage\"; }>; Export: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }>; Mode: \"Disabled\" | \"AllViewers\" | \"Selected\"; }; Type: \"ReportRoles\"; } | { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }; Role: \"Read\" | \"Write\" | \"Manage\"; }>; IsRestricted: boolean; Type: \"LayoutRoles\"; } | { Submit: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }>; Mode: \"Unrestricted\" | \"Selected\"; }; Type: \"WorkflowActions\"; ViewApplication: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }>; Mode: \"Unrestricted\" | \"Selected\"; }; } | { Mode: \"Application\" | \"Custom\"; Read: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }>; Type: \"DeploymentAccess\"; }; InheritedFrom?: { AppID: number; ListSetID: string; } | null; InheritedGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: \"Application\" | \"Global\" | null; ID?: string | null; Kind: \"User\" | \"Organization\" | \"Group\" | \"Everyone\"; Name?: string | null; }; Role: \"Read\" | \"Write\" | \"Manage\"; }>; Target: { AppID: number; Component: \"ApprovalForm\" | \"DataList\" | \"DocumentLibrary\" | \"DataReport\" | \"FormReport\" | \"Dashboard\" | \"View\" | \"CopilotDeployment\" | \"Application\"; ID: string; ListSetID: string; ParentListID?: string | null; }; } | null; Status: \"Deployed\" | \"Unknown\"; }>>; };\n```",
            "declarationHash": "914aad48ccfa5959fb68dfdc8a73e9e4ef41cd59a0e6a7e97935421d85d56181"
        },
        "mcp__yeeflow_mcp__appbuilder_copilot_deployments_list": {
            "declaration": "Lists deployments in the authorized target application, optionally filtering sourceCopilotId. Native results are limited without pagination/count; IsComplete=false means absence does not prove no deployment exists. IDs are strings. No Copilot prompt/settings are returned.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_copilot_deployments_list(args: { applicationId: string; sourceCopilotId?: string; }): Promise<CallToolResult<{ IsComplete?: boolean; Items: Array<{ Id: string | null; Name: string | null; SourceCopilotId: string | null; Status: \"Disabled\" | \"Enabled\"; TargetApplicationId: string | null; }> | null; }>>; };\n```",
            "declarationHash": "922b8e724946bc71efc6de0d0408f5bd88d8f75cc62a3b1c8376df6031bf4c3c"
        },
        "mcp__yeeflow_mcp__appbuilder_resource_contract": {
            "declaration": "Returns the static JSON array item contract required by appbuilder_resource_save for a resource type. It does not depend on application data, so it is available when the application has no resources.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_resource_contract(args: { resourceType: \"Theme\" | \"Component\" | \"Group\" | \"Credential\" | \"Tag\" | \"Metadata\" | \"Connection\"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };\n```",
            "declarationHash": "2d09ee2934123cab6a05e955a0f1c73ba7c58a06d50c8110ce9ef84fa10424f9"
        }
    },
    "nativeSchemas": {
        "AIAgent": {
            "Type": "object",
            "Properties": {
                "ID": {
                    "Type": "string",
                    "Format": "Int64",
                    "Description": "ID generated using the Snowflake algorithm."
                },
                "Name": {
                    "Type": "string",
                    "Format": "String"
                },
                "Description": {
                    "Type": "string",
                    "Format": "String"
                },
                "Type": {
                    "Type": "string",
                    "Enum": [
                        "Agent",
                        "Copilot"
                    ]
                },
                "IconUrl": {
                    "Type": "string",
                    "Format": "String"
                },
                "Settings": {
                    "Type": "string",
                    "Format": "String"
                },
                "Draft": {
                    "Type": "string",
                    "Format": "String"
                },
                "Attr": {
                    "Type": "string",
                    "Format": "String"
                },
                "Status": {
                    "Type": "string",
                    "Enum": [
                        "Disabled",
                        "Enabled"
                    ]
                },
                "IsPublished": {
                    "Type": "boolean"
                },
                "Publisher": {
                    "Type": "string",
                    "Format": "Int64"
                },
                "PublishDate": {
                    "Type": "string",
                    "Format": "DateTime"
                },
                "Components": {
                    "Type": "array",
                    "Items": {
                        "Type": "object",
                        "Properties": {
                            "ID": {
                                "Type": "string",
                                "Format": "Int64",
                                "Description": "ID generated using the Snowflake algorithm."
                            },
                            "Type": {
                                "Type": "string",
                                "Enum": [
                                    "Knowledge",
                                    "Tool"
                                ]
                            },
                            "SubType": {
                                "Type": "string",
                                "Enum": [
                                    "Default",
                                    "RunAgent",
                                    "StartWorkflow",
                                    "QueryItems",
                                    "AddItem",
                                    "EditItem",
                                    "DeleteItem",
                                    "CallAPI",
                                    "CallRestAPI",
                                    "InvokeService",
                                    "AccessAppResources",
                                    "GenerateDocument"
                                ]
                            },
                            "NameDescType": {
                                "Type": "string",
                                "Enum": [
                                    "Custom",
                                    "UseSourceSync"
                                ]
                            },
                            "IconUrl": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Name": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Description": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Status": {
                                "Type": "string",
                                "Enum": [
                                    "Disabled",
                                    "Enabled"
                                ]
                            },
                            "Settings": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Source": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Attr": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Errors": {
                                "Type": "string",
                                "Format": "String"
                            }
                        }
                    }
                }
            }
        },
        "Copilot": {
            "Type": "object",
            "Properties": {
                "ID": {
                    "Type": "string",
                    "Format": "Int64",
                    "Description": "ID generated using the Snowflake algorithm."
                },
                "Name": {
                    "Type": "string",
                    "Format": "String"
                },
                "Description": {
                    "Type": "string",
                    "Format": "String"
                },
                "Type": {
                    "Type": "string",
                    "Enum": [
                        "Agent",
                        "Copilot"
                    ]
                },
                "IconUrl": {
                    "Type": "string",
                    "Format": "String"
                },
                "Settings": {
                    "Type": "string",
                    "Format": "String"
                },
                "Draft": {
                    "Type": "string",
                    "Format": "String"
                },
                "Attr": {
                    "Type": "string",
                    "Format": "String"
                },
                "Status": {
                    "Type": "string",
                    "Enum": [
                        "Disabled",
                        "Enabled"
                    ]
                },
                "IsPublished": {
                    "Type": "boolean"
                },
                "Publisher": {
                    "Type": "string",
                    "Format": "Int64"
                },
                "PublishDate": {
                    "Type": "string",
                    "Format": "DateTime"
                },
                "Components": {
                    "Type": "array",
                    "Items": {
                        "Type": "object",
                        "Properties": {
                            "ID": {
                                "Type": "string",
                                "Format": "Int64",
                                "Description": "ID generated using the Snowflake algorithm."
                            },
                            "Type": {
                                "Type": "string",
                                "Enum": [
                                    "Knowledge",
                                    "Tool"
                                ]
                            },
                            "SubType": {
                                "Type": "string",
                                "Enum": [
                                    "Default",
                                    "RunAgent",
                                    "StartWorkflow",
                                    "QueryItems",
                                    "AddItem",
                                    "EditItem",
                                    "DeleteItem",
                                    "CallAPI",
                                    "CallRestAPI",
                                    "InvokeService",
                                    "AccessAppResources",
                                    "GenerateDocument"
                                ]
                            },
                            "NameDescType": {
                                "Type": "string",
                                "Enum": [
                                    "Custom",
                                    "UseSourceSync"
                                ]
                            },
                            "IconUrl": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Name": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Description": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Status": {
                                "Type": "string",
                                "Enum": [
                                    "Disabled",
                                    "Enabled"
                                ]
                            },
                            "Settings": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Source": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Attr": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Errors": {
                                "Type": "string",
                                "Format": "String"
                            }
                        }
                    }
                }
            }
        }
    },
    "saveSemantics": {
        "nativeSubmit": false,
        "safeDraftProven": false,
        "formalIdentityConfirmed": false,
        "actualReceipt": "Boolean",
        "noReadback": true
    },
    "knowledgeIds": []
};
export default pins;
