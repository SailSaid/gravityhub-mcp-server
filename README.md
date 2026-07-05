# GravityHub MCP Server

A small, read-only [MCP](https://modelcontextprotocol.io) server that puts
[GravityHub Directory](https://gravityhub.directory)'s GitHub-verified Google
Antigravity plugins, skills, and MCP servers directly in your coding agent's
context — search and look up listings without leaving the chat.

## What this is (and isn't)

- **Read-only.** Every tool call is a `GET` request against GravityHub's
  public search API (`https://gravityhub.directory/api/v1`). Nothing is
  written back to GravityHub.
- **No credentials.** This server holds zero API keys, tokens, or database
  credentials — it talks to a public, unauthenticated REST API, the same one
  GravityHub's own website reads from. There is nothing to configure with a
  secret.
- **No code execution.** This server never clones, installs, or runs
  anything from a listing it returns. It returns the same structured JSON
  (repo URL, license, verification status, install command) shown on the
  listing's GravityHub page — what you do with that is up to you and your
  agent.

## Tools

| Tool | Description |
|---|---|
| `search` | Search listings by free-text query, `kind` (`plugin`/`skill`/`mcp_server`/`rule`/`other`), `tag`, `sort` (`trending`/`top`/`new`), and `limit`. |
| `get-listing-by-slug` | Look up one listing by its exact slug, returning full detail including the install command. |

## Install

```bash
git clone https://github.com/SailSaid/gravityhub-mcp-server
cd gravityhub-mcp-server
npm install
npm run build
```

This produces `dist/index.js`, a stdio MCP server. Point your tool's MCP
config at `node /absolute/path/to/gravityhub-mcp-server/dist/index.js`.

> An `npx -y gravityhub-mcp-server` one-liner will work once this package is
> published to npm — not done yet. Use the local `node dist/index.js` path
> below until then.

### Antigravity

Antigravity's CLI (`agy`) and IDE read MCP server definitions from
`mcp_config.json`. Add an entry there (merge with whatever's already
present):

```json
{
  "mcpServers": {
    "gravityhub": {
      "command": "node",
      "args": ["/absolute/path/to/gravityhub-mcp-server/dist/index.js"]
    }
  }
}
```

If your Antigravity install's `mcp_config.json` lives somewhere other than
what you expect, check Antigravity's own MCP settings screen for the exact
path on your system — this server doesn't need anything Antigravity-specific
beyond that one file.

### Claude Code

Either run:

```bash
claude mcp add gravityhub -- node /absolute/path/to/gravityhub-mcp-server/dist/index.js
```

or add it directly to your project's `.mcp.json` (or user-level
`~/.claude.json`):

```json
{
  "mcpServers": {
    "gravityhub": {
      "command": "node",
      "args": ["/absolute/path/to/gravityhub-mcp-server/dist/index.js"]
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "gravityhub": {
      "command": "node",
      "args": ["/absolute/path/to/gravityhub-mcp-server/dist/index.js"]
    }
  }
}
```

### Windsurf

Open Windsurf's Cascade → MCP Servers settings and add the same block to
your `mcp_config.json` (Windsurf's settings UI has a shortcut to open this
file directly):

```json
{
  "mcpServers": {
    "gravityhub": {
      "command": "node",
      "args": ["/absolute/path/to/gravityhub-mcp-server/dist/index.js"]
    }
  }
}
```

## Local development against a non-production GravityHub instance

`GRAVITYHUB_API_BASE_URL` overrides the API base URL (default
`https://gravityhub.directory/api/v1`) — useful for testing against a local
dev server. This is a plain configuration value, not a secret.

```bash
GRAVITYHUB_API_BASE_URL=http://localhost:3000/api/v1 npm start
```

## License

MIT
