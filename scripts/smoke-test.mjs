import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import fs from 'node:fs';

const token = fs.readFileSync('E:/OpenClaw Workspace/tmp/.apify_token', 'utf8').trim();

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ['E:/OpenClaw Workspace/projects/apify-esg-mcp-hub/src/server.js'],
  env: { ...process.env, APIFY_TOKEN: token },
});
const client = new Client({ name: 'esg-smoke-test', version: '1.0.0' });
await client.connect(transport);

const tools = await client.listTools();
console.log('TOOLS:', tools.tools.map((t) => t.name).join(', '));

const list = await client.callTool({ name: 'esg_list_actors', arguments: { category: 'green-building' } });
console.log('LIST OK:', list.content[0].text.split('\n')[0]);
console.log(list.content[0].text.split('\n').slice(1, 4).join('\n'));

const search = await client.callTool({
  name: 'esg_search',
  arguments: { actor: 'spotpulse', query: 'insulation', maxItems: 1, timeoutSecs: 240 },
});
const head = search.content[0].text.split('\n')[0];
console.log('SEARCH:', search.isError ? 'ERROR ' + head : head);
const body = search.content[1]?.text || '';
console.log('SAMPLE:', body.slice(0, 700));

await client.close();
