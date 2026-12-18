// Frozen T22 UAT contract and resource hashes. Checked by check:form-report-inputs.
const pins = {
    "task": "T22",
    "date": "2026-11-07",
    "endpoint": "https://uat.yeeflow.cn/openapi/v1/mcp",
    "connector": "yeeflow_mcp",
    "applicationId": "2115949048789471233",
    "contract": {
        "Type": "FormNewReport",
        "PayloadProperty": "detail",
        "PayloadType": "FormNewReportPackageInfo",
        "Schema": {
            "Type": "object",
            "Properties": {
                "Model": {
                    "Type": "object",
                    "Properties": {
                        "ID": {
                            "Type": "string",
                            "Format": "Int64",
                            "Description": "ID generated using the Snowflake algorithm."
                        },
                        "DefKey": {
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
                        "Attr": {
                            "Type": "string",
                            "Format": "String"
                        },
                        "Settings": {
                            "Type": "string",
                            "Format": "String"
                        }
                    },
                    "Description": "Form report definition and settings."
                },
                "List": {
                    "Type": "object",
                    "Properties": {
                        "ListID": {
                            "Type": "string",
                            "Format": "Int64",
                            "Description": "ID generated using the Snowflake algorithm."
                        },
                        "Title": {
                            "Type": "string",
                            "Format": "String"
                        },
                        "Description": {
                            "Type": "string",
                            "Format": "String"
                        },
                        "Status": {
                            "Type": "number",
                            "Format": "Int32"
                        },
                        "IsItemPerm": {
                            "Type": "boolean"
                        },
                        "IsVerRecord": {
                            "Type": "boolean"
                        },
                        "HasComment": {
                            "Type": "boolean"
                        },
                        "IconUrl": {
                            "Type": "string",
                            "Format": "String"
                        },
                        "TableCode": {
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
                        "Type": {
                            "Type": "number",
                            "Format": "Int32"
                        },
                        "Flags": {
                            "Type": "number",
                            "Format": "Int32"
                        },
                        "LayoutView": {
                            "Type": "string",
                            "Format": "String"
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
                        "AdvancePerms": {
                            "Type": "array",
                            "Items": {
                                "Type": "object",
                                "Properties": {
                                    "Perm": {
                                        "Type": "number",
                                        "Format": "Int32",
                                        "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage, 8 = Create, 16 = Edit, 32 = Delete, 64 = Export, 128 = Import."
                                    },
                                    "PermType": {
                                        "Type": "number",
                                        "Format": "Int32",
                                        "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group, 999 = Custom field."
                                    },
                                    "PermObjID": {
                                        "Type": "string",
                                        "Format": "String",
                                        "Description": "ID of the permission subject; use the custom field identifier when PermType is 999."
                                    }
                                }
                            }
                        },
                        "Items": {
                            "Type": "object",
                            "AdditionalProperties": {
                                "Type": "object",
                                "AdditionalProperties": {
                                    "Type": "string",
                                    "Format": "String"
                                }
                            },
                            "Description": "Initial list data in the format { \"itemId\": { \"fieldName\": \"fieldValue\" } }; complex field values may be JSON strings."
                        }
                    },
                    "Description": "List definition and settings."
                },
                "Fields": {
                    "Type": "array",
                    "Items": {
                        "Type": "object",
                        "Properties": {
                            "ListID": {
                                "Type": "string",
                                "Format": "Int64"
                            },
                            "FieldID": {
                                "Type": "string",
                                "Format": "Int64",
                                "Description": "ID generated using the Snowflake algorithm."
                            },
                            "FieldName": {
                                "Type": "string",
                                "Format": "String",
                                "Description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1."
                            },
                            "FieldType": {
                                "Type": "string",
                                "Format": "String",
                                "Description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime."
                            },
                            "FieldIndex": {
                                "Type": "number",
                                "Format": "Int32",
                                "Description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1."
                            },
                            "DisplayName": {
                                "Type": "string",
                                "Format": "String",
                                "Description": "Unique user-facing field name within the list."
                            },
                            "InternalName": {
                                "Type": "string",
                                "Format": "String",
                                "Description": "Unique field identifier within the list, used by APIs, queries, and mappings."
                            },
                            "Type": {
                                "Type": "string",
                                "Format": "String",
                                "Description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number."
                            },
                            "Status": {
                                "Type": "number",
                                "Format": "Int32"
                            },
                            "Category": {
                                "Type": "number",
                                "Format": "Int32"
                            },
                            "DefaultValue": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "Rules": {
                                "Type": "string",
                                "Format": "String"
                            },
                            "IsSort": {
                                "Type": "boolean"
                            },
                            "IsSystem": {
                                "Type": "boolean"
                            },
                            "IsUnique": {
                                "Type": "boolean"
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
                            }
                        }
                    },
                    "Description": "Field definitions belonging to the list."
                },
                "Layouts": {
                    "Type": "array",
                    "Items": {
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
                    "Description": "Layout definitions belonging to the list."
                }
            },
            "Required": [
                "Fields"
            ]
        }
    },
    "contractHash": "0d74fd263f0714d71efd1dbab328313479b5d53c94c9d329b9f1416038c8b011",
    "tools": {
        "appbuilder_component_contract": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };",
            "declarationHash": "b1e480d9c33e9f97f0f56c34715c841e8c60a811c63f709db163da2f09d185d5"
        },
        "appbuilder_component_list": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };",
            "declarationHash": "d6aa221bb72ee8de59d7be4daeb554ce22eb8313f3c023d12a09e3abfebadee5"
        },
        "appbuilder_component_save": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };",
            "declarationHash": "83efc9d1e81cd459b1dc33c742a6860802cf24e774111dd093c757cad8e0c276"
        },
        "appbuilder_component_get": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };",
            "declarationHash": "eb3aaefa77542e5e4c6cd86ccfa60b908e674542cb882e2e284afa9e14213d9e"
        },
        "appbuilder_workflow_metadata_get": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_metadata_get(args: { applicationId: string; key: string; }): Promise<CallToolResult<{ AppId: number; Forms: Array<{ Id: string | null; Name: string | null; Type: number; }> | null; Key: string | null; ListId: string | null; ListSetId: string | null; Name: string | null; ProcessModelId: string | null; Published: boolean; Variables: unknown; WorkflowType: number; WorkflowTypeName: string | null; }>>; };",
            "declarationHash": "96d3b7f310cfe36e35349d1840bf2188f6bbb70b505c7e7a4a2f1bad2442a17a"
        },
        "appbuilder_list_object_write": {
            "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_write(args: { applicationId: string; input: { Definition?: { Layout?: { Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; IsDefault?: boolean; IsItemPerm?: boolean; LayoutID?: string; LayoutInResources?: Array<{ ID?: string; RefId?: string; Resource?: string | null; }> | null; LayoutView?: string | null; ListID?: string; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; Title?: string | null; Type?: number; } | null; Notification?: { CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; } | null; PublicForm?: { Code?: string | null; Desc?: string | null; Ext?: string | null; ID?: string; ListID?: string; Name?: string | null; RefId?: string; Resource?: string | null; Status?: number; Type?: number; } | null; WorkflowBundle?: { Mapping?: { DefKey?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldName?: string | null; ID?: string; ListID?: string; Method?: number; Setting?: string | null; Title?: string | null; } | null; Triggers?: Array<{ CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; }> | null; Workflow?: { AppID?: number; Category?: string | null; DefResource?: string | null; DefResourceID?: string; Deployed?: boolean; DeployedDefID?: string; Description?: string | null; Ext?: string | null; IsItemPerm?: boolean; Key?: string | null; ListID?: string; Name?: string | null; NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; ProcModelID?: string; Settings?: string | null; Status?: number; WorkflowType?: number; } | null; } | null; } | null; DeleteIds?: Array<string> | null; Mode: \"Create\" | \"Update\" | \"Delete\"; ObjectId?: string | null; }; kind: \"View\" | \"Form\" | \"Notification\" | \"WorkflowBundle\" | \"PublicForm\"; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };",
            "declarationHash": "51c38de3645de33ec80b06fe5bbcf0f74ad77b1bd3de7bb0b648d61dffc41a3a"
        }
    },
    "release": {
        "formatVersion": "1.0",
        "resourceVersion": "uat-08aad8b2510aa7c4c611d71382a87e72b3016864a68d05d8ab83ab7af596f85e",
        "packageSha256": "d96c99f46bc2426e094052de647ea21e544a37a2670915012148d2d2a6610efd",
        "manifestSha256": "331ef826ce3887fd83eea7e05f0a183813542fe776554371308dbb4252e554f2",
        "sourceRevision": "7f71dc894d2e515d53452dc357840b1602eb665b",
        "sdkVersion": "0.1.0",
        "protocolVersion": "1.0"
    },
    "resourceHashes": {
        "samples/workflow/formreport/canonical.json": "20c06ae48e6987a844fe09210bd9f2edae56b9fca6448ac756a109760f28b262",
        "samples/workflow/formreport/fields/boolean-switch.json": "2a183c9ae5f77872d7fe9dd2807affd241cb7130e4525d2ed96e55d1955396c7",
        "samples/workflow/formreport/fields/date-datepicker.json": "aa85ecf9af3754842ff136b42356ddd57b05aaf0434b380827fbc4040e38dad0",
        "samples/workflow/formreport/fields/number-input_number.json": "9da753ad9867a2c3da9d8b15733bcddf522a485cb8c5eea191a52a3e11152ddf",
        "samples/workflow/formreport/fields/text-input.json": "4311348f4d07aec865a6593bd3ad4a31e99ae0c7b420d09e744c4e115bf30906",
        "schemas/workflow/formreport/fields/schema.json": "50e28f08a391647eb7d32cb6e789f824cff6e8a8dd19f026ac1925eccf88502d",
        "schemas/workflow/formreport/filters/schema.json": "329d36e587ea457b5f9103261bbc82ab3c9a01a7695a184432aeac68f6f10d0a",
        "schemas/workflow/formreport/schema.json": "f865aaaba17058d08558de800b33653895239e8b2ef6c63668cf6b2919ecb1bb",
        "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e"
    },
    "saveSemantics": {
        "granularity": "FormNewReportPackageInfo",
        "ordinaryListChildWrites": false,
        "safeDraft": "unconfirmed",
        "formalIdentityReceipt": "unconfirmed",
        "authorizedSource": "unavailable"
    }
};
export default pins;
