import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
export class NativeControlRecordSortIssue {
    Code;
    Message;
    constructor(Code, Message) {
        this.Code = Code;
        this.Message = Message;
    }
}
export const nativeControlRecordSortIssueJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.ControlRecordSortIssue', constructorParameters: true,
    members: [{ name: 'Code', type: { kind: 'string' } }, { name: 'Message', type: { kind: 'string' } }],
};
/** Entire original ControlRecordSortValidation pure members. Context recovery has one Runtime owner. */
export class NativeControlRecordSortValidationCore {
    JsonDomHashContext;
    static SystemSortFields = ['ListDataID'];
    constructor(JsonDomHashContext) {
        this.JsonDomHashContext = JsonDomHashContext;
    }
    ReadIntent(value) {
        if (value.valueKind !== 'Object')
            return null;
        const parsed = Node.parse(value.getRawText(), undefined, {}, this.JsonDomHashContext);
        let intent = parsed instanceof Obj ? parsed : null;
        if (intent === null || intent.containsKey('controlType'))
            return intent;
        const instructions = intent.get('Instructions');
        if (!(instructions instanceof Val))
            return intent;
        const text = instructions.tryGetValue(nativeJsonDomTypes.string);
        if (!text.success)
            return intent;
        try {
            const structured = Node.parse(text.value, undefined, {}, this.JsonDomHashContext);
            intent = structured instanceof Obj ? structured : intent;
            return intent;
        }
        catch (error) {
            if (!(error instanceof NativeJsonParseError))
                throw error;
            return intent;
        }
    }
    Check(sort, boundListId, intent, hostFields = null, allowEmpty = false) {
        if (n(sort).count === 0 && !allowEmpty)
            return new NativeControlRecordSortIssue('control_sort_invalid', 'Data sort must be a non-empty array; use null to remove it.');
        if (boundListId === null || isBuilderWhitespace(boundListId))
            return new NativeControlRecordSortIssue('control_sort_source_required', 'Bind a confirmed data source before configuring record sorting.');
        const dataSource = intent?.get('dataSource'), dataContext = dataSource instanceof Obj ? null : intent?.get('dataContext');
        const source = dataSource instanceof Obj ? dataSource : dataContext instanceof Obj ? dataContext : null;
        const trustedListId = source?.get('ListID')?.toString() ?? null;
        if (trustedListId !== null && trustedListId !== boundListId)
            return new NativeControlRecordSortIssue('control_sort_source_mismatch', 'The bound ListID differs from the trusted control intent.');
        const fields = new Set(NativeControlRecordSortValidationCore.SystemSortFields);
        if (hostFields !== null) {
            for (const field of hostFields)
                fields.add(field);
        }
        else if (trustedListId === boundListId) {
            const fieldsNode = intent?.get('fields'), sourceFields = fieldsNode instanceof Arr ? null : source?.get('fields');
            const trustedFields = fieldsNode instanceof Arr ? fieldsNode : sourceFields instanceof Arr ? sourceFields : null;
            for (const field of trustedFields ?? []) {
                if (!(field instanceof Obj))
                    continue;
                const name = (field.get('fieldName') ?? field.get('FieldName') ?? field.get('id'))?.toString() ?? null;
                if (name !== null && !isBuilderWhitespace(name))
                    fields.add(name);
            }
        }
        const seen = new Set();
        for (const node of sort) {
            if (!(node instanceof Obj))
                return new NativeControlRecordSortIssue('control_sort_invalid', 'Each sort entry requires a non-empty SortName and boolean SortByDesc.');
            const nameValue = node.get('SortName');
            if (!(nameValue instanceof Val))
                return new NativeControlRecordSortIssue('control_sort_invalid', 'Each sort entry requires a non-empty SortName and boolean SortByDesc.');
            const result = nameValue.tryGetValue(nativeJsonDomTypes.string), name = result.value;
            if (!result.success || name === null || isBuilderWhitespace(name))
                return new NativeControlRecordSortIssue('control_sort_invalid', 'Each sort entry requires a non-empty SortName and boolean SortByDesc.');
            const direction = node.get('SortByDesc');
            if (!(direction instanceof Val) || !direction.tryGetValue(nativeJsonDomTypes.boolean).success)
                return new NativeControlRecordSortIssue('control_sort_invalid', 'Each sort entry requires a non-empty SortName and boolean SortByDesc.');
            if (seen.has(name))
                return new NativeControlRecordSortIssue('control_sort_duplicate_field', `Sort field '${name}' is repeated.`);
            seen.add(name);
            if (!fields.has(name)) {
                const available = [...fields].sort((a, b) => a === null ? b === null ? 0 : -1 : b === null ? 1 : a < b ? -1 : a > b ? 1 : 0).slice(0, 10).join(', ');
                return new NativeControlRecordSortIssue('control_sort_field_untrusted', `Sort field '${name}' is not an exact trusted FieldName of ListID '${boundListId}'. Available: ${available}.`);
            }
        }
        return null;
    }
}
