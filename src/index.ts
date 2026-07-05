#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

/**
 * GravityHub MCP Server — a thin, read-only client over GravityHub
 * Directory's public search API (https://gravityhub.directory/api/v1).
 *
 * This server holds no database credentials and executes no code from any
 * listing it returns. It only ever performs GET requests against
 * GravityHub's public, unauthenticated REST API and returns the JSON
 * response as tool output. There is nothing here to configure with a
 * secret — GRAVITYHUB_API_BASE_URL below is a base URL override for local
 * development against a non-production GravityHub instance, not a
 * credential.
 */
const API_BASE_URL = process.env.GRAVITYHUB_API_BASE_URL ?? "https://gravityhub.directory/api/v1";

async function fetchJson(path: string): Promise<{ ok: boolean; status: number; body: unknown }> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  const body = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, body };
}

function toToolResult(result: { ok: boolean; status: number; body: unknown }) {
  return {
    isError: !result.ok,
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(result.body, null, 2),
      },
    ],
  };
}

const server = new McpServer({
  name: "gravityhub-mcp-server",
  version: "0.1.0",
});

server.tool(
  "search",
  "Search GravityHub Directory for GitHub-verified Google Antigravity plugins, skills, and MCP servers. Returns matching listings with repo URLs, licenses, verification status, and ready-to-copy install commands.",
  {
    query: z.string().optional().describe("Free-text search over listing name, summary, and tags."),
    kind: z
      .enum(["plugin", "skill", "mcp_server", "rule", "other"])
      .optional()
      .describe("Restrict results to one listing kind."),
    tag: z.string().optional().describe("Restrict results to listings carrying this tag slug (e.g. 'devops', 'testing')."),
    sort: z.enum(["trending", "top", "new"]).optional().describe("Sort order. Defaults to trending."),
    limit: z.number().int().positive().max(200).optional().describe("Max results to return (default 50, max 200)."),
  },
  async ({ query, kind, tag, sort, limit }) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (kind) params.set("kind", kind);
    if (tag) params.set("tag", tag);
    if (sort) params.set("sort", sort);
    if (limit) params.set("limit", String(limit));

    const result = await fetchJson(`/search?${params.toString()}`);
    return toToolResult(result);
  },
);

server.tool(
  "get-listing-by-slug",
  "Look up a single GravityHub Directory listing by its exact slug. Returns full listing detail including install command, license, and verification status.",
  {
    slug: z.string().describe("The listing's slug, e.g. 'anthropics-skills'."),
    ecosystem: z.string().optional().describe("Ecosystem slug, if the target GravityHub instance hosts more than one. Defaults to the primary active ecosystem."),
  },
  async ({ slug, ecosystem }) => {
    const params = new URLSearchParams();
    if (ecosystem) params.set("ecosystem", ecosystem);
    const qs = params.toString();
    const result = await fetchJson(`/listings/${encodeURIComponent(slug)}${qs ? `?${qs}` : ""}`);
    return toToolResult(result);
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("GravityHub MCP Server failed to start:", err);
  process.exit(1);
});
