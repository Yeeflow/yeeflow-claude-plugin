import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeServicePortalBasicChanges, NativeServicePortalDomain, NativeAppExecutionPlan, NativeJsonDomNode, nativeListObject as n, nativeListEnumerable as source } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeDesignerExceptionMatches } from './native-designer-primitives.js';
/** Entire original ServicePortalPlanCompletion.PrepareAsync and all of its presentation branches. */
export class NativeServicePortalPlanCompletion {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async PrepareAsync(context, tree, node, draft, ct) {
        const b = this.Bindings, p = b.Primitives;
        const baseline = await b.Execution.BaselineAsync(context, tree, node, b.Execution.Baselines.Bindings.DefinitionTypes.ServicePortal, ct);
        const creating = NativeAppExecutionPlan.Target(tree, node) === null;
        if (n(draft).ServicePortalType !== null && draft.ServicePortalType !== 1 && draft.ServicePortalType !== 2)
            return { Draft: draft, Error: NativeToolExecutionResult.Reject('service_portal_type_invalid', 'Portal Type must be 1 (Public) or 2 (Private).') };
        if (draft.ServicePortalStatus !== null && draft.ServicePortalStatus !== 0 && draft.ServicePortalStatus !== 1)
            return { Draft: draft, Error: NativeToolExecutionResult.Reject('service_portal_status_invalid', 'Portal Status must be 0 (Disabled) or 1 (Enabled).') };
        if ((creating || draft.ServicePortalDomain !== null && draft.ServicePortalDomain !== (baseline === null ? null : n(baseline.Portal).Domain)) && !NativeServicePortalDomain.IsValid(draft.ServicePortalDomain, p)) {
            return { Draft: draft, Error: NativeToolExecutionResult.Reject('service_portal_domain_invalid', NativeServicePortalDomain.Question(n(n(tree).Revision).Language), { domain: draft.ServicePortalDomain, rules: NativeServicePortalDomain.Rules, requiresUserInput: true }) };
        }
        let sections = draft.ServicePortalSections;
        if (sections === null)
            return { Draft: draft, Error: NativeToolExecutionResult.Reject('service_portal_sections_required', 'Supply the approved structured Portal sections; use null properties for unchanged sections.') };
        const basic = sections.Basic ?? new NativeServicePortalBasicChanges();
        try {
            sections = sections.Normalize();
            sections = sections.WithRecord(() => ({ Basic: basic, RefreshResources: !creating && n(sections).Resources !== null }));
            sections.Validate(!creating);
            sections = await b.UserChanges.PrepareAsync(context, sections, baseline, ct);
            const images = b.ImageAttachments.FromSources(n(tree.Revision).Sources);
            b.ImagePolicy.Validate('IconUrl', basic.IconUrl, baseline === null ? null : n(baseline.Portal).IconUrl, images);
            b.ImagePolicy.Validate('LogoUrl', basic.LogoUrl, baseline === null ? null : n(baseline.Portal).LogoUrl, images);
            const appearance = sections.AppearanceSettings;
            if (appearance !== null) {
                const snapshot = context.ResourceSnapshot, patch = n(NativeJsonDomNode.parse(appearance.getRawText(), undefined, {}, b.HashContext)).asObject();
                const settings = baseline === null ? null : n(baseline.Portal).Settings;
                b.Settings.Validate(snapshot, patch, settings !== null && settings.valueKind === 'Object' ? n(NativeJsonDomNode.parse(settings.getRawText(), undefined, {}, b.HashContext)).asObject() : null);
            }
            sections.ValidateDefaultGroup(baseline);
            sections.ValidateGroupTargets(baseline);
            sections.ResolveReferences(tree, node, false);
        }
        catch (error) {
            if (['InvalidDataException', 'JsonException', 'ArgumentException', 'InvalidOperationException'].some(family => nativeDesignerExceptionMatches(error, family, p))) {
                return { Draft: draft, Error: NativeToolExecutionResult.Reject('service_portal_sections_invalid', error instanceof Error ? error.message : p.ExceptionMessage(error)) };
            }
            throw error;
        }
        draft = p.WithRecord(draft, () => ({ ServicePortalSections: sections, ServicePortalType: draft.ServicePortalType ?? (creating ? 1 : null), ServicePortalStatus: draft.ServicePortalStatus ?? (creating ? 1 : null) }));
        const css = sections.CustomCss;
        if (css !== null && draft.Markdown !== null && !isBuilderWhitespace(draft.Markdown)) {
            const chinese = p.StartsWithOrdinalIgnoreCase(n(n(tree.Revision).Language), 'zh'), heading = chinese ? '自定义 CSS' : 'Custom CSS';
            let maximum = 0;
            for (const match of p.RegexMatches(css, '`+'))
                maximum = Math.max(maximum, n(match).Length);
            const fence = p.RepeatCharacter('`', Math.max(3, (maximum + 1) | 0));
            const display = css.length === 0 ? chinese ? '清空自定义 CSS。' : 'Clear custom CSS.' : fence + 'css\n' + css + '\n' + fence;
            draft = p.WithRecord(draft, () => ({ Markdown: p.TrimEnd(n(draft.Markdown)) + '\n\n## ' + heading + '\n\n' + display }));
        }
        const deletion = sections.UserFieldDeletion;
        if (deletion !== null && draft.Markdown !== null && !isBuilderWhitespace(draft.Markdown)) {
            const chinese = p.StartsWithOrdinalIgnoreCase(n(n(tree.Revision).Language), 'zh'), heading = chinese ? '门户用户字段删除及引用清理' : 'Portal user field deletion and reference cleanup';
            const impact = chinese ? '删除字段可能导致该字段的已有值丢失。' : 'Deleting a field may remove its existing values.';
            const paths = Array.from(source(deletion.Changes), change => '- `' + (n(change).Path ?? '') + '`').join('\n');
            draft = p.WithRecord(draft, () => ({ Markdown: p.TrimEnd(n(draft.Markdown)) + '\n\n## ' + heading + '\n\n' + impact + '\n\n' + paths }));
        }
        return { Draft: draft, Error: null };
    }
}
