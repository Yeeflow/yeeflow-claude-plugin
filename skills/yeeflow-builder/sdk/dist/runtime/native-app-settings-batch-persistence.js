import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { getRequiredApplicationScopeFromToolContext, nativeApplicationScopeEquals, nativeApplicationScopeJsonType, NativeAppSettingsInputSchema, NativeAppSharedSettingsBatch, NativeAppSharedResources, NativeAppSharedResourceSnapshot, NativeAppSettingsInputException, NativeAppSettingsRecordBinding, NativeAppSettingsPreparedBatch, NativeAppSettingsSavePhase, NativeAppMenusAssembly, NativeAppMenusDefinition, NativeAppMenuResource, NativeAppConfigurationSupport, NativeAppAppearanceAssembly, NativeAppStylesPersistence, NativeAppSettingsPersistenceSupport, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types, nativeListObject as n, nativeListEnumerable as sequence, compileNativeJsonSchemaRaw } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const receiptType = { kind: 'object', name: 'AppSettingsBatchPersistence.Receipt', members: [
        { name: 'section', type: { kind: 'string' } }, { name: 'status', type: { kind: 'string' } },
        { name: 'scope', type: nativeApplicationScopeJsonType }, { name: 'recordCount', type: { kind: 'int32' } },
    ] };
/** Entire original AppSettingsBatchPersistence and both partials. The same context and actual dependency instances are retained. */
export class NativeAppSettingsBatchPersistence {
    Context;
    Bindings;
    constructor(Context, Bindings) {
        this.Context = Context;
        this.Bindings = Bindings;
    }
    get Scope() { return getRequiredApplicationScopeFromToolContext(this.Context); }
    get Host() { return n(this.Context.HostServices).AppResources ?? invalid('Application persistence is unavailable.'); }
    get P() { return this.Bindings.Primitives; }
    async PrepareAsync(section, data, ct) {
        this.Bindings.InputSchema.Validate(this.Context, section, data);
        if (section === 'user-groups' || section === 'metadata' || section === 'tags')
            await this.ReadAppAsync(ct);
        switch (section) {
            case 'app-info': return this.Batch(await this.PrepareInfoAsync(data, ct), this.P.AppType);
            case 'layout': return await this.PrepareLayoutAsync(data, ct);
            case 'styles': return this.Batch(await this.PrepareStylesAsync(data, ct), this.P.ThemeType);
            case 'user-groups': {
                const existing = await this.Host.GetAppGroupsAsync(ct), changes = this.Read(data, this.P.GroupsChangesType);
                const nextId = this.Context.IdGenerator.NextId.bind(this.Context.IdGenerator);
                const groups = this.Bindings.SharedBatch.Groups(existing, changes, nextId);
                if ([...sequence(groups.Bindings)].some(binding => n(binding).Ref !== null)) {
                    const shared = await this.Context.SharedResources.ReadAsync(ct);
                    for (const binding of sequence(groups.Bindings))
                        if (n(binding).Ref !== null) {
                            const prior = this.P.SingleOrDefault(sequence(shared.Resources), resource => n(resource).Ref === binding.Ref);
                            if (prior !== null && (prior.Type !== 'usergroup' || prior.Id !== binding.Id || !nativeApplicationScopeEquals(prior.Scope, this.Scope)))
                                throw new NativeAppSettingsInputException(binding.InputPath, 'The group ref is already bound to another saved resource; no host save was performed.');
                        }
                }
                this.ValidateShared(new NativeAppSharedResourceSnapshot(this.Scope, section, groups.Records));
                return this.Batch(groups.Records, this.P.GroupsType, groups.Bindings);
            }
            case 'metadata': {
                const existing = await this.Host.GetAppMetadatasAsync(ct), changes = this.Read(data, this.P.MetadataChangesType);
                const nextId = this.Context.IdGenerator.NextId.bind(this.Context.IdGenerator), metadata = this.Bindings.SharedBatch.Metadata(existing, changes, nextId);
                this.ValidateShared(new NativeAppSharedResourceSnapshot(this.Scope, section, null, metadata.Records));
                return this.Batch(metadata.Records, this.P.MetadataType, metadata.Bindings);
            }
            case 'tags': {
                const existing = await this.Host.GetAppTagsAsync(ct), changes = this.Read(data, this.P.TagsChangesType);
                const nextId = this.Context.IdGenerator.NextId.bind(this.Context.IdGenerator), tags = this.Bindings.SharedBatch.Tags(existing, changes, nextId);
                this.ValidateShared(new NativeAppSharedResourceSnapshot(this.Scope, section, null, null, tags.Records));
                return this.Batch([...sequence(tags.Records)].filter(category => n(category).ID > 0n), this.P.TagsType, tags.Bindings);
            }
            default: throw new NativeAppSettingsInputException('$.section', 'Unsupported application settings classification.');
        }
    }
    async SaveAsync(value, requestOrToken, token) {
        if (typeof value !== 'string') {
            const operation = value, ct = requestOrToken;
            this.RequireScope(operation);
            operation.ValidateStored();
            if (operation.Phase !== NativeAppSettingsSavePhase.Saving)
                invalid('Only a durably claimed settings batch may call the host.');
            return await this.SaveAsync(n(operation.Identity).Section, operation.PreparedDefinition, ct);
        }
        const section = value, request = requestOrToken, ct = token;
        switch (section) {
            case 'app-info':
            case 'layout': {
                const app = this.Read(request, this.P.AppType);
                this.ValidateScope(app);
                const receipt = await this.Host.SaveAppAsync(app, ct);
                if (n(receipt).AppId !== this.Scope.AppId || receipt.ListSetId !== this.Scope.ListSetId || receipt.Name !== app.Title)
                    invalid('The application receipt differs from the submitted application identity.');
                break;
            }
            case 'styles': {
                const theme = this.Read(request, this.P.ThemeType), savedTheme = this.Bindings.Styles.Find(await this.Host.SaveAppThemesAsync([theme], ct), this.Scope);
                if (savedTheme === null || !this.Equivalent(this.P.SerializeToElement(savedTheme, this.P.ThemeType, 'context'), request))
                    invalid('The host returned a different application theme.');
                break;
            }
            case 'user-groups':
                this.CheckReceipt(await this.Host.SaveAppGroupsAsync(this.Read(request, this.P.GroupsType), ct), this.P.GroupsType, request);
                break;
            case 'metadata':
                this.CheckReceipt(await this.Host.SaveAppMetadatasAsync(this.Read(request, this.P.MetadataType), ct), this.P.MetadataType, request);
                break;
            case 'tags':
                this.CheckReceipt(await this.Host.SaveAppTagsAsync(this.Read(request, this.P.TagsType), ct), this.P.TagsType, request);
                break;
            default: invalid('The settings request has an unsupported section.');
        }
        return this.Receipt(section, request);
    }
    async VerifyAsync(operation, ct) {
        this.RequireScope(operation);
        let current;
        switch (n(operation.Identity).Section) {
            case 'app-info':
            case 'layout':
            case 'permissions':
                current = await this.Host.GetAppAsync(ct);
                break;
            case 'styles':
                current = this.Bindings.Styles.Find(await this.Host.GetAppThemesAsync(ct), this.Scope);
                break;
            case 'user-groups':
                current = await this.Host.GetAppGroupsAsync(ct);
                break;
            case 'metadata':
                current = await this.Host.GetAppMetadatasAsync(ct);
                break;
            case 'tags':
                current = [...sequence(await this.Host.GetAppTagsAsync(ct))].filter(category => n(category).ID > 0n);
                break;
            default: invalid('The fixed request has an unsupported section.');
        }
        return current !== null && this.Equivalent(this.P.SerializeObjectToElement(current, 'context'), operation.PreparedDefinition) ? this.ReceiptOperation(operation) : null;
    }
    ReceiptOperation(operation) { return this.Receipt(n(operation.Identity).Section, operation.PreparedDefinition); }
    Receipt(section, request) {
        return this.P.SerializeReceipt({ section, status: 'saved', scope: this.Scope, recordCount: request.valueKind === 'Array' ? request.getArrayLength() : 1 }, receiptType, 'context');
    }
    RequireScope(operation) {
        if (n(n(operation).Identity).TenantId !== n(this.Context.Task).TenantId || !nativeApplicationScopeEquals(operation.Identity.Application, this.Scope))
            invalid('The fixed settings request belongs to another application.');
    }
    CheckReceipt(records, type, request) {
        if (!this.Equivalent(this.P.SerializeToElement(records, type, 'context'), request))
            invalid('The host shared-resource receipt differs from the submitted batch.');
    }
    Equivalent(current, prepared) { return this.Bindings.Support.Equivalent(current, prepared); }
    Read(element, type) { return this.P.Deserialize(element, type, 'context') ?? invalid('The typed settings request is empty.'); }
    Batch(definition, type, bindings = null) {
        return new NativeAppSettingsPreparedBatch(this.P.SerializeToElement(definition, type, 'context'), this.P.SerializeToElement(bindings ?? [], this.P.BindingsType, 'context'));
    }
    ValidateShared(snapshot) { this.Bindings.SharedResources.Validate(this.Context, snapshot); }
    async ReadAppAsync(ct) {
        const app = await this.Host.GetAppAsync(ct) ?? invalid('The bound application does not exist; settings cannot create an application.');
        this.ValidateScope(app);
        return app;
    }
    ValidateScope(app) {
        if (this.P.FormatInt64Invariant(n(app).ID) !== this.Scope.ListSetId || isBuilderWhitespace(app.Title ?? ''))
            invalid('The application definition differs from its trusted host scope.');
    }
    ValidateOutput(section, definition) {
        const compiled = compileNativeJsonSchemaRaw(this.Bindings.InputSchema.Required(this.Context, section));
        const result = compiled.evaluateHierarchyText(this.P.SerializeObjectToElement(definition, 'context').getRawText());
        if (!result.valid)
            throw new NativeAppSettingsInputException('$.data', 'The complete ' + section + ' definition does not match its schema.');
    }
    async PrepareInfoAsync(data, ct) {
        const changes = this.Read(data, this.P.InfoChangesType), app = await this.ReadAppAsync(ct);
        let layoutView = app.LayoutView;
        const icon = changes.IconUrl;
        if (icon !== null && this.P.TrimStart(icon).startsWith('{')) {
            const value = this.P.DeserializeElementDefault(icon);
            if (value.valueKind !== 'Object' || [...value.enumerateObject()].length !== 3 || ['b', 'i', 'c'].some(key => {
                const field = value.tryGetProperty(key);
                return field === undefined || field.valueKind !== 'String' || isBuilderWhitespace(n(field.getString()));
            }))
                throw new NativeAppSettingsInputException('$.data.IconUrl', 'Icon configuration requires nonempty b, i and c strings.');
            const background = n(value.getProperty('b').getString());
            if (!this.P.EqualsOrdinalIgnoreCase(background, this.Bindings.Support.ReadIconBackground(app.IconUrl))) {
                const layout = layoutView?.valueKind === 'Object' ? n(Node.parse(layoutView.getRawText(), undefined, {}, this.P.HashContext)).asObject() : new Obj([], undefined, this.P.HashContext);
                NativeAppConfigurationSupport.Merge(layout, new Obj([['attrs', new Obj([
                            ['appearance', new Obj([['bgc', Node.convertFromValue(background, Types.string)]], undefined, this.P.HashContext)],
                            ['navigator-menu', new Obj([['bgc', Node.convertFromValue(background, Types.string)]], undefined, this.P.HashContext)],
                        ], undefined, this.P.HashContext)]], undefined, this.P.HashContext));
                const settings = layout.get('settings');
                if (settings instanceof Obj)
                    settings.set('background', Node.convertFromValue(background, Types.string));
                layoutView = this.P.SerializeNodeDefault(layout);
            }
        }
        return { ...app, Title: changes.Title === null ? app.Title : trimBuilderWhitespace(changes.Title), Description: changes.Description === null ? app.Description : isBuilderWhitespace(changes.Description) ? null : trimBuilderWhitespace(changes.Description), IconUrl: changes.IconUrl ?? app.IconUrl, LayoutView: layoutView };
    }
    async PrepareStylesAsync(data, ct) {
        this.Read(data, this.P.StylesChangesType);
        const app = await this.ReadAppAsync(ct);
        const current = this.Bindings.Styles.Find(await this.Host.GetAppThemesAsync(ct), this.Scope) ?? this.Bindings.Styles.Find(app.Themes, this.Scope);
        const theme = current ?? { ID: this.Scope.AppCategory, Type: 0, Name: 'application style', Description: null, Config: null, Ext: null };
        const patch = n(Node.parse(data.getRawText(), undefined, {}, this.P.HashContext)).asObject(), control = patch.get('controlDefaultId')?.getValue(Types.string);
        patch.remove('controlDefaultId');
        let config;
        if (theme.Config?.valueKind === 'Object') {
            config = n(Node.parse(theme.Config.getRawText(), undefined, {}, this.P.HashContext)).asObject();
            NativeAppConfigurationSupport.Merge(config, patch);
        }
        else {
            if (current !== null || !compileNativeJsonSchemaRaw(this.Bindings.InputSchema.Required(this.Context, 'styles')).evaluateHierarchyText(this.P.SerializeNodeDefault(patch).getRawText()).valid)
                throw new NativeAppSettingsInputException('$.data', 'The current application style could not be read. A partial update would reset existing settings.');
            config = patch;
        }
        let extension = theme.Ext;
        if (control != null && control !== this.Bindings.Styles.Project(theme)?.ControlDefaultId) {
            const schema = n(Node.parse(this.Bindings.InputSchema.Required(this.Context, 'styles'), undefined, {}, this.P.HashContext));
            const allowed = schema.get('$defs')?.get('systemControlStyleId')?.get('enum');
            if (!(allowed instanceof Arr) || ![...allowed].some(item => item?.getValue(Types.string) === control))
                throw new NativeAppSettingsInputException('$.data.controlDefaultId', 'Choose a supported system control style.');
            const ext = extension === null || extension.valueKind === 'Null' ? new Obj([], undefined, this.P.HashContext) : Node.parse(extension.getRawText(), undefined, {}, this.P.HashContext);
            const extObject = ext instanceof Obj ? ext : invalid('The application theme extension is not an object.');
            extObject.set('controlDefaultId', Node.convertFromValue(control, Types.string));
            extension = this.P.SerializeNodeDefault(extObject);
        }
        const output = { ...n(this.P.Deserialize(this.P.SerializeNodeDefault(config), this.P.StylesType, 'context')), ControlDefaultId: control ?? this.Bindings.Styles.Project(theme)?.ControlDefaultId ?? null };
        this.ValidateOutput('styles', output);
        return { ...theme, Config: this.P.SerializeNodeDefault(config), Ext: extension };
    }
    async PrepareLayoutAsync(data, ct) {
        const changes = this.Read(data, this.P.LayoutChangesType), app = await this.ReadAppAsync(ct);
        const layout = app.LayoutView?.valueKind === 'Object' ? n(Node.parse(app.LayoutView.getRawText(), undefined, {}, this.P.HashContext)).asObject() : new Obj([], undefined, this.P.HashContext);
        const bindings = [], suppliedAttrs = data.tryGetProperty('attrs');
        if (suppliedAttrs !== undefined) {
            const baseline = layout.get('attrs') instanceof Obj ? layout.get('attrs') : new Obj([], undefined, this.P.HashContext);
            const attrs = n(Node.parse(suppliedAttrs.getRawText(), undefined, {}, this.P.HashContext)).asObject();
            const border = attrs.get('navigator-menu')?.get('border');
            if (border instanceof Obj) {
                const borderType = border.get('type');
                if (borderType instanceof Value) {
                    const borderName = borderType.tryGetValue(Types.string);
                    if (borderName.success) {
                        const nativeType = NativeAppSettingsInputSchema.NavigationBorderTypes.get(borderName.value);
                        if (nativeType !== undefined)
                            border.set('type', Node.convertFromValue(nativeType, Types.string));
                    }
                }
            }
            const seen = new Set();
            for (const collection of ['CustomColors', 'CustomFonts']) {
                const supplied = attrs.get(collection);
                if (!(supplied instanceof Arr))
                    continue;
                const old = baseline.get(collection) instanceof Arr ? baseline.get(collection) : new Arr(), merged = old.deepClone().asArray();
                for (let index = 0; index < supplied.count; index++) {
                    const item = n(supplied.getAt(index)).asObject(), id = item.get('id')?.getValue(Types.string);
                    const path = `$.data.attrs.${collection}[${this.P.FormatCurrentCultureInt32(index)}]`;
                    if (id != null) {
                        if (seen.has(id))
                            throw new NativeAppSettingsInputException(path + '.id', 'A color/font ID appears more than once in this batch.');
                        seen.add(id);
                    }
                    const previous = this.P.SingleOrDefault((function* () { for (const record of old)
                        if (record instanceof Obj)
                            yield record; })(), record => record.get('id')?.getValue(Types.string) === (id ?? undefined));
                    if (id != null && previous === null)
                        throw new NativeAppSettingsInputException(path + '.id', 'An existing color/font ID is unavailable.');
                    const record = previous?.deepClone().asObject() ?? new Obj([['id', Node.convertFromValue(this.P.NewGuidToString(), Types.string)]], undefined, this.P.HashContext);
                    NativeAppConfigurationSupport.Merge(record, item);
                    if (previous === null)
                        merged.add(record);
                    else
                        merged.setAt([...old].findIndex(value => value === previous), record);
                    bindings.push(new NativeAppSettingsRecordBinding(path, n(record.get('id')).getValue(Types.string), previous === null));
                }
                attrs.set(collection, merged);
            }
            const canonical = this.P.Deserialize(this.P.SerializeNodeDefault(attrs), this.P.AppearanceType, 'context');
            const assembled = this.Bindings.Appearance.Assemble(this.P.SerializeToElement(canonical, this.P.AppearanceType, 'context'), data.getProperty('defaultLabels'), this.P.DeserializeNode(baseline, this.P.AppearanceType, 'context'), this.Bindings.InputSchema.Required(this.Context, 'appearance'));
            const patch = n(Node.parse(assembled.getRawText(), undefined, {}, this.P.HashContext)).asObject();
            for (const collection of ['CustomColors', 'CustomFonts']) {
                const normalized = patch.get(collection), original = baseline.get(collection);
                if (normalized instanceof Arr && original instanceof Arr)
                    patch.set(collection, this.Bindings.Support.PreserveRecordExtensions(original, normalized, 'id'));
            }
            NativeAppConfigurationSupport.Merge(baseline, patch);
            layout.set('attrs', baseline.deepClone());
        }
        const changesMenus = changes.Sort !== null || changes.SortVer !== null || changes.Closeautoadd !== null || changes.RemoveEmptyMenuGroupIds !== null;
        if (changesMenus) {
            const before = n(this.P.DeserializeNode(layout, this.P.LayoutType, 'context'));
            const previous = new NativeAppMenusDefinition({ Sort: before.Sort ?? [], SortVer: before.SortVer ?? 1, Closeautoadd: before.Closeautoadd ?? false });
            const resources = this.P.NewMenuResourceDictionary();
            const include = (menus) => {
                for (const value of sequence(menus)) {
                    const menu = n(value);
                    if (menu.Type.valueKind === 'Number' && menu.ListID !== null && !isBuilderWhitespace(menu.Title ?? ''))
                        this.P.SetMenuResource(resources, menu.ListID, new NativeAppMenuResource({ ListID: menu.ListID, Type: this.P.GetElementInt32(menu.Type), Title: menu.Title }));
                    if (menu.List !== null)
                        include(menu.List);
                }
            };
            include(previous.Sort);
            const savedResourceIds = new Set(resources.keys()), references = [];
            const requested = (menus) => {
                for (const value of sequence(menus)) {
                    const menu = n(value);
                    if (menu.Type.valueKind === 'Number' && menu.ListID !== null) {
                        const saved = resources.get(menu.ListID);
                        if (saved === undefined || saved.Type !== this.P.GetElementInt32(menu.Type) || isBuilderWhitespace(saved.Title ?? ''))
                            references.push(new NativeAppMenuResource({ ListID: menu.ListID, Type: this.P.GetElementInt32(menu.Type) }));
                    }
                    if (menu.List !== null)
                        requested(menu.List);
                }
            };
            requested(changes.Sort ?? []);
            if (references.length > 0) {
                const requestedResources = [...this.P.DistinctMenuReferences(references)], actual = await this.Host.ResolveAppMenuResourcesAsync(requestedResources, ct);
                for (const reference of requestedResources) {
                    const resource = this.P.SingleOrDefault(sequence(actual), item => n(item).ListID === reference.ListID && item.Type === reference.Type);
                    if (resource === null || isBuilderWhitespace(resource.Title ?? ''))
                        throw new NativeAppSettingsInputException('$.data.sort', 'The requested menu resource is unavailable in this application.');
                    this.P.SetMenuResource(resources, resource.ListID, resource);
                }
            }
            const patch = new Obj([], undefined, this.P.HashContext);
            for (const key of ['sort', 'sortVer', 'closeautoadd']) {
                const value = data.tryGetProperty(key);
                if (value !== undefined)
                    patch.set(key, Node.parse(value.getRawText(), undefined, {}, this.P.HashContext));
            }
            const defaultDisplayNames = (entries) => {
                for (const entry of entries)
                    if (entry instanceof Obj) {
                        const type = entry.get('Type');
                        if (type instanceof Value && type.tryGetValue(Types.int32).success) {
                            const id = entry.get('ListID')?.getValue(Types.string);
                            if (id != null && entry.get('DisplayName') === null && !this.Bindings.Support.HasExistingDisplayName(previous.Sort, id))
                                entry.set('DisplayName', Node.convertFromValue(this.P.GetMenuResource(resources, id).Title, Types.string));
                        }
                        const children = entry.get('list');
                        if (children instanceof Arr)
                            defaultDisplayNames(children);
                    }
            };
            const bindMenuIds = (entries, existingEntries, path) => {
                for (let index = 0; index < entries.count; index++) {
                    const entry = n(entries.getAt(index)).asObject(), inputPath = `${path}[${this.P.FormatCurrentCultureInt32(index)}]`;
                    let id = entry.get('ID')?.getValue(Types.string);
                    const listId = entry.get('ListID')?.getValue(Types.string);
                    const prior = this.P.SingleOrDefault(sequence(existingEntries), item => id != null ? n(item).ID === id : listId != null && n(item).ListID === listId);
                    if (id != null && prior === null)
                        throw new NativeAppSettingsInputException(inputPath + '.ID', 'An existing menu ID is unavailable at this location.');
                    const type = entry.get('Type');
                    if (type?.getValueKind() === 'String') {
                        const name = type.getValue(Types.string);
                        if (name === 'link' || name === 'classes') {
                            id ??= this.P.NewGuidToString();
                            entry.set('ID', Node.convertFromValue(id, Types.string));
                        }
                    }
                    bindings.push(new NativeAppSettingsRecordBinding(inputPath, listId ?? id ?? null, prior === null && (listId == null || !savedResourceIds.has(listId))));
                    const children = entry.get('list');
                    if (children instanceof Arr)
                        bindMenuIds(children, prior?.List ?? [], inputPath + '.list');
                }
            };
            if (patch.count === 0)
                patch.set('sort', new Arr());
            const requestedMenus = patch.get('sort');
            if (requestedMenus instanceof Arr) {
                bindMenuIds(requestedMenus, previous.Sort, '$.data.sort');
                defaultDisplayNames(requestedMenus);
            }
            const output = this.Bindings.Menus.Assemble(this.P.SerializeNodeDefault(patch), previous, [...resources.values()], this.Scope, this.Bindings.InputSchema.Required(this.Context, 'menus'), changes.ReorderMenus !== true);
            const menus = n(this.P.SerializeToNode(output, this.Bindings.Menus.Primitives.MenusType, 'context')).asObject(), old = layout.get('sort');
            if (old instanceof Arr)
                menus.set('sort', this.Bindings.Support.PreserveRecordExtensions(old, n(menus.get('sort')).asArray(), 'ListID', 'ID', [...this.Bindings.Menus.Flatten(old)]));
            NativeAppConfigurationSupport.Merge(layout, menus);
        }
        if (changes.RemoveEmptyMenuGroupIds !== null) {
            const rows = layout.get('sort') instanceof Arr ? layout.get('sort') : new Arr(), entries = [...this.Bindings.Menus.Flatten(rows)];
            for (const id of changes.RemoveEmptyMenuGroupIds) {
                const group = this.P.SingleOrDefault(entries, entry => entry.get('ID')?.getValue(Types.string) === id && entry.get('Type')?.getValueKind() === 'String' && entry.get('Type').getValue(Types.string) === 'classes');
                const children = group?.get('list');
                if (!(children instanceof Arr) || children.count !== 0 || !(group.parent instanceof Arr))
                    throw new NativeAppSettingsInputException('$.data.removeEmptyMenuGroupIds', 'Only an existing empty navigation menu group can be removed.');
                group.parent.remove(group);
            }
        }
        if (changes.CustomCss !== null)
            layout.set('customcss', Node.convertFromValue(changes.CustomCss, Types.string));
        this.ValidateOutput('layout', this.P.SerializeNodeDefault(layout));
        const attrsOutput = layout.get('attrs');
        if (changes.Attrs !== null && attrsOutput instanceof Obj)
            this.ValidateOutput('appearance', this.P.DeserializeNode(attrsOutput, this.P.AppearanceType, 'context'));
        if (changesMenus && layout.get('sort') !== null) {
            const output = n(this.P.DeserializeNode(layout, this.P.LayoutType, 'context'));
            this.ValidateOutput('menus', new NativeAppMenusDefinition({ Sort: output.Sort ?? [], SortVer: output.SortVer ?? 1, Closeautoadd: output.Closeautoadd ?? false }));
        }
        return this.Batch({ ...app, LayoutView: this.P.SerializeNodeDefault(layout) }, this.P.AppType, bindings);
    }
}
