import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { findNativeAnalyticsFormControl, readNativeAnalyticsFormExtension, attachNativeAnalyticsFormExtension, replaceNativeAnalyticsFormExtension, replaceNativeAnalyticsFormControl, summarizeNativeAnalyticsForm } from '../core/index.js';
import { NativeDashboardAgentContext } from './native-dashboard-context.js';
import { NativeListFormAgentContext } from './native-form-context.js';
import { NativeDashboardFormSupport } from './native-dashboard-form-support.js';
import { NativeDataListFormSupport } from './native-datalist-form-support.js';
/** All original AnalyticsFormSupport members, with Read/Save routing directly to their sole full owners. */
export class NativeAnalyticsFormSupport {
    static Find = findNativeAnalyticsFormControl;
    static ReadExtension = readNativeAnalyticsFormExtension;
    static AttachExtension = attachNativeAnalyticsFormExtension;
    static ReplaceExtension = replaceNativeAnalyticsFormExtension;
    static ReplaceControl = replaceNativeAnalyticsFormControl;
    static Summarize = summarizeNativeAnalyticsForm;
    static Read(accessor, bindings) {
        const current = accessor.Current;
        if (current instanceof NativeDashboardAgentContext)
            return this.ReadDashboard(accessor, bindings);
        if (current instanceof NativeListFormAgentContext)
            return this.ReadDataList(accessor, bindings);
        throw new NativeChildRuntimeError('InvalidOperationException', `Agent '${accessor.Current.AgentType ?? ''}' does not own a supported Form definition.`);
    }
    static ReadDashboard(accessor, bindings) {
        const support = new NativeDashboardFormSupport({ AgentContext: accessor, Context: bindings.Dashboard, JsonDomHashContext: bindings.JsonDomHashContext,
            SerializeDefaultNodeToElement: node => bindings.SerializeDefaultNodeToElement(node) }), value = support.Read();
        return { ...value, SaveAsync: (updated, cancellationToken) => support.SaveAsync(updated, cancellationToken) };
    }
    static ReadDataList(accessor, bindings) {
        const support = new NativeDataListFormSupport({ AgentContext: accessor, ContextType: bindings.ListFormContextType, JsonDomHashContext: bindings.JsonDomHashContext,
            SerializeDefaultNodeToElement: node => bindings.SerializeDefaultNodeToElement(node) }), value = support.Read();
        return { ...value, SaveAsync: (updated, cancellationToken) => support.SaveAsync(updated, cancellationToken) };
    }
}
