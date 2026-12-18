import { object } from '../contracts/values.js';
import { parseMcpBody } from './uat-list-view.js';
function denialCode(value) {
    return value === 403 || typeof value === 'string' && ['403', 'forbidden', 'permissiondenied', 'accessdenied', 'nopermission', '无权限', '没有权限', '权限不足']
        .includes(value.trim().toLowerCase().replace(/[.。]$/, '').replace(/[_ -]/g, ''));
}
export function isMcpPermissionDenied(response) {
    try {
        const body = object(parseMcpBody({ ...response, isError: false }), 'response');
        const statuses = [body.Status, body.status];
        if (body.Data === true || body.Success === true || body.success === true
            || statuses.some(value => [0, '0', 200, '200', 'Succeeded', 'Published', 'Deployed', 'Applied', 'Unknown']
                .some(status => status === value)))
            return false;
        const error = body.Error ?? body.error;
        const nested = error && typeof error === 'object' && !Array.isArray(error) ? object(error, 'error') : {};
        return [...statuses, body.Code, body.code, body.Message, body.message, error, nested.Code, nested.code, nested.Message, nested.message]
            .some(denialCode);
    }
    catch {
        const texts = response.content?.filter(part => part.type === 'text');
        return response.isError === true && response.structuredContent === undefined && texts?.length === 1 && denialCode(texts[0]?.text);
    }
}
