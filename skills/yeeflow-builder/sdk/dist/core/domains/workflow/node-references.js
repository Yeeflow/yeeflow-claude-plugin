const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
/** WorkflowNodeGraphJson.ValidateLoopListVariableReference. Context comes from the caller's fixed workflow frame. */
export function workflowLoopVariableReferenceErrors(type, properties, variables) {
    const source = properties.loopValue;
    if (type !== 'Loop' || properties.loopType !== 'list' || !record(source) || typeof source.value !== 'string' || !source.value.trim() || !variables)
        return [];
    const id = source.value, variable = variables.basic.find(item => item.id === id);
    if (variable?.type === 'list')
        return [];
    const reference = variables.listref.find(item => item.id === id);
    if (reference) {
        const owners = variables.basic.filter(item => item.type === 'list' && item.value === reference.id).map(item => item.id);
        const hint = owners.length ? `Use its owning basic Workflow list variable ID '${owners.join("' or '")}'.` : 'Use the owning basic Workflow list variable ID.';
        return [`Loop.loopValue.value '${id}' is a listref schema ID, not a runtime Workflow list variable. ${hint}`];
    }
    return [`Loop.loopValue.value '${id}' does not identify a basic Workflow variable of type 'list'.`];
}
export function workflowExplicitLoopSourceErrors(type, properties) {
    if (type !== 'Loop')
        return [];
    const missing = ['loopType', 'loopValue'].filter(name => !Object.hasOwn(properties, name));
    return missing.length ? [`Workflow node 'Loop' requires explicit ${missing.join(' and ')} ${missing.length === 1 ? 'property' : 'properties'}. Default samples do not provide a runnable iteration source.`] : [];
}
/** Creation-time approved template identity checks; sample references never authorize an external resource. */
export function workflowDocumentReferenceErrors(type, properties, approvedRequest) {
    if (type !== 'GenerateDocument' || !Array.isArray(properties.templateFiles))
        return [];
    const ids = (labels) => new Set([...approvedRequest.matchAll(new RegExp(`(?:${labels.join('|')})[^0-9]{0,40}([1-9][0-9]{5,})`, 'gi'))].map(match => match[1]));
    const listSetIds = ids(['(?<![A-Za-z0-9])ListSet\\s*ID(?![A-Za-z0-9])']);
    const listIds = ids(['(?<![A-Za-z0-9])List\\s*ID(?![A-Za-z0-9])']);
    const dataIds = ids(['(?<![A-Za-z0-9])ListData\\s*ID(?![A-Za-z0-9])', '文档项\\s*ID', 'path\\.selected', '(?<![A-Za-z0-9])selected(?![A-Za-z0-9])']);
    if (properties.templateFiles.length && (!listSetIds.size || !listIds.size || !dataIds.size))
        return ['GenerateDocument template references require authoritative ListSetID, ListID and ListDataID in the approved request. Leave templateFiles empty for an incomplete Designer draft; never copy sample references.'];
    for (let i = 0; i < properties.templateFiles.length; i++) {
        const template = properties.templateFiles[i];
        if (!record(template))
            continue;
        const checks = [
            [record(template.list) ? template.list.ListSetID : undefined, listSetIds, `templateFiles[${i}].list.ListSetID`],
            [record(template.list) ? template.list.ListID : undefined, listIds, `templateFiles[${i}].list.ListID`],
            [record(template.path) ? template.path.selected : undefined, dataIds, `templateFiles[${i}].path.selected`],
        ];
        for (const [value, approved, path] of checks)
            if (typeof value !== 'string' || !approved.has(value))
                return [`GenerateDocument ${path} must exactly match an authoritative ID from the approved request. Received '${typeof value === 'string' ? value : ''}'; expected one of: ${[...approved].sort().join(', ')}. Copy the ID verbatim; do not insert, remove, shorten, or retype digits.`];
    }
    return [];
}
export function workflowDirectFlowReferenceErrors(conditions, variables, insideLoopBody, workflowType, owningListFields) {
    if (!variables || !Array.isArray(conditions))
        return [];
    for (let i = 0; i < conditions.length; i++) {
        const condition = conditions[i];
        if (!record(condition) || !record(condition.left) || condition.left.type !== 1 || !record(condition.left.value) || condition.left.value.exprType !== 'list_field')
            continue;
        const reference = condition.left.value, id = typeof reference.id === 'string' ? reference.id : '', prop = typeof reference.prop === 'string' ? reference.prop : '';
        if (variables.listref.some(item => item.id === id))
            return [`SequenceFlow conditioninfo[${i}].left uses listref ID '${id}' as a direct list field. A listref is a schema identity, not a runtime variable or field identity. ${insideLoopBody ? `Use a type 2 Formula placeholder and delegate the current Loop item field 'LoopItem.${prop}' through FormulaAgent.` : 'Use the exact context-confirmed field identity or a Formula expression.'}`];
        const owner = variables.listref.find(item => item.fields.some(field => field.id === id || field.id === prop));
        if (insideLoopBody && owner) {
            const field = owner.fields.find(field => field.id === id || field.id === prop);
            return [`SequenceFlow conditioninfo[${i}].left references Workflow list field '${field.id}' inside a LoopBody. Current Loop item fields must use a type 2 Formula placeholder and FormulaAgent with 'LoopItem.${field.id}', not a type 1 list_field reference.`];
        }
        if (workflowType === 1) {
            if (!owningListFields)
                return [`SequenceFlow conditioninfo[${i}].left requires fields from the owning Data List context.`];
            if (!owningListFields.some(field => field.InternalName === id && field.FieldName === prop))
                return [`SequenceFlow conditioninfo[${i}].left references an unknown Data List field (id '${id}', prop '${prop}'). Copy id from InternalName and prop from FieldName of the same field.`];
        }
    }
    return [];
}
export function workflowScopedSequenceFlows(nodes, insideLoopBody = false) {
    return nodes.flatMap(node => [...(node.stencil.id === 'SequenceFlow' ? [{ node, insideLoopBody }] : []),
        ...workflowScopedSequenceFlows(node.children ?? [], insideLoopBody || node.stencil.id === 'LoopBody')]);
}
