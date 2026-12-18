/** Complete original persisted planning directory records; actual SDK/definition values are not projected into these records. */
export class NativeDesignPlanBaselineFrame {
    Baseline;
    Members;
    AkAgent;
    constructor(Baseline, Members, akAgent = null) {
        this.Baseline = Baseline;
        this.Members = Members;
        this.AkAgent = akAgent;
    }
}
export class NativeAkAgentBaselineDirectory {
    ID;
    Name;
    Type;
    Components;
    constructor(ID, Name, Type, Components) {
        this.ID = ID;
        this.Name = Name;
        this.Type = Type;
        this.Components = Components;
    }
}
export class NativeAkAgentBaselineComponent {
    Path;
    ID;
    Name;
    Type;
    SubType;
    constructor(Path, ID, Name, Type, SubType) {
        this.Path = Path;
        this.ID = ID;
        this.Name = Name;
        this.Type = Type;
        this.SubType = SubType;
    }
}
export class NativeBaselineMember {
    Path;
    Kind;
    Count;
    constructor(Path, Kind, Count) {
        this.Path = Path;
        this.Kind = Kind;
        this.Count = Count;
    }
}
const string = { kind: 'string' }, integer = { kind: 'int32' };
const record = (name, members) => ({ kind: 'object',
    name: 'Akmii.AIBuilder.Engine.DesignPlans.' + name, constructorParameters: true, members });
export const nativeBaselineMemberJsonType = record('BaselineMember', [
    { name: 'Path', type: string }, { name: 'Kind', type: string }, { name: 'Count', type: { kind: 'int32', nullable: true } },
]);
export const nativeAkAgentBaselineComponentJsonType = record('AkAgentBaselineComponent', [
    { name: 'Path', type: string }, { name: 'ID', type: string }, { name: 'Name', type: string }, { name: 'Type', type: integer }, { name: 'SubType', type: integer },
]);
export const nativeAkAgentBaselineDirectoryJsonType = record('AkAgentBaselineDirectory', [
    { name: 'ID', type: string }, { name: 'Name', type: string }, { name: 'Type', type: integer },
    { name: 'Components', type: { kind: 'array', element: nativeAkAgentBaselineComponentJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
]);
export function createNativeDesignPlanBaselineFrameJsonType(baseline) {
    return record('DesignPlanBaselineFrame', [{ name: 'Baseline', type: baseline },
        { name: 'Members', type: { kind: 'array', element: nativeBaselineMemberJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
        { name: 'AkAgent', type: nativeAkAgentBaselineDirectoryJsonType, ignore: 'null', constructorParameter: false }]);
}
/** Complete pure helpers of DesignPlanBaselineContext; CreateScope/BuildAsync reside in the Runtime companion. */
export class NativeDesignPlanBaselineContextCore {
    static FrameKind = 'planning.resource-baseline';
    static NodeName(properties) {
        if (properties.valueKind !== 'Object')
            return null;
        const name = properties.tryGetProperty('name');
        return name?.valueKind === 'String' ? name.getString() : null;
    }
    static Text(value, property) {
        if (value.valueKind !== 'Object')
            return null;
        const member = value.tryGetProperty(property);
        return member?.valueKind === 'String' ? member.getString() : null;
    }
    static Number(value, property, primitive) {
        if (value.valueKind !== 'Object')
            return 0;
        const member = value.tryGetProperty(property);
        if (member?.valueKind !== 'Number')
            return 0;
        const parsed = primitive.TryGetInt32(member);
        return parsed.Success ? parsed.Value : 0;
    }
    static Members(value, path) {
        if (value.valueKind === 'Object')
            return Array.from(value.enumerateObject(), property => new NativeBaselineMember((path ?? '') + '/' + this.Escape(property.name), property.value.valueKind, property.value.valueKind === 'Array' ? property.value.getArrayLength() : null));
        return [new NativeBaselineMember(path, value.valueKind, value.valueKind === 'Array' ? value.getArrayLength() : null)];
    }
    static Escape(name) { return name.replaceAll('~', '~0').replaceAll('/', '~1'); }
}
