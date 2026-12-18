import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { NativeDesignPlanAgentTypes as Types } from './native-single-node-design-plan-support.js';
import { NativeServicePortalDomain } from './native-validator-support.js';
import { NativeDesignPlanPublicationPolicy } from './native-app-plan-completion.js';
import { NativeServicePortalSections } from './native-service-portal-sections.js';
import { configureCompleteNativeReportViewDraftSchema } from '../report/native-view-plan-validation.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const get = (root, keys) => { let node = root; for (const key of keys)
    node = n(node).get(key); return node; };
const optional = (root, keys) => { let node = root; for (const key of keys)
    node = node?.get(key) ?? null; return node; };
const text = (value) => Value.create(value, nativeJsonDomTypes.string);
const integer = (value) => Value.create(value, nativeJsonDomTypes.int32);
const oneOf = (value, values) => values.includes(value);
/** All Source DesignPlanTool.GetInputSchemaJson business after the actual factory's JsonSchema.GetRawText. */
export class NativeDesignPlanToolSchema {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    GetInputSchemaJson(schemaRaw, context) {
        const p = this.Bindings, schema = n(Node.parse(schemaRaw, undefined, {}, p.HashContext)).asObject();
        const agentType = () => n(p.Task(context)).AgentType;
        const expandReferences = (node) => {
            if (node instanceof Obj) {
                const reference = node.get('$ref')?.getValue(nativeJsonDomTypes.string);
                if (reference != null && reference.startsWith('#/')) {
                    let target = schema;
                    for (const segment of reference.slice(2).split('/'))
                        target = target?.get(segment.replaceAll('~1', '/').replaceAll('~0', '~')) ?? null;
                    const resolved = target?.deepClone().asObject() ?? invalid('The generated plan Schema contains an unresolved reference.');
                    node.remove('$ref');
                    for (const [key, value] of resolved) {
                        const existing = node.get(key);
                        if (existing instanceof Obj && existing.count === 0)
                            node.set(key, value?.deepClone() ?? null);
                        else
                            node.tryAdd(key, value?.deepClone() ?? null);
                    }
                }
                for (const child of Array.from(node, pair => pair[1]))
                    expandReferences(child);
            }
            else if (node instanceof Arr)
                for (const child of node)
                    expandReferences(child);
        };
        expandReferences(schema);
        const deletionKind = optional(schema, ['properties', 'draft', 'properties', 'dataListDeletionTargets', 'items', 'properties', 'kind']);
        if (deletionKind instanceof Obj) {
            deletionKind.set('enum', new Arr([0, 1, 2, 3, 4, 5].map(integer), undefined, p.HashContext));
            deletionKind.set('description', text("Deletion kind: 0 field, 1 view, 2 ordinary form, 3 notification, 4 List Workflow, 5 Public Form. This is not the view's platform Type."));
        }
        const required = (properties) => new Arr(Array.from(properties, pair => text(pair[0])), undefined, p.HashContext);
        const closeObjects = (node) => {
            if (node instanceof Obj) {
                for (const child of Array.from(node, pair => pair[1]))
                    closeObjects(child);
                const kind = node.get('type')?.getValueKind();
                let isObject;
                if (kind === 'String')
                    isObject = n(node.get('type')).getValue(nativeJsonDomTypes.string) === 'object';
                else {
                    const types = node.get('type');
                    isObject = types instanceof Arr && any(types, value => value?.getValue(nativeJsonDomTypes.string) === 'object');
                }
                const properties = isObject ? node.get('properties') : null;
                if (isObject && properties instanceof Obj) {
                    node.set('additionalProperties', Value.create(false, nativeJsonDomTypes.boolean));
                    node.set('required', required(properties));
                }
            }
            else if (node instanceof Arr)
                for (const child of node)
                    closeObjects(child);
        };
        closeObjects(schema);
        const props = n(schema.get('properties')).asObject();
        if (agentType() !== Types.AkAgent) {
            props.remove('copilotDeployments');
            schema.set('required', required(props));
            const draft = n(props.get('draft')).asObject();
            n(draft.get('properties')).asObject().remove('accessAppResourceSources');
            draft.set('required', required(n(draft.get('properties')).asObject()));
        }
        p.FormReportCompletion.ConfigureDraftSchema(n(props.get('draft')).asObject(), agentType() === Types.FormReport, p.HashContext);
        p.DataReportCompletion.ConfigureDraftSchema(n(props.get('draft')).asObject(), agentType() === Types.DataReport, p.HashContext);
        configureCompleteNativeReportViewDraftSchema(n(props.get('draft')).asObject(), oneOf(agentType(), [Types.FormReport, Types.DataReport]), p.HashContext);
        if (!oneOf(agentType(), [Types.Dashboard, Types.FormReport, Types.DataReport])) {
            const draft = n(props.get('draft')).asObject();
            n(draft.get('properties')).asObject().remove('componentPermissions');
            draft.set('required', required(n(draft.get('properties')).asObject()));
        }
        else {
            const permissions = n(get(props, ['draft', 'properties', 'componentPermissions'])).asObject(), fields = n(permissions.get('properties')).asObject(), dashboard = agentType() === Types.Dashboard;
            if (dashboard) {
                fields.remove('breakInherit');
                fields.remove('export');
            }
            else
                fields.remove('isRestricted');
            n(get(fields, ['directGrants', 'items', 'properties', 'role'])).set('enum', new Arr((dashboard ? ['Read'] : ['Read', 'Manage']).map(text), undefined, p.HashContext));
            permissions.set('required', required(fields));
        }
        if (!oneOf(agentType(), [Types.DataList, Types.DocumentLibrary])) {
            const draft = n(props.get('draft')).asObject();
            n(draft.get('properties')).asObject().remove('dataListPermissions');
            draft.set('required', required(n(draft.get('properties')).asObject()));
        }
        if (agentType() !== Types.ApprovalWorkflow) {
            const draft = n(props.get('draft')).asObject();
            n(draft.get('properties')).asObject().remove('workflowPermissions');
            draft.set('required', required(n(draft.get('properties')).asObject()));
        }
        if (!oneOf(agentType(), [Types.ApprovalWorkflow, Types.ScheduledWorkflow])) {
            const draft = n(props.get('draft')).asObject(), fields = n(draft.get('properties')).asObject();
            fields.remove('workflowKey');
            fields.remove('workflowReportSource');
            draft.set('required', required(fields));
        }
        if (!NativeDesignPlanPublicationPolicy.Supports(agentType())) {
            const draft = n(props.get('draft')).asObject();
            n(draft.get('properties')).asObject().remove('skipPublish');
            draft.set('required', required(n(draft.get('properties')).asObject()));
        }
        const status = optional(props, ['requirements', 'items', 'properties', 'status']);
        if (status instanceof Obj)
            status.set('enum', new Arr(['user-stated', 'answered', 'assumption'].map(text), undefined, p.HashContext));
        const planDraft = n(props.get('draft')).asObject(), draftProperties = n(planDraft.get('properties')).asObject();
        const child = optional(draftProperties, ['children', 'items']);
        if (child instanceof Obj && child.get('properties') instanceof Obj) {
            const childProperties = n(child.get('properties')).asObject();
            if (agentType() === Types.App)
                n(childProperties.get('servicePortalOperation')).set('enum', new Arr([text('create'), text('update'), null], undefined, p.HashContext));
            else {
                childProperties.remove('servicePortalOperation');
                child.set('required', required(childProperties));
            }
        }
        if (agentType() === Types.App) {
            const connectionSource = p.Query.SingleOrDefault(n(p.ResourceSnapshot(context)).Resources, resource => n(resource).RelativePath === 'schemas/app/connection/schema.json');
            if (connectionSource !== null) {
                const type = n(get(n(Node.parse(connectionSource.Content, undefined, {}, p.HashContext)), ['properties', 'Type']));
                const connectionType = n(get(draftProperties, ['children', 'items', 'properties', 'connectionType'])).asObject(), values = n(type.get('enum')).deepClone().asArray();
                values.add(null);
                connectionType.set('enum', values);
                connectionType.set('description', text('Required for new Connections; null for edits, deletions and other resource kinds. ' + n(type.get('description')).getValue(nativeJsonDomTypes.string)));
            }
        }
        if (agentType() === Types.Connection) {
            const selection = p.ConnectionSelection(context) ?? invalid('Initialize the fixed Connection operation before declaring the completion tool.');
            if (selection.IsDeletion)
                draftProperties.remove('connectionConfiguration');
            else
                draftProperties.set('connectionConfiguration', p.ConnectionInputSchema.Build(selection, n(draftProperties.get('connectionConfiguration')).asObject()));
        }
        else
            draftProperties.remove('connectionConfiguration');
        if (agentType() === Types.ServicePortal) {
            draftProperties.set('servicePortalSections', NativeServicePortalSections.Schema(p.HashContext));
            draftProperties.set('servicePortalStatus', new Obj([['type', new Arr([text('integer'), text('null')], undefined, p.HashContext)], ['enum', new Arr([integer(0), integer(1), null], undefined, p.HashContext)],
                ['description', text("Portal Status: 0 Disabled, 1 Enabled. Null defaults to 1 on creation and preserves the existing Status on update. Match the plan's business decision.")]], undefined, p.HashContext));
            draftProperties.set('servicePortalType', new Obj([['type', new Arr([text('integer'), text('null')], undefined, p.HashContext)], ['enum', new Arr([integer(1), integer(2), null], undefined, p.HashContext)],
                ['description', text("Portal Type: 1 Public, 2 Private. Null defaults to 1 on creation and preserves the existing Type on update. Match the plan's business decision.")]], undefined, p.HashContext));
            draftProperties.set('servicePortalDomain', new Obj([['type', new Arr([text('string'), text('null')], undefined, p.HashContext)],
                ['description', text('Exact user-confirmed domain: required on creation; null preserves the existing domain on update. ' + NativeServicePortalDomain.Rules + ' Engine validates before freezing the plan; do not invent a replacement.')]], undefined, p.HashContext));
        }
        else {
            draftProperties.remove('servicePortalSections');
            draftProperties.remove('servicePortalDomain');
            draftProperties.remove('servicePortalType');
            draftProperties.remove('servicePortalStatus');
        }
        planDraft.set('required', required(draftProperties));
        return schema.toJsonString();
    }
}
