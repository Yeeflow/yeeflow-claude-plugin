import { assertJson } from '../../../contracts/values.js';
const record = (value) => value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value);
const rows = (value) => Array.isArray(value) ? value : [];
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const stencil = (node) => record(node) && record(node.stencil) && nonempty(node.stencil.id) ? node.stencil.id : null;
const escape = (key) => key.replaceAll('~', '~0').replaceAll('/', '~1');
/** Checks portable Designer wire invariants. Builder artifact checks and product publication remain separate. */
export function lintApprovalDesignerGraph(graph, context = {}) {
    const { variables, fieldNamesByNodeId, pageTypesById } = context;
    assertJson(graph);
    const diagnostics = [];
    const registry = record(variables) && Array.isArray(variables.basic)
        ? new Set(variables.basic.filter(record).map(value => value.id)) : undefined;
    const rootById = new Map(graph.filter(record).map(node => [node.id, node]));
    const flowTargets = new Map();
    for (const node of graph) {
        if (!record(node) || stencil(node) !== 'SequenceFlow' || !record(node.source) || !record(node.target)
            || !record(node.properties) || node.properties.name !== 'body')
            continue;
        if (!nonempty(node.source.id) || !nonempty(node.target.id))
            continue;
        const targets = flowTargets.get(node.source.id) ?? new Set();
        targets.add(node.target.id);
        flowTargets.set(node.source.id, targets);
    }
    const seen = new Set();
    const nodeTypeCounts = new Map();
    const checkedContentListNodeIds = [];
    function check(item, nodeIndex, path) {
        const node = record(item) ? item : {}, nodeType = stencil(item);
        const nodeId = nonempty(node.id) ? node.id : null;
        const report = (pointer, expected, actual, hint, severity = 'error') => {
            diagnostics.push({ nodeIndex, nodeId, nodeType, path: pointer, expected, severity, hint,
                actual: actual === undefined ? 'missing' : actual !== null && typeof actual === 'object'
                    ? Array.isArray(actual) ? 'array' : 'object' : typeof actual === 'string' ? actual.slice(0, 256) : actual });
        };
        const propertyPath = path + '/properties';
        const props = record(node.properties) ? node.properties : {};
        if (nodeType)
            nodeTypeCounts.set(nodeType, (nodeTypeCounts.get(nodeType) ?? 0) + 1);
        else
            report(path + '/stencil/id', 'node type', undefined, 'Use the stencil.id from the Designer definition.');
        if (!nodeId || seen.has(nodeId))
            report(path + '/id', 'unique node ID', node.id, 'Use unique IDs across the graph and LoopBody children.');
        if (nodeId)
            seen.add(nodeId);
        if (pageTypesById && ['StartNoneEvent', 'MultiAssignmentTask', 'CandidateTask'].includes(nodeType ?? '') && nonempty(props.taskurl)) {
            const pageType = nodeType === 'StartNoneEvent' ? 1 : 2;
            if (pageTypesById.get(props.taskurl.trim().toLowerCase()) !== pageType)
                report(propertyPath + '/taskurl', `ID of a prepared form of type ${pageType}`, props.taskurl, 'Set the matching form ID explicitly or update the node binding.');
        }
        if (nodeType === 'Loop') {
            const ref = node.bodyRef;
            const body = nonempty(ref) ? rootById.get(ref) : undefined;
            if (!body || stencil(body) !== 'LoopBody') {
                report(path + '/bodyRef', 'top-level LoopBody ID', node.bodyRef, 'Set bodyRef on the Loop node itself.');
            }
            else if (nodeId && !flowTargets.get(nodeId)?.has(ref)) {
                report(path + '/bodyRef', 'Loop → LoopBody SequenceFlow named body', node.bodyRef, 'Add a top-level SequenceFlow from this Loop to its paired LoopBody with properties.name set to body.', 'warning');
            }
        }
        if (nodeType === 'LoopBody' && !rows(node.children).length)
            report(path + '/children', 'nonempty array of nodes and SequenceFlows', node.children, 'Place the loop contents in LoopBody.children.');
        function checkChoice(value, pointer, choices) {
            if (typeof value !== 'string' || !choices.includes(value))
                report(pointer, choices.join(' | '), value, 'Use the wire value from the node Schema.');
        }
        if (nodeType === 'GenerateDocument') {
            checkChoice(props.generateType, propertyPath + '/generateType', ['pdf', 'word']);
            if (record(props.saveToVariable))
                checkChoice(props.saveToVariable.prefix, propertyPath + '/saveToVariable/prefix', ['__variables_']);
        }
        if (nodeType === 'QueryData' && record(props.result))
            checkChoice(props.result.type, propertyPath + '/result/type', ['single', 'multiple']);
        if (nodeType === 'ContentList') {
            checkChoice(props.type, propertyPath + '/type', ['add', 'edit', 'remove']);
            if (props.listtype !== undefined)
                checkChoice(props.listtype, propertyPath + '/listtype', ['current', 'select']);
            const fieldValue = nodeId && fieldNamesByNodeId && Object.hasOwn(fieldNamesByNodeId, nodeId) ? fieldNamesByNodeId[nodeId] : undefined;
            if (nodeId && Array.isArray(fieldValue)) {
                checkedContentListNodeIds.push(nodeId);
                const fields = new Set(fieldValue);
                rows(props.listdatas).forEach((entry, i) => {
                    if (record(entry) && (!nonempty(entry.Columns) || !fields.has(entry.Columns)))
                        report(`${propertyPath}/listdatas/${i}/Columns`, 'FieldName from the target list', entry.Columns, 'Use a FieldName from the target list metadata, including its original casing.');
                });
            }
        }
        function inspect(value, pointer, inArray = false) {
            if (Array.isArray(value)) {
                value.forEach((child, i) => inspect(child, pointer + '/' + i, true));
            }
            else if (record(value)) {
                if (value.type === 'expr' && nonempty(value.exprType)) {
                    // Direct object selectors and Calculation tokens have different serialization contracts.
                    if ((inArray || nodeType === 'GenerateDocument' && /^\/templateFiles\/\d+\/fields\/\d+\/value\/value$/.test(pointer.slice(propertyPath.length)))
                        && !nonempty(value.name))
                        report(pointer + '/name', 'expression display name', value.name, 'Copy the canonical display name from the Formula resource or the source Designer expression.');
                    if (!nonempty(value.valueType))
                        report(pointer + '/valueType', 'nonempty expression value type', value.valueType, 'Copy the type from the referenced variable or field.');
                    if (value.exprType === 'variable' && registry && (!nonempty(value.id) || !registry.has(value.id)))
                        report(pointer + '/id', 'variables.basic ID', value.id, 'Bind the expression to a declared Workflow variable.');
                }
                for (const [key, child] of Object.entries(value))
                    inspect(child, pointer + '/' + escape(key));
            }
        }
        inspect(props, propertyPath);
        rows(node.children).forEach((child, i) => check(child, nodeIndex, `${path}/children/${i}`));
    }
    graph.forEach((node, i) => check(node, i, '/childshapes/' + i));
    return { valid: diagnostics.every(issue => issue.severity !== 'error'), diagnostics,
        nodeTypeCounts: Object.fromEntries(nodeTypeCounts),
        coverage: { variables: registry !== undefined, checkedContentListNodeIds } };
}
