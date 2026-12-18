// Original T23 static contract. Checked by check:data-report-inputs; no new authority.
const contract = {
    "Type": "DataReport",
    "PayloadProperty": "detail",
    "PayloadType": "DataReportPackageInfo",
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
                    "Name": {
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
                    "Attr": {
                        "Type": "string",
                        "Format": "String"
                    },
                    "Ver": {
                        "Type": "number",
                        "Format": "Int32"
                    },
                    "Settings": {
                        "Type": "string",
                        "Format": "String"
                    },
                    "Schedules": {
                        "Type": "string",
                        "Format": "String"
                    },
                    "ScheduleTimes": {
                        "Type": "string",
                        "Format": "String"
                    },
                    "ResourceDraft": {
                        "Type": "string",
                        "Format": "String"
                    }
                },
                "Description": "Data report definition and settings."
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
};
export default contract;
