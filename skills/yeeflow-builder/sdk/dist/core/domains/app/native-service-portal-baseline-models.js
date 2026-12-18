/** Entire HostServices/ServicePortalSummary.cs record; required CLR reference defaults remain null. */
export class NativeServicePortalSummary {
    PortalId = null;
    PortalUserListId = null;
    Name = null;
    Domain = null;
    Url = null;
    Type = 0;
    Status = 0;
    constructor(values = {}) { Object.assign(this, values); }
}
export const nativeServicePortalSummaryJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.ServicePortalSummary', members: [
        { name: 'PortalId', type: { kind: 'string' }, required: true }, { name: 'PortalUserListId', type: { kind: 'string' } },
        { name: 'Name', type: { kind: 'string' }, required: true }, { name: 'Domain', type: { kind: 'string' }, required: true },
        { name: 'Url', type: { kind: 'string' } }, { name: 'Type', type: { kind: 'int32' } }, { name: 'Status', type: { kind: 'int32' } },
    ] };
