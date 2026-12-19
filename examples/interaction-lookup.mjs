// Synthetic example. Keep the API key on your server.
import { pathToFileURL } from 'node:url';

export async function lookupInteraction(apiKey, fetcher = fetch) {
  if (!apiKey) throw new Error('Set OPICALC_API_KEY to your OpiCalc API key.');

  const url = new URL('https://www.opicalc.com/api/v1/drugs/interactions');
  url.searchParams.set('drug1', 'warfarin');
  url.searchParams.set('drug2', 'aspirin');

  const response = await fetcher(url, {
    headers: { Authorization: 'Bearer ' + apiKey },
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error('OpiCalc returned HTTP ' + response.status + ' (' +
      (body?.error?.code || 'request_failed') + ').');
  }
  if (!body || typeof body.has_interaction !== 'boolean') {
    throw new Error('Unexpected OpiCalc response.');
  }
  return body;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await lookupInteraction(process.env.OPICALC_API_KEY);
    console.log(JSON.stringify({
      has_interaction: result.has_interaction,
      interaction: result.interaction,
      note: 'A missing record does not establish that a combination is safe.',
    }, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
