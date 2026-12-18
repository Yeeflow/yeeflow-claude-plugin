export class NativeServicePortalListFormsResource {
    static Type = 'listforms';
    static GetCategory(appId, listId, primitives) {
        return primitives.FormatInt32Invariant(appId) + '_' + primitives.FormatInt64Invariant(listId);
    }
    static IsCategory(category, primitives) {
        if (category === null)
            return false;
        const separator = category.indexOf('_');
        if (separator <= 0)
            return false;
        const appId = primitives.TryParseInt32InvariantNone(category.slice(0, separator));
        if (!appId.Success || appId.Value <= 0)
            return false;
        const listId = primitives.TryParseInt64InvariantNone(category.slice(separator + 1));
        return listId.Success && listId.Value > 0n;
    }
}
export const NativeServicePortalResourceConstants = {
    PortalSource: { Category: 'portal', Type: 'resource' }, Menus: { Category: 'portal', Type: 'menus' },
    ListForms: NativeServicePortalListFormsResource,
    CustomPages: { Category: 'custompage', Config: 'Config', LoginPage: 'LoginPage', SignUpPage: 'SignUpPage', CheckEmailPage: 'CheckEmailPage',
        PwdRecoveryPage: 'PwdRecoveryPage', ResetPwdPage: 'ResetPwdPage', ChangePwdPage: 'ChangePwdPage' },
    Declared: { Notifications: { Category: 'notifications', Invite: 'Email_Invite', ResetPwd: 'Email_ResetPwd', SignUpNotifyAdmin: 'Email_SignUpNotifyAdmin' },
        CustomerPage: { Category: 'customer_page', Config: 'Config', Login: 'Login', Signup: 'Signup', ResetPwd: 'ResetPwd' } },
};
