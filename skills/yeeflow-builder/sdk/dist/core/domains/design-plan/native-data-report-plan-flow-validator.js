import { resolveNativeDataReportMergeOutput } from './native-data-report-merge-output.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, allNativeListSequence as all, concatNativeListSequence as concat, singleNativeListSequence as single } from '../list/native-definition-projection.js';
const labels = { input: ['Data Source', '数据源'], join: ['Merge Data', '合并数据', '连接数据'], append: ['Append Data', '追加数据'],
    group: ['Group By', '分组', '分组汇总'], map: ['Field Settings', '字段设置'], filter: ['Data Filter', '数据筛选', '数据过滤'], distinct: ['Remove Duplicate', '去重', '删除重复项'], output: ['Data Output', '数据输出'] };
function Require(valid, message) { if (!valid)
    throw new NativeChildRuntimeError('ArgumentException', message); }
const count = (values, predicate) => { let result = 0; for (const value of nativeListEnumerable(values))
    if (predicate(value))
        result++; return result; };
/** Entire DataReportPlanFlowValidator Source; Validate uses the actual shared result constructor supplied by its caller. */
export class NativeDataReportPlanFlowValidator {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Validate(flow, refs, markdown, reject) {
        if (flow === null)
            return reject('datareport_plan_flow_required', 'Provide draft.dataReportFlow for plan-time field-flow validation before approval.');
        try {
            this.ValidateFlow(flow, refs);
            this.ValidateTables(flow, markdown);
            return null;
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError && error.exceptionType === 'ArgumentException' || this.Primitives.ExceptionIs(error, 'ArgumentException'))
                return reject('datareport_plan_field_flow_invalid', error instanceof NativeChildRuntimeError ? error.message : this.Primitives.ExceptionMessage(error), { repairInPlanner: true });
            throw error;
        }
    }
    ValidateFlow(flow, refs) {
        const p = this.Primitives, nodes = flow.Components;
        Require(nodes !== null && nodes.length > 0 && nodes.length <= 100, 'The data flow requires 1–100 components.');
        Require(all(nodes, node => node !== null && !isBuilderWhitespace(node.Key ?? '') && !isBuilderWhitespace(node.Name ?? '') && node.Type !== null && Object.hasOwn(labels, node.Type)), 'Every component requires a semantic key, display name and supported type.');
        Require(p.DistinctCountOrdinal(select(nodes, node => n(node).Key)) === n(nodes).length && p.DistinctCountOrdinal(select(nodes, node => n(node).Name)) === n(nodes).length, 'Component keys and names must be unique.');
        const byKey = p.ToOrdinalDictionary(nodes, node => n(node).Key);
        for (const node of n(nodes)) {
            Require(n(node).Inputs !== null && p.DistinctCountOrdinal(node.Inputs) === node.Inputs.length && all(node.Inputs, key => key !== null && p.ContainsKey(byKey, key) && key !== node.Key), `Component '${node.Name ?? ''}' has missing, duplicate or self-referencing inputs.`);
            Require(node.Fields !== null && node.Fields.length > 0 && node.Fields.length <= 250 && all(node.Fields, field => field !== null && !isBuilderWhitespace(field.Key ?? '') && !isBuilderWhitespace(field.Name ?? ''))
                && p.DistinctCountOrdinal(select(node.Fields, field => n(field).Key)) === node.Fields.length, `Component '${node.Name ?? ''}' requires ordered fields with unique semantic keys and nonempty names.`);
            Require(node.Type === 'join' || node.Join === null, `Only Merge Data may carry join settings ('${node.Name ?? ''}').`);
            Require(node.Type === 'distinct' || node.DistinctKeys === null || node.DistinctKeys.length === 0, `Only Remove Duplicate may carry distinctKeys ('${node.Name ?? ''}').`);
            Require(node.Type === 'group' || node.GroupKeys === null || node.GroupKeys.length === 0, `Only Group By may carry groupKeys ('${node.Name ?? ''}').`);
            if (node.Type === 'group') {
                Require(node.GroupKeys !== null && node.GroupKeys.length >= 1 && node.GroupKeys.length <= 5, `Group By '${node.Name ?? ''}' requires 1–5 grouping fields in groupKeys; metric count is not limited by this rule.`);
                Require(p.DistinctCountOrdinal(n(node.GroupKeys)) === n(node.GroupKeys).length && p.SequenceEqualOrdinal(select(p.Take(node.Fields, n(node.GroupKeys).length), field => n(field).Key), node.GroupKeys), `Group By '${node.Name ?? ''}' groupKeys must identify its leading output dimensions in exact order.`);
                Require(n(node.Fields).length > n(node.GroupKeys).length, `Group By '${node.Name ?? ''}' requires at least one metric after its dimensions.`);
            }
            Require(node.Type === 'input' || node.SourceListId === null, `Only Data Source may carry sourceListId ('${node.Name ?? ''}').`);
            const length = n(node.Inputs).length;
            Require(node.Type === 'input' ? length === 0 : node.Type === 'join' ? length === 2 : node.Type === 'append' ? length >= 2 : length === 1, `Component '${node.Name ?? ''}' has an invalid direct-input count.`);
        }
        Require(count(nodes, node => n(node).Type === 'output') === 1, 'The plan requires exactly one Data Output.');
        const sources = [...where(nodes, node => n(node).Type === 'input')];
        Require(sources.length > 0 && all(sources, node => !isBuilderWhitespace(n(node).SourceListId ?? ''))
            && p.SetEquals(p.ToOrdinalStringSet(select(sources, node => n(node).SourceListId)), select(refs, reference => n(reference).Id)), 'Data Sources must match the authoritative source List references.');
        Require(!any(nodes, node => any(n(node).Inputs, key => n(p.Get(byKey, key)).Type === 'output')), 'Data Output must be terminal.');
        const producers = p.NewOrdinalStringSet();
        for (const node of where(nodes, node => n(node).Type === 'input' || n(node).Type === 'append' || n(node).Type === 'group'))
            for (const field of n(n(node).Fields))
                Require(p.Add(producers, n(field).Key), `Field key '${n(field).Key ?? ''}' is reused by different producers.`);
        const visiting = p.NewOrdinalStringSet(), resolved = p.NewOrdinalDictionary();
        const resolve = (node) => {
            const cached = p.TryGetValue(resolved, n(node).Key);
            if (cached.Found)
                return cached.Value;
            Require(p.Add(visiting, node.Key), 'The plan data flow contains a cycle.');
            const inputs = [...select(node.Inputs, key => resolve(p.Get(byKey, key)))];
            if (any(node.Inputs, key => n(p.Get(byKey, key)).Type === 'input')) {
                Require(node.Type !== 'filter' && node.Type !== 'output', 'Data Source cannot connect directly to Data Filter or Data Output.');
                if (node.Type === 'map')
                    Require(any(node.Fields, field => all(inputs[0], input => n(input).Key !== n(field).Key)), 'Field Settings directly after Data Source must add a required calculated column.');
            }
            let actual = node.Fields;
            if (node.Type === 'join') {
                const join = node.Join;
                Require(join !== null && ['left', 'inner', 'right', 'full'].includes(join.Kind ?? '') && join.Keys !== null && join.Keys.length > 0, `Merge '${node.Name ?? ''}' requires its join kind and mapped field pairs.`);
                Require(all(n(join).Keys, pair => pair !== null && any(inputs[0], field => n(field).Key === pair.Left) && any(inputs[1], field => n(field).Key === pair.Right)), `Merge '${node.Name ?? ''}' references an unavailable mapped field.`);
                actual = resolveNativeDataReportMergeOutput(inputs[0], inputs[1], n(join).Kind, n(join).MergeFields, p.ToOrdinalStringSet(select(n(join).Keys, pair => n(pair).Right)), field => n(field).Key, field => n(field).Name, (field, name) => p.WithRecord(n(field), () => ({ Name: name })), p);
            }
            else if (node.Type === 'filter' || node.Type === 'output')
                actual = inputs[0];
            else if (node.Type === 'distinct') {
                const keys = node.DistinctKeys;
                Require(keys !== null && keys.length > 0 && p.DistinctCountOrdinal(keys) === keys.length && all(keys, key => any(inputs[0], field => n(field).Key === key)), `Remove Duplicate '${node.Name ?? ''}' requires valid ordered key fields.`);
                actual = [...concat(select(keys, key => single(inputs[0], field => n(field).Key === key)), where(inputs[0], field => any(keys, key => key === n(field).Key) === false))];
            }
            else if (node.Type === 'map')
                for (const field of where(node.Fields, field => all(inputs[0], input => n(input).Key !== n(field).Key)))
                    Require(p.Add(producers, n(field).Key), `Field Settings '${node.Name ?? ''}' cannot inherit a field absent from its immediate input.`);
            Require(p.SequenceEqualFields(node.Fields, actual), `Component '${node.Name ?? ''}' claims an output that differs from its derived field identities/order. Actual: ${p.Join('、', select(actual, field => n(field).Name))}. `
                + 'Merge, Data Filter and Data Output cannot project, rename or reorder columns. Add Field Settings at the required projection/reordering point, then correct both the flow and Markdown. Do not ask the user to change a clear output requirement.');
            p.Remove(visiting, node.Key);
            p.AddDictionary(resolved, node.Key, actual);
            return actual;
        };
        resolve(single(nodes, node => n(node).Type === 'output'));
        Require(resolved.size === n(nodes).length, 'Every planned component must reach the single Data Output; remove disconnected branches.');
    }
    Plain(value) { return this.Primitives.RegexReplace(n(value).replaceAll('`', '').replaceAll('\\|', '|'), '\\s+', ''); }
    IsNames(cell, names) { return any(['、', ',', '，', ';', '；', '<br>', '<br/>'], separator => this.Plain(cell) === this.Plain(this.Primitives.Join(separator, names))); }
    ReadRows(markdown) {
        const p = this.Primitives, lines = n(markdown).replaceAll('\r', '').split('\n'), rows = [];
        let fenced = false;
        for (let index = 0; index < lines.length; index++) {
            const line = trimBuilderWhitespace(n(lines[index]));
            if (line.startsWith('```')) {
                fenced = !fenced;
                continue;
            }
            if (fenced || !line.startsWith('|') || !line.endsWith('|'))
                continue;
            const cells = p.RegexSplit(line, '(?<!\\\\)\\|').slice(1, -1).map(trimBuilderWhitespace);
            if (all(cells, cell => p.RegexIsMatch(cell, '^:?-+:?$')))
                continue;
            if (index + 1 < lines.length && p.RegexIsMatch(trimBuilderWhitespace(n(lines[index + 1])), '^\\|[\\s:|\\-]+\\|$'))
                continue;
            rows.push(cells);
        }
        return rows;
    }
    ValidateTables(flow, markdown) {
        const p = this.Primitives, rows = this.ReadRows(markdown), components = [...where(rows, row => row.length === 5)];
        Require(components.length === n(flow.Components).length, "The component table must contain exactly the structured flow's components, including required Field Settings.");
        const byKey = p.ToOrdinalDictionary(flow.Components, node => n(node).Key);
        for (const node of n(flow.Components)) {
            const matches = [...where(components, row => this.Plain(n(row[0])) === this.Plain(n(n(node).Name)))];
            Require(matches.length === 1, `The component table must contain '${n(node).Name ?? ''}' exactly once.`);
            const row = n(matches[0]);
            Require(any(labels[n(node).Type], label => p.ContainsOrdinalIgnoreCase(this.Plain(n(row[1])), this.Plain(label))), `Component '${n(node).Name ?? ''}' has a different type in the Markdown table. Use the canonical English type label, optionally translated alongside it.`);
            Require(n(node.Inputs).length === 0 ? ['—', '-'].includes(this.Plain(n(row[2]))) : this.IsNames(n(row[2]), select(node.Inputs, key => n(p.Get(byKey, key)).Name)), `Component '${node.Name ?? ''}' has different direct inputs in the Markdown table; put primary-side explanations in Main configuration.`);
            Require(this.IsNames(n(row[4]), select(node.Fields, field => n(field).Name)), `Component '${node.Name ?? ''}' has different output names/order in the Markdown table.`);
        }
        const sourceRows = [...where(rows, row => row.length === 7)], sources = [...where(flow.Components, node => n(node).Type === 'input')];
        Require(sourceRows.length === sources.length, 'The seven-column data-source table must match every structured Data Source and include Data source type.');
        for (const source of sources) {
            const matches = [...where(sourceRows, row => this.Plain(n(row[1])) === this.Plain(n(n(source).Name)))];
            Require(matches.length === 1, `The data-source table must contain '${n(source).Name ?? ''}' exactly once.`);
            const row = n(matches[0]);
            Require(['data list', 'form report', 'document library'].includes(p.TrimCharacters(n(row[3]), [' ', '`'])), `Data Source '${n(source).Name ?? ''}' type must be data list, form report, or document library.`);
            Require(this.Plain(n(row[4])) === source.SourceListId && this.IsNames(n(row[5]), select(source.Fields, field => n(field).Name)), `Data Source '${source.Name ?? ''}' has inconsistent List identity or selected field order in its source table.`);
        }
        const final = [...where(rows, row => row.length === 4)], output = n(single(flow.Components, node => n(node).Type === 'output')).Fields;
        let index = 0;
        Require(final.length === n(output).length && all(select(final, row => {
            const current = index++, order = p.TryParseInt32CurrentCulture(this.Plain(n(row[0])));
            return order.Success && order.Value === current + 1 && this.Plain(n(row[1])) === this.Plain(n(n(output[current]).Name));
        }), value => value), 'The Final output table must match the validated Data Output fields in exact order. Add Field Settings rather than changing the requested output order.');
        const diagram = [...select(p.RegexMatches(markdown, '```text\\s*\\r?\\n(?<body>[\\s\\S]*?)```'), match => p.RegexBodyValue(match))];
        Require(diagram.length === 1 && all(flow.Components, node => n(diagram[0]).includes(n(n(node).Name))), 'The text data-flow diagram must include every structured component, including required Field Settings.');
    }
}
