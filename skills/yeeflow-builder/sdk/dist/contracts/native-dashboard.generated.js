// Frozen T24 UAT contract and resources. Checked by check:dashboard-inputs.
const pins = {
    "task": "T24",
    "endpoint": "https://uat.yeeflow.cn/openapi/v1/mcp",
    "applicationId": "2115949048789471233",
    "sourceListId": "2115956900214738944",
    "sourceFieldIds": [
        "2118594465856741376",
        "2118594465856741377"
    ],
    "sourceSchemaHash": "b7d78f260a4fccbe23c3e192ee4a33038337ba49f45ff25104cdc23768520c79",
    "metadataEvidence": {
        "path": ".ai-builder/test-runs/shared-builder/t23/20261107-data-report/reads.safe.json",
        "contentHash": "2adc92d0933fb4aa66e1c37a4e43c4a17123363fef506be1af7c93e2b38411fc"
    },
    "release": {
        "formatVersion": "1.0",
        "sdkVersion": "0.1.0",
        "protocolVersion": "1.0",
        "resourceVersion": "uat-a1bdd2e886cf3b2fd64ec7e3920e966fd1d92b5468ce6f0358ef77ba70f8c2bc",
        "sourceRevision": "ee7fa56e6fd6268abc13cd59dee96c00c80a63a2",
        "packageSha256": "b98dca340072457d9f3b63c98a0cad802ce389e3f84d59594457dab2362733ff",
        "manifestSha256": "90e8818c702bbdb4eb9db7c29afee6e9965caac11e0c45721f499bb0b5c596f8"
    },
    "resourceHashes": {
        "schemas/dashboard/form/schema.json": "f0dbc32826d1870b9d59f992b89b458b26d25fcf98d316847f3de97ed3f4345e",
        "schemas/data-filter/schema.json": "9129392d238b0e87fe47b2cafdb409e927b694ec4584d07584dfca7538517d50",
        "schemas/control/collection/schema.json": "857f57a2fc238e25ff7ad36e536fc544308978d9cb2c69d04805c57cbe82f79b",
        "schemas/control/dynamic-field/schema.json": "a826bd736063bcefadfae5bc98d2c6b449a14fd09ca008a8c79e9bdd15a4d331",
        "schemas/control/summary/schema.json": "4841e1db73d7abba11dceee6e11385abac72b318d9222cf363a9b7f819a6cf54",
        "schemas/control/dashboard-chart/schema.json": "6a47a4cc748ab90c834daf329abe905ca8ad6c93dd7a4aae7e1e302e494e0791",
        "schemas/control/container/schema.json": "e86e6de030308a5a449f6c91884a11a23974c0e07e8867bc3ee429d5846fb3d3",
        "schemas/control/heading/schema.json": "83c848efdc23f96aea7c0318f7297f35aa95642085556d21ffe14ff6b2dc51e5",
        "schemas/action/step/setvar/schema.json": "80acbfa3fae470fb972982b9e591d16ed8d7ad0a4e7156f7d8d669e311668394",
        "samples/dashboard/layout/section-template-1-column.json": "6129f5645d5d3657690483f508010c2dd6a291dbc263af98f1b193b08cd53589",
        "samples/control/collection/default.json": "2f7ced2edb0de6b03adc6db604de1f35ed149b1a1bbee3590013677fa8af98a5",
        "samples/control/summary/default.json": "19ae503587f224cb3291be53415d0d1edc46d2b93b79d71f85df06103b6dffd9",
        "samples/control/dashboard-chart/default.json": "e5755b36cb17bbfe638ce948d6b584cb9da111ebfda790721cbf4e4ff3dd6ec4",
        "schemas/control/shared/preconditions-4ae9c342.json": "d69bb1e4bb0559abf1e7cda1ef45f6fe33566de5c11d75480ccad1a8b6cbbbed"
    },
    "schema": {
        "Type": "object",
        "Properties": {
            "ListID": {
                "Type": "string",
                "Format": "Int64"
            },
            "LayoutID": {
                "Type": "string",
                "Format": "Int64",
                "Description": "ID generated using the Snowflake algorithm."
            },
            "Type": {
                "Type": "number",
                "Format": "Int32"
            },
            "Title": {
                "Type": "string",
                "Format": "String"
            },
            "LayoutView": {
                "Type": "string",
                "Format": "String"
            },
            "Ext1": {
                "Type": "string",
                "Format": "String"
            },
            "Ext2": {
                "Type": "string",
                "Format": "String"
            },
            "Ext3": {
                "Type": "string",
                "Format": "String"
            },
            "IsDefault": {
                "Type": "boolean"
            },
            "IsItemPerm": {
                "Type": "boolean"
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
            },
            "LayoutInResources": {
                "Type": "array",
                "Items": {
                    "Type": "object",
                    "Properties": {
                        "ID": {
                            "Type": "string",
                            "Format": "Int64",
                            "Description": "ID generated using the Snowflake algorithm."
                        },
                        "RefId": {
                            "Type": "string",
                            "Format": "Int64"
                        },
                        "Resource": {
                            "Type": "string",
                            "Format": "String"
                        }
                    }
                }
            }
        }
    },
    "contract": {
        "Type": "Dashboard",
        "PayloadProperty": "detail",
        "PayloadType": "ListLayoutInfo",
        "Schema": {
            "Type": "object",
            "Properties": {
                "ListID": {
                    "Type": "string",
                    "Format": "Int64"
                },
                "LayoutID": {
                    "Type": "string",
                    "Format": "Int64",
                    "Description": "ID generated using the Snowflake algorithm."
                },
                "Type": {
                    "Type": "number",
                    "Format": "Int32"
                },
                "Title": {
                    "Type": "string",
                    "Format": "String"
                },
                "LayoutView": {
                    "Type": "string",
                    "Format": "String"
                },
                "Ext1": {
                    "Type": "string",
                    "Format": "String"
                },
                "Ext2": {
                    "Type": "string",
                    "Format": "String"
                },
                "Ext3": {
                    "Type": "string",
                    "Format": "String"
                },
                "IsDefault": {
                    "Type": "boolean"
                },
                "IsItemPerm": {
                    "Type": "boolean"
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
                },
                "LayoutInResources": {
                    "Type": "array",
                    "Items": {
                        "Type": "object",
                        "Properties": {
                            "ID": {
                                "Type": "string",
                                "Format": "Int64",
                                "Description": "ID generated using the Snowflake algorithm."
                            },
                            "RefId": {
                                "Type": "string",
                                "Format": "Int64"
                            },
                            "Resource": {
                                "Type": "string",
                                "Format": "String"
                            }
                        }
                    }
                }
            }
        }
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
        "mcp__yeeflow_mcp__appbuilder_component_types": {
            "declaration": "Lists the supported App Builder component types. Call this before managing an unfamiliar component.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_types(args: { [key: string]: unknown; }): Promise<CallToolResult<{ result: Array<string>; }>>; };\n```",
            "declarationHash": "5958ad0e1f4c156d071d35bbf79d34f46ad63ed6e44a5f7c69e39c5b16216e8c"
        }
    },
    "saveSemantics": {
        "payload": "ListLayoutInfo",
        "granularity": "complete Dashboard page",
        "deleteMissing": false,
        "identity": "unconfirmed Boolean response",
        "draft": "unconfirmed",
        "version": "not declared",
        "publish": "no Dashboard selector",
        "automaticReadback": false
    },
    "evidenceHashes": {
        "contracts.json": "a39e99e82b9639764b3d6d3a6ea6ee3e5a00a28601363ff3cd896202780f6a67",
        "reads.json": "7f3a42814ebf66df3af643db2c67f18fd043bd7331c6ed2b1176d574731a7ec0",
        "selected-source.json": "def6aa6c1f133c5b2906b9e50f16747259576d1fcc9a5765dfefa0140d500063",
        "source.json": "40ff623bc7a5d7fbdadef9c0466dc7fd7a297e23da70d5d7ce87b627f349a7d5",
        "policy.json": "3047a591d1aeed957d69fa1f2a295f3f6fc5b4127ef90c23867afc5370635765"
    }
};
export default pins;
