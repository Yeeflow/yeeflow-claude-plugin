// Development default. The packager binds this module to the selected trusted profile.
export const product = Object.freeze({
    id: 'yeeflow',
    connector: 'yeeflow_mcp',
    plugins: Object.freeze({ codex: 'yeeflow-app-builder', claude: 'yeeflow', workbuddy: 'yeeflow-business-expert' }),
    endpoints: Object.freeze({ uat: 'https://uat.yeeflow.cn/openapi/v1/mcp', production: 'https://api.yeeflow.com/v1/mcp' })
});
