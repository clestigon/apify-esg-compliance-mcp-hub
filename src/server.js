#!/usr/bin/env node
/**
 * Apify ESG Compliance MCP Hub
 * ------------------------------------------------------------------
 * Exposes 22 Apify actors (green-building certification directories,
 * ecolabel registries, and supply-chain traceability databases) as MCP
 * tools, so any MCP client (Claude Desktop, Cursor, VS Code, n8n, Goose,
 * Continue) can query them in natural language.
 *
 * License: MIT
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG = JSON.parse(fs.readFileSync(path.join(__dirname, 'actors.json'), 'utf8'));

const TOKEN =
  process.env.APIFY_TOKEN ||
  process.env.APIFY_API_TOKEN ||
  (() => {
    // Optional: read from a local file for users who prefer not to export env vars.
    const p = process.env.APIFY_TOKEN_FILE;
    if (p && fs.existsSync(p)) return fs.readFileSync(p, 'utf8').trim();
    return '';
  })();

const API = 'https://api.apify.com/v2';

async function apify(endpoint, options = {}) {
  if (!TOKEN) throw new Error('APIFY_TOKEN is not set. Get one at https://console.apify.com/account/integrations');
  const res = await fetch(`${API}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { raw: text };
  }
  if (!res.ok) {
    const msg = body?.error?.message || text.slice(0, 300);
    throw new Error(`Apify ${res.status}: ${msg}`);
  }
  return body;
}

function findActor(key) {
  if (!key) return null;
  const k = String(key).toLowerCase().trim();
  return (
    CATALOG.find((a) => a.slug === k) ||
    CATALOG.find((a) => a.id === key) ||
    CATALOG.find((a) => k.length >= 4 && a.slug.includes(k)) ||
    CATALOG.find((a) => k.length >= 4 && a.title.toLowerCase().includes(k)) ||
    null
  );
}

/** Map a friendly {query, country, maxItems} request onto the actor's real input field names. */
function buildInput(actor, { query, country, maxItems, input }) {
  const body = { ...(input || {}) };
  if (query && actor.map?.query && body[actor.map.query] === undefined) body[actor.map.query] = query;
  if (country && actor.map?.country && body[actor.map.country] === undefined) body[actor.map.country] = country;
  if (maxItems && actor.map?.maxItems && body[actor.map.maxItems] === undefined) body[actor.map.maxItems] = maxItems;
  if (maxItems && body.maxItems === undefined) body.maxItems = maxItems;
  return body;
}

const server = new McpServer({
  name: 'apify-esg-compliance',
  version: '1.0.0',
});

server.tool(
  'esg_list_actors',
  'List the 22 ESG / green-building / ecolabel / supply-chain directory scrapers available. Optionally filter by category or keyword.',
  {
    category: z
      .enum(['green-building', 'product-certification', 'supply-chain', 'regional-ecolabels', 'other'])
      .optional()
      .describe('Filter by category'),
    keyword: z.string().optional().describe('Filter by word in the slug, title or description'),
  },
  async ({ category, keyword }) => {
    let rows = CATALOG;
    if (category) rows = rows.filter((a) => a.category === category);
    if (keyword) {
      const k = keyword.toLowerCase();
      rows = rows.filter(
        (a) =>
          a.slug.includes(k) ||
          a.title.toLowerCase().includes(k) ||
          (a.description || '').toLowerCase().includes(k),
      );
    }
    const payload = rows.map((a) => ({
      actor: a.slug,
      id: a.id,
      title: a.title,
      category: a.category,
      live: a.isPublic,
      url: a.url,
      query_field: a.map?.query || null,
    }));
    return {
      content: [
        {
          type: 'text',
          text:
            `${payload.length} actor(s):\n` +
            payload.map((p) => `- ${p.actor} — ${p.title} [${p.category}] ${p.live ? '' : '(private)'}`).join('\n'),
        },
        { type: 'text', text: JSON.stringify(payload, null, 2) },
      ],
    };
  },
);

server.tool(
  'esg_search',
  'Run one ESG directory actor and return dataset items (synchronous, up to ~5 min). Use esg_list_actors first if unsure which actor to use.',
  {
    actor: z.string().describe('Actor slug, id, or a distinctive keyword (e.g. "gots", "pefc", "breeam")'),
    query: z.string().optional().describe('Free-text search term passed to the actor\'s native query field'),
    country: z.string().optional().describe('ISO country name or code, when the actor supports it'),
    maxItems: z.number().int().min(1).max(1000).optional().default(50).describe('Maximum dataset items'),
    input: z.record(z.any()).optional().describe('Raw actor input — overrides/extends query/country/maxItems'),
    timeoutSecs: z.number().int().min(30).max(300).optional().default(240),
  },
  async ({ actor, query, country, maxItems, input, timeoutSecs }) => {
    const meta = findActor(actor);
    if (!meta) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Unknown actor "${actor}". Call esg_list_actors to see the available slugs.`,
          },
        ],
      };
    }
    const body = buildInput(meta, { query, country, maxItems, input });
    const qs = new URLSearchParams({
      maxItems: String(maxItems || 50),
      timeout: String(timeoutSecs || 240),
      clean: 'true',
    });
    const data = await apify(`/acts/${meta.id}/run-sync-get-dataset-items?${qs}`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const items = Array.isArray(data) ? data : data?.items || [];
    return {
      content: [
        {
          type: 'text',
          text: `${items.length} item(s) from ${meta.slug}\ninput: ${JSON.stringify(body)}`,
        },
        { type: 'text', text: JSON.stringify(items.slice(0, 200), null, 2) },
      ],
    };
  },
);

server.tool(
  'esg_run_async',
  'Start a long-running ESG actor run and get its runId + datasetId. Poll with esg_get_run_items.',
  {
    actor: z.string(),
    input: z.record(z.any()).optional(),
    maxItems: z.number().int().min(1).max(10000).optional(),
    memoryMbytes: z.number().int().min(256).max(4096).optional().default(512),
  },
  async ({ actor, input, maxItems, memoryMbytes }) => {
    const meta = findActor(actor);
    if (!meta) return { isError: true, content: [{ type: 'text', text: `Unknown actor "${actor}".` }] };
    const body = buildInput(meta, { maxItems, input });
    const res = await apify(`/acts/${meta.id}/runs?memory=${memoryMbytes || 512}`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const run = res.data;
    return {
      content: [
        {
          type: 'text',
          text: `Started ${meta.slug}\nrunId: ${run.id}\ndatasetId: ${run.defaultDatasetId}\nstatus: ${run.status}\nconsole: https://console.apify.com/actors/runs/${run.id}`,
        },
      ],
    };
  },
);

server.tool(
  'esg_get_run_items',
  'Fetch items from a dataset produced by esg_run_async (or any Apify dataset id).',
  {
    datasetId: z.string().describe('Apify dataset id'),
    limit: z.number().int().min(1).max(5000).optional().default(100),
    offset: z.number().int().min(0).optional().default(0),
  },
  async ({ datasetId, limit, offset }) => {
    const qs = new URLSearchParams({ limit: String(limit || 100), offset: String(offset || 0), clean: 'true' });
    const items = await apify(`/datasets/${datasetId}/items?${qs}`);
    const arr = Array.isArray(items) ? items : [];
    return {
      content: [
        { type: 'text', text: `${arr.length} item(s) from dataset ${datasetId}` },
        { type: 'text', text: JSON.stringify(arr, null, 2) },
      ],
    };
  },
);

server.resource('catalog', 'esg://catalog', async (uri) => ({
  contents: [
    {
      uri: uri.href,
      mimeType: 'application/json',
      text: JSON.stringify(CATALOG, null, 2),
    },
  ],
}));

const transport = new StdioServerTransport();
await server.connect(transport);
