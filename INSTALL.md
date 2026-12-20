# Yeeflow Claude Chat plugin and Skills 2.0.0-rc.59 (production)

In Customize > Plugins > Upload plugin, upload the *-plugin.zip directly.
It has .claude-plugin/plugin.json and skills/ at the archive root, with both
Yeeflow skills and one complete SDK in Builder. Do not ZIP the release directory or
add a containing folder around the plugin files.

For Customize > Skills > Create skill > Upload a skill, upload each
*-yeeflow-builder.zip and *-yeeflow-worker.zip separately. Each has one skill
folder at its root. Builder includes its SDK, launcher and lock. Worker includes
its instructions and routing table. Use one installation route
to avoid duplicate skills. Enable the installed components and enable Code execution for Builder.
Do not upload the Claude Code install ZIP, copy only SKILL.md, or remove sdk/.
Disable the old components and verify actual release status before resuming.

The plugin ZIP includes the production Yeeflow remote MCP definition.
Connect and authenticate it in Claude when prompted. Standalone Skill ZIPs
require an existing authorized connector. No credentials are included. Builder requires actual
code execution and Node 22+. Worker uses the connector directly. The SDK launch works without Claude Code CLI or
CLAUDE_PLUGIN_ROOT. Match manifest version/environment and hashes, not file sizes.
All Runs and outputs belong to a task project outside the skill directory.
