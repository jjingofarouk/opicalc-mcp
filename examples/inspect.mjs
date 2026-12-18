import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

const search = process.argv.includes('--search');
if (search && !process.env.OPICALC_API_KEY) {
  console.error('Set OPICALC_API_KEY before running a search.');
  process.exit(1);
}
const child = spawn(process.execPath, [new URL('../bin/opicalc-mcp.mjs', import.meta.url).pathname], {
  stdio: ['pipe', 'pipe', 'inherit'],
  env: process.env,
});
const lines = createInterface({ input: child.stdout });
const pending = new Map();
let id = 0;
lines.on('line', line => {
  try {
    const response = JSON.parse(line);
    const request = pending.get(response.id);
    if (request) {
      pending.delete(response.id);
      if (response.error) request.reject(new Error(response.error.message));
      else request.resolve(response.result);
    }
  } catch (error) {
    for (const request of pending.values()) request.reject(error);
    pending.clear();
  }
});
child.on('exit', code => {
  for (const request of pending.values()) request.reject(new Error(`Server exited (${code})`));
  pending.clear();
});
function send(method, params) {
  return new Promise((resolve, reject) => {
    const requestId = ++id;
    const timeout = setTimeout(() => {
      pending.delete(requestId);
      reject(new Error('Server response timed out'));
    }, 30000);
    pending.set(requestId, {
      resolve: value => { clearTimeout(timeout); resolve(value); },
      reject: error => { clearTimeout(timeout); reject(error); },
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: requestId, method, params }) + '\n');
  });
}
try {
  const init = await send('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'opicalc-example', version: '1.0.0' },
  });
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  const { tools } = await send('tools/list');
  console.log(JSON.stringify({ server: init.serverInfo, tools: tools.map(tool => tool.name) }, null, 2));
  if (search) {
    const result = await send('tools/call', {
      name: 'search_drugs',
      arguments: { q: 'amoxicillin', limit: 2 },
    });
    console.log(JSON.stringify(result, null, 2));
    if (result.isError) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  child.stdin.end();
  child.kill();
  lines.close();
}
