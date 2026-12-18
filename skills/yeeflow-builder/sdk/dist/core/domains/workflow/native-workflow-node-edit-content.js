export class NativeWorkflowNodeBoundContent {
    bound;
    loopAlias;
    bodyAlias;
    bodyRef;
    constructor(bound, loopAlias, bodyAlias, bodyRef) {
        this.bound = bound;
        this.loopAlias = loopAlias;
        this.bodyAlias = bodyAlias;
        this.bodyRef = bodyRef;
    }
}
export class NativeWorkflowConnectionRemovedContent {
    removed;
    alias;
    version;
    constructor(removed, alias, version) {
        this.removed = removed;
        this.alias = alias;
        this.version = version;
    }
}
export class NativeWorkflowNodeAliasDetails {
    alias;
    constructor(alias) {
        this.alias = alias;
    }
}
export class NativeWorkflowRequiredNodeDetails {
    alias;
    requiredType;
    constructor(alias, requiredType) {
        this.alias = alias;
        this.requiredType = requiredType;
    }
}
export class NativeWorkflowNodeHasConnectionsContent {
    removed;
    reason;
    connectionAliases;
    constructor(removed, reason, connectionAliases) {
        this.removed = removed;
        this.reason = reason;
        this.connectionAliases = connectionAliases;
    }
}
export class NativeWorkflowNodeRemovedContent {
    removed;
    alias;
    removedAliases;
    removedConnections;
    version;
    constructor(removed, alias, removedAliases, removedConnections, version) {
        this.removed = removed;
        this.alias = alias;
        this.removedAliases = removedAliases;
        this.removedConnections = removedConnections;
        this.version = version;
    }
}
const string = { kind: 'string' }, boolean = { kind: 'boolean' }, version = { kind: 'int64' }, strings = { kind: 'array', element: string, clrArray: true };
export const nativeWorkflowNodeBoundContentJsonType = { kind: 'object', name: 'System.Object', members: [{ name: 'bound', type: boolean }, ...['loopAlias', 'bodyAlias', 'bodyRef'].map(name => ({ name, type: string }))] };
export const nativeWorkflowConnectionRemovedContentJsonType = { kind: 'object', name: 'System.Object', members: [{ name: 'removed', type: boolean }, { name: 'alias', type: string }, { name: 'version', type: version }] };
export const nativeWorkflowNodeAliasDetailsJsonType = { kind: 'object', name: 'System.Object', members: [{ name: 'alias', type: string }] };
export const nativeWorkflowRequiredNodeDetailsJsonType = { kind: 'object', name: 'System.Object', members: [{ name: 'alias', type: string }, { name: 'requiredType', type: string }] };
export const nativeWorkflowNodeHasConnectionsContentJsonType = { kind: 'object', name: 'System.Object', members: [{ name: 'removed', type: boolean }, { name: 'reason', type: string }, { name: 'connectionAliases', type: strings }] };
export const nativeWorkflowNodeRemovedContentJsonType = { kind: 'object', name: 'System.Object', members: [{ name: 'removed', type: boolean }, { name: 'alias', type: string },
        { name: 'removedAliases', type: strings }, { name: 'removedConnections', type: strings }, { name: 'version', type: version }] };
