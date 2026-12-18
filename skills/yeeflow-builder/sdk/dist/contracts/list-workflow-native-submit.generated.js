// T15 native submission policy from direct user clarification. Checked by check:bundle-inputs.
const policy = {
    "formatVersion": "T15-NativeSubmit-1.0",
    "capturedAt": "2026-11-09",
    "prohibitedResourceRootKeys": [
        "listInfo",
        "listFields"
    ],
    "source": {
        "kind": "DirectUserClarification",
        "questionRef": "call_hiv7iulgmwLv2iI94FvZYANb",
        "statement": "listInfo, listFields不应该在提交的请求里."
    },
    "readContext": "Validate and retain in local hostReads; omit from native submission definition",
    "updateProjection": "Preserve original baseline; strip only these read-context keys and recompress when present; otherwise preserve original DefResource bytes",
    "originalSaveOutcome": "Unknown; clarification alone does not confirm NoWrite"
};
export default policy;
