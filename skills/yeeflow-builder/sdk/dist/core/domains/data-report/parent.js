import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, text } from '../../../contracts/values.js';
import { prepareDataReport, prepareDataReportUpdate, validateDataReport, validateOfflineDataReportCandidate } from './data-report.js';
/** Historical fixture digest retained for callers; creation validates the actual source metadata. */
export const DATA_REPORT_PARENT_SOURCE_SCHEMA_HASH = 'b7d78f260a4fccbe23c3e192ee4a33038337ba49f45ff25104cdc23768520c79';
export function dataReportOutputLayout(fields) {
    return { layout: fields.map((field, index) => ({ DisplayName: field.DisplayName, FieldName: field.FieldName, FieldID: field.FieldID,
            Show: true, Order: index + 1, Type: field.Type, Mobile: 0, Rules: field.Rules })), sort: [], query: [], filter: [] };
}
export function validateOutputColumns(definition, readNumberDefaults, readDefaultsByField) {
    const defaults = definition.views.filter(v => v.IsDefault);
    requireValue(defaults.length === 1 && defaults[0].Type === 0, 'DataReportParentDisplayInvalid', 'views');
    const columns = object(defaults[0].LayoutView, 'LayoutView').layout;
    requireValue(Array.isArray(columns) && columns.length === definition.fields.length, 'DataReportParentDisplayInvalid', 'layout');
    definition.fields.forEach((f, i) => {
        const c = object(columns[i], 'column');
        const defaults = readDefaultsByField?.[f.FieldID] ?? readNumberDefaults;
        requireValue(c.FieldID === f.FieldID && c.FieldName === f.FieldName && c.Type === f.Type && c.DisplayName === f.DisplayName
            && c.Show === true && c.Order === i + 1 && (canonicalJson(c.Rules) === canonicalJson(f.Rules)
            || defaults !== undefined && f.FieldType === 'Decimal' && canonicalJson(c.Rules) === '{}' && canonicalJson(f.Rules) === canonicalJson(defaults)), 'DataReportParentDisplayInvalid', 'layout/' + i);
    });
}
/** Type64 uses shared Type0 column shapes, bound exclusively to its own backing output fields. */
export function prepareDataReportParentDomain(preparation, resources) {
    assertJson(preparation);
    object(preparation, 'construction');
    if (preparation.kind === 'DataReportParentRename') {
        exact(preparation, ['kind', 'target', 'source', 'baseline', 'name'], [], 'construction');
        exact(preparation.baseline, ['definition', 'carrier', 'sourceSchemaHash'], [], 'baseline');
        const p = prepareDataReportUpdate({ target: preparation.target, source: preparation.source,
            baseline: { definition: preparation.baseline.definition, sourceSchemaHash: preparation.baseline.sourceSchemaHash, proof: 'OfflineFixture' },
            edits: [{ kind: 'Name', value: preparation.name }], resources });
        validateOfflineDataReportCandidate(p);
        validateOutputColumns(p.definition);
        return p;
    }
    requireValue(preparation.kind === 'DataReportParentCreate', 'DataReportParentConstructionInvalid', 'kind');
    exact(preparation, ['kind', 'input', 'display'], [], 'construction');
    exact(preparation.display, ['title', 'url'], [], 'display');
    exact(preparation.input, ['target', 'source', 'name', 'description', 'nodeIds', 'flowIds', 'selections', 'fieldIds', 'viewId'], [], 'input');
    text(preparation.display.title, 'display/title');
    requireValue(/^[a-z][a-z0-9-]{0,63}$/.test(text(preparation.display.url, 'display/url')), 'DataReportDisplayUrlInvalid', 'display/url');
    const base = prepareDataReport({ ...preparation.input, resources });
    validateOfflineDataReportCandidate(base);
    const p = structuredClone(base), view = p.definition.views[0];
    view.Title = preparation.display.title;
    view.Ext1 = { Url: preparation.display.url };
    view.LayoutView = dataReportOutputLayout(p.definition.fields);
    // Keep this domain-only field visible; no Type32 omission rule is inferred for native Type64.
    view.Read = {};
    validateDataReport(p.definition, p.target, p.source, resources, p.definition);
    validateOutputColumns(p.definition);
    p.diff = [{ path: '/DataReport', after: p.definition }];
    return deepFreeze(p);
}
export function validateDataReportParentDomain(preparation, domain) {
    assertJson(domain);
    const rebuilt = prepareDataReportParentDomain(preparation, domain.resources);
    requireValue(canonicalJson(rebuilt) === canonicalJson(domain), 'DataReportParentDomainMismatch', 'domain');
}
