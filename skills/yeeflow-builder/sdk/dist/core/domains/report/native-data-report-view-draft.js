import { nativeDataListLayoutDefinitionJsonType } from '../list/native-layout-definition.js';
import { nativeListObject as n, nativeListEnumerable as source } from '../list/native-definition-projection.js';
export class NativeDataReportViewRequest {
    Title;
    Type;
    IsDefault;
    Requirement;
    LayoutId;
    constructor(Title, Type, IsDefault, Requirement, LayoutId = null) {
        this.Title = Title;
        this.Type = Type;
        this.IsDefault = IsDefault;
        this.Requirement = Requirement;
        this.LayoutId = LayoutId;
    }
}
export class NativeDataReportViewOperation {
    Request;
    ChildRunId;
    Result;
    AppliedContentHash;
    constructor(Request, ChildRunId, Result = null, AppliedContentHash = null) {
        this.Request = Request;
        this.ChildRunId = ChildRunId;
        this.Result = Result;
        this.AppliedContentHash = AppliedContentHash;
    }
}
/** Complete DataReportViewDraft.cs, including replacement order and default-view clearing. */
export class NativeDataReportViewDraft {
    Operations;
    RetainedViews;
    Completed;
    constructor(Operations, RetainedViews, Completed = false) {
        this.Operations = Operations;
        this.RetainedViews = RetainedViews;
        this.Completed = Completed;
    }
    ResolveViews(primitives) {
        let views = [...source(this.RetainedViews)];
        for (const operation of source(this.Operations)) {
            if (n(operation).Result === null)
                continue;
            const layout = operation.Result;
            const index = views.findIndex(view => n(view).LayoutId === layout.LayoutId);
            if (index < 0)
                views.push(layout);
            else
                views[index] = layout;
            if (layout.IsDefault)
                views = views.map(view => n(view).LayoutId === layout.LayoutId
                    ? view : primitives.WithRecord(n(view), () => ({ IsDefault: false })));
        }
        return views;
    }
}
const string = { kind: 'string' };
const dto = (name, members) => ({
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.' + name, constructorParameters: true, members,
});
export const nativeDataReportViewRequestJsonType = dto('DataReportViewRequest', [
    { name: 'Title', type: string }, { name: 'Type', type: { kind: 'int32' } },
    { name: 'IsDefault', type: { kind: 'boolean' } }, { name: 'Requirement', type: string },
    { name: 'LayoutId', type: string, defaultValue: null },
]);
export const nativeDataReportViewOperationJsonType = dto('DataReportViewOperation', [
    { name: 'Request', type: nativeDataReportViewRequestJsonType }, { name: 'ChildRunId', type: { kind: 'int64' } },
    { name: 'Result', type: nativeDataListLayoutDefinitionJsonType, defaultValue: null },
    { name: 'AppliedContentHash', type: string, defaultValue: null },
]);
export const nativeDataReportViewDraftJsonType = dto('DataReportViewDraft', [
    { name: 'Operations', type: { kind: 'array', element: nativeDataReportViewOperationJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    { name: 'RetainedViews', type: { kind: 'array', element: nativeDataListLayoutDefinitionJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    { name: 'Completed', type: { kind: 'boolean' }, defaultValue: false },
]);
