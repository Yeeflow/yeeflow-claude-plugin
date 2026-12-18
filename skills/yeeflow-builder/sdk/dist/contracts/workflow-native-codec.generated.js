// Narrow T20 native facts from the 2026-11-09 direct diagnostic; original pins are unchanged.
export default {
    "formatVersion": "T20-NativeCodec-1.0",
    "environment": "uat",
    "workflowType": 2,
    "coverage": "One unassociated Type2, Start-MultiAssignment-End, Request/Task input/text pages. Diagnostic identity is not a save Receipt.",
    "marker": "::brotli::",
    "rootTemplate": {
        "flowPage": [],
        "ProcModelListID": null,
        "ProcModelListSetID": null,
        "iconURL": "",
        "lineType": "rounded",
        "graphposition": {
            "x": 100,
            "y": 400,
            "width": 910,
            "height": 60
        },
        "graphzoom": 1,
        "ext": {},
        "workflowType": 2,
        "graphver": 2,
        "properties": {}
    },
    "nullableDefaults": [
        "Category",
        "Ext",
        "Settings"
    ],
    "evidence": [
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/inputs.safe.json",
            "sha256": "eb5dafbf255c1ed5de9f056aeefeed8985139dc2119832cba14afe783749b9ae"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/native.definition.json",
            "sha256": "8c11004b87dac4dd5525ed75d720d43ccfc4571b667a2a84b2a5538c28bd69df"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/save.request.json",
            "sha256": "e757744fff34ae60b25091f8a264408b7e7caf4d8f3637956b766c72d66b54cb"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/save.response.json",
            "sha256": "6d569afc2d1ccc24f58c1a81431c9ce11ff1d135f1e57093836876b4cf174db4"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/saved-component.response.json",
            "sha256": "b631cb1ed03c754164d0a0a2950d35fd06b14a8b9f8fa97dd3c57459fc9041a5"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/published-component.response.json",
            "sha256": "51117d80dc408c95380b424b7df6cc0dad74bd63d90fe5ea8cb094af0b2909a3"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/name-update.request.json",
            "sha256": "1c45b6ea50ad1ba44491dc09472445a0086520a980ea2bea31aaac72b54241c6"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/updated-component.response.json",
            "sha256": "5b4d2c791fc06191a0faa743fc5100c40d04ad9d9bf96dd5ba7ec197f10f377e"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/name-update-no-publish.request.json",
            "sha256": "56358f47cc8d049f81f633892c96cb6a39b66f84110172f0e78c820d1c927a58"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/name-update-no-publish-component.response.json",
            "sha256": "b867d3307df4a16e703d7e4dbe3f4ad7b30169bdc69ccf6f257a2bca635f9c90"
        },
        {
            "path": ".ai-builder/test-runs/shared-builder/t20/live-mcp-20261109/verification.safe.json",
            "sha256": "a7b3e3871f2b58121c2b83681c642fcb43fc4507729d5b03ac3bb7cdc4866e10"
        }
    ],
    "fixture": {
        "path": ".ai-builder/test-runs/shared-builder/t20/native-codec-20261109/native-fixture.safe.json",
        "sha256": "c4dbfe091296804fa9d6e2ab509862465d8107c62111637b51e25fb21212839a"
    }
};
