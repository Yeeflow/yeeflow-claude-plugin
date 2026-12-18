import { trimBuilderWhitespace } from '../contracts/text.js';
import { NativeConnectionCredentialCardCore, nativeListObject as n } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
/** Entire original ConnectionCredentialCard, reusing the sole runtime-state request/form/operation DTOs. */
export class NativeConnectionCredentialCard {
    Bindings;
    static ManagementToolName = 'manage_app_connection';
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Request(context, reference, definition, missing, direct = null, questions = null) {
        const b = this.Bindings, p = b.Primitives, chatId = b.Task(context).ChatId;
        if (chatId === null || chatId <= 0n)
            return NativeToolExecutionResult.Reject('connection_credentials_require_chat', 'Connection credentials require a Chat.');
        const config = p.NullableElementValue(n(definition).Config);
        const read = (name) => { const value = config.tryGetProperty(name); return value?.valueKind === 'String' ? value.getString() : null; };
        const paths = p.NewOrdinalStringDictionary(), fields = p.NewOrdinalStringDictionary(), decisions = [];
        for (const path of n(missing)) {
            const pathValue = n(path), last = pathValue.split('/').at(-1);
            let id, label, input;
            switch (last) {
                case 'UserName':
                case 'Username':
                    [id, label, input] = ['username', 'Username', 'text'];
                    break;
                case 'Password':
                    [id, label, input] = ['password', 'Password', 'password'];
                    break;
                case 'ClientSecret':
                    [id, label, input] = ['clientSecret', 'Client secret', 'password'];
                    break;
                case 'BearerToken':
                    [id, label, input] = ['bearerToken', 'Bearer token', 'password'];
                    break;
                default:
                    [id, label, input] = ['apiKey', 'API key', 'password'];
                    break;
            }
            p.Add(paths, id, pathValue);
            p.Add(fields, id, input);
            const raw = questions === null ? null : p.GetValueOrDefault(questions, id), question = raw === null ? null : trimBuilderWhitespace(raw);
            decisions.push({ Id: id, Question: question !== null && question.length > 0 && question.length <= 200 ? question : label, Options: [], AllowSkip: true });
        }
        const form = {
            Name: definition.Name, AuthType: read('AuthenticationMethod') ?? read('GrantType') ?? 'apiKey',
            Endpoint: read('BaseUrl') ?? read('Endpoint') ?? read('TokenEndpoint'), Fields: fields,
            Operation: { PlanRef: reference, ExpiresAt: p.AddMinutes(p.UtcNow(), 30), Paths: paths, Direct: direct },
        };
        return NativeToolExecutionResult.WaitForUserInput(b.RuntimeState(context).RequestConnectionCredentials('Enter the credentials for this connection.', decisions, form));
    }
    ApplyValues(config, operation, values) {
        this.Bindings.Core.ApplyValues(config, operation, values);
    }
}
