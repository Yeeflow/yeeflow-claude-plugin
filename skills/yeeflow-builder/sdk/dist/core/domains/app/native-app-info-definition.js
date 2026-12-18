/** Complete parameterless AppInfoDefinition record; allocate and establish CLR null defaults before initializer work. */
export class NativeAppInfoDefinition {
    Title;
    Description;
    IconUrl;
    WorkspaceID;
    constructor(initializer) {
        this.Title = null;
        this.Description = null;
        this.IconUrl = null;
        this.WorkspaceID = null;
        if (initializer !== undefined) {
            const values = initializer();
            this.Title = values.Title;
            this.Description = values.Description;
            this.IconUrl = values.IconUrl;
            this.WorkspaceID = values.WorkspaceID;
        }
    }
}
export const nativeAppInfoDefinitionJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AppInfoDefinition', members: [
        {
            name: 'Title', type: { kind: 'string' }, required: true
        },
        {
            name: 'Description', type: { kind: 'string' }, ignore: 'null'
        },
        {
            name: 'IconUrl', type: { kind: 'string' }, ignore: 'null'
        },
        {
            name: 'WorkspaceID', type: { kind: 'string' }, required: true
        },
    ]
};
/** Exact Source CLR member attributes; init-only is represented by readonly fields, not get-only JSON behavior. */
export const nativeAppInfoDefinitionClrMembers = [
    {
        Name: 'Title', Required: true, InitOnly: true, JsonIgnoreCondition: null
    },
    {
        Name: 'Description', Required: false, InitOnly: true, JsonIgnoreCondition: 'WhenWritingNull'
    },
    {
        Name: 'IconUrl', Required: false, InitOnly: true, JsonIgnoreCondition: 'WhenWritingNull'
    },
    {
        Name: 'WorkspaceID', Required: true, InitOnly: true, JsonIgnoreCondition: null
    },
];
export const nativeAppInfoDefinitionClrType = { Name: 'Akmii.AIBuilder.Engine.Context.AppInfoDefinition', IsSealed: true, IsRecord: true, ConstructorParameters: [], Members: nativeAppInfoDefinitionClrMembers };
