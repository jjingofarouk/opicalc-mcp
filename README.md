# OpiCalc MCP Server

Directory submission: [ToolIndex](https://toolindex.org/).

Connect an MCP client to OpiCalc’s clinical reference API. The hosted server
uses OAuth and the connected account’s OpiCalc API key. Available operations
and usage limits depend on the account’s API plan.

## Connect to the hosted server

- Setup instructions: [mcp.opicalc.com](https://mcp.opicalc.com/)
- Streamable HTTP endpoint: `https://mcp.opicalc.com/mcp`
- [Create an OpiCalc sandbox key](https://www.opicalc.com/developers/sandbox?utm_source=github&utm_medium=developer_referral&utm_campaign=opicalc_mcp&utm_content=hosted_mcp#dashboard)
- [Official MCP Registry entry](https://registry.modelcontextprotocol.io/v0.1/servers/com.opicalc.mcp%2Fopicalc/versions/latest)

In a client that supports remote MCP and OAuth, add the endpoint as a custom
server and follow the OpiCalc consent screen. Enter your API key only on the
OpiCalc consent page. Workspace administrators may need to enable custom
connectors. Use synthetic inputs while evaluating the integration.

## Install the 1.0.1 GitHub release

The release includes an installable artifact and SHA-256 checksums. Registry releases are published separately.

```bash
npm install -g https://github.com/jjingofarouk/opicalc-mcp/releases/download/v1.0.1/jjingofaroukk-opicalc-mcp-1.0.1.tgz
```

[View release and checksums](https://github.com/jjingofarouk/opicalc-mcp/releases/tag/v1.0.1)

Official **Model Context Protocol (MCP)** server for the **OpiCalc Clinical & Drug API**.


Gives AI assistants (Claude Desktop, Cursor, Antigravity, VS Code Copilot) direct access to:
- `search_drugs` & `get_drug_monograph` (7,953+ structured monographs)
- `check_drug_interaction`, `get_interactions_for_drug`, & `screen_medication_list` (191k+ interaction records)
- `search_calculators`, `get_calculator_schema`, & `compute_calculator` (1,602+ searchable calculator pages; 161 compute implementations)
- `search_clinical_guidelines` (national & society guidelines)

## Release status

The local stdio source is version 1.0.1. The GitHub release above includes
that version as an installable tarball. The npm registry currently lists
1.0.0 as its latest version. The hosted server has a separate remote entry
in the official MCP Registry, linked above.

## Install with Homebrew

The [OpiCalc Homebrew tap](https://github.com/jjingofarouk/homebrew-opicalc)
provides the local stdio server on macOS and Linux.

```bash
brew install jjingofarouk/opicalc/opicalc-mcp
```

If Homebrew requests trust, review the tap formula first. Set
`OPICALC_API_KEY` in your MCP client environment and use `opicalc-mcp` as
the command. [Create a sandbox key](https://www.opicalc.com/developers/sandbox?utm_source=homebrew&utm_medium=developer_referral&utm_campaign=opicalc_mcp&utm_content=mcp_readme).

## Run in a container

Build locally from this checkout with `docker build -t opicalc-mcp:local .`.
The [1.0.1 release](https://github.com/jjingofarouk/opicalc-mcp/releases/tag/v1.0.1)
also includes Linux amd64 and arm64 Docker archives. Download both archives and `container-sha256.txt` to verify both, then load
the archive for your architecture.

```bash
shasum -a 256 -c container-sha256.txt
docker load -i opicalc-mcp-1.0.1-linux-amd64.tar.gz
docker run --rm -i -e OPICALC_API_KEY ghcr.io/jjingofarouk/opicalc-mcp:1.0.1
```

The archive loads a local image tag. The GHCR registry publication is a
separate step and is not implied by the tag. Set `OPICALC_API_KEY` in your
environment before running the container. The server uses standard input
and output. Do not place the key in an image or commit it.

## Run this checkout

Clone https://github.com/jjingofarouk/opicalc-mcp and run
`OPICALC_API_KEY=your_key node bin/opicalc-mcp.mjs` from the repository root.
The server communicates over standard input and output. Create a sandbox key at
https://www.opicalc.com/developers?utm_source=github&utm_medium=readme&utm_campaign=opicalc_mcp.

## Setup

Get a free API key at [opicalc.com/developers](https://www.opicalc.com/developers/sandbox?utm_source=github&utm_medium=developer_referral&utm_campaign=api_sdk_release_2026q4&utm_content=mcp_readme#dashboard). This package runs locally over stdio and uses your own OpiCalc key; endpoint access depends on your OpiCalc plan. Keep the key in your local MCP client configuration, never commit that configuration, and use synthetic examples while evaluating.

Calculator results include a source reference, stated limitations, and a `not_independently_validated` status. Check the formula, units, population and local guidance before clinical use. Do not send patient data unless your organization has separately confirmed the applicable data rights, privacy terms and safeguards.

Add to your MCP client config (e.g. Claude Desktop `claude_desktop_config.json`, Cursor `.cursor/mcp.json`, or Antigravity MCP settings). This configuration pins the GitHub release above:

```json
{
  "mcpServers": {
    "opicalc": {
      "command": "npx",
      "args": ["-y", "https://github.com/jjingofarouk/opicalc-mcp/releases/download/v1.0.1/jjingofaroukk-opicalc-mcp-1.0.1.tgz"],
      "env": {
        "OPICALC_API_KEY": "opc_live_YOUR_API_KEY"
      }
    }
  }
}
```

## Try a REST interaction lookup

For a server-side integration, create a sandbox key in the
[developer portal](https://www.opicalc.com/developers/sandbox?utm_source=github&utm_medium=developer_referral&utm_campaign=opicalc_mcp&utm_content=rest_example#dashboard).
From this checkout, run the [synthetic lookup example](examples/interaction-lookup.mjs)
with Node.js 18 or newer.

```bash
OPICALC_API_KEY="your_sandbox_key" node examples/interaction-lookup.mjs
```

The example handles HTTP errors and keeps the key in the authorization header.
An absent interaction record does not establish clinical safety. Review the
[API reference](https://www.opicalc.com/developers/docs) for response fields,
plan limits and data-handling guidance.

## Other integrations

For workflow automation, the [OpiCalc n8n node](https://github.com/jjingofarouk/opicalc-n8n) provides drug search, interaction lookup, laboratory conversion and supported calculator operations. The [n8n guide](https://www.opicalc.com/developers/integrations/n8n?utm_source=github&utm_medium=developer_referral&utm_campaign=mcp_n8n_crosslink) includes setup instructions.

## Inspect the server

From a checkout, run `node examples/inspect.mjs` to check the MCP handshake and
list the available tools without an API key. To make a sample search, set
`OPICALC_API_KEY` in your environment and run
`node examples/inspect.mjs --search`. The search uses a request from your plan.

## First drug search

After creating a sandbox key, run this from a checkout of this repository:

```bash
OPICALC_API_KEY="your_sandbox_key" node examples/inspect.mjs --search
```

The example initializes the MCP server, lists its tools and calls `search_drugs` with
`{"q":"amoxicillin","limit":2}`. It uses a real API request. A missing or invalid
key returns an error, and some other tools require a paid plan.

In your MCP client, you can also ask the assistant to use `search_drugs` to find
a drug by name. Keep your API key in the client configuration and out of prompts.

## API resources

- [Developer portal and sandbox](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=opicalc_mcp&utm_content=first_search)
- [REST API reference](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=opicalc_mcp&utm_content=rest_reference)
- [OpenAPI definition](https://www.opicalc.com/api/v1/openapi.json)
- [Medication-list screening guide](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=opicalc_mcp&utm_content=medication_guide#interactions-batch)

## License

MIT — [OpiCalc](https://www.opicalc.com)

## More integration examples

See the [OpiCalc API examples](https://github.com/jjingofarouk/opicalc-api-examples) for Postman, server-side agent tools, and laboratory and imaging requests.

## Directory listing

Find OpiCalc MCP on [TensorBlock MCP Index](https://www.tensorblock.co/mcp/servers/github-jjingofarouk-opicalc-mcp-ffc13569).


## MCP directory

[OpiCalc on Glama](https://glama.ai/mcp/servers/jjingofarouk/opicalc-mcp) lists the server tools and directory quality score. Glama also provides an [MCP Inspector](https://glama.ai/mcp/inspector) for compatible servers.
