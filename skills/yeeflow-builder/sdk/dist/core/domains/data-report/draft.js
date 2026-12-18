import { canonicalJson, deepFreeze, requireValue, } from "../../../contracts/values.js";
import { prepareDataReportParentDomain, validateOutputColumns, } from "./parent.js";
import { validateDataReportResources, validateDataReport, prepareDataReportUpdate, } from "./data-report.js";
export function validateDataReportDraftResources(resources) {
    validateDataReportResources(resources);
    return [...resources];
}
export function prepareDataReportDraftDomain(construction, resources) {
    const original = validateDataReportDraftResources(resources);
    const input = construction.input;
    const base = input.kind === "DataReportParentCreate"
        ? prepareDataReportParentDomain(input, original)
        : prepareDataReportUpdate({
            target: input.target,
            source: input.source,
            baseline: {
                definition: input.baseline.definition,
                sourceSchemaHash: input.baseline.sourceSchemaHash,
                proof: "OfflineFixture",
            },
            edits: [{ kind: "Name", value: input.name }],
            resources: original,
        });
    const p = structuredClone(base);
    const readDefaults = input.kind === "DataReportParentRename" ? Object.fromEntries(p.matrix.map(row => {
        const field = p.source.fields.find(field => field.FieldID === row.sourceFieldId);
        return [row.targetFieldId, JSON.parse(field.Rules)];
    })) : undefined;
    validateOutputColumns(p.definition, undefined, readDefaults);
    requireValue((construction.kind === "DataReportDraftCreate" &&
        construction.input.kind === "DataReportParentCreate") ||
        (construction.kind === "DataReportDraftRename" &&
            construction.input.kind === "DataReportParentRename"), "DataReportDraftConstructionInvalid", "construction");
    if (construction.kind === "DataReportDraftCreate") {
        for (const v of p.definition.views) {
            v.IsItemPerm = false;
            v.Read = [];
        }
        p.diff = [{ path: "/DataReport", after: p.definition }];
    }
    requireValue(p.definition.listInfo.IsItemPerm === true &&
        p.definition.views.every((v) => v.IsItemPerm === false && canonicalJson(v.Read) === "[]"), "DataReportDraftPermissionMismatch", "permissions");
    validateDataReport(p.definition, p.target, p.source, original, p.definition);
    return deepFreeze(p);
}
