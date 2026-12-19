import test from 'node:test';
import assert from 'node:assert/strict';
import { lookupInteraction } from '../examples/interaction-lookup.mjs';

test('sends a synthetic pair with the key in the authorization header', async () => {
  const result = await lookupInteraction('test-key', async (url, options) => {
    assert.equal(url.origin, 'https://www.opicalc.com');
    assert.equal(url.searchParams.get('drug1'), 'warfarin');
    assert.equal(url.searchParams.get('drug2'), 'aspirin');
    assert.equal(options.headers.Authorization, 'Bearer test-key');
    return Response.json({ has_interaction: true, interaction: { severity: 'Major' } });
  });
  assert.equal(result.has_interaction, true);
});

test('surfaces API errors and rejects malformed results', async () => {
  await assert.rejects(lookupInteraction(''), /OPICALC_API_KEY/);
  await assert.rejects(lookupInteraction('key', async () =>
    Response.json({ error: { code: 'unrecognized_drug' } }, { status: 422 })), /422.*unrecognized_drug/);
  await assert.rejects(lookupInteraction('key', async () => Response.json({})), /Unexpected/);
});
