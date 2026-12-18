// T15 finite native Codec facts. Checked by check:bundle-inputs.
const facts = {
    "formatVersion": "T15-NativeCodec-1.0",
    "capturedAt": "2026-11-09",
    "scope": "Finite Type1 local SaveOnly preflight; no native submission or saved identity",
    "marker": "::brotli::",
    "readFormats": [
        "Base64Utf8Json",
        "MarkedBrotli"
    ],
    "writeFormat": "Base64(marker+Brotli UTF-8 JSON)",
    "rootTemplate": {
        "flowPage": [],
        "iconURL": "",
        "lineType": "rounded",
        "graphposition": {
            "x": 889.5,
            "y": 278.5,
            "width": 473,
            "height": 61
        },
        "graphzoom": 1
    },
    "descriptionProjection": "Native Mapping omits the unsupported Description member; domain-derived Description and Workflow.Description remain. Persistence not proven.",
    "publicationRule": {
        "source": "Human clarification in current T15 chat",
        "unpublishedCannotExecute": true,
        "saveOnlyCommand": {
            "Status": 0,
            "Deployed": false
        },
        "commandAcceptedByServer": false
    },
    "humanCompressionSource": {
        "userMessage": "01a1be03-9e79-75a1-80de-c535dd74698c",
        "sourceKind": "HumanMessageWithExternalWindowsReferences",
        "windowsSourcesReadLocally": false,
        "lengthEqualityFallbackBugReproduced": false
    },
    "references": [
        {
            "key": "test2task",
            "responsePath": ".ai-builder/test-runs/shared-builder/t15/service-facts-20261109/reference-test2task.response.local.json",
            "responseSha256": "2679572b4868a1509f6352328f149641888204578165d1c4282cdf0421c5bf27",
            "decodedRootKeys": [
                "childshapes",
                "pageurls",
                "variables",
                "flowPage",
                "ProcModelListID",
                "ProcModelAppID",
                "ProcModelListSetID",
                "AppListSetID",
                "iconURL",
                "listInfo",
                "listFields",
                "lineType",
                "graphposition",
                "graphzoom"
            ],
            "mappingKeys": [
                "ID",
                "ListID",
                "Method",
                "Setting",
                "Title",
                "DefKey",
                "FieldName"
            ],
            "readEncoding": "Base64Utf8Json",
            "nativeType": 1,
            "nodeTypes": [
                "StartNoneEvent",
                "SequenceFlow",
                "MultiAssignmentTask"
            ]
        },
        {
            "key": "tdtc",
            "responsePath": ".ai-builder/test-runs/shared-builder/t15/service-facts-20261109/reference-tdtc.response.local.json",
            "responseSha256": "e23f2297d839bb42ef3d5f6d344ea46c2c2c8e8c60fe71de50757fecfa7dc285",
            "decodedRootKeys": [
                "childshapes",
                "pageurls",
                "variables",
                "flowPage",
                "ProcModelListID",
                "ProcModelAppID",
                "ProcModelListSetID",
                "AppListSetID",
                "iconURL",
                "defkey",
                "listInfo",
                "listFields",
                "listCraft",
                "lineType",
                "graphposition",
                "graphzoom"
            ],
            "mappingKeys": [
                "ID",
                "ListID",
                "Method",
                "Setting",
                "Title",
                "DefKey",
                "FieldName"
            ],
            "readEncoding": "Base64Utf8Json",
            "nativeType": 1,
            "nodeTypes": [
                "StartNoneEvent",
                "SequenceFlow",
                "MultiAssignmentTask"
            ]
        }
    ],
    "originalPinsSha256": "8f51960a576b741eb96d732f85c1a06fafd708d3fc0df21d5467923acc8a36d3",
    "T20Input": {
        "commit": "c905120636c83e7c4609b5006cc24467447b710d",
        "path": "docs/plugins/shared-builder/task-results/T20-follow-up-inputs.native-codec-20261109.md",
        "sha256": "7711b362bdc2b83511506395141b91cf6efa9ef7759fb0def565a07a67a23e33"
    },
    "unknownCase": {
        "status": "Unknown",
        "applicationId": "2115949048789471233",
        "listId": "2115956900214738944",
        "key": "t15-uat-list-workflow-20261106",
        "mappingId": "2119610506003079168",
        "workflowId": "2119610506003079169",
        "definitionResourceId": "2119610506003079170",
        "triggerIds": [
            "2119610506003079171",
            "2119610506003079172"
        ],
        "requestPath": ".ai-builder/test-runs/shared-builder/t15/native-mcp-20261109/create-request.local.json",
        "requestFileSha256": "36d56f8195f0fbd56152082c0f6f3d60c6f87ff51b9db0d6834287fc29c73b67",
        "responseSha256": "9af0be68f6b201bd5c451216be91f60e573e3f73d6ab197a1f715fbc59ed1d43",
        "nativeSaveCalls": 1,
        "updateCalls": 0,
        "formalIdentity": null,
        "automaticReplay": false
    },
    "systemFieldSentinels": [
        {
            "FieldID": "-1",
            "FieldName": "ListDataID",
            "FieldType": "Bigint",
            "FieldIndex": 0,
            "ListID": "0",
            "Status": 2,
            "Category": 0,
            "DisplayName": "Id",
            "InternalName": "ListDataID",
            "Type": "input",
            "Rules": {
                "displayLabel": true,
                "readonly": true
            },
            "IsSort": true,
            "IsIndex": false,
            "IsSystem": true,
            "IsUnique": false,
            "Created": "2026-10-30T00:02:47.0000000+00:00",
            "Modified": "0001-01-01T00:00:00.0000000+00:00"
        },
        {
            "FieldID": "-2",
            "FieldName": "CreatedBy",
            "FieldType": "Bigint",
            "FieldIndex": 0,
            "ListID": "0",
            "Status": 2,
            "Category": 0,
            "DisplayName": "Created By",
            "InternalName": "CreatedBy",
            "Type": "identity-picker",
            "Rules": {
                "displayLabel": true,
                "readonly": true
            },
            "IsSort": true,
            "IsIndex": false,
            "IsSystem": true,
            "IsUnique": false,
            "Created": "2026-10-30T00:02:47.0000000+00:00",
            "Modified": "0001-01-01T00:00:00.0000000+00:00"
        },
        {
            "FieldID": "-3",
            "FieldName": "ModifiedBy",
            "FieldType": "Bigint",
            "FieldIndex": 0,
            "ListID": "0",
            "Status": 2,
            "Category": 0,
            "DisplayName": "Modified By",
            "InternalName": "ModifiedBy",
            "Type": "identity-picker",
            "Rules": {
                "displayLabel": true,
                "readonly": true
            },
            "IsSort": true,
            "IsIndex": false,
            "IsSystem": true,
            "IsUnique": false,
            "Created": "2026-10-30T00:02:47.0000000+00:00",
            "Modified": "0001-01-01T00:00:00.0000000+00:00"
        },
        {
            "FieldID": "-4",
            "FieldName": "Created",
            "FieldType": "Datetime",
            "FieldIndex": 0,
            "ListID": "0",
            "Status": 2,
            "Category": 0,
            "DisplayName": "Created Time",
            "InternalName": "Created",
            "Type": "datepicker",
            "Rules": {
                "displayLabel": true,
                "readonly": true,
                "showtime": true,
                "dateformat": "0"
            },
            "IsSort": true,
            "IsIndex": false,
            "IsSystem": true,
            "IsUnique": false,
            "Created": "2026-10-30T00:02:47.0000000+00:00",
            "Modified": "0001-01-01T00:00:00.0000000+00:00"
        },
        {
            "FieldID": "-5",
            "FieldName": "Modified",
            "FieldType": "Datetime",
            "FieldIndex": 0,
            "ListID": "0",
            "Status": 2,
            "Category": 0,
            "DisplayName": "Modified Time",
            "InternalName": "Modified",
            "Type": "datepicker",
            "Rules": {
                "displayLabel": true,
                "readonly": true,
                "showtime": true,
                "dateformat": "0"
            },
            "IsSort": true,
            "IsIndex": false,
            "IsSystem": true,
            "IsUnique": false,
            "Created": "2026-10-30T00:02:47.0000000+00:00",
            "Modified": "0001-01-01T00:00:00.0000000+00:00"
        }
    ]
};
export default facts;
