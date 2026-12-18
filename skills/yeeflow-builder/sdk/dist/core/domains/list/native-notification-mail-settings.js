import { deserializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { tryNativeListJsonInteger } from './native-layout-context-contract.js';
const settingType = { kind: 'object', name: 'NotificationMailSettingContext.MailSetting', constructorParameters: true,
    members: ['Id', 'Name'].map(name => ({ name, type: { kind: 'string' } })) };
const resultType = { kind: 'object', name: 'NotificationMailSettingContext.MailSettingsResult', constructorParameters: true, members: [
        { name: 'Success', type: { kind: 'boolean' } }, { name: 'Item', type: settingType },
        { name: 'Items', type: { kind: 'array', element: settingType } }, { name: 'Truncated', type: { kind: 'boolean', nullable: true } },
    ] };
export function readNativeNotificationMailSettingsResult(json) {
    return deserializeNativeJson(json.getRawText(), resultType, 'web');
}
export function evaluateNativeNotificationMailSettingsResponse(response, args, id, sender) {
    if (response?.Success !== true || response.Truncated === true)
        return false;
    if (id.valueKind === 'String')
        return response.Item !== null && response.Item.Id === sender && !isBuilderWhitespace(response.Item.Name ?? '');
    const items = response.Items;
    if (items === null || items.some(item => item === null))
        return false;
    const limit = args.tryGetProperty('limit');
    if (limit?.valueKind !== 'Number')
        return false;
    const maximum = tryNativeListJsonInteger(limit, 'System.Int32');
    if (maximum === null || items.length >= maximum && response.Truncated !== false)
        return false;
    const matches = items.filter((item) => item !== null && item.Id === sender);
    return matches.length === 1 && !isBuilderWhitespace(matches[0].Name ?? '') && items.filter(item => item?.Name === matches[0].Name).length === 1;
}
