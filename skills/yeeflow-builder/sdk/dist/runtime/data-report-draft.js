import { registeredTool } from '../contracts/tool-names.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text, } from "../contracts/values.js";
import { prepareDataReportDraftDomain, checkedDataReportExecutionInput, } from "../core/index.js";
import { inspectDataReportDraftBaseline, decodeDataReportCarrier, parseMcpBody, } from "../adapters/index.js";
import { projectDataReportParent, dataReportDraftBaselineDefinition, bindDataReportNativeBaseline, } from "./data-report-codec.js";
import { contentHash } from "./content-hash.js";
import { normalizedScopes, scopeAllows } from "../resources/index.js";
import sourcePins from "../contracts/native-data-report.generated.js";
import contract from "../contracts/data-report-native-schema.generated.js";
import { assertResourceReleaseIdentity } from "../contracts/fixed-resources.js";
import { dataReportResources } from "./data-report-resources.js";
const json = (v) => {
    assertJson(v);
    return v;
};
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
export const DATA_REPORT_DRAFT_BINDING = "codex-native-data-report-t23-draft-v1";
export const dataReportDraftContractHash = contentHash({ binding: DATA_REPORT_DRAFT_BINDING, schema: sourcePins.nativeContractHash, listStatus: 1, refresh: false });
export function isNativeDataReportDraftInput(value) {
    return (value?.objectKind === "DataReport" &&
        "definition" in value &&
        value.definition?.kind ===
            "NativeDataReportDraftCandidate");
}
export async function dataReportDraftResources(catalog, allowedScopes, signal) {
    return dataReportResources(catalog, allowedScopes, signal);
}
export function prepareDataReportDraft(construction, resources) {
    assertJson(construction);
    exact(construction, construction.kind === "DataReportDraftCreate"
        ? ["kind", "input", "allocation", "components"]
        : ["kind", "input", "baselineRead", "confirmedCreate"], [], "construction");
    requireValue(construction.kind === "DataReportDraftCreate" ||
        construction.kind === "DataReportDraftRename", "DataReportDraftConstructionInvalid", "kind");
    requireValue(construction.input.kind ===
        (construction.kind === "DataReportDraftCreate"
            ? "DataReportParentCreate"
            : "DataReportParentRename"), "DataReportDraftConstructionInvalid", "input");
    const domain = prepareDataReportDraftDomain(construction, resources);
    requireValue(domain.source.proof === "McpListMetadata", "DataReportDraftRealSourceRequired", "source");
    let detail;
    if (construction.kind === "DataReportDraftCreate") {
        const p = construction.input.input, a = construction.allocation;
        exact(a, ["registeredToolName", "rawResponse", "responseHash"], [], "allocation");
        const raw = a.rawResponse, b = object(raw.structuredContent, "allocation");
        const ids = [
            p.target.reportId,
            ...p.fieldIds,
            p.viewId,
            ...p.nodeIds.map((id) => id.replace(/^s_/, "")),
            ...p.flowIds.map((id) => id.replace(/^s_/, "")),
            ...p.selections.map((s) => s.componentFieldId.replace(/^f_/, "")),
            ...p.selections
                .filter((s) => s.kind === "IdentityExpression")
                .map((s) => s.outputFieldId.replace(/^f_/, "")),
        ];
        requireValue(a.registeredToolName === registeredTool('utils_generate_ids') &&
            raw.isError !== true &&
            a.responseHash === contentHash(a.rawResponse) &&
            same(b.result, ids) &&
            same(parseMcpBody({ content: raw.content ?? [] }), ids) &&
            new Set(ids).size === ids.length, "DataReportDraftAllocationMismatch", "allocation");
        for (const id of ids) {
            int64(id);
            requireValue(id.length >= 16 &&
                id !== domain.target.applicationId &&
                id !== domain.source.listId, "DataReportDraftAllocationMismatch", "ids");
        }
        const c = construction.components;
        exact(c, ["applicationId", "componentType", "rawResponse"], [], "components");
        const body = object(parseMcpBody(c.rawResponse), "components");
        requireValue(c.applicationId === p.target.applicationId &&
            c.componentType === "DataReport" &&
            c.rawResponse.isError !== true &&
            body.Status === 0 &&
            Array.isArray(body.Data), "DataReportDraftComponentsMismatch", "components");
        for (const raw of body.Data) {
            const entry = object(raw, "entry");
            requireValue(entry.ID !== p.target.reportId &&
                String(entry.Name).trim().toLowerCase() !==
                    p.name.trim().toLowerCase(), "DataReportDraftAlreadyExists", "components");
        }
        detail = projectDataReportParent(domain);
    }
    else {
        const raw = construction.baselineRead, b = object(parseMcpBody(raw), "baselineRead");
        requireValue(raw.isError !== true &&
            b.Status === 0 &&
            same(b.Data, construction.input.baseline.carrier), "DataReportDraftBaselineReadMismatch", "baseline");
        const normalized = inspectDataReportDraftBaseline(construction.input.baseline.carrier, contract.Schema);
        bindDataReportNativeBaseline(construction.input.baseline.definition, normalized, contract.Schema, true);
        detail = structuredClone(construction.input.baseline.carrier);
        detail.Model.Name = construction.input.name;
        detail.List.Title = construction.input.name;
        requireValue(!same(detail, construction.input.baseline.carrier), "DataReportDraftRenameUnchanged", "Name");
        detail.List.IsItemPerm = domain.definition.listInfo.IsItemPerm;
    }
    const validated = construction.kind === "DataReportDraftCreate"
        ? decodeDataReportCarrier(detail, contract.Schema)
        : inspectDataReportDraftBaseline(detail, contract.Schema);
    requireValue(validated.Model.Status === 1 &&
        validated.List.Status === 1 &&
        validated.Model.Ver === 1 &&
        (construction.kind !== "DataReportDraftCreate" ||
            validated.Model.Settings === "{}") &&
        detail.List.IsItemPerm === true, "DataReportDraftDefaultsMismatch", "parent");
    const request = {
        applicationId: domain.target.applicationId,
        componentType: "DataReport",
        deleteMissing: false,
        detail,
    };
    return deepFreeze({
        kind: "NativeDataReportDraftCandidate",
        operation: domain.operation,
        target: domain.target,
        construction: structuredClone(construction),
        domain,
        request,
        requestHash: contentHash(request),
        wireOmissions: [
            ...domain.definition.fields.map((_, i) => "/fields/" + i + "/IsFilter"),
            ...domain.definition.views.map((_, i) => "/views/" + i + "/Read"),
        ],
        saveContractHash: dataReportDraftContractHash,
        saveSemantics: "CompletedDataReportSaveAndPreservedRequest",
        formalIdentity: null,
        nativeSubmit: true,
    });
}
export function dataReportDraftExecutionArguments(value) {
    const input = checkedDataReportExecutionInput(value), pub = input.publication;
    assertResourceReleaseIdentity(input.resourceRelease);
    exact(pub, [
        "kind",
        "formatVersion",
        "environment",
        "endpoint",
        "host",
        "pluginVersion",
        "sdkVersion",
        "protocolVersion",
        "manifestHash",
        "configurationHash",
        "parameters",
    ], [], "publication");
    exact(pub.parameters, ["appId"], [], "parameters");
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    text(pub.pluginVersion, "pluginVersion");
    requireValue(pub.kind === "AppPluginPublication" &&
        pub.formatVersion === "1.0" &&
        isNativeHost(pub.host) &&
        pub.environment === "uat" &&
        pub.endpoint === sourcePins.endpoint &&
        pub.sdkVersion === "0.1.0" &&
        pub.protocolVersion === "1.0" &&
        Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999 &&
        input.target.applicationId === input.target.listSetId &&
        input.target.appId === pub.parameters.appId &&
        input.nativeFactsHash === sourcePins.nativeContractHash, "DataReportDraftPublicationMismatch", "publication/release");
    const scopes = normalizedScopes(input.allowedScopes);
    for (const r of input.resources)
        requireValue(scopeAllows(r.relativePath, scopes), "ResourceScopeDenied", r.relativePath);
    const rebuilt = prepareDataReportDraft(input.definition.construction, input.resources);
    requireValue(same(rebuilt, input.definition), "DataReportDraftCandidateMismatch", "candidate");
    return json(rebuilt.request);
}
export function dataReportDraftSaveResponse(input, requestHash, rawResponse) {
    dataReportDraftExecutionArguments(input);
    const result = {
        status: "Unknown",
        partialReceipts: [],
        error: {
            code: "DataReportDraftSaveNotConfirmed",
            paths: [],
            source: "Transport",
            disposition: "manual",
        },
    };
    try {
        const raw = rawResponse, b = object(parseMcpBody(raw), "response");
        if (typeof b.Status === "number" || typeof b.Status === "string")
            result.actualStatus = b.Status;
        exact(b, ["Status", "Data"], ["Message", "TotalCount"], "response");
        if (raw.isError !== true && b.Status === 0 && b.Data === true) {
            const t = input.target;
            result.status = "Succeeded";
            delete result.error;
            result.receipt = {
                kind: "DataReportSaveAcknowledgement",
                source: "CompletedDataReportSaveAndPreservedRequest",
                applicationId: int64(t.applicationId),
                listSetId: int64(t.listSetId),
                appId: t.appId,
                workspaceId: t.workspaceId,
                reportId: int64(t.reportId),
                listType: 64,
                requestHash: sha256(requestHash),
                responseHash: contentHash(rawResponse),
                saveContractHash: dataReportDraftContractHash,
            };
        }
    }
    catch {
        /* Unknown retains the original attempt; no replay or inferred NoWrite. */
    }
    return deepFreeze({
        result,
        dataReportDraftResponse: {
            kind: "DataReportDraftSaveResponse",
            rawResponse: structuredClone(rawResponse),
            responseHash: contentHash(rawResponse),
        },
    });
}
export function validateDataReportDraftResult(input, requestHash, result) {
    dataReportDraftExecutionArguments(input);
    const r = result.receipt, t = input.target;
    requireValue(result.partialReceipts.length === 0 &&
        (!r || r.kind === "DataReportSaveAcknowledgement"), "DataReportDraftReceiptMismatch", "receipt");
    if (r?.kind === "DataReportSaveAcknowledgement")
        requireValue(r.source === "CompletedDataReportSaveAndPreservedRequest" &&
            r.listType === 64 &&
            r.applicationId === t.applicationId &&
            r.listSetId === t.listSetId &&
            r.appId === t.appId &&
            r.workspaceId === t.workspaceId &&
            r.reportId === t.reportId &&
            r.requestHash === requestHash &&
            r.saveContractHash === dataReportDraftContractHash, "DataReportDraftReceiptMismatch", "receipt");
    requireValue(result.status !== "Succeeded" ||
        (result.actualStatus === 0 &&
            r?.kind === "DataReportSaveAcknowledgement"), "DataReportDraftReceiptRequired", "result");
}
export function validateDataReportDraftResponse(input, requestHash, result, response) {
    requireValue(response, "DataReportDraftResponseRequired", "response");
    exact(response, ["kind", "rawResponse", "responseHash"], [], "response");
    const rebuilt = dataReportDraftSaveResponse(input, requestHash, response.rawResponse);
    requireValue(same(result, rebuilt.result) &&
        same(response, rebuilt.dataReportDraftResponse), "DataReportDraftResponseMismatch", "response");
    validateDataReportDraftResult(input, requestHash, result);
}
export function validateDataReportDraftParent(input, own) {
    if (input.operation === "Create")
        return;
    const c = input.definition.construction;
    requireValue(c.kind === "DataReportDraftRename", "DataReportDraftOwnCreateRequired", "construction");
    const p = c.confirmedCreate;
    exact(p, ["stepKey", "attempt", "requestHash"], [], "confirmedCreate");
    text(p.stepKey, "stepKey");
    sha256(p.requestHash);
    requireValue(own &&
        own.definition.operation === "Create" &&
        own.definition.objectKind === "DataReport" &&
        own.definition.stepKey === p.stepKey &&
        own.attempt === p.attempt &&
        own.requestHash === p.requestHash &&
        same(own.definition.target, input.target) &&
        same(own.confirmedIds, [input.target.reportId]), "DataReportDraftOwnCreateRequired", "parent");
    const prior = own.sourceSchema;
    requireValue(prior.kind === "NativeDataReportDraftCandidate" &&
        prior.saveContractHash === dataReportDraftContractHash, "DataReportDraftOwnBaselineMismatch", "prior");
    // Full retained domain plus supported wire attributes, opaque strings and native extensions are preserved by the name-only encoder.
    requireValue(same(c.input.baseline.definition, dataReportDraftBaselineDefinition(prior.domain, c.input.baseline.carrier, contract.Schema)), "DataReportDraftOwnBaselineMismatch", "domain");
}
