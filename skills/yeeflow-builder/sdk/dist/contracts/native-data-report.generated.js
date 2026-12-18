// Frozen T23 UAT contract and resources. Checked by check:data-report-inputs.
const pins = {
    "applicationId": "2115949048789471233",
    "sourceListId": "2115956900214738944",
    "sourceFieldIds": [
        "2118594465856741376",
        "2118594465856741377"
    ],
    "endpoint": "https://uat.yeeflow.cn/openapi/v1/mcp",
    "release": {
        "formatVersion": "1.0",
        "resourceVersion": "uat-905a892d1a71634a87a69e68bb715c5aca8d165346134973932dcc6597e55f93",
        "packageSha256": "59c290593dc7aec795b57fe7815aaacacf931c470f4b9bcfd5e4b0fc48e496ea",
        "manifestSha256": "ab979e1afd6160dc1148098bab61e411daefde3854497ab7f20be60a718d61ea",
        "sourceRevision": "fe19c4071f1b1bd3623106b7cc61370fb746c2f3",
        "sdkVersion": "0.1.0",
        "protocolVersion": "1.0"
    },
    "resourceHashes": {
        "schemas/datareport/schema.json": "b25f5dffcfed5b1cedad516cd6c44516d2b1c245008fe4a03620389db85c1e6f",
        "schemas/datareport/resource.schema.json": "60cf5979bbe1e70f75d931bb7ca54653148aa95855f5cfae9e46e2f7b0ad8bab",
        "schemas/datareport/components/datasource.schema.json": "eca56982997a95080bded522ce24c7326538318d04b2822d10c0042a25d8aa6a",
        "schemas/datareport/components/field-settings.schema.json": "18d68efffd3eef61b79a2ee9e959118c7585adb4714f98a9341e241dff56fe4f",
        "schemas/datareport/components/data-output.schema.json": "88eceff9ecd79add94d0804aab25fc93bb25ceadb2959c043d763ff1dbc257c2",
        "schemas/datareport/components/sequence-flow.schema.json": "da2ba52bab4d523da8ff6f66780ffd5f78b7bead476502a8d6f407a424550a12",
        "schemas/data-filter/schema.json": "9129392d238b0e87fe47b2cafdb409e927b694ec4584d07584dfca7538517d50",
        "samples/datareport/components/field-settings/select-and-calculate.json": "20a95922130cd8da30cd4f8abe29dee92c9468f4cbbb632a1bbd25f23471507e"
    },
    "tools": {
        "appbuilder_component_contract": {
            "name": "mcp__yeeflow_mcp__appbuilder_component_contract",
            "declaration": "Returns the static JSON payload contract required by appbuilder_component_save for a component type. It does not depend on application data, so it is available when the application has no components.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };\n```",
            "declarationHash": "5bf64011cb8f07e4979317824ca22098baa3fe00f085aee99e3a0d22be2aae15"
        },
        "appbuilder_component_list": {
            "name": "mcp__yeeflow_mcp__appbuilder_component_list",
            "declaration": "Lists components in an application for one component type.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "2404f23a112f14d7fa91acc73d487d9fb1b39feeaede65943c2d5534d1ff657d"
        },
        "appbuilder_list_metadata_get": {
            "name": "mcp__yeeflow_mcp__appbuilder_list_metadata_get",
            "declaration": "Reads Builder metadata, complete field definitions and child object summaries; verifies the list belongs to applicationId. ReadOnly describes definition mutability, not the user's effective permission. Does not load child definition bodies.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_metadata_get(args: { applicationId: string; listId: string; }): Promise<CallToolResult<{ Data?: {\n  AppId?: number;\n  Fields?: Array<{ Definition?: { Category?: number; Created?: string; CreatedBy?: string | null; DefaultValue?: string | null; DisplayName?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldID?: string; FieldIndex?: number; FieldName?: string | null; FieldType?: string | null; InternalName?: string | null; IsIndex?: boolean; IsSort?: boolean; IsSystem?: boolean; IsUnique?: boolean; ListID?: string; Modified?: string; ModifiedBy?: string | null; Rules?: string | null; Status?: number; Type?: string | null; } | null; ReadOnly?: boolean; }> | null;\n  IsVerRecord?: boolean;\n  LayoutView?: string | null;\n  ListId?: string | null;\n  ListSetId?: string | null;\n  ObjectIndex?: { Items?: Array<{ IsDefault?: boolean; Kind?: \"View\" | \"Form\" | \"Notification\" | \"WorkflowBundle\" | \"PublicForm\"; MappingID?: string | null; ObjectID?: string; Title?: string | null; Type?: number; Url?: string | null; WorkflowID?: string | null; WorkflowKey?: string | null; }> | null; } | null;\n  // Definition mutability, matching Builder HostService; not a substitute for user permission checks.\n  ReadOnly?: boolean;\n  Title?: string | null;\n  Type?: number;\n  TypeName?: string | null;\n} | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe"
        },
        "appbuilder_component_get": {
            "name": "mcp__yeeflow_mcp__appbuilder_component_get",
            "declaration": "Gets the complete definition of one App Builder component. The response data is a JSON object.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "cfa5fb3a3c5e6239ca8188d6f7b050082e9a4ff7d6c02c8e84dc9f99fd2e61e6"
        },
        "appbuilder_component_save": {
            "name": "mcp__yeeflow_mcp__appbuilder_component_save",
            "declaration": "Creates or saves an App Builder component. detail must be a JSON object. For creation, first call appbuilder_component_contract to obtain the type contract; it is available even when no component exists. For updates, first call appbuilder_component_get and preserve fields not being changed. When deleteMissing is true, existing data missing from the submitted component is deleted; the default is false.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: \"ApprovalForm\" | \"ScheduleForm\" | \"Dashboard\" | \"DataList\" | \"Document\" | \"DataReport\" | \"FormNewReport\" | \"Knowledge\" | \"AIAgent\" | \"Copilot\" | \"CustomService\";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
            "declarationHash": "59c84c2f73195266bc71b9a458ec762050b3d7a85571ebd980c217fe04f3dc1a"
        }
    },
    "nativeContractHash": "18be143cf252de2dc70190fb67881349f4ebb835755c5c28fd0d02d36e0853b8",
    "saveSemantics": {
        "safeUnpublishedParent": false,
        "formalIdentityReceipt": false,
        "refreshObserved": false,
        "domainToNativeMapping": false,
        "layoutContent": false
    }
};
export default pins;
