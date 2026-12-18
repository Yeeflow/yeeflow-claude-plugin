/** Full original public KanbanCategoryColor positional record. */
export class NativeKanbanCategoryColor {
    Value;
    Color;
    constructor(Value, Color) {
        this.Value = Value;
        this.Color = Color;
    }
}
export const nativeKanbanCategoryColorJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.KanbanCategoryColor', constructorParameters: true,
    members: [{ name: 'Value', type: { kind: 'string' } }, { name: 'Color', type: { kind: 'string' } }] };
