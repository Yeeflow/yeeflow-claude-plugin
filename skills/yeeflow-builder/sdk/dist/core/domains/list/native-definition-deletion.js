import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable, anyNativeListSequence, mapNativeListSequence } from './native-definition-projection.js';
import { NativeDataListDeletionKind as Kind } from './native-deletion-contracts.js';
export function nativeListDeletionScalar(node) {
    if (!(node instanceof Val))
        return '';
    const text = node.tryGetValue('System.String');
    return text.success ? text.value ?? '' : node.toJsonString();
}
export function nativeListDeletionText(node, property) { return node instanceof Obj ? nativeListDeletionScalar(node.get(property)) : ''; }
export function isNativeListDeletionColumn(node, aliases) {
    return node instanceof Val ? n(aliases).has(nativeListDeletionScalar(node)) : n(aliases).has(nativeListDeletionText(node, 'FieldName')) || aliases.has(nativeListDeletionText(node, 'SortName'));
}
export function nativeListDeletionAliases(fields) {
    const result = new Set();
    for (const value of nativeListEnumerable(fields)) {
        const field = n(value);
        for (const alias of [field.FieldId, field.FieldName, field.InternalName, isBuilderWhitespace(field.FieldName ?? '') ? null : 'field_' + field.FieldName])
            if (!isBuilderWhitespace(alias ?? ''))
                result.add(alias);
    }
    return result;
}
export function hasNativeListDeletionForeignList(node, listId) {
    if (node instanceof Obj)
        return anyNativeListSequence(node, ([key, value]) => { if (ordinalIgnoreCaseKey(key) === ordinalIgnoreCaseKey('listid')) {
            const id = nativeListDeletionScalar(value);
            if (id.length > 0 && id !== listId)
                return true;
        } return hasNativeListDeletionForeignList(value, listId); });
    return node instanceof Arr && anyNativeListSequence(node, value => hasNativeListDeletionForeignList(value, listId));
}
export function requireNativeListDeletionArray(obj, property) {
    const node = n(obj).get(property);
    if (node instanceof Arr)
        return node;
    throw new NativeChildRuntimeError('InvalidDataException', `List definition '${property}' must be an array.`);
}
export function nativeListDeletionMarkdownIdentity(value) {
    if (value.valueKind !== 'Object')
        return '';
    for (const key of ['FieldID', 'LayoutID', 'ID', 'id']) {
        const id = value.tryGetProperty(key);
        if (id !== undefined)
            return ' (`' + key + ': ' + id.toString().replaceAll('|', '&#124;') + '`)';
    }
    return '';
}
/** Complete original ImpactMarkdown and private Identity; text and escaping are retained verbatim. */
export function nativeListDeletionImpactMarkdown(plan, language) {
    const chinese = ordinalIgnoreCaseKey(n(language).slice(0, 2)) === ordinalIgnoreCaseKey('zh');
    let effect = chinese ? '移除当前列表定义中的对象和引用，保留业务记录本身。' : 'Removes current-list definition objects and references while retaining the business records themselves.';
    if (anyNativeListSequence(n(plan).Targets, target => n(target).Kind === Kind.Field))
        effect += chinese ? '删除字段时会移除对应存储列及该列的值。' : ' Deleting a field removes its storage column and the values in that column.';
    const rows = [...mapNativeListSequence(plan.Changes, value => { const change = n(value); return '| `' + n(change.Path).replaceAll('|', '&#124;') + '` | ' + (change.Description ?? '') + nativeListDeletionMarkdownIdentity(change.Before) + (change.After === null ? '' : ' → ' + change.After.getRawText()) + ' |'; })].join('\n');
    const replacements = plan.FieldReplacements;
    return (chinese ? '\n\n## 已核对的定义删除与级联\n\n' + effect + '\n\n| 准确路径 | 变更 |\n| --- | --- |\n' : '\n\n## Verified definition deletions and cascade\n\n' + effect + '\n\n| Exact path | Change |\n| --- | --- |\n') + rows
        + (replacements === null || replacements.length === 0 ? '' : (chinese ? '\n\n字段替换：新字段及公式准备完成后，先确认旧字段删除，再创建新字段并恢复视图和表单绑定。\n' : '\n\nField replacements: prepare fields and formulas, confirm deletion before creation, then restore view/form bindings.\n') + [...mapNativeListSequence(plan.FieldReplacements, value => { const item = n(value); return '- `' + (item.OldFieldId ?? '') + '` → `' + (item.NewInternalName ?? '') + '`'; })].join('\n'))
        + (n(plan.AdditionalChanges).length === 0 ? chinese ? '\n\n除此之外不修改列表配置。' : '\n\nNo other list configuration changes.' : (chinese ? '\n\n同时批准的其他原始需求：\n\n' : '\n\nOther approved original requests:\n\n') + [...mapNativeListSequence(plan.AdditionalChanges, change => '- ' + (change ?? ''))].join('\n'));
}
