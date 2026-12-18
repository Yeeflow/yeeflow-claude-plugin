export function collectNativeFilterFormulaExpressions(value) {
    const expressions = [];
    function collect(nodes) {
        for (const node of nodes.enumerateArray()) {
            const children = node.tryGetProperty('conditions');
            if (children !== undefined && children.getArrayLength() > 0)
                collect(children);
            else if (node.tryGetProperty('showCus')?.valueKind === 'False') {
                const right = node.tryGetProperty('right');
                if (right?.valueKind === 'Array')
                    expressions.push(right);
            }
        }
    }
    collect(value);
    return expressions;
}
export function collectNativeFilterFormulaFunctions(expression) {
    const functions = new Set();
    function walk(element) {
        if (element.valueKind === 'Object') {
            const functionName = element.tryGetProperty('func');
            if (functionName !== undefined)
                functions.add(functionName.getString());
            for (const property of element.enumerateObject())
                walk(property.value);
        }
        else if (element.valueKind === 'Array')
            for (const child of element.enumerateArray())
                walk(child);
    }
    walk(expression);
    return [...functions];
}
