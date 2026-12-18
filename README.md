# `@jjingofaroukk/opicalc-mcp`

Official **Model Context Protocol (MCP)** server for the **OpiCalc Clinical & Drug API**.

Gives AI assistants (Claude Desktop, Cursor, Antigravity, VS Code Copilot) direct access to:
- `search_drugs` & `get_drug_monograph` (7,953+ structured monographs)
- `check_drug_interaction`, `get_interactions_for_drug`, & `screen_medication_list` (191k+ interaction records)
- `search_calculators`, `get_calculator_schema`, & `compute_calculator` (1,602+ searchable calculator pages; 161 compute implementations)
- `search_clinical_guidelines` (national & society guidelines)

## Setup

Get a free API key at [opicalc.com/developers](https://www.opicalc.com/developers?utm_source=npm&utm_medium=developer_referral&utm_campaign=api_sdk_release_2026q4&utm_content=mcp_readme). This package runs locally over stdio and uses your own OpiCalc key; endpoint access depends on your OpiCalc plan. Keep the key in your local MCP client configuration, never commit that configuration, and use synthetic examples while evaluating.

Calculator results include a source reference, stated limitations, and a `not_independently_validated` status. Check the formula, units, population and local guidance before clinical use. Do not send patient data unless your organization has separately confirmed the applicable data rights, privacy terms and safeguards.

Add to your MCP client config (e.g. Claude Desktop `claude_desktop_config.json`, Cursor `.cursor/mcp.json`, or Antigravity MCP settings):

```json
{
  "mcpServers": {
    "opicalc": {
      "command": "npx",
      "args": ["-y", "@jjingofaroukk/opicalc-mcp"],
      "env": {
        "OPICALC_API_KEY": "opc_live_YOUR_API_KEY"
      }
    }
  }
}
```

## License

MIT — [OpiCalc](https://www.opicalc.com)
