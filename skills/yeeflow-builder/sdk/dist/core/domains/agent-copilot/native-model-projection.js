import { NativeJsonDomObject, NativeJsonDomArray } from '../../native-json-dom.js';
/** Original FilterTools retains complete original tools; it changes only availability of initialize/update. */
export function filterCompleteNativeAkAgentTools(definition, tools, preferUpdateTool = true) {
    const excluded = definition === null || !preferUpdateTool ? 'agent_update' : 'agent_initialize';
    return tools.filter(tool => tool.Name !== excluded);
}
/** Original receipt projection preserves every top-level property and trims only components under the original conditions. */
function projectReceipt(receipt) {
    if (!(receipt instanceof NativeJsonDomObject))
        return null;
    const failures = receipt.get('failures');
    if (!(failures instanceof NativeJsonDomArray) || failures.count !== 0)
        return null;
    const components = receipt.get('components');
    if (!(components instanceof NativeJsonDomArray))
        return null;
    const deletionOnly = receipt.get('configuredCount')?.toString() === '0'
        && (receipt.get('removedCount')?.getValue('System.Int32') ?? 0) > 0;
    if (!deletionOnly)
        for (const component of components)
            if (!(component instanceof NativeJsonDomObject) || component.get('Type')?.toString() !== '2' || component.get('SubType')?.toString() !== '11')
                return null;
    const projected = [];
    for (const component of components) {
        if (!(component instanceof NativeJsonDomObject))
            continue;
        const item = new NativeJsonDomObject([
            ['ID', component.get('ID')?.deepClone() ?? null], ['Name', component.get('Name')?.deepClone() ?? null],
            ['Type', component.get('Type')?.deepClone() ?? null], ['SubType', component.get('SubType')?.deepClone() ?? null],
        ], undefined, receipt.hashContext);
        const templates = component.get('Settings')?.get('templateFiles');
        let templateIds = null;
        if (templates instanceof NativeJsonDomArray) {
            templateIds = new NativeJsonDomArray(undefined, undefined, receipt.hashContext);
            for (const template of templates)
                templateIds.add(template?.get('id')?.deepClone() ?? null);
        }
        item.set('templateIds', templateIds);
        projected.push(item);
    }
    receipt.set('components', new NativeJsonDomArray(projected, undefined, receipt.hashContext));
    return receipt;
}
/** Complete original ProjectMessages. Generic parameters retain full SDK ChatMessage/AIContent/Function content objects.
 * Type casts, Role equality, original serializer, FunctionResultContent constructor and Clone/Contents setter bind the
 * actual common SDK operations. No projected message DTO, mini SDK, local history store or second serializer is created.
 */
export function projectCompleteNativeAkAgentMessages(messages, getContents, asCall, asResult, isToolMessage, serializeResult, serializeReceipt, newResult, cloneWithContents) {
    const calls = new Set();
    for (const message of messages)
        for (const content of getContents(message)) {
            const call = asCall(content);
            if (call !== null && call.Name === 'agent_components_configure')
                calls.add(call.CallId);
        }
    return messages.map(message => {
        if (!isToolMessage(message))
            return message;
        let changed = false;
        const contents = getContents(message).map(content => {
            const result = asResult(content);
            if (result === null || !calls.has(result.CallId))
                return content;
            const receipt = projectReceipt(serializeResult(result));
            if (receipt === null)
                return content;
            changed = true;
            return newResult(result.CallId, serializeReceipt(receipt));
        });
        return changed ? cloneWithContents(message, contents) : message;
    });
}
