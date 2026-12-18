import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { NativeJsonDomNode as Node, NativeDomainDesignerAddress, nativeListObject as n } from '../core/index.js';
import { NativeScopedDesignerDraftDomain, NativeDesignerDraftDomain } from './native-designer-draft-domain.js';
import { NativeDomainDesignerEditTool } from './native-designer-edit-tool.js';
import { validateCompleteNativeDashboardForm } from './native-dashboard-form-tools.js';
import { createNativeDashboardDesignerChatContextType } from './native-dashboard-designer-context.js';
/** Full original domain: inherited defaults and complete control validation stay in the shared base. */
export class NativeDashboardDesignerDomain extends NativeScopedDesignerDraftDomain {
    validationBindings;
    constructor(contextBindings, validationBindings) {
        super(createNativeDashboardDesignerChatContextType(contextBindings));
        this.validationBindings = validationBindings;
    }
    get RootAgentType() { return 'DashboardDesignerChatAgent'; }
    get ChildAgentType() { return 'DashboardAgent'; }
    get Kind() { return 'form'; }
    get EditToolName() { return 'dashboard_designer_edit'; }
    Target(context) { return new NativeDomainDesignerAddress(this.Kind, n(this.Scope(context)).DashboardID); }
    async ValidateAsync(context, baseline, candidate, ct) {
        const controls = await NativeDesignerDraftDomain.ValidateControlsAsync(context, baseline, candidate, this.validationBindings, ct);
        if (controls.Status !== NativeToolExecutionStatus.Completed)
            return controls;
        const value = n(Node.parse(candidate.getRawText(), undefined, {}, this.validationBindings.JsonDomHashContext)).asObject();
        return await validateCompleteNativeDashboardForm(value, context.ResourceCatalog, ct);
    }
}
/** Entire original DashboardDesignerEditTool; policy, handler and continuation are the sole generic base. */
export class NativeDashboardDesignerEditTool extends NativeDomainDesignerEditTool {
    constructor(platform, bindings, contextBindings, validationBindings) {
        super(platform, new NativeDashboardDesignerDomain(contextBindings, validationBindings), bindings);
    }
    get EventDisplayName() { return 'Edit Dashboard Draft'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
}
