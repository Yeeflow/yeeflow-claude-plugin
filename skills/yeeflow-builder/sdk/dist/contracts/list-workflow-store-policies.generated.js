// Original UTF-8 T15 policies retained with each Catalog snapshot. Checked by check:bundle-inputs.
const policies = [
    {
        "relativePath": "defaults/datalist/workflow-bundle/submission.json",
        "sourcePath": "docs/plugins/shared-builder/List-workflow-native-submit.uat.20261109.json",
        "content": "{\n  \"formatVersion\": \"T15-NativeSubmit-1.0\",\n  \"capturedAt\": \"2026-11-09\",\n  \"prohibitedResourceRootKeys\": [\n    \"listInfo\",\n    \"listFields\"\n  ],\n  \"source\": {\n    \"kind\": \"DirectUserClarification\",\n    \"questionRef\": \"call_hiv7iulgmwLv2iI94FvZYANb\",\n    \"statement\": \"listInfo, listFields不应该在提交的请求里.\"\n  },\n  \"readContext\": \"Validate and retain in local hostReads; omit from native submission definition\",\n  \"updateProjection\": \"Preserve original baseline; strip only these read-context keys and recompress when present; otherwise preserve original DefResource bytes\",\n  \"originalSaveOutcome\": \"Unknown; clarification alone does not confirm NoWrite\"\n}\n",
        "contentHash": "399f7007c7cb0f271f87d872187a4a82b4fcdc45faf837964e97cd113fdfbe83",
        "kind": "Default"
    },
    {
        "relativePath": "defaults/datalist/workflow-bundle/layout.json",
        "sourcePath": "docs/plugins/shared-builder/List-workflow-layout.uat.20261109.json",
        "content": "{\n  \"formatVersion\": \"T15-LayoutRepair-1.0\",\n  \"capturedAt\": \"2026-11-09\",\n  \"source\": \"Direct user manual-save attachment; retained in start-layout comparison\",\n  \"knownBroken\": {\n    \"start\": {\"x\": 0, \"y\": 0},\n    \"end\": {\"x\": 0, \"y\": 0},\n    \"graphposition\": {\"x\": 889.5, \"y\": 278.5, \"width\": 473, \"height\": 61}\n  },\n  \"repair\": {\n    \"start\": {\"x\": 200, \"y\": 200},\n    \"end\": {\"x\": 465, \"y\": 200},\n    \"graphposition\": {\"x\": 200, \"y\": 200, \"width\": 475, \"height\": 60}\n  },\n  \"changedDecodedPaths\": [\"/childshapes/0/position\", \"/childshapes/1/position\", \"/graphposition\"],\n  \"eventDiameter\": 60,\n  \"command\": \"SaveOnly\",\n  \"runtimeProven\": false\n}\n",
        "contentHash": "e8034560f920128f886e8caddf44622cfed7813de65226dad86eb66e60125147",
        "kind": "Default"
    },
    {
        "relativePath": "defaults/datalist/workflow-bundle/deployment-sentinel.json",
        "sourcePath": "docs/plugins/shared-builder/List-workflow-deployment-sentinel.uat.20261109.json",
        "content": "{\n  \"formatVersion\": \"T15-RetainedDeploymentSentinel-1.0\",\n  \"scope\": \"Local compatibility for an unchanged undeployed read baseline; native write acceptance unproven\",\n  \"writeSchema\": {\n    \"tool\": \"appbuilder_list_contract\",\n    \"target\": \"WorkflowBundle\",\n    \"mode\": \"Update\",\n    \"responsePath\": \".ai-builder/test-runs/shared-builder/t15/start-layout-20261109/layout-update-contract.response.safe.json\",\n    \"sha256\": \"98e5f0c8fd19bd2c61b680c9926b7dbaf469efba07f0cba7f28760eb32789a60\",\n    \"pointer\": \"/InputSchema/properties/input/properties/Definition/properties/WorkflowBundle/properties/Workflow/properties/DeployedDefID\",\n    \"definition\": {\n      \"type\": \"string\",\n      \"format\": \"int64\"\n    },\n    \"minimumDeclared\": false,\n    \"originalSchemaPreserved\": true\n  },\n  \"actualReadBaseline\": {\n    \"tool\": \"appbuilder_list_object_get\",\n    \"responsePath\": \".ai-builder/test-runs/shared-builder/t15/start-layout-20261109/layout-update-baseline.response.safe.json\",\n    \"sha256\": \"5fa3c946f2faf21edddd9aab29112ada29120a059895e3d336268073efac05ca\",\n    \"pointer\": \"/Data/WorkflowBundle/Workflow\",\n    \"DeployedDefID\": \"0\",\n    \"Deployed\": false,\n    \"AppID\": 41,\n    \"ListID\": \"2115956900214738944\",\n    \"ProcModelID\": \"2119610506003079169\",\n    \"MappingID\": \"2119610506003079168\"\n  },\n  \"compatibilityPolicy\": {\n    \"sourcePath\": \"docs/plugins/shared-builder/Schema-validation-compatibility.md\",\n    \"sha256\": \"e34198463a0911582851625a8a5afccf05e13d861becb593379b093564b9a2e7\",\n    \"basis\": \"Preserve trusted unchanged baseline; use the unchanged actual schema, type/enum/required/unknown member checks. No global ID relaxation.\",\n    \"allowedOnly\": \"WorkflowBundle Update, request and complete same-target baseline both Deployed=false/DeployedDefID=\\\"0\\\"\",\n    \"forbidden\": [\n      \"Missing baseline\",\n      \"Positive deployed definition changed to zero\",\n      \"Published baseline changed to undeployed zero\",\n      \"Create\",\n      \"Other zero IDs\",\n      \"Cross-owner baseline\"\n    ]\n  },\n  \"productLongSourceRead\": false,\n  \"nativeWriteWithRetainedZeroPerformed\": false,\n  \"formalStoreReceiptProven\": false\n}\n",
        "contentHash": "0e3cce8ad892d3ac7dedc1609b626ca2ae63f65d86f0fcc899a9168ca22cf632",
        "kind": "Default"
    }
];
export default policies;
