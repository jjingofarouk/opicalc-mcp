const DEFAULT_BASE_URL = 'https://www.opicalc.com/api/v1';
const PROTOCOL_VERSION = '2024-11-05';

export const TOOLS = [
  {
    name: 'search_drugs',
    description: 'Search 7,953+ verified drug monographs by name.',
    inputSchema: {
      type: 'object',
      required: ['q'],
      properties: {
        q: { type: 'string', description: 'Drug name query (minimum 2 characters).' },
        limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Max results (default 10).' },
      },
    },
  },
  {
    name: 'get_drug_monograph',
    description: 'Fetch a full structured drug monograph by slug (Paid/Credits tier). Use fields to trim payload.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Drug slug from search_drugs (e.g. "amoxicillin").' },
        fields: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of top-level monograph fields to return (e.g. ["dosing", "warnings"]).',
        },
      },
    },
  },
  {
    name: 'check_drug_interaction',
    description: 'Check whether two drugs have a documented pairwise interaction.',
    inputSchema: {
      type: 'object',
      required: ['drug1', 'drug2'],
      properties: {
        drug1: { type: 'string', description: 'First drug name.' },
        drug2: { type: 'string', description: 'Second drug name.' },
      },
    },
  },
  {
    name: 'get_interactions_for_drug',
    description: 'List documented interactions for a single drug.',
    inputSchema: {
      type: 'object',
      required: ['drug'],
      properties: {
        drug: { type: 'string', description: 'Drug name.' },
        limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Max interactions to return (default 10).' },
      },
    },
  },
  {
    name: 'screen_medication_list',
    description: 'Screen 2 to 20 drugs pairwise in a single request (Paid/Credits tier).',
    inputSchema: {
      type: 'object',
      required: ['drugs'],
      properties: {
        drugs: {
          type: 'array',
          minItems: 2,
          maxItems: 20,
          items: { type: 'string' },
          description: 'Array of 2 to 20 unique drug names.',
        },
      },
    },
  },
  {
    name: 'search_calculators',
    description: 'Search 1,542+ clinical calculators by keyword or specialty.',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Search query.' },
        specialty: { type: 'string', description: 'Specialty slug (e.g. "nephrology", "cardiology").' },
        computable_only: { type: 'boolean', description: 'Only return calculators supported by compute_calculator.' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
        offset: { type: 'integer', minimum: 0 },
      },
    },
  },
  {
    name: 'get_calculator_schema',
    description: 'Get the required input fields, units, and citation for a computable clinical calculator.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string', description: 'Calculator ID (e.g. "egfr-ckd-epi-2021", "meld-na").' },
      },
    },
  },
  {
    name: 'compute_calculator',
    description: 'Run a validated clinical calculator server-side and return value, unit, interpretation, and citation.',
    inputSchema: {
      type: 'object',
      required: ['calculator', 'inputs'],
      properties: {
        calculator: { type: 'string', description: 'Calculator ID from search_calculators(computable_only=true).' },
        inputs: { type: 'object', additionalProperties: true, description: 'Input parameters matching the calculator schema.' },
      },
    },
  },
  {
    name: 'search_clinical_guidelines',
    description: 'Search national and society clinical guidelines by disease, source, or country (Paid/Credits tier).',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Disease, title, or issuing body.' },
        country: { type: 'string', description: 'Country name or slug.' },
        limit: { type: 'integer', minimum: 1, maximum: 50 },
      },
    },
  },
];

export function createMcpServer({ apiKey = '', baseUrl = DEFAULT_BASE_URL, fetchImpl = globalThis.fetch } = {}) {
  const cleanBase = String(baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');

  async function apiCall(method, path, { query, body } = {}) {
    if (!apiKey) {
      throw new Error('OPICALC_API_KEY is not set. Create a free key at https://www.opicalc.com/developers.');
    }
    const url = new URL(`${cleanBase}${path}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
      }
    }
    const headers = { Accept: 'application/json', Authorization: `Bearer ${apiKey}` };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetchImpl(url.toString(), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      const code = data?.error?.code || 'api_error';
      throw new Error(`${code}: ${msg}`);
    }
    return data;
  }

  async function callTool(name, args = {}) {
    switch (name) {
      case 'search_drugs':
        return apiCall('GET', '/drugs/search', { query: { q: args.q, limit: args.limit } });
      case 'get_drug_monograph':
        return apiCall('GET', `/drugs/${encodeURIComponent(args.slug)}`, {
          query: { fields: Array.isArray(args.fields) ? args.fields.join(',') : args.fields },
        });
      case 'check_drug_interaction':
        return apiCall('GET', '/drugs/interactions', { query: { drug1: args.drug1, drug2: args.drug2 } });
      case 'get_interactions_for_drug':
        return apiCall('GET', '/drugs/interactions', { query: { drug: args.drug, limit: args.limit } });
      case 'screen_medication_list':
        return apiCall('POST', '/drugs/interactions/batch', { body: { drugs: args.drugs } });
      case 'search_calculators':
        return apiCall('GET', '/calculators', {
          query: {
            q: args.q,
            specialty: args.specialty,
            computable_only: args.computable_only === true ? 'true' : undefined,
            limit: args.limit,
            offset: args.offset,
          },
        });
      case 'get_calculator_schema':
        return apiCall('GET', `/calculators/${encodeURIComponent(args.id)}`);
      case 'compute_calculator':
        return apiCall('POST', '/calculators/compute', {
          body: { calculator: args.calculator, inputs: args.inputs },
        });
      case 'search_clinical_guidelines':
        return apiCall('GET', '/guidelines', {
          query: { q: args.q, country: args.country, limit: args.limit },
        });
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  async function handleMessage(msg) {
    if (!msg || typeof msg !== 'object') {
      return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
    }

    const { id, method, params } = msg;
    const isNotification = id === undefined || id === null;

    if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
      return null;
    }

    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: 'opicalc-mcp', version: '1.0.1' },
        },
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    }

    if (method === 'tools/call') {
      try {
        const result = await callTool(params?.name, params?.arguments || {});
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: err?.message || 'Tool execution failed' }],
          },
        };
      }
    }

    if (isNotification) return null;
    return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
  }

  return { handleMessage, callTool, tools: TOOLS };
}
