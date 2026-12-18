import { int64, requireValue } from '../../../contracts/values.js';
import { candidate } from '../../candidate.js';
import { createListDefaultFields } from './list-defaults.js';
/** Title uses the native system column, not a new TextN business field. */
export function prepareBasicList(target, title, description, resources, titleFieldId, titleOptions = {}) {
    const definition = { ListID: target.listId, Type: 1, Title: title, Description: description };
    if (titleFieldId !== undefined) {
        int64(titleFieldId, 'titleFieldId');
        requireValue(titleFieldId !== target.listId, 'DuplicateListIdentity', 'titleFieldId');
        definition.Fields = createListDefaultFields(1, titleOptions, [titleFieldId], [])
            .filter(field => field.FieldName === 'Title').map(field => ({ ...field, FieldID: int64(field.FieldID), ListID: target.listId }));
    }
    return candidate({ objectKind: 'BasicList', operation: 'Create', target, definition, resources,
        changedPaths: ['/Title', '/Description', ...(definition.Fields ? ['/Fields'] : [])], references: [] });
}
