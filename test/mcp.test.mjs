import test from 'node:test';
import assert from 'node:assert/strict';
import { createMcpServer, TOOLS } from '../src/server.mjs';

test('initialize and tools/list return all 9 OpiCalc tools', async () => {
  const server = createMcpServer({ apiKey: 'opc_test_123' });
  const init = await server.handleMessage({ jsonrpc: '2.0', id: 1, method: 'initialize' });
  assert.equal(init.result.serverInfo.name, 'opicalc-mcp');

  const list = await server.handleMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, TOOLS.length);
  assert.equal(list.result.tools.length, 9);
});

test('tools/call routes compute_calculator to /calculators/compute', async () => {
  let calledUrl;
  let calledBody;
  const server = createMcpServer({
    apiKey: 'opc_test_123',
    fetchImpl: async (url, init) => {
      calledUrl = url;
      calledBody = JSON.parse(init.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({ calculator: 'bmi', result: { value: 22.9, unit: 'kg/m²' } }),
      };
    },
  });

  const res = await server.handleMessage({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'compute_calculator',
      arguments: { calculator: 'bmi', inputs: { weight_kg: 70, height_cm: 175 } },
    },
  });

  assert.match(calledUrl, /\/calculators\/compute$/);
  assert.deepEqual(calledBody, { calculator: 'bmi', inputs: { weight_kg: 70, height_cm: 175 } });
  const parsed = JSON.parse(res.result.content[0].text);
  assert.equal(parsed.result.value, 22.9);
});
