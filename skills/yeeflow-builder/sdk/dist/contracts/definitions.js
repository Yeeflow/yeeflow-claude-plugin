export const LIST_WRITE_MAPPING = {
    ListInfo: { method: 'WriteListAsync', target: 'List' },
    Fields: { method: 'WriteFieldsAsync', target: 'Fields', firstScope: 'add-only' },
    View: { method: 'WriteViewAsync', target: 'View', definitionMember: 'Layout' },
    FormDisplay: { method: 'WriteListAsync', target: 'List', path: 'ListInfo.LayoutView', mode: 'Update' }
};
