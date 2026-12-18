// Original T24 ListLayoutInfo representation; checked by check:dashboard-inputs.
const contract = {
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
};
export default contract;
