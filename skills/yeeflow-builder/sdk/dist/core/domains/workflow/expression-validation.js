import { assertJson, ProtocolError, requireValue } from '../../../contracts/values.js';
import { normalizeWorkflowExpressionMode } from './expression-context.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
/** Native early submit mode checks. The intent is the actual TaskInput/DelegationInput, not generated reference metadata. */
export function evaluateWorkflowExpressionMode(expressionMode, intent) {
    assertJson(intent);
    let mode;
    try {
        mode = normalizeWorkflowExpressionMode(expressionMode);
    }
    catch (error) {
        if (!(error instanceof ProtocolError) || error.code !== 'ExpressionModeInvalid')
            throw error;
        return { issues: [{ code: 'EXPRESSION_MODE_INVALID', path: '$.expressionMode', message: "ExpressionMode must be empty, 'flow', or 'email'. (Parameter 'source')" }] };
    }
    let authoritative;
    if (record(intent) && typeof intent.expressionMode === 'string') {
        try {
            authoritative = normalizeWorkflowExpressionMode(intent.expressionMode);
        }
        catch (error) {
            if (!(error instanceof ProtocolError) || error.code !== 'ExpressionModeInvalid')
                throw error;
            return { issues: [{ code: 'EXPRESSION_INTENT_MODE_INVALID', path: '$.intent.expressionMode', message: "ExpressionMode must be empty, 'flow', or 'email'. (Parameter 'source')" }] };
        }
    }
    return authoritative !== undefined && authoritative !== mode
        ? { issues: [{ code: 'EXPRESSION_MODE_MISMATCH', path: '$.expressionMode', message: `Submitted expressionMode '${mode}' does not match the authoritative intent mode '${authoritative}'.` }] }
        : { mode, issues: [] };
}
/** Catalog-leak stage precedes Schema evaluation and preserves native traversal/issue order. */
export function evaluateWorkflowExpressionMetadata(value) {
    assertJson(value);
    const issues = [];
    const visit = (value, path, nested, param) => {
        if (Array.isArray(value)) {
            value.forEach((value, index) => visit(value, path + '[' + index + ']', false, false));
            return;
        }
        if (!record(value))
            return;
        if (nested && Object.hasOwn(value, 'label'))
            issues.push({ code: 'NESTED_REFERENCE_LABEL_NOT_ALLOWED', path: path + '.label',
                message: 'Nested reference values under param.id must omit label. Keep label only on the outer expression segment and use the catalog nestedReferenceTemplate for the nested value.' });
        for (const [name, child] of Object.entries(value)) {
            const childPath = path + '.' + name;
            if (['derivedProperties', 'derivedPropertySchema', 'nestedReferenceTemplate', 'segmentTemplate'].includes(name))
                issues.push({ code: 'CATALOG_METADATA_NOT_ALLOWED', path: childPath, message: `'${name}' is Expression Catalog metadata and must not be submitted as part of an expression segment.` });
            visit(child, childPath, param && name === 'id' && record(child), name === 'param' && record(child));
        }
    };
    visit(value, '$', false, false);
    return issues;
}
/** Native top-level table width stage runs only after the complete Email Schema accepts the document. */
export function evaluateWorkflowEmailTableStructure(document) {
    assertJson(document);
    const issues = [];
    requireValue(record(document) && Array.isArray(document.content), 'ExpressionStructureRequiresValidSchema', 'document');
    for (const block of document.content) {
        requireValue(record(block), 'ExpressionStructureRequiresValidSchema', 'content');
        if (block.type !== 'table')
            continue;
        requireValue(Array.isArray(block.columns) && Array.isArray(block.rows), 'ExpressionStructureRequiresValidSchema', 'table');
        for (const [index, row] of block.rows.entries()) {
            requireValue(record(row) && Array.isArray(row.cells), 'ExpressionStructureRequiresValidSchema', 'rows');
            if (row.cells.length !== block.columns.length)
                issues.push({ code: 'EMAIL_TABLE_COLUMN_MISMATCH', path: `$.content.table.rows[${index}].cells`,
                    message: `Email table row ${index} has ${row.cells.length} cells but the table defines ${block.columns.length} columns.` });
        }
    }
    return issues;
}
