#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { createMcpServer } from '../src/server.mjs';

const server = createMcpServer({
  apiKey: process.env.OPICALC_API_KEY || '',
  baseUrl: process.env.OPICALC_BASE_URL || 'https://www.opicalc.com/api/v1',
});

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    process.stdout.write(
      JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'
    );
    return;
  }

  const res = await server.handleMessage(req);
  if (res !== null) {
    process.stdout.write(JSON.stringify(res) + '\n');
  }
});
